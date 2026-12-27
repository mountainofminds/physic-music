// ---------- percussion: modes of membranes, shallow shells and bars ----------
function besselJ(m,x){if(m<0)return (m&1?-1:1)*besselJ(-m,x);const N=Math.max(16,Math.ceil(m+Math.abs(x))+14);let s=0;for(let j=0;j<N;j++){const t=2*Math.PI*j/N;s+=Math.cos(m*t-x*Math.sin(t));}return s/N;}
const JZ={};function jzero(m,n){const k=m+","+n;if(JZ[k])return JZ[k];let x=n>1?jzero(m,n-1)+2.2:Math.max(1.5,m+1.2*Math.cbrt(m)),a=besselJ(m,x);for(;;){const b=besselJ(m,x+.35);if(a*b<=0)break;x+=.35;a=b;}let lo=x,hi=x+.35;for(let i=0;i<34;i++){const c=(lo+hi)/2,b=besselJ(m,c);if(a*b<=0)hi=c;else{lo=c;a=b;}}return JZ[k]=(lo+hi)/2;}
const AIRM=[1.0,1.25,1.0,.86,.78,.72,.68,.65,.62,.6];
// drumhead: a radius, sg surface density, f01/f11 wanted pitch or T tension, Eh membrane stiffness; sgn: which way it squeezes the enclosed air
function membrane(o,s){
  const mt=MATERIALS[o.mat]&&MATERIALS[o.mat].head?MATERIALS[o.mat]:MATERIALS.mylar,air=gas(o.t,o.rh,o.P,.0004),sg=s.sg*mt.sg,a=s.a,L=[];
  let slack=1+mt.alphaT*(o.t-20)+mt.wetT*(o.rh*100-50);slack=1+(Math.max(.35,Math.min(1.6,slack))-1)*(s.tuned?Math.pow(1-(o.ear===undefined?.6:o.ear),2):1);
  const load=(m,k,w)=>s.air===0?0:2*air.rho*AIRM[Math.min(9,m)]/Math.sqrt(Math.max(k*k*.2,k*k-Math.pow(w/air.c,2)));
  let T=s.T;if(s.f11){const k=jzero(1,1)/a,w=2*Math.PI*s.f11;T=(sg+load(1,k,w))*Math.pow(w/k,2);}else if(s.f01){const k=jzero(0,1)/a,w=2*Math.PI*s.f01;T=(sg+load(0,k,w))*Math.pow(w/k,2);}
  T*=slack;const area=Math.PI*a*a,Eh=mt.E*s.h;
  for(let m=0;m<=(s.mmax||9);m++)for(let n=1;n<=(s.mmax?14:9);n++){const j=jzero(m,n),k=j/a;let w=k*Math.sqrt(T/sg);for(let i=0;i<4;i++)w=k*Math.sqrt(T/(sg+load(m,k,w)));const f=w/2/Math.PI;if(f>s.fmax)break;
    const J1=besselJ(m+1,j),st=sg+load(m,k,w),M=st*area*(m?.5:1)*J1*J1,ks=w/air.c,I=q=>Math.abs(a*k*J1*besselJ(m,q*a)/(k*k-q*q)),rad=.7*air.rho*I(ks*.85),r9=.7*air.rho*I(ks);
    const sig=(s.loss||1.2)+(s.mute?s.mute*Math.pow(Math.max(0,f/(s.f01||60)-1.05),1.5):0)+Math.PI*f*mt.eta*(s.eta||1)+(s.pair&&!m?0:2*Math.PI*r9*r9*w*w/(air.rho*air.c*M)/(1+m)*(s.rad||1));
    L.push({f,sig,M,r:rad*(m%2?.8:1)*(s.gain||1)*(m?1:s.sgn||1),j,m,n,w2:k*k*T*area*(m?.5:1)*J1*J1/M/(w*w),st:Eh/(1.8*area*T)*k*k*area*(m?.5:1)*J1*J1,vol:m?0:2*Math.PI*a*J1/k*(s.sgn||1)});}
  L.sort((p,q)=>p.f-q.f);let K=L;if(s.mmax&&L.length>s.nmax){const R=seeded(97),lo=Math.round(s.nmax*.45),p=(s.nmax-lo)/(L.length-lo);K=L.filter((l,i)=>i<lo||R()<p&&(l.M*=p,l.r*=Math.sqrt(p),true)).slice(0,s.nmax);} // keep all low modes, a sample of the crowd above
  return {L:K,a,T,phi:(l,r,th,w)=>besselJ(l.m,l.j*r)*Math.cos(l.m*(th||0))*Math.exp(-Math.pow(l.j/a*(w||0),2)/8),k2:1};
}
// cymbal: free-edged shallow spherical shell. a radius, h thickness, R radius of curvature
const FREE={"2,0":5.36,"0,1":9.0,"3,0":12.4,"1,1":20.5,"4,0":21.8,"5,0":33.5,"2,1":35.3,"0,2":38.4};
const plateCache={};
function plate(o,s,q){
  const key=s.a+q;if(plateCache[key])return plateCache[key];
  const E=1.05e11,rho=8700,nu=.34,D=E*Math.pow(s.h,3)/(12*(1-nu*nu)),cp=Math.sqrt(D/(rho*s.h)),a=s.a,air={rho:1.2},R=seeded(Math.round(a*1e4)),all=[],Mt=rho*s.h*Math.PI*a*a,shell=E/(rho*s.R*s.R);
  for(let m=0;m<90;m++)for(let n=m<2?1:0;n<40;n++){const l2=FREE[m+","+n]||Math.pow(Math.PI/2*(m+2*n)-(n?.25:.9),2);const w0=l2/(a*a)*cp,w=Math.sqrt(w0*w0+(n?shell:shell*.03)),f=w/2/Math.PI;if(f>s.fmax)break;all.push({f,lam:Math.sqrt(l2),m,n});}
  all.sort((x,y)=>x.f-y.f);const want=Math.min(s.nmax,all.length),keepLow=Math.min(want,Math.round(want*.45)),rest=(want-keepLow)/Math.max(1,all.length-keepLow),L=[];
  all.forEach((l,i)=>{const p=i<keepLow?1:rest;if(R()>p)return;const J=besselJ(l.m,l.lam),Jp=.5*(besselJ(l.m-1,l.lam)-besselJ(l.m+1,l.lam)),av=(Jp*Jp+(1-l.m*l.m/(l.lam*l.lam))*J*J)*(l.m?.5:1);
    l.f*=1+.012*(R()-.5);l.M=Mt*Math.max(.004,av)*p;l.sig=s.s0+s.s1*l.f;l.r=(R()<.5?-1:1)*(.4+1.2*R())*s.gain*air.rho/(4*Math.PI)*Math.PI*a*a*.035*Math.min(2.6,.25+l.f/3500)*p*Math.sqrt(Math.max(.004,av)/.05)/Math.sqrt(p);l.w2=l.st=l.vol=0;L.push(l);});
  return plateCache[key]={L,a,air:1,phi:(l,r,th,w)=>besselJ(l.m,l.lam*r)*Math.cos(l.m*(th||0))*Math.exp(-Math.pow(l.lam/a*(w||0),2)/8)};
}
const BL=[4.73004,7.8532,10.9956,14.13717,17.27876,20.42035,23.56194];
function barShape(n,x){const b=BL[n],s=(Math.cosh(b)-Math.cos(b))/(Math.sinh(b)-Math.sin(b)),y=b*x;return x>.55&&n>2?((n&1)?-1:1)*barShape(n,1-x):Math.cosh(y)+Math.cos(y)-s*(Math.sinh(y)+Math.sin(y));}
// bar: tuned partial ratios, length L, breadth b, thickness h; res: resonator tube gain
function bar(o,s,f1){
  const mt=MATERIALS[o.mat]&&s.mats.includes(o.mat)?MATERIALS[o.mat]:MATERIALS[s.mats[0]],air=gas(o.t,o.rh,o.P,.0004),dE=mt.tE*(o.t-20)-(mt.wood?.003*(emc(o.t,o.rh)-9.2):0),f0=f1*Math.sqrt(1+dE),h=s.h,L=s.len?s.len(f1):Math.sqrt(1.028*h*Math.sqrt(mt.E/mt.rho)/f1),M=mt.rho*s.b*h*L*(s.cut||1),out=[];
  s.ratio.forEach((r,n)=>{const f=f0*r;if(f>19000)return;const w=2*Math.PI*f;let g=1,ex=0;if(n===0&&s.res){const det=c=>c.c/gas(20,.5,101325,.0004).c,x=(det(air)-f0/f1)*2*14;g=1+s.res/Math.sqrt(1+x*x);ex=s.res*.55/(1+x*x);}
    out.push({f,sig:(s.s0||.4)+Math.PI*f*mt.eta+ex,M,r:(n&1?-1:1)*s.gain*air.rho/(4*Math.PI)*s.b*L*Math.min(1,w*s.b*.8/air.c)*[1,.55,.4,.3,.25,.2,.18][n]*g,w2:0,st:0,vol:0,n});});
  return {L:out,len:L,phi:(l,x)=>barShape(l.n,x)};
}
// bells, blocks, triangle: measured-type partial lists. [ratio, mobility, radiation, loss]
function partials(o,s,f1){const mt=MATERIALS[o.mat]&&s.mats&&s.mats.includes(o.mat)?MATERIALS[o.mat]:MATERIALS[s.mat],air=gas(o.t,o.rh,o.P,.0004),fs=Math.sqrt(1+mt.tE*(o.t-20)-(mt.wood?.003*(emc(o.t,o.rh)-9.2):0));
  return {L:s.p.filter(p=>f1*p[0]<19000).map(([r,y,g,l])=>({f:f1*r*fs,sig:s.s0+Math.PI*f1*r*mt.eta*(l||1),M:s.M/y,r:g*s.gain*air.rho/(4*Math.PI)*s.S,w2:0,st:0,vol:0})),phi:()=>1};}

