const F=require('./rev8/fake.js');
for(const room of (process.argv[2]?[process.argv[2]]:['dusk','coast','ember','noon'])){const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.5);H.touch();let h=null,n=0;const pr=[];
 const go=d=>{const k=H.w.PK.keyOf(d);H.dev('keydown',{key:k});return k;};let nx=H.now;
 H.run(160,()=>{if(H.e('st')==='done')return false;if(H.now>=nx){if(h!=null)H.dev('keyup',{key:h});h=null;if(H.e('bar(pos())')<32){const t=H.e('tgt');h=go(t[n++%t.length]);pr.push(H.e('[...on.values()][0].p'));}nx=H.now+(n%3?700:260);}});
 if(h!=null)H.dev('keyup',{key:h});
 const c=H.e('count()'),t=JSON.parse(H.store.ponkey_homing_v01).take[room];H.run(1);const L0=H.w.PK.log.length,h0=H.hits.length,ho=H.hold.length;H.e('listen()');let mx=0;H.run(160,()=>{mx=Math.max(mx,H.raised().length);return H.e('st')==='play';});
 const pl=H.w.PK.log.slice(L0).filter(x=>x.tone==='lead').map(x=>x.pitch);
 console.log(room,'弾いた音',pr.length,'保存',t.ev.length,'再生',pl.length,'同じ高さ',pl.every((p,i)=>p===pr[i]),'帰宅',c,'終わり',H.e('st'),'打鍵',H.hits.length-h0,'浮き',H.hold.length-ho,'最大',mx,'byte',JSON.stringify(t).length,'err',H.errs);}
// 途中で裏へ / Fn / 部屋替え
const H=F('homing',{});H.run(.5);H.touch();H.dev('keydown',{key:5});H.run(3);H.hide(true);H.run(1);console.log('裏',H.e('st'),H.raised());H.hide(false);H.dev('keyup',{key:5});H.run(1);H.dev('keydown',{key:5});H.run(2);console.log('再開',H.e('st'));H.dev('partdown',{key:7});H.run(1);console.log('Fn',H.e('st'),H.raised());H.dev('partdown',{key:0});H.run(1);console.log('P1',H.e('st'));
