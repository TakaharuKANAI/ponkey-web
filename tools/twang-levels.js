// TWANG (twang.html) の面を作る。使い方: node tools/twang-levels.js > 面.json → twang.html の LV に貼る。
//   先に弦を置いて玉を運び、その道に星とかごを置く。弦の両端を ±4px ゆらして、4割以上がまだ解ける面だけ残す。
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'../twang.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a);return src.slice(i,src.indexOf(b,i));};
const PK={clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),rnd:s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}};
const code='const W=390,H=560,GR=430,BR=8;let id=0;const len=s=>Math.hypot(s.x2-s.x1,s.y2-s.y1);\n'+cut('const mk=','// 面 =')+cut('function touch(b,L)','let pv=')+`
const R=PK.rnd(77),I=Math.round,out_=[];
for(let n=0;n<60;n++){const m=n<4?1:n<14?2:3,want=n<2?0:n<8?1:n<30?2:3,lw=n<5?0:n<16?1:2;
  for(;;){const sx=I(60+R()*270),b=born(sx),sol=[],path=[];let ok=1,next=120+R()*140,free=0;
    for(let i=0;i<1300;i++){const r=fly(b,sol,[],1/120);path.push([b.x,b.y,sol.length]);free=r?0:free+1/120;if(b.x<24||b.x>366||b.y<12){ok=0;break;}
      if(sol.length<m&&b.vy>0&&free>.25&&b.y>next){const a=(R()-.5)*1.3,l=60+R()*100,c=Math.cos(a)*l/2,s=Math.sin(a)*l/2,y=b.y+20;if(b.x-c<14||b.x+c>376||y+Math.abs(s)>460||y-Math.abs(s)<76||sol.some(q=>Math.abs((q.x1+q.x2)/2-b.x)<60&&Math.abs((q.y1+q.y2)/2-y)<40)){ok=0;break;}sol.push(mk(I(b.x-c),I(y-s),I(b.x+c),I(y+s)));next=110+R()*230;free=-1;}
      if(b.y>498)break;}
    if(!ok||b.y<498||sol.length<m||b.vy<0||b.x<52||b.x>338||Math.abs(b.x-sx)<60||path.length>900)continue;
    const seg=[];for(let j=1;j<=m;j++){const a=path.findIndex(p=>p[2]===j);seg.push(a);}const star=[],tryN=60;for(let j=0;j<tryN&&star.length<want;j++){const p=path[I(seg[0]+30+R()*(path.length-seg[0]-70))];if(p&&p[1]<450&&p[1]>50&&star.every(q=>Math.hypot(q.x-p[0],q.y-p[1])>75))star.push({x:I(p[0]),y:I(p[1])});}if(star.length<want)continue;
    const log=[];for(let j=0;j<150&&log.length<lw;j++){const p={x:I(40+R()*310),y:I(120+R()*310),r:I(15+R()*9)};if(path.every(q=>Math.hypot(q[0]-p.x,q[1]-p.y)>p.r+34)&&sol.every(s=>Math.hypot((s.x1+s.x2)/2-p.x,(s.y1+s.y2)/2-p.y)>p.r+len(s)/2+8)&&log.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>80))log.push(p);}if(log.length<lw)continue;
    const L={sx,m,star,log,bx:I(b.x),sol};if(!test(L,sol)||test(L,[]))continue;if(m>1&&sol.some((_,i)=>test(L,sol.filter((_,j)=>j!==i))))continue;
    let hit=0;for(let j=0;j<50;j++){const w=()=>(R()-.5)*8;if(test(L,sol.map(s=>({...s,x1:s.x1+w(),y1:s.y1+w(),x2:s.x2+w(),y2:s.y2+w()}))))hit++;}if(hit<(m===3?20:26))continue;
    out_.push([sx,m,I(b.x),star.flatMap(q=>[q.x,q.y]),log.flatMap(q=>[q.x,q.y,q.r]),sol.flatMap(q=>[q.x1,q.y1,q.x2,q.y2])]);break;}}
console.log(JSON.stringify(out_));`;
new Function('PK','Math','console',code)(PK,Math,console);
