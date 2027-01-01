// 画面の操作をでたらめにつなげ、「案内に書いてあること」と「次に石を押して起きること」が合うかを見る
const F=require('./rev8/fake.js');const N=+process.argv[2]||12,seed=+process.argv[3]||1;let x=seed*7919;const R=n=>(x=(x*1103515245+12345)&0x7fffffff)%9973%n;
const P=[["const $=PK.$","const __sg={},__os=PK.seg;PK.seg=(i,v,f)=>{__sg[i]=f;return __os(i,v,f)};const $=PK.$"]];
const H=F('homing',{seed,patch:P,ls:{ponkey_homing_v01:JSON.stringify({room:'dusk',two:false,best:{dusk:28},take:{}})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.3);H.touch();
H.e(`globalThis.__mk=(r,d)=>enc(r,{ev:[[0,d,2,0],[8,d,2,0],[20,d,2,1]],w:Array(33).fill(.3),l:Array(32).fill(1),r:[[30,4]],two:false,v:2})`);
const OPS={
 song(){H.e("guest=null;halt();start();ev.push([0,5,4,0]);for(let i=0;i<32;i++)landed[i]=i%3?1:0;talk[4]=1;chats=1;done()");},
 half(){H.e("halt();start()");H.e("talk[3]=1;landed[2]=1");H.run(1);H.fire('keydown',{key:'Escape'});},
 link(){H.w.location.hash='#'+H.e(`__mk('${['dusk','coast','ember','noon'][R(4)]}',${R(16)})`);H.e('arrive()');},
 go(){H.e("$('go').hidden")||H.e("$('go').onclick()");}, room(){H.e(`__sg.room('${['dusk','coast','ember','noon'][R(4)]}')`);}, duet(){H.e(`__sg.two(String(!S.two))`);},
 ear(){H.e("$('ear').hidden")||H.e('earSet()');}, along(){H.e("$('along').hidden")||H.e('alongSet()');}, esc(){H.fire('keydown',{key:'Escape'});}, wait(){H.run(1+R(8));}, endListen(){if(H.e('st')==='play')H.e('finish()');}};
const bad={};let n=0;const note=(k,t)=>{(bad[k]=bad[k]||{n:0,t}).n++;};
const K=Object.keys(OPS);let trail=[];
for(let i=0;i<N*40;i++){const op=K[R(K.length)];if(i%40===0)trail=[];const g0=H.e('!!guest');OPS[op]();trail=[...trail.slice(-3),op];H.run(.9);const st=H.e('st'),h=H.hint()||'',T=trail.join('→');n++;
 if(op==='go'&&st==='play'&&g0&&!H.e('play.t===guest'))note('贈り物があるのに Listen が自分のソロを鳴らす',T);
 if(g0&&!H.e('!!guest')&&!['room','song','endListen','link'].includes(op)&&st!=='done')note('聴いていない贈り物が消える',T);
 if(st==='run'||st==='play')continue;
 const says=/hear it/.test(h)?'guest':/along with them/.test(h)?'along':'own',does=H.e('guest?"guest":along()?"along":"own"');
 if(says!==does&&!(st==='done'&&/together/.test(h)))note(`案内は ${says}、実際は ${does}`,T+' 「'+h.slice(0,50)+'」');
 if(st==='idle'&&op!=='half'&&op!=='esc'&&H.e('landed.every(v=>!v)&&talk.some(v=>v)'))note('前の曲の返事の印が帯に残る',T);
 if(does==='guest'&&H.e("$('go').hidden"))note('贈り物があるのに Listen が無い',T);}
// 聴いただけで次の伴奏の型が変わらないか
H.e("halt();guest=null;S.two=false;pal=null;S.va=3;S.take[S.room]={ev:[[0,5,4,0]],w:[.3],l:[1],r:[],v:3};listen();finish()");if(H.e('S.va')!==3)note('聴くだけで次の伴奏の型が進む','listen');
console.log('種',seed,'操作',n,'エラー',H.errs.length,H.errs[0]||'');for(const k in bad)console.log('  ✗',k,bad[k].n+'回 例:',bad[k].t);
