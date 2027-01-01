// 手本の間: 灯りが2つ以上になった瞬間と、和音が同じなのに手本の灯りが別の石へ動いた回数。灯りを無視して別の石を押し続ける人で測る
const F=require('./rev8/fake.js');const room=process.argv[2];let multi=0,moved=0,demos=0,sing=0,right=0,home=[],err=0,own=0;
for(let sd=1;sd<=6;sd++){let x=sd*991;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;const H=F('homing',{seed:sd,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.4);H.touch();
 H.e("globalThis.__m=0;globalThis.__v=0;globalThis.__n=0;globalThis.__last='';globalThis.__chk=()=>{if(!demo){__last='';return;}if(tgt.length>1)__m++;const k=tgtBar+':'+tgt[0];if(__last&&__last.split(':')[0]==tgtBar&&__last!==k)__v++;if(!__last)__n++;__last=k;};{const o=pick;}");
 let h=null,nx=0;H.dev('keydown',{key:R(16)});H.run(.2);for(let k=0;k<16;k++)H.dev('keyup',{key:k});
 H.run(200,()=>{H.e('__chk()');if(H.e('st')!=='run')return false;if(H.now<nx)return;if(h!=null)H.dev('keyup',{key:h});const lit=H.e('tgt.map(d=>PK.keyOf(d))');do h=R(16);while(lit.includes(h)&&H.e('!!demo'));H.dev('keydown',{key:h});H.e('__chk()');nx=H.now+220+R(400);});
 multi+=H.e('__m');moved+=H.e('__v');demos+=H.e('__n');home.push(H.e('count()'));err+=H.errs.length;}
console.log(room,'手本',demos,'回 | 灯り2つ以上の瞬間',multi,'| 同じ和音で灯りが動いた',moved,'| 着いた',home.join(' '),'err',err);
