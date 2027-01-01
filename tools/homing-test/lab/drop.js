// 曲の途中で本体が切れる (鍵を押したまま) → gap 秒後につなぎ直す
const F=require('./rev8/fake2.js');const room=process.argv[2],gap=+process.argv[3],two=process.argv[4]==='2';const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,two,best:{}})}});H.run(.5);H.touch();H.run(.3);
let h=null,n=0,seen=null,dev=true,says=[],last='';const t0=()=>H.now;H.dev('keydown',{key:H.e('PK.keyOf(tgt[0])')});H.run(.2);for(let k=0;k<16;k++)H.dev('keyup',{key:k});
const bar=()=>H.e('bar(pos())');const step=()=>{const t=H.hint();if(t&&t!==last){last=t;says.push(bar()+':'+t.slice(0,48));}if(H.e('st')==='done')return false;if(dev&&H.e('tgtBar')!==seen){seen=H.e('tgtBar');n=H.now+400;}if(dev&&n&&H.now>=n){n=0;const u=H.e('tgt.map(d=>PK.keyOf(d))');if(!u.length)return;if(h!=null)H.dev('keyup',{key:h});h=u[0];H.dev('keydown',{key:h});}};
H.run(200,()=>bar()>=10&&h!=null?false:step());const b1=bar(),on1=H.e('on.size');H.dev('disconnect',{});dev=false;h=null;const on2=H.e('on.size'),msg=(H.els.toast||{}).textContent,r0=H.raised().length;
H.run(gap,step);const b2=bar(),st=H.e('st'),hold0=H.hold.length;H.relink();dev=true;seen=null;H.run(1.5,step);const live=H.e('PK.live()'),b3=bar();H.run(200,step);
const l=H.e('landed.slice(0,32)').map(v=>v>=1?'●':'·').join('');
console.log(room,two?'2人':'1人','切れた小節',b1+1,'押していた',on1+'→'+on2,'知らせ「'+msg+'」','| 再接続',b2+1,'小節 状態',st,'生きている',live,'つないだ後の浮き',H.hold.length-hold0,'|',l,'着いた',[...l].filter(c=>c==='●').length,'err',H.errs.length,'\n   '+says.filter(s=>+s.split(':')[0]>=b1).join('\n   '));
