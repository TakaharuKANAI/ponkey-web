// 弾き方ごとに、帰れた小節・温かさ・浮きを比べる
const F=require('./rev8/fake.js');const A=process.argv[2]||'dusk';
const who={
 follow(H,s){const u=H.raised();return u.length?u[s.r(u.length)]:null;},           // 浮いた鍵を追う
 random(H,s){return s.r(16);},
 mash(H,s){return s.r(16);},
 talk(H,s){return 0;},
 still(){return null;}};
for(const room of [A])for(const w in who){if(process.argv[3]&&process.argv[3]!==w)continue;let out=[];for(let seed=1;seed<=4;seed++){let x=seed*991;const s={r:n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n};
 const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,best:{},take:{}})}});H.run(.5);H.touch();H.run(.3);
 const k0=H.raised()[0]??5;H.dev('keydown',{key:k0});let held=k0,next=H.now+700,pk=[];let bar=-1,shv=0,bad=0;
 H.run(150,i=>{if(H.e('st')!=='run')return false;pk.push(H.e('warm'));if(w==='still')return;
  if(w==='talk'){if(H.now>next){if(held!=null)H.dev('keyup',{key:held});held=null;s.n=(s.n||0)+1;if(s.n%6<5){const k=who.follow(H,s);if(k!=null){H.dev('keydown',{key:k});held=k;}next=H.now+350+s.r(250);}else next=H.now+2600;}}
  else if(w==='follow'){const sunk=held!=null&&!H.raised().includes(held)&&H.now>next-300;if(sunk||H.now>next){if(held!=null)H.dev('keyup',{key:held});held=null;const k=who.follow(H,s);if(k!=null){H.dev('keydown',{key:k});held=k;next=H.now+500+s.r(900);}}}
  else if(H.now>next){if(held!=null)H.dev('keyup',{key:held});held=who[w](H,s);H.dev('keydown',{key:held});next=H.now+(w==='mash'?70:350+s.r(700));}});
 H.run(1);out.push([H.e('count()'),H.e('landed.filter(x=>x===2).length'),(pk.reduce((a,b)=>a+b,0)/pk.length).toFixed(2),Math.max(...pk).toFixed(2),H.e('st'),H.sing.length,H.hits.length].join('/'));}
 console.log(room,w,out.join('  '));}
