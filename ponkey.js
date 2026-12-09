/* ============================================================================
   ※ このファイルの正本は ponkey-midi リポジトリの devtools/ponkey.js。
     修正はまず正本に入れて、このコピーへ同期すること (直接編集しない)。
   ========================================================================= */
/* ============================================================================
   ponkey.js — PONKEY Control Protocol クライアント (v0.1, 2026-08-21)

   FW柔軟化メモ Phase 4 の「1本書いて100アプリ全てこれ経由」の種。
   対応 FW: v4.5.68+ (能力ネゴ)。旧 FW にも接続はできる (caps.protocol = 0 になる)。
   v4.6.0 でパート構成が変わった (P1=ドラムキット / P2-P7=メロディ6パート、protocol 1→2)。
   パートを扱うアプリは hasFeature('PART_REDESIGN') で分岐し、表は Ponkey.PARTS を見ること。

   プロトコルの正本はファームのヘッダ:
     - CC 番号 / FEAT ビット: PONKEY_V2_DATA_STRUCTURES.h
     - デバッグサービス / SONG_CMD: PONKEY_V2_DEBUG.h と .ino の SONG_CMD_* 定義
   人間向けの説明: ponkey-midi の docs/PONKEY_CONTROL_PROTOCOL.md

   使い方 (プレーンな <script src="../ponkey.js"> で window.Ponkey が生える):
     const p = new Ponkey();
     p.on('caps',    c => console.log('FW', c.version, c.features));
     p.on('keydown', e => console.log('grid key', e.key, e.ts));
     await p.connect();                      // MIDI + デバッグ両サービスに接続
     if (p.hasFeature('LED_RGB_FRAME')) p.ledSet(0, 255, 0, 0);
   ========================================================================= */
(function (global) {
'use strict';

// ---- UUID (正本: PONKEY_V2_DEBUG.h) ----
const UUID_MIDI_SERVICE  = '03b80e5a-ede8-4b33-a751-6ce34ec4c700';
const UUID_MIDI_CHAR     = '7772e5db-3868-4112-a1a9-f2669d106bf3';
const UUID_DEBUG_SERVICE = '504f4e4b-4559-4442-5047-445342000001';
const UUID_DEBUG_LOG     = '504f4e4b-4559-4442-5047-445442000002';
const UUID_DEBUG_CMD     = '504f4e4b-4559-4442-5047-445443000003';
// v5.0.08 (PT3): BLE OTA (正本: ponkey-firmware/PONKEY_PT3_v5_0_00/pt3_ble_ota.h)
const UUID_OTA_SERVICE   = '504f4e4b-4559-4f54-4100-000000000001';
const UUID_OTA_CTRL      = '504f4e4b-4559-4f54-4100-000000000002';
const UUID_OTA_DATA      = '504f4e4b-4559-4f54-4100-000000000003';
const OTA_ERR = { 1: '状態が合わない (実行中/未開始)', 2: 'サイズ不正 (OTA 面に入らない)', 3: 'Update.begin 失敗',
  4: 'フラッシュ書き込み失敗', 5: 'はみ出し (送りすぎ)', 6: 'CRC 不一致', 7: '長さ不足', 8: 'イメージ検証失敗 (Update.end)' };
let _crcTab = null;
function crc32(u8) {
  if (!_crcTab) { _crcTab = new Uint32Array(256);
    for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); _crcTab[i] = c >>> 0; } }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < u8.length; i++) c = _crcTab[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

// ---- CC 番号 (正本: PONKEY_V2_DATA_STRUCTURES.h) ----
const CC = {
  VOICE_SELECT: 0x30, LOOP_LENGTH: 0x31, OCTAVE: 0x32, PART_VOLUME: 0x33,
  MASTER_VOLUME: 0x34, GROOVE_SWING: 0x35, GROOVE_ACCENT: 0x36,
  SYNTH_SCALE: 0x37, KEY: 0x38, LED_PAINT: 0x39,
  PROTOCOL: 0x3a, FEATURES: 0x3b, FEATURES2: 0x3c, FEATURES3: 0x3d,
  PLAY_STOP: 0x40, BPM: 0x41, SLOT_SELECT: 0x20,
  STATE_REQUEST: 0x50, STATE_SYNC_START: 0x51, HEARTBEAT: 0x52, BAR_SYNC: 0x54,
};

// ---- 機能ビット (ページ0 = CC_FEATURES / ページ1 = CC_FEATURES2) ----
const FEAT_P0 = {
  GROOVE: 1 << 0, SYNTH_SCALE: 1 << 1, CH16_PASSTHRU: 1 << 2,
  LED_PAINT: 1 << 3, SCALE_UNIFIED: 1 << 4, SONG_DUMP: 1 << 5, COMMIT_SLOT: 1 << 6,
};
const FEAT_P1 = {
  LED_RGB_FRAME: 1 << 0, SOL_API: 1 << 1, PASSTHRU_DECL: 1 << 2,
  KEY_EVENTS: 1 << 3, TABLES: 1 << 4, CLAIM: 1 << 5,
  UI_STATE: 1 << 6,   // v4.5.72: DBG_EV_MODE_UI + SONG_META 拡張
};
const FEAT_P2 = {   // v4.5.73 (CC_FEATURES3 0x3D)
  LED32: 1 << 0, SOL_SING: 1 << 1,
  STEP_PART: 1 << 3,       // v4.6.38: SONG_CMD_STEP_PART (アプリが許したパートだけステップ入力) + 'step' イベント
  LED_CLAIM: 1 << 4,       // v4.6.40 / v5.0.09: claim({ leds:true }) = 盤面の本体自身の光を消し、ledFrame の色だけを出す
  PART_REDESIGN: 1 << 2,   // v4.6.0: P1=ドラムキット / P2-P7=メロディ6パート。
                           //   これが立っていない本体は旧構成 (P1-P4=ドラム4パート / P5-P7=BASS,LEAD,PAD)。
                           //   パート番号・MIDI ch・スロット内のドラム表現が全部変わるので、
                           //   パートを扱うアプリは必ずこのビットで分岐すること (下の PARTS 参照)。
};

// 版 → features3（State Sync の CC を取りこぼしたときの補い）。ファームの PONKEY_FEATURES_P2 が5ビット全部を
// 名乗っていると確かめた版だけ: PT2 v4.6.40〜（4.x）/ PT3 v5.0.09〜（5.x）。それより前は分からないので 0 のまま
function features3FromVersion(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v || ''); if (!m) return 0;
  const n = (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]);
  const all = FEAT_P2.LED32 | FEAT_P2.SOL_SING | FEAT_P2.PART_REDESIGN | FEAT_P2.STEP_PART | FEAT_P2.LED_CLAIM;
  if (m[1] === '4' && n >= 40640) return all;
  if (m[1] === '5' && n >= 50009) return all;
  return 0;
}

