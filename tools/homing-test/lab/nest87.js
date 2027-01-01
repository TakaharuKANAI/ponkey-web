// Nest の寄り道の数と、音の広がり。家は変わり目に着く、旅人は寄り道を n 個してから着く。部屋 寄り道の数 種
const F=require('./rev8/fake2.js');const [,,room,ns,sd='1']=process.argv,n=+ns||0;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,two:true,nest:true,told:1,n:1,best:{}})}});if(process.env.SET)H.e(process.env.SET+';1');H.run(.5);H.touch();H.run(.3);
const h=[null,null],last=[4,11];const pr=(s,d)=>{if(h[s]!=null)H.dev('keyup',{key:h[s]});h[s]=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h[s]});last[s]=d;};const done=new Set(),rv=new Set(),W=[],R=[],slots=n?[...Array(n)].map((_,i)=>5+i*(8.5/Math.max(1,n-1||1))):[];
const T=/^[0-9]/.test(ns)?'':ns;let sl=-1;const ho=H.e('hs()');pr(ho,H.e('tgt.slice()').find(d=>(d>7)===!!ho));let lw=0;
H.run(220,()=>{if(H.e('st')!=='run')return false;const p=H.e('pos()'),b=Math.floor(p/16),f=p-b*16;if(b<0||b>31)return;const q=f*H.e('ms()'),w=1-ho;
 if(b<31)slots.forEach((x,i)=>{const k=b+'_'+i;if(f>=x&&!rv.has(k)){rv.add(k);pr(w,w*8+((last[w]-w*8+1+(i%2))%8));}});
 if(T&&b<31){const u=Math.floor(p/(T==='長'?6:2));if(u!==sl&&(T==='乱'||T==='連'&&f>4||T==='長'&&(b%2===1||f>5))){sl=u;pr(w,w*8+(T==='連'?(last[w]-w*8):T==='乱'?Math.floor(rnd()*8):(last[w]-w*8+3)%8));}}
 for(const s of [0,1]){const k=b+'_'+s;if(s===w&&(T==='乱'||T==='長'&&b%2===1))continue;if(done.has(k)||q<120+(s===w?70:0)+rnd()*40)continue;const c=H.e('tgt.slice()').filter(d=>(d>7)===!!s).sort((x,y)=>Math.abs(x-last[s])-Math.abs(y-last[s]));if(!c.length)continue;done.add(k);if(s===w)R.push(H.e('roamed'));pr(s,c[0]);}
 if(f>8&&b!==lw){lw=b;W.push(H.e('warm'));}});
const av=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),o=H.e('({t:both.slice(0,32).filter(x=>x===3).length,w:wend})');
console.log(room,'寄り道',ns,'2人',o.t,'寄った石',o.w,'| roamed',av(R).toFixed(2),'| 温かさ 平均',av(W).toFixed(2),'最大',Math.max(...W).toFixed(2),'| 8小節ごと',[0,8,16,24].map(i=>av(W.slice(i,i+8)).toFixed(2)).join(' '),'| .6以上',W.filter(x=>x>=.6).length,'.8以上',W.filter(x=>x>=.8).length,'.9以上',W.filter(x=>x>=.9).length,'err',H.errs.length);
