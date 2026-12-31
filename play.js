/* play.js — 「画面いっぱいの絵 = 16鍵」のアプリの共通の土台 (2026-12-31)
   画面と入力 / 音 (アプリからだけ) / 時計 / 本体 (claim・鍵の動き・光) / 絵 (WebGL) を受け持ち、遊びの中身は各 HTML が書く。
   ?mute を付けると音をスピーカーへつながない (動作確認用。鳴らした音は PK.log に残る)。
   鍵を浮かせる = lift(k)、浮いた鍵を震わせる = PK.shiver(ms)。
   鍵の動きは「同じ鍵は 120ms 以上あけて4秒に 8 回まで・全体で2秒に 26 回まで」に抑える
   (打鍵は毎回 100% 通電・最大 100ms なので、連打は熱になる)。 */
(function(){
'use strict';
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const MUTE=new URLSearchParams(location.search).has('mute');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const rgb=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16));
const PK={MUTE,log:[],strikes:[],cells:[],env:new Float32Array(16),col:Array.from({length:16},()=>[255,255,255]),clamp,rgb,$};
let A={};

// ───────── 画面
PK.mount=function(app){
  A=app;document.title=app.title;
  const pal=app.palette;
  document.documentElement.style.setProperty('--ink','#'+(app.ink||pal[4]));
  document.body.insertAdjacentHTML('afterbegin',`<main class="phone" id="phone"><canvas id="art" aria-hidden="true"></canvas>
  <header><a class="back" href="index.html" aria-label="Back">‹</a><h1>${app.title}</h1><span id="conn">Offline</span><button id="btnConnect">Connect</button></header>
  <div id="hint">${app.hint||''}</div>
  <div class="stage"><div id="board" role="group" aria-label="16 keys"></div></div>
  <div class="foot">${app.foot||''}</div><div id="toast" role="status"></div></main>`);
  $('phone').style.background='#'+pal[0];
  const b=$('board');
  for(let k=0;k<16;k++){
    const c=document.createElement('div');c.className='cell';c.setAttribute('role','button');c.setAttribute('aria-label','Key '+(k+1));
    c.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}down(k,'s'+e.pointerId);});
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,e=>{const s='s'+e.pointerId;if(held.has(s))up(held.get(s),s);});
    if(app.slide)c.addEventListener('pointermove',e=>{      // 滑らせて弾く: 指が隣の鍵へ入ったら、そこを押したことにする
      const s='s'+e.pointerId;if(!held.has(s))return;const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*4|0,y=(e.clientY-r.top)/r.height*4|0;
      if(e.clientX<r.left||e.clientY<r.top||x>3||y>3)return;if(app.slide!==true&&Math.hypot((e.clientX-r.left)/r.width*4-x-.5,(e.clientY-r.top)/r.height*4-y-.5)>app.slide)return;   // slide が数なら、鍵のまんなか近くを通った時だけ (斜めに滑らせても隣を拾わない)
      if(y*4+x!==held.get(s))down(y*4+x,s);});
    c.oncontextmenu=e=>e.preventDefault();
    b.appendChild(c);PK.cells.push(c);
  }
  $('btnConnect').onclick=connect;
};
if(!Array.prototype.at)Array.prototype.at=function(i){return this[i<0?this.length+i:i];};      // iOS 15.3 以前
const held=new Map();           // src → 鍵
function down(k,src){calmed=false;if(lift[k].on&&A.lift&&+A.lift(k)!==2){lift[k].dn=1;if(pk)drop(k);}else if(A.lift&&+A.lift(k)>0)lift[k].dn=1;audio();if(held.has(src))up(held.get(src),src);held.set(src,k);A.down&&A.down(k,src);}
function up(k,src,cancel){if(held.get(src)!==k)return;held.delete(src);A.up&&A.up(k,src,cancel);}
PK.isHeld=k=>[...held.values()].includes(k);
const KEYS=['Digit1','Digit2','Digit3','Digit4','KeyQ','KeyW','KeyE','KeyR','KeyA','KeyS','KeyD','KeyF','KeyZ','KeyX','KeyC','KeyV'];
const typing=e=>/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='range';
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||typing(e))return;const k=KEYS.indexOf(e.code);if(k>=0){e.preventDefault();down(k,'c'+k);}});
addEventListener('keyup',e=>{if(e.key==='Meta')for(const [s,k] of [...held])if(s[0]==='c')up(k,s);      // Mac は Cmd の間に離したキーを知らせてこない
  const k=KEYS.indexOf(e.code);if(k>=0)up(k,'c'+k);});
