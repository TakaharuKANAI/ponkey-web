// 擬似の本体で、でたらめに触る (仮想時間で約12分)。部屋 型 種
const F=require('./rev8/fake2.js');const [,,room,mode,sd]=process.argv;let r=+sd*7919+13;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;const two=mode!=='solo';
const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room,two,nest:mode==='nest',ear:mode==='solo'&&sd%2===0,told:1,best:{[room]:30}})}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.run(.3);
const bad=new Map(),note=(k,x='')=>{if(!bad.has(k))bad.set(k,[1,x,(H.now/1000).toFixed(0)+'秒',acts.slice(-5).join('>')]);else bad.get(k)[0]++;},acts=[],cnt={};
const B=[],was=Array(16).fill(0),since=Array(16).fill(0),held=new Set();let last=H.now,hi=0,mx=0,longest=0,idleAt=H.now,next=H.now,conn=true,rel=[],T0=H.now,hasty=0,taps=0;
const key=k=>{held.add(k);H.dev('keydown',{key:k});rel.push([H.now+(rnd()<.15?3000+rnd()*9000:60+rnd()*900),k]);taps++;};
H.run(720,()=>{const now=H.now,dt=now-last;last=now;const up=H.raised(),st=H.e('st');mx=Math.max(mx,up.length);if(up.length>4)note('5本以上浮いた',up.join());const i=Math.floor((now-T0)/1000);while(B.length<=i)B.push(Array(16).fill(0));
 for(let k=0;k<16;k++){const u=up.includes(k);if(u){if(!was[k])since[k]=now;B[i][k]+=dt*.4+(now-since[k]<25?dt*.6:0);longest=Math.max(longest,now-since[k]);}was[k]=u;}for(;hi<H.hits.length;hi++)B[i][H.hits[hi][1]]+=100;
 if(st==='run'||st==='play')idleAt=now;if(now-idleAt>66000&&up.length)note('待ちが1分を過ぎても浮いている',up.join());
 if(H.led&&[].concat(...[].slice.call(H.led)).some(v=>typeof v==='number'&&!(v>=0&&v<=255)))note('光の値がおかしい');
 for(const e of rel.filter(e=>e[0]<=now)){held.delete(e[1]);H.dev('keyup',{key:e[1]});}rel=rel.filter(e=>e[0]>now);
 if(!held.size&&st==='run'&&H.e('on.size'))note('離したのに鳴り続ける音');
 if(now<next)return;const x=rnd();let a;
 if(x<.86){const t=H.e('tgt.slice()');key(rnd()<.6&&t.length?H.e(`PK.keyOf(${t[rnd()*t.length|0]})`):rnd()*16|0);a='石';next=now+150+rnd()*900;}
 else if(x<.90){const p=rnd()*4|0;H.dev('partdown',{key:p});a='パート'+p;next=now+400;}
 else if(x<.915){H.dev('partdown',{key:7});a='パート止める';next=now+500+(rnd()<.3?70000:0);}
 else if(x<.935){if(conn){H.dev('disconnect',{});conn=false;held.clear();rel=[];for(let k=0;k<16;k++)H.up[k]=0;const c=H.hold.length;a='切断';H.run(1+rnd()*3);if(H.hold.length>c)note('切断中に持ち上げの指示');}H.relink();conn=true;H.touch();a='切断とつなぎ直し';next=now+800;}
 else if(x<.955){H.e(`if(st==='run'){for(let i=0;i<32;i++)landed[i]=Math.random()<.85?(Math.random()<.5?2:1):0;done();}1`);a='終わる';next=now+800;}
 else if(x<.975){H.e(`if(st==='run'||st==='play')park();1`);a='隠す';next=now+600;}
 else if(x<.99){H.e(`if(st==='run'){warm=.95;trips=3;}1`);a='温める';next=now+100;}
 else{a='待つ';next=now+75000;}
 acts.push(a);cnt[a]=(cnt[a]||0)+1;});
for(const k of held)H.dev('keyup',{key:k});H.e('halt()');H.run(70);if(H.raised().length)note('最後まで通電が残る',H.raised().join());const h0=H.hold.length,s0=H.sing.length;H.run(20);if(H.hold.length>h0)note('休んだあとも持ち上げを送る');if(H.sing.length>s0)note('休んだあとも震えを送る');
const win=w=>{let m=0;for(let k=0;k<16;k++){let a=0;B.forEach((b,i)=>{a+=b[k];if(i>=w)a-=B[i-w][k];if(i>=w-1)m=Math.max(m,a/10/w);});}return m;};
console.log(room,mode,'種'+sd,'操作',acts.length,'最大浮き',mx,'1本の続けて浮いた最長',(longest/1000).toFixed(1)+'秒','熱い鍵 60秒',win(60).toFixed(1)+'% 20秒',win(20).toFixed(1)+'%','異常',bad.size?'✗ '+JSON.stringify([...bad]):'0','err',H.errs.length,H.errs[0]||'',JSON.stringify(cnt));
