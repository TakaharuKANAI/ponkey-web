// 続けて6曲弾いた時の鍵ごとの負担。通電 = 浮き始め KICK ms を100% + その後 DUTY + 打鍵は100%で FIRE ms。60秒窓の最大
const [KICK,DUTY,FIRE]=[+process.argv[4]||25,+process.argv[5]||.2,100];
const F=require('./rev8/fake.js');const room=process.argv[2],who=process.argv[3]||'追う';
const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,best:{[room]:30}})}});let x=77;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;H.run(.5);H.touch();H.run(.3);
const B=[];let last=H.now,was=Array(16).fill(0),hi=0;const T0=H.now,kick=Array(16).fill(0),ups=Array(16).fill(0),upT=Array(16).fill(0);
const sec=()=>{const i=Math.floor((H.now-T0)/1000);while(B.length<=i)B.push(Array(16).fill(0));return B[i];};
let h=null,n=0,songs=0;
H.run(700,()=>{const s=H.e('st'),up=H.raised(),dt=H.now-last,b=sec();last=H.now;for(let k=0;k<16;k++){const u=up.includes(k);if(u){if(!was[k]){kick[k]=KICK;ups[k]++;}const q=Math.min(kick[k],dt);kick[k]-=q;b[k]+=q+(dt-q)*DUTY;upT[k]+=dt;}was[k]=u;}
 for(;hi<H.hits.length;hi++)b[H.hits[hi][1]]+=FIRE;
 if(s==='done'){if(h!=null){H.dev('keyup',{key:h});h=null;n=H.now+2500;songs++;if(songs>=5)return false;}}
 if(H.now<n)return;if(h!=null)H.dev('keyup',{key:h});const u=H.e('tgt.map(d=>PK.keyOf(d))');h=who==='追う'&&u.length?u[R(u.length)]:who==='押し続け'&&u.length?u[0]:R(16);H.dev('keydown',{key:h});n=H.now+(who==='押し続け'?2400:400+R(700));});
const sumW=(k,i,w)=>{let a=0;for(let j=i;j<i+w&&j<B.length;j++)a+=B[j][k];return a/10/w;},max=w=>{let m=[0,0];for(let k=0;k<16;k++)for(let i=0;i+w<=B.length;i++){const v=sumW(k,i,w);if(v>m[0])m=[v,k,i];}return m;};
const T=B.length,tot=B.reduce((a,r)=>a+r.reduce((p,q)=>p+q,0),0)/10/T;
console.log(room,who,songs+'曲',T+'秒 打鍵',H.hits.length,'浮き始め',ups.reduce((a,b)=>a+b),'| 一番熱い鍵の通電: 全体',max(T-1)[0].toFixed(1)+'% 60秒',max(60)[0].toFixed(1)+'% 20秒',max(20)[0].toFixed(1)+'% (鍵'+(max(60)[1]+1)+')','| 全鍵の合計',(tot/100).toFixed(2)+'本ぶん | 一番長く浮く鍵',(Math.max(...upT)/T/10).toFixed(0)+'% | 鍵ごと',upT.map(v=>Math.round(v/T/10)).join(' '),'err',H.errs.length);
