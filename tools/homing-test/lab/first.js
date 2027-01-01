// はじめての人: 弾き方ごとに、出た案内 (小節: 文) と成績。素直な人は案内に従う
const F=require('./rev8/fake.js');const room=process.argv[2]||'dusk';
const W={'押しっぱなし':0,'同じ石だけ':0,'でたらめ':0,'触ったきり':0,'灯りを追う':0};
const only=process.argv[3];for(const obey of [false,true,'見て分かる'])for(const w in W){if(obey&&w==='灯りを追う'||only&&only!==String(obey))continue;const H=F('homing',{seed:2,ls:{ponkey_homing_v01:JSON.stringify({room})}});let x=1982;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;
 H.e("globalThis.__h=[];{const o=PK.hint;PK.hint=(t,...a)=>{__h.push([st,Math.floor(pos()/16)+1,t]);return o(t,...a)}}");H.run(.5);H.touch();H.run(.3);
 const lit=()=>H.e('tgt.map(d=>PK.keyOf(d))');const k0=lit()[1];H.dev('keydown',{key:k0});let h=k0,n=H.now+700,good=w==='灯りを追う',first=null;
 let two=0;H.run(150,()=>{if(H.e('st')!=='run')return false;if(H.e('!!demo&&tgt.length>1'))two++;const L=H.e('__h').length;if(first===null&&L>1)first=L;if(obey===true&&H.e('__h.slice(1).length')>0)good=true;if(obey==='見て分かる'&&H.e('shown>0&&!demo'))good=true;if(H.now<n&&!(good&&h!=null&&!lit().includes(h)&&H.now>n-300))return;
  if(good){if(h!=null)H.dev('keyup',{key:h});const u=lit();h=u.length?u[R(u.length)]:null;if(h!=null)H.dev('keydown',{key:h});n=H.now+500+R(900);}
  else if(w==='同じ石だけ'){if(h!=null){H.dev('keyup',{key:h});h=null;n=H.now+150;}else{h=k0;H.dev('keydown',{key:h});n=H.now+350;}}
  else if(w==='でたらめ'){if(h!=null)H.dev('keyup',{key:h});h=R(16);H.dev('keydown',{key:h});n=H.now+350+R(700);}
  else if(w==='触ったきり'&&h!=null){H.dev('keyup',{key:h});h=null;}});
 console.log(`${room} ${obey===true?'[案内に従う] ':obey?'[見て分かる] ':''}${w}: 着いた ${H.e('landed.slice(0,32).filter(v=>v>=1).length')}/32 手本 ${H.e('shown')} 灯り2つ以上の瞬間 ${two} 手本の音 ${H.e('said.length-chats')} 弾いた音 ${H.e('S.take[S.room]?S.take[S.room].ev.length:0')} 記録 ${H.e('S.best[S.room]||0')} エラー${H.errs.length}`);if(process.argv[4])for(const [s,b,t] of H.e('__h'))if(s==='run')console.log('   ',b+'小節目',t);}
