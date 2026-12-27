// Shared by page, audio worklet, render worker and the calibration scripts.
// Everything is inside one factory so its source can be handed to a worklet as text.
function coreFactory(){
"use strict";
const R=8.314462, KB=4;
const BR={4:{a:[13.62528532,26.29661032,75.2160032,476.9600176],b:[124.35722,1521.93889,12451.5391,152385.625]},
          2:{a:[30.91476595,191.56138315,0,0],b:[555.37671832,21324.17535299,1,1]}};
const HB=[0.3143334,-0.0946032,0.0460591,-0.0237425,0.0116248,-0.0050375,0.0017603,-0.0003944];

// ---------- gas physics ----------
function pSat(tC){return 610.94*Math.exp(17.625*tC/(tC+243.04));}
// mixture of dry air, water vapour and CO2. t in C, rh 0..1, P in Pa, co2 mole fraction
function gas(t,rh,P,co2){
  const T=t+273.15, xw=Math.min(.2,rh*pSat(t)*1.004/P), xc=co2, xa=1-xw-xc;
  const M=xa*.0289655+xw*.0180153+xc*.04401;
  const cpR=xa*(3.5+1.2e-4*(t-20)*.2)+xw*4.04+xc*(4.46+.0055*(t-20)*.9);
  const g=cpR/(cpR-1), c=Math.sqrt(g*R*T/M), rho=P*M/(R*T);
  const mu=1.716e-5*Math.pow(T/273.15,1.5)*(273.15+110.4)/(T+110.4)*(1-.35*xw);
  return {T,gamma:g,c,rho,mu,nu:mu/rho,Pr:.71,P};
}
// ISO 9613-1 absorption in dB/m
function airAbs(f,t,rh,P){
  const T=t+273.15,T0=293.15,pr=P/101325,h=rh*100*(pSat(t)/101325)/pr;
  const frO=pr*(24+4.04e4*h*(.02+h)/(.391+h));
  const frN=pr*Math.pow(T/T0,-.5)*(9+280*h*Math.exp(-4.170*(Math.pow(T/T0,-1/3)-1)));
  return 8.686*f*f*(1.84e-11/pr*Math.sqrt(T/T0)+Math.pow(T/T0,-2.5)*(.01275*Math.exp(-2239.1/T)/(frO+f*f/frO)+.1068*Math.exp(-3352/T)/(frN+f*f/frN)));
}
// E: Young's modulus, a: thermal expansion, wall thickness t0, rough: boundary-layer factor
const MATERIALS={
  yellow:{name:"Yellow brass (Ms70)",E:1.10e11,alpha:19.9e-6,rough:1.00},
  gold:{name:"Gold brass (Ms85)",E:1.17e11,alpha:18.7e-6,rough:1.00},
  nickel:{name:"Nickel silver",E:1.25e11,alpha:16.5e-6,rough:.99},
  silver:{name:"Sterling silver",E:.76e11,alpha:19.0e-6,rough:.99},
  abs:{name:"ABS plastic",E:.023e11,alpha:80e-6,rough:1.03},
  grenadilla:{name:"Grenadilla",E:.20e11,alpha:5e-6,rough:1.06,wood:1},
  maple:{name:"Maple",E:.13e11,alpha:5e-6,rough:1.15,wood:1},
  boxwood:{name:"Boxwood",E:.12e11,alpha:5e-6,rough:1.10,wood:1},
  pear:{name:"Pear wood",E:.10e11,alpha:5e-6,rough:1.14,wood:1},
  eucalyptus:{name:"Eucalyptus",E:.16e11,alpha:6e-6,rough:1.35,wood:1},
  bamboo:{name:"Bamboo",E:.15e11,alpha:4e-6,rough:1.25,wood:1}
};

/*BORES*/

const FING3=[[],[2],[1],[1,2],[2,3],[1,3],[1,2,3]];
const FING4=[[],[2],[1],[1,2],[2,3],[4],[2,4],[1,4],[1,2,4],[2,3,4],[1,3,4],[1,2,3,4]];
const VS=[0,2,1,3,5];
// Families. A new class (strings, percussion, piano) adds an entry here plus its own voice and player.
const FAMILIES={brass:{name:"Brass",mats:["yellow","gold","nickel","silver","abs"]},wood:{name:"Woodwind",mats:["grenadilla","maple","boxwood","pear","bamboo","silver","abs"]},didge:{name:"Didgeridoo",mats:["eucalyptus","bamboo","maple","abs"]}};
const famOf=ins=>ins.family||"brass";
const defMat=ins=>ins.mat||"yellow";
// nearest playable pitch: octaves first, then for the didgeridoo the drone or the overblown toot
function snapNote(ins,m){if(ins.notes){let b=ins.notes[0];for(const n of ins.notes)if(Math.abs(n-m)<Math.abs(b-m))b=n;return b;}while(m<ins.lo)m+=12;while(m>ins.hi)m-=12;return m;}
function fingering(ins,midi){ // lowest valve use, no 7th partial
  if(ins.notes)return {n:ins.notes.indexOf(midi)+1,s:0,v:[]};
  if(ins.fing){const f=ins.fing[midi-ins.lo];if(!f)return null;const v=[];for(let k=0;k<f.s;k++)v.push(k);for(const k of f.vent||[])if(!v.includes(k))v.push(k);return {n:f.n,s:f.s,v};}
  const F=ins.valves===4?FING4:FING3; let best=null;
  for(const n of [2,3,4,5,6,8,9,10,12]){
    const open=ins.fund+12*Math.log2(n), s=Math.round(open)-midi;
    if(s<0||s>=F.length)continue;
    const cost=s+(n===5?.5:0)+(n>8?1.5:0)+(n===9?1:0);
    if(!best||cost<best.cost)best={n,s,cost,v:F[s]};
  }
  return best;
}

// ---------- geometry ----------
function mpRadius(m,x){ // mouthpiece: cup, throat, backbore
  if(x<m.cupL){const t=x/m.cupL;return .5*(m.throat+(m.cup-m.throat)*Math.pow(1-Math.pow(t,m.cupK),.75));}
  x-=m.cupL; if(x<m.thL)return .5*m.throat; x-=m.thL;
  return .5*(m.throat+(m.back-m.throat)*Math.pow(x/m.bbL,.8));
}
function mpLen(m){return m.cupL+m.thL+m.bbL;}
function interpBell(b,y){ // y = distance from the rim; log radius, monotone cubic
  const Y=b.y,V=b.lr,n=Y.length; if(y<=0)return Math.exp(V[0]); if(y>=Y[n-1])return Math.exp(V[n-1]);
  let k=0;while(y>Y[k+1])k++;
  if(!b.m){const d=[];for(let i=0;i<n-1;i++)d.push((V[i+1]-V[i])/(Y[i+1]-Y[i]));
    b.m=V.map((_,i)=>i===0?d[0]:i===n-1?0:(d[i-1]*d[i]<=0?0:3*(Y[i+1]-Y[i-1])/((2*Y[i+1]-Y[i]-Y[i-1])/d[i-1]+(Y[i+1]+Y[i]-2*Y[i-1])/d[i])));
    if(!isFinite(b.m[0]))b.m[0]=0;}
  const h=Y[k+1]-Y[k],t=(y-Y[k])/h,t2=t*t,t3=t2*t;
  return Math.exp(V[k]*(2*t3-3*t2+1)+h*b.m[k]*(t3-2*t2+t)+V[k+1]*(3*t2-2*t3)+h*b.m[k+1]*(t3-t2));
}
// one-piece bores: [distance from the player, diameter] points; the maker scales the body to the tuning note
const bodyScale=(ins,o)=>440/(o.a4||440);
function profRadius(ins,x){const P=ins.prof;let k=0;while(k<P.length-2&&x>P[k+1][0])k++;const t=Math.max(0,Math.min(1,(x-P[k][0])/(P[k+1][0]-P[k][0])));return .5*(P[k][1]+(P[k+1][1]-P[k][1])*t);}
function lengths(ins,o){ // pre-valve, loop and post-valve lengths, slides included
  if(ins.prof){const sc=bodyScale(ins,o),L=ins.prof[ins.prof.length-1][0]*sc;return {Lm:ins.nl||.02,A:L*.5,B:L*.5,Le:L,sc};}
  const Lm=mpLen(ins.mp), Le=ins.Leff, ref=o.a4||440;
  const slide=ins.slide+Le*(440/ref-1)+(o.slide||0)*1e-3;
  return {Lm,A:Lm+ins.lead+ins.cylA+slide,B:ins.bellL,Le:Le*440/ref};
}
function loopLen(ins,v,o){ // tubing added by the pressed valves
  if(ins.prof)return 0;
  let s=0,L=0; const sc=440/(o.a4||440); for(const k of v){s+=VS[k];L+=ins.loop[VS[k]];}
  // combinations come out short; third-valve trigger and slides make up the rest
  return (L+(ins.loop[s]-L)*(o.trigger===undefined?1:o.trigger))*sc;
}
function radiusAt(ins,Ls,Lv,x){
  if(ins.prof)return profRadius(ins,x/Ls.sc);
  const m=ins.mp,b=ins.bore/2;
  if(x<Ls.Lm)return mpRadius(m,x);
  if(x<Ls.Lm+ins.lead)return m.back/2+(b-m.back/2)*Math.pow((x-Ls.Lm)/ins.lead,ins.leadK||1);
  if(x<Ls.A+Lv)return b;
  return interpBell(ins.bell,Ls.A+Lv+Ls.B-x);
}
// o: {t,rh,P,warm,mat,wall,a4,slide,trigger}; sim: {fs,nb,lambda}
function buildGrid(ins,v,o,sim){
  const mat=MATERIALS[o.mat||defMat(ins)],dt=1/sim.fs,lam=sim.lambda||.8;
  const Ls=lengths(ins,o),Lv=loopLen(ins,v,o),w=o.warm===undefined?.8:o.warm;
  const fill=.2+.8*w, tb=o.t+(34-o.t)*(.45+.45*w), Lx=.35+1.1*w;
  const exp=1+mat.alpha*(o.t+.35*w*(34-o.t)-20);
  const LA=Ls.A*exp,LV=Lv*exp,LB=Ls.B*exp,Lt=LA+LV+LB;
  const gasAt=x=>{const t=o.t+(tb-o.t)*Math.exp(-x/Lx);return gas(t,o.rh+(1-o.rh)*fill,o.P,.0004+.036*fill);};
  const g0=gasAt(0),cmax=g0.c*1.0001,dx0=cmax*dt/lam;
  const nA=Math.max(8,Math.floor(LA/dx0)),nV=LV>1e-6?Math.max(1,Math.floor(LV/dx0)):0,nB=Math.floor(LB/dx0),N=nA+nV+nB;
  const xs=new Float64Array(N+1);
  for(let i=0;i<=N;i++)xs[i]=i<=nA?LA*i/nA:i<=nA+nV?LA+LV*(i-nA)/nV:LA+LV+LB*(i-nA-nV)/nB;
  const br=BR[sim.nb||4],K=br.a.length;
  let sa=0;const bk=br.b.map(b=>1-Math.exp(-b*dt));for(const a of br.a)sa+=a;
  const F=()=>new Float32Array(N+4),c=[];for(let k=0;k<10;k++)c.push(F());
  const [BM,GV,DV,AU,IS,CC,GT,DT,AP,HV]=c;
  const Mj=new Float64Array(N+1),Ci=new Float64Array(N),rv=new Float64Array(N+1),rt=new Float64Array(N);
  const Sf=new Float64Array(N+1); const wallX=o.wall||1,nq=8;
  // integrate S and 1/S over sub-steps: keeps true volume and inertance even when cells are coarse
  const vol=new Float64Array(N),inv=new Float64Array(2*N),rinv=new Float64Array(2*N),rs=new Float64Array(N);
  for(let i=0;i<N;i++){const h=xs[i+1]-xs[i];
    for(let q=0;q<nq;q++){const x=xs[i]+h*(q+.5)/nq,r=radiusAt(ins,Ls,Lv,Math.min(Lt/exp-1e-7,x/exp)),S=Math.PI*r*r,H=2*i+(q<nq/2?0:1);
      vol[i]+=S*h/nq;inv[H]+=h/nq/S;rinv[H]+=h/nq/(S*r);rs[i]+=S/r*h/nq;}}
  const throatX=ins.mp?ins.mp.cupL+ins.mp.thL/2:0; let jt=1;
  for(let j=0;j<=N;j++){
    const x=xs[j],g=gasAt(x),I=(j>0?inv[2*j-1]:0)+(j<N?inv[2*j]:0),I3=(j>0?rinv[2*j-1]:0)+(j<N?rinv[2*j]:0);
    Mj[j]=g.rho*I; BM[j]=dt/Mj[j]; const eps=I3/I; // <1/r>
    const G=2*Math.sqrt(g.nu)*eps*mat.rough*dt; rv[j]=2*Math.sqrt(g.nu)*eps*mat.rough;
    GV[j]=G;DV[j]=1/(1+G*sa+3*g.nu*eps*eps*dt);
    const r=radiusAt(ins,Ls,Lv,Math.min(Lt/exp-1e-7,x/exp)),S=Math.PI*r*r;Sf[j]=S;IS[j]=1/S;
    const Lh=(j>0?(xs[j]-xs[j-1])/2:0)+(j<N?(xs[j+1]-xs[j])/2:0);
    const on=x>Ls.Lm*.98&&j<N-2?1:0; AU[j]=on*dt/(2*2*Lh)/I*Lh;
    if(Math.abs(x-throatX)<Math.abs(xs[jt]-throatX)&&j>0)jt=j;
  }
  // closed holes and the reed cavity add volume
  const HB=[];
  if(ins.holes)ins.holes.forEach((h,k)=>{const x=h.x*Ls.sc*exp,S=Math.PI*h.d*h.d/4;let i=0;while(i<N-2&&.5*(xs[i+1]+xs[i+2])<x)i++;
    const c0=.5*(xs[i]+xs[i+1]),c1=.5*(xs[i+1]+xs[i+2]),w1=Math.max(0,Math.min(1,(x-c0)/(c1-c0)));
    for(const [q,w]of[[i,1-w1],[i+1,w1]])if(w>.02){vol[q]+=.6*w*S*h.t;HB.push({k,i:q,w,S,d:h.d,t:h.t,x});}});
  if(ins.vol0)vol[0]+=ins.vol0;
  const thick=ins.wall||.5e-3;
  for(let i=0;i<N;i++){const h=xs[i+1]-xs[i],x=.5*(xs[i]+xs[i+1]),g=gasAt(x),K0=g.rho*g.c*g.c;
    const D=2*radiusAt(ins,Ls,Lv,Math.min(Lt/exp-1e-7,x/exp)),comp=1+wallX*K0*D/(mat.E*thick);
    Ci[i]=vol[i]/K0*comp; CC[i]=dt/Ci[i]; rt[i]=2*Math.sqrt(g.nu/g.Pr)*(g.gamma-1)*rs[i]/vol[i];
    const G=rt[i]*dt;GT[i]=G;DT[i]=1/(1+G*sa);
    const on=x>Ls.Lm&&i<N-3?1:0; AP[i]=on*dt/(2*(vol[i]/h)*2*h); HV[i]=on*(sim.hv===undefined?(sim.nb===4?.012:.006):sim.hv);
  }
  const ge=gasAt(Lt),a=Math.sqrt(Sf[N]/Math.PI),Zc=ge.rho*ge.c/Sf[N];
  const Rr=1.505*Zc,Lr=.6133*ge.rho*a/Sf[N],q=Rr*dt/Lr;
  const Sth=ins.mp?Math.PI*ins.mp.throat*ins.mp.throat/4:Sf[1],Rq=(ins.mp?1:ins.lossK||0)*dt/Mj[jt]*.5*g0.rho*.9/(Sth*Sth);
  for(const b of HB){const g=gasAt(b.x),r=b.d/2,Z=g.rho*g.c/b.S;b.M=g.rho*(b.t+.4*r)/b.S/b.w;b.Rr=1.505*Z/b.w*(ins.padR||1);b.Lr=.75*g.rho*r/b.S/b.w;b.Rv=Z*.012/b.w;b.dt=dt;b.rho=g.rho;b.Z=Z/b.w;}
  return {N,nA,nV,nB,c,bk,ak:br.a,jt,jv:nA,Rq,Rx:Rr/(1+q),RL:q,dt,xs,exp,Ls,Lv,Lt,
    Mj,Ci,rv,rt,Rr,Lr,g0,ge,a,br,K,gain:ge.rho/(4*Math.PI)/dt,Sf,HB,open:v};
}
// pitch change in cents of the open horn against the calibration climate (warm, 20 C, sea level)
const REF={t:20,rh:.5,P:101325,warm:.8};
function drift(ins,o){const T=e=>{const G=buildGrid(ins,[],e,{fs:24000,nb:2});let s=0;for(let i=0;i<G.N;i++)s+=Math.sqrt(G.Ci[i]*G.Mj[i]);return s;};
  return 1200*Math.log2(T({...o,...REF,mat:defMat(ins),wall:1})/T(o));}
// Input impedance (and pressure along the bore) of the very same discrete ladder
function impedance(G,f,prof){
  const w=2*Math.PI*f; let sr=0,si=0; for(let k=0;k<G.K;k++){const a=G.br.a[k],b=G.br.b[k],d=b*b+w*w; if(a){sr+=a*w*w/d;si+=a*w*b/d;}}
  // radiation: R || jwL
  let d=G.Rr*G.Rr+w*w*G.Lr*G.Lr, zr=G.Rr*w*w*G.Lr*G.Lr/d, zi=G.Rr*G.Rr*w*G.Lr/d;
  const N=G.N,ZR=prof?new Float64Array(N+1):null,ZI=prof?new Float64Array(N+1):null;
  zr+=G.Mj[N]*G.rv[N]*sr;zi+=G.Mj[N]*(w+G.rv[N]*si); if(prof){ZR[N]=zr;ZI[N]=zi;}
  let pr=0,pi=0; const hr={},hx={};
  if(G.HB)for(const b of G.HB)if(G.open.includes(b.k)){const q=b.Rr*b.Rr+w*w*b.Lr*b.Lr,a=b.Rv+b.Rr*w*w*b.Lr*b.Lr/q,x=w*b.M+b.Rr*b.Rr*w*b.Lr/q,m=a*a+x*x;hr[b.i]=(hr[b.i]||0)+a/m;hx[b.i]=(hx[b.i]||0)-x/m;}
  for(let i=N-1;i>=0;i--){
    d=zr*zr+zi*zi; let yr=zr/d+G.Ci[i]*G.rt[i]*sr+(hr[i]||0),yi=-zi/d+G.Ci[i]*(w+G.rt[i]*si)+(hx[i]||0); d=yr*yr+yi*yi; pr=yr/d;pi=-yi/d;
    if(i===0)break;
    zr=pr+G.Mj[i]*G.rv[i]*sr;zi=pi+G.Mj[i]*(w+G.rv[i]*si); if(prof){ZR[i]=zr;ZI[i]=zi;}
  }
  if(!prof)return [pr,pi];
  // march p outward: p[i+1] = U*(Z_face - series), U = p[i]/Z_face
  const P=[[1,0]];let ar=1,ai=0;
  for(let i=1;i<N;i++){d=ZR[i]*ZR[i]+ZI[i]*ZI[i];const ur=(ar*ZR[i]+ai*ZI[i])/d,ui=(ai*ZR[i]-ar*ZI[i])/d;
    const mr=G.Mj[i]*G.rv[i]*sr,mi=G.Mj[i]*(w+G.rv[i]*si);ar-=ur*mr-ui*mi;ai-=ur*mi+ui*mr;P.push([ar,ai]);}
  return P;
}
function peaks(G,fmax,df){
  df=df||1;const out=[];let a=0,b=0;
  for(let f=20;f<fmax;f+=df){const z=impedance(G,f),m=Math.hypot(z[0],z[1]);
    if(b>a&&b>m){const p=.5*(a-m)/(a-2*b+m);out.push([f-df+p*df,b]);}a=b;b=m;}
  return out;
}

// ---------- engine wrapper ----------
class Engine{
  constructor(mod,sr){this.x=new WebAssembly.Instance(mod,{env:{}}).exports;this.sr=sr;
    new Float32Array(this.x.memory.buffer,this.x.hbPtr(8),8).set(HB);this.out=new Float32Array(this.x.memory.buffer,this.x.outPtr(),2048); /* 0..1023 left ear, 1024..2047 right ear */
    this.scope=new Float32Array(this.x.memory.buffer,this.x.scopePtr(),2048);this.pool=[...Array(24)].map((_,i)=>13+i);this.lent={};}
  key(idx,n){this.kl=this.kl||[0,1,2,3];this.kg=this.kg||{};if(this.kg[idx])this.kl.push(...this.kg[idx]);return this.kg[idx]=this.kl.splice(0,n);}
  chest(idx,n){this.cl=this.cl||[0,1,2,3];this.cg=this.cg||{};if(this.cg[idx])this.cl.push(...this.cg[idx]);return this.cg[idx]=this.cl.splice(0,n);}
  // organ pipes are shared by all organs; a player that leaves gives them back
  pipes(idx,free){this.pfree=this.pfree||[...Array(150)].map((_,i)=>149-i);this.pown=this.pown||{};if(free){const o=this.pown[idx];if(o){for(const L of o.on.values())L.forEach(i=>{this.x.opClear(i);this.pfree.push(i);});o.on.clear();delete this.pown[idx];}}}
  sing(idx,n){this.sl=this.sl||[...Array(39)].map((_,i)=>i);this.sg=this.sg||{};if(this.sg[idx])this.sl.push(...this.sg[idx]);return this.sg[idx]=this.sl.splice(0,Math.max(0,n));}
  // spare string instruments for the desks of a section
  take(idx,n){if(this.lent[idx])this.pool.push(...this.lent[idx]);return this.lent[idx]=this.pool.splice(0,n);}
}
// quality presets: oversampling per instrument size class
const QUALITY={live:{nb:2,os:s=>s==="low"?0:s==="wood"?2:1},high:{nb:4,os:s=>s==="low"?1:s==="wood"?4:2},ultra:{nb:4,os:s=>s==="high"||s==="wood"?4:2}};

class Voice{
  constructor(eng,idx,insId,env,q){this.e=eng;this.i=idx;this.ins=INSTRUMENTS[insId];this.id=insId;this.q=q||"live";this.reset(env);}
  reset(env){const x=this.e.x,i=this.i;x.reset(i);this.cur="";this.nV=0;this.cache={};this.pm=0;this.fl=0;this.setEnv(env,true);}
  setEnv(env,first){this.env=env;this.cache={};this.drift=drift(this.ins,env);
    const Q=QUALITY[this.q],os=Q.os(this.ins.size);this.sim={fs:this.e.sr*(os||.5),nb:Q.nb};
    this.os=os; const v=this.cur?this.cur.split(",").map(Number):[]; this.load(v,first);}
  grid(v){const k=this.ins.holes?"":v.join(",");return this.cache[k]||(this.cache[k]=buildGrid(this.ins,v,this.env,this.sim));}
  // woodwind: fingers move pads, the grid itself stays
  fingers(v,now){const x=this.e.x,G=this.G;G.open=v;this.cur=v.join(",");G.HB.forEach((b,j)=>x.setHoleOpen(this.i,j,v.includes(b.k)?1:0,now?1:0));}
  source(){const x=this.e.x,i=this.i,G=this.G,I=this.ins,g=G.g0,dt=G.dt;
    if(I.holes||I.prof){x.setHoles(i,G.HB.length);G.HB.forEach((b,j)=>{const q=b.Rr*dt/b.Lr;x.setHole(i,j,b.i,dt/b.M,b.Rr/(1+q)+b.Rv,q,dt/b.M*.5*b.rho*1.2/(b.S*b.S*b.w*b.w),b.Z);});}
    x.setHiss(i,0);if(I.reed){const r=I.reed,om=2*Math.PI*r.f;x.setReed(i,om,r.Q,r.h0,om*om*r.h0/r.pM,r.W,r.turb===undefined?.02:r.turb);}
    if(I.jet){const j=I.jet,Sw=j.H*j.W0,rw=Math.sqrt(Sw/Math.PI),M=g.rho*(j.t+.6*rw)/Sw,L=.7*g.rho*rw/Sw,Rr=1.505*g.rho*g.c/Sw,q=Rr*dt/L,del=4/Math.PI*Math.sqrt(2*j.h*j.W0);
      this.win={M:M,L,Rr};x.setJet(i,j.W,j.h,j.H,Sw,dt/M,Rr/(1+q),q,g.rho*del/Sw/dt,j.y0*j.h,Math.exp(j.al*j.W/j.h),j.noise,j.st||.25,j.bk||.4);x.setHiss(i,(j.air||0)*4e-7);}
    if(I.reed||I.jet)x.setDir(i,1-Math.exp(-2*Math.PI*(I.bright||(I.jet?4500:9000))/this.e.sr)); // holes and end point different ways: the top fades off axis
    if(I.holes){ // several openings, two ears: each opening arrives after its own path
      const K=I.pose||(I.jet?[.62,-.3,.85]:[.5,.16,1]),D=(x,k)=>Math.max(0,Math.min(1020,Math.round((k<0?-x*k:(G.Lt-x)*k)/343/dt)));
      x.setRad(i,D(G.Lt,K[0]),D(G.Lt,K[1]),D(0,K[0]),D(0,K[1]),K[2]);G.HB.forEach((b,j)=>x.setRadHole(i,j,D(b.x,K[0]),D(b.x,K[1])));}
    if(this.aimF)this.aim(this.aimF);
    if(I.tract)this.tract(this.tw===undefined?.3:this.tw,0,0);
  }
  aim(f){this.aimF=f;const j=this.ins.jet; // flautists bring the lips closer and narrow the slit for high notes
    if(j&&j.reach){const W=Math.max(j.reach[1],j.W*Math.pow(262/f,j.reach[0]));this.e.x.setJetLen(this.i,W,j.h*Math.pow(W/j.W,j.hx===undefined?1:j.hx));}
    this.e.x.setMeas(this.i,1-Math.exp(-2*Math.PI*1.2*f*this.G.dt));} // pitch detector listens around the wanted note
  // mouth cavity of the didgeridoo player. w: 0 tongue low ("oh"), 1 tongue high ("ee")
  tract(w,vAmp,vF){this.tw=w;const x=this.e.x,i=this.i,dt=this.G.dt,g=gas(35,1,this.env.P,.04),L=.17,n=Math.min(54,Math.floor(L/(g.c*dt/.8))),dx=L/n,C=new Float32Array(x.memory.buffer,x.tractPtr(i,0),n),M=new Float32Array(x.memory.buffer,x.tractPtr(i,1),n);
    const A=z=>{const d=L-z,lo=(z<.02?1.2:z<.09?3.2:5)*1e-4,hi=(z<.02?1.2:d<.012?2.2:1)*1e-4;const c=Math.exp(-Math.pow((d-.045)/.022,2));const open=z<.02?1.2e-4:4.2e-4;return Math.exp((1-w)*Math.log(lo)+w*(Math.log(open)+c*Math.log(.28e-4/open)));};
    for(let k=0;k<n;k++){C[k]=dt*g.rho*g.c*g.c/(A((k+.5)*dx)*dx);M[k]=dt*Math.sqrt(A((k+.5)*dx)*A(Math.max(0,k-.5)*dx))/(g.rho*dx);}
    const Ag=.3e-4;x.setTract(i,n,Math.exp(-dt*2*Math.PI*55),dt*Ag/(g.rho*.012),3.5e5);x.setVoice(i,vAmp,vF);}
  load(v,first){if(this.ins.holes&&this.G&&!first&&this.G===this.cache[""]){this.fingers(v);return;}
    const G=this.grid(v),x=this.e.x,i=this.i,buf=x.memory.buffer;
    if(this.G&&(G.nV!==this.nV)&&G.nA===this.nA&&G.nB===this.nB)x.changeLoop(i,this.nV,G.nV);
    else if(this.G&&(G.nA!==this.nA||G.nB!==this.nB||G.nV!==this.nV)){const p=this.pm,f=this.fl;x.reset(i);this.pm=0;}
    this.nA=G.nA;this.nB=G.nB;this.nV=G.nV;this.G=G;this.cur=v.join(",");
    for(let k=0;k<10;k++)new Float32Array(buf,x.coefPtr(i,k),G.N+4).set(G.c[k]);
    new Float32Array(buf,x.branchPtr(i,0),4).set(G.ak);new Float32Array(buf,x.branchPtr(i,1),4).set(G.bk);
    x.setBore(i,G.N,G.jt,G.jv,G.Rq,G.Rx,G.RL);
    const g=G.g0;x.setAir(i,G.dt,g.rho,g.nu,g.gamma*g.P,g.P,G.gain,this.os,this.sim.nb);
    this.source();if(this.ins.holes)this.fingers(v,true);
    const L=this.ins.lip,sn=Math.sin(this.ins.angle*Math.PI/180);
    const fc=Math.max(700,1.9*G.ge.c/(2*Math.PI*G.a*Math.max(.05,sn))*1.55); // piston directivity, two poles
    if(L)x.setLip(i,L.im,L.Q,L.W,L.h,L.turb===undefined?.035:L.turb,1-Math.exp(-2*Math.PI*Math.min(fc,this.e.sr*.45)/this.e.sr));
  }
  process(n,pm,fl){this.e.x.process(this.i,n,pm,fl);this.pm=pm;this.fl=fl;
    if(!isFinite(this.e.out[n-1])||Math.abs(this.e.out[n-1])>1e5){this.restarts=(this.restarts||0)+1;const v=this.cur;this.e.x.reset(this.i);this.G=null;this.load(v.split(",").filter(c=>c).map(Number));this.e.out.fill(0);}
    return this.e.out;}
  get quiet(){return !this.hiss&&this.pm<.5&&this.e.x.getStat(this.i,3)<3e-4;}
  // pressure along the bore, resampled to m points of equal length
  field(m){const G=this.G,p=new Float32Array(this.e.x.memory.buffer,this.e.x.fieldPtr(this.i,0),G.N),o=new Float32Array(m);
    for(let k=0,i=0;k<m;k++){const x=(k+.5)/m*G.Lt;while(i<G.N-1&&G.xs[i+1]<x)i++;o[k]=p[i];}return o;}
  get freq(){return this.e.x.getF(this.i);}
}

// ---------- the player: turns notes into breath, lips and valves ----------
function mtof(m,a4){return (a4||440)*Math.pow(2,(m-69)/12);}
function lipFor(ins,midi,dyn){ // muscle memory: calibrated breath and lip setting for a wanted loudness
  const T=ins.table,m=Math.max(ins.lo,Math.min(ins.hi,midi)),r=ins.notes?T[ins.notes.indexOf(midi)]:T[m-ins.lo],R=ins.range; // r: [ratioSoft,ratioLoud,pmSoft,pmLoud,dBsoft,dBloud]
  let u=r[5]>r[4]+.5?(R[0]+(R[1]-R[0])*dyn-r[4])/(r[5]-r[4]):1; u=Math.max(0,Math.min(1,u));if(ins.reed||ins.jet)u=Math.max(0,Math.min(1,dyn)); // reeds and flutes: every note has its own soft and loud
  return {ratio:r[0]+(r[1]-r[0])*u,pm:r[2]*Math.pow(r[3]/r[2],u),u,sens:r[6],pm0:r[2],on:r[7]};
}
// Gestures of the musician. Every note may carry: v, v1, v2 loudness at its start, middle and end; at softness of the attack 0..1; re seconds of release;
// gl seconds of glide into a slurred note; vb, vr, vo depth, rate and onset of the vibrato; c cents of intonation; sc cents by which it is approached from below.
const loud=(a,u)=>{if(a.v1===undefined&&a.v2===undefined)return a.v;const e=a.v2===undefined?a.v:a.v2,m=a.v1===undefined?(a.v+e)/2:a.v1,w=Math.max(0,Math.min(1,u));return Math.max(0,Math.min(1,a.v*(1-w)*(1-w)+2*w*(1-w)*(2*m-.5*(a.v+e))+e*w*w));};
const GEST=["v1","v2","at","re","gl","vb","vr","vo","c","sc"],gest=(o,a)=>{for(const k of GEST)if(a[k]!==undefined)o[k]=a[k];return o;};
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
class Player{
  // notes: [{t,d,m,v}] seconds, sorted, monophonic. ear 0..1
  constructor(voice,notes,opt){this.v=voice;this.opt=opt;this.setNotes(notes);}
  setNotes(notes){const ins=this.v.ins;this.n=[];
    for(let k=0;k<notes.length;k++){const a=notes[k];const m=snapNote(ins,a.m),f=fingering(ins,m),nx=notes[k+1];
      const e=nx?Math.min(a.t+a.d,nx.t):a.t+a.d; this.n.push(gest({t:a.t,e,m,v:a.v,f,w:a.w===undefined?.3:a.w,g:a.g||0,w2:a.w2,bend:a.p||0,x:a.x,p0:a.v2,at:ins.tract?0:.35,re:ins.tract?.04:.07,gl:ins.tract?.011:.03,vb:1,vo:.22,c:0,sc:0},ins.tract?{c:a.c||0,v1:a.v1,v2:a.v2}:a));}
    for(let k=1;k<this.n.length;k++){const a=this.n[k-1],b=this.n[k];b.slur=!!(notes[k].s)&&!a.x&&!b.x&&b.t-a.e<.03&&(a.m!==b.m||!!ins.tract);if(b.slur)a.e=b.t;}
    const lat=ins.lat||.04;this.n.forEach((a,k)=>{const b=this.n[k+1];a.off=b&&b.slur?a.e:Math.max(a.t+.02,Math.min(a.e+.55*a.re,b?Math.max(a.e-.02,b.t-lat-.012):1e9));}); // the breath runs out a little after the written end
    this.k=0;this.state=0;this.corr=0;this.occ=0;this.sw=-1;this.pend=null;}
  seek(t){this.idle=0;this.note=this.spoke=null;this.k=0;while(this.k<this.n.length&&this.n[this.k].e<t)this.k++;}
  halt(){this.k=this.n.length;}
  strobe(ph){const f=this.v.freq;return f>0?((ph-this.v.e.x.getStat(this.v.i,5)*f)%1+1)%1/f:-1;}
  snap(){const V=this.v,x=V.e.x;return {kind:"bore",f:V.field(110),h:x.getStat(V.i,0),hz:V.freq,pm:V.pm,v:V.cur,q:x.getStat(V.i,2),r:V.restarts|0};}
  // advance one control block starting at time t with n samples
  block(t,n){
    const V=this.v,ins=V.ins,o=this.opt,dt=n/V.e.sr,x=V.e.x;
    { const a=this.n[this.k],A=a&&a.x==="air"&&t>=a.t&&t<a.e?(ins.breath||700)*Math.pow(12,(a.v+((a.p0===undefined?a.v:a.p0)-a.v)*(t-a.t)/(a.e-a.t))-1)*Math.min(1,(t-a.t)/.02+.15)*Math.min(1,(a.e-t)/.03):0;
      if(A||this.blow){this.blow=(this.blow||0)+(A-(this.blow||0))*.5;if(this.blow<1e-9)this.blow=0;x.setBlow(V.i,this.blow);V.hiss=this.blow>0;} } // breath without a tone
    const soft=!!(ins.reed||ins.jet),lat=ins.tract&&this.n[this.k]?Math.max(.03,Math.min(.1,.9e-3*ins.table[ins.notes.indexOf(this.n[this.k].m)][7])):ins.lat||{high:.035,mid:.045,low:.045}[ins.size];
    while(this.k<this.n.length&&t>=this.n[this.k].off-(this.n[this.k+1]&&this.n[this.k+1].slur?lat*.6:0))this.k++;
    let a=this.n[this.k],on=0,pm=0,fl=V.fl;
    if(this.idle){if(!a||a.t-t>.12)return null;this.idle=0;}
    else if((!a||a.t-t>.2)&&this.sw<0&&V.quiet){this.idle=1;return null;}
    this.j1=(this.j1||0)*.97+(Math.random()-.5)*.03;this.j2=(this.j2||0)*.985+(Math.random()-.5)*.03;
    if(a){
      const Ta=.004+.085*a.at*a.at,lead=a.slur?.6*lat:lat+.3*Ta, ts=a.t-lead;
      const nd=a.m,dy=this.dyn=loud(a,(t-a.t)/(a.e-a.t)),L=lipFor(ins,nd,Math.max(0,Math.min(1,dy))),ct=a.c/1200;
      if(t>=ts-.03){ // prepare embouchure and valves
        if(this.note!==a){ this.note=a;this.corr*=soft?.15:.5; this.want=a.f.v.join(",");
          this.fl0=V.fl||0; this.tl=t; this.slurT=a.slur?.012+.9*a.gl:.012;this.sT=a.slur?.018+.5*a.gl:.022;if(soft)x.setTouch(V.i,a.slur?Math.max(70,Math.min(400,7.5/(.012+a.gl))):300,.004+.004*a.at,900*Math.pow(.16,a.at));if(soft)V.aim(mtof(nd,o.a4));
          if(this.want!==V.cur){if(ins.holes)V.fingers(a.f.v);else this.sw=0;} }
      }
      const target=mtof(nd,o.a4)*Math.pow(2,ct),base=soft?L.ratio:target*L.ratio*Math.pow(2,V.drift/1200); // the embouchure follows the slot of the horn
      if(this.note===a){const u=Math.min(1,(t-this.tl)/this.slurT);
        fl=this.fl0>(soft?.05:1)?this.fl0*Math.pow(base/this.fl0,u*u*(3-2*u)):base;}
      if(t>=ts&&!a.x){on=1;if(this.spoke!==a){this.spoke=a;if(!a.slur){x.tongue(V.i);if(ins.jet&&a.at<.7)this.puff=2;}}const s=t-ts,len=a.e-a.t;
        const attack=ins.tract?1+(a.slur?.45:.8)*Math.exp(-s/.07):ins.jet?(a.slur?1:Math.pow(Math.min(1,L.pm0/L.pm),Math.exp(-s/(.012+.05*a.at)))):a.slur?1-(ins.reed?0:.12)*Math.exp(-s/.02):ins.reed?.62+.38*ease(s/Ta+.25):(1+(.42-.36*a.at)*Math.exp(-s/.035))*(.72+.28*ease(s/Ta+.35));
        const arch=len>.5&&a.v1===undefined?1+.10*Math.sin(Math.PI*Math.min(1,s/len))-.05:1,nx=this.n[this.k+1],F0=a.off-Math.min(a.re,.45*(a.off-ts));
        const fade=nx&&nx.slur?1:1-ease((t-F0)/(a.off-F0)),low=nx&&nx.t-a.off<.08?.5+.35*nx.at:.38; // tongue only touches the tone when the next note follows at once, otherwise the breath dies away
        pm=L.pm*attack*arch*(1+.12*this.j1*(o.human===undefined?1:o.human))*(low+(1-low)*fade);
        if(len>.38&&s>a.vo&&a.vb>0){this.vp=(this.vp||0)+2*Math.PI*(a.vr||ins.vibF||5)*(1+.5*this.j1)*dt;const d=a.vb*ease((s-a.vo)/.45)*Math.min(1,.35+(a.e-t)/.25);if(ins.vib)pm*=1+ins.vib*d*Math.sin(this.vp);else if(!soft&&!ins.tract)this.lv=5/1200*d*Math.sin(this.vp);}else this.lv=0; // breath vibrato for flutes and double reeds, a little lip vibrato for brass
        // the ear: measure what sounds and nudge the lips
        const f=V.freq;if(f>0&&s>.05&&o.ear>0&&!a.bend){const e=Math.log2(target/f);
          if(Math.abs(e)<.07){this.corr+=o.ear*e*dt/.09;this.corr=Math.max(-.045,Math.min(.045,this.corr));}}
      }
      if(this.note===a){const e=this.corr+(soft?ct:this.lv||0)-(a.sc&&t>=ts?a.sc/1200*Math.exp(-(t-ts)/.05):0)+(soft?.004:.012)*this.j2*(o.human===undefined?1:o.human);
        fl*=Math.pow(2,soft?Math.max(-.45,Math.min(.45,e*1200/(Math.abs(L.sens)<15?15:L.sens))):e);}
      if(ins.tract){const k=1-Math.exp(-dt/(a.m>ins.lo?.015:.035)),u=Math.max(0,Math.min(1,(t-a.t)/(a.e-a.t))),aw=a.w2===undefined?a.w:a.w+(a.w2-a.w)*u; // the tongue may glide during a note
        if(a.bend&&this.note===a)fl*=Math.pow(2,a.bend*u*u/1200); /* slack lips let the pitch sag */
        this.tw=(this.tw===undefined?.3:this.tw)+(aw-(this.tw===undefined?.3:this.tw))*k;this.tg=(this.tg||0)+((on?a.g:0)-(this.tg||0))*k;
        if(Math.abs(this.tw-V.tw)>.004||this.tg>.004||this.tv)V.tract(this.tw,this.tv=this.tg>.004?this.tg:0,target*1.4983);}
    }
    // valve travel, slower in a singing slur: the ports close, the loop is switched, the ports open
    if(this.sw>=0){this.sw+=dt;const u=this.sw/(this.sT||.024);
      if(u>=.5&&this.want!==V.cur)V.load(this.want.split(",").filter(c=>c).map(Number));
      if(u>=1){this.sw=-1;x.setOcc(V.i,0);}else{const c=Math.sin(Math.PI*u);x.setOcc(V.i,(a&&a.slur?.35:1.5)*c*c);}}
    const tau=on?(ins.jet&&a.f.n<2?.009:.0035)+.010*a.at:.014,k=this.puff?.9:1-Math.exp(-dt/tau);if(this.puff)this.puff--;
    return V.process(n,V.pm+(pm-V.pm)*k,fl||100);
  }
}
/*RIGS*/
return {along2,FXD,DJD,FxUnit,Deck,newFx,steps,cutHz,hzCut,VOWS,HITS,hitOf,shellD,SHELL,personOf,bodyOf,readWords,CON,VOWEL,VF1,Choir,pianoPitch,tractShape,tractResponse,artOf,PERSON,CHOIR,pianoBoard,pianoNote,along,PNO,organ:{STOPS,fluePipe,reedPipe,ORG,PIPES,pipe,mulOf},RUB,BODY,RAD_F,GEST,NV:13,climateCents,percModes,PERC,BOW,makePlayer,drumNote,buildPerc,membrane,plate,KIT,besselJ,jzero,barShape,PercRig,PercPlayer,emc,stringSpec,stringCoef,stringDrift,bodyModes,bodyResponse,StringRig,BowPlayer,PluckPlayer,drift,FAMILIES,famOf,defMat,snapNote,VS,FING3,FING4,gas,airAbs,MATERIALS,INSTRUMENTS,fingering,buildGrid,impedance,peaks,interpBell,radiusAt,lengths,loopLen,mpLen,Engine,Voice,Player,mtof,lipFor,QUALITY};
}
if(typeof module!=="undefined")module.exports=coreFactory;
