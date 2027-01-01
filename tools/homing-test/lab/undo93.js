// 自分に重ねたあと Along を切る→前のソロ、入れる→重ねた版。保存・共有・聴き直し・やり直しまで。部屋
const F=require('./rev8/fake2.js');const [,,room]=process.argv;let x=9;const R=k=>(x=(x*1103515245+12345)&0x7fffffff)%9973%k;const bad=[],ok=(c,m)=>{if(!c)bad.push(m);},out=[];
const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room,n:9,told:1,best:{[room]:30},seen:{}})}});H.run(.5);H.touch();H.run(.3);
const play=()=>{let h=null,last=6;const done=new Set();const pr=d=>{if(h!=null)H.dev('keyup',{key:h});h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});last=d;};pr(H.e('tgt[0]'));H.run(220,()=>{if(H.e('st')!=='run')return false;const p=H.e('pos()'),b=Math.floor(p/16);if(b<0||b>31)return;const f=Math.floor((p-b*16)/8),k=b+'_'+f;if(done.has(k)||(p-b*16)*H.e('ms()')<150)return;done.add(k);const T=H.e('tgt.slice()');pr(!f&&T.length?T[R(T.length)]:Math.max(0,Math.min(15,last+R(5)-2)));});if(h!=null)H.dev('keyup',{key:h});H.run(1);};
const hear=()=>{H.e('listen()');H.run(220,()=>H.e('st')==='play');H.run(1);},take=()=>H.e('JSON.stringify(S.take[S.room])'),saved=()=>H.e("JSON.stringify(db.get().take[S.room])"),tog=()=>{H.e('alongSet()');H.run(.2);};
play();const A=take();hear();tog();ok(take()===A,'重ねる前に切り替えただけで変わった');play();out.push(H.hint());const B=take();ok(B!==A,'重なっていない');
tog();ok(take()===A,'切っても前のソロに戻らない');out.push(H.hint());ok(H.e("$('share').textContent")==='Share this solo','共有');hear();ok(take()===A&&!H.e("$('along').hidden"),'聴いたら Along が消えた');
tog();ok(take()===B,'入れても重ねた版が戻らない');out.push(H.hint());hear();ok(take()===B,'聴いたら変わった');
const nB=JSON.parse(B).ev.length;play();const C=take();ok(JSON.parse(C).ev.length>nB,'3声目');tog();ok(take()===B,'3声目を外すと2声');tog();ok(take()===C,'3声目を戻す');
play();const D=take();ok(D!==C,'3声目のやり直し');tog();ok(take()===B,'やり直しを外すと2声');
play();const E=take();ok(!JSON.parse(E).o&&H.e('pal')===null,'Along を切って弾いた新しいソロ');
console.log(!bad.length&&!H.errs.length?'○':'✗',room,out.join(' | '),bad.join(' / '),'err',H.errs.length,H.errs[0]||'');
