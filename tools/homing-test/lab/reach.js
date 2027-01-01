// 手ざわりで移る人の、前の石から次の石までの段数 (弱い = 前の強さ 6/.2, 今 = 12/.15)
const F=require('./rev8/fake.js');const room=process.argv[2],out=[];
for(const [nm,patch] of [['前',[["12*Math.max(0,load[PK.keyOf(d)]-.15)","6*Math.max(0,load[PK.keyOf(d)]-.2)"]]],['今',[]]]){const J=[];for(let seed=1;seed<=4;seed++){let x=seed*991;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;const H=F('homing',{seed,patch,ls:{ponkey_homing_v01:JSON.stringify({room,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);let h=null,last=null,n=H.now;
 H.run(150,()=>{if(H.e('st')==='done')return false;if(H.now<n)return;if(h!=null){H.dev('keyup',{key:h});h=null;n=H.now+120;return;}const u=H.raised().filter(k=>k!==last);if(!u.length)return;h=u[R(u.length)];const d=H.e(`PK.degOf(${h})`);if(last!=null)J.push(Math.abs(d-H.e(`PK.degOf(${last})`)));last=h;H.dev('keydown',{key:h});n=H.now+500+R(800);});}
 J.sort((a,b)=>a-b);out.push(`${nm}: 平均 ${(J.reduce((a,b)=>a+b)/J.length).toFixed(2)}段 中央 ${J[J.length>>1]} 9割が ${J[J.length*.9|0]}段以内 最大 ${J[J.length-1]}`);}
console.log(room,out.join(' | '));
