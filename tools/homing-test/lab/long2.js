// Duet を続けて3曲: 鍵の通電。灯りを追う2人 / 手ざわりの2人
const [KICK,DUTY]=[25,.2];const F=require('./rev8/fake.js');const room=process.argv[2],who=process.argv[3]||'追う';
const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,two:true,best:{[room]:30,[room+'2']:30}})}});let x=77;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;H.run(.5);H.touch();H.run(.3);
const B=[],was=Array(16).fill(0),kick=Array(16).fill(0);let last=H.now,songs=0,run=0,sum=0,home=0,tog=0;const T0=H.now,P=[0,1].map(s=>({h:null,n:H.now+s*150,last:null}));
H.run(500,()=>{const s=H.e('st'),up=H.raised(),dt=H.now-last,i=Math.floor((H.now-T0)/1000);last=H.now;while(B.length<=i)B.push(Array(16).fill(0));
 for(let k=0;k<16;k++){const u=up.includes(k);if(u){if(!was[k])kick[k]=KICK;const q=Math.min(kick[k],dt);kick[k]-=q;B[i][k]+=q+(dt-q)*DUTY;}was[k]=u;}if(s==='run'){run+=dt;sum+=dt*up.length;}
 if(s==='done'&&P.some(p=>p.h!=null)){home+=H.e('count()');tog+=H.e('both.filter(v=>v===3).length');for(const p of P){if(p.h!=null)H.dev('keyup',{key:p.h});p.h=null;p.n=H.now+2500;}if(++songs>=3)return false;}
 P.forEach((p,side)=>{if(H.now<p.n)return;if(p.h!=null){H.dev('keyup',{key:p.h});p.h=null;p.n=H.now+120;return;}const c=(who==='追う'?H.e('tgt.map(d=>PK.keyOf(d))'):up).filter(k=>(k>=8)===(side===0)&&k!==p.last);if(!c.length){p.n=H.now+120;return;}p.h=p.last=c[R(c.length)];H.dev('keydown',{key:p.h});p.n=H.now+500+R(800);});});
const T=B.length,max=w=>{let m=0;for(let k=0;k<16;k++)for(let i=0;i+w<=T;i++){let a=0;for(let j=i;j<i+w;j++)a+=B[j][k];m=Math.max(m,a/10/w);}return m.toFixed(1)+'%';};
console.log(room,who,songs+'曲 着いた',(home/songs).toFixed(1),'2人とも',(tog/songs).toFixed(1),'| 全鍵の合計',(B.reduce((a,r)=>a+r.reduce((p,q)=>p+q),0)/1000/T).toFixed(2)+'本ぶん | 一番熱い鍵 全体',max(T-1),'60秒',max(60),'20秒',max(20),'| 平均浮き',(sum/run).toFixed(2),'err',H.errs.length);