// bells and gongs: modes solved from the cross-section (design/bells.py), stored for 1 m diameter. Bodies of the same shape: pitch goes with 1/D, mass with D cubed.
const SHELL=/*BELLS*/{};
const SHELLS={ // eta friction in the bronze, s0 loss at the rope or the hands, beat: how unevenly it was cast or hammered, sm striker mass / instrument mass at 1 m
  bell:{eta:3.6e-4,s0:.03,beat:.0011,rmin:.4,top:19},gong:{eta:7e-4,s0:.16,beat:.0022,rmin:.6,top:22},luo:{eta:1.6e-3,s0:.9,beat:.003,rmin:.6,top:16}};
function shell(o,key,D,q){const T=SHELL[key],s=SHELLS[key],mt=MATERIALS[o.mat]&&MATERIALS[o.mat].bell?MATERIALS[o.mat]:MATERIALS.bellbronze,air=gas(o.t,o.rh,o.P,.0004),fs=Math.sqrt(1+mt.tE*(o.t-20)),f0=T.f/D*fs*Math.sqrt(mt.E/mt.rho*8700/1e11),R=seeded(Math.round(D*7919)),L=[],fmax=q==="live"?11000:18000,seen={};
  for(const [r,M,S,m]of T.p){const f=f0*r;if(r<s.rmin||r>s.top||f>fmax||M>4e4)continue;const mm=M*D*D*D*mt.rho/8700,w=2*Math.PI*f,sig=s.s0/Math.sqrt(D)+Math.PI*f*s.eta*(mt.eta/3e-4)+air.rho*air.c*S*D*D/(2*mm),rr=air.rho*air.c*Math.sqrt(S*D*D/(4*Math.PI))/w,j=key==="bell"?undefined:jzero(m,seen[m]=(seen[m]||0)+1),th=.35+.5*R(),li=6.283*R(),d=s.beat*(.4+1.2*R());
    // no casting is perfectly round: every pattern exists twice, turned against each other and a little apart in pitch. Together they beat.
    if(m===0)L.push({f,sig,M:mm,r:rr,h:1,m,j,w2:0,st:0,vol:0});else{L.push({f:f*(1-d/2),sig,M:mm,r:rr*Math.cos(li),h:Math.cos(th),m,j,w2:0,st:0,vol:0},{f:f*(1+d/2),sig:sig*1.04,M:mm,r:rr*Math.sin(li),h:Math.sin(th),m,j,sn:1,w2:0,st:0,vol:0});}}
  return {L,D,mass:T.mass?T.mass*D*D*D*mt.rho/8700:0,phi:l=>l.h,key};}
