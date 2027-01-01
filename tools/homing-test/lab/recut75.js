// 黙っている小節の f 歩目で切れ、8秒後につなぐ。生と聴き直しで伴奏の有無が食い違う歩数 (1小節=16)。部屋 f 人数
const F=require('./rev8/fake2.js');const [,,room,f,pl]=process.argv;const two=pl==='2';
const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify({room,two,n:9,told:1,brk:3,brk2:3,far:{[room]:5},best:{[room]:20,[room+'2']:20}})}});H.run(.5);H.touch();H.run(.3);
H.e("globalThis.__bb=[];{const B=band;band=function(n,at,w){__bb[n]=w;return B(n,at,w)}};1");
let h=[null,null],seen=null,at=0,dev=true,cut=-1,back=0,off=-1;const k0=H.e('PK.keyOf(tgt[0])');H.dev('keydown',{key:k0});h[two?H.e('tgt[0]')>>3:0]=k0;
H.run(200,()=>{if(H.e('st')==='done')return false;const b=H.e('bar(pos())'),x=H.e('pos()%16');
 if(cut<0&&H.e('hush0(bar(pos()))')&&x>=+f){cut=b;H.dev('disconnect',{});dev=false;h=[null,null];back=H.now+8000;return;}
 if(!dev&&H.now>=back){H.relink();dev=true;seen=null;}if(!dev)return;
 const g=H.e('tgtBar');if(g!==seen){seen=g;at=H.now+(H.e(`(${g}*16-pos())*ms()`))+60;}
 if(!two&&b<6&&off!==b&&at===0&&x>7){off=b;const d=H.e('[3,4,5,-3,-4,-5,2,-2].map(x=>last+x).find(x=>x>=0&&x<16&&!isTone(x,prog[bar(pos())]))');if(d!==undefined){if(h[0]!=null)H.dev('keyup',{key:h[0]});h[0]=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h[0]});}}
 if(at&&H.now>=at){at=0;const u=H.e('tgt.slice()');for(const s of two?[0,1]:[0]){const d=two?u.find(x=>x>>3===s):u[0];if(d===undefined)continue;if(h[s]!=null)H.dev('keyup',{key:h[s]});h[s]=H.e(`PK.keyOf(${d})`);H.dev('keydown',{key:h[s]});}}});
H.run(1);const a=H.e('__bb.slice()'),n0=cut*16;H.e('__bb.length=0;listen()');H.run(200,()=>H.e('st')==='play');const r=H.e('__bb.slice()');let m=0,all=0;for(let n=0;n<512;n++){const d=(a[n]>.05)!==(r[n]>.05);if(d){all++;if(n>=n0&&n<n0+16)m++;}}
console.log(room,pl+'人','切れた小節',cut+1,'の',f+'歩目','食い違い',m,'曲全体',all,cut>=0&&m<=8&&all-m<=2?'○':'✗','err',H.errs.length);
