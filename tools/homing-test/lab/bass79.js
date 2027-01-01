// 暗い小節の頭の低音が、その和音の「家」の石の音か (12音で比べる)。部屋 × 和音4組 × 型8 × 温かさ
const F=require('./rev8/fake2.js');const room=process.argv[2];const H=F('homing',{seed:5,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.5);H.touch();H.run(.3);
H.e("globalThis.__b=null;PK.sound=(t,p,q)=>{if(t==='bass'&&__b===null)__b=p};1");const o={};
for(const w of [.1,.15,.2,.3,.5,.8]){let n=0,have=0,ok=0,off=0;for(let a=0;a<4;a++){H.e(`alt=${a};build();1`);for(let v=0;v<8;v++){H.e(`va=${v};1`);for(let b=8;b<32;b++){n++;const x=H.e(`(()=>{let r=null;for(let s=0;s<4;s++){__b=null;band(${b}*16+s,0,${w});if(__b!==null){r=[__b%12,s,[...Array(16).keys()].filter(d=>isTone(d,prog[${b}])).map(d=>pitch(d,prog[${b}])%12)];break;}}return r})()`);if(x){have++;if(x[1]===0)off++;if(x[2].includes(x[0]))ok++;}}}}o[w]=`低音あり ${have}/${n} 頭で ${off} 家の音 ${ok}`;}
console.log(room,'err',H.errs.length,JSON.stringify(o));
