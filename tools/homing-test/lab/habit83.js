// 一人のくせ: 休む(4小節弾いて4小節休む)|同じ(いつも同じ石。和音に合う時だけ帰れる)|狭い(4〜8の5つだけ)|下(0〜7)|上(8〜15)|ふつう。3曲続ける。部屋 solo|ear くせ 種
const F=require('./rev8/fake2.js');const [,,room,mode,sty,sd='1']=process.argv;let r=+sd*7919+11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;const ear=mode==='ear',R={狭い:[4,8],下:[0,7],上:[8,15]}[sty]||[0,15];
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,ear,told:1,n:ear?9:1,best:ear?{[room]:30}:{}})}});H.run(.5);H.touch();H.run(.3);const out=[];
for(let g=0;g<+(process.argv[6]||3);g++){let h=null,last=6,lh='',hs=[],no=0;const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});last=d;};const t0=H.e('tgt.slice()').filter(d=>d>=R[0]&&d<=R[1]);pr(t0[0]??6);const done=new Set();
 H.run(200,()=>{if(H.e('st')!=='run')return false;const t=H.hint();if(t!==lh){lh=t;hs.push(H.e('bar(pos())')+1+':'+t);}const p=H.e('pos()'),b=Math.floor(p/16);if(b<1||b>31||done.has(b)||(p-b*16)*H.e('ms()')<160+rnd()*40)return;done.add(b);
  if(sty==='休む'&&b%8>=4){if(h!=null)H.dev('keyup',{key:h});h=null;return;}if(sty==='同じ'){pr(6);return;}
  const dark=H.e(`dark(${b})`),c=(dark?H.e(`[...Array(16).keys()].filter(d=>isTone(d,prog[${b}]))`):H.e('tgt.slice()')).filter(d=>d>=R[0]&&d<=R[1]).sort((x,y)=>Math.abs(x-last)-Math.abs(y-last));if(!c.length){no++;const e=Math.max(R[0],Math.min(R[1],last+(rnd()<.5?1:-1)));pr(e);}else pr(c[0]);});if(h!=null)H.dev('keyup',{key:h});H.run(.6);
 const o=H.e('({h:count(),w:wlog.slice(0,32).reduce((a,b)=>a+b,0)/32})');out.push(`\n   ${g+1}: 帰れた${o.h} 範囲に灯りが無い小節${no} 温かさ${o.w.toFixed(2)} 「${H.hint()}」 [${hs.slice(1).join(' / ')}]`);H.run(3);}
console.log(room,mode,sty,'err',H.errs.length,out.join(''));
