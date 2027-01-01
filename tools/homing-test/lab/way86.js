// 寄り道0〜5個で、平均の温かさが減らずに増え、1個目から .03 以上・3個で .1 以上広がる。部屋
const {execFile}=require('child_process');const room=process.argv[2];(async()=>{const a=[];for(const n of [0,1,2,3,4,5]){const o=await new Promise(f=>execFile('node',['nest86.js',room,''+n,'5'],(e,x)=>f(x)));a.push(+o.match(/平均 ([\d.]+)/)[1]);}
console.log(a.every((x,i)=>!i||x>=a[i-1]-.005)&&a[1]-a[0]>=.03&&a[3]-a[0]>=.1?'○':'✗',room,'寄り道0〜5個の温かさ',a.join(' '));})();
