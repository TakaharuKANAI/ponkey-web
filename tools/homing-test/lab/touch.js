// 手ざわりだけで遊ぶ: 灯っているのに浮いていない鍵の時間 (押している鍵を除く) と、指を離した時に自分の側に浮いた鍵が無い割合
const F=require('./rev8/fake.js');const room=process.argv[2],two=process.argv[3]==='2人';let lit=0,down=0,none=0,ask=0,home=0,tog=0,err=0,mx=0;const why={};
for(let seed=1;seed<=(two?6:6);seed++){let x=seed*991;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,two,best:{[room]:30,[room+'2']:30}})}});H.run(.5);H.touch();H.run(.3);
 const P=(two?[0,1]:[0]).map(s=>({h:null,n:H.now+s*100,last:null}));
 H.run(150,i=>{const st=H.e('st');if(st==='done')return false;const up=H.raised();mx=Math.max(mx,up.length);
  if(st==='run'&&i%6===0)for(const k of H.e('tgt.map(d=>PK.keyOf(d)).filter(k=>![...on.values()].some(h=>h.k===k))')){lit++;if(!H.e(`PK.lifted(${k})`)){down++;const r=H.e(`lift(${k})`)+(P.some(p=>p.last===k)?' 直前に押した鍵':' ほか')+' 浮き'+[...Array(16).keys()].filter(j=>H.e(`PK.lifted(${j})`)).length;why[r]=(why[r]||0)+1;}}
  P.forEach((p,s)=>{const mine=k=>!two||(k>=8)===(s===0);if(H.now<=p.n)return;if(p.h!=null){H.dev('keyup',{key:p.h});p.h=null;p.n=H.now+120;return;}      // 離して 0.12 秒さぐる
   ask++;const u=up.filter(mine).filter(k=>k!==p.last&&!P.some(q=>q.h===k));if(!u.length){none++;p.n=H.now+120;return;}p.h=p.last=u[R(u.length)];H.dev('keydown',{key:p.h});p.n=H.now+500+R(800);});});
 home+=H.e('count()');tog+=H.e('both.filter(v=>v===3).length');err+=H.errs.length;}
console.log(room,two?'2人':'1人','着いた',(home/6).toFixed(1)+'/32',two?'2人とも '+(tog/6).toFixed(1):'','| 灯っているのに浮いていない',(100*down/lit).toFixed(0)+'%','| さぐって浮いた鍵が無い',(100*none/ask).toFixed(0)+'%','最大浮き',mx,'err',err,'|',Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,4).map(v=>v.join(':')).join(' / '));
