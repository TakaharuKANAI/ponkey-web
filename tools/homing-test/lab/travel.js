// 和音の組4つのリンク往復、起動直後の灯り、温かいまま部屋を移る
const F=require('./rev8/fake2.js');const room=process.argv[2];const mk=o=>{const H=F('homing',{seed:3,ls:{ponkey_homing_v01:JSON.stringify(Object.assign({room,told:1,best:{[room]:30}},o))}});H.w.btoa=btoa;H.w.atob=atob;H.run(.5);H.touch();H.run(.3);return H;};
const C="prog.map(c=>c[0]+c[1].join('')+JSON.stringify(c[2]||0)).join()";const set=new Set();
for(let f=0;f<4;f++){const H=mk({form:{[room]:f}}),lit=H.e('tgt.length>0&&tgt.every(d=>isTone(d,prog[0]))'),p0=H.e(C);set.add(p0);H.dev('keydown',{key:H.e('PK.keyOf(tgt[0])')});H.run(1);const p1=H.e(C),L=H.e('landed[0]');H.e('for(let i=0;i<32;i++)landed[i]=1;ev=[[1,5,4,0],[20,6,4,1]];done();1');const g=H.e('dec(enc(S.room,S.take[S.room])).t.a');const nf=H.e('S.form[S.room]');H.run(1);H.e('listen()');const p2=H.e(C);console.log(room,'組',f,'灯り一致',lit,'始めても同じ',p0===p1,'最初の1音',L,'リンクの組',g,'聴き直し同じ',p2===p0,'次の組',nf,lit&&p0===p1&&g===f&&p2===p0&&nf===(f+1)%4?'○':'✗','err',H.errs.length);}
console.log('種類',set.size);
const H=mk({});const song=()=>{H.dev('keydown',{key:H.e('PK.keyOf(tgt[0])')});H.run(1);H.e('for(let i=0;i<32;i++)landed[i]=1;warm=.9;ev=[[1,5,4,0]];done();1');H.run(7);};song();console.log('1曲後:',H.hint());song();console.log('2曲後:',H.hint());
console.log('err',H.errs.length);
