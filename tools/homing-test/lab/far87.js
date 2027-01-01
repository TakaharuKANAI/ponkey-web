// 一人の遠出の大きさと音の広がり。部屋 型 種。型: なし | 距離1..5(変わり目の前に、家から離れた外れ音を1つ。4歩押す) | 長1..5(8歩押す) | 乱(2歩ごとにでたらめな石) | 乱灯(1小節に4つでたらめ+変わり目に必ず灯り)
const F=require('./rev8/fake2.js');const [,,room,sty,sd='1']=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,told:1,n:3,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);
let h=null,last=6;const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});last=d;};pr(H.e('tgt[0]'));const done=new Set(),off=new Set(),W=[];let lw=0,ls=-1;
const D=+(sty.match(/\d/)||[0])[0],at=/長/.test(sty)?7:11,R=/乱/.test(sty);
H.run(220,()=>{if(H.e('st')!=='run')return false;const p=H.e('pos()'),b=Math.floor(p/16),f=p-b*16;if(b<0||b>31)return;
 if(R){const s=Math.floor(p/(sty==='乱'?2:4));if(s!==ls&&(sty==='乱'||f>3)){ls=s;pr(Math.floor(rnd()*16));}}
 if(D&&b<31&&f>=at&&!off.has(b)){off.add(b);const o=H.e(`[...Array(16).keys()].filter(d=>!isTone(d,prog[${b}])&&!harsh(d,prog[${b}]))`).sort((x,y)=>Math.abs(Math.abs(x-last)-D)-Math.abs(Math.abs(y-last)-D));if(o.length)pr(o[0]);}
 if(sty!=='乱'&&!done.has(b)&&f*H.e('ms()')>130+rnd()*40){const c=H.e(`tgtBar===${b}?tgt.slice():[]`).sort((x,y)=>Math.abs(x-last)-Math.abs(y-last));done.add(b);if(c.length)pr(c[0]);}
 if(f>8&&b!==lw){lw=b;W.push(H.e('warm'));}});H.run(.6);
const av=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),o=H.e('({h:count(),t:landed.slice(0,32).filter(x=>x===2).length,tr:trips})');
console.log(room,sty,'帰れた',o.h,'遠くから',o.t,'温かさ 平均',av(W).toFixed(2),'最大',Math.max(...W).toFixed(2),'.8以上',W.filter(x=>x>=.8).length,'.9以上',W.filter(x=>x>=.9).length,'err',H.errs.length);
