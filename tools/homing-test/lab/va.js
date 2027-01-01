// 8つの型 × 3部屋: 和音に無い音・型どうしの違い・音の数 / 続けて弾いた時の選ばれ方 / 再生とリンクで型が保たれるか
const F=require('./rev8/fake.js');
for(const room of (process.argv[2]?[process.argv[2]]:['dusk','coast','ember','noon'])){const H=F('homing',{ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.3);H.w.btoa=btoa;H.w.atob=atob;let bad=0;const sig=new Set(),cnt=[];
 for(let v=0;v<8;v++){H.e(`va=${v}`);const S=[];for(let n=0;n<512;n++){const a=H.w.PK.log.length;H.e(`band(${n},${n*100+5000},1)`);const c=H.e(`prog[${n>>4}]`),nx=H.e(`prog[${Math.min(32,(n>>4)+1)}]`),R=H.e('rm.R'),pc=c=>c[1].map(i=>(R+[0,2,4,5,7,9,11][i]+((c[2]||{})[i]||0))%12);
   for(const x of H.w.PK.log.slice(a)){S.push(n+x.tone+(x.pitch||0));if(['hat','open','kick','snare','wood'].includes(x.tone))continue;if(!pc(c).includes(x.pitch%12)&&!(n%16>=14&&(pc(nx).includes(x.pitch%12)||x.tone==='bass')))bad++;}}
  sig.add(S.join());cnt.push(S.length);}
 const seq=[];H.touch();for(let i=0;i<8;i++){H.e('start()');seq.push(H.e('va'));H.e("ev.push([1,5,4,0]);done()");}
 const t=H.e('S.take[S.room].v'),d=H.e('dec(enc(S.room,S.take[S.room])).t.v');H.e('listen()');const p=H.e('va');H.e('halt()');
 console.log(room,'和音に無い音',bad,'| 違う型',sig.size,'| 音の数',cnt.join(','),'| 8回続けて',seq.join(' '),'同じ型が続いた',seq.some((v,i)=>i&&v===seq[i-1]),'| 記録/リンク/再生',t,d,p,'エラー',H.errs.length);}
