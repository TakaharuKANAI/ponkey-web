// By ear: 耳で分かる人 / 暗い所は当てずっぽう / 灯りだけ追う人 / 連打。暗い16小節で何回帰れるか
const F=require('./rev8/fake.js');const room=process.argv[2];
for(const w of [process.argv[3]]){const out=[];let up=0;for(let seed=1;seed<=4;seed++){let x=seed*991;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;
 const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,two:false,ear:true,best:{[room]:25},take:{}})}});H.run(.5);H.touch();H.run(.3);let h=H.raised()[0]??5,nx=H.now+600;H.dev('keydown',{key:h});
 H.run(150,()=>{if(H.e('st')!=='run')return false;const dk=H.e('dark(view(pos()))');if(dk&&H.e('dark(bar(pos()))')&&H.e('[...Array(16).keys()].some(k=>lift(k)===1)'))up++;if(H.now<nx)return;if(h!=null)H.dev('keyup',{key:h});h=null;
  const L=dk?w==='耳'?H.e('[...Array(16).keys()].filter(d=>isTone(d,prog[view(pos())])&&Math.abs(d-last)<5).map(d=>PK.keyOf(d))'):w==='灯りだけ'?[]:[...Array(16).keys()]:w==='連打'?[...Array(16).keys()]:H.raised();
  if(L.length){h=L[R(L.length)];H.dev('keydown',{key:h});}nx=H.now+(w==='連打'?70:500+R(600));});
 H.run(1);out.push(H.e("landed.filter((x,i)=>x>=1&&i<32&&(i>>3)%2===1).length")+'/16 計'+H.e('count()')+(H.errs.length?' ERR':''));if(seed===4)H.h=H.hint(),console.log(room,w,out.join('  '),'| 暗い間に浮いた回数',up,'|',H.h,'| 記録',H.e('JSON.stringify(S.best)'));}}
