// ブレイク。部屋 腕(数える ±45ms|ゆるい ±110ms|灯りを追う|でたらめ) 曲数。聴き直し・リンクで同じ伴奏か、黙る小節に鳴る音の数も見る
const F=require('./rev8/fake2.js');const [,,room,sk,N='4']=process.argv;let r=4241;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,gs=()=>(rnd()+rnd()+rnd()-1.5)*1.15;
const H=F('homing',{seed:7,ls:{ponkey_homing_v01:JSON.stringify({room,told:1,best:{[room]:30}})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.run(.3);
H.e("globalThis.__b=[];{const o=PK.sound;let inb=0;PK.sound=(t,p,q)=>{if(globalThis.__in!==undefined)__b.push([globalThis.__in,t,p]);return o(t,p,q)}}");
H.e("{const o=band;band=(n,at,w)=>{globalThis.__in=n;o(n,at,w);globalThis.__in=undefined}}");
const sd=sk==='数える'?45:110;let tot=0,brks=0;
for(let g=1;g<=+N;g++){let h=null,q=[],seen=null,last='',hs=[];const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});};H.e('__b.length=0');pr(H.e('tgt[0]'));
H.run(200,()=>{if(H.e('st')==='done')return false;const t=H.hint();if(t!==last){last=t;if(/drops out|stops next|alone|Right on|by itself/.test(t))hs.push(H.e('bar(pos())')+1+':'+t.slice(0,26));}
 const b=H.e('tgtBar');if(b!==seen){seen=b;const u=H.e('tgt.slice()');if(!u.length)return;const la=H.e('last'),d=u.sort((x,y)=>Math.abs(x-la)-Math.abs(y-la))[0],ms=H.e('ms()'),beat=ms*4,turn=H.now+(b*16-H.e('pos()'))*ms;
  if(sk==='でたらめ'){q=[];for(let i=0;i<5;i++)q.push([H.now+i*beat*.8,rnd()*16|0]);return;}
  q=[[sk==='灯りを追う'?H.now+300+rnd()*250:Math.max(H.now,turn+gs()*sd*1.0),d]];const o=H.e(`[-1,1,-2,2].map(x=>${d}+x).filter(x=>x>=0&&x<16&&!isTone(x,prog[Math.min(BARS,${b})]))`);if(o.length)q.push([q[0][0]+beat*1.6,o[0]]);}
 while(q.length&&H.now>=q[0][0])pr(q.shift()[1]);});
if(h!=null)H.dev('keyup',{key:h});H.run(1);const w=H.e('S.take[S.room].w'),z=w.map((x,i)=>x===0?i+1:0).filter(Boolean),nl=H.e('nails');tot+=nl;brks+=[7,23].filter(i=>w[i]===0).length;
const live=JSON.stringify(H.e('__b').filter(x=>x[0]<512)),quiet=H.e('__b').filter(x=>z.includes((x[0]>>4)+1)).length;const sh=H.e('[8,24].filter(b=>shout(b,S.take[S.room].w)).length');
const say=H.hint();const lk=H.e('enc(S.room,S.take[S.room])');const l2=H.e(`(()=>{const w=dec('${lk}').t.w;return [8,24].filter(b=>shout(b,w)).length})()`);
H.e('__b.length=0;listen()');H.run(200,()=>H.e('st')==='play');const re=JSON.stringify(H.e('__b').filter(x=>x[0]<512));
{const A=JSON.parse(live),B=JSON.parse(re),k=x=>x.join('|'),c=new Map();A.forEach(x=>c.set(k(x),(c.get(k(x))||0)+1));B.forEach(x=>c.set(k(x),(c.get(k(x))||0)-1));const W=H.e('S.take[S.room].w');const o=[];for(const[a,v]of c)if(v){const[n,t,p]=a.split('|');o.push((v>0?'弾':'聴')+((+n>>4)+1)+'.'+(+n%16)+' '+t+p+' w'+W[+n>>4]);}console.log('  違い',o.sort().join(' / '));}const diff=(()=>{const A=JSON.parse(live),B=JSON.parse(re);const k=x=>x.join('|'),c=new Map();A.forEach(x=>c.set(k(x),(c.get(k(x))||0)+1));B.forEach(x=>c.set(k(x),(c.get(k(x))||0)-1));let m=0,bars=new Set();for(const [a,v] of c)if(v){m+=Math.abs(v);bars.add((+a.split('|')[0]>>4)+1);}return m+'/'+A.length+' 小節'+[...bars].slice(0,9);})();
console.log(room,sk,g+'曲目 黙った小節',z.join(','),'(音',quiet+')','決めた',nl,'記録',sh,'リンク',l2,sh===nl&&l2===nl?'○':'✗','S.brk',H.e('S.brk||0'),'着いた',H.e('S.take[S.room].l.filter(x=>x>=1).length'),'聴き直しとの違い',diff,'|',hs.join(' '),'|',say.slice(0,150));H.run(2);H.e('hot=null');}
console.log(room,sk,'ブレイク',brks,'決めた',tot,'err',H.errs.length,H.errs[0]||'');
