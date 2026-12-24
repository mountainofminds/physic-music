// Nelder-Mead minimiser: f, start, step sizes, iterations
function nm(f,x0,st,it){const n=x0.length;let s=[[x0,f(x0)]];for(let i=0;i<n;i++){const x=x0.slice();x[i]+=st[i];s.push([x,f(x)]);}
 for(let k=0;k<it;k++){s.sort((a,b)=>a[1]-b[1]);const c=x0.map((_,i)=>{let q=0;for(let j=0;j<n;j++)q+=s[j][0][i];return q/n;}),w=s[n];
  const at=t=>{const x=c.map((v,i)=>v+t*(w[0][i]-v));return[x,f(x)];};let r=at(-1);
  if(r[1]<s[0][1]){const e=at(-2);s[n]=e[1]<r[1]?e:r;}else if(r[1]<s[n-1][1])s[n]=r;else{const q=at(r[1]<w[1]?-.5:.5);if(q[1]<Math.min(r[1],w[1]))s[n]=q;else for(let i=1;i<=n;i++){const x=s[i][0].map((v,j)=>s[0][0][j]+.5*(v-s[0][0][j]));s[i]=[x,f(x)];}}}
 s.sort((a,b)=>a[1]-b[1]);return s[0];}
module.exports=nm;
