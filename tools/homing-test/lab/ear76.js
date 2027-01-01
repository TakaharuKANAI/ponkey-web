// By ear をいつ知らされるか。14曲。部屋 腕 種 [n = 途中で By ear を1曲試す曲]。開いた曲と知らせた曲が同じ・誘いは8と14だけ・試した人は誘わない
const {execFileSync}=require('child_process');const a=process.argv.slice(2);const o=execFileSync('node',['long76.js',...a],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>/曲目/.test(l)),g=l=>+l.match(/(\d+)曲目 帰/)[1];
const op=o.filter(l=>/By ear が開く/.test(l)).map(g),say=o.filter(l=>/By ear is open/.test(l)).map(g),tr=o.filter(l=>/Try By ear/.test(l)).map(g);
console.log(...a,(op.join()===say.join()&&tr.every(x=>x>=8)&&tr.length<=2&&(!op.length||tr.length>0))?'○':'✗','開いた',op.join(),'知らせた',say.join(),'誘った',tr.join());
