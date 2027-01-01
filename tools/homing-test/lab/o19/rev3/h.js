// にせの DOM / 時計 / canvas。音は AudioContext を作らない (PK.log に残るだけ)
const vm=require('vm'),fs=require('fs'),D=__dirname+'/../../../old19/';
module.exports=function(name,{ls={},draw=0,seed=1}={}){
 let now=1000,q=[],id=1,raf=[],L={},errs=[],store={...ls},bad=0;
 const mkEl=(tag='div')=>{const e={tagName:tag.toUpperCase(),style:{setProperty(){},removeProperty(){}},dataset:{},ch:[],l:{},textContent:'',innerHTML:'',classList:{add(){},remove(){},toggle(){},contains(){return false;}},get children(){return this._c||(this._c=[1,2,3,4,5,6,7,8].map(()=>mkEl()));},get options(){return this._o||(this._o=[]);},get parentElement(){return this._p||(this._p=mkEl());},get firstChild(){return this._f||(this._f=mkEl());},append(){},prepend(){},remove(){},replaceChildren(){},focus(){},removeAttribute(){},getAttribute(){return null;},value:'',setAttribute(k,v){this['a_'+k]=v;},appendChild(){},insertAdjacentHTML(){},clientWidth:390,clientHeight:760,blur(){},setPointerCapture(){},closest(){return null;},
  addEventListener(t,f){(this.l[t]=this.l[t]||[]).push(f);},getBoundingClientRect(){return this.r||{left:0,top:0,right:390,bottom:760,width:390,height:760};},querySelector(s){return s==='header'?hd:ft;},querySelectorAll(){return this.bs||[];},
  getContext(){return g;},width:0,height:0};return e;};
 const hd=mkEl();hd.r={bottom:50,top:0};const ft=mkEl();ft.r={top:690,bottom:760,height:70};
 const chk=(n,a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v)){bad++;if(errs.length<8)errs.push('NaN '+n+' '+a);}};
 const grad={addColorStop(){}};
 const g=new Proxy({},{get(o,k){if(k in o)return o[k];if(/Gradient|Pattern/.test(k))return(...a)=>{chk(k,a);return grad;};if(k==='createImageData')return()=>({data:new Uint8Array(4)});return(...a)=>{chk(k,a);if((k==='arc'&&a[2]<0)||(k==='ellipse'&&(a[2]<0||a[3]<0))){bad++;if(errs.length<8)errs.push('負の半径 '+k+a);}};},set(o,k,v){o[k]=v;return true;}});
 const els={},doc={hidden:false,l:{},activeElement:null,documentElement:mkEl(),body:mkEl('body'),title:'',getElementById(i){return els[i]||(els[i]=mkEl());},createElement:t=>mkEl(t),querySelector:()=>mkEl(),querySelectorAll:()=>[],createElementNS:(n,t)=>mkEl(t),addEventListener(t,f){(this.l[t]=this.l[t]||[]).push(f);}};
 for(const m of ['m']){const e=doc.getElementById(m);e.bs=['1','2'].map(v=>{const b=mkEl('button');b.dataset.v=v;return b;});}
 let s=seed;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const wl={held:0};
 const w={document:doc,Math:M,console,URLSearchParams,location:{search:'?mute',hash:'',href:'http://x/',pathname:'/'},history:{replaceState(){}},matchMedia:()=>({matches:false}),performance:{now:()=>now},devicePixelRatio:1,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem(k,v){store[k]=v;}},navigator:{wakeLock:{request:async()=>{const o={released:false,release:async()=>{if(!o.released){o.released=true;wl.held--;}}};wl.held++;return o;}}},
  setTimeout:(f,ms=0)=>{q.push({id,at:now+Math.max(0,ms),f});return id++;},clearTimeout:i=>{q=q.filter(x=>x.id!==i);},setInterval:(f,ms)=>{q.push({id,at:now+ms,f,ms});return id++;},clearInterval(){},
  requestAnimationFrame:f=>{raf.push(f);},ResizeObserver:class{observe(){}},CanvasRenderingContext2D:class{},addEventListener(t,f){(L[t]=L[t]||[]).push(f);}};
 w.window=w;w.CanvasRenderingContext2D.prototype.roundRect=()=>{};
 vm.createContext(w);for(const k of ['top','self2'])Object.defineProperty(w,k,{value:0,configurable:false});
 vm.runInContext('const Math=globalThis.Math,performance=globalThis.performance;',w);   // 速くするだけ: 同じ物を先に束縛 (vm の大域を毎回引くと遅い)
 const rd=f=>fs.readFileSync(D+f,'utf8');
 for(const f of ['ponkey.js','play.js','game.js'])vm.runInContext(rd(f),w,{filename:f});
vm.runInContext('const PK=globalThis.PK;',w);
if(!draw)vm.runInContext('{const o=PK.game;PK.game=a=>o({...a,draw(){},back(){}});}',w);
 const html=rd(name+'.html'),src=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
vm.runInContext(((s,p)=>{for(const[a,b]of p||[]){if(!s.includes(a))throw Error('no '+a);s=s.replace(a,b);}return s;})(src,arguments[1]&&arguments[1].patch)+'\n;globalThis.__e=s=>eval(s);',w,{filename:name});
 const H={w,els,doc,store,errs,wl,e:c=>w.__e(c),get now(){return now;},get bad(){return bad;},
  hint(){return els.hint.dataset.t;},
  frame(ms=1000/60){const to=now+ms;for(;;){const n=q.filter(x=>x.at<=to).sort((a,b)=>a.at-b.at)[0];if(!n)break;now=Math.max(now,n.at);if(n.ms){n.at+=n.ms;}else q=q.filter(x=>x!==n);n.f();}now=to;if(!doc.hidden){const r=raf;raf=[];r.forEach(f=>f(now));}},
  run(sec,cb){const n=Math.round(sec*60);for(let i=0;i<n;i++){if(cb&&cb(i)===false)return i/60;H.frame();}return sec;},
  fire(t,e={}){for(const f of L[t]||[])f({preventDefault(){},target:{tagName:'BODY'},key:'',...e});},
  kd(c){H.fire('keydown',{code:c});},ku(c){H.fire('keyup',{code:c});},tap(c){H.kd(c);H.ku(c);},
  ptr(t,id,x,y){const v=w.__e('G').view;for(const f of els.phone.l[t]||[])f({pointerId:id,clientX:x*v.s+v.x,clientY:y*v.s+v.y,target:{closest:()=>null},preventDefault(){}});},
  hide(b){doc.hidden=b;for(const f of doc.l.visibilitychange||[])f();}};
 if(!draw)vm.runInContext('0',w);
 return H;};
