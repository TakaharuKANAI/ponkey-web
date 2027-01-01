// 贈られたソロに重ねる: A が弾く→リンク→B が聴く→重ねる→リンク→C が聴く・さらに重ねる。弾いた音と聴いた音が同じか
const F=require('./rev8/fake.js');const room=process.argv[2];let x=5;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;
const mk=()=>{const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room:'dusk'})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.e("globalThis.__s=[];{const ps=PK.sound;PK.sound=(t,p,q)=>{if(t==='lead'||t==='pal')__s.push([t,p,+(q.vel).toFixed(2),slide]);return ps(t,p,q)}}");return H;};
const play=(H,gap)=>{H.e('__s.length=0');let h=null,nx=0,mx=0;H.dev('keydown',{key:H.raised()[0]??5});H.run(.3);for(let k=0;k<16;k++)H.dev('keyup',{key:k});H.run(200,()=>{if(H.e('st')!=='run')return false;mx=Math.max(mx,H.raised().length);if(H.now<nx)return;if(h!=null)H.dev('keyup',{key:h});const u=H.raised();h=u.length?u[R(u.length)]:R(16);H.dev('keydown',{key:h});nx=H.now+gap+R(400);});if(h!=null)H.dev('keyup',{key:h});H.run(1);return mx;};
const srt=a=>a.map(v=>v.join('/')).sort().join(' ');
let H=mk();H.e(`S.room='${room}';build();idleTargets()`);play(H,200);let link=H.e('enc(S.room,S.take[S.room])');const n0=H.e('S.take[S.room].ev.length');const out=[room,'A',n0+'音'];
for(const who of ['B','C']){H=mk();H.w.location.hash='#'+link;H.e('arrive()');H.run(1);H.dev('keydown',{key:5});H.dev('keyup',{key:5});H.run(200,()=>H.e('st')==='play');H.run(1);const was=H.e('pal.ev.length'),hint=H.hint();H.run(.5);
 const mx=play(H,300),live=H.e('__s').slice(),sh=H.e("$('share').textContent"),c=H.e('count()'),res=H.hint();link=H.e('enc(S.room,S.take[S.room])');
 H.e('__s.length=0;listen()');H.run(200,()=>H.e('st')==='play');const rep=H.e('__s').slice();H.e('__s.length=0;guest=dec('+JSON.stringify(link)+').t;listen(guest)');H.run(200,()=>H.e('st')==='play');const lk=H.e('__s').slice();
 out.push('|',who,'相手',was,'自分',live.filter(v=>v[0]==='lead').length,'鳴った',live.length,'聴き直し一致',srt(live)===srt(rep),'リンク一致',srt(rep)===srt(lk),'版',atob(link.replace(/-/g,'+').replace(/_/g,'/')).charCodeAt(0),link.length+'字','Home',c,'最大浮き',mx,sh,'err',H.errs.length);if(who==='B')console.log(hint,'→',res);}
console.log(out.join(' '));
// 外すと1人で弾ける
H.e('alongSet()');const off=H.e('!along()');play(H,300);console.log('  Along を外すと相手の音',H.e("__s.filter(v=>v[0]==='pal').length"),off,'同じリンクを今の第1版で開ける形か',atob(link.replace(/-/g,'+').replace(/_/g,'/')).charCodeAt(0)===1);