const shellD=(key,f,mt)=>SHELL[key].f/f*(mt?Math.sqrt(mt.E/mt.rho*8700/1e11):1); // diameter for a wanted pitch
const PERC={
  schlagwerk:{name:"Drum kit",kind:"kit",mats:["mylar","calf"],mat:"mylar",notes:[36,38,42,45,46,48,49,51,56,76,81,83],parts:{36:"Bass drum",38:"Snare",42:"Hi-hat closed",45:"Low tom",46:"Hi-hat open",48:"High tom",49:"Crash",51:"Ride",56:"Cowbell",76:"Wood block",81:"Triangle",83:"Sleigh bells"},lo:36,hi:83},
  pauken:{name:"Timpani",kind:"tuned",pool:6,mats:["mylar","calf"],mat:"mylar",lo:38,hi:60,damp:1},
  glockenspiel:{name:"Glockenspiel",kind:"tuned",pool:14,mats:["barsteel","baralu"],mat:"barsteel",lo:79,hi:108,bar:{h:.009,b:.032,mats:["barsteel","baralu"],ratio:[1,2.756,5.404,8.933],gain:1.6,s0:.5},stick:{M:.018,K:2.4e8,p:3,v:[.35,3.2]},pos:.42},
  xylophon:{name:"Xylophone",kind:"tuned",pool:14,mats:["rosewood","padouk"],mat:"rosewood",lo:65,hi:108,bar:{h:.021,b:.038,cut:.82,mats:["rosewood","padouk"],len:f=>.375*Math.pow(349/f,.42),ratio:[1,3,6.1,9.9,14.5],gain:1.8,s0:3,res:2.2},stick:{M:.022,K:7e7,p:3,v:[.4,4.2]},pos:.47},
  marimba:{name:"Marimba",kind:"tuned",pool:14,mats:["rosewood","padouk"],mat:"rosewood",lo:48,hi:96,bar:{h:.022,b:.055,cut:.74,mats:["rosewood","padouk"],len:f=>.42*Math.pow(131/f,.30),ratio:[1,4,9.6,16.5],gain:1.8,s0:1.6,res:6},stick:{M:.034,K:4e6,p:3,v:[.35,3.4]},pos:.47},
  glocken:{name:"Church bells",kind:"tuned",pool:6,mats:["bellbronze","ironcast"],mat:"bellbronze",lo:48,hi:84,shell:"bell",ring:7},
  gongs:{name:"Gongs, tuned",kind:"tuned",pool:8,mats:["bellbronze"],mat:"bellbronze",lo:36,hi:72,shell:"gong",ring:5,damp:0},
  tamtam:{name:"Tam-tam and opera gongs",kind:"kit",mats:["bellbronze"],mat:"bellbronze",notes:[24,26,28,31,33],parts:{24:"Great tam-tam, 1.5 m",26:"Tam-tam, 80 cm",28:"Wind gong, 60 cm",31:"Opera gong, 30 cm",33:"Small opera gong, 22 cm"},lo:24,hi:33,ring:6},
  clubkit:{name:"Club drums",kind:"kit",mats:["mylar","calf"],mat:"mylar",notes:[36,38,42,45,46,48,49,51,56,76],parts:{36:"Slack kick",38:"Deep snare",42:"Hi-hat closed",45:"Low tom",46:"Hi-hat open",48:"High tom",49:"Crash",51:"Ride",56:"Cowbell",76:"Wood block"},lo:36,hi:76},
  kuhglocken:{name:"Cowbells",kind:"tuned",pool:12,mats:["bellsteel","bellbronze"],mat:"bellsteel",lo:60,hi:91,bell:{mats:["bellsteel","bellbronze"],mat:"bellsteel",s0:2.2,p:[[1,1,1,1],[1.51,.8,1.1,1.1],[2.34,.7,.9,1.2],[2.97,.6,.9,1.3],[3.74,.5,.8,1.4],[4.62,.45,.7,1.5],[5.9,.4,.6,1.6],[7.4,.3,.5,1.8]]},stick:{M:.03,K:1.2e8,p:3,v:[.3,2.6]}}
};
PERC.pauken.kettles=1;for(const k in PERC){const p=PERC[k];p.rig=1;p.family="perc";p.key="C";p.angle=0;p.poly=true;p.mic={pauken:3,glockenspiel:3,xylophon:.8,marimba:2,glocken:.08,gongs:4,tamtam:.7}[k]||1;}
const KIT=(o,q)=>{const hq=q!=="live",N=(a,b)=>hq?b:a,F=hq?7500:4800;return {
  // order fixes the object numbers in the engine
  bd:{heads:[{a:.28,sg:.36,h:.25e-3,f01:47,fmax:N(900,1800),nmax:N(26,44),loss:5,eta:1.6},{a:.28,sg:.26,h:.19e-3,f01:58,fmax:900,nmax:14,loss:7,eta:1.6,sgn:-1,gain:.5}],V:.105,fr:75},
  sd:{heads:[{a:.178,sg:.34,h:.25e-3,f01:205,fmax:N(6000,9000),mmax:16,nmax:N(48,84),loss:6,eta:.35},{a:.176,sg:.10,h:.075e-3,f01:335,fmax:N(11000,14000),mmax:18,nmax:N(68,120),loss:4.5,eta:.15,sgn:-1,gain:1}],V:.0146,wires:1,fr:210},
  lt:{heads:[{a:.203,sg:.35,h:.25e-3,f01:86,fmax:2600,nmax:N(30,56),loss:1.8,eta:.6},{a:.203,sg:.26,h:.19e-3,f01:98,fmax:900,nmax:12,loss:1.8,eta:.6,sgn:-1}],V:.05,fr:130},
  ht:{heads:[{a:.152,sg:.35,h:.25e-3,f01:138,fmax:3200,nmax:N(30,56),loss:1.8,eta:.6},{a:.152,sg:.26,h:.19e-3,f01:156,fmax:1300,nmax:12,loss:1.8,eta:.6,sgn:-1}],V:.021,fr:210},
  hh:{plate:{a:.178,h:1.0e-3,R:1.7,fmax:hq?16000:13500,nmax:N(170,300),s0:1.6,s1:5.5e-4,gain:.8},B:4e12,W:.6e-3},
  cr:{plate:{a:.205,h:.80e-3,R:1.55,fmax:hq?14500:12000,nmax:N(230,470),s0:.7,s1:2.6e-4,gain:.62},B:6.4e12,W:.9e-3},
  rd:{plate:{a:.254,h:1.35e-3,R:2.1,fmax:hq?12500:10500,nmax:N(210,440),s0:.45,s1:2.4e-4,gain:.35},B:6e12,W:.9e-3},
  cb:{partials:{mat:"bellsteel",s0:9,M:.11,S:.012,gain:1.5,p:[[1,1,1,1],[1.48,1,1.1,1.1],[2.23,.7,.8,1.3],[2.92,.6,.8,1.4],[3.71,.6,.8,1.5],[4.85,.5,.7,1.6],[6.2,.4,.6,1.8]]},f:560},
  wb:{partials:{mat:"rosewood",s0:26,M:.06,S:.006,gain:1.6,p:[[1,1,1,1],[1.62,.6,.7,1.3],[2.61,.5,.5,1.6],[3.7,.4,.4,2]]},f:890},
  tr:{partials:{mat:"barsteel",s0:.55,M:.24,S:.0035,gain:.9,p:[[1,.2,.1,1],[1.62,.3,.2,1],[2.7,.5,.4,1],[3.9,.6,.6,1],[5.35,.7,.8,1.2],[6.4,.8,1,1.2],[8.9,.9,1,1.4],[10.7,.9,1.1,1.5],[13.3,1,1.1,1.7],[16.2,.9,1,1.9],[19.6,.9,.9,2.2],[23.1,.8,.8,2.5],[27.4,.7,.7,3],[31.8,.6,.6,3.3]]},f:395},
  // eight little brass bells with loose pellets, each with four partials
  jb:{partials:{mat:"bellbronze",s0:16,M:.03,S:.0011,gain:2.2,p:[1,1.07,1.13,1.22,1.31,1.38,1.5,1.61].flatMap(b=>[[b,1,1,1],[b*1.57,.8,1,1.2],[b*2.31,.6,.8,1.4],[b*3.4,.5,.6,1.7]])},f:2350}
};};
// flat gongs: hundreds of patterns, energy climbs from the slow ones to the fast ones
const TAM=(o,q)=>{const hq=q!=="live",N=(a,b)=>hq?b:a;return {
  tt:{plate:{a:.75,h:3.4e-3,R:9,fmax:N(5200,7600),nmax:N(330,800),s0:.10,s1:4.5e-4,gain:1.2},B:3e13,W:1.5e-3},
  ts:{plate:{a:.40,h:2.6e-3,R:6,fmax:N(7000,10000),nmax:N(220,480),s0:.18,s1:5e-4,gain:1.5},B:4e13,W:1.2e-3},
  wg:{plate:{a:.30,h:1.3e-3,R:3.5,fmax:N(8500,12000),nmax:N(200,420),s0:.3,s1:6e-4,gain:1.6},B:1.6e13,W:8e-4},
  dl:{shell:"luo",D:.30,hard:2.4,h:1.32e-3},xl:{shell:"luo",D:.22,hard:-1.1,h:1.0e-3}
};};
const CLUB=(o,q)=>({...KIT(o,q),
  // a skin so slack that the stroke itself tightens it: the pitch starts high and falls
  bd:{heads:[{a:.26,sg:.42,h:4e-3,f01:40,air:0,fmax:q==="live"?700:1100,nmax:q==="live"?16:28,loss:19,eta:1,mute:100,rad:.1,gain:.06}],V:1.5,fr:5,cap:40,mi:.30},
  sd:{heads:[{a:.178,sg:.40,h:.30e-3,f01:176,fmax:q==="live"?6000:9000,mmax:16,nmax:q==="live"?48:84,loss:9,eta:.4},{a:.176,sg:.10,h:.075e-3,f01:330,fmax:q==="live"?11000:14000,mmax:18,nmax:q==="live"?68:120,loss:4.2,eta:.13,sgn:-1,gain:1.25}],V:.022,wires:1,fr:210}});
