// いろいろな腕前: 灯りに移る割合ごとに、静かな8小節で着いた数・高まったか・枠の開き方・25小節目の案内
const F=require('./rev8/fake.js');const room=process.argv[2],out=[];
for(const pct of [95,60,45,30]){let up=0,bad=0;const q=[],says=new Set();let steps='';for(let seed=1;seed<=4;seed++){let x=seed*977;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);let h=null,n=0,seq=[],pn=-1,hint='';
 H.run(150,()=>{const s=H.e('st');if(s==='done')return false;const b=H.e('bar(pos())');if(s==='run'&&b>=16){const qh=H.e('quietHomes(landed)'),o=H.e("fi.map(e=>e.className.includes('op')||(/h[12t]/.test(e.className))).slice(24).filter(Boolean).length");if(b<24){if(qh!==pn){pn=qh;seq.push(qh+':'+o);}}if(b===25&&!hint)hint=H.hint()||'-';}
  if(H.now<n)return;if(h!=null)H.dev('keyup',{key:h});const u=H.e('tgt.map(d=>PK.keyOf(d))');h=R(100)<pct&&u.length?u[R(u.length)]:R(16);H.dev('keydown',{key:h});n=H.now+500+R(900);});
 const c=H.e('quietHomes(landed)'),ok=H.e('rise()');q.push(c);up+=ok;bad+=H.errs.length;if(seed===1)steps=seq.join(' ');if(/lift|carried/.test(hint)&&!/quiet/.test(hint))says.add(c+'→'+hint.slice(0,24));}
 out.push(`[${pct}% 着いた ${q.join(',')} 高まり ${up}/4 枠 ${steps} 案内 ${[...says].join(' / ')||'—'} err ${bad}]`);}
console.log(room,out.join('\n     '));
