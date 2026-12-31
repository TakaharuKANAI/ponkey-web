/* game.js — マス目のないゲーム用の土台 (2026-12-31)。play.js のあとに読む。
   画面いっぱいが1枚の絵 (canvas 2D) で、どこに触ってもよい。16鍵は「どれでも跳ぶ」「左半分/右半分」など、ゲームごとの操作ボタン。
   PK.game({title,palette,ink,hint,foot, w,h (盤の大きさ。省くと画面そのもの), step(dt) (1/120 秒きざみ), draw(g,view,t),
            press(o) / release(o) … o = {k 鍵 (画面なら null), x,y 盤の座標, side 左-1/右1, id, cancel (中断されて離れた)}, move(o), stop(), led(k), lift(k) = 本体の鍵を浮かせる})
   本体の鍵に触っていない間も、画面だけの人と同じ遊びができること (lift・led は「足す」もの) */
(function(){
'use strict';
const PK=window.PK,$=PK.$;
{const C=CanvasRenderingContext2D.prototype;if(!C.roundRect)C.roundRect=function(x,y,w,h,r){const a=(Array.isArray(r)?r:[r||0]),q=a.length===4?a:[a[0],a[1]??a[0],a[0],a[1]??a[0]],m=Math.min(w,h)/2,[p,b,c,d]=q.map(v=>Math.min(v,m));this.moveTo(x+p,y);this.arcTo(x+w,y,x+w,y+h,b);this.arcTo(x+w,y+h,x,y+h,c);this.arcTo(x,y+h,x,y,d);this.arcTo(x,y,x+w,y,p);this.closePath();};}      // iOS 15 以前
PK.game=function(app){
  const src=new Map();let view={s:1,x:0,y:0,w:390,h:700,top:0,bottom:700,land:false};
  const fromKey=(k,s)=>({k,x:null,y:null,side:(k&3)<2?-1:1,id:s});
  PK.mount({...app,down(k,s){const o=fromKey(k,s);src.set(s,o);app.press&&app.press(o);},up(k,s,cancel){src.delete(s);app.release&&app.release({...fromKey(k,s),cancel});},stop(){app.stop&&app.stop();},led:app.led,lift:app.lift});
  const ph=$('phone'),cv=$('art'),g=cv.getContext('2d',{alpha:false});ph.classList.add('free');
  const at=e=>{const r=ph.getBoundingClientRect(),x=(e.clientX-r.left-view.x)/view.s,y=(e.clientY-r.top-view.y)/view.s;return{k:null,x,y,side:x<view.w/2?-1:1,id:'p'+e.pointerId};};
  const ui=e=>e.target.closest('button,a,input,select,label');
  ph.addEventListener('pointerdown',e=>{if(e.button||ui(e))return;e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();PK.audio();try{ph.setPointerCapture(e.pointerId);}catch(_){}const o=at(e);src.set(o.id,o);app.press&&app.press(o);});
  ph.addEventListener('pointermove',e=>{if(src.has('p'+e.pointerId)&&app.move)app.move(at(e));});
  for(const t of ['pointerup','pointercancel','lostpointercapture'])ph.addEventListener(t,e=>{const id='p'+e.pointerId;const o0=src.get(id);if(!o0)return;src.delete(id);app.release&&app.release({...at(e),side:o0.side,cancel:t==='pointercancel'});});
  const KEY={space:0,left:0,right:3},code=e=>({Space:'space',ArrowLeft:'left',ArrowRight:'right'})[e.code];      // Space と ← は左側、→ は右側 (画面の左右・鍵の左右と同じ)
  addEventListener('blur',()=>{for(const [id,o] of [...src])if(id[0]==='p'||id in KEY){src.delete(id);app.release&&app.release({...o,cancel:true});}});
  addEventListener('keydown',e=>{const c=code(e);if(!c||e.repeat||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName))return;e.preventDefault();PK.audio();const o=fromKey(KEY[c],c);src.set(c,o);app.press&&app.press(o);});
  addEventListener('keyup',e=>{if(e.key==='Meta')for(const i in KEY)if(src.delete(i))app.release&&app.release({...fromKey(KEY[i],i),cancel:true});      // Mac は Cmd の間に離したキーを知らせてこない
    const c=code(e);if(c&&src.delete(c))app.release&&app.release(fromKey(KEY[c],c));});
  ph.addEventListener('click',e=>{const b=e.detail&&e.target.closest('button');if(b)b.blur();});      // マウスで押したボタンに焦点を残さない (次の Space が遊びに届くように)
  ph.oncontextmenu=e=>e.preventDefault();
  // 盤を、題と下の操作のあいだ (横向きなら右側) に収める
  let q=Math.min(devicePixelRatio||1,2),slow=0;
  function size(){
    const W=ph.clientWidth,H=ph.clientHeight;cv.width=Math.round(W*q);cv.height=Math.round(H*q);
    const land=W>H*1.2,r=ph.getBoundingClientRect(),hd=ph.querySelector('header').getBoundingClientRect(),ft=ph.querySelector('.foot').getBoundingClientRect();
    const top=hd.bottom-r.top+(app.hintRoom==null?46:app.hintRoom),bottom=ft.height>20?ft.top-r.top-4:H;
    if(!app.w)view={s:1,x:0,y:0,w:W,h:H,top:land?hd.bottom-r.top:top,bottom,land,W,H};
    else{const bx=land?W*.44:0,bw=land?W*.56:W,by=land?6:top,bh=(land?H-6:bottom)-by,rm=!land&&app.hintRoom===0?40:0,s=Math.min(bw/app.w,(bh-rm)/app.h);      // rm = 縦の短い画面でも、案内2行が盤の絵に重ならないように空ける
      view={s,x:bx+(bw-app.w*s)/2,y:by+Math.max(rm,(bh-app.h*s)/2),w:app.w,h:app.h,land,W,H};}
    view.q=q;app.resize&&app.resize(view);
  }
  new ResizeObserver(size).observe(ph);size();
  let last=0,acc=0,time=0;
  function frame(now){
    const raw=now-last,dt=Math.min(.1,raw/1000);last=now;time+=dt;
    if(raw<200)slow=slow*.97+(raw>26?1:0)*.03;if(slow>.6&&q>1){q=Math.max(1,q*.8);slow=0;size();}      // 追いつかない機種では絵の細かさを落とす
    for(let k=0;k<16;k++)PK.env[k]*=Math.exp(-dt/PK.fall);
    if(app.step){acc+=dt;while(acc>=1/120){app.step(1/120);acc-=1/120;}}
    app.frame&&app.frame(dt,now);
    g.setTransform(q,0,0,q,0,0);app.back&&app.back(g,view,time);
    g.setTransform(q*view.s,0,0,q*view.s,q*view.x,q*view.y);app.draw(g,view,time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return{get view(){return view;},held:side=>[...src.values()].some(o=>!side||o.side===side)};
};
// 絵の小道具
PK.mix=(a,b,t)=>{const x=PK.rgb(a),y=PK.rgb(b);return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()})`;};
PK.rnd=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
// 紙のざらつき (いちど作って敷く)
let gr=null;PK.grain=(g,w,h,a=.05)=>{if(!gr){gr=document.createElement('canvas');gr.width=gr.height=160;const c=gr.getContext('2d'),d=c.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}c.putImageData(d,0,0);}g.save();g.globalAlpha=a;g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(gr,'repeat');g.fillRect(0,0,w,h);g.restore();};
})();