// strokes: object, stick mass, stiffness, exponent, speed range, contact width, where on the instrument
const HITS={36:{o:"bd",M:.16,K:4e8,p:5,v:[.7,5.5],w:.014,r:.12},38:{o:"sd",M:.013,K:4e6,p:3,v:[.7,7],w:.006,r:.22},45:{o:"lt",M:.016,K:3e6,p:3,v:[.8,7],w:.009,r:.28},48:{o:"ht",M:.016,K:3e6,p:3,v:[.8,7],w:.009,r:.28},
  42:{o:"hh",M:.012,K:6e7,p:3,v:[.5,4.5],w:.002,r:.86,sig:48},46:{o:"hh",M:.012,K:6e7,p:3,v:[.5,4.5],w:.002,r:.86,sig:2.5},49:{o:"cr",M:.016,K:3e7,p:3,v:[.9,7],w:.004,r:.94,sig:0},51:{o:"rd",M:.012,K:1.2e8,p:3,v:[.5,4],w:.0015,r:.62,sig:0},
  56:{o:"cb",M:.02,K:8e7,p:3,v:[.4,3.5]},76:{o:"wb",M:.018,K:8e7,p:3,v:[.4,3.5]},81:{o:"tr",M:.02,K:3e9,p:3,v:[.25,2.2]},83:{o:"jb",M:.0011,K:2e9,p:3,v:[.5,3.5]},
  24:{o:"tt",M:.60,K:6e6,p:4,v:[.5,4.5],w:.03,r:.34},26:{o:"ts",M:.34,K:8e6,p:4,v:[.5,4.5],w:.02,r:.36},28:{o:"wg",M:.16,K:1.2e7,p:4,v:[.5,5],w:.014,r:.42},31:{o:"dl",M:.12,K:6e6,p:3,v:[.6,9]},33:{o:"xl",M:.03,K:3e7,p:3,v:[.6,8]}};
