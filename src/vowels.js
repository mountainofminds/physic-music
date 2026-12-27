// Teaches tongue, jaw and lips the vowels: random search until the resonances of the tube match measured ones.  node vowels.js [write]
const fs=require('fs');const x=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(__dirname+'/engine.wasm')),{env:{}}).exports;const art=new Float32Array(x.memory.buffer,x.huArtPtr(),16);
// resonances of an adult male tract of 17.5 cm (Hz); sung central European vowels
const T={a:[725,1320,2600],A:[720,1370,2580],e:[390,2150,2650],E:[540,1800,2500],i:[285,2250,2950],I:[365,1900,2570],o:[400,740,2450],O:[520,900,2450],u:[310,720,2300],U:[390,900,2350],y:[290,1700,2150],Y:[370,1550,2200],2:[390,1480,2150],9:[510,1420,2250],"@":[450,1550,2530],6:[640,1390,2500]};
// the tube is tested as it is simulated: a click at the closed cords, then the spectrum of what leaves the lips
const N=4096,W48=48000,RE=new Float64Array(N),IM=new Float64Array(N);function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,cr=Math.cos(a),ci=Math.sin(a),h=l>>1;for(let i=0;i<n;i+=l){let wr=1,wi=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,x=re[q]*wr-im[q]*wi,y=re[q]*wi+im[q]*wr;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y;const t=wr*cr-wi*ci;wi=wr*ci+wi*cr;wr=t;}}}}
const outp=new Float32Array(x.memory.buffer,x.outPtr(),2048);
function open(L=17.5,rt=.5,ep=.45,wid=1,os=1,tb=[2.65,.28]){x.huInit(39,W48,os,353,L,rt,ep,wid,.014,1,1);if(tb)x.huTube(39,tb[0]*L/17.5,tb[1]);}
const FREE=[9,9,.5,9,.6,2.4];
// p: posture of the body, mix: [[posture,share],...] pulls it towards other postures, c: closures
function pose(p,mix,c){art.set([p[0],p[1],p[2],p[3],p[4],p[5]||0,1,...(c||FREE)]);x.huBody(39,1);for(const [q,w] of mix||[]){art.set([q[0],q[1],q[2],q[3],q[4],q[5]||0,1]);x.huBody(39,w);}art.set([p[0],p[1],p[2],p[3],p[4],p[5]||0,1,...(c||FREE)]);x.huMove(39,1);x.huShape(39);}
function ring(nose=0){x.huSet(39,0,1,0,0,nose,0,0,0);x.huSnapArea(39);x.huPulse(39,1000);const M=1200;for(let i=0;i<M;i+=128){const n=Math.min(128,M-i);x.huProcess(39,n);for(let k=0;k<n;k++)RE[i+k]=outp[k];}RE.fill(0,M);IM.fill(0);fft(RE,IM);const S=new Float64Array(520);for(let k=1;k<520;k++)S[k]=Math.log((RE[k]*RE[k]+IM[k]*IM[k])/(k*k)+1e-30);return S;}
function area(p,L,rt,ep,wid,os,tb,mix,c){open(L,rt,ep,wid,os,tb);pose(p,mix,c);return ring();}
const response=(S,f)=>S[Math.round(f*N/W48)];
function formants(S,M=5){const F=[];for(let k=19;k<518&&F.length<M;k++)if(S[k]>S[k-1]&&S[k]>=S[k+1]&&S[k]>S[Math.max(0,k-4)]+.03&&S[k]>S[Math.min(519,k+4)]+.03){const y0=S[k-1],y1=S[k],y2=S[k+1];F.push((k+.5*(y0-y2)/(y0-2*y1+y2))*W48/N);}return F;}
// how a mouth usually makes these vowels: place and degree of the tongue, jaw, lip opening, lips forward, voice box down. The search stays near these
const NEAR={a:[.28,1.4,.6,4,0,.2],A:[.28,1.4,.55,3.7,0,.2],e:[.76,1.9,.25,3,0,.25],E:[.74,1.1,.45,3.4,0,.25],i:[.81,2.5,.05,2.6,0,.25],I:[.78,1.7,.15,2.8,0,.25],o:[.42,1.9,-.1,.7,.6,.4],O:[.36,1.5,.2,1.2,.4,.35],u:[.55,2.2,-.2,.5,.9,.6],U:[.50,1.6,-.1,.6,.7,.45],y:[.80,2.2,0,.5,.7,.4],Y:[.77,1.4,.1,.6,.6,.4],2:[.76,1.6,.1,.6,.6,.4],9:[.72,.9,.3,1.2,.4,.35],"@":[.68,.5,.2,1.8,.1,.3],6:[.33,1,.35,2.6,0,.25]};
const SIG=[.07,.5,.3,.35,.2,.12],LO=[.12,-.6,-1.1,.42,0,-.1],HI=[.92,3.4,1.2,5.5,1.3,1.1];
module.exports={x,open,pose,ring,area,response,formants,T,NEAR};
if(require.main===module){const out={},W=[1.3,1.3,.6];let R=7;const rnd=()=>(R=(R*16807)%2147483647)/2147483647;
 for(const v in T){let best=1e9,bp=null;const near=NEAR[v],sg=SIG.map((z,i)=>i===3?z*near[3]:z),lam=+(process.argv[3]||6);open();const cost=p=>{pose(p);const F=formants(ring(),3);if(F.length<3)return 1e6;let e=0;T[v].forEach((t,i)=>{e+=W[i]*(100*Math.log2(F[i]/t))**2;});p.forEach((z,i)=>{e+=lam*((z-near[i])/sg[i])**2;});return e;};
  for(let k=0;k<2600;k++){const s=k<500?1.6:1.2*Math.pow(.015,(k-500)/2100),b=k<500?near:bp,p=b.map((z,i)=>Math.max(LO[i],Math.min(HI[i],z+sg[i]*(rnd()+rnd()-1)*2*s)));const c=cost(p);if(c<best){best=c;bp=p;}}
  out[v]=bp.map(z=>+z.toFixed(3));console.log(v.padEnd(2),'want',T[v].join(' ').padEnd(14),'got',formants(area(bp)).map(f=>f.toFixed(0)).join(' ').padEnd(25),JSON.stringify(out[v]),'cost',best.toFixed(0));}
 if(process.argv[2]==='write')fs.writeFileSync(__dirname+'/vowels.json',JSON.stringify(out));}
