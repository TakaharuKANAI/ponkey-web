/* SOUND SET の音源 (sound-set.html 専用)。外部ライブラリ・サンプル素材なし、全部その場で合成する。
   - 減衰する音 (ピアノ・弦・ベル・マレット) = 倍音を1本ずつ計算した波形を AudioBuffer に作り置き (cache)
   - 持続する音 (リード・パッド・オルガン) = WebAudio の発振器 + フィルタ + エンベロープ
   - エレピ / FM ベース = FM
   - ドラム = 波形を計算して作り置き (1音につき3つの揺らぎ)
   ctx は AudioContext でも OfflineAudioContext でもよい (試験で書き出せるように)。 */
(function (global) {
'use strict';
const TAU = Math.PI * 2, mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; }; }

// ===================================================== 音色表 (index = パート 1-6 の音色 0-3)
const VOICES = [
  null,
  [ // P2 けんばん
    { n: 'グランドピアノ', k: 'piano', g: .62, rev: .16, rel: .18 },
    { n: 'エレピ', k: 'fm', g: .30, rev: .16, cho: .45, rel: .22, a: .003, dec: 2.6, sus: 0,
      ops: [{ r: 1, i: 1.5, d: 1.6, s: .25 }, { r: 14, i: .42, d: .09, s: 0 }], trem: [4.6, .16] },
    { n: 'クラビ', k: 'pluck', g: 1.21, rev: .08, bright: .93, pick: .09, damp: .9945, rel: .04 },
    { n: 'オルガン', k: 'sub', g: .12, rev: .2, cho: .6, a: .006, d: .1, s: 1, rel: .06, key: .05,
      osc: [['sine', .5, 0, .8], ['sine', 1, 0, 1], ['sine', 1.5, 0, .45], ['sine', 2, 0, .5], ['sine', 4, 0, .22]], lp: [6000, .3, 0, .1] } ],
  [ // P3 リード
    { n: 'アナログリード', k: 'sub', g: 0.288, rev: .18, dly: .22, a: .006, d: .25, s: .75, rel: .12, vib: [5.4, 9, .3],
      osc: [['sawtooth', 1, -7, .6], ['sawtooth', 1, 7, .6], ['square', .5, 0, .25]], lp: [1500, 3, 3600, .3] },
    { n: 'フルート', k: 'sub', g: .22, rev: .3, dly: .1, a: .05, d: .2, s: .85, rel: .12, vib: [5, 11, .35], air: .05,
      osc: [['sine', 1, 0, 1], ['triangle', 1, 2, .35], ['sine', 2, 0, .16], ['sine', 3, 0, .05]], lp: [3600, .4, 800, .2] },
    { n: 'スーパーソー', k: 'sub', g: .085, rev: .24, dly: .22, a: .004, d: .3, s: .8, rel: .2, wide: .8,
      osc: [['sawtooth', 1, -18, 1], ['sawtooth', 1, -11, 1], ['sawtooth', 1, -4, 1], ['sawtooth', 1, 4, 1], ['sawtooth', 1, 11, 1], ['sawtooth', 1, 18, 1]], lp: [4200, .7, 5200, .35] },
    { n: 'チップ', k: 'sub', g: 0.22, rev: .1, dly: .18, a: .002, d: .12, s: .6, rel: .05, vib: [6, 8, .2],
      osc: [['square', 1, 0, 1]], lp: [9000, .3, 0, .1] } ],
  [ // P4 ベース
    { n: 'フィンガー', k: 'pluck', g: .95, rev: .02, bright: .32, pick: .22, damp: .9972, rel: .06, body: 1 },
    { n: 'シンセベース', k: 'sub', g: .34, rev: .02, a: .003, d: .22, s: .55, rel: .06, mono: 1,
      osc: [['sawtooth', 1, 0, .7], ['square', .5, 0, .35], ['sine', 1, 0, .6]], lp: [260, 5, 1900, .18] },
    { n: 'サブ', k: 'sub', g: 0.3, rev: 0, a: .004, d: .3, s: .85, rel: .08, osc: [['sine', 1, 0, 1], ['triangle', 1, 0, .22]], lp: [900, .3, 0, .1] },
    { n: 'FMベース', k: 'fm', g: .42, rev: .02, a: .002, dec: 1.2, sus: .25, rel: .05, ops: [{ r: 1, i: 2.6, d: .28, s: .3 }, { r: 3, i: .7, d: .06, s: 0 }] } ],
  [ // P5 わおん
    { n: 'ウォームパッド', k: 'sub', g: 0.136, rev: .42, cho: .5, a: .18, d: .8, s: .85, rel: .6, wide: .7,
      osc: [['sawtooth', 1, -9, 1], ['sawtooth', 1, 8, 1], ['triangle', .5, 0, .5]], lp: [1300, .6, 900, .9] },
    { n: 'ストリングス', k: 'sub', g: 0.135, rev: .4, cho: .35, a: .09, d: .5, s: .9, rel: .35, wide: .9, vib: [5.2, 5, .4],
      osc: [['sawtooth', 1, -12, 1], ['sawtooth', 1, -3, 1], ['sawtooth', 1, 5, 1], ['sawtooth', 1, 13, 1]], lp: [2500, .4, 900, .5] },
    { n: 'ギター', k: 'pluck', g: 1.05, rev: .2, cho: .12, bright: .62, pick: .14, damp: .9968, rel: .12, body: 1 },
    { n: 'シンセブラス', k: 'sub', g: 0.162, rev: .22, a: .025, d: .3, s: .75, rel: .12, wide: .5,
      osc: [['sawtooth', 1, -8, 1], ['sawtooth', 1, 0, 1], ['sawtooth', 1, 8, 1]], lp: [700, 1.2, 3800, .3] } ],
  [ // P6 ベル
    { n: 'チェレスタ', k: 'modal', g: .42, rev: .3, dly: .1, rel: .3, modes: [[1, 1, 1.5], [2.01, .25, .8], [4.02, .3, .4], [8.1, .06, .12]], hit: .06 },
    { n: 'ビブラフォン', k: 'modal', g: .46, rev: .3, rel: .35, trem: [5.2, .28], modes: [[1, 1, 2.6], [3.99, .28, .7], [9.8, .08, .15]], hit: .04 },
    { n: 'カリンバ', k: 'modal', g: .55, rev: .24, dly: .12, rel: .3, modes: [[1, 1, 1.0], [2.0, .12, .5], [6.1, .16, .1], [10.4, .05, .05]], hit: .12 },
    { n: 'ガラスベル', k: 'modal', g: .34, rev: .45, dly: .15, rel: .6, modes: [[1, 1, 2.8], [2.76, .5, 1.7], [5.4, .3, .9], [8.93, .14, .4], [1.004, .5, 2.6]], hit: .02 } ],
  [ // P7 こえ
    { n: 'アー', k: 'voice', g: 0.39, rev: .4, cho: .4, a: .07, s: 1, rel: .25, f: [[800, 1, 80], [1150, .5, 90], [2900, .22, 120], [3900, .1, 130]] },
    { n: 'ウー', k: 'voice', g: 0.308, rev: .42, cho: .4, a: .09, s: 1, rel: .3, f: [[350, 1, 60], [700, .35, 80], [2700, .05, 110]] },
    { n: 'ドゥー', k: 'voice', g: 0.64, rev: .25, cho: .2, a: .012, s: .35, d: .35, rel: .12, f: [[420, 1, 70], [900, .4, 80], [2500, .08, 110]] },
    { n: 'ロボット', k: 'voice', g: 0.54, rev: .15, dly: .18, a: .01, s: .9, rel: .06, robot: 1, f: [[600, 1, 60], [1700, .6, 80], [2600, .4, 100]] } ],
];
const KITS = [
  { n: 'アコースティック', kick: [52, 150, .30, .035, .35], sn: [185, .17, .20, .75], hat: 1, room: .12 },
  { n: 'エレクトロ', kick: [47, 240, .26, .022, .25], sn: [210, .12, .16, .7], hat: 1.15, room: .08, drive: 1.7 },
  { n: 'ズンズン (808系)', kick: [43, 130, .75, .05, .12], sn: [180, .13, .22, .6], hat: 1.25, room: .05, drive: 1.3 },
  { n: 'ローファイ', kick: [56, 130, .20, .03, .4], sn: [165, .11, .15, .8], hat: .82, room: .1, crush: 1 },
];
const DRUM_NAMES = ['キック', 'スネア', 'ハット', 'タンバリン', 'ロータム', 'リム', 'ペダル', 'カウベル',
  'コンガ', 'ゴースト', 'ライド', 'ウッド', 'ハイタム', 'クラップ', 'オープン', 'シェイカー'];

