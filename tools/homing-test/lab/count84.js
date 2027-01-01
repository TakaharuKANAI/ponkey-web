// 10曲続けた時の途中の案内。遠出の誘いは2〜5曲・手本はその曲だけ・By ear の合図は毎曲残り、長い文は2回まで。部屋
const {execFileSync}=require('child_process');const room=process.argv[2];
const g=(m,s)=>execFileSync('node',['habit83.js',room,m,s,'5','10'],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>/帰れた/.test(l)).map(l=>l.replace(/^.*」 \[/,''));
const at=(L,q)=>L.map((l,i)=>q.test(l)?i+1:0).filter(Boolean),num=(L,q)=>L.reduce((a,l)=>a+(l.match(q)||[]).length,0);
const a=g('solo','ふつう'),e=g('ear','ふつう'),h=g('ear','休む');const iv=at(a,/Safe at home/),de=at(a,/Like this/),out=at(e,/Lights out next/),lg=num(e,/stay out/g),ho=num(h,/Lights out next/g),hl=num(h,/Same chords as the start/g),on=num(h,/Lights on\./g);
console.log(room,a.length===10&&iv.length>=2&&iv.length<=5&&de.every(x=>iv.includes(x))&&out.length===10&&lg<=2&&ho===20&&hl<=2&&on===10?'○':'✗','誘い',iv.join(),'手本',de.join(),'| 耳: 合図のある曲',out.length,'長い文',lg,'| 休む人: 合図',ho,'長い文',hl,'点く合図',on);
