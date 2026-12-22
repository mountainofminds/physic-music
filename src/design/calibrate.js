// Usage: node calibrate.js <instrument,...>   finds lip and breath settings for every note, writes ../bores.json
const fs=require('fs');const C=require('../load')(JSON.parse(fs.readFileSync(__dirname+'/../bores.json')));const mod=new WebAssembly.Module(fs.readFileSync(__dirname+'/../engine.wasm'));
const env={t:20,rh:.5,P:101325,warm:.8};const E=new C.Engine(mod,48000);
for(const id of process.argv[2].split(',')){const ins=C.INSTRUMENTS[id],V=new C.Voice(E,0,id,env,'live');
 const cap={high:14000,mid:9000,low:8000}[ins.size],dbcap={high:107,mid:105,low:104}[ins.size];const table=[];
 for(let m=ins.lo;m<=ins.hi;m++){const fg=C.fingering(ins,m),f0=C.mtof(m);
  const sim=(r,pm,n)=>{V.reset(env);V.load(fg.v);const L=[],fr=[];for(let k=0;k<n;k++){const o=V.process(480,pm,f0*r);let e=0;for(let i=0;i<480;i++)e+=o[i]**2;L.push(10*Math.log10(e/480+1e-12)+94);if(k>=n-18)fr.push(V.freq);}
   fr.sort((a,b)=>a-b);const db=L.slice(-10).reduce((a,b)=>a+b)/10;let on=L.findIndex(x=>x>db-6);return{c:1200*Math.log2((fr[9]||1)/f0),sp:1200*Math.log2((fr[15]||1)/(fr[2]||1)),db,on:on*10};};
  const good=[],N1=Math.round(Math.max(45,28+3200/f0));
  for(let pm=700;pm<=cap*1.01;pm*=1.35){let prev=null,hit=null;
   for(let r=.68;r<.97;r+=.025){const s=sim(r,pm,N1);const ok=s.db>79&&Math.abs(s.c)<75&&s.sp<12;if(ok&&prev&&prev.c<0&&s.c>=0){hit=prev.r+(r-prev.r)*(-prev.c)/(s.c-prev.c);break;}prev=ok?{r,c:s.c}:null;}
   if(hit){let s=sim(hit,pm,N1+10);for(let k=0;k<2;k++){hit-=s.c/1200*.55;s=sim(hit,pm,N1+10);}if(Math.abs(s.c)<9&&s.sp<10&&s.db>79)good.push({pm,r:hit,...s});}}
  if(!good.length){console.log(id,m,JSON.stringify(fg),'NONE');table.push(null);continue;}
  const quick=good.filter(g=>g.on<=Math.max(170,14000/f0)&&g.db<dbcap&&true);const q=quick.length?quick:good;let a=q[0],b=q[q.length-1];
  console.log(id,m,'n'+fg.n+' v'+fg.v.join(''),'soft',a.pm.toFixed(0),a.r.toFixed(3),a.db.toFixed(0)+'dB',a.on+'ms','loud',b.pm.toFixed(0),b.r.toFixed(3),b.db.toFixed(0)+'dB',b.on+'ms',good.length);
  table.push([+a.r.toFixed(4),+b.r.toFixed(4),Math.round(a.pm),Math.round(b.pm),Math.round(a.db),Math.round(b.db),a.on,b.on]);}
 const bf=__dirname+'/../bores.json',all=JSON.parse(fs.readFileSync(bf));all[id].table=table;fs.writeFileSync(bf,JSON.stringify(all));}
