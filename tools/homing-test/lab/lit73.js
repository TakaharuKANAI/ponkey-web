// 案内が「灯った石」と言った時、灯りが本当にあるか。solo|ear|deep|duet|nest 部屋 帰る率 種。6曲 (途中で本体が切れてつながる)
const F=require('./rev8/fake2.js');const [,,room,mode,pr0,sd]=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const two=mode==='duet'||mode==='nest',ear=mode==='ear'||mode==='deep';const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,two,nest:mode==='nest',ear,deep:mode==='deep',told:1,n:ear?9:0,best:ear?{[room]:30}:{}})}});H.run(.5);H.touch();H.run(.3);H.e('globalThis.__lv=true;PK.live=()=>__lv;1');
const bad={};let n=0,all=0;for(let g=0;g<6;g++){let h=[null,null],nx=[0,0],lh=H.hint();const off=s=>{if(h[s]!=null)H.dev('keyup',{key:h[s]});h[s]=null;};const k=H.e('PK.keyOf(tgt[0])');H.dev('keydown',{key:k});h[H.e('tgt[0]')>>3]=k;const cut=H.now+20000+rnd()*40000;
 H.run(200,()=>{if(H.e('st')!=='run')return false;const t=H.hint();if(t!==lh){lh=t;all++;if(/\blit\b|Follow the light/.test(t)&&!/Any stone sings/.test(t)){n++;if(!H.e('tgt.length')){const b=H.e('bar(pos())');bad[t]=(bad[t]||0)+1;}}}
  if(g%2){H.e(`__lv=${!(H.now>cut&&H.now<cut+4000)};1`);if(H.now>cut&&H.now<cut+4000){off(0);off(1);return;}}
  for(const s of two?[0,1]:[0])if(H.now>=nx[s]){nx[s]=H.now+600+rnd()*1400;off(s);if(rnd()<.15)continue;const T=H.e('tgt.slice()').filter(d=>!two||d>>3===s);const d=rnd()<+pr0&&T.length?T[0]:two?s*8+(rnd()*8|0):rnd()*16|0;h[s]=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h[s]});}});off(0);off(1);H.e('__lv=true;1');H.run(4);}
console.log(room,mode,pr0,sd,Object.keys(bad).length?'✗':'○','案内',all,'灯りと言った',n,JSON.stringify(bad),'err',H.errs.length);
