// Teaches the player of a woodwind instrument: for every note, breath range and embouchure so that it speaks, in tune, from soft to loud.
// node tune.js floete,oboe [write]
const fs=require('fs');const F=__dirname+'/bores.json';const C=require('./load')(JSON.parse(fs.readFileSync(F)));const E=new C.Engine(new WebAssembly.Module(fs.readFileSync(__dirname+'/engine.wasm')),48000);
const env={t:20,rh:.5,P:101325,a4:440,ear:0,warm:.8,trigger:1};
for(const id of process.argv[2].split(',')){const I=C.INSTRUMENTS[id],PR={floete:[70,3600],blockfloete:[90,2600],klarinette:[2300,6500],oboe:[2800,11000],fagott:[1500,7000]}[id],TR={floete:[.35,2.6],blockfloete:[.6,1.6],klarinette:[.4,2.5],oboe:[.6,1.7],fagott:[.6,1.7]}[id],V=new C.Voice(E,0,id,env,'live'),tab=[];
 const sim=(m,pm,x)=>{const f0=C.mtof(m),n=Math.round(Math.max(26,18+2200/f0));V.reset(env);V.load(C.fingering(I,m).v);V.aim(f0);const L=[],fr=[];for(let k=0;k<n;k++){const o=V.process(480,k===0?pm*.8:pm,x);let q=0;for(let i=0;i<480;i++)q+=o[i]**2+o[1024+i]**2;L.push(10*Math.log10(q/960+1e-12)+94);if(k>=n-14)fr.push(V.freq);}
  const s=fr.sort((a,b)=>a-b),c=f=>f>0?1200*Math.log2(f/f0):9999,db=L.slice(-8).reduce((a,b)=>a+b)/8;return {c:c(s[7]),sp:c(s[12])-c(s[1]),db,on:L.findIndex(v=>v>db-6)*10,bad:V.restarts};};
 const solve=(m,pm,x0)=>{let x=x0,a=sim(m,pm,x);if(!(Math.abs(a.c)<260))return null;let y=Math.max(TR[0],Math.min(TR[1],a.c>0?x*.9:x*1.12)),b=sim(m,pm,y),sens=null;for(let i=0;i<7;i++){if(!(Math.abs(b.c)<260))return null;const g=(b.c-a.c)/Math.log2(y/x);if(!(Math.abs(g)>1))break;sens=g;if(Math.abs(b.c)<1.5)break;const z=Math.max(TR[0],Math.min(TR[1],y*Math.pow(2,-b.c/g)));if(z===y)break;x=y;a=b;y=z;b=sim(m,pm,y);}return {pm,x:y,sens,...b};};
 let guess=1;for(let m=I.lo;m<=I.hi;m++){const old=I.table[m-I.lo],good=[];let g0=guess;const G=[...Array(11).keys()].map(i=>PR[0]*Math.pow(PR[1]/PR[0],i/10));
  for(const pm of G){let s=null;for(const t of [good.length?good.at(-1).x:g0,1,old[0],old[1],.7,1.4]){s=solve(m,pm,t);if(s&&Math.abs(s.c)<7&&s.sp<14&&s.db>50&&!s.bad)break;s=null;}if(s)good.push(s);else if(good.length>=3)break;}
  if(!good.length){console.log(id,m,'NONE, keep',JSON.stringify(old));tab.push(old);continue;}
  // stay clear of both ends of the range
  let a=good.length>3?good[1]:good[0],b=good.length>4?good.at(-2):good.at(-1);const mid=good[good.length>>1];guess=mid.x;
  tab.push([+a.x.toFixed(4),+b.x.toFixed(4),Math.round(a.pm),Math.round(b.pm),+a.db.toFixed(1),+Math.max(b.db,a.db+.1).toFixed(1),Math.round(mid.sens||60),Math.min(60,mid.on)]);console.log(id,m,JSON.stringify(tab.at(-1)),good.length,good.map(s=>s.db.toFixed(0)).join(' '));}
 if(process.argv[3]==='write'){const B=JSON.parse(fs.readFileSync(F));B[id].table=tab;const lo=tab.map(r=>r[4]).sort((a,b)=>a-b),hi=tab.map(r=>r[5]).sort((a,b)=>a-b);B[id].range=[Math.round(lo[lo.length>>1]),Math.round(hi[hi.length>>1])];console.log('range',B[id].range);fs.writeFileSync(F,JSON.stringify(B));}}
