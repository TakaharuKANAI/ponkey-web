// 次の曲の伴奏が前とどれだけ違うか (高さも含む・和音は固定・温かさ .75)。200回つないで最小・平均、8つの型が全部出るか。部屋 種
const F=require('./rev8/fake2.js');const [,,room,sd='1']=process.argv;const H=F('homing',{seed:+sd,ls:{ponkey_homing_v01:JSON.stringify({room})}});H.run(.5);H.touch();H.run(.3);
H.e("globalThis.__hits=[];PK.sound=(t,p,q)=>{__hits.push(__n+'|'+t+'|'+p)};globalThis.__n=0;build();1");
const sets=[];for(let v=0;v<8;v++){H.e(`__hits.length=0;va=${v};for(let n=0;n<512;n++){__n=n;band(n,0,.75);}1`);sets.push(new Set(H.e('__hits.slice()')));}
const d=(a,b)=>{let s=0;for(const x of a)if(b.has(x))s++;return 100*(1-s/Math.max(a.size,b.size));};
H.e('delete S.va;1');const first=H.e('S.va=nextVa()');let p=first;const o=[],seen=new Set([p]);for(let i=0;i<200;i++){const v=H.e('S.va=nextVa()');o.push(d(sets[p],sets[v]));seen.add(v);p=v;}
const m=Math.min(...o);console.log(room,sd,first===0&&m>=15&&seen.size===8&&!H.errs.length?'○':'✗','最小',m.toFixed(0)+'%','平均',(o.reduce((a,b)=>a+b)/200).toFixed(0)+'%','10%未満',o.filter(x=>x<10).length+'/200','型',seen.size,'最初',first);