addEventListener('blur',()=>{for(const [s,k] of [...held])if(s[0]!=='d')up(k,s,true);});
PK.hint=t=>{const h=$('hint');if(h.dataset.t===t)return;h.dataset.t=t;h.style.opacity=0;setTimeout(()=>{if(h.dataset.t===t){h.innerHTML=t;h.style.opacity=1;}},h.innerHTML?260:0);};
let toastT;PK.msg=(t,ms=3200,html=false)=>{$('toast')[html?'innerHTML':'textContent']=t;$('toast').classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('show'),ms);};
PK.seg=(id,val,fn)=>{const bs=[...$(id).querySelectorAll('button')],paint=v=>bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(v)));
  bs.forEach(b=>b.onclick=()=>{audio();paint(b.dataset.v);fn(b.dataset.v);});paint(val);return paint;};
PK.store=key=>({get(d){try{return Object.assign(d,JSON.parse(localStorage.getItem(key)||'{}'));}catch(_){return d;}},set(v){try{localStorage.setItem(key,JSON.stringify(v));}catch(_){}}});

// ───────── 音
let ac=null,bus=null,wet=null;
function graph(ctx,out){                    // どの context でも同じ配線 (書き出しでの音量確認にも使う)
  const m=ctx.createGain(),lim=ctx.createDynamicsCompressor(),w=ctx.createGain(),cv=ctx.createConvolver(),wl=ctx.createGain();
  m.gain.value=.62;lim.threshold.value=-12;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.18;
  const n=Math.floor(ctx.sampleRate*2.4),ir=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const x=i/n,a=.55-.5*x;lp+=a*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-x,2.6)*Math.min(1,i/400);}}
  cv.buffer=ir;wl.gain.value=.5;w.connect(cv);cv.connect(wl);wl.connect(m);m.connect(lim);if(out)lim.connect(out);
  return{bus:m,wet:w};
}
function audio(){
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();const g=graph(ac,MUTE?null:ac.destination);bus=g.bus;wet=g.wet;ac.onstatechange=flush;}
  if(ac.state!=='running')ac.resume().catch(()=>{});
}
PK.audio=audio;
// 指で触る端末では、押した瞬間ではなく離した瞬間に音が使えるようになる
for(const ev of ['pointerup','touchend','click'])document.addEventListener(ev,audio,true);
let early=[];                                 // 音がまだ使えないうちに押された音。使えるようになったら、直前のぶんだけ、間隔を保ったまま鳴らす
const flush=()=>{if(!ac||ac.state!=='running')return;const t=performance.now(),e=early.filter(n=>t-n.t<450);early=[];const d=Math.max(0,t-Math.min(...e.map(n=>n.at||n.t)));for(const n of e)emit(n.tone,n.pitch,n.dur,n.vel,(n.at||n.t)+d);if(PK.ready)PK.ready();};        // PK.ready = 音が使えるようになった時の知らせ (押し続けている声など)
document.addEventListener('visibilitychange',()=>{if(ac&&!document.hidden)audio();});
const hz=n=>440*Math.pow(2,(n-69)/12);
let nb=null;const noise=ctx=>{if(nb&&nb.sampleRate===ctx.sampleRate)return nb;nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nb;};
// 音色。p = 音の高さ / d = 長さ(秒) / v = 強さ 0-1
const osc=(c,t,type,f,stop)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.start(t);o.stop(stop);return o;};
const env=(c,t,a,peak,dec,to=.0001)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(to,t+a,dec);return g;};
const TONES={
  mallet(c,t,p,d,v,o){const f=hz(p),e=t+1.8,g=env(c,t,.003,.5*v,.28);osc(c,t,'sine',f,e).connect(g);const h=env(c,t,.002,.16*v,.045);osc(c,t,'sine',f*3.93,t+.5).connect(h);h.connect(g);o(g,.4);},
  glass(c,t,p,d,v,o){const f=hz(p),e=t+3.2,g=env(c,t,.004,.3*v,.7);osc(c,t,'sine',f,e).connect(g);const h=env(c,t,.003,.1*v,.3);osc(c,t,'sine',f*2.76,e).connect(h);const q=env(c,t,.002,.045*v,.12);osc(c,t,'sine',f*5.4,t+1).connect(q);h.connect(g);o(g,.75);o(h,.6);o(q,.6);},
  pluck(c,t,p,d,v,o){const f=hz(p),e=t+1.6,lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=1;lp.frequency.setValueAtTime(Math.min(9000,f*9),t);lp.frequency.setTargetAtTime(f*1.6,t,.09);const g=env(c,t,.003,.34*v,.24);osc(c,t,'triangle',f,e).connect(lp);const s=osc(c,t,'sawtooth',f*1.003,e),sg=c.createGain();sg.gain.value=.32;s.connect(sg);sg.connect(lp);lp.connect(g);o(g,.4);},
  soft(c,t,p,d,v,o){const f=hz(p),L=Math.max(.2,d),e=t+L+2.4,g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.2*v,t+Math.min(.12,L*.4));g.gain.setTargetAtTime(.0001,t+L,.35);osc(c,t,'sine',f,e).connect(g);const h=c.createGain();h.gain.value=.22;osc(c,t,'triangle',f*2.002,e).connect(h);h.connect(g);o(g,.7);},
  bass(c,t,p,d,v,o){const f=hz(p),e=t+1.2,g=env(c,t,.006,.5*v,.2),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;osc(c,t,'triangle',f,e).connect(lp);const s=c.createGain();s.gain.value=.25;osc(c,t,'square',f,e).connect(s);s.connect(lp);lp.connect(g);o(g,.08);},
  kick(c,t,p,d,v,o){const g=env(c,t,.002,.95*v,.11),q=osc(c,t,'sine',150,t+.7);q.frequency.setValueAtTime(165,t);q.frequency.exponentialRampToValueAtTime(48,t+.09);q.connect(g);o(g,.03);},
  snare(c,t,p,d,v,o){nz(c,t,'bandpass',1900,.7,.42*v,.06,o,.18);const g=env(c,t,.002,.3*v,.05);osc(c,t,'triangle',196,t+.4).connect(g);o(g,.08);},
  hat(c,t,p,d,v,o){nz(c,t,'highpass',7600,.8,.2*v,.022,o,.05);},
  open(c,t,p,d,v,o){nz(c,t,'highpass',6800,.8,.17*v,.11,o,.1);},
  wood(c,t,p,d,v,o){const g=env(c,t,.001,.45*v,.03);osc(c,t,'sine',hz(p||84),t+.3).connect(g);o(g,.2);},
  // 音楽箱 (子守唄用。とても小さく、角がない)
  box(c,t,p,d,v,o){const f=hz(p),e=t+3.6,g=env(c,t,.012,.26*v,.85);osc(c,t,'sine',f,e).connect(g);const h=env(c,t,.008,.05*v,.22);osc(c,t,'sine',f*3.01,t+1.6).connect(h);h.connect(g);o(g,.9);},
  // 梵鐘: 低い響きに、わずかにずれた2本を重ねて うなり を作る。上の音ほど早く消える
  temple(c,t,p,d,v,o){const f=hz(p),m=c.createGain();m.gain.value=v;for(const [r,a,q] of [[1,.20,3],[1.007,.13,2.6],[2.01,.13,1.5],[2.03,.06,1.3],[2.76,.09,.8],[3.8,.05,.45],[5.3,.035,.2]]){if(f*r>9000)continue;const g=env(c,t,.006,a,q);osc(c,t,'sine',f*r,t+Math.min(14,q*5)).connect(g);g.connect(m);}
    nz(c,t,'lowpass',420,.5,.16,.03,(n)=>n.connect(m),0);o(m,.55);},
  // 寄せて返す息の音
  hush(c,t,p,d,v,o){const n=c.createBufferSource();n.buffer=noise(c);n.loop=true;n.start(t,Math.random()*.5);n.stop(t+d+.1);const b=c.createBiquadFilter();b.type='lowpass';b.Q.value=.3;b.frequency.setValueAtTime(260,t);b.frequency.linearRampToValueAtTime(620,t+d*.42);b.frequency.linearRampToValueAtTime(240,t+d);
    const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16*v,t+d*.42);g.gain.linearRampToValueAtTime(.0001,t+d);n.connect(b);b.connect(g);o(g,.1);},
  buzz(c,t,p,d,v,o){const f=hz(p||43),g=env(c,t,.01,.16*v,.16),lp=c.createBiquadFilter();lp.frequency.value=600;const q=osc(c,t,'sawtooth',f,t+1);q.frequency.exponentialRampToValueAtTime(f*.6,t+.4);q.connect(lp);lp.connect(g);o(g,.1);},
};
function nz(c,t,type,f,q,peak,dec,o,s){const n=c.createBufferSource();n.buffer=noise(c);n.loop=true;n.start(t,Math.random()*.5);n.stop(t+dec*9);const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=env(c,t,.001,peak,dec);n.connect(b);b.connect(g);o(g,s);}
PK.TONES=TONES;
// 音を1つ。at = performance.now() の時刻 (省略 = いま)
PK.sound=function(tone,pitch,{dur=.3,vel=.8,at=0}={}){
  PK.log.push({tone,pitch,vel,at:at||performance.now()});if(PK.log.length>4000)PK.log.splice(0,2000);
  if(!ac||ac.state!=='running'){early.push({tone,pitch,dur,vel,at,t:performance.now()});if(early.length>8)early.shift();return;}
  emit(tone,pitch,dur,vel,at);
};
let ch=null;                                  // いま鳴らしている音の出口。PK.cut() でまとめて静かに切れる
const chan=()=>{if(!ch){ch={d:ac.createGain(),w:ac.createGain()};ch.d.connect(bus);ch.w.connect(wet);}return ch;};
let cuts=0;                                   // PK.cut() の回数。止める前に予約した鍵の動きも、これで取り消す
PK.cut=function(){cuts++;early=[];if(!ch)return;const c=ch,t=ac.currentTime;ch=null;for(const g of [c.d.gain,c.w.gain]){g.setValueAtTime(1,t);g.linearRampToValueAtTime(0,t+.12);}setTimeout(()=>{c.d.disconnect();c.w.disconnect();},400);};
// 触らずに聴く・待つあいだ、画面を消さない
let wake=false,wlk=null,asking=false;
PK.awake=async function(v){
  wake=v;if(!v){if(wlk){wlk.release().catch(()=>{});wlk=null;}return;}
  if(asking||document.hidden||!navigator.wakeLock||(wlk&&!wlk.released))return;
  asking=true;try{const w=await navigator.wakeLock.request('screen');if(wake)wlk=w;else w.release().catch(()=>{});}catch(_){}asking=false;
};
document.addEventListener('visibilitychange',()=>{if(wake&&!document.hidden)PK.awake(true);});
// 触らずに聴く間だけ画面を消さない。置き忘れても電池が減り続けないよう、最後に触ってから10分で解く
let lis=false,lisT=0,touched=false,seenT=0;      // seenT = 最後に触った時刻。5分触っていない間は本体の鍵を打たない (置き忘れの熱。音は続く)
const arm=()=>{if(!lis||!touched)return;clearTimeout(lisT);PK.awake(true);lisT=setTimeout(()=>PK.awake(false),600000);};
PK.listen=v=>{v=!!v;if(v===lis)return;lis=v;clearTimeout(lisT);if(v)arm();else PK.awake(false);};
for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{touched=true;seenT=performance.now();arm();},true);
function emit(tone,pitch,dur,vel,at){
  const o=chan();
  const t=ac.currentTime+Math.max(0,(at||0)-performance.now())/1000+.003;
  TONES[tone](ac,t,pitch,dur,clamp(vel,0,1),(n,s)=>{n.connect(o.d);const g=ac.createGain();g.gain.value=s;n.connect(g);g.connect(o.w);});
}
// 音量の確認: 音の並びを無音のまま書き出し、最大値と実効値を返す
PK.measure=async function(list,sec){const c=new OfflineAudioContext(2,44100*sec,44100),g=graph(c,c.destination);
  for(const n of list)TONES[n.tone](c,n.t,n.pitch,n.dur||.3,n.vel==null?.8:n.vel,(x,s)=>{x.connect(g.bus);const q=c.createGain();q.gain.value=s;x.connect(q);q.connect(g.wet);});
  const d=(await c.startRendering()).getChannelData(0);let p=0,r=0;for(const x of d){p=Math.max(p,Math.abs(x));r+=x*x;}return{peak:+p.toFixed(3),rms:+Math.sqrt(r/d.length).toFixed(3)};};

