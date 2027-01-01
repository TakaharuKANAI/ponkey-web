const F=require('./rev8/fake.js');const mk=()=>{const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room:'coast'})}});H.run(.3);H.touch();H.run(.3);H.e('start();landed.fill(0);ev.push([1,5,4,0]);done()');return H;};
const bad=t=>/Next time|Reach 16/.test(t);let H=mk();H.run(7);console.log('待つと出る',bad(H.hint()),H.e('st'));
H=mk();H.run(2);H.e('listen()');let hit=0;H.run(8,()=>{hit+=bad(H.hint());});console.log('聴いている間に出た',hit);
H=mk();H.run(2);H.e('start()');hit=0;H.run(8,()=>{hit+=bad(H.hint());});console.log('弾いている間に出た',hit);
H=mk();H.run(2);H.e("halt();st='idle';PK.hint(hi())");hit=0;H.run(8,()=>{hit+=bad(H.hint());});console.log('止めたあとに出た',hit,'err',H.errs.length);
