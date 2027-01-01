// 切れたまま画面 (パソコンのキー) で続ける / 待つ間・聴いている間に切れる / はじめから本体なし
const F=require('./rev8/fake2.js');const mk=()=>{const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room:'dusk'})}});H.run(.5);H.touch();H.run(.3);return H;};
const C=['Digit1','Digit2','Digit3','Digit4','KeyQ','KeyW','KeyE','KeyR','KeyA','KeyS','KeyD','KeyF','KeyZ','KeyX','KeyC','KeyV'];
const log=(H,sec,cb)=>{const o=[];let l=H.hint();H.run(sec,()=>{const t=H.hint();if(t!==l){l=t;o.push(t.slice(0,60));}return cb&&cb();});return o;};
let H=mk();H.dev('keydown',{key:5});H.run(4);H.dev('disconnect',{});let a=log(H,7);let n=0;const b=log(H,20,()=>{if(H.now<n)return;n=H.now+900;const k=H.e('PK.keyOf(tgt[0]??6)');H.kd(C[k]);H.ku(C[k]);});console.log('画面で続ける: 切れた直後',a,'弾き始めてから',b,'err',H.errs.length);
H=mk();H.dev('disconnect',{});console.log('待つ間に切れる:',log(H,5),H.e('st'),'err',H.errs.length);
H=mk();H.dev('disconnect',{});H.run(1);H.kd('KeyW');H.run(.3);H.ku('KeyW');console.log('本体なしで弾く:',log(H,8),H.e('st'),'err',H.errs.length);
H=mk();H.e('start();landed.fill(0);ev.push([1,5,4,0]);done()');H.run(2);H.e('listen()');H.run(1);H.dev('disconnect',{});console.log('聴いている間:',log(H,5),H.e('st'),'err',H.errs.length);
