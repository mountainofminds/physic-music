// Teaches tongue, jaw and lips the vowels: random search until the resonances of the tube match measured ones.  node vowels.js [write]
const fs=require('fs');const x=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(__dirname+'/engine.wasm')),{env:{}}).exports;const art=new Float32Array(x.memory.buffer,x.huArtPtr(),16);
// resonances of an adult male tract of 17.5 cm (Hz); sung central European vowels
const T={a:[700,1180,2550],A:[680,1080,2500],e:[390,2150,2650],E:[540,1800,2500],i:[285,2250,2950],I:[370,1950,2550],o:[400,740,2450],O:[520,900,2450],u:[310,720,2300],U:[390,900,2350],y:[290,1700,2150],Y:[370,1550,2200],2:[390,1480,2150],9:[510,1420,2250],"@":[480,1450,2450],6:[600,1300,2450]};
// the tube is tested as it is simulated: a click at the closed cords, then the spectrum of what leaves the lips
const N=4096,W48=48000,RE=new Float64Array(N),IM=new Float64Array(N);function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,cr=Math.cos(a),ci=Math.sin(a),h=l>>1;for(let i=0;i<n;i+=l){let wr=1,wi=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,x=re[q]*wr-im[q]*wi,y=re[q]*wi+im[q]*wr;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y;const t=wr*cr-wi*ci;wi=wr*ci+wi*cr;wr=t;}}}}
const outp=new Float32Array(x.memory.buffer,x.outPtr(),2048);
function area(p,L=17.5,rt=.5,ep=.45,wid=1,os=1,tb=[2.65,.28]){x.huInit(39,W48,os,353,L,rt,ep,wid,.014,1,1);if(tb)x.huTube(39,tb[0]*L/17.5,tb[1]);art.set([p[0],p[1],p[2],p[3],p[4],9,.5,9,.6,2.4,p[5]||0,1]);x.huShape(39);x.huSet(39,0,1,0,0,0,0,0,0);x.huSnapArea(39);x.huPulse(39,1000);const M=1200;for(let i=0;i<M;i+=128){const n=Math.min(128,M-i);x.huProcess(39,n);for(let k=0;k<n;k++)RE[i+k]=outp[k];}RE.fill(0,M);IM.fill(0);fft(RE,IM);const S=new Float64Array(520);for(let k=1;k<520;k++)S[k]=Math.log((RE[k]*RE[k]+IM[k]*IM[k])/(k*k)+1e-30);return S;}
const response=(S,f)=>S[Math.round(f*N/W48)];
function formants(S,M=5){const F=[];for(let k=19;k<518&&F.length<M;k++)if(S[k]>S[k-1]&&S[k]>=S[k+1]){const y0=S[k-1],y1=S[k],y2=S[k+1];F.push((k+.5*(y0-y2)/(y0-2*y1+y2))*W48/N);}return F;}
// where the tongue may be and how far the lips may open: [tongue from, to, lips from, to]
const LIM={a:[.2,.42,2.5,5],A:[.2,.42,2.5,5],e:[.62,.85,1.8,4],E:[.58,.8,2.2,4.5],i:[.66,.85,1.4,3.5],I:[.62,.82,1.6,4],o:[.28,.48,.3,1],O:[.24,.45,.6,2.2],u:[.3,.62,.12,.6],U:[.3,.6,.3,1],y:[.66,.85,.2,.7],Y:[.6,.82,.3,1],2:[.58,.82,.3,1.2],9:[.52,.78,.7,2.2],'@':[.45,.75,1,3],6:[.25,.55,1.6,4]};
module.exports={area,response,formants,T};
if(require.main===module){const out={},W=[1.3,1.3,.6],lo=[.12,-.6,-1.1,.12,0,-.2],hi=[.92,3.2,1.2,5,.9,1.2];let R=7;const rnd=()=>(R=(R*16807)%2147483647)/2147483647;
 for(const v in T){let best=1e9,bp=null;[lo[0],hi[0],lo[3],hi[3]]=LIM[v];const cost=p=>{const F=formants(area(p),3);if(F.length<3)return 1e6;let e=0;T[v].forEach((t,i)=>{e+=W[i]*(100*Math.log2(F[i]/t))**2;});return e+3*Math.max(0,p[1]-2)**2+2*p[5]**2+2*(p[2]-.1)**2;};
  for(let k=0;k<2600;k++){const s=k<900?1:.35*Math.pow(.02,(k-900)/1700),p=k<900?lo.map((a,i)=>a+(hi[i]-a)*rnd()):bp.map((b,i)=>Math.max(lo[i],Math.min(hi[i],b+(hi[i]-lo[i])*(rnd()+rnd()-1)*s)));const c=cost(p);if(c<best){best=c;bp=p;}}
  out[v]=bp.map(z=>+z.toFixed(3));console.log(v,'want',T[v].join(' '),'got',formants(area(bp)).map(f=>f.toFixed(0)).join(' '),JSON.stringify(out[v]));}
 if(process.argv[2]==='write')fs.writeFileSync(__dirname+'/vowels.json',JSON.stringify(out));}
