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
const info=`(()=>{const h=$('hint').getBoundingClientRect(),c=PK.cells[0].getBoundingClientRect();return $('hint').textContent+' | 行 '+Math.round(h.height/19)+' 案内の下 '+Math.round(h.bottom)+' 石の上 '+Math.round(c.top)+' はみ出し '+(document.documentElement.scrollHeight-innerHeight)})()`;
// でたらめに触る: 石・全ボタン・隠す/戻す・曲を終わらせる・リンクを開く。毎回、壊れていないかを見る。secs = 種
let r=+secs*7919;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,pick=a=>a[rnd()*a.length|0];const log=[];const bad=[];
await ev(`globalThis.__chk=()=>{const e=[];if(!['idle','run','done','play','learn'].includes(st))e.push('st '+st);if(!(warm>=0&&warm<=1))e.push('warm '+warm);if(tgt.some(d=>!(d>=0&&d<16)))e.push('tgt '+tgt);
 if(st==='idle'&&!guest&&!parked&&(!tgt.length||tgt.some(d=>!isTone(d,prog[0]))))e.push('待ちの灯り '+tgt+' alt'+alt);if(nest()&&(st==='idle')&&tgt.some(d=>!atHome(d)))e.push('家でない灯り');
 if(prog.length!==33)e.push('prog '+prog.length);if(landed.some(x=>![0,.5,1,2].includes(x)))e.push('landed');if(st!=='run'&&on.size&&!__held)e.push('離れない音 '+on.size);
 if(document.documentElement.scrollWidth>innerWidth)e.push('横はみ出し');const t=S.take[S.room];if(t){const g=dec(enc(S.room,t));if(!g&&t.ev.length)e.push('リンク読めず '+t.ev.length);else if(g&&(g.room!==S.room||g.t.a!==t.a||g.t.v!==(t.v||0)||g.t.ev.length!==Math.min(600,t.ev.length)))e.push('リンク違い '+[g.t.ev.length,t.ev.length,g.t.a,t.a]);}
 if(/undefined|NaN|null|\\$\\{/.test($('hint').textContent))e.push('案内 '+$('hint').textContent);return e.join(';');};globalThis.__held=0;1`);
const T=Date.now();let n=0;while(Date.now()-T<50000){const a=pick(['石','石','石','石','ボタン','ボタン','終わる','隠す','進む','リンク','Esc']);let d=a;
 if(a==='石'){const k=rnd()<.6?await ev('PK.keyOf(tgt[0]??6)'):rnd()*16|0;await ev(`__held=1;down(${k},'m');1`);await W(40+rnd()*260);await ev(`up(${k},'m');__held=0;1`);}
 if(a==='ボタン')d+=' '+await ev(`(()=>{const B=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&/Solo|Duet|Nest|ear|Along|Dusk|Coast|Ember|Noon|Listen|Stop|Learn/.test(b.textContent)),b=B[${rnd()}*B.length|0];b.click();return b.textContent})()`);
 if(a==='終わる')await ev(`if(st==='run'){for(let i=0;i<32;i++)landed[i]=Math.random()<.8?(Math.random()<.4?2:1):0;done();}1`);
 if(a==='隠す')await ev(`if(st==='run'||st==='play')park();1`);
 if(a==='進む')await ev(`if(st==='run'){warm=Math.random();trips=3;}if(hot)hot.t-=7000;1`);
 if(a==='リンク')await ev(`(()=>{const t=S.take[S.room];if(t&&t.ev.length>8){location.hash=enc(S.room,t);}return 1})()`);
 if(a==='Esc')await ev(`dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));1`);
 await W(30);log.push(d);n++;const c=await ev('__chk()');if(c&&!bad.some(x=>x.c===c)){bad.push({c,after:log.slice(-6)});}}
const cnt={};for(const x of log)cnt[x]=(cnt[x]||0)+1;console.log(JSON.stringify(cnt));console.log('種',secs,W_+'x'+H_,'操作',n,'おかしい所',bad.length,JSON.stringify(bad.slice(0,6),null,1),'エラー',JSON.stringify([...new Set(errs)].slice(0,5)));ch.kill();process.exit(0);
