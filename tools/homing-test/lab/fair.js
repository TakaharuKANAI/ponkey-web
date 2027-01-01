// 曲調ごとの難しさ: 腕前別に12曲。高まった割合と、17〜24小節の小節ごとの着いた率
const F=require('./rev8/fake.js');const room=process.argv[2],pct=+process.argv[3],N=+(process.argv[4]||12);let up=0,tot=0,bad=0;const per=Array(32).fill(0);
for(let seed=1;seed<=N;seed++){let x=seed*977+pct*31;const R=n=>{x=(x*1103515245+12345)&0x7fffffff;return Math.floor(x/0x80000000*n);};const H=F('homing',{seed,ls:{ponkey_homing_v01:JSON.stringify({room,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);let h=null,n=0;
 H.run(150,()=>{if(H.e('st')==='done')return false;if(H.now<n)return;if(h!=null)H.dev('keyup',{key:h});const u=H.e('tgt.map(d=>PK.keyOf(d))');h=R(100)<pct&&u.length?u[R(u.length)]:R(16);H.dev('keydown',{key:h});n=H.now+500+R(900);});
 const l=H.e('landed.slice(0,32)');for(let i=0;i<32;i++)if(l[i]>=1){per[i]++;tot++;}up+=H.e('rise()')?1:0;bad+=H.errs.length;}
const a=per.slice(0,16).concat(per.slice(24)).reduce((p,c)=>p+c,0)/N/24,b=per.slice(16,24).reduce((p,c)=>p+c,0)/N/8;
console.log(room,pct+'%','高まり',up+'/'+N,'平均',(tot/N).toFixed(1),'他の小節',(a*100|0)+'%','静か',(b*100|0)+'%','小節17-24',per.slice(16,24).map(c=>(c/N*100|0)).join(' '),'err',bad);
