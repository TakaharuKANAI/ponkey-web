// 2人で弾いた物を贈る: ボタン・送る文・受け取った側の文・自分で開いた時・重ねて返した時。部屋 solo|duet|nest
const F=require('./rev8/fake2.js');const [,,room,mode]=process.argv;const mk=ls=>{const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room,...ls})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);return H;};
const A=mk({two:mode!=='solo',nest:mode==='nest'});A.touch();A.run(.3);A.e(`start();for(let i=0;i<32;i++)landed[i]=1;for(let i=0;i<60;i++)ev.push([i*8+(i*7%5)/8,(i*5)%16,6,i*8>>4]);done();1`);A.run(.5);
const btn=A.els.share.textContent,back=(A.e('listen();1'),A.run(.3),A.hint());A.e('halt();1');const code=A.e('enc(S.room,S.take[S.room])'),sent=A.e('JSON.stringify([marksOf(S.take[S.room])])');
const open=(ls)=>{const B=mk(ls);B.e(`guest=dec(${JSON.stringify(code)}).t;1`);return [B.e('hi()'),B.e('whose(guest)'),B.e('group(guest)')];};
console.log(room,mode,'ボタン「'+btn+'」','聴き直し「'+back+'」','\n  知らない人',open({}).join(' | '),'\n  送った本人',open({sent:{[room]:JSON.parse(sent)}}).join(' | '),'\n  文',mode==='solo'?(btn==='Share this solo'?'○':'✗'):(btn==='Share together'&&/together/.test(back)&&/They played this together/.test(open({})[0])?'○':'✗'),'err',A.errs.length);
