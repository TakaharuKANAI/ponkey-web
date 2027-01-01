// 低音の一言: 当てられない人に2回まで・当てた人には出ない・目を閉じる誘いは未接続では出ない。部屋 耳 種
const {execFileSync}=require('child_process');const a=process.argv.slice(2);const o=execFileSync('node',['ear79.js',...a],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>/曲目 帰/.test(l));let bad=0,lo=0,all=0,eye=0;
for(const l of o){const m=l.match(/暗い中(\d+)\/(\d+)/),he=+m[1],n=+m[2],e=l.split('終: ')[1];if(/listen low/.test(e)){lo++;if(he>=n*.8)bad++;}if(/close your eyes/.test(e)){eye++;if(he!==24||a[3]==='切')bad++;}if((he===n)!==/all \d+ by ear/.test(e))bad++;else if(he===n)all++;}
console.log(...a,o.length===8&&!bad&&lo<=2&&eye<=2&&(a[3]==='切'||!all||a[1]!=='耳'||eye>0)&&(a[1]!=='勘'||lo===2)?'○':'✗','低音の一言',lo,'全部当てた曲',all,'目を閉じて',eye);
