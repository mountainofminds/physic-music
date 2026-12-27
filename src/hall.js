// The room. Seats on the stage, first reflections from the geometry of a box-shaped hall (image sources), late reverberation from volume, absorption and air.
const ROOMS={saal:{name:"Concert hall",V:16300,S:4240,box:[19,49,17.5],w:.12,fl:.45,a:[.25,.27,.29,.29,.29,.29],r:8.5},stube:{name:"Wirtshaus parlour",V:220,S:240,box:[8,9.5,2.9],w:.22,fl:.3,a:[.12,.16,.2,.24,.28,.32],r:4},heim:{name:"Rehearsal hall",V:900,S:620,box:[14,16,4],w:.28,fl:.3,a:[.15,.2,.28,.33,.36,.4],r:6},
  kirche:{name:"Baroque church",V:9500,S:3900,box:[20,36,13.2],w:.08,fl:.2,a:[.07,.08,.09,.1,.12,.15],r:10},club:{name:"Cellar club",V:900,S:760,box:[16,18,3.6],w:.45,fl:.35,a:[.22,.3,.42,.55,.6,.65],r:7},zelt:{name:"Beer tent",V:9000,S:3600,box:[30,50,6],w:.5,fl:.5,a:[.35,.4,.45,.5,.55,.6],r:12},open:{name:"Open air"}};
// metres behind the front of the stage, unless the player carries an own "dep"
const DEPTH={violinen:2.5,violine:2,bratschen:4.5,bratsche:3,celli:3,cello:2.5,baesse:7,kontrabass:6,gitarre:2.5,harfe:5.5,hackbrett:3,floete:7,blockfloete:5,oboe:7,klarinette:8.5,fagott:8.5,trompete:11,waldhorn:9.5,fluegel:9.5,tenorhorn:10,bariton:10.5,ftuba:11,btuba:11,didge:4,pauken:12.5,schlagwerk:11,clubkit:4,glocken:13,gongs:9,tamtam:10,glockenspiel:10,xylophon:10,vibraphon:10,marimba:9,klavier:3,orgel:14,pedal:14.5,sopran:9.5,alt:9.5,tenor:11,chorbass:11,kinder:8,solistin:2,solist:2};
const depthOf=t=>typeof t.dep==="number"?t.dep:DEPTH[t.ins]===undefined?5:DEPTH[t.ins],zoneOf=t=>(depthOf(t)<6.2?0:3)+(t.pan<-.27?0:t.pan>.27?2:1);
const ZONES=[[-.6,3.2],[0,3.2],[.6,3.2],[-.55,9.5],[0,9.5],[.55,9.5]];
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const bands=(R,air)=>{const m=air.map(x=>x/4.343),A=R.a.map((a,i)=>a*R.S+4*m[i]*R.V);return {A,T:A.map(a=>.161*R.V/a)};};
// first reflections for one zone of the stage, two microphones 40 cm apart
function earlyIR(R,zone,sr){const N=sr*.1|0,o=[new Float32Array(N),new Float32Array(N)];if(!R.V){o[0][sr*.006|0]=.3;o[1][sr*.0068|0]=.3;return o;}
  const [W,L,H]=R.box,[pan,dep]=ZONES[zone],my=Math.min(14,.62*L),d=Math.min(dep+2,.52*L),M=[W/2,my,Math.min(3.2,.7*H)],Sx=W/2+pan*Math.min(7,.38*W)*(.6+.05*dep),Sy=my-d,Sz=Math.min(1.3+(dep>8?.5:0),.5*H),r0=Math.hypot(Sx-M[0],Sy-M[1],Sz-M[2]),b=Math.sqrt(1-R.w),bf=Math.sqrt(1-R.fl),q=rnd(31+zone*977);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){const n=Math.abs(i)+Math.abs(j)+Math.abs(k);if(!n||n>4)continue;const x=(i%2?W-Sx:Sx)+i*W-M[0],y=(j%2?L-Sy:Sy)+j*L-M[1],z=(k%2?H-Sz:Sz)+k*H-M[2],r=Math.hypot(x,y,z),t=(r-r0)/343;if(t<=0||t>.092)continue;
    const fl=k<0?Math.ceil(-k/2):Math.floor(k/2),s=x/r,front=-y/r,g=r0/r*Math.pow(b,n-fl)*Math.pow(bf,fl)*(.62+.38*front)*(t>.06?(.092-t)/.032:1)*.8,p=Math.min(.8,.22*n),m=n>1?3:1;
    for(let c=0;c<2;c++)for(let e=0;e<m;e++){const at=Math.round((t+(c?-1:1)*s*.0006+(e?(q()-.5)*.0035:0))*sr),a=g/Math.sqrt(m)*Math.cos(((c?-1:1)*s+1)*.7854)*1.2*(e&&q()<.5?-1:1);let h=1-p;for(let u=0;u<14&&at+u<N;u++){if(at+u>=0)o[c][at+u]+=a*h;h*=p;}}}
  return o;}
// late reverberation: noise in six bands, each dying away with its own time
function lateIR(R,air,sr){if(!R.V)return {b:[new Float32Array(16),new Float32Array(16)],t60:0};const {A,T}=bands(R,air),F=[125,250,500,1000,2000,4000],N=sr*Math.min(5,Math.max(...T)*1.05)|0,t0=Math.min(.045,R.V/R.S/343*3.2),ramp=Math.min(.05,t0*1.1+.006),b=[];
  for(let c=0;c<2;c++){const o=new Float32Array(N),R1=rnd(1234567+c*7654321);F.forEach((f,i)=>{const g=Math.sqrt(16*Math.PI*R.r*R.r/A[i])/Math.sqrt(sr*T[i]/13.8)*(i===5?1.6:1.25),Q=i===5?.7:1.41,w=2*Math.PI*f/sr,al=Math.sin(w)/(2*Q),a0=1+al,b0=al/a0,a1=-2*Math.cos(w)/a0,a2=(1-al)/a0,k=Math.exp(-6.908/(T[i]*sr)),st=t0*.5*sr|0,nrm=Math.sqrt(sr/(Math.PI*f/Q))*.8*Math.sqrt(f/Q/sr*2);let x1=0,x2=0,y1=0,y2=0,env=1;
      for(let n=st;n<N;n++){const x=(R1()*2-1)*1.732,y=b0*(x-x2)-a1*y1-a2*y2,u=(n-st)/(sr*ramp);x2=x1;x1=x;y2=y1;y1=y;o[n]+=y*g*env*nrm*(u<1?u*u*(3-2*u):1);env*=k;}});b.push(o);}
  return {b,t60:T[3]};}
// far players excite the hall as much as near ones, but their direct sound is weaker: more hall for the back of the stage
const roomOf=t=>typeof t.room==="number"?t.room:1,sendOf=t=>roomOf(t)*Math.pow((depthOf(t)+5)/12,.6),EARLY=.75,LATE=.52;
if(typeof module!=="undefined")module.exports={ROOMS,DEPTH,depthOf,zoneOf,ZONES,earlyIR,lateIR,sendOf,roomOf,bands,EARLY,LATE};
