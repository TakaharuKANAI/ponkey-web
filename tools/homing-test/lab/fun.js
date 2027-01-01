// 面白さの材料: 最小 = 灯った石を1和音に1回だけ / 自由 = 灯りに着いたあと近くの石を弾き回る / 冒険 = 毎小節、和音の外の音を弾いてから帰る
const F=require('./rev8/fake2.js');const [,,room,kind]=process.argv;const out=[];for(let sd=1;sd<=6;sd++){let r=sd*7919;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;const H=F('homing',{seed:sd,ls:{ponkey_homing_v01:JSON.stringify({room,told:1})}});H.run(.5);H.touch();H.run(.3);
let h=null,n=0,seen=null,q=[],ws=[];const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});};pr(H.e('tgt[0]'));
H.run(200,()=>{const st=H.e('st');if(st==='done')return false;const b=H.e('tgtBar');if(b!==seen){seen=b;const u=H.e('tgt.slice()');if(!u.length)return;const la=H.e('last');const d=['遠出','柔らかく','きつく'].includes(kind)?u.sort((a,b)=>Math.abs(a-la)-Math.abs(b-la))[0]:u[rnd()*u.length|0],t=H.now+300+rnd()*250;q=[[t,d]];const beat=H.e('ms()')*4;
 if(kind==='自由')for(let i=1;i<4;i++)q.push([t+beat*i*.8,Math.max(0,Math.min(15,d+[-2,-1,1,2][rnd()*4|0]))]);
 if(kind==='冒険'){const o=H.e(`[-1,1,-2,2].map(x=>${d}+x).filter(x=>x>=0&&x<16&&!isTone(x,prog[Math.min(BARS,${b})]))`);const x=o.length?o[0]:d;q=[[t,x],[t+beat*.5,d]];}
 if(kind==='遠出'){const o=H.e(`[-1,1,-2,2].map(x=>${d}+x).filter(x=>x>=0&&x<16&&!isTone(x,prog[Math.min(BARS,${b})]))`);if(o.length)q.push([t+beat*1.6,o[0]]);}
 if(kind==='柔らかく'||kind==='きつく'){const o=H.e(`[-1,1,-2,2].map(x=>${d}+x).filter(x=>{const c=prog[Math.min(BARS,${b})];return x>=0&&x<16&&!isTone(x,c)&&voic(c).some(v=>((pitch(x,c)-v)%12+12)%12===1)===${kind==='きつく'};})`);if(o.length)q.push([t+beat*1.6,o[0]]);}
 if(kind==='でたらめ'){q=[];for(let i=0;i<5;i++)q.push([H.now+i*beat*.8,rnd()*16|0]);}}
 while(q.length&&H.now>=q[0][0])pr(q.shift()[1]);});
H.run(1);var hintEnd=H.hint();const L=H.e('landed.slice(0,32)'),w=H.e('S.take[S.room].w');out.push([L.filter(x=>x>=1).length,L.filter(x=>x===2).length,w.reduce((a,b)=>a+b,0)/w.length,H.e('S.take[S.room].ev.length'),H.e('chats'),w.filter(x=>x>.8).length,H.e('typeof trips==="number"?trips:0')]);if(H.errs.length)console.log('err',H.errs.length);}
const m=i=>(out.reduce((a,b)=>a+b[i],0)/out.length);console.log(room,kind,'着いた',m(0).toFixed(1)+'/32','印2',m(1).toFixed(1),'伴奏の温かさ平均',m(2).toFixed(2),'弾いた音',m(3).toFixed(0),'全部の楽器が鳴った小節',m(5).toFixed(1),'遠出',m(6).toFixed(1),'「'+hintEnd+'」');
