// 途中で画面が隠れる → 戻って続きを弾く。部屋 隠れる小節 隠れている秒 型(solo|duet|along|ear)
const F=require('./rev8/fake2.js');const [,,room,B,gap,kind]=process.argv;const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,two:kind==='duet',ear:kind==='ear',told:1,best:{dusk:30,coast:30,ember:30,noon:30}})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.run(.3);
let h=null,n=0,seen=null,says=[],last='';const bar=()=>H.e('bar(pos())');const rel=()=>{if(h!=null)H.dev('keyup',{key:h});h=null;};
const step=()=>{const t=H.hint();if(t&&t!==last){last=t;says.push(bar()+1+':'+t.slice(0,75));}if(H.e('st')==='done')return false;if(H.e('tgtBar')!==seen){seen=H.e('tgtBar');n=H.now+400;}if(n&&H.now>=n){n=0;const u=H.e('tgt.map(d=>PK.keyOf(d))');const k=u.length?u[0]:H.e('PK.keyOf([4,5,6,7,8].find(d=>isTone(d,prog[Math.min(BARS,bar(pos()))])))');rel();h=k;H.dev('keydown',{key:h});}};
if(kind==='along'){H.e("pal={ev:Array.from({length:120},(_,i)=>[i*4,5,1,i>>2,1]),v:0,a:false,i:0,on:true}");}
const go=()=>{seen=null;rel();H.dev('keydown',{key:H.e('PK.keyOf(tgt[0])')});H.run(.2);H.dev('keyup',{key:H.e('PK.keyOf(tgt[0]??5)')});for(let k=0;k<16;k++)H.dev('keyup',{key:k});};
go();H.run(200,()=>bar()>=+B-1&&h!=null&&H.e('pos()%16')>6?false:step());
const a={b:bar()+1,ev:H.e('ev.length'),l:H.e('count()'),va:H.e('va')};const D=H.w.document||H.e('document');D.hidden=true;H.fireDoc?H.fireDoc('visibilitychange'):H.e("park()");const n0=H.w.PK.log?H.w.PK.log.length:0;h=null;
H.run(+gap);const quiet=(H.w.PK.log.length-n0);D.hidden=false;const hint=H.hint(),st=H.e('st'),pk=H.e('parked?1:0');H.run(1);
go();const b2=bar()+1;H.run(200,step);H.run(1);const t=H.e('S.take[S.room]'),ev=t?t.ev.filter(e=>!e[4]):[];
console.log(room,kind,'隠れた',a.b+'小節','隠れた時の音',a.ev,'着いた',a.l,'| 隠れている間の音',quiet,st,'待っている',pk,'「'+hint+'」| 再開',b2+'小節','最後',H.e('st'),'着いた',H.e('count()')+'/32','録音',ev.length,'部分ごと',[0,1,2,3].map(q=>ev.filter(e=>(e[0]>>7)===q).length).join('-'),'時刻順',ev.every((e,i)=>!i||e[0]>=ev[i-1][0]),'伴奏の型',a.va+'→'+H.e('va'),'温かさ',t?t.w.length:0,t?t.w.every(x=>typeof x==='number'):'','リンク',t?H.e('dec(enc(S.room,S.take[S.room])).t.ev.length'):'','err',H.errs.length,'\n   '+says.slice(-6).join('\n   '));
