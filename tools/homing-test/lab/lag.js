// 本体→アプリの遅れ: 灯りが移って 250〜600ms で押す人 + 遅れ lag ms (± jit)。押す/離すは順番どおりに届く
const F=require('./rev8/fake.js');const room=process.argv[2],lag=+process.argv[3],jit=+process.argv[4],N=6;let tot=0,sw=0,bad=0,zero=0,notes=0,diff=0;
for(let seed=1;seed<=N;seed++){let x=seed*977+lag;const R=()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x80000000;};const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);const q=[];let lastT=0,h=null,seen=null,due=0,upAt=0;
 const send=(t,e)=>{const at=Math.max(lastT,H.now+lag+jit*R());lastT=at;q.push([at,t,e]);};
 const k0=H.e('PK.keyOf(tgt[0])');H.dev('keydown',{key:k0});H.run(.1);H.dev('keyup',{key:k0});
 H.run(150,()=>{while(q.length&&q[0][0]<=H.now){const[,t,e]=q.shift();H.dev(t,e);}if(H.e('st')==='done')return false;const v=H.e('tgtBar');if(v!==seen){seen=v;due=H.now+250+350*R();}
  if(h!=null&&H.now>=upAt){send('keyup',{key:h});h=null;}
  if(due&&H.now>=due){due=0;const u=H.e('tgt.map(d=>PK.keyOf(d))');if(!u.length)return;if(h!=null)send('keyup',{key:h});h=u[Math.floor(R()*u.length)];send('keydown',{key:h});upAt=H.now+(R()<.5?60:900);notes++;}});
 const l=H.e('landed.slice(0,32)');tot+=l.filter(v=>v>=1).length;const ev=H.e('S.take[S.room].ev');zero+=ev.filter(e=>e[2]<=.5).length;diff+=ev.length;bad+=H.errs.length;}
console.log(room,'遅れ',lag+'〜'+(lag+jit)+'ms','着いた',(tot/N).toFixed(1),'押した',notes,'録れた',diff,'最短の音',zero,'err',bad);
