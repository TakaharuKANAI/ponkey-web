// Nest: 同じ石の連打では寄り道1個ぶん(.82)までしか広がらず、4つの寄り道(.9以上)と2小節の旅(.88以上)は広がる。部屋
const {execFile}=require('child_process');const room=process.argv[2];Promise.all(['連','4','長'].map(n=>new Promise(f=>execFile('node',['nest87.js',room,n,'5'],(e,x)=>f(+((x||'').match(/平均 ([\d.]+)/)||[])[1]))))).then(a=>console.log(a[0]<=.82&&a[1]>=.9&&a[2]>=.88?'○':'✗',room,'連打',a[0],'4つ寄り道',a[1],'2小節の旅',a[2]));
