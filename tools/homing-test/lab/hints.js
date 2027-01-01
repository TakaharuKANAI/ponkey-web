// 案内の量: 部屋 人(はじめて|まねる|上手|苦手) 曲数。曲ごとの案内と出ていた長さ、読む時間 (1語0.33秒+1秒) に足りない数、次の案内までの間
const F=require('./rev8/fake2.js');const [,,room,who,N='3',sd='2']=process.argv;let r=+sd*7919;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.5);H.touch();H.run(.3);let know=who==='上手';
for(let g=1;g<=+N;g++){let h=null,q=[],seen=null,last=null,log=[];const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});};pr(H.e('tgt[0]'));
H.run(200,()=>{if(H.e('st')==='done')return false;const t=H.hint();if(t!==last){last=t;log.push([H.now,t,H.e('bar(pos())')+1]);}if(who==='まねる'&&H.e('tour')>0||who==='はじめて'&&/step off/.test(t))know=true;
 const b=H.e('tgtBar');if(b!==seen){seen=b;const u=H.e('tgt.slice()');if(!u.length)return;const la=H.e('last'),ms=H.e('ms()'),d=u.sort((x,y)=>Math.abs(x-la)-Math.abs(y-la))[0],turn=H.now+(b*16-H.e('pos()'))*ms,miss=rnd()<(who==='苦手'?.45:who==='上手'?0:.1);
  q=miss?[]:[[who==='上手'?Math.max(H.now,turn+(rnd()-.5)*100):H.now+350+rnd()*350,d]];if(know&&q.length&&rnd()<(who==='上手'?.95:.5)){const o=H.e(`[-1,1].map(x=>${d}+x).filter(x=>x>=0&&x<16&&!isTone(x,prog[Math.min(BARS,${b})]))`);if(o.length)q.push([q[0][0]+ms*6,o[0]]);}}
 while(q.length&&H.now>=q[0][0])pr(q.shift()[1]);});
const end=H.now;if(h!=null)H.dev('keyup',{key:h});H.run(1);const L=log.map((x,i)=>{const s=((log[i+1]?.[0]??end)-x[0])/1000,w=x[1].split(' ').length,need=1+w*.33;return {b:x[2],s,w,need,t:x[1]};});
const words=L.reduce((a,x)=>a+x.w,0);console.log(`${room} ${who} ${g}曲目: 案内 ${L.length}件 ${words}語 (1分あたり ${(words/((end-log[0][0])/60000)).toFixed(0)}語) 読み切れない ${L.filter(x=>x.s<x.need).length}件 | 出ていた案内: ${L.map(x=>x.b+(x.s<x.need?'!':'')+'「'+x.t.slice(0,24)+'」').join(' ')}`);H.run(3);}
console.log('err',H.errs.length);