// ============================================================================
//  パート構成テーブル (v4.6.x / FEAT3_PART_REDESIGN)
//  正本: ponkey-firmware/PONKEY_PT2_v4_5_34/PONKEY_V2_DATA_STRUCTURES.h と .ino
//    MODE_COLORS / PART_BASE_HUE / SAM_SYNTH_CHANNELS / SYNTH_WHITE_TABLES /
//    SYNTH_REGISTER_SHIFT / KIT_NOTES / PRESET_NAMES
//  ここは「アプリが写経して持っていた表」を1箇所に集めたもの。ファームが変わったらここだけ直す。
// ============================================================================
const NOTE_TABLE_BASS   = [45,47,48,50, 38,40,41,43, 31,33,35,36, 24,26,28,29];  // C1-D3
const NOTE_TABLE_NORMAL = [69,71,72,74, 62,64,65,67, 55,57,59,60, 48,50,52,53];  // C3-D5

// index = 本体のパート番号 (CC 0-6 = P1-P7 のパート選択に送る値と同じ)。
//   P1 だけドラムキット (16キー = 16打楽器, ch9)。P2-P7 がメロディで、synth = 0-5。
//   ch  = レイヤー0 の MIDI ch / chL2 = 凍結レイヤー1 の ch (本体→アプリの NoteOn はこの ch で来る)
//   shift = そのパートの音域シフト (半音)。table + shift が「白鍵モードの16キーの音高」。
//   色は v4.6.20 で見分けやすさのFBを受けて再配色されている (P3 が水色、P4 がオレンジ…)
const PARTS = [
  { part: 0, synth: null, name: 'DRUM',  ja: 'ドラム',   hue:  11, rgb: '#ff3000', ch: 9, chL2: null, table: null,              shift:  0 },
  { part: 1, synth: 0,    name: 'KEYS',  ja: 'けんばん', hue: 108, rgb: '#30ff00', ch: 0, chL2: 6,    table: NOTE_TABLE_NORMAL, shift:  0 },
  { part: 2, synth: 1,    name: 'LEAD',  ja: 'リード',   hue: 176, rgb: '#00ffc0', ch: 1, chL2: 7,    table: NOTE_TABLE_NORMAL, shift: 12 },
  { part: 3, synth: 2,    name: 'BASS',  ja: 'ベース',   hue:  38, rgb: '#ffa000', ch: 2, chL2: 8,    table: NOTE_TABLE_BASS,   shift:  0 },
  { part: 4, synth: 3,    name: 'CHORD', ja: 'わおん',   hue: 265, rgb: '#8000ff', ch: 3, chL2: 10,   table: NOTE_TABLE_NORMAL, shift:  0 },
  { part: 5, synth: 4,    name: 'BELL',  ja: 'ベル',     hue: 228, rgb: '#2050ff', ch: 4, chL2: 11,   table: NOTE_TABLE_NORMAL, shift: 24 },
  { part: 6, synth: 5,    name: 'VOICE', ja: 'こえ',     hue: 335, rgb: '#ff0060', ch: 5, chL2: 12,   table: NOTE_TABLE_NORMAL, shift:  0 },
];
const DRUM_CH = 9, CLICK_CH = 13, PASSTHRU_CH = 15;   // ch16 パススルー = 0-origin の 15