// 音 + 鍵の動き + 光 + 画面の光。k = 鍵 (null なら音だけ)
PK.note=function(k,tone,pitch,o={}){
  PK.sound(tone,pitch,o);if(k==null)return;
  const c=cuts,go=()=>{if(c===cuts)PK.hit(k,o.color,o);},w=(o.at||0)-performance.now();w>4?setTimeout(go,w):go();
};
PK.hit=function(k,color,{vel=.8,strike=true,glow=1,move=k}={}){   // move = 動かす鍵 (光る鍵と別にしたいとき)
  if(color)PK.col[k]=typeof color==='string'?rgb(color):color;
  PK.env[k]=Math.max(PK.env[k],glow);if(strike)fire(move,vel);led();
};

// ───────── 時計 (少し先まで予約して、音の時刻をぶれさせない)
PK.clock=function(stepMs,cb){
  let next=0,n=0,on=false;
  setInterval(()=>{if(!on)return;const now=performance.now();if(now-next>500)next=now+20;while(on&&next<now+(document.hidden?1500:70)){cb(n++,next);next+=stepMs();}},16);
  return{start(delay=60){n=0;next=performance.now()+delay;on=true;},stop(){on=false;},get on(){return on;},get n(){return n;},get next(){return next;}};
};

// ───────── 本体
let pk=null,quiet=false,claimed=false,ledsClaimed=false,inflight=0,frameSent='',ledT=null;
const lastHit=new Float64Array(16).fill(-1e9),recent=Array.from({length:16},()=>[]);
function tx(f){if(!pk)return;try{const r=f();if(r&&r.then){inflight++;r.then(()=>inflight--,()=>inflight--);}}catch(_){}}
function fire(k,vel){
  const now=performance.now();if(now-lastHit[k]<120||now-seenT>300000)return;
  const r=recent[k];while(r.length&&now-r[0]>4000)r.shift();if(r.length>=8)return;
  while(PK.strikes.length&&now-PK.strikes[0]>2000)PK.strikes.shift();
  if(PK.strikes.length>=26)return;
  if(PK.strikes.length>=4&&now-PK.strikes[PK.strikes.length-4]<30)return;     // 同時に打つのは4鍵まで (電源の負担)
  lastHit[k]=now;r.push(now);PK.strikes.push(now);if(lift[k].on){drop(k);lift[k].rest=now+260;}      // 浮いている鍵を打つ = いったん落とす
  if(!pk||quiet)return;                       // quiet = 本体がふだんの演奏へ戻った → もう鍵を動かさない
  if(pk.hasFeature('SOL_API'))tx(()=>pk.solFire(k,clamp(Math.round(40+vel*80),40,120)));else tx(()=>pk.noteOn(0,k,100));
}
// 自分でかけたタイマーの終わりなど、頼まれた合図の時だけ: 5分触っていなくても15秒だけ鍵を動かしてよい (1分に1度まで)
let callT=-1e9;PK.call=function(){const n=performance.now();if(n-callT<60000)return;callT=n;seenT=Math.max(seenT,n-300000+15000);};
// 鍵を浮かせる: アプリは lift(k) を書くだけ。0 = 下げる / 1 = 浮かせる (押したら下がったまま。いったん 0 になるまで上げ直さない) / 2 = 押しても浮かせ続ける (指を押し返す綱・手ごたえ)。
//   数が大きいほど先 (3 以上は 1 と同じ動きで優先だけ高い)。本体の決まりで同時に4本まで。1本は続けて20秒まで、そのあと4秒休む。5分触らない間・停止中・別タブでは浮かせない。
//   浮かせ続けるのは弱い電流 (PWM) なので、打ち続けるより熱くならない。
const lift=Array.from({length:16},()=>({on:0,at:0,sent:0,rest:0,dn:0}));let calmed=false,singT=0;PK.lifted=k=>!!lift[k].on;PK.lifts=[];
function lifts(){
  const now=performance.now(),ok=!!(A.lift&&pk&&claimed&&!quiet&&!calmed&&!document.hidden&&now-seenT<300000&&pk.hasFeature('SOL_API')&&pk.solHold),want=[];
  for(let k=0;k<16;k++){const l=lift[k],v=ok?+A.lift(k)||0:0;if(!v)l.dn=0;if(v&&!(l.dn&&v!==2)&&now>=l.rest)want.push([v===2?2.5:v,k]);}
  want.sort((a,b)=>b[0]-a[0]||lift[b[1]].on-lift[a[1]].on);const keep=new Set(want.slice(0,4).map(w=>w[1]));
  for(let k=0;k<16;k++)if(lift[k].on&&!keep.has(k))drop(k);
  for(const k of keep){const l=lift[k];if(!l.on){l.on=1;l.at=now;l.sent=0;PK.lifts.push([now,k]);if(PK.lifts.length>2000)PK.lifts.splice(0,1000);}
    if(now-l.at>20000){drop(k);l.rest=now+4000;continue;}if(now-l.sent>500){l.sent=now;tx(()=>pk.solHold(k,900));}}
  if(singT&&now>singT){singT=0;tx(()=>pk.solSingStop());}
}
function drop(k){lift[k].on=0;tx(()=>pk.solRelease(k));}
setInterval(lifts,70);
// 浮いている鍵を細かく震わせる (低い 50〜70Hz。音ではなく手ざわり)。浮いている鍵が無ければ何もしない
let sung=[0,0];
PK.shiver=function(ms=250,hz=55){if(!pk||quiet||!lift.some(l=>l.on)||!pk.hasFeature('SOL_SING'))return;const n=performance.now(),h=Math.round(clamp(hz,50,70)),on=singT>n;singT=n+Math.min(ms,1200);
  if(on&&(n-sung[0]<90||h===sung[1]&&n-sung[0]<400))return; // 毎フレーム呼ばれても、送るのは必要な時だけ
  sung=[n,h];tx(()=>pk.solSing(h));};
