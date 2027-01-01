// 途中の案内: 8曲続けて、1曲に同じ案内が2回を超えない・旅人の上下が灯りと合う・Duet の「Listen」は通算4回まで
const {execFileSync}=require('child_process');const a=process.argv.slice(2);const out=execFileSync('node',['say72.js',...a],{encoding:'utf8',maxBuffer:1e8});
const c={},L=out.split('\n').filter(l=>/^SAY/.test(l));let le=0;for(const l of L){const p=l.split(' '),t=p.slice(6).join(' ');if(/^(Listen for|Home side:|Wanderer:)/.test(t)){const k=p[4]+t;c[k]=(c[k]||0)+1;}if(/^Listen for/.test(t))le++;}
const mx=Math.max(0,...Object.values(c)),pos=(out.match(/^POS.*✗/gm)||[]).length;console.log(...a,mx<=2&&le<=4&&!pos?'○':'✗','最大',mx,'Listen',le,'上下違い',pos,(out.match(/err \d/)||[])[0]);
