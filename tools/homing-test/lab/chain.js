// 6人が順に重ねる。各人の音が最後のリンクにいくつ残るか・部分ごとの残り・長い音だけになっていないか。弾き方: normal / busy
const F=require('./rev8/fake.js');const room=process.argv[2],gap=process.argv[3]==='busy'?180:500;let x=7;const R=n=>{x=(x*1103515245+12345)&0x7fffffff;return Math.floor(x/0x80000000*n);};
const key=e=>(Math.round(e[0]*8)/8)+'/'+e[1];const who=[];let link='',bad=0;
for(let p=0;p<6;p++){const H=F('homing',{seed:5+p,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();
 if(p){H.w.location.hash='#'+link;H.e('arrive()');H.run(1);H.dev('keydown',{key:5});H.dev('keyup',{key:5});H.run(200,()=>H.e('st')==='play');H.run(1);if(!H.e('along()'))throw Error('重ねられない '+p);}
 const k=H.e('PK.keyOf(tgt[0])');H.dev('keydown',{key:k});H.run(.2);H.dev('keyup',{key:k});let h=null,n=H.now+300;H.run(200,()=>{if(H.e('st')!=='run')return false;if(H.now<n)return;if(h!=null)H.dev('keyup',{key:h});const u=H.e('tgt.map(d=>PK.keyOf(d))');h=u.length?u[R(u.length)]:R(16);H.dev('keydown',{key:h});n=H.now+gap+R(gap);});if(h!=null)H.dev('keyup',{key:h});H.run(1);
 const t=H.e('S.take[S.room].ev');who.push(new Set(t.filter(e=>!e[4]).map(key)));link=H.e('enc(S.room,S.take[S.room])');const back=H.e('dec('+JSON.stringify(link)+').t.ev');
 const left=who.map(w=>back.filter(e=>w.has(key(e))).length),per=who.map(w=>[0,1,2,3].map(q=>back.filter(e=>w.has(key(e))&&(e[0]>>7)===q).length).join('-'));bad+=H.errs.length;
 console.log(room,process.argv[3],(p+1)+'人目','計',back.length,link.length+'字','残り',left.map((v,i)=>v+'/'+who[i].size).join(' '),p===5?'| 部分ごと '+per.join(' '):'','err',bad);}
