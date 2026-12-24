// Plays every woodwind note alone, tongued and slurred into, soft to loud, and narrows its pressure range until it always speaks.
const fs=require('fs');const f=__dirname+'/bores.json',B=JSON.parse(fs.readFileSync(f));const C=require('./load')(B);const E=new C.Engine(new WebAssembly.Module(fs.readFileSync(__dirname+'/engine.wasm')),48000);
for(const id of process.argv[2].split(',')){const I=C.INSTRUMENTS[id];let rep='';
 const ok=(m,v,q)=>{for(const mode of[0,1,2,3]){if(mode===3&&m-1<I.lo)continue;if(mode===1&&m-2<I.lo||mode===2&&m+3>I.hi)continue;const V=new C.Voice(E,0,id,{t:20,rh:.5,P:101325,warm:.8,a4:443,trigger:1},q),n=mode===3?[{t:.1,d:.3,m:m-1,v},{t:.48,d:.4,m,v}]:mode?[{t:.1,d:.2,m:mode===1?m-2:m+3,v},{t:.3,d:.4,m,v,s:1}]:[{t:.1,d:.4,m,v}],x=n.at(-1);const P=new C.Player(V,n,{ear:.6,a4:443}),w=[];let e=0,r=0,k0=0;
   for(let i=0;i<(x.t+.4)*48000;i+=128){const b=P.block(i/48000,128),t=i/48000-x.t;if(t>.2&&t<.36){w.push(V.freq);k0++;if(b)for(let j=0;j<128;j++)e+=b[j]**2;}if(t>.06&&t<.09&&b){for(let j=0;j<128;j++)r+=b[j]**2;}}
   w.sort((a,b)=>a-b);const c=1200*Math.log2((w[w.length>>1]||1)/C.mtof(m,443));if(!(Math.abs(c)<30)||V.restarts||10*Math.log10(e/k0/128+1e-12)+94<54||r/11<e/k0/12)return false;}return true;};
 for(let m=I.lo;m<=I.hi;m++){const T=I.table[m-I.lo];let ch='';const o=T.slice();
  const mixr=(k,u)=>{T[k]=+(T[k]+(T[k?0:1]-T[k])*u).toFixed(4);T[2+k]=Math.round(T[2+k]*Math.pow(T[k?2:3]/T[2+k],u));T[4+k]=+(T[4+k]+(T[k?4:5]-T[4+k])*u).toFixed(1);};
  const both=v=>ok(m,v,'live')&&ok(m,v,'high');
  for(let i=0;i<6;i++){const s=both(-9),l=both(9);if(s&&l){if(both((T[4]+T[5]-2*I.range[0])/2/(I.range[1]-I.range[0])))break;}
   if(T[3]<=T[2]*1.02){const g=l?0:[.94,1.06,.88,1.13,.82,1.2][i];if(g){T[2]=Math.round(o[2]*g);T[3]=Math.round(o[3]*g);ch+='g'+g;}else break;}
   else{if(!s){mixr(0,.35);ch+='s';}if(!l||(s&&l)){mixr(1,.35);ch+='l';}}
   if(i===5)ch+='!';}
  if(ch)rep+=` ${m}:${ch}`;}
 console.log(id,rep);const A=JSON.parse(fs.readFileSync(f));A[id].table=I.table;fs.writeFileSync(f,JSON.stringify(A));}
