// 1人/2人組の贈り物に重ねる時、相手の音の強さとすべりを全部書き出す。solo|duet 指の重なり(歩) 種
const F=require('./rev8/fake2.js');const [,,how,ov,seed]=process.argv;let x=+seed;const R=k=>(x=(x*1103515245+12345)&0x7fffffff)%9973%k;
const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room:'dusk',n:9})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.3);
const ev=[];for(const s of how==='duet'?[0,1]:[0]){let t=s*2,d=s?11:4;while(t<500){const g=[2,4,6,8][R(4)],lo=how==='duet'?s*8:0,hi=how==='duet'?lo+7:15;d=Math.max(lo,Math.min(hi,d+R(5)-2));ev.push([t,d,R(6)?g+(+ov):g*.6,t>>4]);t+=g;}}ev.sort((a,b)=>a[0]-b[0]);
const t={ev,w:Array(33).fill(.6),l:Array(32).fill(1),r:[],two:how==='duet',v:0,a:0};const link=H.e(`enc('dusk',${JSON.stringify(t)})`);
H.w.location.hash='#'+link;H.e('arrive()');H.run(.5);H.touch();H.e('listen(guest)');H.run(200,()=>H.e('st')==='play');H.run(1);
H.e("globalThis.__s=[];{const ps=PK.sound;PK.sound=(t,p,q)=>{if(t==='pal')__s.push(p+'/'+q.vel.toFixed(2)+'/'+Math.round(slide));return ps(t,p,q)}}");
const k=H.e(`PK.keyOf(tgt[0])`);H.dev('keydown',{key:k});H.run(3);H.dev('keyup',{key:k});H.run(220,()=>H.e('st')==='run');const L=H.e('__s').slice();const sl=L.filter(v=>!/\/0$/.test(v)).length;console.log(sl>L.length*.4&&!H.errs.length?'○':'✗',how,ov,seed,'音',L.length,'すべり',L.filter(v=>!/\/0$/.test(v)).length,'err',H.errs.length,process.env.Q?'':L.join(' '));
