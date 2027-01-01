const F=require('./rev8/fake.js');let bad=0;
for(const room of (process.argv[2]?[process.argv[2]]:['dusk','coast','ember','noon'])){const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.w.atob=atob;H.w.btoa=btoa;H.run(.5);H.touch();let h=null,nx=H.now,n=0;
 H.run(160,()=>{if(H.e('st')==='done')return false;if(H.now>=nx){if(h!=null)H.dev('keyup',{key:h});h=null;n++;if(n%7<5){const t=H.e('tgt');h=H.w.PK.keyOf(n%11===0?n%16:t[n%t.length]);H.dev('keydown',{key:h});nx=H.now+(n%2?430:240);}else nx=H.now+1500;}});
 const s=H.e('enc(S.room,S.take[S.room])'),t=H.e('S.take[S.room]'),d=H.e('dec('+JSON.stringify(s)+')');
 const same=d&&d.room===room&&d.t.ev.length===t.ev.length&&d.t.ev.every((e,i)=>e[1]===t.ev[i][1]&&e[3]===t.ev[i][3]&&Math.abs(e[0]-t.ev[i][0])<.13)&&JSON.stringify(d.t.r)===JSON.stringify(t.r);
 console.log(room,'音',t.ev.length,'返事の音',t.r.length,'リンク',s.length,'文字 往復一致',same,'|',H.hint());
 for(let i=0;i<3000;i++){const a=[...s];for(let j=0;j<1+i%5;j++)a[Math.random()*a.length|0]='ABCxyz019-_%'[Math.random()*12|0];const q=a.join('').slice(0,i%3?undefined:Math.random()*s.length|0);const g=H.e('dec('+JSON.stringify(q)+')');if(g&&(g.t.ev.some(e=>!(e[1]<16&&e[0]>=0&&e[3]<=32))))bad++;}
 // 受け取る
 const G=F('homing',{});G.w.atob=atob;G.w.location.hash='#'+s;G.e('arrive()');G.run(1);G.touch();const m=G.hint();G.dev('keydown',{key:5});G.dev('keyup',{key:5});const L0=G.w.PK.log.length;G.run(160,()=>G.e('st')==='play');console.log('  受け取り:',m,'→ 鳴った声',G.w.PK.log.filter(x=>x.tone==='lead').length,G.e('st'),G.hint(),'err',G.errs.length,'鍵の打',G.hits.length);}
console.log('壊れたリンクで変な値',bad);
