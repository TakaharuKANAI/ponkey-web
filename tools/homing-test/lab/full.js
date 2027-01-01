// 手のひらで弾き続けた1人のソロ: リンクに入った音の部分ごとの数と、最後の音の小節
const F=require('./rev8/fake.js');const room=process.argv[2];const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();let held=[],n=0,i=0;H.dev('keydown',{key:5});H.run(.1);H.dev('keyup',{key:5});
H.run(200,()=>{if(H.e('st')!=='run')return false;if(H.now<n)return;for(const k of held)H.dev('keyup',{key:k});const c=i++%3,r=(i>>1)%3;held=[r*4+c,r*4+c+1,r*4+c+4,r*4+c+5];for(const k of held)H.dev('keydown',{key:k});n=H.now+600;});for(const k of held)H.dev('keyup',{key:k});H.run(1);
const t=H.e('S.take[S.room].ev'),b=H.e('dec(enc(S.room,S.take[S.room])).t.ev'),per=a=>[0,1,2,3].map(q=>a.filter(e=>(e[0]>>7)===q).length).join('-');
console.log(room,'弾いた',t.length,per(t),'| リンク',b.length,per(b),'| 最後の音',(Math.max(...b.map(e=>e[0]))/16+1).toFixed(1)+'小節','err',H.errs.length);
