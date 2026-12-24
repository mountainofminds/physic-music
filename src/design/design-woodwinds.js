// Usage: node design-woodwinds.js <instrument>
// Shapes one woodwind: places the holes, listens to the simulated instrument, moves the holes, then calibrates the player.
const fs=require('fs');const {place,near,ct,C,env}=require('./woodwind-tools');const mod=new WebAssembly.Module(fs.readFileSync(__dirname+'/../engine.wasm'));const E=new C.Engine(mod,48000);
const id=process.argv[2],ins=C.INSTRUMENTS[id],reed=!!ins.reed;const refine=+(process.argv[3]||3);
const PR={floete:[90,3600],blockfloete:[90,2600],klarinette:[2300,6200],oboe:[2800,10500],fagott:[1500,6500]}[id],TR={floete:[.45,2.2],blockfloete:[.6,1.5],klarinette:[.4,2.5],oboe:[.6,1.6],fagott:[.6,1.6]}[id];
let V;const mk=()=>{V=new C.Voice(E,0,id,env,'live');};
function sim(open,m,pm,x,n){V.reset(env);V.load(open);V.aim(C.mtof(m));const L=[],fr=[];for(let k=0;k<n;k++){const o=V.process(480,k===0?pm*.9:pm,x);let q=0;for(let i=0;i<480;i++)q+=o[i]**2;L.push(10*Math.log10(q/480+1e-12)+94);if(k>=n-16)fr.push(V.freq);}
 const s=fr.slice().sort((a,b)=>a-b),db=L.slice(-10).reduce((a,b)=>a+b)/10;return {c:ct(s[8]||1,C.mtof(m)),sp:ct(s[13]||1,s[2]||1),db,on:L.findIndex(v=>v>db-6)*10,bad:!!V.restarts};}
const N=m=>Math.round(Math.max(34,24+2400/C.mtof(m)));
const S=n=>[...Array(n).keys()];
const wJet=m=>ins.jet?0:0;
const T0=Date.now();
const off=Array(ins.K+1).fill(0);place(ins,off);mk();
const setW=()=>{};
for(let it=0;it<refine;it++){let rep='';
 for(let k=0;k<=ins.K;k++){const cs=[];for(const [n,w]of [[1,1],[ins.over,.8]]){const m=ins.fund+k+Math.round(12*Math.log2(n));if(m>ins.hi)continue;if(n>1&&k<2)continue;setW(m);let b=null;
   for(const u of [.35,.6,.8]){const pm=PR[0]*Math.pow(PR[1]/PR[0],u);const vent=n>1&&ins.vents?[ins.K+(ins.jet?(k<6?0:k<10?1:2):0)]:[];const s=sim([...S(k),...vent],m,pm,1,N(m));if(Math.abs(s.c)<240&&s.sp<20&&s.db>55&&(!b||Math.abs(s.c-(b.c))<0||u===.6))b=s;}
   if(b)cs.push([b.c,w]);}
  if(cs.length){const a=cs.reduce((x,y)=>x+y[0]*y[1],0)/cs.reduce((x,y)=>x+y[1],0);off[k]-=a*.85;off[k]=Math.max(-150,Math.min(400,off[k]));rep+=k+':'+cs.map(x=>x[0].toFixed(0)).join('/')+' ';}else rep+=k+':- ';}
 for(let k=1;k<ins.K;k++)if(off[k]===0)off[k]=(off[k-1]+off[k+1])/2;
 place(ins,off);mk();console.log(id,'pass',it,rep);}
