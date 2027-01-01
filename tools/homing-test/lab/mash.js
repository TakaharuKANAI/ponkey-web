// 打鍵と浮きが同じ鍵に重なるソロの聴き直し: 1小節ごとに、短い連打8つ → 長い音1つ、を同じ石で
const F=require('./rev8/fake2.js');const [,,room,sh='8',ln='7']=process.argv;const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,told:1,best:{[room]:30}})}});H.run(.5);H.touch();H.run(.3);
const ev=[];for(let b=0;b<32;b++){for(let i=0;i<+sh;i++)ev.push([b*16+i+.2,6,.5]);if(+ln)ev.push([b*16+ +sh+.5,6,+ln]);}
H.e(`S.take[S.room]={ev:${JSON.stringify(ev.map(e=>[...e,Math.min(32,e[0]>>4)]))},w:Array(33).fill(.9),l:Array(32).fill(1),r:[],two:false,v:0,a:0};listen();1`);
let last=H.now,T0=H.now,hi=H.hits.length,lit=0,hit=0;const B=[];H.run(200,()=>{if(H.e('st')!=='play')return false;const dt=H.now-last,i=Math.floor((H.now-T0)/1000);last=H.now;while(B.length<=i)B.push(Array(16).fill(0));for(const k of H.raised()){B[i][k]+=dt*.4;lit+=dt*.4;}for(;hi<H.hits.length;hi++){B[i][H.hits[hi][1]]+=100;hit+=100;}});
const win=w=>{let m=0;for(let k=0;k<16;k++){let a=0;B.forEach((b,i)=>{a+=b[k];if(i>=w)a-=B[i-w][k];if(i>=w-1)m=Math.max(m,a/10/w);});}return m;};
console.log(room,'連打',sh,'長さ',ln,'熱い鍵 60秒',win(60).toFixed(1)+'% 20秒',win(20).toFixed(1)+'% 内訳 打鍵',(hit/B.length/10).toFixed(1)+'% 浮き',(lit/B.length/10).toFixed(1)+'% 鳴った音',H.w.PK.log.filter(l=>l.at>=T0&&l.tone==='lead').length,'err',H.errs.length);
