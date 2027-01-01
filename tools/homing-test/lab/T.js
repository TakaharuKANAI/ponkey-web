const F=require('./rev8/fake.js');const H=F('homing',{seed:1,ls:{ponkey_homing_v01:JSON.stringify({room:'coast',best:{coast:30}})}});H.run(.5);
for(const k of [0,1,2,3,4,5,6,8])console.log(k,H.e(`st='run';lastBar=20;landed.fill(0);for(let i=0;i<${k};i++)landed[16+i]=1;paintForm();JSON.stringify([fi.length,fi.slice(22).map(e=>e.className)])`));
console.log('25小節目 5つ',H.e(`lastBar=24;landed.fill(0);for(let i=0;i<5;i++)landed[16+i]=1;paintForm();JSON.stringify(fi.slice(22).map(e=>e.className))`));
