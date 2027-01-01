// node shoot.mjs 幅 高さ 名前 部屋 … 灯った石を追って弾き、途中と終わりを撮る。音は ?mute と --mute-audio の両方で止める
import {spawn} from 'node:child_process';import fs from 'node:fs';
const S=new URL('.',import.meta.url).pathname,[W_,H_,name,room,secs='9']=process.argv.slice(2),port=9400+(process.pid%400),W=ms=>new Promise(r=>setTimeout(r,ms));
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--no-first-run','--remote-debugging-port='+port,'--user-data-dir='+S+'prof'+port,'about:blank'],{stdio:'ignore'});
let ok;for(let i=0;i<60&&!ok;i++){await W(250);ok=await fetch(`http://127.0.0.1:${port}/json/version`).then(r=>r.json()).catch(()=>0);}
const t=await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'}).then(r=>r.json()),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const w={},errs=[];const s=(m,p={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method:m,params:p}));});
ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id)w[d.id](d.result||d);else if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description?.slice(0,300));else if(d.method==='Runtime.consoleAPICalled'&&/error|warn/.test(d.params.type))errs.push(d.params.args.map(a=>a.value).join(' ').slice(0,600));};
await s('Runtime.enable');await s('Page.enable');await s('Emulation.setDeviceMetricsOverride',{width:+W_,height:+H_,deviceScaleFactor:1.5,mobile:+W_<700});await s('Emulation.setFocusEmulationEnabled',{enabled:true});
const ev=async x=>{const r=await s('Runtime.evaluate',{expression:x,returnByValue:true});return r.exceptionDetails?'ERR '+r.exceptionDetails.exception?.description:r.result?.value;};
const shot=async n=>{const p=await s('Page.captureScreenshot',{format:'jpeg',quality:85});fs.writeFileSync(`${S}shots/${name}_${n}.jpg`,Buffer.from(p.data,'base64'));};
await s('Page.navigate',{url:'http://localhost:8742/homing.html?mute&z='+Date.now()});await W(900);if(!await ev('!!(window.PK&&PK.MUTE)'))throw 'not mute';
if(room!=='dusk'){await ev(`document.querySelector('[data-v=${room}]').click()`);await W(1500);}
await shot('idle');
await ev(`window.__h=-1;window.__t=setInterval(()=>{if(st!=='run')return __h>=0&&(up(__h,'q'),__h=-1);if(__h>=0){up(__h,'q');}const d=tgt[Math.random()*tgt.length|0];__h=PK.keyOf(d);down(__h,'q');},900);down(PK.keyOf(tgt[1]),'a');setTimeout(()=>up(PK.keyOf(6),'a'),500)`);
await W(+secs*1000);await shot('play');await W(700);await shot('play2');
if(process.argv[7]){await ev(process.argv[7]);await W(1200);await shot('extra');}
console.log(name,room,JSON.stringify(await ev('({st,warm,bar:bar(pos()),landed:landed.slice(0,12),log:PK.log.length,over:document.documentElement.scrollWidth-innerWidth,fi:fi.length,marks:marks.length})')),errs.slice(0,4));
ch.kill();await W(300);fs.rmSync(S+'prof'+port,{recursive:true,force:true});process.exit();
