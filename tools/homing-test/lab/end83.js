// 9曲続けた時の終わりの文。灯りを追うだけの人への遠出の誘いは2回＋4曲に1回まで・By ear で休む人に低音の話をしない。部屋
const {execFileSync}=require('child_process');const room=process.argv[2];const g=(m,s)=>[...execFileSync('node',['habit83.js',room,m,s,'5','9'],{encoding:'utf8',maxBuffer:1e8}).matchAll(/「([^」]*)」/g)].map(x=>x[1]);
const a=g('solo','ふつう'),b=g('ear','休む'),c=g('ear','同じ');const out=a.map((t,i)=>/step off/.test(t)?i+1:0).filter(Boolean),lo=b.filter(t=>/listen low/.test(t)).length,ch=b.filter(t=>/chord changes/.test(t)).length,lc=c.filter(t=>/listen low/.test(t)).length;
console.log(room,a.length===9&&out.length>=2&&out.length<=5&&!lo&&ch===2&&lc>0&&lc<=2?'○':'✗','遠出の誘い',out.join(),'| 休む人: 低音',lo,'弾いて',ch,'| 耳で外す人: 低音',lc);if(process.argv[3])console.log(a.join('\n'));
