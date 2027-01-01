// Nest: 部屋 家の型(守る|離す|いない) 旅人の型(帰る|でたらめ|静か|すぐ)
const F=require('./rev8/fake2.js');const [,,room,kp,wp,sw='']=process.argv;const X=sw==='交代';const out=[];let hintEnd='',says=new Set(),mx=0;for(let sd=1;sd<=4;sd++){let r=sd*7919;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:sd,ls:{ponkey_homing_v01:JSON.stringify({room,two:true,nest:true,swap:X})}});H.run(.5);H.touch();H.run(.3);const K=d=>H.e(`PK.keyOf(${d})`);let kh=null,kt=0,ko=0,ks=-1,wh=null,wn=0,saw=0;
const kr=()=>{if(kh!=null)H.dev('keyup',{key:kh});kh=null;},wr=()=>{if(wh!=null)H.dev('keyup',{key:wh});wh=null;},wd=d=>{wr();wh=K(d);H.dev('keydown',{key:wh});};
{const t=H.e('tgt.slice()');kh=K(t[0]);H.dev('keydown',{key:kh});ks=0;}
H.run(200,()=>{if(H.e('st')==='done')return false;says.add(H.hint());mx=Math.max(mx,H.raised?H.raised().length:0);const t=H.e('tgt.slice()'),b=H.e('tgtBar');
 if(kp!=='いない'){const l=t.filter(d=>d<8!==X);if(l.length&&b!==ks){ks=b;kt=H.now+350+rnd()*300;}if(kt&&H.now>=kt){kt=0;const m=H.e('tgt.filter(d=>d<8!=='+X+')');if(m.length){kr();kh=K(m[0]);H.dev('keydown',{key:kh});if(kp==='離す')ko=H.now+250;}}if(ko&&H.now>=ko){ko=0;kr();}}
 const p=t.find(d=>d>=8!==X);if(wp==='静か')return;if(p===undefined)saw=0;else if(!saw)saw=H.now;
 if((wp==='帰る'||wp==='すぐ')&&saw&&H.now-saw>500){saw=H.now+1e9;wd(p);wn=H.now+700;return;}
 if(H.now>=wn&&wp!=='すぐ'){wn=H.now+230+rnd()*350;wd((X?0:8)+(rnd()*8|0));}});
kr();wr();H.run(1);const w=H.e('S.take[S.room].w'),L=H.e('landed.slice(0,32)');hintEnd=H.hint();out.push([L.filter(x=>x>=1).length,L.filter(x=>x===2).length,w.reduce((a,b)=>a+b,0)/w.length,w.filter(x=>x>.8).length]);if(H.errs.length)console.log('err',H.errs.length);}
const m=i=>out.reduce((a,b)=>a+b[i],0)/out.length;console.log(room,'家',kp,'旅人',wp,sw,'| 着いた',m(0).toFixed(1),'帰れた',m(1).toFixed(1),'温かさ',m(2).toFixed(2),'全部の楽器',m(3).toFixed(1),'同時の浮き',mx,'「'+hintEnd+'」\n   '+[...says].slice(1,-1).join(' / '));
