// ---------- strings and percussion: materials, design, players (inserted into coreFactory) ----------
// wood moisture content in % (Simpson's fit)
function emc(t,h){h=Math.max(.02,Math.min(.98,h));const W=349+1.29*t+.0135*t*t,K=.805+.000736*t-.00000273*t*t,a=6.27-.00938*t-.000303*t*t,b=1.91+.0407*t-.000293*t*t,x=K*h;return 1800/W*(x/(1-x)+(a*x+2*a*b*x*x)/(1+a*x+a*b*x*x));}
Object.assign(MATERIALS,{
  // strings: T tension, EI stiffness, loss (friction inside), lb (bending loss), aE = expansion/strain gives the thermal detuning, wet: mass taken up from moist air
  steelstr:{name:"Steel strings",T:1.12,EI:1.35,loss:2.5e-4,lb:.004,E:2.0e11,alpha:11.5e-6,wet:0},
  synth:{name:"Synthetic strings",T:1,EI:1,loss:5e-4,lb:.018,E:.6e11,alpha:12e-6,wet:.002},
  gut:{name:"Gut strings",T:.86,EI:1.7,loss:5.5e-4,lb:.030,E:.06e11,alpha:20e-6,wet:.030},
  nylon:{name:"Nylon strings",T:1,EI:1,loss:3.2e-4,lb:.022,E:.05e11,alpha:30e-6,wet:.018},
  // heads
  mylar:{name:"Plastic heads",E:4.2e9,sg:1,eta:.010,wetT:0,alphaT:-.0012,head:1},
  calf:{name:"Calfskin heads",E:2.6e9,sg:1.25,eta:.020,wetT:-.011,alphaT:0,head:1},
  // bars, bells
  barsteel:{name:"Steel bars",E:2.05e11,rho:7850,eta:1.6e-4,tE:-2.6e-4},
  baralu:{name:"Aluminium bars",E:.70e11,rho:2700,eta:2.2e-4,tE:-4.8e-4},
  rosewood:{name:"Rosewood bars",E:.20e11,rho:950,eta:5.5e-3,tE:-1.5e-4,wood:1},
  padouk:{name:"Padouk bars",E:.13e11,rho:760,eta:8e-3,tE:-1.5e-4,wood:1},
  bellsteel:{name:"Forged steel",E:2.05e11,rho:7850,eta:9e-4,tE:-2.6e-4},
  bellbronze:{name:"Cast bronze",E:1.0e11,rho:8700,eta:3e-4,tE:-3.6e-4,bell:1},
  ironcast:{name:"Cast steel, as after the war",E:2.0e11,rho:7800,eta:7e-4,tE:-2.6e-4,bell:1}
});
Object.assign(FAMILIES,{bow:{name:"Bowed strings",mats:["synth","steelstr","gut"]},pluck:{name:"Plucked and hammered strings",mats:["nylon","steelstr","gut"]},perc:{name:"Percussion",mats:["mylar","calf"]}});

// strings listed from the lowest: [open note, tension N, bending stiffness N m2, core/outer diameter m]
const BODY={
  violin:{seeds:[4094136,1742193,1536299,3706105,760237,2003520,2977557,3840728,2732068,1449190],sig:[[278,22,.30,.0125],[405,40,.42,0],[465,38,.115,.0125],[548,36,.105,.0150]],s0:640,sp:74,fmax:9000,M:.062,Q:25,hill:[2450,900,2.6],A:.0095,roll:4000,rad:[1.7,7,16,16,9,5,3.2,-2,-3.8,-6.2,-9.8,-13.5,-15]},
  viola:{seeds:[1536299,2336118,1742193,1267053,4094136,760237,3840728,2850853,4711818,3706105],sig:[[222,22,.40,.0145],[330,38,.55,0],[372,36,.155,.0150],[452,34,.14,.0180]],s0:530,sp:60,fmax:8000,M:.085,Q:23,hill:[1900,750,2.3],A:.0115,roll:3500,rad:[10.0,13.6,15.6,13.0,5.9,2.1,-1.7,-3.7,-5.6,-6.5,-6.9,-8.4,-9.2]},
  cello:{seeds:[3975351,1742193,2336118,2779582,4220840,657290,1536299,1829302,4711818,3476454],sig:[[97,18,1.4,.034],[142,30,1.6,0],[184,30,.50,.036],[216,30,.44,.040]],s0:262,sp:30,fmax:6500,M:.27,Q:20,hill:[1100,450,2.0],A:.026,roll:3000,rad:[15,14.5,4.8,0.1,-3.0,-7.0,-9.2,-9.8,-8,-8.4,-10,-10.5,-11.5]},
  bass:{seeds:[3975351,308854,3706105,3682348,1053240,4331706,3777376,5068173,3389345,1108673],sig:[[62,16,4.0,.080],[98,24,1.9,.082],[118,26,1.6,.060],[152,26,1.4,.070]],s0:178,sp:21,fmax:4800,M:.85,Q:18,hill:[700,350,1.8],A:.055,roll:2000,rad:[9.7,3.9,4.2,1.2,-5.8,-12,-11.4,-8,-6.4,-7.1,-8.5,-10.1,-11.5]},
  guitar:{sig:[[101,22,.22,.0155],[203,30,.19,.0210],[252,34,.40,.0040],[308,34,.30,.0030],[404,36,.16,.0052]],s0:470,sp:46,fmax:7500,M:.27,Q:34,hill:[900,700,1.4],A:.0125,roll:3800},
  harp:{sig:[[152,24,.80,.030],[210,28,.55,.026],[288,30,.45,.020]],s0:340,sp:42,fmax:9000,M:.75,Q:30,hill:[1200,900,1.3],A:.030,roll:4500},
  hackbrett:{sig:[[168,26,1.6,.046],[236,30,1.2,.043],[312,32,1.1,.034]],s0:365,sp:44,fmax:11000,M:1.5,Q:36,hill:[2200,1500,1.5],A:.055,roll:6500}
};
const STRINGS={
  violine:{name:"Violin",kind:"bow",family:"bow",mat:"synth",L:.328,open:[[55,44,9e-5,.80e-3],[62,45,8e-5,.74e-3],[69,54,7e-5,.67e-3],[76,76,4.5e-5,.27e-3]],body:"violin",hi:96,os:2,v:[.05,.62],beta:.105,Zt:2,bow:{F:.3,ta:4,bite:.6,mu:[.8,.32,.12]},vib:.18,finger:.011},
  bratsche:{name:"Viola",kind:"bow",family:"bow",mat:"synth",L:.375,open:[[48,50,1.6e-4,1.05e-3],[55,49,1.2e-4,.85e-3],[62,52,1.0e-4,.78e-3],[69,72,6e-5,.40e-3]],body:"viola",hi:91,os:2,v:[.05,.60],beta:.105,Zt:2.4,bow:{F:.3,ta:4,bite:.6,mu:[.8,.32,.12]},vib:.18,finger:.012},
  cello:{name:"Cello",kind:"bow",family:"bow",mat:"steelstr",L:.69,open:[[36,120,9e-4,1.7e-3],[43,122,6e-4,1.35e-3],[50,128,4e-4,1.05e-3],[57,158,3e-4,.80e-3]],body:"cello",hi:81,os:1,v:[.05,.52],beta:.105,Zt:4.5,bow:{F:.3,ta:4,bite:.6,mu:[.8,.25,.2]},vib:.20,finger:.014},
  kontrabass:{name:"Double bass",kind:"bow",family:"bow",mat:"steelstr",L:1.05,open:[[28,275,6e-3,2.7e-3],[33,280,4e-3,2.2e-3],[38,285,2.6e-3,1.8e-3],[43,290,1.7e-3,1.4e-3]],body:"bass",hi:67,os:1,v:[.05,.45],beta:.14,Zt:4.5,bow:{F:.2,ta:5,bite:.6,mu:[.8,.25,.2]},vib:.14,finger:.018},
  gitarre:{name:"Guitar",kind:"pluck",family:"pluck",mat:"nylon",L:.65,open:[[40,68,5.5e-5,1.10e-3],[45,71,5e-5,.90e-3],[50,70,4.5e-5,.74e-3],[55,62,3.0e-4,1.02e-3],[59,60,1.3e-4,.82e-3],[64,70,6e-5,.71e-3]],body:"guitar",hi:83,os:1,pick:{F:[.35,4.6],T:.0055,w:.007,pos:.17},frets:1},
  harfe:{name:"Harp",kind:"pluck",family:"pluck",mat:"gut",pool:14,lo:36,hi:100,scale:f=>.335*Math.pow(440/f,f>440?.86:.62),mu:f=>f<130?9.5e-3*Math.pow(98/f,.9):.98e-3*Math.pow(440/f,1.05),EIc:f=>f<130?6e-4:5.5e-4*Math.pow(440/f,2.0),d:f=>f<130?1.7e-3:1.0e-3*Math.pow(440/f,.52),body:"harp",os:1,pick:{F:[.9,14],T:.006,w:.010,pos:.30},ring:1},
  hackbrett:{name:"Hackbrett",kind:"hammer",family:"pluck",mats:["steelstr"],mat:"steelstr",pool:18,unison:2,lo:55,hi:91,scale:f=>.80*Math.pow(196/f,.84),mu:()=>1.12e-3,EIc:()=>3.2e-4,d:()=>.45e-3,body:"hackbrett",os:1,hammer:{M:.0085,K:2.2e8,p:4,v:[.45,4.2],pos:.11},ring:1}
};
for(const k in STRINGS){const s=STRINGS[k];s.rig=1;s.key="C";s.angle=0;s.poly=s.kind!=="bow";if(s.open)s.lo=s.open[0][0];}

