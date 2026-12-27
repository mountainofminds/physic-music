// ---------- the DJ layer: turns settings and moves into control voltages for fx.wasm ----------
const FXI={GL:0,GM:1,GH:2,DRV:3,DOUT:4,BIAS:5,LG:6,LK:7,LIN:8,POST:9,POUT:10,HG:11,HR:12,TMIX:13,T1:14,T2:15,T3:16,A1:17,A2:18,A3:19,FMIX:20,FDEL:21,FFB:22,CRATE:23,CBITS:24,CMIX:25,GAIN:26,ES:27,ET:28,EFB:29,EDMP:30,DRY:31,WID:32,LDRV:33,E1:34,E2:35,LOUT:36,DBYP:37};
// settings of one player. [name, neutral value, lowest, highest]. Any of them can also travel over time: auto:{cut:[[beat,value],[beat,value],[beat,value,0]]}, a third number 0 means jump instead of glide
const FXD={vol:[0,-60,24],low:[0,-60,24],mid:[0,-60,24],high:[0,-60,24],drive:[0,0,1],cut:[1,0,1],res:[0,0,1],env:[0,-1,1],dec:[.15,.01,4],hp:[0,0,1],grit:[0,0,1],crush:[0,0,1],talk:[0,0,1],vow:[.5,0,1],flange:[0,0,1],wob:[0,0,1],rate:[2,.0625,16],shape:[0,0,1],wvol:[0,0,1],wvow:[0,-1,1],glen:[.9,.05,1],cdec:[0,0,2],pump:[0,0,1],plen:[.8,.1,2],echo:[0,0,1],echoT:[.75,.0625,4],fb:[.45,0,.95],width:[1,0,2]};
const DJD={vol:[0,-60,12],low:[0,-60,12],mid:[0,-60,12],high:[0,-60,12],filt:[0,-1,1],res:[.35,0,1],echo:[0,0,1],echoT:[.75,.0625,4],fb:[.55,0,.95],dry:[1,0,1],loud:[0,-12,18],width:[1,0,2]};
const FXK=Object.keys(FXD),X_={};FXK.forEach((k,i)=>X_[k]=i);
const cutHz=x=>20*Math.pow(2,10*x),hzCut=f=>Math.log2(f/20)/10;
const lvl=d=>d<=-59?0:Math.pow(10,d/20);
// value of a moving setting at beat b
function along2(A,b,d,st){if(!A||!A.length)return d;let i=st&&st.i||0;if(i>=A.length||A[i][0]>b)i=0;while(i<A.length-1&&A[i+1][0]<=b)i++;if(st)st.i=i;const p=A[i],q=A[i+1];if(b<p[0])return d;if(!q||q[2]===0)return p[1];const u=(b-p[0])/(q[0]-p[0]||1),w=q[2]===2?u*u*(3-2*u):u;return p[1]+(q[1]-p[1])*w;}
const since2=(A,b)=>{let t=0;if(A)for(const p of A){if(p[0]>b)break;t=p[0];}return t;};
// seconds at every whole beat -> beat at a time
class BeatMap{constructor(T){this.T=T;this.i=0;}at(t){const T=this.T,n=T.length;let i=this.i;if(i>=n-1||T[i]>t)i=0;while(i<n-2&&T[i+1]<=t)i++;this.i=i;const d=T[i+1]-T[i]||.5;return i+(t-T[i])/d;}len(){const T=this.T,i=this.i;return T[i+1]-T[i]||.5;}}
// gate pattern: x or 1-9 = open, . or - = shut, _ = tied to the step before
function steps(p){const c=String(p||"").replace(/[\s|]/g,"").split(""),n=c.length,E=[];c.forEach((k,i)=>{if(k==="_"&&E.length){E[E.length-1].n++;return;}const v=k==="x"||k==="X"?1:k>="1"&&k<="9"?+k/9:0;if(v>0)E.push({i,n:1,v});else E.push({i,n:1,v:0});});const at=[];E.forEach((e,q)=>{for(let k=0;k<e.n;k++)at[e.i+k]=q;});return {n,E,at};}
const VOWS=[[310,790,2300],[440,860,2450],[725,1250,2600],[420,1900,2600],[290,2250,3050]]; // u o a e i, measured resonances of a man's mouth
class FxUnit{
  constructor(x,ch,sr){this.x=x;this.c=ch;this.sr=sr;this.dead=1;}
  config(d,soft){ // d: fx settings, T seconds per beat, notes [[t,v]…], keys [t…] strokes of the drum that pumps
    this.fx=d.fx;this.map=new BeatMap(d.T);this.N=d.notes||[];this.K=d.keys||[];this.lev=d.lev||1;const f=d.fx,a=f.auto||{},has=k=>f[k]!==undefined&&f[k]!==FXD[k][0]||a[k]&&a[k].length;this.st={};this.ni=0;this.ki=0;this.ci=0;
    this.ch=(f.chops&&f.chops.length?f.chops:f.chop?[[0,f.chop]]:[]).map(([b,p])=>[b,p?steps(p):null]);this.cs=f.cstep||.25;
    const lad=has("cut")||has("env")||has("wob");this.mask=(has("low")||has("mid")||has("high")?1:0)|(has("drive")?2:0)|(lad?4:0)|(has("grit")?8:0)|(has("hp")?16:0)|(has("crush")?32:0)|(has("talk")?64:0)|(has("flange")?128:0)|(has("echo")?256:0)|(has("width")?512:0);
    if(!soft){this.x.xReset(this.c);this.jump=1;}this.x.xOn(this.c,this.mask);this.prep();}
  // settings that never move are looked up once, only the travelling ones at every step
  get(k,b){const a=this.fx.auto&&this.fx.auto[k];return a&&a.length?along2(a,b,this.fx[k]===undefined?FXD[k][0]:this.fx[k],this.st[k]||(this.st[k]={})):this.fx[k]===undefined?FXD[k][0]:this.fx[k];}
  prep(){const v=this.v=[];FXK.forEach((k,i)=>v[i]=this.get(k,0));this.mv=FXK.map((k,i)=>i).filter(i=>{const a=this.fx.auto&&this.fx.auto[FXK[i]];return a&&a.length;});this.lb=-1;this.wm=this.fx.wob||this.fx.wvol||this.fx.wvow||this.mv.some(i=>/^w/.test(FXK[i])&&FXK[i]!=="width");this.gain=lvl(v[X_.vol]);this.stat=1;}
  control(t){const S=this,I=FXI,P=S.P&&S.P.buffer===S.x.memory.buffer?S.P:(S.P=new Float32Array(S.x.memory.buffer,S.x.xPar(S.c),48)),b=S.map.at(t),sr=S.sr,m=S.mask,v=S.v,bl=S.map.len(),first=S.stat;S.stat=0;
    let mvd=first;if(S.mv.length)for(const i of S.mv){const q=S.get(FXK[i],b);if(q!==v[i]){v[i]=q;mvd=1;}}
    // what sets off the filter envelope: a step of the gate, otherwise a note
    let gate=1,t0=-9,v0=.7;const ch=S.ch;
    if(ch.length){let ci=S.ci||0;if(ci>=ch.length||ch[ci][0]>b+1e-6)ci=0;while(ci<ch.length-1&&ch[ci+1][0]<=b+1e-6)ci++;S.ci=ci;const pat=ch[ci][0]<=b+1e-6?ch[ci][1]:null;
      if(pat&&pat.n){const cs=S.cs,per=pat.n*cs,k=Math.floor(b/per+1e-9),pos=(b-k*per)/cs,ei=pat.at[Math.min(pat.n-1,pos+1e-7|0)],e=pat.E[ei],dt=(b-k*per-e.i*cs)*bl;
        if(e.v>0){const gl=(e.n-1+v[X_.glen])*cs*bl,cd=v[X_.cdec];gate=e.v*Math.min(1,dt/.0025+.02)*(dt>gl?Math.max(0,1-(dt-gl)/.006):1)*(cd>0?Math.exp(-dt/cd):1);t0=t-dt;v0=e.v;}else{gate=0;t0=t-dt-.2;}}
      else S.noteAt(t);}
    if(!ch.length||t0===-9){const n=S.noteAt(t);if(n){t0=n[0];v0=n[1];}}
    let wo=0;if(S.wm){const A=S.fx.auto&&S.fx.auto.rate,ph=((b-since2(A,b))*v[X_.rate])%1,sh=v[X_.shape];wo=(1-sh)*(.5-.5*Math.cos(6.28319*ph))+sh*Math.pow(1-ph,1.4)*Math.min(1,ph/.03);}
    if(mvd){
      if(m&1){P[I.GL]=lvl(v[X_.low]);P[I.GM]=lvl(v[X_.mid]);P[I.GH]=lvl(v[X_.high]);P[I.E1]=Math.tan(Math.PI*200/sr);P[I.E2]=Math.tan(Math.PI*2600/sr);}
      if(m&2){const G=Math.pow(10,2.2*v[X_.drive]);P[I.DRV]=G;P[I.DOUT]=.3/Math.tanh(.3*G);P[I.BIAS]=0;}
      if(m&4){P[I.LK]=4.15*v[X_.res];P[I.LIN]=.7;P[I.LOUT]=1/.7;}
      if(m&8){const G=Math.pow(10,2.2*v[X_.grit]);P[I.POST]=G;P[I.POUT]=.3/Math.tanh(.3*G);}
      if(m&16){P[I.HG]=Math.tan(Math.PI*Math.min(cutHz(v[X_.hp]),sr*.4)/sr);P[I.HR]=1.1;}
      if(m&32){const c=v[X_.crush];P[I.CRATE]=c<.01?1:Math.min(1,.55*Math.pow(2,-4.2*c));P[I.CBITS]=Math.pow(2,11-7.5*c);P[I.CMIX]=Math.min(1,c*12);}
      if(m&512)P[I.WID]=v[X_.width];S.gain=lvl(v[X_.vol]);}
    if(m&4){const ev=v[X_.env],e=ev?(t-t0<.0015?(t-t0)/.0015:Math.exp(-(t-t0)/v[X_.dec])):0,c=Math.max(.2,Math.min(9.85,10*v[X_.cut]+8*ev*e*(.35+.65*v0)+7*v[X_.wob]*wo));P[I.LG]=Math.tan(Math.PI*Math.min(20*Math.pow(2,c),sr*.45)/(4*sr));}
    if(m&64&&(S.wm||mvd)){const u=Math.max(0,Math.min(.9999,v[X_.vow]+v[X_.wvow]*wo))*4,k=u|0,f=u-k;for(let j=0;j<3;j++)P[I.T1+j]=Math.tan(Math.PI*VOWS[k][j]*Math.pow(VOWS[k+1][j]/VOWS[k][j],f)/sr);P[I.TMIX]=v[X_.talk];P[I.A1]=2.6;P[I.A2]=2.6;P[I.A3]=1.7;}
    if(m&128){const u=.5-.5*Math.cos(6.28319*b/16);P[I.FMIX]=v[X_.flange];P[I.FDEL]=sr*(.0005+.0055*u*u);P[I.FFB]=.62;}
    let pu=1;const p=v[X_.pump];if(p>0&&S.K.length){const K=S.K;while(S.ki<K.length-1&&K[S.ki+1]<=t)S.ki++;if(S.ki&&K[S.ki]>t)S.ki=0;const d=t-K[S.ki];if(d>=0){const u=Math.min(1,d/(v[X_.plen]*bl));pu=1-p*(1-u*u*(3-2*u))*Math.min(1,d/.002);}}
    P[I.GAIN]=gate*pu*S.gain*(1-v[X_.wvol]*(1-wo));
    if(m&256){P[I.ES]=v[X_.echo];P[I.ET]=v[X_.echoT]*bl*sr;P[I.EFB]=v[X_.fb];P[I.EDMP]=.32;P[I.DRY]=1;}
    if(S.jump){S.jump=0;S.x.xJump(S.c);}}
  noteAt(t){const N=this.N;while(this.ni<N.length-1&&N[this.ni+1][0]<=t)this.ni++;if(this.ni&&N[this.ni][0]>t){this.ni=0;return this.noteAt(t);}return N.length&&N[this.ni][0]<=t?N[this.ni]:null;}
  // o: 1024 left + 1024 right, or null when the instrument is silent; returns the processed block or null
  run(t,o,n,out){const x=this.x,V=this.V&&this.V[0].buffer===x.memory.buffer?this.V:(this.V=[0,1].map(c=>new Float32Array(x.memory.buffer,x.xBuf(c),512)));if(!o){if(this.dead)return null;}else this.dead=0;const s=.055*this.lev;let peak=0;
    for(let a=0;a<n;a+=32){const m=Math.min(32,n-a);this.control(t+(a+m)/this.sr);if(o)for(let i=0;i<m;i++){V[0][i]=o[a+i]*s;V[1][i]=o[1024+a+i]*s;}else for(let i=0;i<m;i++)V[0][i]=V[1][i]=0;
      x.xProcess(this.c,m);for(let i=0;i<m;i++){out[a+i]=V[0][i]/s;out[1024+a+i]=V[1][i]/s;}}
    if(!o&&!x.xAlive(this.c))this.dead=1;return out;}
}
// the whole mix: isolator, one filter knob, echo, turntable, limiter
class Deck{
  constructor(x,sr){this.x=x;this.c=12;this.sr=sr;this.live={};this.pad=null;this.hand=null;this.rate=1;this.mode=0;x.xReset(12);this.mask=0;this.dj={};this.map=new BeatMap([0,.5,1]);this.jump=1;this.st={};this.sm={};}
  config(d){this.dj=d.dj||{};this.map=new BeatMap(d.T);this.pads=[...(this.dj.pads||[])].sort((a,b)=>a[0]-b[0]);this.st={};this.setMask(!!d.dj||this.mask);}
  setMask(on){const m=on?1|16|4096|256|512|1024|2048:0;if(m!==this.mask){this.mask=m;this.x.xOn(12,m);this.jump=1;}}
  get(k,b){const a=this.dj.auto&&this.dj.auto[k];return this.live[k]!==undefined?this.live[k]:along2(a,b,this.dj[k]===undefined?DJD[k][0]:this.dj[k],this.st[k]||(this.st[k]={}));}
  // moves by hand: a value, or null to let go
  set(k,v){if(v===null||v===undefined)delete this.live[k];else{this.live[k]=v;this.setMask(true);}}
  press(kind,arg){this.setMask(true);this.pad=kind?{kind,arg,t:this.now||0,by:1}:null;}
  touch(v){this.setMask(true);this.hand=v;}
  needle(t,b,dt){const x=this.x,bl=this.map.len(),sr=this.sr;let p=this.pad;if(!p&&this.on&&this.pads)for(const q of this.pads)if(b>=q[0]-1e-6&&b<q[0]+q[1]-1e-6)p={kind:q[2],arg:q[3],t:t-(b-q[0])*bl,q};
    const key=p?p.kind+(p.q?p.q[0]:"live"+p.t):"";let want=1;
    if(this.hand!==null&&this.hand!==undefined){if(this.mode!==2){x.ttMode(2,0,0);this.mode=2;}want=this.hand;this.rate+=(want-this.rate)*(1-Math.exp(-dt/.006));this.back=.22;}
    else if(p&&p.kind==="roll"){const L=Math.max(300,Math.round(p.arg*bl*sr));if(this.key!==key){x.ttMode(1,L,0);this.mode=1;this.L=L;}else if(L!==this.L){x.ttMode(3,L,0);this.L=L;}}
    else if(p&&(p.kind==="brake"||p.kind==="spin")){if(this.key!==key){x.ttMode(2,0,0);this.mode=2;this.rate=1;}const T=Math.max(.05,(p.arg||1)*bl),u=t-p.t; // motor off, the platter runs down against its bearing; or a hand throws it backwards
      if(p.kind==="brake")this.rate=Math.max(0,1.35*Math.exp(-u/(T/1.35))-.35);else this.rate=u<.05?1-7.5*u/.05:-6.5*Math.exp(-(u-.05)/(T*.45));}
    else if(p&&p.kind==="scratch"){if(this.key!==key){x.ttMode(2,0,0);this.mode=2;this.rate=1;}want=along2(p.arg,(t-p.t)/bl,1);this.rate+=(want-this.rate)*(1-Math.exp(-dt/.006));}
    else if(this.mode===2&&this.back>0){this.rate+=(1-this.rate)*(1-Math.exp(-dt/.06));this.back-=dt;} // the motor catches up, then the needle returns to the running music
    else if(this.mode){x.ttMode(0,0,0);this.mode=0;this.rate=1;}
    this.key=key;x.ttRate(this.rate);
    this.echo=p&&p.kind==="echo"?1:0;}
  control(t,dt){const I=FXI,S=this,b=S.map.at(t),sr=S.sr,P=S.P&&S.P.buffer===S.x.memory.buffer?S.P:(S.P=new Float32Array(S.x.memory.buffer,S.x.xPar(12),48)),k1=1-Math.exp(-dt/.012),g=k=>{const v=S.get(k,b),o=S.sm[k];return S.sm[k]=S.jump||o===undefined?v:o+(v-o)*k1;};S.now=t;S.needle(t,b,dt);
    P[I.GL]=lvl(g("low"));P[I.GM]=lvl(g("mid"));P[I.GH]=lvl(g("high"));P[I.E1]=Math.tan(Math.PI*200/sr);P[I.E2]=Math.tan(Math.PI*2600/sr);const f=g("filt"),q=g("res"),lp=Math.max(0,-f),hp=Math.max(0,f);
    P[I.LG]=Math.tan(Math.PI*Math.min(sr*.44,20000*Math.pow(2,-8.6*lp))/sr);P[I.LK]=1.414*(1-.86*q*Math.min(1,lp*4));P[I.DBYP]=Math.min(1,lp/.04);P[I.HG]=Math.tan(Math.PI*(8+20*(Math.pow(2,8.8*hp)-1))/sr);P[I.HR]=1.414*(1-.86*q*Math.min(1,hp*4));
    P[I.GAIN]=lvl(g("vol"));P[I.ES]=Math.max(g("echo"),S.echo);P[I.ET]=g("echoT")*S.map.len()*sr;P[I.EFB]=S.echo?Math.max(.78,g("fb")):g("fb");P[I.EDMP]=.4;P[I.DRY]=S.echo?0:g("dry");P[I.WID]=g("width");P[I.LDRV]=lvl(g("loud"));if(S.jump){S.jump=0;S.x.xJump(12);}}
  run(t,L,R,n){if(!this.mask){this.now=t;this.map.at(t);return;}const x=this.x,V=this.V&&this.V[0].buffer===x.memory.buffer?this.V:(this.V=[0,1].map(c=>new Float32Array(x.memory.buffer,x.xBuf(c),512)));
    for(let a=0;a<n;a+=32){const m=Math.min(32,n-a);this.control(t+(a+m)/this.sr,m/this.sr);for(let i=0;i<m;i++){V[0][i]=L[a+i];V[1][i]=R[a+i];}x.xProcess(12,m);for(let i=0;i<m;i++){L[a+i]=V[0][i];R[a+i]=V[1][i];}}}
}
const newFx=mod=>new WebAssembly.Instance(mod,{}).exports;
