// 1曲弾いて、聴き直しで鳴った音の一覧 (秒・長さ付き) を JSON に書く。弾き方: solo / duet / palm (手のひらで5鍵)
const F=require('./rev8/fake.js'),fs=require('fs');const room=process.argv[2],how=process.argv[3],two=how==='duet',seed=3;let x=977;const R=()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x80000000;};
const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,two,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);H.e('globalThis.__L=[];{const o=PK.sound;PK.sound=(t,p,q={})=>{__L.push([t,p,q.dur??.3,q.vel??.8,(q.at||0)>performance.now()?q.at:performance.now()]);return o(t,p,q);}}');
const go=()=>{let held=[],n=0;H.run(150,()=>{if(H.e('st')==='done')return false;if(H.now<n)return;for(const h of held)H.dev('keyup',{key:h});held=[];
 if(how==='palm'||how==='alongpalm'&&H.e('along()')){const c=Math.floor(R()*3),r=Math.floor(R()*3);held=[r*4+c,r*4+c+1,r*4+c+4,r*4+c+5,H.e('PK.keyOf(tgt[0]??6)')].filter((v,i,a)=>a.indexOf(v)===i);}
 else if(two)held=[0,1].map(i=>H.e('(()=>{const d=tgt.find(d=>half(d)==='+i+');return d===undefined?-1:PK.keyOf(d)})()')).filter(k=>k>=0);
 else held=[H.e('PK.keyOf(tgt['+Math.floor(R()*3)+']??tgt[0]??6)')];
 for(const h of held)H.dev('keydown',{key:h});n=H.now+500+R()*700;});for(const h of held)H.dev('keyup',{key:h});H.run(1);};
if(how==='along'||how==='alongpalm'){go();H.w.btoa=btoa;H.w.atob=atob;const k=H.e('enc(S.room,S.take[S.room])');H.w.location.hash='#'+k;H.e('arrive()');H.run(1);H.dev('keydown',{key:5});H.dev('keyup',{key:5});H.run(200,()=>H.e('st')==='play');H.run(1);if(!H.e('along()'))throw Error('重ねる状態ではない');x=4242;const k0=H.e('PK.keyOf(tgt[0])');H.dev('keydown',{key:k0});H.run(.2);H.dev('keyup',{key:k0});if(H.e('st')!=='run')throw Error('始まっていない');}
go();
H.e('__L.length=0');const t0=H.now;H.e('listen()');H.run(150,()=>H.e('st')!=='play'?false:undefined);
const l=H.e('__L').map(a=>[a[0],a[1],+a[2].toFixed(3),+a[3].toFixed(3),+((a[4]-t0)/1000).toFixed(4)]);const o=H.e('marks[0]?marks[0].at:0');
fs.writeFileSync(`${__dirname}/../mix_${room}_${how}.json`,JSON.stringify({room,how,bar:240/H.e('rm.bpm'),l}));console.log(room,how,'音',l.length,'相手',l.filter(a=>a[0]==='pal').length,'声',l.filter(a=>/lead|low/.test(a[0])).length,'始め',l[0][4],'終わり',l[l.length-1][4],'高まり',H.e('rise()'),'err',H.errs.length);
