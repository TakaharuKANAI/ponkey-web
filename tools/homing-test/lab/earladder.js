// By ear を6曲続ける: 当たる率 p の人が、暗さの段をどう行き来するか。部屋 p 種
const F=require('./rev8/fake.js');const [,,room,p,sd]=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,two:false,ear:true,told:1,best:{[room]:25},take:{}})}});H.run(.5);H.touch();H.run(.3);const out=[],say=new Set();let wrong=0;
for(let g=0;g<6;g++){let h=null,nx=0,seen=-1;const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});};pr(H.e('tgt[0]'));let lit=new Set(),todo=null;
 H.run(200,()=>{if(H.e('st')!=='run')return false;const b=H.e('bar(pos())');const t=H.hint();if(t!==H.lt){H.lt=t;if(/dark|Lights/.test(t))say.add(b+1+':'+t);}if(b!==seen){seen=b;if(H.e('tgt.length'))lit.add(b);todo=H.now+120+rnd()*200;}
  if(todo&&H.now>=todo){todo=null;const ok=H.e(`[...Array(16).keys()].filter(d=>isTone(d,prog[${b}])).sort((a,c)=>Math.abs(a-last)-Math.abs(c-last))`),ng=H.e(`[...Array(16).keys()].filter(d=>!isTone(d,prog[${b}])).sort((a,c)=>Math.abs(a-last)-Math.abs(c-last))`);const c=rnd()<+p?ok:ng;pr(c[rnd()*Math.min(3,c.length)|0]);}
  if(H.e(`dark(view(pos()))&&dark(bar(pos()))&&[...Array(16).keys()].some(k=>lift(k)===1)`))wrong++;});
 if(h!=null)H.dev('keyup',{key:h});H.run(.6);const t=H.hint();out.push((t.match(/(?:\d+ of|all) \d+ by ear/)||['?'])[0].replace(' by ear','')+(H.e('!!S.deep')?'→深':'→浅'));if(g<1)say.add('終:'+t);if(!H.e("JSON.stringify(S.take[S.room].l).length"))say.add('✗記録なし');H.run(4);}
console.log(room,p,sd,out.join(' | '),'暗い間に浮いた',wrong?wrong+' ✗':0,'err',H.errs.length);if(sd==='1')console.log([...say].join('\n'));
