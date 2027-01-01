// 続けて3曲: 何小節目で伴奏が温まるか (.3 = ベース・太鼓、.6 = ほぼ全員)。間 = 弾き終えてから次を押すまで秒
const F=require('./rev8/fake.js');const room=process.argv[2];
for(const [gap,who] of [[[2,'追う'],[15,'追う'],[40,'追う'],[2,'でたらめ']][+process.argv[3]||0]]){const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room})}});let x=7;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;H.run(.5);H.touch();const out=[];
 for(let s=0;s<3;s++){H.run(s?gap:.3);if(s===1)out.push('待つ間「'+H.hint()+'」');let h=H.e('PK.keyOf(tgt[0])'),n=H.now+700;H.dev('keydown',{key:h});const w=[];
  H.run(160,()=>{if(H.e('st')!=='run')return false;const b=H.e('pos()')>>4;if(w[b]===undefined)w[b]=H.e('warm');if(H.now<n)return;H.dev('keyup',{key:h});const u=H.e('tgt.map(d=>PK.keyOf(d))');h=who==='追う'&&u.length?u[R(u.length)]:R(16);H.dev('keydown',{key:h});n=H.now+450+R(700);});
  H.dev('keyup',{key:h});H.run(5,()=>H.e('st')==='run');const f=v=>{const i=w.findIndex(q=>q>=v);return i<0?'—':i+1;};{const a=JSON.stringify(H.e('S.take[S.room]')),b=JSON.stringify((H.w.btoa=btoa,H.w.atob=atob,H.e('dec(enc(S.room,S.take[S.room])).t.w')));out.push('伴奏の記録 始め'+JSON.parse(a).w[0]+' リンク'+JSON.parse(b)[0]);}out.push(`[型${H.e('va')} 始め${w[0].toFixed(2)} .3は${f(.3)}小節目 .6は${f(.6)} Home${H.e('count()')}]`);if(!s||gap===2&&s===2)out.push('「'+H.hint()+'」');}
 console.log(room,who,'間',gap,'秒',out.join(' '),'err',H.errs.length);}
