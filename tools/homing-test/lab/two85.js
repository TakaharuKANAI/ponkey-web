// 2人で続けて弾いた時の、途中の案内と終わりの文の数。部屋 duet|nest 二人|片方(奥の人は半分だけ) 種 曲数
const F=require('./rev8/fake2.js');const [,,room,mode,who,sd='1',N='8']=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,two:true,nest:mode==='nest',told:1,n:1,best:{}})}});H.run(.5);H.touch();H.run(.3);const out=[];
for(let g=0;g<+N;g++){const h=[null,null],last=[4,11];let lh='';const hs=[];const pr=(s,d)=>{if(h[s]!=null)H.dev('keyup',{key:h[s]});h[s]=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h[s]});last[s]=d;};
 pr(0,H.e('tgt.slice()').find(d=>d<8)??4);const done=new Set(),skip={},rv={};
 H.run(220,()=>{if(H.e('st')!=='run')return false;const t=H.hint();if(t!==lh){lh=t;hs.push(H.e('bar(pos())')+1+':'+t);}const p=H.e('pos()'),b=Math.floor(p/16);if(b<0||b>31)return;const q=(p-b*16)*H.e('ms()');if(who==='旅'&&b>0&&b<31)for(const [i,x] of [[6,1],[9,2]])if(p-b*16>=i&&!rv[b+'_'+i]){rv[b+'_'+i]=1;const w=1-H.e('hs()');pr(w,w*8+((last[w]-w*8+x)%8));}
  for(const s of [0,1]){const k=b+'_'+s;if(done.has(k)||q<150+s*40+rnd()*40)continue;if(who==='片方'&&s===1){skip[b]??=rnd()<.5;if(skip[b]){done.add(k);continue;}}
   const c=H.e('tgt.slice()').filter(d=>(d>7)===!!s).sort((x,y)=>Math.abs(x-last[s])-Math.abs(y-last[s]));if(!c.length)continue;done.add(k);pr(s,c[0]);}});
 for(const s of [0,1])if(h[s]!=null)H.dev('keyup',{key:h[s]});H.run(.6);out.push([hs.slice(1),H.hint()]);H.run(3);}
const m=new Map(),e=new Map(),n=t=>t.replace(/\d+/g,'N');out.forEach(([a,z],i)=>{a.forEach(x=>{const k=x.replace(/^\d+:/,'');m.set(k,[...(m.get(k)||[]),i+1]);});for(const q of n(z).split(/(?<=\.) /)){e.set(q,[...(e.get(q)||[]),i+1]);}});
const P=m=>[...m].sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>`\n   ${v.length}回 [${v}] ${k}`).join('');console.log(room,mode,who,'err',H.errs.length,'\n 途中',P(m),'\n 終わり',P(e));

const iv=out.map((o,i)=>/visit a few stones/.test(o[1])?i+1:0).filter(Boolean),want=mode==='nest'&&who==='二人';console.log((want?iv.length>=2&&iv.length<=4:!iv.length)&&!H.errs.length?'○':'✗',room,mode,who,'寄り道の誘い',iv.join()||'なし','|',out[0][1]);