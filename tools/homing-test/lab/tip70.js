// 終わりの一言が外し方に合うか。型 quiet(弾かない小節がある) / wrong(違う石を弾く) / good / few。4曲続けて、出た回数も。部屋 型 種
const F=require('./rev8/fake2.js');const [,,room,mode,sd]=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.5);H.touch();H.run(.3);const P={quiet:.45,wrong:.45,good:.02,few:.9}[mode];let T=[];
for(let g=0;g<4;g++){let h=null,seen=null,q=[];const off=()=>{if(h!=null)H.dev('keyup',{key:h});h=null;},pr=d=>{off();h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});};pr(H.e('tgt[0]'));
 H.run(200,()=>{if(H.e('st')!=='run')return false;const b=H.e('tgtBar');if(b!==seen){seen=b;const ms=H.e('ms()'),t=H.now+(b*16-H.e('pos()'))*ms;q=rnd()<P?(mode==='wrong'?[[t+ms*2,'x']]:[[t+ms,'-']]):[[t+90,'h']];}
  while(q.length&&H.now>=q[0][0]){const a=q.shift()[1];if(a==='-'){off();continue;}const d=a==='h'?H.e('tgt[0]'):H.e('[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].filter(x=>!isTone(x,prog[Math.min(31,bar(pos()))])).sort((a,b)=>Math.abs(a-last)-Math.abs(b-last))[0]');if(d!==undefined)pr(d);}});off();H.run(1);
 T.push([H.e('count()'),H.hint()]);H.run(3);}
const n=T.filter(t=>/Next time, (press again|find)/.test(t[1])),want=mode==='quiet'?/press again/:/find a lit/;
const ok=mode==='good'||mode==='few'&&T.every(t=>t[0]<8)?!n.length:mode==='few'?true:n.length===2&&n.every(t=>want.test(t[1]));
console.log(room,mode,sd,ok?'○':'✗','err',H.errs.length,'\n ',T.map(t=>t.join(' ')).join('\n  '));