// player
const nv=(ins.vents||[]).length;ins.fing=[];const table=[];let minHi=null;
for(let m=ins.lo;m<=ins.hi;m++){setW(m);const cand=[];
 for(const n of ins.over===2?[1,2,3,4]:[1,3,5]){const s=Math.round(m-ins.fund-12*Math.log2(n));if(s<0||s>ins.K||(n===2&&s<1)||n>=3&&ins.over===2&&s<3)continue;cand.push({n,s,vent:[]});if(n>1){for(let v=0;v<nv;v++){cand.push({n,s,vent:[ins.K+v]});if(reed&&ins.over===2)for(const j of [1,2,3])if(s-j>0)cand.push({n,s:s-j,vent:[ins.K+v]});}for(let k=s+2;k<ins.K;k+=1)if(k>s+2&&(n>2))cand.push({n,s,vent:[k]});}}
 let best=null;const pg=[];for(let i=0;i<9;i++)pg.push(PR[0]*Math.pow(PR[1]/PR[0],i/8));
 for(const cd of cand){if(best&&best.good.length>=(ins.over===2&&reed?3:5)&&best.cd.n<cd.n)break;const open=[...S(cd.s),...cd.vent.filter(v=>v>=cd.s)],good=[];
  for(const pm of pg){const a=sim(open,m,pm,1,N(m));if(a.bad||!(Math.abs(a.c)<170)||a.sp>25||a.db<52)continue;
   let x=1,s=a,x1=a.c>0?.85:1.18,sens=null;if(id==='blockfloete'||reed||1){let s1=sim(open,m,pm,x1,N(m));for(let i=0;i<5;i++){if(!(Math.abs(s1.c)<200))break;const g=(s1.c-s.c)/Math.log2(x1/x);if(!(Math.abs(g)>.5))break;sens=g;let nx=x1*Math.pow(2,-s1.c/g);nx=Math.max(TR[0],Math.min(TR[1],nx));s=s1;x=x1;if(Math.abs(s.c)<2)break;if(nx===x1)break;x1=nx;s1=sim(open,m,pm,x1,N(m));if(Math.abs(s1.c)<Math.abs(s.c)&&i===4){s=s1;x=x1;}}}
   if(Math.abs(s.c)<8&&s.sp<12&&s.db>54&&s.on<=(m<50?230:190))good.push({pm,x,sens,...s});}
  if(!good.length)continue;const sc=good.length+(good.at(-1).db-good[0].db)/12-cd.vent.length*.4-cd.n*.3;if(!best||sc>best.sc)best={cd,good,sc};}
 if(!best){console.log(id,m,'NONE');ins.fing.push(null);table.push(null);continue;}
 const a=best.good[0],b=best.good.at(-1),mid=best.good[best.good.length>>1];
 ins.fing.push({n:best.cd.n,s:best.cd.s,vent:best.cd.vent});table.push([+a.x.toFixed(4),+b.x.toFixed(4),Math.round(a.pm),Math.round(b.pm),Math.round(a.db),Math.round(b.db),Math.round((mid.sens||60)),Math.round(mid.on)]);
 console.log(id,m,'n'+best.cd.n,'s'+best.cd.s,'v'+best.cd.vent,JSON.stringify(table.at(-1)),best.good.length);}
ins.table=table;const o={...ins};delete o.hd;delete o.p0;delete o.sc;delete o.ht;delete o.vents;o.vents=nv;o.holes=ins.holes.map(h=>({x:+h.x.toFixed(5),d:h.d,t:h.t,...(h.vent?{vent:1}:{})}));o.prof=ins.prof.map(p=>p.map(v=>+v.toFixed(5)));
let n=table.findIndex((t,i)=>!t&&i>2);if(n<0)n=table.length;o.table=table.slice(0,n);o.fing=ins.fing.slice(0,n);o.hi=o.lo+n-1;o.lat=.03;const D=table.slice(0,n).filter(Boolean);o.range=[Math.min(...D.map(t=>t[4]))+3,Math.max(...D.map(t=>t[5]))-3];for(const q of['K','meas','over'])delete o[q];
const bf=__dirname+'/../bores.json',all=JSON.parse(fs.readFileSync(bf));all[id]={...o,vib:(all[id]||{}).vib};fs.writeFileSync(bf,JSON.stringify(all)); // then run ../trim.js and ../scale.js
console.log(id,'done',((Date.now()-T0)/1000).toFixed(0)+'s');
