// node learn.mjs 幅 高さ 名前 → Learn を実ブラウザで最初から最後まで。場面ごとに撮る。音は出ない (?mute と --mute-audio)
import {spawn} from 'node:child_process';import fs from 'node:fs';
const S=new URL('.',import.meta.url).pathname,[w_='390',h_='844',name='l']=process.argv.slice(2),port=9200+(process.pid%190),W=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync(S+'shots',{recursive:true});
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--no-first-run','--remote-debugging-port='+port,'--user-data-dir='+S+'prof'+port,'about:blank'],{stdio:'ignore'});
try{let ok;for(let i=0;i<60&&!ok;i++){await W(250);ok=await fetch(`http://127.0.0.1:${port}/json/version`).catch(()=>0);}
const t=await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'}).then(r=>r.json()),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w={},er=[];
ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id)w[d.id](d.result||d);else if(d.method==='Runtime.exceptionThrown')er.push(d.params.exceptionDetails.exception?.description?.slice(0,300));};
const s=(m,p={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method:m,params:p}));}),ev=async x=>{const r=await s('Runtime.evaluate',{expression:x,returnByValue:true});return r.exceptionDetails?'ERR '+r.exceptionDetails.exception?.description:r.result?.value;};
const shot=async n=>{const p=await s('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(`${S}shots/${name}_${n}.jpg`,Buffer.from(p.data,'base64'));};
const box=()=>ev("(()=>{const h=$('hint'),r=h.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(h);return '案内 '+Math.round(g.getBoundingClientRect().height/18.6)+'行 石の上 '+Math.round($('board').getBoundingClientRect().top)+' 横はみ出し '+(document.documentElement.scrollWidth-innerWidth)})()");
await s('Runtime.enable');await s('Emulation.setDeviceMetricsOverride',{width:+w_,height:+h_,deviceScaleFactor:1,mobile:+w_<700});await s('Emulation.setFocusEmulationEnabled',{enabled:true});
await s('Page.navigate',{url:'http://127.0.0.1:8742/homing.html?mute&z='+Date.now()});await W(1500);if(!await ev('PK.MUTE'))throw Error('not mute');
await shot('0');console.log('はじめ',await box(),await ev("$('go').textContent"));await ev("$('go').click()");
let last='',n=1,held=null,T=0,key='';const t0=Date.now();
while(Date.now()-t0<90000){const q=JSON.parse(await ev("JSON.stringify({st,h:$('hint').dataset.t,s:LN&&LN.s,v:LN&&LN.v,got:LN&&LN.got,out:LN&&LN.out,t:tgt})"));if(q.st!=='learn'){await W(700);await shot('end');console.log('終わり',q.st,await ev("$('hint').textContent"),await box());break;}
 if(q.h!==last){last=q.h;await W(700);await shot(n++);console.log(Math.round((Date.now()-t0)/1000)+'秒',q.h,await box());}
 const k=[q.s,q.v,q.out].join();if(k!==key){key=k;T=Date.now();}if(Date.now()-T<350)continue;
 let d=null;if(q.s===3&&!q.out)d=[5,3,8].find(x=>!q.t.includes(x));else if(q.s<4&&q.t.length&&!(q.got===q.v&&q.s<3))d=q.t[0];
 if(d!=null){await ev(`${held!=null?`up(${held},'q');`:''}down(PK.keyOf(${d}),'q');1`);held=await ev(`PK.keyOf(${d})`);T=Date.now()+600;}
 else if(q.s===4&&held!=null&&Date.now()-T>1500){await ev(`up(${held},'q')`);held=null;}await W(30);}
await ev("S.n=5;S.take.dusk={ev:[[1,5,4,0]],w:[],l:[],r:[]};ui();1");await W(300);await shot('after');console.log('慣れた人',await box());console.log('エラー',JSON.stringify(er));
}finally{ch.kill();await W(300);fs.rmSync(S+'prof'+port,{recursive:true,force:true});process.exit();}
