// 開いたリンクは誰の物か: 自分のソロ / 自分で重ねた物 / 相手が重ねた返事 / 知らない人のソロ
const F=require('./rev8/fake2.js');const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room:'dusk',n:9})}});H.run(.3);
const mk=(s,p)=>Array.from({length:40},(_,i)=>[i*9+s,(i*5+s)%16,2,Math.floor((i*9+s)/16),...(p?[1]:[])]);const A=mk(1),B=mk(4);const P=a=>a.map(e=>[...e.slice(0,4),1]);
H.e(`S.sent={dusk:[marksOf({ev:${JSON.stringify(A)}})]}`);const w=ev=>H.e(`whose({ev:${JSON.stringify(ev)},two:false})`);
const got=[w(A),w([...A,...P(B)]),w([...B,...P(A)]),w(B),w([...B,...P(mk(6))])],want=['own','own','reply','','many'];console.log(got.join()===want.join()?'○':'✗',JSON.stringify(got),'err',H.errs.length);