// P1 の 16キー。**列 = 系統** (列1=キック / 列2=スネア / 列3=ハット / 列4=パーカッション)。
// 行 = バリエーション。キット番号は CC_VOICE_SELECT の part 0 で本体から届く (接続時の State Sync に含まれる)。
const KIT_NOTES = [
  [36,38,42,54, 41,37,44,56, 64,75,51,76, 47,39,46,80],   // 0 TOY
  [36,38,42,54, 35,37,44,49, 41,45,51,55, 43,47,46,52],   // 1 ORCH
  [36,40,42,54, 35,38,46,49, 41,37,44,57, 45,39,51,55],   // 2 BAND
  [36,40,42,76, 35,39,46,75, 41,37,44,77, 45,38,51,80],   // 3 GAME
  [41,37,51,81, 43,39,59,55, 45,38,53,52, 47,78,42,80],   // 4 SPACE
  [64,58,69,79, 66,73,70,78, 41,74,42,71, 45,39,46,72],   // 5 WEIRD
  [36,39,69,54, 41,37,70,56, 45,38,42,39, 47,75,46,80],   // 6 VOICE
  [64,61,69,54, 65,60,70,56, 66,62,73,76, 47,63,74,67],   // 7 WORLD
];
const KIT_COL_NAMES = ['キック','スネア','ハット','パーカッション'];
const KIT_COL_RGB   = ['#ff2020','#20ff40','#2060ff','#ff20a0'];   // 列の色 (ファーム KIT_COL_RGB)
const PRESET_NAMES  = ['TOY','ORCH','BAND','GAME','SPACE','WEIRD','VOICE','WORLD'];
const PRESET_HUE    = [11, 45, 0, 120, 265, 320, 190, 85];

const _rev = new Map();   // ch → Map(note → key 0-15)。レイヤー1 の ch も同じ表を指す
for (const p of PARTS) {
  if (p.table == null) continue;
  const m = new Map();
  p.table.forEach((n, k) => { const v = n + p.shift; if (!m.has(v)) m.set(v, k); });
  _rev.set(p.ch, m); if (p.chL2 != null) _rev.set(p.chL2, m);
}
const _kitRev = KIT_NOTES.map(kit => { const m = new Map(); kit.forEach((n, k) => { if (!m.has(n)) m.set(n, k); }); return m; });

// 本体から届いた NoteOn (ch, note) → グリッドのキー番号 0-15。当たらなければ null。
//   ドラム (ch9) はキット依存なので kit を渡す (本体の現在キット。不明なら 0)。
//   メロディはオクターブ設定で上下するので ±12 半音まで探す (旧アプリと同じ方式)。
function keyFromNote(ch, note, kit = 0) {
  if (ch === DRUM_CH) {
    const m = _kitRev[kit & 7];
    return m.has(note) ? m.get(note) : null;
  }
  const rev = _rev.get(ch);
  if (!rev) return null;
  if (rev.has(note)) return rev.get(note);
  for (let d = 1; d <= 12; d++) {
    if (rev.has(note - d)) return rev.get(note - d);
    if (rev.has(note + d)) return rev.get(note + d);
  }
  return null;
}

// ---- デバッグサービスのパケット/コマンド (正本: PONKEY_V2_DEBUG.h) ----
const DBG_PACKET_MAGIC = 0xa5, DBG_PACKET_HEADER_LEN = 11;
const DBG_CMD_MAGIC = 0xa6;
const DBG_CMD = { LOG_ENABLE_ALL: 0x01, LOG_DISABLE_ALL: 0x02, LOG_ENABLE_CAT: 0x03,
                  LOG_DISABLE_CAT: 0x04, GET_FW_VERSION: 0x06, GET_CAPS: 0x07 };
const DBG_CAT = { SYSTEM: 0x00, MODE: 0x01, KEY: 0x02, SONG: 0x09, STORAGE: 0x0a };
const SYS_EV  = { BOOT: 0x01, READY: 0x02, CAPS: 0x03, CLAIM: 0x04 };
const MODE_EV = { UI: 0x10 };   // v4.5.72
const KEY_EV  = { GRID_DOWN: 0x01, GRID_UP: 0x02, PART_DOWN: 0x03, PART_UP: 0x04,
                  FN_DOWN: 0x05, FN_UP: 0x06, STEP: 0x08 };
const SONG_EV = { SLOT_DUMP: 0x09, META: 0x0a, COMMIT: 0x0b };

// ---- SONG_MAGIC コマンド (正本: .ino の SONG_CMD_*) ----
const SONG_MAGIC = 0x5a;
const SONG_CMD = { ENTER: 0x01, EXIT: 0x02, LOAD_SLOT: 0x04, SET_SEQUENCE: 0x05,
                   SET_MUTE: 0x06, DUMP_SLOT: 0x07, COMMIT_SLOT: 0x08,
                   LED_FRAME: 0x09, SOL: 0x0a, PASSTHRU: 0x0b, TABLE: 0x0c, CLAIM: 0x0d,
                   LED32: 0x0e, STEP_PART: 0x0f };

class Ponkey {
  constructor() {
    this.device = null;
    this.midiChar = null;
    this.dbgCmdChar = null;
    this.caps = { protocol: 0, features: 0, features2: 0, features3: 0, version: null };
    this._handlers = {};
    this._sendQueue = Promise.resolve();   // GATT write は直列化する
  }

  on(ev, cb) { (this._handlers[ev] = this._handlers[ev] || []).push(cb); return this; }
  _emit(ev, arg) { (this._handlers[ev] || []).forEach(cb => { try { cb(arg); } catch (e) { console.error(e); } }); }

  hasFeature(name) {
    if (name in FEAT_P0) return !!(this.caps.features  & FEAT_P0[name]);
    if (name in FEAT_P1) return !!(this.caps.features2 & FEAT_P1[name]);
    if (name in FEAT_P2) return !!(this.caps.features3 & FEAT_P2[name]);
    return false;
  }