// ---------- string design ----------
const airNu=g=>g.nu;
function stringSpec(ins,si,midi,o){ // si: string number for instruments with fixed strings
  const mt=MATERIALS[o.mat]||MATERIALS[ins.mat],a4=o.a4||440;
  if(ins.open){const [m,T0,EI,d]=ins.open[si],f=mtof(m,440),T=T0*mt.T,mu=T/Math.pow(2*ins.L*f,2);return {m,f:mtof(m,a4),L:ins.L,T,mu,EI:EI*mt.EI,d,mt};}
  const f=mtof(midi,440),L=ins.scale(f),mu=ins.mu(f)*(mt===MATERIALS.steelstr&&ins.mat!=="steelstr"?.8:1),T=mu*Math.pow(2*L*f,2);return {m:midi,f:mtof(midi,a4),L,T,mu,EI:ins.EIc(f)*(mt===MATERIALS[ins.mat]?1:mt.EI),d:ins.d(f),mt};
}
// cents by which the climate detunes a string that was tuned at 20 C and 50 % humidity
function stringDrift(sp,o){const area=Math.PI*sp.d*sp.d/4,strain=Math.min(.03,sp.T/(sp.mt.E*area*(sp.mt.E>1e11?.45:.8))),dT=-(sp.mt.alpha-4e-6)*(o.t-20)/strain;const wet=sp.mt.wet*(Math.pow(o.rh,2)-.25)/.75;
  return 1200*Math.log2(Math.sqrt(Math.max(.5,1+Math.max(-.4,Math.min(.4,dT)))/(1+wet)));}
