/* TRANCE 内蔵音源 (2026-12-03)
   Logic の代わりにブラウザの中で鳴らす出力先。trance.html の各スロットは Web MIDI の出力 (IAC PONKEYn) へ
   out.send([status, d1, d2], atTime) で送っている。その out をこれに差し替えるだけで、TRANCE の 0615 モードの
   仕組み (曲の JSON・STEP・FREE・デジッタ) をそのまま使って音が鳴る。

   音は曲ごとのキット (songs/<id>/kit.json):
     tracks["台:ch"] = { name, db, pan, samples:[{note, vel, file}] }
   = Logic のトラック1本ぶん。台 = スロット番号 (PONKEY1-4)、ch = 1始まりの MIDI ch。
   Logic で受け皿の無い 台:ch は鳴らない (Logic と同じ)。
   サンプルは Logic の「トラックを書き出し」なのでインサートのエフェクトは入っていて、フェーダー・パン・
   センド (バス3=ホール3.9秒 / バス4=ルーム0.4秒)・マスターのリミッターは入っていない → ここで足す。
*/
(function () {
  const RELEASE = 0.25;        // NoteOff で消すときのフェード (秒)。曲のステップは NoteOff を待たずに鳴り切る
  // 同時に鳴らす数の上限 (2026-12-04)。ステップの音は録った余韻ごと最後まで鳴らすので、パートが増えるほど
  // 鳴っている音が積み上がる。iPhone (WebKit) はここで処理が追いつかなくなり、音の時計が遅れて「もたつく」。
  // 上限を超えたら一番古い音 (= もう余韻の小さい音) を短く消す
  const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const MAX_VOICES = IS_IOS ? 20 : 48;     // 全体
  const MAX_TRACK_VOICES = IS_IOS ? 3 : 6; // 1 トラック (= 1 パート) あたり
  const STEAL_FADE = 0.03;

  class TranceInst {
    constructor() {
      this.ctx = null;
      this.kit = null;
      this.base = "";
      this.tracks = new Map();   // "台:ch" → { gain, pan, samples:[{note, vel, buf}], voices:Map(note→[voice]) }
      this.master = null;
      this.ready = false;
      this.onlog = () => {};
      this.onnote = () => {};    // (slotId, ch1, note, vel) 画面で光らせる用
      this.onstate = () => {};   // AudioContext の状態 ('running' 以外 = 音が止まっている)
      this._outs = new Map();
      this._active = [];         // 鳴っている音 (古い順)。上限を超えたら先頭から消す
      this.health = { lostMs: 0, voices: 0, peakVoices: 0 };   // 負荷メーター用 (直近の取りこぼし ms・同時発音数)
    }

    // 音を鳴らす前に一度だけ (ユーザー操作の中で呼ぶ: ブラウザが無音の AudioContext を作るため)
    load(kitUrl) {
      // 同時に呼ばれても読むのは1回 (最初のタップとテストのスイッチが重なる)
      if (this._loading && this._loadingUrl === kitUrl) return this._loading;
      this._loadingUrl = kitUrl;
      this._loading = this._load(kitUrl).catch(e => { this._loading = null; throw e; });
      return this._loading;
    }
    async _load(kitUrl) {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: IS_IOS ? "balanced" : "interactive" });
        // iPhone は出力バッファを少し大きく: 1 回の処理に余裕ができて、重いときに音が途切れ・遅れにくい
        // iOS (Safari / Bluefy などの WKWebView): イヤホン・有線の抜き差しや電話などで出口が変わると
        // AudioContext が 'interrupted' / 'suspended' になって黙る。戻せるときは自分で戻し、画面にも知らせる
        this.ctx.onstatechange = () => {
          const st = this.ctx.state;
          if (st !== "running" && st !== "closed") this.ctx.resume().catch(() => {});
          this.onstate(st);
        };
        navigator.mediaDevices?.addEventListener?.("devicechange", () => this.ctx.resume().catch(() => {}));
      }
      this.unlock();
      this._watch();
      if (this.ready && this.kitUrl === kitUrl) return;
      this.kitUrl = kitUrl;
      this.base = kitUrl.replace(/[^/]*$/, "");
      this.kit = await (await fetch(kitUrl, { cache: "no-cache" })).json();
      this._buildBus();
      const jobs = [];
      for (const [key, t] of Object.entries(this.kit.tracks)) {
        const tr = this._makeTrack(t, +key.split(":")[1]);
        this.tracks.set(key, tr);
        for (const s of t.samples) jobs.push(this._loadSample(s.file).then(buf => tr.samples.push({ note: s.note, vel: s.vel, buf })));
      }
      await Promise.all(jobs);
      this.ready = true;
      this.onlog("sys", `内蔵音源: ${this.kit.title} を読みました (${this.tracks.size} トラック / ${jobs.length} 音)`);
    }

    // ユーザー操作の中で呼ぶ (タップのたびに呼んでよい)。iOS で音を出すための3つ:
    //  ① navigator.audioSession.type = 'playback' (iOS 17+ の WebKit): 消音スイッチの影響を受けない「再生」扱いにする
    //  ② 無音の <audio> をループ再生: ①が無い古い iOS でも、ページの音の扱いが「再生」に切り替わる
    //     (Web Audio だけだと「周囲の音」扱いで、消音スイッチ・出口の切り替えで黙ることがある)
    //  ③ 止まっていれば resume (iOS は操作の中でないと再開できない)
    unlock() {
      if (!this.ctx) return;
      try { if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback"; } catch {}
      if (!this._tag) {
        const a = document.createElement("audio");
        a.src = silentWavUrl(); a.loop = true; a.playsInline = true; a.setAttribute("playsinline", ""); a.preload = "auto";
        this._tag = a;
      }
      if (this._tag.paused) this._tag.play().catch(() => {});
      if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    }

    // 音の時計が実時間に追いついているかを 1 秒ごとに見る。処理が間に合わないと currentTime の進みが
    // 実時間より遅れる (= もたつき)。直近 5 秒の取りこぼし (ms) を health.lostMs に
    _watch() {
      if (this._watchTimer) return;
      let lastC = this.ctx.currentTime, lastW = performance.now(); const hist = [];
      this._watchTimer = setInterval(() => {
        const c = this.ctx.currentTime, w = performance.now();
        const lost = this.ctx.state === "running" ? Math.max(0, (w - lastW) - (c - lastC) * 1000) : 0;
        lastC = c; lastW = w;
        hist.push(lost > 15 ? lost : 0); if (hist.length > 5) hist.shift();
        this.health.lostMs = Math.round(hist.reduce((a, b) => a + b, 0));
        this.health.voices = this._active.length;
        this.health.peakVoices = 0;
      }, 1000);
    }

    _buildBus() {
      const c = this.ctx;
      this.master = c.createGain();
      this.master.gain.value = 0.9;
      // マスターのリミッター (Logic の Limiter の代わり)
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
      this.master.connect(lim).connect(c.destination);
      // バス3 / バス4 の代わり。Space Designer の IR は持ち出せないので、同じ長さで減衰するノイズで作る
      // 2 本の響き (ホール 0.35 : ルーム 0.5 の比) を 1 つの IR に足し合わせて畳み込みを 1 回にする
      // (2026-12-04。音は同じで、いちばん重い処理が半分になる)
      this.verb = this._reverb([[3.9, 0.02, 0.35], [0.4, 0.004, 0.5]]);
      this.verbSend = c.createGain();
      this.verbSend.connect(this.verb).connect(this.master);
      this.setReverb(0.5);
    }

    // parts = [[rt60, predelay, 量], ...] を 1 本の IR に足す
    _reverb(parts) {
      const c = this.ctx, sr = c.sampleRate;
      const len = Math.max(...parts.map(([rt, pd]) => Math.ceil(sr * (rt + pd))));
      const ir = c.createBuffer(2, len, sr);
      for (const [rt60, predelay, amt] of parts) {
        const pre = Math.floor(sr * predelay), end = Math.ceil(sr * (rt60 + predelay));
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          for (let i = pre; i < end; i++) {
            const t = (i - pre) / sr;
            d[i] += amt * (Math.random() * 2 - 1) * Math.pow(10, -3 * t / rt60);   // RT60 で -60dB
          }
        }
      }
      const conv = c.createConvolver();
      conv.buffer = ir;
      return conv;
    }

    _makeTrack(t, ch) {
      const c = this.ctx;
      const gain = c.createGain();
      gain.gain.value = Math.pow(10, t.db / 20);
      const pan = c.createStereoPanner();
      pan.pan.value = Math.max(-1, Math.min(1, t.pan / 64));     // Logic のパンは -64..+63
      gain.connect(pan);
      pan.connect(this.master);
      pan.connect(this.verbSend);
      return { name: t.name, ch, gain, pan, samples: [], voices: new Map() };
    }

    async _loadSample(file) {
      const ab = await (await fetch(this.base + file)).arrayBuffer();
      const buf = await this.ctx.decodeAudioData(ab);
      return trimHead(this.ctx, buf);
    }

    // 響き (0-1)。Logic のセンド量は分からないので、0.5 = 耳で合わせた目安
    setReverb(x) {
      if (!this.verbSend) return;
      this.reverb = x;
      this.verbSend.gain.value = x;          // ホール 0.35x・ルーム 0.5x は IR の中の比で持っている
    }
    setVolume(x) { if (this.master) this.master.gain.value = x; }

    // Web MIDI の MIDIOutput と同じ形 (send(bytes, timestamp))。timestamp は performance.now() 基準 (ms)
    outFor(slotId) {
      if (!this._outs.has(slotId)) {
        this._outs.set(slotId, { name: `内蔵音源 PONKEY${slotId}`, send: (b, at) => this.midi(slotId, b, at) });
      }
      return this._outs.get(slotId);
    }

    midi(slotId, bytes, at) {
      if (!this.ready || !bytes || bytes.length < 1) return;
      const st = bytes[0] & 0xF0, ch = (bytes[0] & 0x0F) + 1;
      const tr = this.tracks.get(`${slotId}:${ch}`);
      const when = this._when(at);
      if (st === 0x90 && bytes[2] > 0) {
        if (tr) { this._noteOn(tr, bytes[1], bytes[2], when); this.onnote(slotId, ch, bytes[1], bytes[2]); }
      } else if (st === 0x80 || st === 0x90) {
        if (tr) this._noteOff(tr, bytes[1], when);
      } else if (st === 0xB0 && (bytes[1] === 120 || bytes[1] === 123)) {
        if (tr) for (const n of [...tr.voices.keys()]) this._noteOff(tr, n, when);
      }
      // ほかの CC (本体の操作用 CC64/65/84 など) は使わない。Logic の ch1 のトラックが CC で何を変えていたかは未確認
    }

    _when(at) {
      const now = this.ctx.currentTime;
      if (!at) return now;
      return Math.max(now, now + (at - performance.now()) / 1000);
    }

    _pick(tr, note, vel) {
      // 同じ音程があればそれ (強さが近いもの)。無ければいちばん近い音程を移調して使う
      let best = null, bd = 1e9;
      for (const s of tr.samples) {
        const d = Math.abs(s.note - note) * 1000 + Math.abs(s.vel - vel);
        if (d < bd) { bd = d; best = s; }
      }
      return best;
    }

    _noteOn(tr, note, vel, when) {
      const s = this._pick(tr, note, vel);
      if (!s) return;
      const c = this.ctx;
      const src = c.createBufferSource();
      src.buffer = s.buf;
      if (s.note !== note) src.playbackRate.value = Math.pow(2, (note - s.note) / 12);
      const g = c.createGain();
      g.gain.value = vel / s.vel;          // 録った強さとの比で音量だけ合わせる
      src.connect(g).connect(tr.gain);
      src.start(when);
      const v = { src, g, tr };
      const list = tr.voices.get(note) || [];
      list.push(v); tr.voices.set(note, list);
      this._active.push(v);
      src.onended = () => {
        const l = tr.voices.get(note);
        if (l) { const i = l.indexOf(v); if (i >= 0) l.splice(i, 1); if (!l.length) tr.voices.delete(note); }
        const k = this._active.indexOf(v); if (k >= 0) this._active.splice(k, 1);
        try { g.disconnect(); } catch {}
      };
      // 上限: このトラックの古い音 → 全体の古い音 の順に短く消す
      let n = 0;
      for (let i = this._active.length - 1; i >= 0; i--) {
        const a = this._active[i]; if (a.tr !== tr || a.stolen) continue;
        if (++n > MAX_TRACK_VOICES) this._steal(a, when);
      }
      let live = this._active.filter(a => !a.stolen).length;
      for (const a of this._active) { if (live <= MAX_VOICES) break; if (!a.stolen) { this._steal(a, when); live--; } }
    }

    _steal(v, when) {
      v.stolen = true;
      const t = Math.max(this.ctx.currentTime, Math.min(when, this.ctx.currentTime + 0.5));
      v.g.gain.setTargetAtTime(0, t, STEAL_FADE / 3);
      try { v.src.stop(t + STEAL_FADE * 2); } catch {}
    }

    // 曲のステップ (ch1-4) は TRANCE が「ステップの 85%」で NoteOff を送ってくる。録った音もその長さで
    // 鳴らして余韻ごと録ってあるので、NoteOff では切らない。手で弾く FREE (ch5-7) だけ離したら消す
    _noteOff(tr, note, when) {
      if (tr.ch < 5) return;
      const l = tr.voices.get(note); if (!l) return;
      for (const v of l) {
        const t = Math.max(when, this.ctx.currentTime);
        v.g.gain.setTargetAtTime(0, t, RELEASE / 4);
        try { v.src.stop(t + RELEASE * 2); } catch {}
      }
    }

    // ステップを OFF にしたとき、そのステップの音の余韻を短く消す (2026-12-04)。録った音は余韻込みで最長 1.9 秒
    // (130 BPM の 1 小節ぶん) あるので、そのままだと「OFF にしてから音が消えるまで 1 小節遅い」と聞こえる
    cut(slotId, ch, note, fade = 0.08) {
      const tr = this.tracks.get(`${slotId}:${ch}`); if (!tr || !this.ready) return;
      const l = tr.voices.get(note); if (!l) return;
      const t = this.ctx.currentTime;
      for (const v of l) {
        v.g.gain.cancelScheduledValues(t);
        v.g.gain.setTargetAtTime(0, t, fade / 3);
        try { v.src.stop(t + fade * 2); } catch {}
      }
    }

    // 試聴: そのトラックが持っている音を順に鳴らす
    audition(key) {
      const tr = this.tracks.get(key); if (!tr || !this.ready) return;
      const notes = [...new Set(tr.samples.map(s => s.note))].sort((a, b) => a - b);
      const step = +key.split(":")[1] >= 5 ? 0.35 : 0.25;
      const [slot, ch] = key.split(":").map(Number);
      notes.forEach((n, i) => {
        const at = performance.now() + 30 + i * step * 1000;
        this.midi(slot, [0x90 | (ch - 1), n, 100], at);
        this.midi(slot, [0x80 | (ch - 1), n, 0], at + step * 900);
      });
    }

    panic() {
      for (const tr of this.tracks.values()) for (const l of tr.voices.values()) for (const v of l) { try { v.src.stop(); } catch {} }
    }
  }

  // 0.5 秒の無音 WAV (8kHz モノラル 8bit) を data URL で
  let _silent = null;
  function silentWavUrl() {
    if (_silent) return _silent;
    const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) b[o + i] = str.charCodeAt(i); };
    w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true);
    b.fill(128, 44);                                     // 8bit の無音 = 128
    let bin = ""; for (const x of b) bin += String.fromCharCode(x);
    return (_silent = "data:audio/wav;base64," + btoa(bin));
  }

  // AAC は頭に無音の詰め物が付くので、鳴り始めの手前 2ms まで詰める (遅れて聞こえないように)
  function trimHead(ctx, buf) {
    let peak = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i])); }
    const th = peak * 0.01;
    let first = buf.length;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > th) { first = Math.min(first, i); break; }
    }
    first = Math.max(0, first - Math.floor(ctx.sampleRate * 0.002));
    if (first <= 0 || first >= buf.length) return buf;
    const out = ctx.createBuffer(buf.numberOfChannels, buf.length - first, buf.sampleRate);
    for (let c = 0; c < buf.numberOfChannels; c++) out.copyToChannel(buf.getChannelData(c).subarray(first), c);
    return out;
  }

  window.TranceInst = TranceInst;
})();
