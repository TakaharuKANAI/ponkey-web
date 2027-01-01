// Nest: 同時に着いた人が、見てから押す人 (200ms 遅れ) と同じだけ認められるか。でたらめな旅人は 32 のうち平均12以下か。役が入れ替わっても。部屋 種
const {execFileSync}=require('child_process');const [,,room,sd]=process.argv;const g=l=>[...execFileSync('node',['nestlead80.js',room,'nest','0.95','0.95',sd,l],{encoding:'utf8',maxBuffer:1e8}).matchAll(/両方(\d+)/g)].map(m=>+m[1]);
const a=g('0'),b=g('200'),c=g('rnd'),s=x=>x.reduce((p,q)=>p+q)/x.length;console.log(room,sd,a.length===4&&s(a)>=s(b)-1.5&&s(c)<=12?'○':'✗','同時',a.join(),'見てから',b.join(),'でたらめ',c.join());
