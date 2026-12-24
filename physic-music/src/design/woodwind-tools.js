// Resonance finder and tone-hole placement
const I=require('./woodwinds-start');for(const k in I){I[k].holes=[];}
const C=require('../load')(I);for(const k in I)C.INSTRUMENTS[k].hd=I[k].hd;const env={t:20,rh:.5,P:101325,warm:.8};
function playable(ins,open,fmin,fmax,df){ // resonances the source can lock to
 const G=C.buildGrid(ins,open,env,{fs:96000,nb:4});let M=0,L=0,Rr=0;if(ins.jet){const j=ins.jet,Sw=j.H*j.W0,rw=Math.sqrt(Sw/Math.PI),r=G.g0.rho;M=r*(j.t+.6*rw)/Sw+.7*r*rw/Sw;}
 const val=f=>{const z=C.impedance(G,f);if(!ins.jet)return Math.hypot(z[0],z[1]);const x=z[1]+2*Math.PI*f*M;return 1/Math.hypot(z[0]+1e4,x);};
 const out=[];let a=1e99,b=1e99;for(let f=fmin;f<fmax;f+=df){const m=val(f);if(b>a&&b>m){let lo=f-2*df,hi=f;for(let k=0;k<25;k++){const p=lo+(hi-lo)*.382,q=lo+(hi-lo)*.618;if(val(p)>val(q))hi=q;else lo=p;}out.push([(lo+hi)/2,b]);}a=b;b=m;}return out;}
const near=(ins,open,f)=>{const p=playable(ins,open,f*.72,f*1.4,f/40);if(!p.length)return NaN;return p.reduce((a,b)=>Math.abs(Math.log(b[0]/f))<Math.abs(Math.log(a[0]/f))?b:a)[0];};
const ct=(a,b)=>1200*Math.log2(a/b);
// place(ins, off): off[k] = wanted resonance in cents relative to the equal-tempered note with k holes open
function place(ins,off){const o=k=>off?off[k]||0:0;
 if(!ins.p0)ins.p0=ins.prof.map(p=>p.slice());
 ins.holes=[];let sc=ins.sc||1;for(let i=0;i<8;i++){ins.prof=ins.p0.map(([x,d])=>[x*sc,d]);const f=C.mtof(ins.fund)*2**(o(0)/1200);sc*=near(ins,[],f)/f;}ins.sc=sc;ins.prof=ins.p0.map(([x,d])=>[x*sc,d]);
 const L=ins.prof[ins.prof.length-1][0];let x=L;
 for(let k=0;k<(ins.K||0);k++){const f=C.mtof(ins.fund+k+1)*2**(o(k+1)/1200);const d=ins.hd(k),t=typeof ins.ht==='function'?ins.ht(k):ins.ht;const h={x:0,d,t};ins.holes.push(h);const open=ins.holes.map((_,i)=>i);
  let lo=L*.05,hi=x-.002;for(let i=0;i<18;i++){h.x=(lo+hi)/2;const r=near(ins,open,f);if(!(r<=f))lo=h.x;else hi=h.x;}h.x=+((lo+hi)/2).toFixed(5);x=h.x;}
 const nv=ins.holes.length;(ins.vents||[]).forEach(v=>ins.holes.push({x:v[0]*1e-3,d:v[1]*1e-3,t:v[2]*1e-3,vent:1}));return nv;}
module.exports={playable,place,near,ct,C,env};
