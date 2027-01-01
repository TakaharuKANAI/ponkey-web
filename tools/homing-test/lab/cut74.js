// 本体が切れる時: break = ブレイクの案内の直後に切れ gap 秒後につなぐ / tip = 曲の中ほどで gap 秒切れ、ほかは全部帰る。1人|2人
const F=require('./rev8/fake2.js');const [,,room,kind,gap,pl]=process.argv;const two=pl==='2';
const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,two,n:9,told:1,brk:3,brk2:3,far:{[room]:5},best:{[room]:20,[room+'2']:20},seen:{best:0,yes:2,rise:2,bell:2}})}});H.run(.5);H.touch();H.run(.3);
let h=[null,null],seen=null,at=0,dev=true,cut=false,says=[],last='',back=0;const key=two?'S.brk2':'S.brk';const k0=H.e('PK.keyOf(tgt[0])');H.dev('keydown',{key:k0});h[two?H.e('tgt[0]')>>3:0]=k0;let vb=null,bw=null,off=-1;
H.run(200,()=>{const st=H.e('st');if(st==='done'||st==='idle'&&back)return false;const t=H.hint();if(t!==last){last=t;says.push((H.e('bar(pos())')+1)+': '+t);}
 const b=H.e('bar(pos())');const trig=kind==='break'?/stops next|alone this time/.test(t):b>=11;
 if(!cut&&trig){cut=true;bw=H.e('brk');H.dev('disconnect',{});dev=false;h=[null,null];back=H.now+gap*1000;return;}
 if(cut&&!dev&&!globalThis.Q){globalThis.Q=1;}if(cut&&H.now>back+6000&&vb===null)vb=H.e(key);if(!dev&&H.now>=back){H.relink();dev=true;seen=null;}
 if(!dev)return;const g=H.e('tgtBar');if(g!==seen){seen=g;at=H.now+(H.e(`(${g}*16-pos())*ms()`))+60;}
 if(!two&&b<6&&off!==b&&at===0&&H.e('pos()%16')>7){off=b;const d=H.e('[3,4,5,-3,-4,-5,2,-2].map(x=>last+x).find(x=>x>=0&&x<16&&!isTone(x,prog[bar(pos())]))');if(d!==undefined){if(h[0]!=null)H.dev('keyup',{key:h[0]});h[0]=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h[0]});}}
 if(at&&H.now>=at){at=0;const u=H.e('tgt.slice()');for(const s of two?[0,1]:[0]){const d=two?u.find(x=>x>>3===s):u[0];if(d===undefined)continue;if(h[s]!=null)H.dev('keyup',{key:h[s]});h[s]=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h[s]});}}});
H.run(1);const v=H.e(key);const ci=says.findIndex(s=>/Connect again/.test(s)),nx=says.slice(ci).findIndex(s=>/stops next|alone this time/.test(s)),near=says.slice(ci,nx<0?undefined:ci+nx);const bad=kind==='break'?!cut||vb<3||near.some(s=>/came back by itself|So close/.test(s)):/Next time, press again/.test(H.hint());console.log(bad?'✗':'○',room,kind,gap+'秒',pl+'人','切れた後の記録 3→'+vb,'帰れた',H.e('count()'),'err',H.errs.length,'\n   '+says.slice(says.findIndex(s=>/Connect again/.test(s))-1).concat('終: '+H.hint()).map(s=>s.slice(0,110)).join('\n   '));