// ===================================================== 波形の計算
function biquad(x, type, f, q, sr) {          // RBJ。その場で書き換える
  const w = TAU * Math.min(f, sr * .45) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2; const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; } else { b0 = al; b1 = 0; b2 = -al; }
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}
// 減衰する正弦波を足す (回転の漸化式なので速い)
function addMode(out, f, g, t60, sr, ph) {
  if (f > sr * .45) return;
  const r = Math.pow(.001, 1 / (t60 * sr)), w = TAU * f / sr, c = Math.cos(w) * r, s = Math.sin(w) * r;
  let x = g * Math.cos(ph), y = g * Math.sin(ph); const n = Math.min(out.length, Math.ceil(t60 * sr * 1.3));
  for (let i = 0; i < n; i++) { out[i] += y; const nx = x * c - y * s; y = x * s + y * c; x = nx; }
}
function normalize(chs, peak) {
  let m = 0; for (const c of chs) for (let i = 0; i < c.length; i++) { const a = Math.abs(c[i]); if (a > m) m = a; }
  if (m > 0) { const k = peak / m; for (const c of chs) for (let i = 0; i < c.length; i++) c[i] *= k; }
}
function edges(c, sr, inMs, outMs) {
  const a = Math.max(1, sr * inMs / 1000 | 0), b = Math.max(1, sr * outMs / 1000 | 0), n = c.length;
  for (let i = 0; i < a && i < n; i++) c[i] *= i / a;
  for (let i = 0; i < b && i < n; i++) c[n - 1 - i] *= i / b;
}
function genPiano(note, sr) {
  const f0 = mtof(note), len = Math.ceil(sr * Math.max(1.2, 4.6 - (note - 36) * .05)), R = rng(note * 77 + 5);
  const L = new Float32Array(len), Rr = new Float32Array(len);
  const B = .00022 * Math.pow(2, (note - 48) / 16), np = Math.min(34, Math.floor(sr * .42 / f0));
  for (let p = 1; p <= np; p++) {
    const f = f0 * p * Math.sqrt(1 + B * p * p);
    // 打弦点 1/8 の櫛 + 高次ほど弱い。減衰は高次ほど速く、長い尾 (二段減衰) を少し足す
    const g = (Math.abs(Math.sin(Math.PI * p * .123)) + .06) * Math.exp(-p * f0 / 2300) / Math.pow(p, .62);
    const t = (9.5 * Math.pow(2, -(note - 48) / 15)) / (1 + p * .3), pan = .5 + .18 * R();
    for (const [det, gg, tt] of [[-.35, .55, .42], [.3, .5, .5], [.02, .3, 1]]) {
      const d = f * Math.pow(2, det / 1200), ph = Math.PI * R() * .25;
      addMode(L, d, g * gg * (1 - pan) * 1.4, Math.max(.06, t * tt), sr, ph);
      addMode(Rr, d * 1.00004, g * gg * pan * 1.4, Math.max(.06, t * tt), sr, ph + .15 * R());
    }
  }
  const h = new Float32Array(Math.ceil(sr * .05)); for (let i = 0; i < h.length; i++) h[i] = R() * Math.exp(-i / (sr * .008));
  biquad(h, 'bp', 900 + note * 22, .8, sr);
  normalize([L, Rr], .85); for (let i = 0; i < h.length; i++) { L[i] += h[i] * .22; Rr[i] += h[i] * .22; }
  edges(L, sr, .8, 60); edges(Rr, sr, .8, 60); normalize([L, Rr], .9);
  return [L, Rr];
}
function genPluck(note, sr, v) {            // Karplus-Strong (2倍の細かさで回して音程を合わせる)
  const f0 = mtof(note), per = sr / f0, len = Math.ceil(sr * Math.max(1, 3.4 - (note - 36) * .035)), R = rng(note * 131 + 7);
  const delay = per - .5, n = Math.floor(delay - .1), frac = delay - n, ap = (1 - frac) / (1 + frac);
  const buf = new Float32Array(n), out = new Float32Array(len), ex = new Float32Array(n);
  let lp = 0; for (let i = 0; i < n; i++) { lp += v.bright * (R() - lp); ex[i] = lp; }
  const pk = Math.max(1, Math.floor(n * v.pick)); for (let i = 0; i < n; i++) buf[i] = ex[i] - ex[(i + n - pk) % n];
  let m = 0; for (const x of buf) m += x; m /= n; for (let i = 0; i < n; i++) buf[i] -= m;
  const damp = Math.pow(v.damp, Math.max(.35, 110 / f0 * 1.6)); let idx = 0, prev = 0, ax = 0, ay = 0;
  for (let i = 0; i < len; i++) {
    const x = buf[idx], avg = (x + prev) * .5 * damp; prev = x;
    const y = ap * avg + ax - ap * ay; ax = avg; ay = y;
    buf[idx] = y; out[i] = x; if (++idx >= n) idx = 0;
  }
  if (v.body) {                              // 胴鳴り
    const b1 = Float32Array.from(out), b2 = Float32Array.from(out);
    biquad(b1, 'bp', 105, 1.2, sr); biquad(b2, 'bp', 215, 1.6, sr);
    for (let i = 0; i < len; i++) out[i] += b1[i] * .8 + b2[i] * .5;
  }
  biquad(out, 'hp', 28, .7, sr); normalize([out], .9); edges(out, sr, .6, 60);
  return [out];
}
function genModal(note, sr, v) {
  const f0 = mtof(note), k = Math.pow(2, -(note - 72) / 30), len = Math.ceil(sr * Math.min(4.5, 1.3 * k * Math.max(...v.modes.map(m => m[2])))), R = rng(note * 17 + 3);
  const L = new Float32Array(len), Rr = new Float32Array(len);
  for (const [r, g, t] of v.modes) {
    const ph = R(); addMode(L, f0 * r, g * (1 + .12 * R()), t * k, sr, 0); addMode(Rr, f0 * r * 1.0005, g * (1 + .12 * R()), t * k, sr, ph * .2);
  }
  const hn = Math.ceil(sr * .02); normalize([L, Rr], .85);
  for (let i = 0; i < hn && i < len; i++) { const x = R() * v.hit * Math.exp(-i / (sr * .003)); L[i] += x; Rr[i] += x; }
  edges(L, sr, .5, 80); edges(Rr, sr, .5, 80); normalize([L, Rr], .9);
  return [L, Rr];
}
function genDrum(kit, key, rr, sr) {
  const K = KITS[kit], R = rng(kit * 1000 + key * 31 + rr * 7 + 1), jit = 1 + .012 * R();
  const mk = s => new Float32Array(Math.ceil(sr * s));
  const noise = (s, dec) => { const x = mk(s); for (let i = 0; i < x.length; i++) x[i] = R() * Math.exp(-i / (sr * dec)); return x; };
  const mix = (o, x, g) => { for (let i = 0; i < x.length && i < o.length; i++) o[i] += x[i] * g; };
  const sweep = (o, f1, f0, pd, dec, g) => { let ph = 0; for (let i = 0; i < o.length; i++) { const t = i / sr; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t / pd)) * jit / sr; o[i] += Math.sin(ph) * Math.exp(-t / dec) * g; } };
  const metal = (o, base, dec, g) => { const ra = [1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523], p = ra.map(() => Math.abs(R())); for (let i = 0; i < o.length; i++) { let s = 0; for (let j = 0; j < 6; j++) { p[j] = (p[j] + base * ra[j] * K.hat / sr) % 1; s += p[j] < .5 ? 1 : -1; } o[i] += s / 6 * Math.exp(-i / (sr * dec)) * g; } };
  let o, pk = .9;
  const hat = (dec, len) => { o = mk(len); metal(o, 540, dec, .9); mix(o, noise(len, dec * .8), .6); biquad(o, 'hp', 6800 * K.hat, .8, sr); biquad(o, 'hp', 5200, .7, sr); pk = .42; };
  const snare = (g, dec) => {
    o = mk(dec * 5); const n = noise(dec * 5, dec), c = noise(.02, .004);
    biquad(n, 'hp', 1300, .7, sr); sweep(o, K.sn[0], K.sn[0] * 1.9, .012, K.sn[1] * .5, .9); sweep(o, K.sn[0] * 1.78, K.sn[0] * 2.4, .008, K.sn[1] * .3, .4);
    mix(o, n, K.sn[3] * .8); biquad(c, 'hp', 2500, .7, sr); mix(o, c, .5); pk = g;
  };
  switch (key) {
    case 0: { const [f, f2, d, pd, ck] = K.kick; o = mk(d * 3 + .05); sweep(o, f, f2, pd, d, 1); sweep(o, f * 1.02, f2 * 3, .006, .02, .5); const c = noise(.02, .003); biquad(c, 'bp', 3200, .7, sr); mix(o, c, ck * 2); pk = .95; break; }
    case 1: snare(.8, K.sn[2] * .5); break;
    case 2: hat(.028, .16); break;
    case 3: o = mk(.35); metal(o, 900, .07, .7); mix(o, noise(.35, .06), .5); biquad(o, 'hp', 5200, .9, sr); pk = .38; break;
    case 4: case 12: { const f = key === 4 ? 82 : 148; o = mk(.7); sweep(o, f, f * 1.9, .04, .17, 1); sweep(o, f * 1.59, f * 2.2, .03, .07, .3); const n = noise(.06, .012); biquad(n, 'lp', 2600, .7, sr); mix(o, n, .3); pk = .75; break; }
    case 5: o = mk(.12); addMode(o, 1720 * jit, .8, .06, sr, 0); addMode(o, 480, .7, .05, sr, 0); mix(o, noise(.02, .002), .4); pk = .55; break;
    case 6: hat(.014, .09); pk = .34; break;
    case 7: { o = mk(.4); let a = 0, b = 0; for (let i = 0; i < o.length; i++) { a = (a + 562 * jit / sr) % 1; b = (b + 845 * jit / sr) % 1; const t = i / sr; o[i] = ((a < .5 ? 1 : -1) + (b < .5 ? 1 : -1)) * (Math.exp(-t / .012) * .6 + Math.exp(-t / .07) * .4); } biquad(o, 'bp', 900, 1.1, sr); pk = .4; break; }
    case 8: o = mk(.5); sweep(o, 196, 250, .015, .11, 1); sweep(o, 420, 470, .01, .03, .25); mix(o, noise(.02, .003), .25); pk = .7; break;
    case 9: snare(.34, K.sn[2] * .24); break;
    case 10: o = mk(1.6); metal(o, 620, .3, .4); for (const [f, g, t] of [[3120, .5, 1.1], [4370, .35, .9], [5890, .3, .7], [7210, .2, .5]]) addMode(o, f * jit, g, t, sr, R()); mix(o, noise(1.6, .3), .16); biquad(o, 'hp', 2600, .7, sr); pk = .34; break;
    case 11: o = mk(.2); addMode(o, 930 * jit, 1, .12, sr, 0); addMode(o, 2340, .35, .05, sr, 0); pk = .5; break;
    case 13: { o = mk(.45); for (const t0 of [0, .011, .023, .034]) { const n = noise(.3, t0 === .034 ? .06 : .006), s = t0 * sr | 0; for (let i = 0; i < n.length && s + i < o.length; i++) o[s + i] += n[i]; } biquad(o, 'bp', 1250, .9, sr); biquad(o, 'hp', 600, .7, sr); pk = .62; break; }
    case 14: hat(.2, .9); pk = .4; break;
    default: { o = mk(.18); for (let i = 0; i < o.length; i++) { const t = i / sr; o[i] = R() * Math.min(1, t / .018) * Math.exp(-Math.max(0, t - .018) / .03); } biquad(o, 'hp', 5800, .8, sr); pk = .34; }
  }
  if (K.drive) { normalize([o], 1); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * K.drive); }
  if (K.crush) { normalize([o], 1); let h = 0; for (let i = 0; i < o.length; i++) { if (i % 3 === 0) h = Math.round(o[i] * 48) / 48; o[i] = h; } biquad(o, 'lp', 7200, .6, sr); }
  edges(o, sr, .2, 12); normalize([o], pk);
  return [o];
}

