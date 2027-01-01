// 大人 (下の2段、いつも灯りに着く) と小さい子 (上の2段)。部屋 duet|nest 子ども 種 曲数。子ども: 気まぐれ = 0.3〜1.2秒ごとに押し、そのとき灯りがあれば4割でそれを押す・離すのも気まぐれ / 灯り好き = 灯りを見て0.5〜1.5秒遅れて押し、押さえ続ける / 叩く = 0.15〜0.4秒ごとにでたらめ
const F=require('./rev8/fake2.js');const [,,room,mode,kid,sd='1',N='6']=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,two:true,nest:mode==='nest',told:1,n:2,best:{}})}});if(process.env.SET)H.e(process.env.SET+';1');H.run(.5);H.touch();H.run(.3);const av=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);const out=[];if(!process.env.Q)console.log(room,mode,kid);
for(let g=0;g<+N;g++){let ah=null,al=4,kh=null,nk=0,ku=1e9,seen='',due=0;const hs=[];let lh='';const bk0=H.e('nails');const home=mode==='nest'?H.e('hs()'):-1;
 const A=d=>{if(ah!=null)H.dev('keyup',{key:ah});ah=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:ah});al=d;},K=d=>{if(kh!=null)H.dev('keyup',{key:kh});kh=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:kh});};
 const s0=H.e('tgt.slice()');const f=s0.find(d=>d<8);if(f!==undefined)A(f);else K(s0[0]??11);const done=new Set();let quiet=0,tick=0;const W=[];let lw=-1;
 H.run(220,()=>{if(H.e('st')!=='run')return false;const t=H.hint();if(t!==lh){lh=t;hs.push(H.e('bar(pos())')+1+':'+t);}const n=H.now,p=H.e('pos()'),b=Math.floor(p/16);if(b<0||b>31)return;const T=H.e('tgt.slice()');
  if(!done.has(b)&&(p-b*16)*H.e('ms()')>130+rnd()*30){const c=T.filter(d=>d<8).sort((x,y)=>Math.abs(x-al)-Math.abs(y-al));if(c.length){done.add(b);A(c[0]);}}
  const L=T.filter(d=>d>7);if(kid==='灯り好き'){const k=L.join();if(L.length&&k!==seen){seen=k;due=n+500+rnd()*1000;}if(due&&n>due){due=0;if(L.length)K(L[Math.floor(rnd()*L.length)]);}}
  else if(n>nk){const q=kid==='叩く';nk=n+(q?150+rnd()*250:300+rnd()*900);K(!q&&L.length&&rnd()<.4?L[Math.floor(rnd()*L.length)]:8+Math.floor(rnd()*8));ku=n+(rnd()<.5?200:1e9);}else if(n>ku&&kh!=null){H.dev('keyup',{key:kh});kh=null;ku=1e9;}
  if(p-b*16>8&&b!==lw){lw=b;W.push(H.e('warm'));}});
 if(ah!=null)H.dev('keyup',{key:ah});if(kh!=null)H.dev('keyup',{key:kh});H.run(.6);const o=H.e('({h:count(),t:both.slice(0,32).filter(x=>x===3).length,k:both.slice(0,32).filter(x=>x&2).length,a:both.slice(0,32).filter(x=>x&1).length,w:wend})');
 out.push([hs.filter(x=>/stops next|alone this/.test(x)).length,hs.filter(x=>/Right on the change/.test(x)).length,o.t]);if(!process.env.Q)console.log(` ${g+1} ${home<0?'':home?'子が家  ':'大人が家'} Home${o.h} 2人${o.t} 温かさ${av(W).toFixed(2)} 寄り道${o.w} err${H.errs.length} 「${H.hint()}」 途中 ${hs.slice(1).map(x=>x.slice(0,60)).join(' / ')}`);H.run(3);}

const nb=out.filter(x=>x[0]).length;console.log(!H.errs.length&&(mode==='nest'?!nb&&av(out.map(x=>x[2]))>=22:nb>=2&&nb<=7&&av(out.map(x=>x[2]))>=17)?'○':'✗',room,mode,kid,'ブレイクの予告',out.map(x=>x[0]).join(''),'決めた',out.map(x=>x[1]).join(''),'2人',out.map(x=>x[2]).join(),'err',H.errs.length);
