const h=require('../rev3/h.js');
module.exports=(n,o)=>{const H=h(n,o),ev={};H.hits=[];H.tx=[];H.hold=[];H.sing=[];H.up=Array(16).fill(0);H.raised=()=>H.up.map((t,k)=>t>H.now?k:-1).filter(k=>k>=0);
 const p={hasFeature:f=>f!=='x',on(t,f){(ev[t]=ev[t]||[]).push(f);},solFire(k,v){H.hits.push([H.now,k]);},noteOn(){},solHold(k,ms){H.hold.push([H.now,k,ms]);H.up[k]=H.now+ms;},solRelease(k){H.up[k]=0;},solAllOff(){H.up.fill(0);},solSing(hz){H.sing.push([H.now,hz]);},solSingStop(){},claim(){H.tx.push('claim');},release(){H.tx.push('release');},passthru(){},ledFrame(f){H.led=f;},sendCC(){},caps:{features2:1}};
 H.w.PK._fake(p);H.relink=()=>{for(const k in ev)delete ev[k];H.w.PK._fake(p);};H.dev=(t,e)=>(ev[t]||[]).forEach(f=>f(e));H.touch=()=>H.fire('pointerdown');
 H.cnt=(from=0)=>{const c=Array(16).fill(0);for(const[t,k]of H.hits)if(t>=from)c[k]++;return c;};
 H.logs=(from)=>H.w.PK.log.filter(l=>l.at>=from).length;return H;};