function led(){
  if(!pk||!claimed||!pk.hasFeature('LED_RGB_FRAME')||ledT)return;
  ledT=setTimeout(()=>{ledT=null;if(!pk||!claimed)return;if(inflight>2)return led();
    const f=[];for(let k=0;k<16;k++){const b=(A.led&&A.led(k))||[0,0,0],e=PK.env[k]>.12?PK.env[k]:0;f.push([0,1,2].map(j=>Math.min(255,Math.round(clamp(Math.max(b[j],PK.col[k][j]*e),0,255)/8)*8)));}
    const s=f.join();if(s!==frameSent){frameSent=s;tx(()=>pk.ledFrame(f));}},33);
}
setInterval(led,66);
function setConn(){$('conn').className=pk?'ok':'';$('conn').textContent=!pk?'Offline':claimed?'Connected':'Limited';$('btnConnect').textContent=pk?'Disconnect':'Connect';}
function doClaim(){
  quiet=false;
  if(!(pk.hasFeature('CLAIM')&&pk.hasFeature('KEY_EVENTS'))){PK.msg('This PONKEY firmware can’t hand over its keys (v4.5.70 or later needed).');return;}
  ledsClaimed=pk.hasFeature('LED_CLAIM');tx(()=>pk.claim({grid:true,partKeys:true,leds:ledsClaimed}));claimed=true;
  if(pk.hasFeature('PASSTHRU_DECL'))tx(()=>pk.passthru([16]));
  // 光の機能情報は後から届くことがある → 光だけ借り直す
  [300,1000,2500].forEach(ms=>setTimeout(claimLeds,ms));
}
function claimLeds(){if(!pk||!claimed||ledsClaimed||!pk.hasFeature('LED_CLAIM'))return;ledsClaimed=true;frameSent='';tx(()=>pk.claim({grid:true,partKeys:true,leds:true}));}
async function restore(){                    // 借りる前の状態へ戻してから切る
  if(!pk)return;if(pk.solAllOff&&pk.hasFeature('SOL_API')){for(const l of lift)l.on=0;tx(()=>pk.solAllOff());}const p=pk,was=claimed;claimed=ledsClaimed=false;quiet=true;                      // 画面の遊びは止めない (庭や途中のゲームを消さないため)
  if(p.hasFeature('LED_RGB_FRAME'))tx(()=>p.ledFrame(Array(16).fill([0,0,0])));if(was)tx(()=>p.release());frameSent='';
  await Promise.race([p._sendQueue,new Promise(r=>setTimeout(r,1000))]);
}
addEventListener('pagehide',()=>{if(pk)restore();});
PK.wire=function(p){
  p.on('keydown',e=>{if(claimed){touched=true;seenT=performance.now();arm();down(e.key,'d'+e.key);}});
  p.on('keyup',e=>up(e.key,'d'+e.key));
  p.on('partdown',e=>{if(!claimed)return;if(e.key===7){calmed=true;A.stop&&A.stop();lifts();return;}A.part&&A.part(e.key);});
  p.on('partup',()=>{if(claimed)tx(()=>p.sendCC(0x53,0));});                       // 長押しで録音が始まるのを止める
  p.on('cc',e=>{if(claimed&&e.cc===0x53&&e.val)tx(()=>p.sendCC(0x53,0));});
  p.on('caps',claimLeds);
  p.on('claim',e=>{if(claimed&&!e.grid&&!e.partKeys){claimed=ledsClaimed=false;quiet=true;setConn();PK.msg('PONKEY is back to normal play. Reconnect to use it here again.');}});
  p.on('disconnect',()=>{if(pk!==p)return;pk=null;for(const l of lift)l.on=0;claimed=ledsClaimed=false;inflight=0;frameSent='';for(const [s,k] of [...held])if(s[0]==='d')up(k,s);setConn();PK.msg('Disconnected');});
};
async function connect(){
  audio();const b=$('btnConnect');
  if(pk){b.disabled=true;await restore();try{pk&&pk.disconnect();}catch(_){}b.disabled=false;return;}
  if(!navigator.bluetooth){PK.msg('This browser can’t connect to PONKEY. Use Chrome or Edge on a computer. You can still play on screen.');return;}
  b.disabled=true;
  try{const p=new Ponkey();PK.wire(p);await p.connect({debug:true,keyEvents:true});pk=p;
    for(let i=0;i<20&&!p.caps.features2;i++)await new Promise(r=>setTimeout(r,100));doClaim();setConn();if(claimed&&A.pony)PK.msg(A.pony,8000,true);
  }catch(e){if(e.name!=='NotFoundError')PK.msg('Couldn’t connect ('+e.name+')');}
  b.disabled=false;
}
// 本体につながっているか。app.pony = つないだ時に出す「本体での遊び方」(英語・短く)
PK.live=()=>!!(pk&&claimed&&!quiet);
PK._fake=p=>{pk=p;PK.wire(p);doClaim();setConn();};      // 動作確認用: にせの本体をつなぐ