  // ---- 接続 --------------------------------------------------------------
  async connect({ namePrefix = 'PONKEY', debug = true, keyEvents = false } = {}) {
    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix }],
      optionalServices: [UUID_MIDI_SERVICE, UUID_DEBUG_SERVICE, UUID_OTA_SERVICE],
    });
    this.device.addEventListener('gattserverdisconnected', () => { this._ota = null; this._emit('disconnect'); });
    const server = await this.device.gatt.connect();

    const midiSvc = await server.getPrimaryService(UUID_MIDI_SERVICE);
    this.midiChar = await midiSvc.getCharacteristic(UUID_MIDI_CHAR);
    await this.midiChar.startNotifications();
    this.midiChar.addEventListener('characteristicvaluechanged',
      ev => this._onMidi(new Uint8Array(ev.target.value.buffer)));

    if (debug) {
      try {
        const dbgSvc = await server.getPrimaryService(UUID_DEBUG_SERVICE);
        const logChar = await dbgSvc.getCharacteristic(UUID_DEBUG_LOG);
        this.dbgCmdChar = await dbgSvc.getCharacteristic(UUID_DEBUG_CMD);
        await logChar.startNotifications();
        logChar.addEventListener('characteristicvaluechanged',
          ev => this._onDbg(new Uint8Array(ev.target.value.buffer)));
        // 購読開始。**FW が「デバッグのクライアントが居る」(debugClientConnected) と判断するのは LOG_ENABLE_ALL を
        // 受けた時だけ**。それまで本体はデバッグの知らせ (STEP の ON/OFF・SYS_CAPS・スロットの中身…) を全部捨てる。
        // 前は DISABLE_ALL → ENABLE_CAT だけで、TRANCE の 'step' が一度も届いていなかった (2026-12-04 発見)。
        // → いったん全部 ON (= 名乗る) してから全部 OFF、要るものだけ ON
        await this._dbgHello();
        await this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [DBG_CAT.SYSTEM]);
        await this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [DBG_CAT.SONG]);
        await this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [DBG_CAT.MODE]);   // v4.5.72: モードUI通知
        if (keyEvents) await this.subscribeKeys();
        await this._dbgCmd(DBG_CMD.GET_CAPS);
      } catch (e) {
        console.warn('ponkey.js: debug service unavailable', e);
      }
    }
    return this;
  }
  disconnect() { if (this.device && this.device.gatt.connected) this.device.gatt.disconnect(); }

  // ---- OTA (v5.0.08 PT3〜) ---------------------------------------------------
  // otaInfo()  → { partition: 'app0'|'ota_1', version: '5.0.08' }
  // otaUpload(arrayBuffer, (done, total) => {}) — arduino-cli の *.ino.bin を送る。
  //   成功して返ったら本体は約 1 秒後に再起動して新しいファームで立ち上がる (接続は切れる)。
  //   失敗・切断なら本体は元のファームのまま動き続ける。
  async _otaChars() {
    if (this._ota) return this._ota;
    let svc;
    try { svc = await this.device.gatt.getPrimaryService(UUID_OTA_SERVICE); }
    catch (e) { throw new Error('この本体のファームは BLE OTA 非対応 (v5.0.08 以降が必要。初回は USB で書く)'); }
    const ctrl = await svc.getCharacteristic(UUID_OTA_CTRL);
    const data = await svc.getCharacteristic(UUID_OTA_DATA);
    this._otaMsgs = []; this._otaWake = null;
    ctrl.addEventListener('characteristicvaluechanged', ev => {
      const v = ev.target.value;
      this._otaMsgs.push(new Uint8Array(v.buffer, v.byteOffset, v.byteLength).slice());
      if (this._otaWake) this._otaWake();
    });
    await ctrl.startNotifications();
    this._ota = { ctrl, data };
    return this._ota;
  }
  async _otaWait(ops, timeoutMs) {
    const t0 = performance.now();
    for (;;) {
      const i = this._otaMsgs.findIndex(m => ops.includes(m[0]) || m[0] === 0x9F);
      if (i >= 0) {
        const m = this._otaMsgs.splice(i, 1)[0];
        if (m[0] === 0x9F) throw new Error('本体が OTA を中止: ' + (OTA_ERR[m[1]] || m[1]));
        return m;
      }
      const left = timeoutMs - (performance.now() - t0);
      if (left <= 0) throw new Error('OTA: 本体の返事がない (op ' + ops.map(o => o.toString(16)).join('/') + ')');
      if (!this.device || !this.device.gatt.connected) throw new Error('OTA: 切断された');
      await new Promise(r => { const t = setTimeout(r, Math.min(left, 500)); this._otaWake = () => { clearTimeout(t); r(); }; });
      this._otaWake = null;
    }
  }
  async otaInfo() {
    const { ctrl } = await this._otaChars();
    this._otaMsgs = [];
    await ctrl.writeValueWithResponse(Uint8Array.of(0x04));
    const m = await this._otaWait([0x84], 3000);
    const z = m.indexOf(0, 2);
    const dec = new TextDecoder();
    return { partition: dec.decode(m.slice(2, z)), version: dec.decode(m.slice(z + 1)) };
  }
  async otaUpload(buf, onProgress) {
    const { ctrl, data } = await this._otaChars();
    const img = new Uint8Array(buf);
    if (img[0] !== 0xE9) throw new Error('ESP32 のアプリイメージではない (arduino-cli の *.ino.bin を選ぶ。merged.bin や bootloader は不可)');
    const head = new Uint8Array(9), dv = new DataView(head.buffer);
    head[0] = 0x01; dv.setUint32(1, img.length, true); dv.setUint32(5, crc32(img), true);
    this._otaMsgs = [];
    await ctrl.writeValueWithResponse(head);
    const r = await this._otaWait([0x81], 15000);
    if (r[1]) throw new Error('OTA 開始できない: ' + (OTA_ERR[r[1]] || r[1]));
    const rv = new DataView(r.buffer);
    const chunk = rv.getUint16(2, true), win = rv.getUint32(4, true);
    let off = 0;
    try {
      while (off < img.length) {
        const end = Math.min(off + win, img.length);
        for (let p = off; p < end; p += chunk)
          await data.writeValueWithoutResponse(img.subarray(p, Math.min(p + chunk, end)));
        const a = await this._otaWait([0x90], 15000);
        const got = new DataView(a.buffer).getUint32(1, true);
        if (got !== end) throw new Error(`OTA: ずれた (本体 ${got} / 送信 ${end})`);
        off = end;
        if (onProgress) onProgress(off, img.length, chunk);
      }
      await ctrl.writeValueWithResponse(Uint8Array.of(0x02));
      const e = await this._otaWait([0x82], 20000);
      if (e[1]) throw new Error('OTA 仕上げで失敗: ' + (OTA_ERR[e[1]] || e[1]));
    } catch (err) {
      try { if (this.device.gatt.connected) await ctrl.writeValueWithResponse(Uint8Array.of(0x03)); } catch (_) {}
      throw err;
    }
  }

  // 既知デバイスへの再接続 (チューザーを出さない)。切断後の自動再接続用。
  // connect() で選んだ this.device を GATT から再バインドし、送信キューも作り直す。
  // デバッグサービスは以前使っていた場合のみ再購読を試みる (失敗しても MIDI は生きる)。
  async reattach() {
    if (!this.device) throw new Error('ponkey.js: no device to reattach');
    const hadDebug = !!this.dbgCmdChar;
    this.midiChar = null;
    this.dbgCmdChar = null;
    this._sendQueue = Promise.resolve();
    const server = await this.device.gatt.connect();
    const midiSvc = await server.getPrimaryService(UUID_MIDI_SERVICE);
    this.midiChar = await midiSvc.getCharacteristic(UUID_MIDI_CHAR);
    await this.midiChar.startNotifications();
    this.midiChar.addEventListener('characteristicvaluechanged',
      ev => this._onMidi(new Uint8Array(ev.target.value.buffer)));
    if (hadDebug) {
      try {
        const dbgSvc = await server.getPrimaryService(UUID_DEBUG_SERVICE);
        const logChar = await dbgSvc.getCharacteristic(UUID_DEBUG_LOG);
        this.dbgCmdChar = await dbgSvc.getCharacteristic(UUID_DEBUG_CMD);
        await logChar.startNotifications();
        logChar.addEventListener('characteristicvaluechanged',
          ev => this._onDbg(new Uint8Array(ev.target.value.buffer)));
        // つなぎ直すと FW は「クライアント無し」に戻っている。名乗り直して、前に購読していたものを開け直す
        const cats = [...(this._dbgCats || [])];
        await this._dbgHello();
        for (const c of cats) await this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [c]);
        await this._dbgCmd(DBG_CMD.GET_CAPS);
      } catch (e) { console.warn('ponkey.js: debug reattach failed', e); }
    }
    return this;
  }

  // ---- 受信: BLE-MIDI ----------------------------------------------------
  _onMidi(buf) {
    // FW の実形式 (sendMIDIOverBLE / bleBatch): [header(0x80|ts_hi)] のあと、
    // イベントごとに [tsLow(0x80|ts_lo)][status][d1][d2] が続く (バッチで複数連結)。
    // running status は使われない。PC/ChPressure (2バイト系) にも念のため対応。
    let i = 1;                                     // buf[0] = header (0x80 | ts上位6bit)
    const tsHi = (buf[0] & 0x3f) << 7;
    let ts13 = 0;                                  // 13bit ms タイムスタンプ (イベントごと)
    while (i < buf.length) {
      let b = buf[i];
      if (b & 0x80) {                              // timestamp byte (下位7bit)
        ts13 = tsHi | (b & 0x7f);
        i++;
        if (i >= buf.length) break;
        b = buf[i];
      }
      if (!(b & 0x80)) { i++; continue; }          // status でない迷子バイトは読み飛ばして回復
      const status = b, cmd = status & 0xf0, ch = status & 0x0f;
      const nData = (cmd === 0xc0 || cmd === 0xd0) ? 1 : 2;
      const d1 = (i + 1 < buf.length) ? buf[i + 1] : 0;
      const d2 = (nData === 2 && i + 2 < buf.length) ? buf[i + 2] : 0;
      if (cmd === 0xb0) {
        if (d1 === CC.PROTOCOL)       { this.caps.protocol  = d2; }
        else if (d1 === CC.FEATURES)  { this.caps.features  = d2; }
        else if (d1 === CC.FEATURES2) { this.caps.features2 = d2; this._emit('caps', this.caps); }
        else if (d1 === CC.FEATURES3) { this.caps.features3 = d2; }
        this._emit('cc', { cc: d1, val: d2, ch, ts13 });
      } else if (cmd === 0x90 || cmd === 0x80) {
        this._emit('note', { on: cmd === 0x90 && d2 > 0, ch, note: d1, vel: d2, ts13 });
      }
      i += 1 + nData;
    }
  }

  // ---- 受信: デバッグサービス ---------------------------------------------
  _onDbg(p) {
    if (p.length < DBG_PACKET_HEADER_LEN || p[0] !== DBG_PACKET_MAGIC) return;
    const ts = p[4] | (p[5] << 8) | (p[6] << 16) | (p[7] << 24);
    const cat = p[8], ev = p[9], len = p[10];
    const d = p.slice(DBG_PACKET_HEADER_LEN, DBG_PACKET_HEADER_LEN + len);
    if (cat === DBG_CAT.SYSTEM && ev === SYS_EV.CAPS) {
      this.caps.protocol  = d[0] || 0;
      this.caps.features  = d[1] || 0;
      this.caps.features2 = d[2] || 0;
      this.caps.version   = new TextDecoder().decode(d.slice(3));
      // 2026-12-10: features3 は MIDI の State Sync（つながって 0.5 秒後に一度だけ）でしか届かない。アプリが MIDI の通知を
      //   受け始める前に送られると取りこぼす（PT3 v5.0.09 で実際に起きた: 版は出るのに LED_CLAIM が無いと判断された）。
      //   届いていなければ、全機能を名乗ると分かっている版から補う。あとで CC が届けばそちらで上書きされる。
      if (!this.caps.features3) this.caps.features3 = features3FromVersion(this.caps.version);
      this._emit('caps', this.caps);
    } else if (cat === DBG_CAT.SYSTEM && ev === SYS_EV.CLAIM) {
      this._emit('claim', { grid: !!(d[0] & 1), partKeys: !!(d[0] & 2), leds: !!(d[0] & 4) });
    } else if (cat === DBG_CAT.KEY) {
      const map = { [KEY_EV.GRID_DOWN]: 'keydown', [KEY_EV.GRID_UP]: 'keyup',
                    [KEY_EV.PART_DOWN]: 'partdown', [KEY_EV.PART_UP]: 'partup',
                    [KEY_EV.FN_DOWN]: 'fndown', [KEY_EV.FN_UP]: 'fnup' };
      if (map[ev]) this._emit(map[ev], { key: d[0], ts });
      // v4.6.38: ステップ入力パートで本体が ON/OFF した (part 0-6 = P1-P7, step 0-15)
      else if (ev === KEY_EV.STEP) this._emit('step', { part: d[0], step: d[1], on: !!d[2], ts });
    } else if (cat === DBG_CAT.MODE && ev === MODE_EV.UI) {
      // v4.5.72: モードUI通知。アプリはこれを正とし、キーイベントからの状態推定をやめてよい
      this._emit('modeui', {
        fnSubmode: d[0], currentMode: d[1], previousMode: d[2],
        fx: !!(d[3] & 0x01), interior: !!(d[3] & 0x02), test: !!(d[3] & 0x04),
        silent: !!(d[3] & 0x08), recording: !!(d[3] & 0x10),
        interiorSong: d[4] === 0xff ? null : d[4], ts,
      });
    } else if (cat === DBG_CAT.SONG && ev === SONG_EV.COMMIT) {
      this._emit('commit', { mask: d[0] | (d[1] << 8) });
    } else if (cat === DBG_CAT.SONG && ev === SONG_EV.META) {
      this._emit('songmeta', d);
    } else if (cat === DBG_CAT.SONG && ev === SONG_EV.SLOT_DUMP) {
      this._emit('slotdump', d);
    }
    this._emit('dbg', { cat, ev, ts, data: d });
  }

  // ---- 送信 (直列化) ------------------------------------------------------
  _write(char, bytes) {
    // 直列化しつつ、失敗をキューに残さない (残すと以降の全送信が巻き添えで reject し続ける)
    const p = this._sendQueue.then(() =>
      char.writeValueWithoutResponse
        ? char.writeValueWithoutResponse(new Uint8Array(bytes))
        : char.writeValue(new Uint8Array(bytes)));
    this._sendQueue = p.catch(() => {});
    return p;
  }
  sendMIDI(status, d1, d2) { return this._write(this.midiChar, [0x80, 0x80, status, d1, d2]); }
  sendCC(cc, val, ch = 0)  { return this.sendMIDI(0xb0 | ch, cc & 0x7f, val & 0x7f); }
  noteOn(ch, note, vel = 100) { return this.sendMIDI(0x90 | ch, note & 0x7f, vel & 0x7f); }
  noteOff(ch, note)           { return this.sendMIDI(0x80 | ch, note & 0x7f, 0); }
  _dbgCmd(cmd, payload = []) {
    if (!this.dbgCmdChar) return Promise.resolve();
    // 購読中のカテゴリを覚えておく (つなぎ直しで開け直すため)
    this._dbgCats ||= new Set();
    if (cmd === DBG_CMD.LOG_ENABLE_CAT) this._dbgCats.add(payload[0]);
    else if (cmd === DBG_CMD.LOG_DISABLE_CAT) this._dbgCats.delete(payload[0]);
    else if (cmd === DBG_CMD.LOG_DISABLE_ALL) this._dbgCats.clear();
    return this._write(this.dbgCmdChar, [DBG_CMD_MAGIC, cmd, payload.length, ...payload]);
  }
  async _dbgHello() {
    await this._dbgCmd(DBG_CMD.LOG_ENABLE_ALL);    // FW: debugClientConnected = true + SYS_CAPS を自己紹介
    await this._dbgCmd(DBG_CMD.LOG_DISABLE_ALL);   // 全カテゴリはうるさいので閉じる (名乗った状態は残る)
  }

  _song(cmd, payload = []) {
    if (!this.dbgCmdChar) throw new Error('ponkey.js: debug service not connected');
    return this._write(this.dbgCmdChar, [SONG_MAGIC, cmd, 0 /*deviceId*/, ...payload]);
  }

  // ---- 高レベル API -------------------------------------------------------
  subscribeKeys() { return this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [DBG_CAT.KEY]); }   // 聞き耳 (Phase 2-④)
  // v4.6.22: 保存(フラッシュ書き込み)イベントの購読。cat=STORAGE の 'dbg' イベントが流れてくる
  //   (SAVE_DONE 0x05: [fileId, dtMsLE16, bytesLE16, flags] — 正本: PONKEY_V2_DEBUG.h)
  subscribeStorage() { return this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [DBG_CAT.STORAGE]); }
  // ソレノイド発火イベント (cat=0x03 FIRE/DEACTIVATE)。本体の物理の動きを画面に映すアプリ用 (lesson 等)
  subscribeSolenoid() { return this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [0x03]); }
  // 任意カテゴリの購読 ON/OFF (DBG_CAT の値を渡す)
  subscribeCat(cat)   { return this._dbgCmd(DBG_CMD.LOG_ENABLE_CAT, [cat & 0xff]); }
  unsubscribeCat(cat) { return this._dbgCmd(DBG_CMD.LOG_DISABLE_CAT, [cat & 0xff]); }

  // 光 (Phase 2-①): frame = 16要素の [r,g,b] 配列
  ledFrame(frame) {
    const p = [];
    for (let k = 0; k < 16; k++) { const c = frame[k] || [0, 0, 0]; p.push(c[0] & 0xff, c[1] & 0xff, c[2] & 0xff); }
    return this._song(SONG_CMD.LED_FRAME, p);
  }
  ledSet(key, r, g, b) { return this._song(SONG_CMD.LED_FRAME, [key & 15, r & 0xff, g & 0xff, b & 0xff]); }
  ledClear()           { return this.ledFrame([]); }

  // 動き (Phase 2-③)
  solFire(key, vel = 0)      { return this._song(SONG_CMD.SOL, [0, key & 15, vel & 0x7f]); }
  // v4.5.73: hold 中のバーを可聴 PWM で歌わせる (50-2000Hz、共有タイマーなのでユニゾン)。
  //   使い方: solHold(...) で上げてから solSing(freq)。全 hold 解放か solSingStop() で無音に戻る
  solSing(freqHz)            { const f = Math.max(50, Math.min(2000, Math.round(freqHz))); return this._song(SONG_CMD.SOL, [4, f & 0xff, (f >> 8) & 0xff]); }
  solSingStop()              { return this._song(SONG_CMD.SOL, [4, 0, 0]); }
  // v4.5.73: 32 LED 個別 (led = key*2 + which)。frame32 = 32要素の [r,g,b]
  led32Frame(frame32) {
    const p = [];
    for (let l = 0; l < 32; l++) { const c = frame32[l] || [0, 0, 0]; p.push(c[0] & 0xff, c[1] & 0xff, c[2] & 0xff); }
    return this._song(SONG_CMD.LED32, p);
  }
  led32Set(led, r, g, b)     { return this._song(SONG_CMD.LED32, [led & 31, r & 0xff, g & 0xff, b & 0xff]); }
  solHold(key, ms = 2000)    { return this._song(SONG_CMD.SOL, [1, key & 15, Math.min(200, Math.round(ms / 10)) & 0xff]); }
  solRelease(key)            { return this._song(SONG_CMD.SOL, [2, key & 15]); }
  solAllOff()                { return this._song(SONG_CMD.SOL, [3, 0]); }

  // 音 (Phase 2-②): channels = 1始まりの ch 番号配列 (例 [16])。ch1 は FW 側で拒否される
  passthru(channels) {
    let m = 0; channels.forEach(ch => { if (ch >= 2 && ch <= 16) m |= 1 << (ch - 1); });
    return this._song(SONG_CMD.PASSTHRU, [m & 0xff, (m >> 8) & 0xff]);
  }

  // テーブル持ち込み (Phase 3)。part: 0-5 = メロディ P2-P7 (名前でも可)。
  //   v4.6.0 で意味が変わった: 旧 FW は 0-2=P5-P7 シンセ / 3-5=P1-P3 のスケールモードだった
  //   (スケールモードは廃止)。旧 FW へ送るときは PART_REDESIGN が無いことを見て呼び分ける。
  _partIdx(part) {
    if (typeof part === 'number') return part;
    return { KEYS: 0, LEAD: 1, BASS: 2, CHORD: 3, BELL: 4, VOICE: 5,
             P2: 0, P3: 1, P4: 2, P5: 3, P6: 4, P7: 5 }[part];
  }
  uploadNoteTable(part, notes16) { return this._song(SONG_CMD.TABLE, [0, this._partIdx(part), ...notes16.slice(0, 16).map(n => n & 0x7f)]); }
  clearNoteTable(part)           { return this._song(SONG_CMD.TABLE, [0, this._partIdx(part)]); }
  uploadVelocityTable(pct16)     { return this._song(SONG_CMD.TABLE, [1, 0, ...pct16.slice(0, 16).map(v => Math.min(200, v) & 0xff)]); }
  clearVelocityTable()           { return this._song(SONG_CMD.TABLE, [1, 0]); }
  uploadSwingCurve(pct4)         { return this._song(SONG_CMD.TABLE, [2, 0, ...pct4.slice(0, 4).map(v => Math.min(200, v) & 0xff)]); }
  clearSwingCurve()              { return this._song(SONG_CMD.TABLE, [2, 0]); }

  // 入力 claim (Phase 3)。切断か Fn 2秒長押しで必ず解放される
  //   leds = 光をアプリが持つ (要 LED_CLAIM)。本体は盤面16キーの自分の光 (発音・ソレノイド・インジケータ・
  //   パート切替フラッシュ) を消し、ledFrame / led32Frame で描いた色だけを出す。入力は止めない。
  //   claim は全体を1つのマスクで送るので、grid/partKeys と一緒に使うときは同じ呼び出しで渡す
  claim({ grid = false, partKeys = false, leds = false } = {}) {
    return this._song(SONG_CMD.CLAIM, [(grid ? 1 : 0) | (partKeys ? 2 : 0) | (leds ? 4 : 0)]);
  }
  release()                                      { return this._song(SONG_CMD.CLAIM, [0]); }

  // v4.6.38: ステップ入力パート。part 0-6 = P1-P7。step=true でグリッド = そのパートの16ステップ
  //   (押した瞬間に本体の中で ON/OFF。結果は 'step' イベントで届く)。false でパッドへ戻す。
  //   map[s] = ステップ s で ON/OFF するキー (P1 = 打楽器 / P2-P7 = 音階表のキー。音の高さは
  //   uploadNoteTable で持ち込める)。clear=true でそのパートの中身を現在スロットから消す。切断で全解除
  stepPart(part, { step = true, clear = false, map = null } = {}) {
    const p = [part & 7, (step ? 1 : 0) | (clear ? 2 : 0)];
    if (map) for (let s = 0; s < 16; s++) p.push((map[s] | 0) & 15);
    return this._song(SONG_CMD.STEP_PART, p);
  }

  // 保存 (§3): 明示コミット / 読み出し
  commitSlot(slot = 0xff) { return this._song(SONG_CMD.COMMIT_SLOT, [slot & 0xff]); }
  commitAll()             { return this._song(SONG_CMD.COMMIT_SLOT, [0xfe]); }
  dumpSlot(slot = 0xff)   { return this._song(SONG_CMD.DUMP_SLOT, [slot & 0xff]); }

  // ソングモード (SEQUENCE / song 系アプリ用)
  songEnter()             { return this._song(SONG_CMD.ENTER); }
  songExit()              { return this._song(SONG_CMD.EXIT); }
  loadSlot(slot, bytes)   { return this._song(SONG_CMD.LOAD_SLOT, [slot & 15, ...bytes]); }
  setSequence(slotIds)    { return this._song(SONG_CMD.SET_SEQUENCE, [slotIds.length & 0xff, ...slotIds.map(x => x & 15)]); }
  setMute(muteMask, soloMask = 0) { return this._song(SONG_CMD.SET_MUTE, [muteMask & 0x7f, soloMask & 0x7f]); }

  // 生の低レベル送信 (移行期のアプリ固有処理用。新規コードは上の高レベル API を使うこと)
  songRaw(cmd, payload = [])   { return this._song(cmd, payload); }
  dbgRaw(cmd, payload = [])    { return this._dbgCmd(cmd, payload); }
}

