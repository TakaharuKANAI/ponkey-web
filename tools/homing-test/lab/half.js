// 曲の途中で席を離れる: 4小節弾いてから曲の終わりまで押さない。熱と、戻って押した時に着けるか
const F=require('./rev8/fake2.js');const [,,room,mode,side="0"]=process.argv;const H=F('homing',{seed:2,ls:{ponkey_homing_v01:JSON.stringify({room,two:mode!=='solo',nest:mode==='nest',told:1,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);
let h=null,seen=null,at=0,last=H.now,T0=H.now;const B=[],pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});};pr(H.e('tgt[0]'));let back=null,mid=0,n=0,mn=9;
H.run(200,()=>{const now=H.now,dt=now-last;last=now;if(H.e('st')==='done')return false;const up=H.raised(),i=Math.floor((now-T0)/1000);while(B.length<=i)B.push(Array(16).fill(0));for(const k of up)B[i][k]+=dt*.4;const b=H.e('tgtBar');
 if(b!==seen){seen=b;at=now+450;}if(at&&now>=at){at=0;const u=H.e('tgt.slice()');const q=u.find(d=>(d>>3)===+side);if(mode==="duet"){if(q!==undefined)pr(q);}else if((b<5||b>=26)&&u.length)pr(u[0]);else if(h!=null&&b>=5){H.dev('keyup',{key:h});h=null;}}if(b>8&&b<25){mid+=up.length;n++;mn=Math.min(mn,up.length);}});
const win=w=>{let m=0;for(let k=0;k<16;k++){let a=0;B.forEach((b,i)=>{a+=b[k];if(i>=w)a-=B[i-w][k];if(i>=Math.min(w,B.length)-1)m=Math.max(m,a/10/w);});}return m;};
console.log(room,mode,'片側だけ 曲の中ほどの平均の浮き',(mid/n).toFixed(2)+'本 熱い鍵 30秒',win(30).toFixed(1)+'% 戻ってから着いた',H.e('landed.slice(26,32).filter(x=>x>=1).length')+'/6 err',H.errs.length);