// ===================================================== エンジン
class SoundSetEngine {
  constructor(ctx) {
    this.ctx = ctx; this.cache = new Map(); this.live = []; this.rr = 0; this.openHat = null;
    const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    // 出口: コンプ → ソフトクリップ (±1 を越えない) → 出力
    this.master = G(.8);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 2.5; comp.attack.value = .012; comp.release.value = .18; comp.knee.value = 10;
    const clip = ctx.createWaveShaper(), N = 4097, cv = new Float32Array(N);
    // |x|<0.7 は素通し、そこから先だけ滑らかに 0.98 へ寄せる
    for (let i = 0; i < N; i++) { const x = i / (N - 1) * 2 - 1, a = Math.abs(x) * 2; cv[i] = Math.sign(x) * (a < .7 ? a : .7 + .28 * Math.tanh((a - .7) / .28)); }
    clip.curve = cv; clip.oversample = '2x';
    const pre = G(.5);                       // 曲線の端 = 入力 2.0
    this.master.connect(comp); comp.connect(pre); pre.connect(clip);
    this.out = G(.96); clip.connect(this.out); this.out.connect(ctx.destination);
    // 残響 (左右で別の雑音。高い音ほど早く消える + 初期反射)
    const sr = ctx.sampleRate, len = Math.ceil(sr * 2.4), ir = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c), R = rng(991 + c * 17); let l1 = 0;
      for (let i = 0; i < len; i++) { const t = i / sr, k = .12 + .6 * Math.exp(-t * 2.4); l1 += k * (R() - l1); d[i] = t < .018 ? 0 : l1 * Math.exp(-t * 3.1); }
      for (const [ms, g] of [[11, .5], [17, .4], [23, .34], [31, .26], [41, .2]]) d[Math.floor(sr * (ms + c * 2.3) / 1000)] += g * (c ? -1 : 1);
    }
    this.rev = G(1); const rhp = ctx.createBiquadFilter(); rhp.type = 'highpass'; rhp.frequency.value = 220;
    const conv = ctx.createConvolver(); conv.buffer = ir; this.revRet = G(.9);
    this.rev.connect(rhp); rhp.connect(conv); conv.connect(this.revRet); this.revRet.connect(this.master);
    // コーラス (左右で揺れが逆)
    this.cho = G(1);
    [[-1, .011, .6], [1, .016, .83]].forEach(([pan, dt, hz], i) => {
      const d = ctx.createDelay(.05); d.delayTime.value = dt; const l = ctx.createOscillator(); l.frequency.value = hz; const lg = G(.0024 * (i ? -1 : 1));
      l.connect(lg); lg.connect(d.delayTime); l.start(); const p = ctx.createStereoPanner(); p.pan.value = pan * .85; this.cho.connect(d); d.connect(p); p.connect(this.master);
    });
    // ピンポンディレイ (テンポに同期)
    this.dly = G(1); this.dL = ctx.createDelay(2); this.dR = ctx.createDelay(2); const fb = G(.36), dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 3400;
    const pL = ctx.createStereoPanner(), pR = ctx.createStereoPanner(); pL.pan.value = -.7; pR.pan.value = .7;
    this.dly.connect(this.dL); this.dL.connect(pL); this.dL.connect(this.dR); this.dR.connect(pR); this.dR.connect(dl); dl.connect(fb); fb.connect(this.dL);
    pL.connect(this.master); pR.connect(this.master); this.setTempo(100);
    // パートの束
    this.parts = [];
    for (let p = 0; p < 7; p++) {
      const inp = G(1), dry = ctx.createStereoPanner(), r = G(0), c = G(0), d = G(0);
      dry.pan.value = [0, -.12, .1, 0, .14, -.2, .18][p];
      inp.connect(dry); dry.connect(this.master); dry.connect(r); r.connect(this.rev); dry.connect(c); c.connect(this.cho); dry.connect(d); d.connect(this.dly);
      this.parts.push({ inp, r, c, d, voice: 0 });
    }
    for (let p = 0; p < 7; p++) this.setVoice(p, 0);
    const nb = ctx.createBuffer(1, sr * 2, sr), nd = nb.getChannelData(0), R = rng(5); for (let i = 0; i < nd.length; i++) nd[i] = R(); this.noise = nb;
    this.saw = ctx.createPeriodicWave(new Float32Array(40), Float32Array.from({ length: 40 }, (_, i) => i ? Math.pow(i, -1.35) : 0));   // 声門波
  }
  setTempo(bpm) { const b = 60 / bpm, t = this.ctx.currentTime; this.dL.delayTime.setTargetAtTime(Math.min(1.9, b * .75), t, .05); this.dR.delayTime.setTargetAtTime(Math.min(1.9, b * .75), t, .05); }
  setVoice(p, v) {
    const P = this.parts[p], d = p === 0 ? { rev: KITS[v].room } : VOICES[p][v], t = this.ctx.currentTime;
    P.voice = v; P.r.gain.setTargetAtTime(d.rev || 0, t, .01); P.c.gain.setTargetAtTime(d.cho || 0, t, .01); P.d.gain.setTargetAtTime(d.dly || 0, t, .01);
  }
  setVol(p, v) { this.parts[p].inp.gain.setTargetAtTime(v, this.ctx.currentTime, .01); }
  _buf(id, gen) {
    let b = this.cache.get(id); if (b) { this.cache.delete(id); this.cache.set(id, b); return b; }
    const ch = gen(); b = this.ctx.createBuffer(ch.length, ch[0].length, this.ctx.sampleRate); ch.forEach((c, i) => b.copyToChannel(c, i));
    this.cache.set(id, b); if (this.cache.size > 260) this.cache.delete(this.cache.keys().next().value);
    return b;
  }
  melBuf(p, v, note) {
    const V = VOICES[p][v], sr = this.ctx.sampleRate;
    if (V.k !== 'piano' && V.k !== 'pluck' && V.k !== 'modal') return null;
    return this._buf(`m${p}.${v}.${note}`, () => V.k === 'piano' ? genPiano(note, sr) : V.k === 'pluck' ? genPluck(note, sr, V) : genModal(note, sr, V));
  }
  drumBuf(kit, key, rr) { return this._buf(`d${kit}.${key}.${rr}`, () => genDrum(kit, key, rr, this.ctx.sampleRate)); }
  // vel 0-1。dur = 秒 (null なら off() まで)。戻り値 {off(t)}
  play(p, note, vel, t, dur = null) {
    const ctx = this.ctx; t = Math.max(t, ctx.currentTime);
    const v = this.parts[p].voice, V = VOICES[p][v], f0 = mtof(note), dst = this.parts[p].inp;
    const env = ctx.createGain(), rel = ctx.createGain(); env.connect(rel); rel.connect(dst); const srcs = [], ends = [];
    const start = (n, off) => { n.start(t, off || 0); srcs.push(n); };
    const peak = V.g * (.25 + .75 * vel);
    env.gain.setValueAtTime(0, t);
    let natural = Infinity, tremIn = env;
    if (V.trem) { const tr = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); tr.gain.value = 1 - V.trem[1] / 2; l.frequency.value = V.trem[0]; lg.gain.value = V.trem[1] / 2; l.connect(lg); lg.connect(tr.gain); tr.connect(env); start(l); tremIn = tr; }
    if (V.k === 'piano' || V.k === 'pluck' || V.k === 'modal') {
      const b = this.melBuf(p, v, note), s = ctx.createBufferSource(), lp = ctx.createBiquadFilter();
      s.buffer = b; lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.value = Math.min(18000, Math.max(f0 * 2, 900) + 15000 * vel * vel);
      s.connect(lp); lp.connect(tremIn); env.gain.setValueAtTime(peak, t); start(s); natural = b.duration;
    } else if (V.k === 'fm') {
      const car = ctx.createOscillator(); car.frequency.value = f0; car.connect(tremIn);
      for (const o of V.ops) { const m = ctx.createOscillator(), mg = ctx.createGain(); m.frequency.value = f0 * o.r; const dev = f0 * o.r * o.i * (.2 + .8 * vel); mg.gain.setValueAtTime(dev, t); mg.gain.setTargetAtTime(dev * o.s, t, o.d); m.connect(mg); mg.connect(car.frequency); start(m); }
      start(car); env.gain.linearRampToValueAtTime(peak, t + V.a); env.gain.setTargetAtTime(peak * V.sus, t + V.a, V.dec / 3); if (!V.sus) natural = V.dec * 2.4;
    } else if (V.k === 'voice') {
      // 息 + 声門波 → フォルマント。ゆらぎのある2人ぶん
      const mixN = ctx.createGain(); for (const [f, g, bw] of V.f) { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = Math.min(9, f / bw * .7); const gg = ctx.createGain(); gg.gain.value = g * 2.4; mixN.connect(bp); bp.connect(gg); gg.connect(tremIn); }
      const body = ctx.createGain(); body.gain.value = .12; mixN.connect(body); body.connect(tremIn);
      (V.robot ? [0] : [-6, 6]).forEach((det, i) => {
        const o = ctx.createOscillator(); if (V.robot) o.type = 'sawtooth'; else o.setPeriodicWave(this.saw); o.frequency.value = f0; o.detune.value = det;
        if (!V.robot) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 4.9 + i * .5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(14, t + .5); l.connect(lg); lg.connect(o.detune); start(l); }
        const og = ctx.createGain(); og.gain.value = V.robot ? .8 : .5; o.connect(og); og.connect(mixN); start(o);
      });
      if (!V.robot) { const n = ctx.createBufferSource(); n.buffer = this.noise; n.loop = true; const ng = ctx.createGain(); ng.gain.value = .03; n.connect(ng); ng.connect(mixN); start(n, (note * .037) % 1); }
      env.gain.linearRampToValueAtTime(peak, t + V.a); if (V.s < 1) env.gain.setTargetAtTime(peak * V.s, t + V.a, (V.d || .3) / 3);
    } else {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; const [fc, q, amt, fd] = V.lp, tr = Math.pow(2, (note - 60) / 24);
      lp.Q.value = q; const top = Math.min(16000, fc * tr + amt * (.3 + .7 * vel)), bot = Math.min(16000, fc * tr);
      lp.frequency.setValueAtTime(Math.min(16000, V.a > .03 ? bot * .7 : top), t);
      if (V.a > .03) lp.frequency.linearRampToValueAtTime(top, t + V.a);
      lp.frequency.setTargetAtTime(bot + (top - bot) * .3, t + Math.max(V.a, .002), fd / 2);
      lp.connect(tremIn);
      let vibG = null; if (V.vib) { const l = ctx.createOscillator(); vibG = ctx.createGain(); l.frequency.value = V.vib[0]; vibG.gain.setValueAtTime(0, t); vibG.gain.setValueAtTime(0, t + V.vib[2]); vibG.gain.linearRampToValueAtTime(V.vib[1], t + V.vib[2] + .35); l.connect(vibG); start(l); }
      V.osc.forEach(([w, r, det, g], i) => {
        const o = ctx.createOscillator(), og = ctx.createGain(); o.type = w; o.frequency.value = f0 * r; o.detune.value = det; og.gain.value = g; if (vibG) vibG.connect(o.detune); o.connect(og);
        if (V.wide) { const pn = ctx.createStereoPanner(); pn.pan.value = V.wide * (V.osc.length > 1 ? i / (V.osc.length - 1) * 2 - 1 : 0); og.connect(pn); pn.connect(lp); } else og.connect(lp);
        start(o);
      });
      if (V.air) { const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = this.noise; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, f0 * 2); bp.Q.value = 1.2; ng.gain.value = V.air * 4; n.connect(bp); bp.connect(ng); ng.connect(tremIn); start(n, (note * .041) % 1); }
      if (V.key) { const n = ctx.createBufferSource(), ng = ctx.createGain(); n.buffer = this.noise; ng.gain.setValueAtTime(V.key * 2, t); ng.gain.setTargetAtTime(0, t, .004); n.connect(ng); ng.connect(tremIn); start(n); }
      env.gain.linearRampToValueAtTime(peak, t + V.a); env.gain.setTargetAtTime(peak * V.s, t + V.a, V.d / 3);
    }
    let done = false; const voice = { p, t, end: natural === Infinity ? Infinity : t + natural };
    const stopAt = x => { for (const s of srcs) try { s.stop(x); } catch (_) {} };
    voice.off = when => {
      if (done) return; done = true; const x = Math.max(when, t + .012, ctx.currentTime), tau = V.rel / 3;
      rel.gain.setValueAtTime(1, x); rel.gain.setTargetAtTime(0, x, Math.max(.006, tau)); voice.end = x + Math.max(.04, V.rel * 2.4); stopAt(voice.end);
    };
    voice.kill = () => { const x = ctx.currentTime; done = true; rel.gain.cancelScheduledValues(x); rel.gain.setTargetAtTime(0, x, .006); voice.end = x + .05; stopAt(voice.end); };
    srcs[srcs.length - 1].onended = () => { try { rel.disconnect(); } catch (_) {} };
    if (dur != null) voice.off(t + dur); else if (natural !== Infinity) stopAt(t + natural);
    this._track(voice);
    return voice;
  }
  drum(key, vel, t) {
    const ctx = this.ctx; t = Math.max(t, ctx.currentTime); const kit = this.parts[0].voice;
    const s = ctx.createBufferSource(), g = ctx.createGain(), pn = ctx.createStereoPanner();
    s.buffer = this.drumBuf(kit, key, this.rr++ % 3); g.gain.value = 1.5 * (.2 + .8 * vel * vel);
    pn.pan.value = [0, 0, .22, -.3, -.35, .12, .22, -.22, .35, 0, -.28, .4, .25, 0, .22, -.38][key];
    s.connect(g); g.connect(pn); pn.connect(this.parts[0].inp);
    if (key === 2 || key === 6 || key === 14) { if (this.openHat) { this.openHat.gain.setTargetAtTime(0, t, .012); } this.openHat = key === 14 ? g : null; }
    s.onended = () => { try { pn.disconnect(); } catch (_) {} };
    s.start(t); return { off() {}, kill() { try { s.stop(); } catch (_) {} } };
  }
  click(t, head) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.value = head ? 1760 : 1175; g.gain.setValueAtTime(.16, t); g.gain.setTargetAtTime(0, t + .004, .012); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + .12); }
  _track(v) { const now = this.ctx.currentTime; this.live = this.live.filter(x => x.end > now); this.live.push(v); if (this.live.length > 72) this.live.shift().kill(); }
  panic() { this.live.forEach(v => v.kill()); this.live = []; }
}
SoundSetEngine.VOICES = VOICES; SoundSetEngine.KITS = KITS; SoundSetEngine.DRUM_NAMES = DRUM_NAMES;
global.SoundSetEngine = SoundSetEngine;

