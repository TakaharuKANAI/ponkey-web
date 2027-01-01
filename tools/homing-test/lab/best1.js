// いちばん良い4小節: 選ばれた場所が本当に最大か / そこの音だけが鳴るか / 終わって戻るか / 触って止まるか
const F=require('./rev8/fake.js');
for(const room of [process.argv[2]])for(const two of [false,true]){const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room,two})}});let x=77;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;H.run(.5);H.touch();H.run(.3);let h=null,n=0;
 H.run(150,()=>{if(H.e('st')==='done')return false;if(H.now<n)return;if(h!=null)H.dev('keyup',{key:h});const u=R(10)<7?H.e('tgt.map(d=>PK.keyOf(d))'):[R(16)];h=u.length?u[R(u.length)]:null;if(h!=null)H.dev('keydown',{key:h});n=H.now+500+R(900);});
 if(h!=null)H.dev('keyup',{key:h});H.run(1);const t=H.e('S.take[S.room]'),b=H.e('peak&&peak.b');if(b===null){console.log(room,two,'印なし');continue;}
 const val=b=>[0,1,2,3].reduce((a,i)=>a+(t.l[b+i]||0)+(t.w[b+i]||0),0);let mx=0;for(let i=0;i<=28;i++)mx=Math.max(mx,val(i));
 const before=H.e('landed.join()'),L0=H.w.PK.log.length,T=H.now;H.e('best()');H.run(1);const s1=H.e('st');H.run(60,()=>H.e('st')==='play');const g=H.w.PK.log.slice(L0).filter(v=>v.tone==='lead'||v.tone==='low').length,want=t.ev.filter(e=>e[0]>=b*16&&e[0]<b*16+64).length;
 const dur=((H.now-T)/1000).toFixed(1),exp=(64*H.e('ms()')/1000).toFixed(1);const st2=H.e('st'),same=H.e('landed.join()')===before,again=H.e('peak&&peak.b')===b;H.run(1);H.e('best()');H.run(1);H.dev('keydown',{key:3});H.dev('keyup',{key:3});H.run(.5);const stp=H.e('st');
 H.run(1);H.e('listen()');H.run(150,()=>H.e('st')==='play');const full=H.e('peak&&peak.b');
 console.log(room,two?'Duet':'Solo',`${b+1}〜${b+4}小節`,'最大か',Math.abs(val(b)-mx)<1e-6,'| 鳴った音',g,'/',want,'| 長さ',dur,'秒 (4小節',exp+')','|',s1,'→',st2,'帯が元どおり',same,'印が残る',again,'触ると',stp,'| 全部聴いた後も印',full===b,'エラー',H.errs.length);}
