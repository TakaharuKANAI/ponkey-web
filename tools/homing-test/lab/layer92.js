// 自分に何声も重ねた時: 相手の声の まちがったすべり(別の声の音から滑る)、自分の音と相手の音の大きさの比、半音のぶつかり。部屋 種
const F=require('./rev8/fake2.js');const [,,room,seed='9']=process.argv;let x=+seed;const R=k=>(x=(x*1103515245+12345)&0x7fffffff)%9973%k;
const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room,n:12,told:1,best:{[room]:30},seen:{}})}});H.run(.5);H.touch();
H.e("globalThis.__s=[];{const sg=sing;globalThis.__cur=null;const ps=PK.sound;PK.sound=(t,p,q)=>{if(t==='lead'||t==='pal')__s.push([t,p,q.vel,slide,__cur]);return ps(t,p,q)};}");
// play に渡る音は sing(d,p,at,o) 経由なので、時刻は記録 (take) から引く
const play=()=>{H.e('__s.length=0');let h=null,last=6;const done=new Set();const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});last=d;};pr(H.e('tgt[0]'));const len=[6,4,8][R(3)];H.run(220,()=>{if(H.e('st')!=='run')return false;const p=H.e('pos()'),b=Math.floor(p/16);if(b<0||b>31)return;const f=Math.floor((p-b*16)/len),k=b+'_'+f;if(done.has(k)||(p-b*16)*H.e('ms()')<150)return;done.add(k);const T=H.e('tgt.slice()');pr(!f&&T.length?T[R(T.length)]:Math.max(0,Math.min(15,last+R(5)-2)));});if(h!=null)H.dev('keyup',{key:h});H.run(1);};
const ev=()=>JSON.parse(H.e('JSON.stringify(S.take[S.room].ev)'));const layers=[];let ng=0;let old=[];const out=[];
for(let n=1;n<=4;n++){play();const E=ev();const mine=E.filter(e=>!e[4]);
 if(n>1){H.e('__s.length=0;listen()');H.run(220,()=>H.e('st')==='play');const L=H.e('__s').slice();H.run(1);
  // 鳴った順 = 記録の順。相手の音ごとに、すべりの元の高さが同じ声の直前の音かを見る
  const id=new Map();layers.forEach((a,i)=>a.forEach(e=>id.set(e[0]+'/'+e[1],i)));const pals=E.filter(e=>e[4]),PL=L.filter(v=>v[0]==='pal');let slid=0,wrong=0;const pv={};const pit=e=>H.e(`pitch(${e[1]},prog[${Math.min(32,e[3])}])`);
  pals.forEach((e,i)=>{const v=PL[i];if(!v)return;const who=id.get(e[0]+'/'+e[1]),p=pit(e);if(v[3]){slid++;if(pv[who]!==v[3])wrong++;}pv[who]=p;});
  // 大きさ: 声ごとの混み具合の表を当てて、自分の音の鳴り始めでの 自分/相手 の比 (dB)
  const T=[1,.88,.5,.34,.25],on=E.map((e,i)=>({s:e[0],e:e[0]+e[2],w:e[4]?1:0,v:(L[i]||[])[2]||.7,p:pit(e)}));for(const o of on)o.g=o.v*(T[on.filter(q=>q!==o&&q.w===o.w&&q.s<=o.s&&q.e>o.s&&on.indexOf(q)<on.indexOf(o)).length]||.2)*(o.w?.72:1);
  const r=[];let cl=0,ct=0;for(const o of on.filter(q=>!q.w)){const P=on.filter(q=>q.w&&q.s<=o.s&&q.e>o.s);ct++;if(P.some(q=>Math.abs(q.p-o.p)%12===1||Math.abs(q.p-o.p)%12===11))cl++;const pw=Math.sqrt(P.reduce((a,q)=>a+q.g*q.g,0));if(pw)r.push(20*Math.log10(o.g/pw));}r.sort((a,b)=>a-b);
  if(n>2&&wrong>slid*(n===3?.3:.35))ng++;out.push(`${n}声 音${E.length} すべり${slid} うち別の声から${wrong} 自分-相手 中央${r[r.length>>1].toFixed(1)} 下1割${r[r.length/10|0].toFixed(1)}dB 半音${Math.round(cl/ct*100)}%`);}
 else{H.e('listen()');H.run(220,()=>H.e('st')==='play');H.run(1);}
 layers.push(mine);if(n===1)H.e('alongSet()');}
console.log(ng?'✗':'○',room,seed,out.join(' | '),'err',H.errs.length,H.errs[0]||'');