// ===================================================== ルーパーの時間 (純粋関数。1拍 = 96 tick、1小節 = 384)
const BAR = 384, S16 = 24;
const QUANT = { off: 0, '16': 24, '8': 48, '8t': 32, '16t': 16 };
const SoundSetTime = {
  BAR, S16, QUANT,
  quantize: (tick, q) => q ? Math.round(tick / q) * q : tick,
  // まっすぐな tick → 跳ねた tick。unit の裏を sw (0.5-0.75) の位置へ。拍の順番は入れ替わらない
  warp(t, unit, sw) { const c = unit * 2, b = Math.floor(t / c) * c, x = t - b; return b + (x < unit ? x * 2 * sw : 2 * unit * sw + (x - unit) * 2 * (1 - sw)); },
  unwarp(t, unit, sw) { const c = unit * 2, b = Math.floor(t / c) * c, x = t - b, m = c * sw; return b + (x < m ? x / (2 * sw) : unit + (x - m) / (2 * (1 - sw))); },
  // 最初の音の位置 → その録音の先頭小節。後半から弾き始めたら弱起 (次の小節が頭)
  takeStart(firstQ) { const bar = Math.floor(firstQ / BAR); return firstQ - bar * BAR >= BAR / 2 ? (bar + 1) * BAR : bar * BAR; },
  // 離した位置 → 小節数。7/8 を過ぎる か、音の入った小節を1拍以上過ぎていれば切り上げ。1-16
  takeBars(start, end, lastNoteQ) {
    const len = Math.max(0, end - start), whole = Math.floor(len / BAR), frac = len - whole * BAR;
    const inPart = lastNoteQ >= start + whole * BAR;
    return Math.max(1, Math.min(16, whole + (frac >= BAR * 7 / 8 || (inPart && frac >= BAR / 4) ? 1 : 0)));
  },
};
global.SoundSetTime = SoundSetTime;
})(typeof window !== 'undefined' ? window : globalThis);
