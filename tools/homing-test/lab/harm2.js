// 伴奏の全小節: 和音に無い音 (音程のある楽器) と、8小節ごとの音の数・型の違い
const F=require('./rev8/fake.js');const N='C C# D D# E F F# G G# A A# B'.split(' ');
for(const room of (process.argv[2]?[process.argv[2]]:['dusk','coast','ember','noon'])){const H=F('homing',{ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.3);H.e('alt=true;build()');
 const bad=new Set(),sig=[[],[],[],[]],cnt=[{},{},{},{}];
 for(let n=0;n<512;n++){const a=H.w.PK.log.length;H.e(`band(${n},${n*100+5000},1)`);const c=H.e(`prog[${n>>4}]`),nx=H.e(`prog[${Math.min(32,(n>>4)+1)}]`),R=H.e('rm.R');
  const pc=c=>[...c[1].map(i=>(R+[0,2,4,5,7,9,11][i]+((c[2]||{})[i]||0))%12)];
  for(const x of H.w.PK.log.slice(a)){const s=n>>7;cnt[s][x.tone]=(cnt[s][x.tone]||0)+1;sig[s].push(n%128+x.tone);if(['hat','open','kick','snare','wood'].includes(x.tone))continue;
   const late=n%16>=14;if(!pc(c).includes(x.pitch%12)&&!(late&&(pc(nx).includes(x.pitch%12)||x.tone==='bass')))bad.add(`小節${n>>4} ${x.tone} ${N[x.pitch%12]} (和音 ${pc(c).map(p=>N[p]).join(' ')})`);}}
 console.log(room,'和音に無い音:',bad.size?[...bad].join(' / '):'なし');cnt.forEach((c,i)=>console.log('  ','A A B A'.split(' ')[i],JSON.stringify(c),'前の8小節と同じ型',i>0&&sig[i].join()===sig[i-1].join()));}
