// はじめての人が遠出に気づくか。部屋 型(読む|読まない|まねる) 曲数: 灯りを追い、「読む」は案内を見た次の小節から遠出を試す。「まねる」は文は読まず、手本の音 (said) を見たら試す
const F=require('./rev8/fake2.js');const [,,room,who]=process.argv;let tot=[];for(let sd=1;sd<=4;sd++){let r=sd*7919;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;const H=F('homing',{seed:sd,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.5);H.touch();H.run(.3);const K=d=>H.e(`PK.keyOf(${d})`);
let know=false,first=null,says=[];for(let song=1;song<=2;song++){let h=null,q=[],seen=null,last='',miss=0;const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=K(d);H.dev('keydown',{key:h});};pr(H.e('tgt[0]'));
H.run(200,()=>{if(H.e('st')==='done')return false;const t=H.hint(),bn=H.e('bar(pos())')+1;if(t!==last){last=t;if(sd===1)says.push(song+'曲目'+bn+': '+t.slice(0,58));}
 if(!know&&who==='読む'&&/step off the lights/.test(t))know=H.now+1500;if(!know&&who==='まねる'&&H.e('typeof tour!=="undefined"&&tour>0'))know=H.now+1500;
 if(first===null&&H.e('trips')>0)first=(song-1)*32+bn;
 const b=H.e('tgtBar');if(b!==seen){seen=b;const u=H.e('tgt.slice()');if(!u.length)return;const la=H.e('last'),d=u.sort((x,y)=>Math.abs(x-la)-Math.abs(y-la))[rnd()<.25&&u.length>1?1:0],t0=H.now+350+rnd()*350,beat=H.e('ms()')*4;q=rnd()<.1?[]:[[t0,d]];
  if(know&&H.now>know&&q.length&&rnd()<.6){const o=d+(rnd()<.5?-1:1);q.push([t0+beat*(1.2+rnd()),Math.max(0,Math.min(15,o))]);}}
 while(q.length&&H.now>=q[0][0])pr(q.shift()[1]);});
if(h!=null)H.dev('keyup',{key:h});H.run(1);if(sd===1)says.push('終わり: '+H.hint().slice(0,110));const w=H.e('S.take[S.room].w');tot.push([song,H.e('landed.slice(0,32).filter(x=>x===2).length'),H.e('count()'),w.reduce((a,b)=>a+b,0)/w.length,first]);H.run(3);}
if(sd===1)console.log(says.map(x=>'   '+x).join('\n'));if(H.errs.length)console.log('err',H.errs.length);}
for(const s of [1,2]){const a=tot.filter(x=>x[0]===s),m=i=>(a.reduce((p,x)=>p+x[i],0)/a.length);console.log(room,who,s+'曲目 着いた',m(2).toFixed(1),'遠くから',m(1).toFixed(1),'温かさ',m(3).toFixed(2),'はじめての遠出',a.map(x=>x[4]??'なし').join(','),'小節目');}