// ───────── 絵
const PRE=`precision highp float;
uniform vec2 R;uniform vec4 B;uniform float T;uniform vec3 C[5];uniform vec4 E[16];uniform vec4 X[16];uniform vec4 G;
float sq(float x){return x*x;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float rbox(vec2 p,float b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 film(float t){t=fract(t)*4.;vec3 a=mix(C[1],C[2],smoothstep(0.,1.,t));a=mix(a,C[0],smoothstep(1.,2.,t));a=mix(a,C[3],smoothstep(2.,3.,t));return mix(a,C[1],smoothstep(3.,4.,t));}
vec3 ground(vec2 uv,float s){float f=sin(uv.x*4.2+uv.y*3.1+s+T*.1)+.5*cos(uv.x*7.-uv.y*4.+s*2.-T*.13);
 vec3 c=mix(C[0],C[3],.5+.5*sin(uv.x*3.6+uv.y*3.2+f*.5+s));c=mix(c,C[1],.8*exp(-dot((uv-vec2(.9,1.6))*vec2(1.7,1.4),(uv-vec2(.9,1.6))*vec2(1.7,1.4))));
 return mix(c,C[2],.7*exp(-dot((uv-vec2(.25,.9))*2.4,(uv-vec2(.25,.9))*2.4)));}
vec2 cell(int i){float f=float(i);return vec2(mod(f,4.)+.5,floor(f/4.)+.5);}
`;
PK.x=new Float32Array(64);PK.g=new Float32Array(4);          // 各アプリが絵へ渡す値 (鍵ごとの4つ・全体の4つ)
PK.pal=null;PK.fall=.13;                                       // fall = 光の消える速さ(秒)
PK.art=function(body,each){
  const cv=$('art'),ph=$('phone'),bd=$('board'),gl=cv.getContext('webgl',{antialias:false,alpha:false});
  PK.pal=new Float32Array(A.palette.flatMap(h=>rgb(h).map(v=>v/255)));
  let pr=null,u={},lost=false;
  const init=()=>{
    const mk=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o;};
    pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,PRE+body+`
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec3 c=paint(px/R.x,(px-B.xy)/B.z*4.);
c+=(hash(floor(px/1.5))+hash(floor(px/1.5)+71.)-1.)*.055;gl_FragColor=vec4(c,1.);}`));
    gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const n of 'RBTCEXG')u[n]=gl.getUniformLocation(pr,n);
  };
  if(gl)init();else console.warn('no webgl');
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});
  cv.addEventListener('webglcontextrestored',()=>{init();lost=false;size();});
  let q=Math.min(devicePixelRatio||1,1.6),slow=0,last=0,time=0;const E=new Float32Array(64);
  const size=()=>{cv.width=Math.round(ph.clientWidth*q);cv.height=Math.round(ph.clientHeight*q);gl&&gl.viewport(0,0,cv.width,cv.height);};
  new ResizeObserver(size).observe(ph);size();
  function frame(now){
    const raw=now-last,dt=Math.min(.2,raw/1000);last=now;time+=dt*(calm.matches?.15:1);
    // 描くのが追いつかない機種では、絵の細かさを落とす
    if(raw<200)slow=slow*.97+(raw>26?1:0)*.03;if(slow>.6&&q>.7){q=Math.max(.7,q*.8);slow=0;size();}
    for(let k=0;k<16;k++){PK.env[k]*=Math.exp(-dt/PK.fall);for(let j=0;j<3;j++)E[k*4+j]=PK.col[k][j]/255;E[k*4+3]=PK.env[k];}
    each&&each(dt,time,now);
    if(gl&&!lost){const a=ph.getBoundingClientRect(),b=bd.getBoundingClientRect();
      gl.uniform2f(u.R,cv.width,cv.height);gl.uniform4f(u.B,(b.left-a.left)*q,(b.top-a.top)*q,b.width*q,b.height*q);gl.uniform1f(u.T,time);
      gl.uniform3fv(u.C,PK.pal);gl.uniform4fv(u.E,E);gl.uniform4fv(u.X,PK.x);gl.uniform4fv(u.G,PK.g);gl.drawArrays(gl.TRIANGLES,0,3);}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};
PK.ease=(a,b,dt,up,dn=up)=>a+(b-a)*(1-Math.exp(-dt/(b>a?up:dn)));
// 低い音 = 左下、高い音 = 右上 (PONKEY のふだんの並びと同じ向き)。段 0-15 ↔ 鍵
PK.keyOf=d=>(3-(d>>2))*4+(d&3);PK.degOf=k=>(3-(k>>2))*4+(k&3);
PK.scale=(root,steps)=>d=>{const n=steps.length;return root+12*Math.floor(d/n)+steps[((d%n)+n)%n];};
window.PK=PK;
})();
