// Learn (約1分の練習): 追う人・読まない人・拍に乗れない人・押しっぱなし・でたらめ・離れた人。最後まで行けるか、元の状態へ戻るか、記録を汚さないか。部屋
const F=require('./rev8/fake2.js');const [,,room]=process.argv,bad=[],out=[],ok=(c,m)=>{if(!c)bad.push(m);};
const mk=(ls={})=>{const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room,...ls})}});H.run(.5);H.touch();H.run(.3);return H;};
const go=(H,who,sec=150)=>{const says=[];let h=null,t0=0,ms=0,key='',x=7;const R=k=>(x=(x*1103515245+12345)&0x7fffffff)%9973%k,rel=()=>{if(h!=null)H.dev('keyup',{key:h});h=null;},pr=d=>{rel();h=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h});t0=ms;};
 H.e("$('go').onclick()");ok(H.e('st')==='learn',who+': 始まらない');ok(H.e("$('go').textContent")==='Stop',who+': Stop');
 H.run(sec,i=>{ms=i*1000/60;const s=H.hint();if(says[says.length-1]!==s)says.push(s);if(H.e('st')!=='learn')return false;ok(H.e('tgt.every(d=>d>=0&&d<16)'),'tgt');
  const q=JSON.parse(H.e('JSON.stringify({s:LN.s,v:LN.v,got:LN.got,out:LN.out,t:tgt})')),k=q.s+'_'+q.v+'_'+q.out+'_'+(q.got===q.v);
  if(k!==key){key=k;H.w.__t=ms;}const w=ms-H.w.__t;
  if(who==='離れる')return;
  if(who==='でたらめ'){if(i%24===0)pr(R(16));return;}
  const slow=who==='遅い'?2600:500;
  if(w<slow){if(h!=null&&who!=='押しっぱなし'&&ms-t0>(q.s===1?4200:1200))rel();return;}
  if(q.s===3&&!q.out){if(q.t.length)pr([5,3,8].find(d=>!q.t.includes(d)));return;}
  if(q.s<4&&q.t.length&&!(q.got===q.v&&q.s<3)){pr(q.t[0]);H.w.__t=ms+1500;}
  else if(h!=null&&who!=='押しっぱなし'&&ms-t0>1200&&q.s!==1)rel();});rel();H.run(1);
 const n=Math.round(ms/1000);out.push(who+' '+n+'秒 '+H.e('!!S.learned'));return{H,says,n};};
const base=mk(),P=base.e('JSON.stringify([prog,tgt])');
ok(base.e("$('go').textContent")==='Learn'&&!base.e("$('go').hidden"),'はじめての画面に Learn が無い');ok(/Learn/.test(base.e('hi()')),'案内に Learn が無い');
for(const who of ['追う','遅い','押しっぱなし','でたらめ','離れる']){const H=who==='追う'?base:mk(),r=go(H,who);ok(H.e('st')==='idle',who+': 終わらない '+H.e('st')+' '+H.hint());
 ok(H.e('JSON.stringify([prog,tgt])')===P,who+': 和音・灯りが戻らない');ok(H.e('on.size')===0,who+': 離れない音');ok(!H.e('songs()')&&!H.e('Object.keys(S.take).length'),who+': 記録が残った');
 if(['追う','遅い','押しっぱなし'].includes(who)){ok(H.e('!!S.learned'),who+': 終わりまで行けない');ok(H.e("$('learn').hidden")===false,who+': 上の Learn が出ない');}
 if(who==='離れる')ok(!H.e('S.learned')&&r.n<60,'離れた人: 止まらない');if(who==='追う'||who==='遅い')console.log(r.says.join('\n'));ok(!H.errs.length,who+' err '+H.errs[0]);
 H.e(`down(PK.keyOf(tgt[0]),'z')`);ok(H.e('st')==='run',who+': そのあと曲が始まらない');}
{const H=mk({n:9,ear:true,best:{[room]:30},take:{[room]:{ev:[[1,5,4,0]],w:[],l:[],r:[]}}});ok(H.e("$('go').textContent")==='Listen'&&!H.e("$('learn').hidden"),'慣れた人の画面');const a=H.e('JSON.stringify([S.take,S.best,S.ear])');
 H.e("$('learn').onclick()");ok(H.e('st')==='learn','上のボタン');H.run(2);H.fire('keydown',{key:'Escape'});ok(H.e('st')==='idle','Esc');
 H.e('learn()');H.run(1);H.hide(true);ok(H.e('st')==='idle','隠す');H.hide(false);H.e('learn()');H.e("$('go').onclick()");ok(H.e('st')==='idle','Stop');
 H.e('PK.cells.length');H.e('learn()');ok(H.e('learn();LN.s')===0,'二度押し');H.e('halt()');ok(H.e('JSON.stringify([S.take,S.best,S.ear])')===a,'記録・By ear が変わった');
 H.e("S.two=true;ui()");ok(H.e("$('learn').hidden"),'2人用で出る');ok(!H.errs.length,'err '+H.errs[0]);}
console.log(!bad.length?'○':'✗',room,out.join(' / '),[...new Set(bad)].join(' | '));