function stringLoss(sp,g,w){const r=sp.d/2,f=w/(2*Math.PI),M=r/2*Math.sqrt(w/g.nu),rs=sp.mu/(Math.PI*r*r),air=2*Math.PI*g.rho*f/rs*(2*Math.SQRT2*M+1)/(2*M*M),b2=w*w*sp.mu/sp.T,bend=sp.EI*b2/(sp.T+sp.EI*b2);return air+.5*w*(sp.mt.loss+sp.mt.lb*bend);}
function stringCoef(sp,cents,g,dt){
  const f=sp.f*Math.pow(2,cents/1200),B=Math.PI*Math.PI*sp.EI/(sp.T*sp.L*sp.L),c=2*sp.L*f/Math.sqrt(1+B),T=sp.mu*c*c,ka=Math.sqrt(sp.EI/sp.mu);
  const w1=2*Math.PI*f,w2=2*Math.PI*Math.min(5000,Math.max(12*f,1500)),b1=w1/c,b2=w2/c,s1w=stringLoss(sp,g,w1),s2w=stringLoss(sp,g,w2);
  const s1=Math.max(1e-6,(s2w-s1w)/(b2*b2-b1*b1)),s0=Math.max(.02,s1w-s1*b1*b1),k=dt,p=c*c*k*k+4*s1*k;
  const N=Math.min(1590,Math.floor(sp.L/Math.sqrt(.5*(p+Math.sqrt(p*p+16*ka*ka*k*k))*1.002))),h=sp.L/N,la=c*k/h,mu2=Math.pow(ka*k/(h*h),2),q=2*s1*k/(h*h),D=1/(1+s0*k);
  return {N,h,c,T,f,B0:(2-2*la*la-6*mu2-2*q)*D,B1:(la*la+4*mu2+q)*D,B2:-mu2*D,C0:-(1-s0*k-2*q)*D,C1:-q*D,g:k*k/(sp.mu*h)*D,Th:T/h,Z:sp.mu*c,s0,s1,B,sp};
}
// ---------- wooden body: a few named modes, then a statistical crowd up to fmax ----------
function seeded(s){return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function bodyModes(ins,o,q,who){ // who: every player of a section owns a slightly different instrument
  const b=BODY[ins.body],R=seeded(b.seeds?b.seeds[(who||0)%b.seeds.length]:ins.body.length*7919+ins.body.charCodeAt(0)*131+(who||0)*104729),vary=who?()=>1+.05*(R()-.5):()=>1,mc=emc(o.t,o.rh)-9.2,fs=1-.0065*mc,qs=Math.max(.45,1-.035*mc),ms=1+.007*mc,L=[];let sg=-1; // neighbouring modes radiate in opposite phase, so no holes open between them
  for(const [f,Q,M,A]of b.sig){const g=A*radGain(b,f);if(A)sg=-sg;L.push({f:f*fs*vary(),Q:Q*qs,M:M*ms*vary(),A:g*sg,B:g*sg});} // low modes breathe as a whole: the same for both ears
  let f=b.s0,k=0;const max=q==="live"?60:93;while(f<b.fmax&&L.length<max){const thin=1+Math.pow(f/b.fmax,1.2)*(q==="live"?5:1.6),j=.55+.9*R(),hill=1+(b.hill[2]-1)*Math.exp(-Math.pow((f-b.hill[0])/b.hill[1],2));
    L.push({f:f*fs,Q:b.Q*qs*(.75+.5*R())/Math.pow(thin,.6),M:b.M*ms*(.7+.8*R())/hill/Math.sqrt(thin),...ears(b,f,R,sg=R()<.5+.5*Math.exp(-Math.pow(f/(3.2*b.s0),2))?-sg:sg)});f+=b.sp*thin*j;k++;}
  return L;
}
// high modes split the plates into patches: left and right ear hear them with different sign and strength
// how well the plates radiate at each frequency, in dB, calibrated against recordings of real instruments
const RAD_F=[90,140,210,310,450,650,950,1400,2000,2900,4200,6200,9000];
function radGain(b,f){const c=b.rad;if(!c)return 1;let i=0;while(i<RAD_F.length-2&&f>RAD_F[i+1])i++;const u=Math.max(0,Math.min(1,Math.log(f/RAD_F[i])/Math.log(RAD_F[i+1]/RAD_F[i])));return Math.pow(10,(c[i]+(c[i+1]-c[i])*u)/20);}
function ears(b,f,R,sg){const g=b.A*radGain(b,f)*Math.pow(b.s0/f,.42)/(1+Math.pow(f/b.roll,2)),c=Math.exp(-Math.max(0,f/b.s0-1)*.55),s=()=>(R()<.5?-1:1)*(.55+.9*R()),l=sg*(.55+.9*R()),r=c*l+Math.sqrt(1-c*c)*s();return {A:g*l,B:g*r};}
function modeRec(f,sig,dt){const w=2*Math.PI*f,wd=Math.sqrt(Math.max(1,w*w-sig*sig)),e=Math.exp(-sig*dt);return [2*e*Math.cos(wd*dt),e*e,dt*e*Math.sin(wd*dt)/wd];}
// bridge mobility and radiated pressure per newton, for the display
function bodyResponse(ins,o,f){let yr=0,yi=0,pr=0,pi=0;const w=2*Math.PI*f,rho=gas(o.t,o.rh,o.P,.0004).rho;for(const m of ins._body||(ins._body=bodyModes(ins,o,"high"))){const wm=2*Math.PI*m.f,a=wm*wm-w*w,b=w*wm/m.Q,d=(a*a+b*b)*m.M;yr+=w*b/d;yi+=w*a/d;const k=-w*w*m.A*rho/(4*Math.PI);pr+=k*a/d;pi-=k*b/d;}return [Math.hypot(yr,yi),Math.hypot(pr,pi)];}

// ---------- string instrument in the engine ----------
const RQ={live:{os:1,sym:0},high:{os:2,sym:1},ultra:{os:4,sym:1}};
const PICK=I=>I.lo>=55?.085:I.lo>=48?.075:I.lo>=36?.05:.035; // volts per newton of the pickup, set so that both ways are about equally loud
class StringRig{
  constructor(eng,idx,insId,env,q,who){this.e=eng;this.i=idx;this.ins=INSTRUMENTS[insId];this.id=insId;this.q=q||"live";this.who=who||0;this.x=eng.x;this.x.rReset(idx);this.pm=0;this.cur="";this.hz=0;this.slots=[];this.setEnv(env,true);}
  setEnv(env,first){this.env=env;const I=this.ins,Q=RQ[this.q],x=this.x,i=this.i;this.os=Math.min(4,(I.os||1)*Q.os);this.dt=1/(this.e.sr*this.os);this.g=gas(env.t,env.rh,env.P,.0004);
    x.rSetup(i,this.dt,this.os,...(I.bow?I.bow.mu:[.8,.3,.1]),.10,1-Math.exp(-2*Math.PI*14000/this.e.sr));
    x.rPick(i,env.pick?PICK(I):0);const L=bodyModes(I,env,this.q,this.who),buf=x.memory.buffer,A=k=>new Float32Array(buf,x.rBody(i,k),96),a=A(0),b=A(1),gg=A(2),f=A(3),r=A(4),rr=A(5);[a,b,gg,f,r,rr].forEach(v=>v.fill(0));
    L.forEach((m,j)=>{const s=Math.PI*m.f/m.Q,c=modeRec(m.f,s,this.dt);a[j]=c[0];b[j]=c[1];gg[j]=c[2]/m.M;f[j]=1;r[j]=-m.A*this.g.rho/(4*Math.PI)/(this.dt*this.dt);rr[j]=-m.B*this.g.rho/(4*Math.PI)/(this.dt*this.dt);});x.rBodyN(i,L.length);this.modes=L;
    if(I.open)I.open.forEach((_,s)=>this.setString(s,0));else this.slots.forEach((c,s)=>c&&this.setString(s,c.m,c.det));}
  centsOf(sp){return stringDrift(sp,this.env)*Math.pow(1-(this.env.ear===undefined?.6:this.env.ear),2);} // strings are tuned before the piece, a good ear leaves little of the climate
  setString(s,midi,det,clear){const sp=stringSpec(this.ins,s,midi,this.env),c=stringCoef(sp,this.centsOf(sp)+(det||0),this.g,this.dt);c.m=sp.m;c.det=det||0;c.key=midi;this.slots[s]=c;
    this.x.sSet(this.i,s,c.N,c.B0,c.B1,c.B2,c.C0,c.C1,c.g,c.Th,this.ins.Zt||1,clear?1:0);if(RQ[this.q].sym&&this.ins.open)this.x.sOn(this.i,s,2);return c;}
  run(n){const x=this.x;x.rProcess(this.i,n);const o=this.e.out;if(!isFinite(o[n-1])||Math.abs(o[n-1])>1e4){this.restarts=(this.restarts||0)+1;x.rReset(this.i);this.setEnv(this.env,true);o.fill(0);}this.alive=x.rGet(this.i,4);return o;}
  get freq(){return this.x.rGet(this.i,0);}
  get quiet(){return !(this.alive>0)||this.x.rGet(this.i,2)<2e-5;}
  shape(s,m){const c=this.slots[s],u=new Float32Array(this.x.memory.buffer,this.x.sField(this.i,s),c.N+1),o=new Float32Array(m);for(let k=0;k<m;k++){const p=k/(m-1)*c.N,i=Math.min(c.N-1,p|0);o[k]=u[i]+(u[i+1]-u[i])*(p-i);}return o;}
}
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
class RigPlayer{ // shared bookkeeping
  constructor(v,notes,opt){this.v=v;this.opt=opt;this.setNotes(notes);}
  seek(t){this.k=0;while(this.k<this.n.length&&this.n[this.k].t<t-.02)this.k++;this.live=[];this.note=null;}
  halt(){this.k=this.n.length;this.live=this.live.map(a=>({...a,e:0}));this.note=null;this.stop=1;}
  strobe(){return -1;}
}
// bowing habits: share of the maximum bow force (and its growth with loudness), extra bite at the start, periods until full speed
const BOW={Fd:.14,f0:.35,tmin:.008,lean:60,hear:.05,soft:.3};
// violin, viola, cello, double bass
class BowPlayer extends RigPlayer{
  setNotes(notes){const I=this.v.ins,O=I.open.map(s=>s[0]);this.n=[];let last=-1;
    notes.forEach((a,k)=>{let m=a.m;while(m<I.lo)m+=12;while(m>I.hi)m-=12;const nx=notes[k+1],p=this.n[this.n.length-1],slur=!!(a.s&&p&&a.t-p.e0<.03&&!a.z);let b=0,bc=1e9;
      O.forEach((op,s)=>{const d=m-op;if(d<0||(s<O.length-1&&d>13))return;const c=d+(slur&&s!==last?4:0)+(s!==last?1:0)+(d===0&&a.d>.5?2:0);if(c<bc){bc=c;b=s;}});last=b;
      let h=0;if(a.x==="harm"){let q=1e9;O.forEach((op,s)=>{for(let n=2;n<9;n++){const e=Math.abs(op+12*Math.log2(n)-a.m)*20+n;if(e<q&&e<20){q=e;b=s;h=n;}}});last=b;} // natural harmonic: touch the string at 1/n of its length
      this.n.push(gest({t:a.t,e0:a.t+a.d,e:nx?Math.min(a.t+a.d,nx.t):a.t+a.d,at:.35,re:.10,gl:.03,vb:1,vo:.14,c:0,sc:0,m:h?a.m:m,v:a.v,s:b,d:h?0:m-O[b],h,slur,z:a.z||a.x==="leg",x:h?"harm":a.x==="harm"?0:a.x,p:a.p||0,w:a.w===undefined?.5:a.w,w2:a.w2},a));if(slur)p.e=a.t;});this.even();
    this.k=0;this.dir=1;this.vb=0;this.N=0;this.f=I.open.map(()=>({x:0,g:0,to:0}));this.corr=0;this.live=[];}
  // a player knows the weak and the booming notes of the own instrument and evens them out with bow speed
  even(){const V=this.v,I=V.ins,L={},pr=f=>{let a=0,b=0,w=2*Math.PI*f;for(const m of V.modes){const wm=2*Math.PI*m.f,x=wm*wm-w*w,y=w*wm/m.Q,d=(x*x+y*y)*m.M;a+=w*w*m.A*x/d;b+=w*w*m.A*y/d;}return a*a+b*b;};
    const lv=m=>{if(L[m]!==undefined)return L[m];const f=mtof(m,440);let e=0;for(let k=1;k<=10;k++){const q=f*k,A=q*q/(q*q+250000);e+=pr(q)/k/k*A*A;}return L[m]=10*Math.log10(e+1e-30);};
    for(const a of this.n){let s=0,w=0;for(let d=-6;d<=6;d++){const g=7-Math.abs(d);s+=g*lv(a.m+d);w+=g;}a.ev=Math.pow(10,Math.max(-5,Math.min(5,.65*(s/w-lv(a.m))))/20);}}
  seek(t){super.seek(t);this.k=0;while(this.k<this.n.length&&(this.n[this.k].z?this.n[this.k].t<t-.02:this.n[this.k].e<t+.03))this.k++;this.fresh=1;this.idle=0;} // a bow can enter in the middle of a long note
  strobe(ph){const f=this.v.freq;return f>0?((ph-this.v.x.rGet(this.v.i,1)*f)%1+1)%1/f:-1;}
  block(t,n){
    const V=this.v,I=V.ins,o=this.opt,x=V.x,i=V.i,dt=n/V.e.sr,M=n*V.os,lead=.030;
    while(this.k<this.n.length&&t>=this.n[this.k].e-(this.n[this.k+1]&&this.n[this.k+1].slur?lead:0))this.k++;
    const a=this.n[this.k];let on=0,N=0,vb=this.vb;
    if(this.idle){if(!a||a.t-t>.1)return null;this.idle=0;}
    else if((!a||a.t-t>.15)&&V.quiet&&this.N<.001){this.idle=1;return null;}
    this.j=(this.j||0)*.985+(Math.random()-.5)*.03;
    if(a&&t>=a.t-lead-.012&&this.note!==a){ // left hand first
      const p=this.note;this.note=a;this.tn=t;this.x0=this.f[a.s].x;this.same=p&&p.s===a.s&&this.f[a.s].g>.3;{const h=a.d&&!a.z?-(.10+.22*Math.pow((a.m-I.lo)/(I.hi-I.lo),3))*(1.25-.5*a.v):0;this.corr=h+(this.same?(this.corr-(this.home||0))*.3:0);this.home=h;} /* practised finger places: under the bow a string sounds a little sharp */this.fired=0;
      const sh=this.same?Math.abs(a.d-(p?p.d:0)):0;this.glide=this.same?(sh>4?.030+(a.slur?1.2:.5)*a.gl:a.slur?.008+.35*a.gl:.010):.004; // a shift of the hand is heard as a small slide, a finger falls without one
      x.rMeas(i,a.s,1-Math.exp(-2*Math.PI*1.3*mtof(a.m,o.a4)*V.dt));
      if(!a.slur||this.fresh){this.dir=-this.dir;this.ts=this.fresh?Math.max(a.t-lead,t):a.t-lead;this.fresh=0;}}
    const c=a&&V.slots[a.s];
    if(a&&this.note===a){
      const s=t-(a.t-lead),X_=a.x,uu=Math.max(0,Math.min(1,(t-a.t)/(a.e-a.t))),target=(a.h?mtof(I.open[a.s][0],o.a4)*a.h:mtof(a.m,o.a4)*Math.pow(2,a.p*uu/1200))*Math.pow(2,a.c/1200),len=a.e-a.t,dy=this.dyn=loud(a,uu),hush=a.v2===undefined?1:Math.max(.12,Math.min(1,dy/.22));let semi=a.d+a.p*uu/100+a.c/100-(a.sc?a.sc/100*Math.exp(-Math.max(0,t-a.t)/.06):0);
      if(this.tech!==X_){this.tech=X_;x.rRough(i,X_==="air"?2.6:X_==="press"?.5:.10);}
      for(let q=0;q<V.slots.length;q++)x.sDamp(i,q,X_==="air"?Math.exp(-900*V.dt):1);
      const Ls=I.L*Math.pow(2,-semi/12);
      if(a.d>0&&I.vib&&len>.22&&s>a.vo&&!a.z&&!X_&&!a.p&&a.vb>0){this.vp=(this.vp||i)+2*Math.PI*(a.vr||5.4+.25*(i%4))*(1+.9*this.j)*dt;this.va=(this.va||0)+(a.vb*(.45+.7*dy)*Math.min(1,.3+(a.e-t)/.22)-(this.va||0))*Math.min(1,dt/.13);semi+=I.vib*this.va*(Math.sin(this.vp)-.35);}else this.va=(this.va||0)*(1-Math.min(1,dt/.05));
      const f=V.freq;if(f>0&&s>.07&&o.ear>0&&a.d>0&&!a.z&&(!X_||X_==="pont")){const e=Math.log2(target/f);if(Math.abs(e)<.06){this.corr+=o.ear*e*12*dt/.10;this.corr=Math.max(-.6,Math.min(.6,this.corr));}}
      const X=c.N*(1-Math.pow(2,-(semi+this.corr+.03*this.j*(o.human===undefined?1:o.human))/12)),u=smooth((t-this.tn)/this.glide),F=this.f[a.s];
      if(a.h){F.x=c.N/a.h;F.g=.22;}else F.x=a.d===0?this.x0:this.same&&this.x0>0?this.x0+(X-this.x0)*u:X;if(!a.h)F.g=a.d===0?0:this.same&&this.glide>.02?1-.35*Math.sin(Math.PI*Math.min(1,(t-this.tn)/this.glide)):Math.max(F.g,u);F.to=t+(a.h?.02:.30+1.2*a.re);
      if(a.z){ // pizzicato
        if(!this.fired&&t>=a.t-.005){this.fired=1;const r=.5+.3*(1-a.w),Lx=Ls*.24;if(X_==="leg")x.sHammer(i,a.s,c.N*(1-.12-.4*(1-a.w)),.5*Math.pow(9,a.v),.012,4e7,3);else{const FF=(.25+2.6*a.v*a.v)*Math.sqrt(c.T/50)*1.2;x.sPluck(i,a.s,c.N-Lx/c.h,FF,.0035,Math.max(0,Math.round(.0045/c.h)));}}
      }else if(s>=0){
        on=1;const wq=a.w2===undefined?a.w:a.w+(a.w2-a.w)*uu,be=I.beta*(1.45-.9*wq)*(X_==="pont"?.3:1)*Math.pow(I.L/Ls,.45)*(1.08-.16*dy),lb=be*Ls,vm=I.v[0]*Math.pow(I.v[1]/I.v[0],Math.max(0,Math.min(1,dy)))*(X_==="press"?.35:X_==="harm"?1.5:1)*hush*(X_?1:a.ev);
        const sb=t-this.ts,ta=Math.max(BOW.tmin,I.bow.ta/target)*(1.5-.7*a.v)*(1+2.2*a.at*a.at)+.030*a.at*a.at,nx=this.n[this.k+1],go=nx&&nx.t-a.e<.03&&!nx.z;
        let env=smooth(sb/ta*.8+.2);if(len>.6&&a.v1===undefined)env*=.94+.12*Math.sin(Math.PI*Math.min(1,s/len));if(!(nx&&nx.slur)){const r=Math.min(.4*len,go?.012+.05*nx.at:a.re);env*=go?.45+.55*smooth((a.e-lead-t)/r):.30+.70*smooth((a.e-t)/r);} // the arm slows down before it turns or leaves the string
        const vt=this.dir*vm*env*(1+.05*this.j);vb+=(vt-vb)*(1-Math.exp(-dt/(X_?.002:(BOW.lag||.0025)+.011*a.at))); // the bow passes through rest when it turns
        const Fmax=2*c.Z*vm/(be*.48);const oct=!X_&&f>0&&f/target>1.7&&s>BOW.hear;this.press=Math.min(BOW.cap||2.2,Math.max(1,(this.press||1)*(oct?1+BOW.lean*dt:1-3*dt))); // the string whistles an octave up: lean in
        N=this.press*Fmax*(len<.26&&!a.slur&&!X_?.80:1)*(I.bow.F+BOW.Fd*a.v+BOW.soft*(1-a.v)*(1-a.v))*(1+(a.slur?0:I.bow.bite*(1.25-1.1*a.at))*Math.exp(-sb/(ta*1.2)))*Math.min(1,BOW.f0+sb/(.012+.02*a.at));
        if(X_==="press")N*=5+9*a.w;else if(X_==="pont")N*=.28;else if(X_==="harm")N*=.55;else if(X_==="air")N*=1.1*hush;
        x.sBow(i,a.s,Math.max(1.02,lb/c.h),N,vb,2.6*c.c/lb,M);
      }
    }
    if(!on){const r=this.last?Math.max(.014,.45*this.last.re):.018;N=Math.max(0,this.N*(1-dt/r)-1e-4);vb*=1-Math.min(1,dt/(2.5*r)); // the bow lifts while still moving, the string rings on
      if(this.bs!==undefined&&this.N>0){const cc=V.slots[this.bs];x.sBow(i,this.bs,this.bx||4,N,this.vb,2.6*cc.c/((this.bx||4)*cc.h),M);}}
    else {this.last=a;if(this.bs!==undefined&&this.bs!==a.s)x.sBow(i,this.bs,this.bx||4,0,this.vb,1000,M);this.bs=a.s;this.bx=Math.max(1.02,I.beta*I.L*Math.pow(2,-a.d/12)/c.h);}
    this.f.forEach((F,s)=>{if(!(a&&this.note===a&&a.s===s)&&t>F.to&&F.g>0)F.g=Math.max(0,F.g-dt/(F.g<.35?.10:.05)); /* the finger leaves slowly and damps on its way */const cc=V.slots[s];const H=a&&this.note===a&&a.s===s&&a.h;x.sFinger(i,s,Math.max(1,F.x),F.g,.985,H?0:.8,Math.max(1,Math.round(I.finger/cc.h)),0,M);});
    this.N=N;this.vb=vb;V.pm=N*1000;V.cur=a?String(a.s):"";this.act=a&&this.note===a?a:null;
    return V.run(n);
  }
  snap(){const a=this.act,V=this.v,s=a?a.s:this.bs||0;return {kind:"bow",f:V.shape(s,110),hz:V.freq,N:this.N,vb:Math.abs(this.vb),s,d:a?a.d:0,x:this.f[s].x/V.slots[s].N,g:this.f[s].g,bx:1-(this.bx||4)/V.slots[s].N,z:a&&a.z?1:0,x:a&&a.x||"",r:V.restarts|0};}
}
// guitar, harp, Hackbrett: many strings may sound at once
class PluckPlayer extends RigPlayer{
  seek(t){super.seek(t);this.rel=[];}
  setNotes(notes){const I=this.v.ins;this.n=notes.map(a=>{let m=a.m;while(m<I.lo)m+=12;while(m>I.hi)m-=12;return gest({t:a.t,e:a.t+a.d,m,v:a.v,w:a.w===undefined?.5:a.w,at:.35,c:0,re:I.open?.09:I.ring?.35:.2},a);}).sort((a,b)=>a.t-b.t||a.m-b.m);
    if(I.open){ // left hand: one note per string, low frets first
      const O=I.open.map(s=>s[0]),busy=O.map(()=>-1);let i=0;while(i<this.n.length){let j=i;while(j<this.n.length&&this.n[j].t-this.n[i].t<.03)j++;const g=this.n.slice(i,j).sort((a,b)=>b.m-a.m),used=new Set();
        for(const a of g){let b=-1,bc=1e9;O.forEach((op,s)=>{const d=a.m-op;if(d<0||d>19||used.has(s))return;const c=d+(busy[s]>a.t+.02?3:0);if(c<bc){bc=c;b=s;}});if(b<0){a.skip=1;continue;}used.add(b);a.s=b;a.d=a.m-O[b];busy[b]=a.e;}i=j;}
      this.n=this.n.filter(a=>!a.skip);}
    this.k=0;this.live=[];this.rel=[];}
  slot(m,u,t,ct){const V=this.v,I=V.ins,S=V.slots;let b=-1;for(let s=0;s<I.pool;s++)if(S[s]&&S[s].key===m&&S[s].u===u&&Math.abs((S[s].ct||0)-ct)<1.5)return s;
    for(let s=0;s<I.pool;s++)if(!S[s]||!V.x.sIsOn(V.i,s)){b=s;break;}
    if(b<0){let q=1e9;for(let s=0;s<I.pool;s++){const e=V.x.sMove(V.i,s)+(this.live.some(a=>a.sl&&a.sl.includes(s)&&t-a.t<.15)?1:0);if(e<q){q=e;b=s;}}}
    const c=V.setString(b,m,(u?1.6:0)+ct,true);c.u=u;c.ct=ct;V.x.sDamp(V.i,b,1);return b;}
  block(t,n){
    const V=this.v,I=V.ins,o=this.opt,x=V.x,i=V.i,M=n*V.os,P=I.pick,lead=I.kind==="hammer"?.001:P.T;
    if(this.stop){this.stop=0;for(let s=0;s<V.slots.length;s++)if(V.slots[s])x.sDamp(i,s,Math.exp(-9*V.dt));}
    if((!this.n[this.k]||this.n[this.k].t-t>.05)&&!this.live.length&&!(V.alive>0)&&this.ran){return null;}this.ran=1;
    while(this.k<this.n.length&&this.n[this.k].t-lead<t+n/V.e.sr){const a=this.n[this.k++];
      const dyn=Math.max(0,Math.min(1,a.v)),hv=1+.06*(Math.random()-.5)*(o.human===undefined?1:o.human);
      if(I.open){const c=V.slots[a.s],Ls=I.L*Math.pow(2,-a.d/12);x.sDamp(i,a.s,1);x.sFinger(i,a.s,Math.max(1,c.N*(1-Math.pow(2,-a.d/12))),a.d?1:0,1,1,Math.max(1,Math.round(.012/c.h)),1,1);
        const pos=I.L*(P.pos*(1.6-1.2*a.w)),amp=P.F[0]*Math.pow(P.F[1]/P.F[0],dyn)*hv*Math.sqrt(c.T/70);x.sPluck(i,a.s,c.N-Math.min(pos,Ls*.45)/c.h,amp,P.T*(.7+a.at),Math.max(0,Math.round(P.w*(1.25-.5*dyn)*(.65+a.at)/2/c.h)));a.sl=[a.s]; /* the flesh of the finger: slower and broader for a soft attack */
        this.live=this.live.filter(b=>b.s!==a.s);}
      else{a.sl=[];for(let u=0;u<(I.unison||1);u++){const s=this.slot(a.m,u,t,a.c),c=V.slots[s];a.sl.push(s);x.sDamp(i,s,1);
          if(I.hammer){const H=I.hammer;x.sHammer(i,s,Math.max(1.5,c.N*H.pos*(1.5-a.w)),H.v[0]*Math.pow(H.v[1]/H.v[0],dyn)*hv,H.M/(I.unison||1),H.K*(.5+a.w)*(1.5-1.2*a.at),H.p);}
          else{const amp=P.F[0]*Math.pow(P.F[1]/P.F[0],dyn)*hv*Math.sqrt(c.T/90);x.sPluck(i,s,c.N*(1-P.pos*(1.6-1.2*a.w)),amp,P.T*(.7+a.at),Math.max(0,Math.round(P.w*(1.25-.5*dyn)*(.65+a.at)/2/c.h)));}}
        this.live=this.live.filter(b=>b.m!==a.m);}
      for(const s of a.sl)this.rel=this.rel.filter(r=>r.s!==s);this.live.push(a);V.pm=1000;this.last=a;}
    this.live=this.live.filter(a=>{if(t<a.e)return true;for(const s of a.sl){if(I.open){if(a.d)x.sFinger(i,s,Math.max(1,V.slots[s].N*(1-Math.pow(2,-a.d/12))),.5,1,.6,Math.max(1,Math.round(.012/V.slots[s].h)),0,M);this.rel.push({s,t,T:a.re,q:4/a.re});}else if(I.ring&&I.pick)this.rel.push({s,t,T:a.re,q:3.2});}return false;});
    this.rel=this.rel.filter(r=>{const u=(t-r.t)/r.T;x.sDamp(i,r.s,Math.exp(-r.q*ease(u)*V.dt));return u<1;}); // the damping hand comes down gradually
    if(!this.live.length)V.pm=0;V.cur=this.live.map(a=>a.m).join(",");
    return V.run(n);
  }
  snap(){const V=this.v,L=[];for(let s=0;s<V.slots.length&&L.length<12;s++){const c=V.slots[s];if(!c||(!V.ins.open&&(!V.x.sIsOn(V.i,s)||c.u)))continue;const a=this.live.find(b=>b.sl&&b.sl.includes(s));L.push({s,m:c.m,L:c.sp.L,d:a&&a.d||0,f:V.shape(s,40)});}return {kind:"pluck",L,hz:this.last?mtof(this.last.m,this.opt.a4):0,m:this.live.map(a=>a.m),r:V.restarts|0};}
}
// microphone distance: quiet instruments are recorded closer, so that a level of 100 % means about the same for all
for(const [k,m]of[['violine',9.6],['bratsche',9.8],['cello',10],['kontrabass',8.6],['gitarre',18],['harfe',10],['hackbrett',9]])STRINGS[k].mic=m;
for(const [k,m,e]of[['floete',.72,.42],['blockfloete',.8,.35],['klarinette',1.3,0]])if(INSTRUMENTS[k]){INSTRUMENTS[k].mic=m;INSTRUMENTS[k].even=e;} // even: dB per semitone by which the engineer turns down the top of a flute
// sections: several people with their own instruments, bows and vibratos, playing from the same page
for(const [k,b,name,live,high,sp]of[['violinen','violine','Violins, section',3,6,.30],['bratschen','bratsche','Violas, section',2,5,.24],['celli','cello','Cellos, section',2,4,.24],['baesse','kontrabass','Double basses, section',1,3,.18]])STRINGS[k]={...STRINGS[b],name,solo:b,desks:{live,high},spread:sp,mic:STRINGS[b].mic*.92};
const gauss=R=>{let s=0;for(let i=0;i<6;i++)s+=R();return (s-3)*1.414;};
class Section{
  constructor(eng,idx,d,q){const I=INSTRUMENTS[d.ins],want=(d.opt.desks||I.desks)[q==="live"?"live":"high"],ids=[idx,...eng.take(idx,want-1)];this.out=new Float32Array(2048);this.o=d.opt;
    const K=ids.length;this.g=1/Math.sqrt(K);this.A=ids.map((r,k)=>{const R=seeded(977*(k+1)+d.ins.length*31+(d.ins.charCodeAt(0)+(d.opt.who||0)*13)*7);for(let i=0;i<5;i++)R();return {P:new BowPlayer(new StringRig(eng,r,I.solo,d.env,q,k+1+(d.opt.who||0)*8),this.part(d.notes,R,k,d.opt.together===undefined?.7:d.opt.together),d.opt),pan:K>1?I.spread*((k+.5)/K*2-1)*(k&1?1:.8):0};});
    const A=this.A,s=this;this.v={ins:I,id:d.ins,get i(){return idx;},get pm(){return Math.max(...A.map(a=>a.P.v.pm));},get quiet(){return A.every(a=>a.P.v.quiet);},get freq(){return A[0].P.v.freq;},get restarts(){return A.reduce((n,a)=>n+(a.P.v.restarts|0),0);},get cur(){return A[0].P.v.cur;},setEnv(e){A.forEach(a=>a.P.v.setEnv(e));}};this.K=K;}
  // everybody hears the same beat, but nobody moves exactly together: small, slowly wandering differences in time, pitch, bow and vibrato
  part(notes,R,k,together){const lo=1-together,rate=5.1+1.1*R(),det=gauss(R)*(1.2+3*lo)+(this.o.detune||0)*(k&1?1:-1)*(.3+.7*((k>>1)+1)/3),lag=k?gauss(R)*(.004+.012*lo):0;let w=0;const off=notes.map(n=>{w=.55*w+.83*gauss(R);return lag+w*(.005+.022*lo)*(1+(n.at===undefined?.35:n.at));});
    return notes.map((n,i)=>{const nx=notes[i+1],t=Math.max(0,n.t+off[i]),end=nx&&nx.t-n.t-n.d<.03?nx.t+off[i+1]:n.t+n.d+off[i];return {...n,t,d:Math.max(.03,end-t),v:Math.max(.02,Math.min(1,n.v+.035*gauss(R))),c:(n.c||0)+det+gauss(R)*(1+5*lo),vr:(n.vr?n.vr-5.6:0)+rate+.25*gauss(R),vo:(n.vo===undefined?.14:n.vo)*(.7+.7*R()),vb:(n.vb===undefined?1:n.vb)*(.75+.5*R()),at:Math.min(1,(n.at===undefined?.35:n.at)+.12*R())};}).sort((a,b)=>a.t-b.t);}
  set opt(o){this.o=o;this.A&&this.A.forEach(a=>a.P.opt=o);}get opt(){return this.o;}
  get dyn(){return this.A[0].P.dyn;}get note(){return this.A[0].P.note;}get n(){return this.A[0].P.n;}get k(){return this.A[0].P.k;}
  set capt(x){this.cp=x;}get capt(){return this.cp;}
  seek(t){this.A.forEach(a=>a.P.seek(t));}halt(){this.A.forEach(a=>a.P.halt());}strobe(p){return this.A[0].P.strobe(p);}snap(){const s=this.A[0].P.snap();s.desks=this.A.length;return s;}
  // a slow computer may send players home during the piece
  shrink(){if(this.A.length<2)return false;const a=this.A.pop();a.P.halt();this.g=1/Math.sqrt(this.A.length);return true;}
  block(t,n){const o=this.out;let any=0;for(const a of this.A){const b=a.P.block(t,n);if(!b)continue;if(!any){any=1;o.fill(0,0,n);o.fill(0,1024,1024+n);}const l=this.g*Math.cos((a.pan+1)*.7854)*1.414,r=this.g*Math.sin((a.pan+1)*.7854)*1.414;for(let i=0;i<n;i++){o[i]+=l*b[i];o[1024+i]+=r*b[1024+i];}}return any?o:null;}
}
Object.assign(INSTRUMENTS,STRINGS);
/*PERC*/
/*VOICE*/
/*KEYS*/
/*CURSED*/
/*DJ*/
// cents by which the climate alone detunes an instrument, for the display
function climateCents(ins,o){
  if(!ins.rig)return drift(ins,o);
  if(ins.kind==="sing")return 0; // singers follow the others
  if(ins.kind==="organ")return 1200*Math.log2(gas(o.t,o.rh,o.P,.0004).c/gas(20,.5,101325,.0004).c); // the pipes stay, the air changes
  if(ins.kind==="piano")return -.55*(o.t-20)+.10*(o.rh*100-50); // steel gives way in the warmth, the soundboard swells in damp air
  if(ins.open)return ins.open.reduce((a,_,s)=>a+stringDrift(stringSpec(ins,s,0,o),o),0)/ins.open.length;
  if(ins.scale)return stringDrift(stringSpec(ins,0,Math.round((ins.lo+ins.hi)/2),o),o);
  const mt=MATERIALS[ins.mats.includes(o.mat)?o.mat:ins.mat];if(mt.head)return 600*Math.log2(Math.max(.35,Math.min(1.6,1+mt.alphaT*(o.t-20)+mt.wetT*(o.rh*100-50))));
  return 600*Math.log2(1+mt.tE*(o.t-20)-(mt.wood?.003*(emc(o.t,o.rh)-9.2):0));}
// one entry point for every family: returns a player with block(t,n), seek, halt, strobe, snap and a voice v
// fader riding: reeds and flutes hardly change their level between soft and loud, so the mixer may follow the written dynamics (dB from v=0 to v=1)
function makePlayer(eng,idx,d,q){const P=makeSolo(eng,idx,d,q);if(!INSTRUMENTS[d.ins].poly){const b=P.block.bind(P),ev=INSTRUMENTS[d.ins].even||0;let g=1;P.block=(t,n)=>{const o=b(t,n),r=P.opt.ride||0;if(!o||!(r||ev))return o;const h=Math.pow(10,((P.dyn===undefined?0:P.dyn-.6)*r-(P.note?P.note.m-79:0)*ev)/20),k=1-Math.exp(-n/eng.sr/.04),g1=g+(h-g)*k;for(let i=0;i<n;i++){const y=g+(g1-g)*i/n;o[i]*=y;o[1024+i]*=y;}g=g1;return o;};}return P;}
const SPEAK=/*SPEAK*/{};
// a note is heard later than it is started, a low horn by a tenth of a second: good players begin early
const ahead=(id,n)=>{const I=INSTRUMENTS[id],L=SPEAK[I.base||I.solo||id];if(!L||n.s||n.z||n.x)return 0;const x=Math.max(0,Math.min(L.length-1.001,(n.m-I.lo)/4)),i=Math.floor(x),at=n.at===undefined?.35:n.at;return (L[i]+((L[i+1]===undefined?L[i]:L[i+1])-L[i])*(x-i)+(L[i]>0?35:12)*(at-.45))/1000;};
function makeSolo(eng,idx,d,q){const I=INSTRUMENTS[d.ins];eng.take(idx,0);eng.sing(idx,0);eng.key(idx,0);eng.chest(idx,0);eng.pipes(idx,1);const kt=I.kind==="kit"&&d.opt&&d.opt.kit;if(kt)d={...d,notes:d.notes.map(n=>({...n,m:drumNote(n.m,I)})).filter(n=>!kt.off.includes(n.m)).map(n=>kt.map[n.m]?{...n,m:kt.map[n.m]}:n)}; // parts switched off or played on another part
  if(SPEAK[I.base||I.solo||d.ins])d={...d,notes:d.notes.map((n,i,A)=>{const near=i&&n.t-A[i-1].t-A[i-1].d<.12?.65:1,a=Math.max(-.02,Math.min(n.t-.005,.6*n.d+.02,near*ahead(d.ins,n)));return a?{...n,t:n.t-a,d:n.d+a}:n;})};if(d.notes.some(n=>n.x==="ord"||I.tech&&!n.x))d={...d,notes:d.notes.map(n=>({...n,x:n.x==="ord"?undefined:n.x||I.tech}))};
  if(!I.rig)return new Player(new Voice(eng,idx,d.ins,d.env,q),d.notes,d.opt);
  if(I.kind==="sing")return new Choir(eng,idx,d,q);
  if(I.kind==="organ")return new OrganPlayer(new OrganRig(eng,idx,d.ins,d.env,q),d.notes,d.opt);
  if(I.kind==="piano")return new PianoPlayer(new PianoRig(eng,idx,d.ins,d.env,q),d.notes,d.opt);
  if(I.desks)return new Section(eng,idx,d,q);
  if(I.kind==="bow")return new BowPlayer(new StringRig(eng,idx,d.ins,d.env,q),d.notes,d.opt);
  if(I.kind==="pluck"||I.kind==="hammer")return new PluckPlayer(new StringRig(eng,idx,d.ins,d.env,q),d.notes,d.opt);
  return new PercPlayer(new PercRig(eng,idx,d.ins,d.env,q),d.notes,d.opt);}
