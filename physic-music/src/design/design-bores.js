// Usage: node design-bores.js <instrument,...>   shapes the taper and valve loops, writes ../bores.json
// joint design: open horn and valve combinations share one taper
const I=require('./bores-start');for(const k in I)I[k].loop=[...Array(12)].map((_,s)=>I[k].Leff*(2**(s/12)-1));const fs=require('fs');const C=require('../load')(I);const env={t:20,rh:.5,P:101325,warm:.8};
const nm=require('./nelder-mead');
const T=.962;
for(const id of process.argv[2].split(',')){const ins=C.INSTRUMENTS[id],f0=440*2**((ins.fund-69)/12),lr0=ins.bell.lr.slice(),n=lr0.length;
 const F=ins.valves===4?C.FING4:C.FING3,use={};for(let m=ins.lo;m<=ins.hi;m++){const g=C.fingering(ins,m);if(g)(use[g.s]=use[g.s]||[]).push(g.n);}
 const ref={mp:{...ins.mp},lead:ins.lead,cylA:ins.cylA};
 const set=x=>{ins.bell.m=null;for(let i=1;i<n-1;i++)ins.bell.lr[i]=lr0[i]+x[i-1];ins.slide=x[n-2];ins.leadK=Math.exp(x[n-1]);ins.lead=ref.lead*Math.exp(x[n]);ins.cylA=ref.cylA;ins.mp.cupL=ref.mp.cupL*Math.exp(x[n+1]);ins.mp.bbL=ref.mp.bbL*Math.exp(x[n+2]);ins.mp.back=ref.mp.back;};
 const fsim=ins.size==='low'?24000:ins.size==='mid'?32000:48000;
 const errs=(s,part,L)=>{const fb=f0*2**(-s/12),G=C.buildGrid(ins,F[s],env,{fs:fsim,nb:4}),p=C.peaks(G,fb*(Math.max(...part)+.8),fb/(s?14:22));return part.map(m=>{const q=p.reduce((a,b)=>Math.abs(b[0]/fb-m)<Math.abs(a[0]/fb-m)?b:a,p[0]||[1,0]);return 1200*Math.log2(q[0]/(m*fb*T));});};
 const S=[0,1,3,5,6].filter(s=>s===0||use[s]);
 const fitLoop=(s,it)=>{let e;for(let k=0;k<it;k++){e=errs(s,use[s]);const a=e.reduce((x,y)=>x+y,0)/e.length;{const L0=ins.Leff*(2**(s/12)-1);ins.loop[s]=Math.max(.75*L0,Math.min(1.3*L0,ins.loop[s]+a/1200*Math.LN2*(ins.Leff+ins.loop[s])));}if(k===it-1)e=e.map(v=>v-a);}return e;};
 let show='';
 const cost=x=>{set(x);let c=0;for(const s of S)ins.loop[s]=ins.Leff*(2**(s/12)-1);for(let i=1;i<n;i++)if(ins.bell.lr[i]>ins.bell.lr[i-1]-.02)c+=1e5*(ins.bell.lr[i]-ins.bell.lr[i-1]+.02);
  for(let i=1;i<n-1;i++)c+=x[i-1]**2*250;for(let i=n-1;i<n+3;i++)c+=Math.max(0,Math.abs(x[i])-(i>n?.12:.6))*2e4+x[i]**2*20;
  if(ins.cylA+ins.slide<.05)c+=1e5*(.05-ins.cylA-ins.slide);
  const p0=[2,3,4,5,6,8,9,10],e=errs(0,p0);e.forEach((v,i)=>c+=v*v*(p0[i]<=6?1:p0[i]===8?.7:.2));show=e.map(v=>v.toFixed(0)).join(' ');
  for(const s of S)if(s&&use[s].length>1){const e=fitLoop(s,1);for(const v of e)c+=v*v*.35;}return c;};
 let b=[new Array(n+3).fill(0),0];const st=k=>[...Array(n-2).fill(.1/k),.06/k,.25/k,.25/k,.12/k,.2/k];
 for(let k=1;k<=6;k++)b=nm(cost,b[0],st(k>3?k/2:k).map(v=>k%2?v:-v),260);
 cost(b[0]);console.log(id,b[1].toFixed(0),'open',show,'D',ins.bell.lr.map(v=>(2000*Math.exp(v)).toFixed(1)).join(' '),'x',b[0].slice(n-2).map(v=>v.toFixed(2)).join(' '));
 let rep='';for(const s in use)if(+s){fitLoop(+s,6);const e=errs(+s,use[s]);rep+=' '+s+':'+use[s]+'='+e.map(v=>v.toFixed(0));}
 for(let s=1;s<12;s++)if(!use[s])ins.loop[s]=ins.loop[s-1]*1.12+.05;
 console.log(id,'loops',rep,ins.loop.map(v=>v.toFixed(3)).join(' '));
 const r=v=>+v.toFixed(5);ins.bell.lr=ins.bell.lr.map(r);for(const k of['slide','leadK','lead','cylA'])ins[k]=r(ins[k]);for(const k in ins.mp)ins.mp[k]=r(ins.mp[k]);ins.loop=ins.loop.map(r);delete ins.bell.m;
 const bf=__dirname+'/../bores.json',all=JSON.parse(fs.readFileSync(bf));all[id]={...all[id],...ins};fs.writeFileSync(bf,JSON.stringify(all));}