const CLUBHIT={36:{o:"bd",M:.10,K:4e8,p:5,v:[3,16],w:.09}};
const hitOf=(I,m)=>I.hits&&I.hits[m]||HITS[m];
const GM={35:36,37:76,39:38,40:38,41:45,43:45,44:42,47:45,50:48,52:49,53:51,54:42,55:49,57:49,58:56,59:51,60:48,61:45,62:48,63:48,64:45,69:42,70:42,75:76,77:76,80:81,85:76};
function drumNote(m,I){I=I||PERC.schlagwerk;if(I.notes.includes(m))return m;const g=GM[m];return I.notes.includes(g)?g:snapNote(I,m);}
PERC.tamtam.objs=TAM;PERC.clubkit.objs=CLUB;PERC.clubkit.hits=CLUBHIT;
const RUB={p:.12,h:.2}; // newton
const kitCache={};let kitKeys=[];
function buildPerc(ins,o,q,midi){ // {L modes, phi, plate|heads|bar..., Kt, Kc}
  if(ins.kind==="tuned"){const f=mtof(midi,o.a4||440);
    if(ins.kettles){const a=midi<=42?.406:midi<=46?.368:midi<=51?.330:midi<=55?.292:.254,H=membrane(o,{a,sg:.262,h:.19e-3,f11:f,tuned:1,fmax:q==="live"?1800:3200,nmax:q==="live"?40:80,loss:.55,eta:.42,rad:.3,gain:1.1});H.Kt=1;H.Kc=0;H.key="kettle";H.L.forEach(l=>{if(l.m===0)l.sig+=9;});return H;}
    if(ins.bar){const B=bar(o,ins.bar,f);B.key="bar";return B;}
    if(ins.shell){const mt=MATERIALS[o.mat]||MATERIALS.bellbronze,D=shellD(ins.shell,f,mt),B=shell(o,ins.shell,D,q);B.key=ins.shell;return B;}
    const s=ins.bell,sc=Math.pow(523/f,1.1),B=partials(o,{...s,M:.42*sc*sc,S:.024*sc,gain:.6},f);B.key="bell";return B;}
  return null;
}
class PercRig{
  constructor(eng,idx,insId,env,q){this.e=eng;this.i=idx;this.ins=INSTRUMENTS[insId];this.id=insId;this.q=q||"live";this.x=eng.x;this.x.rReset(idx);this.pm=0;this.cur="";this.slots=[];this.setEnv(env,true);}
  setEnv(env){this.env=env;this.os=this.q==="live"?1:2;this.dt=1/(this.e.sr*this.os);this.x.rSetup(this.i,this.dt,this.os,.8,.3,.1,0,1-Math.exp(-2*Math.PI*17000/this.e.sr));
    this.pre={};if(this.ins.kind==="kit"){const K=(this.ins.objs||KIT)(env,this.q),ck=[this.ins.objs?this.id:"",env.t,env.rh,env.P,env.mat,this.q].join();if(!kitCache[ck]){kitCache[ck]={};kitKeys.push(ck);if(kitKeys.length>4)delete kitCache[kitKeys.shift()];}const KC=kitCache[ck];this.K=K;this.no={};let i0=0,po=0,o=0;for(const k in K){const B=KC[k]||(KC[k]=this.kitObject(K[k],Object.values(this.ins.hits||{}).concat(Object.values(HITS)).find(h=>h.o===k)));this.no[k]=o;B.o=o;B.i0=i0;po=this.put(o,i0,B,po);this.slots[o]=B;i0+=Math.ceil(B.L.length/4)*4;o++;}if(i0>2048||po>20000)throw new Error("percussion memory "+i0+" "+po);}
    else this.slots=this.slots.map((s,k)=>{if(!s)return s;return this.tune(k,s.m);});}
  kitObject(s,H){const o=this.env,q=this.q;let B;
    if(s.heads){const H=s.heads.map(h=>membrane({...o,ear:0},{...h,pair:s.heads.length>1})),L=[];H.forEach((h,k)=>h.L.forEach(l=>{l.head=k;L.push(l);}));B={L,heads:H,a:H[0].a,phi:(l,r,th,w)=>l.head?0:H[0].phi(l,r,th,w),Kt:1,cap:s.cap,mi:s.mi,Kc:gas(o.t,o.rh,o.P,.0004).rho*Math.pow(gas(o.t,o.rh,o.P,.0004).c,2)/s.V,wires:s.wires};B.Rc=gas(o.t,o.rh,o.P,.0004).rho*Math.pow(2*Math.PI*(s.fr||150),2)/(4*Math.PI*343)*1.6;}
    else if(s.shell){B=shell(o,s.shell,s.D,q);B.shell=1;B.Kt=1;B.cap=1.3;B.L.forEach(l=>{l.st=l.r?s.hard/(s.h*s.h)*Math.pow(B.L[0].f/l.f,1)*(l.m?.25:1):0;l.w2=l.f<B.L[0].f*6?Math.pow(B.L[0].f/l.f,.8):0;});}
    else if(s.plate){B=plate(o,s.plate,q);B.plate=s.plate;B.B=s.B;B.W=s.W;}
    else B=partials(o,s.partials,s.f);
    B={...B};if(H&&H.r!==undefined){const R=B.plate?[H.r-.03,H.r+.01]:[0,.05,.1,.16].map(d=>H.r*.75+d);B.va=R.map(r=>Float32Array.from(B.L,l=>B.phi(l,Math.min(.98,r),0,H.w)));}
    return B;}
  view(k){return new Float32Array(this.x.memory.buffer,this.x.rMode(this.i,k),k===10?20000:2048);}
  put(o,i0,B,po){const x=this.x,i=this.i,dt=this.dt,V=[0,1,2,3,4,5,6,7,11].map(k=>this.view(k)),n=B.L.length,n4=Math.ceil(n/4)*4,rs=B.air?gas(this.env.t,this.env.rh,this.env.P,.0004).rho/1.2:1;
    for(let j=0;j<n4;j++){const l=B.L[j];if(!l){V.forEach(v=>v[i0+j]=0);continue;}const c=modeRec(l.f,l.sig,dt);V[0][i0+j]=c[0];V[1][i0+j]=c[1];V[2][i0+j]=c[2]/l.M;V[3][i0+j]=0;V[4][i0+j]=l.r*rs/(dt*dt);V[5][i0+j]=l.w2*Math.pow(2*Math.PI*l.f*dt,2);V[6][i0+j]=l.st;V[7][i0+j]=l.vol;V[8][i0+j]=c[0]-1-c[1];}
    x.oSet(i,o,i0,n4,B.Kt||0,B.Kc||0,B.Rc||0);if(B.cap)x.oCap(i,o,B.cap,B.mi||0);B.n4=n4;
    if(B.plate){const P=this.q==="live"?5:9,R=seeded(4711+o),ph=this.view(10);if(!B.pt){B.pt=new Float32Array(P*n4);for(let p=0;p<P;p++){const r=.35+.6*R(),th=6.283*R();for(let j=0;j<n4;j++)B.pt[p*n4+j]=B.L[j]?B.phi(B.L[j],r,th,.012):0;}}ph.set(B.pt,po);x.oPlate(i,o,P,po,B.B*(PERC.BW?PERC.BW[0]:1),B.W*(PERC.BW?PERC.BW[1]:1));po+=P*n4;}
    if(B.wires){const ph=this.view(10),W=10,h1=B.heads[1],i1=B.heads[0].L.length,m=h1.L.length,m4=m&~3;for(let p=0;p<W;p++){const y=(p-(W-1)/2)/(W/2)*.86;for(let j=0;j<m4;j++)ph[po+p*m4+j]=h1.phi(h1.L[j],Math.hypot(y,.12),Math.atan2(.12,y),.01);}
      x.oWires(i,o,W,po,i0+i1,m4,.002,this.q==="live"?4e5:1e6,300,this.q==="live"?.5:.2,.4e-3);po+=W*m4;}
    return po;}
  tune(k,m){const B={...(this.pre[m]||(this.pre[m]=buildPerc(this.ins,this.env,this.q,m)))};B.m=m;B.i0=k*Math.floor(2048/this.ins.pool/4)*4;B.o=k;this.put(k,B.i0,B,0);return B;}
  hit(B,v,H,r,th,w){const ph=this.view(3);if(B.va){const R=B.va[Math.random()*B.va.length|0];for(let j=0;j<B.L.length;j++)ph[B.i0+j]=B.plate?R[j]*Math.cos(B.L[j].m*th):R[j];}else{const jb=H.o==="jb"?Math.random()*8|0:-1;for(let j=0;j<B.L.length;j++)ph[B.i0+j]=B.phi(B.L[j],r,th,w)*(jb<0||(j>>2)===jb?1:.12);}this.x.oHit(this.i,B.o,v,H.M,H.K,H.p);}
  damp(B,sig){this.x.oDamp(this.i,B.o,Math.exp(-sig*this.dt));}
  run(n){const x=this.x;x.rProcess(this.i,n);const o=this.e.out;if(!isFinite(o[n-1])||Math.abs(o[n-1])>1e4){this.restarts=(this.restarts||0)+1;x.rReset(this.i);this.slots=this.ins.kind==="kit"?[]:this.slots;this.setEnv(this.env);o.fill(0);}this.alive=x.rGet(this.i,4);return o;}
  get freq(){return 0;}
  get quiet(){return !(this.alive>0)||this.x.rGet(this.i,2)<2e-5;}
}
class PercPlayer extends RigPlayer{
  setNotes(notes){const I=this.v.ins;this.n=[];for(const a of notes){let m=I.kind==="kit"?drumNote(a.m,I):a.m;if(I.kind!=="kit"){while(m<I.lo)m+=12;while(m>I.hi)m-=12;}
      const w=a.w===undefined?.5:a.w,e=a.t+a.d;if(a.x){this.n.push({t:a.t,e,m,v:a.v,v2:a.v2,w,w2:a.w2,x:a.x,last:1});continue;}
      if(I.kind==="kit"&&m===83){const N=a.z?Math.max(6,Math.round(a.d*70)):7,D=a.z?a.d:.075;for(let k=0;k<N;k++){const u=a.z?(k+Math.random())/N:Math.pow(Math.random(),1.6);this.n.push({t:a.t+D*u,e,m,v:Math.max(0,(a.v+((a.v2===undefined?a.v:a.v2)-a.v)*(a.z?u:0))*(.6+.5*Math.random())),w,last:k===N-1});}continue;} // the pellets tumble
      if(a.z){const rate=I.kind==="kit"?(m===38?21:m===36?10:12):I.damp?14:13,N=Math.max(2,Math.round(a.d*rate));for(let k=0;k<N;k++){const u=k/N;this.n.push({t:a.t+a.d*u+(k?(Math.random()-.5)*.012:0),e,m,v:(a.v+((a.v2===undefined?a.v:a.v2)-a.v)*u)*(k%2?.92:1),w,roll:1,last:k===N-1});}}
      else this.n.push({t:a.t,e,m,v:a.v,w,last:1});}
    this.n.sort((a,b)=>a.t-b.t);this.k=0;this.live=[];if(I.kind!=="kit")new Set(this.n.map(a=>a.m)).forEach(m=>this.v.pre[m]=buildPerc(I,this.v.env,this.v.q,m));}
  slot(m,t){const V=this.v,I=V.ins,S=V.slots;for(let s=0;s<I.pool;s++)if(S[s]&&S[s].m===m)return S[s];for(let s=0;s<I.pool;s++)if(!S[s]||!V.x.oIsOn(V.i,s))return S[s]=V.tune(s,m);
    let b=0,q=1e30;for(let s=0;s<I.pool;s++){const e=V.x.oLevel(V.i,s);if(e<q){q=e;b=s;}}return S[b]=V.tune(b,m);}
  block(t,n){
    const V=this.v,I=V.ins,o=this.opt,hu=o.human===undefined?1:o.human;
    if(this.stop){this.stop=0;V.slots.forEach(B=>B&&V.damp(B,14));}
    if((!this.n[this.k]||this.n[this.k].t-t>.03)&&!(V.alive>0)&&!this.rub&&this.ran){V.pm=0;return null;}this.ran=1;
    while(this.k<this.n.length&&this.n[this.k].t<t+n/V.e.sr){const a=this.n[this.k++],dyn=Math.max(0,Math.min(1,a.v)),hv=1+.08*(Math.random()-.5)*hu,j=()=>(Math.random()-.5)*hu;
      if(a.x){const H=I.kind==="kit"?hitOf(I,a.m):{r:.8,w:.004},B=I.kind==="kit"?V.slots[V.no[H.o]]:this.slot(a.m,t);V.damp(B,a.x==="rub"?0:H.sig||0);a.B=B;a.H=H;a.th=6.28*Math.random();if(this.rub&&this.rub.B!==B)V.x.oRub(V.i,this.rub.B.o,0,0,0,n*V.os);this.rub=a;this.lastO=B.o===undefined?V.no[H.o]:B.o;V.pm=1000;if(!I.kind)continue;continue;}
      if(I.kind==="kit"){const H=hitOf(I,a.m),B=V.slots[V.no[H.o]];if(H.sig!==undefined)V.damp(B,H.sig);else V.damp(B,0);const soft=a.roll&&B.plate?.12:Math.pow(4,a.w-.5)*1;V.hit(B,H.v[0]*Math.pow(H.v[1]/H.v[0],dyn)*hv*(a.roll?.7:1),{...H,K:H.K*soft},H.r||0,B.plate?6.28*Math.random():0,H.w);this.lastO=V.no[H.o];}
      else{const B=this.slot(a.m,t);V.damp(B,0);
        if(I.kettles)V.hit(B,.5*Math.pow(9,dyn)*hv*(a.roll?.75:1),{M:.032,K:1.1e6*Math.pow(8,a.w-.5),p:4},.74+.03*j(),0,.016-.008*a.w);
        else if(I.shell==="bell"){const D=B.D;V.hit(B,(.35+1.9*Math.pow(dyn,1.3))*hv,{M:.034*B.mass,K:2.2e11*Math.sqrt(.07*D)*Math.pow(30,a.w-.5),p:3},0,0,0);} // steel clapper; a low w wraps it in leather
        else if(I.shell==="gong")V.hit(B,(.4+3.4*Math.pow(dyn,1.2))*hv,{M:.07*Math.pow(B.mass,.8),K:3e7*Math.pow(14,a.w-.5)*Math.pow(B.D,.4),p:4},0,0,0); // padded mallet on the knob
        else{const S=I.stick;V.hit(B,S.v[0]*Math.pow(S.v[1]/S.v[0],dyn)*hv,{M:S.M,K:S.K*Math.pow(9,a.w-.5),p:S.p},I.pos?I.pos+.02*j():0,0,0);}
        this.lastO=B.o;this.live=this.live.filter(b=>b.m!==a.m);if(a.last)this.live.push(a);}
      V.pm=1000;}
    if(this.rub){const a=this.rub,u=Math.max(0,Math.min(1,(t-a.t)/(a.e-a.t))),v=a.v+((a.v2===undefined?a.v:a.v2)-a.v)*u,w=a.w+((a.w2===undefined?a.w:a.w2)-a.w)*u,B=a.B,M=n*V.os;
      if(t>=a.e){V.x.oRub(V.i,B.o,0,0,0,M);this.rub=null;}
      else{const ph=V.view(3),env=Math.min(1,(t-a.t)/.015+.05);if(!a.set||a.x==="rub"){a.set=1;const r=a.x==="bow"?(B.plate?.995:.55+.3*w):a.x==="rub"?.25+.6*w:.5;for(let j=0;j<B.L.length;j++)ph[B.i0+j]=B.phi(B.L[j],r,a.th+(a.x==="rub"?u*3:0),B.plate?.0012:.004);}
        if(a.x==="bow")V.x.oRub(V.i,B.o,(B.heads||B.key==="kettle"?.3:1.6)*Math.pow(14,v)*env,(.03+.17*w)*(1+.1*Math.sin(t*3)),0,M); // violin bow on the rim, or a rubber ball on the head
        else V.x.oRub(V.i,B.o,0,0,(B.plate?RUB.p:RUB.h)*Math.pow(30,v)*env*(.75+.5*Math.random()),M);} } // brush, fingertips, match
    if(I.damp)this.live=this.live.filter(a=>{if(t<a.e)return true;const B=V.slots.find(s=>s&&s.m===a.m);if(B)V.damp(B,16);return false;});else this.live=this.live.filter(a=>t<a.e);
    if(!this.live.length&&!this.n[this.k]&&!this.rub)V.pm=0;
    return V.run(n);
  }
  snap(){const V=this.v,I=V.ins,L=[];V.slots.forEach((B,s)=>{if(!B)return;const e=V.x.oLevel(V.i,s);if(e>0)L.push({m:B.m,k:I.kind==="kit"?Object.keys(V.no)[s]:"",lv:Math.max(0,Math.min(1,(10*Math.log10(e+1e-20)+95)/85))});});
    const B=V.slots[this.lastO];let q=null;if(B){const n=Math.min(B.heads?B.heads[0].L.length:B.L.length,30),A=V.view(0),D=V.view(1),X=V.view(8),Y=V.view(9),e=new Float32Array(n); // swing of each mode, from two neighbouring samples
      for(let j=0;j<n;j++){const k=B.i0+j,r=Math.sqrt(D[k]),c=Math.min(.9999999,A[k]/2/r),x=X[k],y=Y[k]*r;e[j]=Math.sqrt(Math.max(0,x*x+y*y-2*x*y*c)/(1-c*c));}
      q={f:Array.from(B.L.slice(0,n),l=>Math.round(l.f)),q:e,s:B.L.slice(0,n).map(l=>B.key==="bell"&&l.h!==undefined?[l.m,l.sn||0]:B.plate?[l.m,l.lam]:l.j?[l.m,l.j]:[l.n===undefined?-1:l.n]),kind:B.key==="bell"&&B.D?"bell":B.plate||B.D?"plate":B.heads||B.key==="kettle"?"head":B.key==="bar"?"bar":"list",o:I.kind==="kit"?Object.keys(V.no)[this.lastO]:"",m:B.m};}
    return {kind:"perc",L,q,hz:B&&B.m?mtof(B.m,this.opt.a4):0,r:V.restarts|0};}
}
Object.assign(INSTRUMENTS,PERC);
// modes of one drum, cymbal, bar or bell, for the display
function percModes(ins,o,key){if(ins.kind!=="kit")return buildPerc(ins,o,"high",key).L;const ks=(ins.objs||KIT)(o,"high"),s=ks[key]||ks.sd||ks.tt;if(s.shell)return shell(o,s.shell,s.D,"high").L;return s.heads?s.heads.flatMap((h,k)=>membrane({...o,ear:0},{...h,pair:1}).L.map(l=>({...l,head:k}))):s.plate?plate(o,s.plate,"high").L:partials(o,s.partials,s.f).L;}
