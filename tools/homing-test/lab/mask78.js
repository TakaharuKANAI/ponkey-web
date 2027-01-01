// 自己最高 (帰れた数・遠出の数) を更新した曲で、それが終わりの文に出たか。14曲。部屋 腕 種
const {execFileSync}=require('child_process');const a=process.argv.slice(2);const o=execFileSync('node',['long76.js',...a],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>/曲目 帰/.test(l));
let b=0,f=0,rec=0,told=0,same=0,prev='';const miss=[];for(const l of o){const g=+l.match(/(\d+)曲目/)[1],h=+l.match(/帰れた(\d+)/)[1],say=l.split('終: ')[1]||'',lw=+(say.match(/, (\d+) the long/)||[])[1]||0;
 if(g>1&&h>b){rec++;/warmest|farthest/.test(say)?told++:miss.push(g);}b=Math.max(b,h);const k=say.replace(/Chorus \d+: home in \d+ of 32 bars,?/,'').replace(/\d+/g,'#');if(k===prev)same++;prev=k;}
console.log(...a,'帰れた数の更新',rec,'知らせた',told,'黙った曲',miss.join(),'| 前の曲と同じ言い回し',same+'/13','| band back',o.filter(l=>/brought the band back/.test(l)).length,'| farthest',o.filter(l=>/farthest/.test(l)).length);
