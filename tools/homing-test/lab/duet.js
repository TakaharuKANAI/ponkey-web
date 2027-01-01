const F=require('./rev8/fake.js');const room=process.argv[2];
for(const mode of ['2人とも追う','1人だけ追う','2人ともでたらめ']){const out=[];for(let seed=1;seed<=3;seed++){let x=seed*991;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;
 const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,two:true})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.run(.3);let mx=0,low=99;const P=[{h:null,n:H.now},{h:null,n:H.now+100}];
 H.run(150,()=>{if(H.e('st')==='done')return false;const up=H.raised();mx=Math.max(mx,up.length);
  P.forEach((p,s)=>{if(s&&mode==='1人だけ追う')return;const mine=k=>(k>=8)===(s===0);const sunk=p.h!=null&&!up.includes(p.h)&&H.now>p.n-300;if(!(H.now>p.n||sunk&&mode!=='2人ともでたらめ'))return;
   if(p.h!=null)H.dev('keyup',{key:p.h});p.h=null;const u=mode==='2人ともでたらめ'?[...Array(16).keys()].filter(mine):up.filter(mine);if(!u.length)return;p.h=u[R(u.length)];H.dev('keydown',{key:p.h});p.n=H.now+600+R(800);});});
 const t=H.e('S.take[S.room]');const d=H.e('dec(enc(S.room,S.take[S.room]))');const L0=H.w.PK.log.length;for(const p of P)if(p.h!=null)H.dev('keyup',{key:p.h});H.run(1);H.e('listen()');H.run(150,()=>H.e('st')==='play');const g=H.w.PK.log.slice(L0);
 out.push([H.e('landed')&&t.l.slice(0,32).filter(v=>v>=1).length,t.l.slice(0,32).filter(v=>v===2).length,(t.w.reduce((a,b)=>a+b,0)/33).toFixed(2),'浮き'+mx,d.t.two&&d.t.ev.length===t.ev.length?'往復ok':'往復NG','低'+g.filter(v=>v.tone==='low').length+'高'+g.filter(v=>v.tone==='lead').length,H.errs.length].join('/'));}
 console.log(room,mode,out.join('  '));}
