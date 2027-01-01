// 鍵ごとの浮き: 平均本数 / 一番長く浮く鍵の割合 / 1本の最長連続秒 / 30秒窓での最大割合
const F=require('./rev8/fake.js');const room=process.argv[2];
function meter(){const on=Array(16).fill(0),run=Array(16).fill(0),h=[];let n=0,sum=0,mx=0,w30=0;const win=Array(16).fill(0);return{t(up){const s=new Set(up);n++;sum+=s.size;const row=[];for(let k=0;k<16;k++){const u=s.has(k)?1:0;row.push(u);on[k]+=u;run[k]=u?run[k]+1:0;mx=Math.max(mx,run[k]);win[k]+=u;}h.push(row);return n;},h,win,get r(){return{n,sum,on,mx};}};}
for(const [name,two,mode] of [['Solo',0,'play'],['Duet',1,'play'],['Duet 開始前に放置',1,'idle'],['Solo 開始前に放置',0,'idle']]){
 const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,two:!!two})}});let x=991;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;H.run(.5);H.touch();H.run(.3);
 const P=two?[{h:null,n:0},{h:null,n:0}]:[{h:null,n:0}];const T0=H.now;let last=T0,sum=0,on=Array(16).fill(0),st=Array(16).fill(0),mx=0,tot=0,endAt=null,after=0,afterT=0,off=null;
 H.run(mode==='idle'?400:200,()=>{const up=H.raised(),dt=H.now-last;last=H.now;const s=H.e('st');
  if(mode==='play'&&s==='done'){afterT+=dt;after+=dt*up.length;if(up.length===0&&off===null&&afterT>2000)off=afterT;return;}
  tot+=dt;sum+=dt*up.length;if(mode==='idle'&&!up.length&&off===null&&tot>2000)off=tot;
  for(let k=0;k<16;k++){if(up.includes(k)){on[k]+=dt;st[k]+=dt;mx=Math.max(mx,st[k]);}else st[k]=0;}
  if(mode==='play')P.forEach((p,i)=>{const mine=k=>!two||(k>=8)===(i===0);const sunk=p.h!=null&&!up.includes(p.h)&&H.now>p.n-300;if(!(H.now>p.n||sunk))return;if(p.h!=null)H.dev('keyup',{key:p.h});p.h=null;const u=up.filter(mine);if(!u.length)return;p.h=u[R(u.length)];H.dev('keydown',{key:p.h});p.n=H.now+600+R(800);});});
 console.log(room,name,'平均',(sum/tot).toFixed(2),'本 | 一番浮く鍵',(Math.max(...on)/tot*100).toFixed(0)+'%','| 最長連続',(mx/1000).toFixed(1)+'秒','| 測った秒',(tot/1000).toFixed(0),mode==='play'?'| 終了後 平均 '+(after/Math.max(1,afterT)).toFixed(2)+'本':'','| 全部下りたのは',off===null?'なし':(off/1000).toFixed(0)+'秒後');}