Ponkey.CC = CC; Ponkey.FEAT_P0 = FEAT_P0; Ponkey.FEAT_P1 = FEAT_P1; Ponkey.FEAT_P2 = FEAT_P2;
// v4.6.x パート構成 (FEAT3_PART_REDESIGN が立っている本体向け)
Ponkey.PARTS = PARTS; Ponkey.NOTE_TABLE_BASS = NOTE_TABLE_BASS; Ponkey.NOTE_TABLE_NORMAL = NOTE_TABLE_NORMAL;
Ponkey.DRUM_CH = DRUM_CH; Ponkey.CLICK_CH = CLICK_CH; Ponkey.PASSTHRU_CH = PASSTHRU_CH;
Ponkey.KIT_NOTES = KIT_NOTES; Ponkey.KIT_COL_NAMES = KIT_COL_NAMES; Ponkey.KIT_COL_RGB = KIT_COL_RGB;
Ponkey.PRESET_NAMES = PRESET_NAMES; Ponkey.PRESET_HUE = PRESET_HUE; Ponkey.keyFromNote = keyFromNote;
Ponkey.SONG_CMD = SONG_CMD; Ponkey.DBG_CAT = DBG_CAT;
global.Ponkey = Ponkey;
})(typeof window !== 'undefined' ? window : globalThis);
