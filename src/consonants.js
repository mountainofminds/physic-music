// Teaches the tongue how each consonant bends the vowels around it: one posture and one share per consonant, searched until the resonances at the
// moment of opening come close to typical values of a male voice before i e a o u.  node consonants.js, then copy the values into PULL in voice.js
const fs=require('fs'),M=require('./vowels.js'),P=JSON.parse(fs.readFileSync(__dirname+'/vowels.json'));const Vs=['i','e','a','o','u'];
// lc ta tp ba bp th: which closure, slightly open
const G={
 T:{f2:[2000,1850,1620,1400,1420],f3:[2800,2680,2600,2550,2450],c:()=>[9,.22,.5,9,.6,2.4],near:[.70,.9,-.1,1.6,0,.25],w:.5},
 S:{f2:[1950,1850,1700,1600,1580],f3:[2550,2500,2450,2400,2350],c:()=>[.9,.25,1.1,9,.6,1.2],near:[.76,1.5,-.1,1.2,.6,.3],w:.75},
 l:{f2:[1720,1580,1380,1220,1200],f3:[2750,2700,2650,2600,2550],c:()=>[9,.35,.5,9,.6,2.4],near:[.62,.5,.1,2,0,.25],w:.5},
 r:{f2:[1550,1480,1330,1200,1180],f3:[2400,2400,2350,2300,2280],c:()=>[9,.35,.9,9,.6,2.4],near:[.55,.6,.1,1.8,.1,.25],w:.5},
 C:{f2:[2230,2180,2080,2000,2000],f3:[2900,2850,2780,2700,2700],c:()=>[9,9,.5,.25,.77,2.4],near:[.80,2,.05,2.4,0,.25],w:.85},
 m:{f2:[1950,1800,1080,760,740],f3:[2600,2450,2400,2350,2250],c:()=>[.3,9,.5,9,.6,2.4],near:[.6,.3,-.1,1.5,0,.25],w:.12}};
const SIG=[.08,.5,.3,.6,.2,.12];const out={};let R=11;const rnd=()=>(R=(R*16807)%2147483647)/2147483647;
const run=(v,q,w,c)=>{M.pose(P[v],[[q,w]],c);return M.formants(M.ring(),4).filter(f=>f>500);};
const near2=(F,a)=>F.reduce((b,f)=>Math.abs(Math.log(f/a))<Math.abs(Math.log(b/a))?f:b,F[0]||1);
if(require.main===module){M.open();for(const k in G){const g=G[k];const cost=(p,w)=>{let e=0;Vs.forEach((v,i)=>{const F=run(v,p,w,g.c(v));if(F.length<2){e+=5e3;return;}e+=1.2*(100*Math.log2(near2(F,g.f2[i])/g.f2[i]))**2+.5*(100*Math.log2(near2(F.filter(f=>f>near2(F,g.f2[i])+50),g.f3[i])/g.f3[i]))**2;});p.forEach((z,i)=>{e+=6*((z-g.near[i])/SIG[i])**2;});return e+20*((w-g.w)/.15)**2;};
  let best=1e9,bp=g.near,bw=g.w;for(let i=0;i<1400;i++){const s=i<250?1.5:Math.pow(.03,(i-250)/1150);const p=bp.map((z,j)=>z+SIG[j]*(rnd()+rnd()-1)*2*s);p[3]=Math.max(k==='S'?.8:1.3,p[3]);p[1]=Math.max(-.7,p[1]);p[4]=Math.max(0,p[4]);p[5]=Math.max(0,Math.min(.6,p[5]));const w=Math.max(.03,Math.min(1,bw+.2*(rnd()+rnd()-1)*s)),c=cost(p,w);if(c<best){best=c;bp=p;bw=w;}}
  out[k]=[...bp.map(z=>+z.toFixed(3)),+bw.toFixed(2)];console.log(k,'cost',best.toFixed(0),JSON.stringify(out[k]));Vs.forEach((v,i)=>{const F=run(v,bp,bw,g.c(v));console.log('   ',v,'want',g.f2[i],g.f3[i],'got',F.slice(0,3).map(f=>f.toFixed(0)).join(' '),'  without tongue:',run(v,bp,0,g.c(v)).slice(0,3).map(f=>f.toFixed(0)).join(' '));});}
 // k g ng: the back of the tongue closes where the vowel already holds it
 const f2=[2280,2120,1520,1050,980],f3=[2880,2650,2250,2250,2200];out.kp={};Vs.forEach((v,i)=>{let b=1e9,bb=0,bF;const lim={i:[.70,.80],e:[.66,.78],a:[.46,.68],o:[.44,.62],u:[.44,.62]}[v];for(let q=lim[0];q<=lim[1];q+=.01){const F=run(v,P[v],0,[9,9,.5,.22,q,2.4]);const n2=near2(F,f2[i]),n3=near2(F.filter(f=>f>n2+50),f3[i]),e=(Math.log2(n2/f2[i]))**2+.5*(Math.log2(n3/f3[i]))**2;if(e<b){b=e;bb=q;bF=F;}}out.kp[v]=+bb.toFixed(2);console.log('k',v,'want',f2[i],f3[i],'got',bF.slice(0,3).map(f=>f.toFixed(0)).join(' '),'place',bb.toFixed(2));});
 console.log(JSON.stringify(out));}
