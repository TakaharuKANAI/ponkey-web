// 終わり際: 押さえ続ける / 直前に軽く触る / 余韻で触る / 押しっぱなし。弾いた音と、聴き直し・リンクの音が一致するか
const F=require('./rev8/fake.js');const room=process.argv[2];
for(const [nm,at,len] of [['2秒押さえる',505,2000],['押しっぱなし',500,99999],['間際に軽く',526.5,120],['終わった直後',528,120],['何も弾かない',999,0]]){const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.run(.2);
 H.e("globalThis.__s=[];{const ps=PK.sound;PK.sound=(t,p,q)=>{if(t==='lead')__s.push([p,+(q.vel).toFixed(2),+(q.dur).toFixed(1),slide]);return ps(t,p,q)}}");
 H.dev('keydown',{key:5});H.run(.4);H.dev('keyup',{key:5});let dn=0,t0=0;H.e('globalThis.__x=0');
 H.run(180,()=>{if(H.e('st')!=='run')return false;const p=H.e('pos()');if(!dn&&p>=at){H.dev('keydown',{key:9});dn=1;t0=H.now;}if(dn===1&&H.now-t0>=len){H.dev('keyup',{key:9});dn=2;}if(p>=526&&!H.z)H.z=H.now;});
 const after=((H.now-H.z)/1000).toFixed(1);if(dn===1)H.dev('keyup',{key:9});H.run(1);const live=H.e('__s').slice(),ev=H.e('S.take[S.room].ev'),l=ev[ev.length-1];
 const go=x=>{H.e('__s.length=0');H.e(x);const a=H.now;let z=0;H.run(200,()=>{if(H.e('st')!=='play')return false;if(!z&&H.e('pos()')>=526)z=H.now;});return[H.e('__s').slice(),((H.now-z)/1000).toFixed(1)];};
 const [rp,ra]=go('listen()'),[lk]=go('guest=dec(enc(S.room,S.take[S.room])).t;listen(guest)');const k=a=>a.map(v=>v[0]+'/'+v[1]+'/'+v[3]).join(' ');
 console.log(room,nm,'| 弾いた',live.length,'聴き直し',rp.length,'リンク',lk.length,'一致',k(live)===k(rp)&&k(rp)===k(lk),'| 最後の音',l[0],'長さ',(l[2]*H.e('ms()')/1000).toFixed(1)+'秒','| 伴奏後に終わるまで 弾く時',after,'聴き直し',ra,H.e('st'),'エラー',H.errs.length);}
