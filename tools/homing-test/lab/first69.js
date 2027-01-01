// 最初の1曲の終わり: 生で鳴った伴奏と聴き直し・リンク越しの伴奏が小節ごとに同じか。弾き続ける人 play / 24小節より前にやめた人 quit / 2曲目 second。部屋 型 種
const F=require('./rev8/fake2.js');const [,,room,mode,sd]=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,...(mode==='second'?{n:1}:{})})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.run(.3);
H.e("globalThis.__b=Array(34).fill(0).map(()=>[]);{const B=band;band=function(n,at,w){if(n<544)__b[n>>4].push(w);return B(n,at,w)}}");
let h=null,nx=0,low=9;H.dev('keydown',{key:H.e('PK.keyOf(tgt[0])')});h=H.e('PK.keyOf(tgt[0])');
H.run(200,()=>{if(H.e('st')!=='run')return false;if(H.now<nx)return;nx=H.now+500+rnd()*900;if(h!=null)H.dev('keyup',{key:h});h=null;if(mode==='quit'&&H.e('pos()')>300)return;const g=H.e('tgt.slice()'),d=rnd()<.12&&g.length?g[0]:rnd()*16|0;h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});});if(h!=null)H.dev('keyup',{key:h});
const live=H.e('__b.map(a=>a.slice())'),avg=a=>a.reduce((x,y)=>x+y,0)/a.length,home=H.e('S.take[S.room].l.filter(Boolean).length');H.run(1);
const cmp=()=>{H.run(200,()=>H.e('st')==='play');const b=H.e('__b.map(a=>a.slice())');let m=0;for(let q=24;q<32;q++)m=Math.max(m,Math.abs(avg(b[q])-avg(live[q])));return m.toFixed(2);};
H.e('__b.forEach(a=>a.length=0);listen()');const a=cmp();H.run(1);const code=H.e('enc(S.room,S.take[S.room])');H.e('__b.forEach(a=>a.length=0);guest=dec('+JSON.stringify(code)+').t;listen(guest)');const c=cmp();
const min=Math.min(...live.slice(24,32).flat());console.log(room,mode,sd,'Home',home,'最後8の最低',min.toFixed(2),'聴き直しのずれ',a,'リンクのずれ',c,(mode==='play'?min>=.53:mode==='quit'?min<.4:true)?'○':'✗',mode==='second'?live.slice(24,32).map(a=>avg(a).toFixed(2)).join():'','err',H.errs.length);
