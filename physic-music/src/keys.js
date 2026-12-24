// ---------------------------------------------------------------- piano
// Values along the keyboard after Chaigne and Askenfelt (1994), Bensa et al. (2003) and Conklin (1996); between the listed notes they are interpolated.
const along=(T,m)=>{let i=0;while(i<T.length-2&&m>T[i+1][0])i++;const [a,x]=T[i],[b,y]=T[i+1],u=clamp01((m-a)/(b-a));return x>0&&y>0?x*Math.pow(y/x,u):x+(y-x)*u;};
const PNO={
  L:[[21,2.02],[36,1.80],[48,1.12],[60,.62],[72,.34],[84,.177],[96,.092],[108,.052]],       // speaking length (m)
  T:[[21,1300],[36,950],[48,800],[60,680],[96,740],[108,700]],                              // tension of one string (N)
  B:[[21,3.2e-4],[33,1.2e-4],[45,1.6e-4],[60,3.7e-4],[72,1.0e-3],[84,2.8e-3],[96,7.6e-3],[108,1.7e-2]], // stiffness: how far the partials are spread
  mh:[[21,.0112],[36,.0098],[60,.0089],[84,.0074],[108,.0050]],                              // hammer (kg)
  K:[[21,2.8e8],[36,6.5e8],[60,4.5e9],[84,1.4e11],[96,8e11],[108,2.5e12]],p:[[21,2.25],[36,2.3],[60,2.5],[84,2.85],[108,3.05]], // felt: F = K x^p
  xh:[[21,.122],[72,.118],[84,.092],[96,.066],[108,.055]],                                   // where the hammer hits
  s0:[[21,.24],[48,.50],[60,.95],[72,1.7],[84,3.4],[96,8.0],[108,17]],                       // first fall of the sound (1/s)
  b3:[[21,3.5e-5],[36,7.5e-5],[60,2.7e-4],[96,2.1e-3],[108,3.4e-3]],                         // inner friction, grows with the square of the wave number
  lv:[[21,0],[29,2],[36,0],[72,0],[84,6],[96,11],[108,15]],
  dm:[[21,9],[45,16],[60,26],[76,42],[89,55]]};                                              // damper (1/s)
const strings=m=>m<31?1:m<46?2:3;
// a tuner follows the partials of the strings: the octaves come out a little wide
const stretch=m=>{const d=(m-69)/39;return d>0?16*d*d*d+3*d:9*d*d*d+2*d;};
const pianoPitch=(m,a4)=>a4*Math.pow(2,(m-69)/12+stretch(m)/1200);
function pianoNote(m,a4,sr,q,wear,seed){
  const L=along(PNO.L,m),T=along(PNO.T,m),B=along(PNO.B,m),f1=pianoPitch(m,a4),f0=f1/Math.sqrt(1+B),mu=T/(4*L*L*f0*f0),n0=strings(m),R=seeded(977*m+13*seed+5),top=Math.min(q==="live"?9000:15000,.44*sr);for(let i=0;i<4;i++)R();
  const ns=n0===3?3:n0+1,tune=[],hp=[],b=[];for(let j=0;j<3;j++){const own=j<n0;tune.push(own?(j-(n0-1)/2)*(.22+.5*wear*wear*24)+gauss(R)*(.18+.25*wear+5*wear*wear):.35);hp.push(j<ns?(own?1/n0:.16/n0):0);b.push(j<ns?(own?1:.30):0);}
  const xh=along(PNO.xh,m),s0=along(PNO.s0,m),b3=along(PNO.b3,m),dm=along(PNO.dm,m),P=[];
  for(let n=1;n<=(q==="live"?84:160);n++){const f=n*f0*Math.sqrt(1+B*n*n);if(f>top)break;const beta=n*Math.PI/L;P.push({n,f,ph:Math.sin(n*Math.PI*xh)*Math.exp(-Math.pow(n*.010/L/2,2)*.5),inn:.22*s0+b3*beta*beta*.75+.0011*Math.sqrt(f),out:.78*s0*Math.exp(gauss(R)*.32-.05)/Math.max(1,n0*.96+.09),w:T*beta*(n&1?-1:1),da:dm*(.3+1.4*Math.pow(Math.sin(n*Math.PI*.105),2))*(1+.35*Math.min(3,f/1500))});}
  return {m,L,T,B,f0,mu,n0,ns,tune,hp,b,P,mh:along(PNO.mh,m),K:along(PNO.K,m)*n0,pe:along(PNO.p,m),z:(m-21)/87*6.95};}
// the soundboard: about one vibration mode every 20 Hz, more and more overlapped towards the treble
function pianoBoard(sr,q){const N=q==="live"?120:248,M=[];let f=52;const top=q==="live"?5200:8600,lin=20,f1=q==="live"?1100:2200;for(let k=0;k<N;k++){const R=seeded(20777+k*311),left=N-k,d=f<f1?lin:f*(Math.exp(Math.log(top/f)/left)-1);R();R();M.push({f,d,R});f+=d*(.55+.9*R());}
  return M.map(({f,d,R})=>{const eta=.044+.016*Math.min(1,f/3000),sg=Math.PI*f*eta,half=Math.sqrt(f/52)*(.4+1.1*R())*1.15,th=R()*6.283,wz=[];for(let z=0;z<8;z++)wz.push(Math.SQRT2*Math.cos(Math.PI*half*z/7+th));
    const rad=Math.pow(f,2)/(f*f+120*120)*Math.pow(1+Math.pow(f/1150,2),-.5)*f/1000,mass=2.3*Math.sqrt(20/Math.max(20,d))/(1+Math.pow(f/7000,2)),lean=.55*(R()*2-1),s1=R()<.5?-1:1,s2=R()<(f<500?1.1:f<1600?.86:.7)?s1:-s1;return {f,sg,wz,mass,l:s1*rad*(1-lean),r:s2*rad*(1+lean)};});}
const pboard={};
// a technician voices the hammers until neighbouring notes match: the board's answer at the first partials, averaged over both ears
function voicing(B,N){let s=0,w=0;for(const p of N.P.slice(0,6)){const a=Math.pow(p.n,-1.5),o=2*Math.PI*p.f;let lr=0,li=0,rr=0,ri=0;const z=Math.min(6.999,N.z),z0=Math.floor(z),u=z-z0;for(const b of B){const wj=2*Math.PI*b.f,x=wj*wj-o*o,y=2*b.sg*o,d=x*x+y*y,g=(b.wz[z0]*(1-u)+b.wz[z0+1]*u)*o/(b.mass*d)*PIANO.rad(b.f);lr+=b.l*g*y;li+=b.l*g*x;rr+=b.r*g*y;ri+=b.r*g*x;}s+=a*(lr*lr+li*li+rr*rr+ri*ri);w+=a;}return Math.sqrt(s/w);}
class PianoRig{
  constructor(eng,idx,insId,env,q){this.e=eng;this.i=idx;this.ins=INSTRUMENTS[insId];this.id=insId;this.q=q||"live";this.x=eng.x;this.pm=0;this.cur="";this.s=eng.key(idx,1)[0];this.dead=this.s===undefined;this.tab={};this.keys={};this.setEnv(env);}
  arr(f,n){return new Float32Array(this.x.memory.buffer,f,n);}
  setEnv(env){this.env=env;if(this.dead)return;const x=this.x,s=this.s,sr=this.e.sr,dt=1/sr,q=this.q;x.pnReset(s,dt,PIANO.dl);this.tab={};this.slotOf={};const wear=env.wear||0,seed=env.seed||0;
    const B=pboard[sr+q]||(pboard[sr+q]=pianoBoard(sr,q)),A=[...Array(12)].map((_,k)=>this.arr(x.pnBoard(s,k),256));B.forEach((b,i)=>{const e=Math.exp(-b.sg*dt),w=2*Math.PI*b.f*dt;A[0][i]=e*Math.cos(w);A[1][i]=e*Math.sin(w);A[2][i]=b.l*PIANO.rad(b.f);A[3][i]=b.r*PIANO.rad(b.f);for(let z=0;z<8;z++)A[4+z][i]=b.wz[z]*dt/b.mass;});
    // every string of the piano that is free to answer: the first partials of all notes
    const S=[],cap=q==="live"?176:440;for(let m=21;m<=108;m++){const N=this.note(m);N.P.slice(0,q==="live"?(m<72?2:1):(m<48?7:m<72?5:3)).forEach(p=>S.push({m,p,N}));}S.sort((a,b)=>a.m-b.m||a.p.n-b.p.n);const step=Math.max(1,S.length/cap),Y=[...Array(5)].map((_,k)=>this.arr(x.pnSym(s,k),480));let n=0;for(let j=0;j<S.length&&n<cap;j+=step,n++){const {m,p,N}=S[Math.floor(j)],f=p.f,sg=p.inn+p.out*N.n0*.6,e=Math.exp(-sg*dt),w=2*Math.PI*f*dt;Y[0][n]=e*Math.cos(w);Y[1][n]=e*Math.sin(w);Y[2][n]=1.6*p.out*dt/p.w*Math.sqrt(step);Y[3][n]=p.w*N.n0*.75*Math.sqrt(step);Y[4][n]=m>=90?0:Math.min(.5,p.da*dt);}
    const n4=n&~3;x.pnSizes(s,B.length&~3,n4);x.pnReset2&&0;this.view=B;const V=[];for(let m=21;m<=108;m++)V.push(Math.log(voicing(B,this.note(m))));this.vo=V.map((v,i)=>{let a=0,c=0;for(let j=0;j<V.length;j++){const g=Math.exp(-Math.pow((i-j)/7,2));a+=g*V[j];c+=g;}return Math.exp(.85*(a/c-v)+along(PNO.lv,i+21)*.1151);});}
  note(m,c){const k=c?m+"/"+c:m;return this.tab[k]||(this.tab[k]=pianoNote(m,(this.env.a4||440)*Math.pow(2,(c||0)/1200),this.e.sr,this.q,this.env.wear||0,this.env.seed||0));}
  slot(m){const x=this.x,s=this.s;for(let k=0;k<26;k++)if(x.pnOn(s,k)&&x.pnKey(s,k)===m)return k;for(let k=0;k<26;k++)if(!x.pnOn(s,k))return k;let b=0,e=1e30;for(let k=0;k<26;k++){const l=x.pnLevel(s,k)*(this.held&&this.held.has(k)?8:1);if(l<e){e=l;b=k;}}return b;}
  strike(m,v,c){const x=this.x,s=this.s,N=this.note(m,c),dt=1/this.e.sr,k=this.slot(m),n=N.P.length&~3||4,A=[...Array(13)].map((_,a)=>this.arr(x.pnArr(s,k,a),160)),soft=this.una?.8:1;
    x.pnNote(s,k,m,n,N.ns,N.mh,N.K*soft,N.pe,.045,N.z,...this.long(N));for(let j=0;j<3;j++)x.pnShare(s,k,j,N.hp[j],N.b[j]);
    for(let i=0;i<n;i++){const p=N.P[i]||{f:100,ph:0,inn:50,out:0,w:0,da:50};for(let j=0;j<3;j++){const f=p.f*Math.pow(2,(N.tune[j]+(j>=N.n0?.4*p.n%1:0))/1200),e=Math.exp(-(p.inn*(j>=N.n0?.8:1))*dt),w=2*Math.PI*f*dt;A[j][i]=e*Math.cos(w);A[3+j][i]=e*Math.sin(w);A[7+j][i]=dt/(N.mu*N.L/2*2*Math.PI*f);}A[6][i]=p.ph;A[10][i]=p.w*this.vo[m-21];A[11][i]=p.out*dt;A[12][i]=Math.min(.5,p.da*dt);}
    x.pnStrike(s,k,v,PIANO.knock*v*Math.pow(1.9,(60-m)/40));this.keys[k]=m;return k;}
  // speed of stretching waves in steel wire, wound strings are slower
  long(N){const f=(N.m<46?3300:5000)/(2*N.L),dt=1/this.e.sr,e=Math.exp(-14*dt);if(N.m>62||f>9000)return [0,0,0];return [e*Math.cos(2*Math.PI*f*dt),e*Math.sin(2*Math.PI*f*dt),PIANO.long*dt*2*Math.PI*f/N.T];}
}
// a player of the piano: hammer speed from loudness, keys held as written, the pedal from the list the musician layer made
class PianoPlayer extends RigPlayer{
  setNotes(notes){const I=this.v.ins;this.n=notes.map(a=>{let m=Math.round(a.m);while(m<I.lo)m+=12;while(m>I.hi)m-=12;return {t:a.t,e:a.t+a.d,m,v:a.v,c:Math.round(a.c||0),s:a.s,x:a.x,e0:a.e0};}).sort((a,b)=>a.t-b.t);this.k=0;this.live=[];this.kp=0;this.idle=9;}
  get dyn(){return this.live.length?this.live[this.live.length-1].v:.5;}
  seek(t){super.seek(t);this.kp=0;const p=this.opt.pedal||[];while(this.kp<p.length&&p[this.kp][0]<t)this.kp++;if(!this.v.dead)this.v.x.pnPedal(this.v.s,this.kp?p[this.kp-1][1]:0);this.v.pm=0;}
  block(t,n){const V=this.v;if(V.dead)return null;const x=V.x,s=V.s,sr=V.e.sr,te=t+n/sr;
    if(this.stop){this.stop=0;for(let k=0;k<26;k++)x.pnDamp(s,k,1);x.pnPedal(s,0);this.live=[];}
    if(!this.live.length&&V.pm<=0&&!(this.n[this.k]&&this.n[this.k].t<te)){return null;}
    const P=this.opt.pedal||[];while(this.kp<P.length&&P[this.kp][0]<te){x.pnPedal(s,P[this.kp][1]);V.ped=P[this.kp][1];this.kp++;}
    const o=V.e.out;let from=0;const run=to=>{if(to<=from)return;const m=to-from;x.pnProcess(s,m);if(from||to<n){this.buf=this.buf||new Float32Array(2048);this.buf.set(o.subarray(0,m),from);this.buf.set(o.subarray(1024,1024+m),1024+from);}from=to;};
    while(this.k<this.n.length&&this.n[this.k].t<te){const a=this.n[this.k++];if(a.t<t-.06)continue;run(Math.max(from,Math.min(n-1,Math.floor((a.t-t)*sr))));const h=.33*Math.pow(19,clamp01(a.v)),k=V.strike(a.m,h,a.c);this.live=this.live.filter(l=>l.k!==k);this.live.push({...a,k});this.note=a;}
    V.held=new Set(this.live.map(l=>l.k));this.live=this.live.filter(l=>{if(l.e>te)return true;if(l.m<90)x.pnDamp(s,l.k,1);return false;});
    const split=from>0;run(n);if(split){o.set(this.buf.subarray(0,n),0);o.set(this.buf.subarray(1024,1024+n),1024);}
    let on=0;for(let k=0;k<26;k++)on+=x.pnOn(s,k);V.pm=on||(x.pnBoardE(s)>1e-10?1:0);if(!isFinite(o[n-1])){V.restarts=(V.restarts||0)+1;V.setEnv(V.env);o.fill(0,0,n);o.fill(0,1024,1024+n);}return o;}
  get quiet(){return !this.live.length;}
  snap(){const V=this.v,x=V.x,s=V.s,K=[];if(V.dead)return {kind:"piano",keys:[],ped:0};for(let k=0;k<26;k++)if(x.pnOn(s,k))K.push([x.pnKey(s,k),x.pnLevel(s,k),this.live.some(l=>l.k===k)?1:0]);let b=null,e=0;for(const a of K)if(a[2]&&a[1]>e){e=a[1];b=a;}if(!b)for(const a of K)if(a[1]>e){e=a[1];b=a;}let sh=null;if(b){let k=0;while(x.pnKey(s,k)!==b[0]||!x.pnOn(s,k))k++;sh=[];const N=Math.min(24,x.pnGet(s,k,3));for(let i=0;i<=60;i++){let y=0;for(let m=0;m<N;m++)y+=x.pnString(s,k,m,0)*Math.sin((m+1)*Math.PI*i/60);sh.push(y);}}
    return {kind:"piano",keys:K,ped:V.ped||0,shape:sh,m:b?b[0]:0,L:b?along(PNO.L,b[0]):0};}
}
const PIANO={rad:f=>Math.sqrt((1+Math.pow(f/1400,2))/(1+Math.pow(f/150,2))),knock:2,long:.8,dl:2e-4};
FAMILIES.keys={name:"Keyboards",mats:["spruce"]};MATERIALS.spruce=MATERIALS.spruce||{name:"Spruce, steel and felt"};MATERIALS.tin={name:"Tin and lead"};
Object.assign(INSTRUMENTS,{klavier:{name:"Grand piano",rig:1,kind:"piano",family:"keys",fam:"keys",key:"C",angle:0,poly:true,lo:21,hi:108,mat:"spruce",mic:380}});
// ---------------------------------------------------------------- organ
// Stops. ft: speaking length written on the knob; sc: how much wider (+) or narrower (-) than the normal scale, in half tones; mw: mouth width as a share of the circumference;
// I: how briskly the jet crosses the mouth (Ising: 2 is calm, 3 nearly overblows); G: how far above its threshold the pipe is blown (gives edge to the tone); y0: jet sent a little past the lip; rk: mixture ranks
const STOPS={
  prin8:{name:"Principal 8'",ft:8,sc:0,mw:.25,I:2.2,G:4,y0:.35,g:0},
  ged8:{name:"Gedackt 8'",ft:8,sc:-1,mw:.25,I:1.9,G:3,y0:.1,stopped:1,g:-2},
  sal8:{name:"Salicional 8'",ft:8,sc:-7,mw:.25,I:2.6,G:7,y0:.5,g:-6},
  okt4:{name:"Octave 4'",ft:4,sc:-1,mw:.25,I:2.2,G:4,y0:.35,g:-2},
  fl4:{name:"Flute 4'",ft:4,sc:4,mw:.22,I:1.8,G:2.6,y0:.3,g:-4},
  okt2:{name:"Octave 2'",ft:2,sc:-1,mw:.25,I:2.2,G:4,y0:.35,g:-4},
  mix:{name:"Mixture 3 ranks",ft:1.3333,sc:-2,mw:.25,I:2.2,G:4,y0:.35,g:-8,rk:[[19,22,26],[15,19,22],[12,15,19],[8,12,15]]},
  sub16:{name:"Subbass 16'",ft:16,sc:-2,mw:.27,I:1.9,G:3,y0:.1,stopped:1,g:4},
  tromp8:{name:"Trumpet 8'",ft:8,reed:1,d0:.012,d1:.13,h0:.0011,wr:.013,fr:.95,lr:.9,rq:.10,pc:1.6,roll:.08,g:0},
  krumm8:{name:"Krummhorn 8'",ft:8,reed:1,cyl:1,d0:.026,h0:.0009,wr:.009,fr:1.12,rq:.10,pc:1.6,roll:.10,g:-2},
  prin16:{name:"Principal 16'",ft:16,sc:-1,mw:.25,I:2.2,G:4,y0:.35,g:0}};
// a brass tongue beats against its shallot; the resonator above it is a cone (trumpet) or a narrow cylinder (krummhorn)
function reedPipe(S,f,sr,env,cor,P0){const g=gas(env.t,env.rh,env.P,.0004),dt=1/sr,k=f/65.406,cyl=!!S.cyl,d0=S.d0*Math.pow(k,-.30),d1=cyl?d0:S.d1*Math.pow(k,-.55),A=Math.PI*d0*d0/4,a=d1/2,ft=f*Math.pow(2,-(cor||0)/1200),L=(cyl?g.c/(4*ft):g.c/(2*ft))*(S.lr||1),Le=L-.6*a,x0=cyl?1e9:Le*d0/(d1-d0),Zp=g.rho*g.c/A,X=Math.pow(a*sr/g.c,2),rb=(-1+Math.sqrt(1+4*X))/(2*X),at=3e-5*Math.sqrt(f)/Math.sqrt(d0*d1/4);
  return {reed:1,f,D:d1,L:Le,A,del:Math.max(6,2*Le/g.c*sr),Zp,rb,rg:Math.exp(-2*at*L)*.985,cw:cyl?0:dt*A/(g.rho*x0),h0:S.h0*Math.pow(k,-.55),om:2*Math.PI*ft*S.fr,rq:S.rq,Pc:P0*S.pc,Wr:S.wr*Math.pow(k,-.7),cl:S.h0*Math.pow(k,-.55)*S.roll,tk:.010*Math.pow(262/f,.3),use:.5,out:g.rho/(4*Math.PI*dt)};}
const PIPES=/*PIPES*/{};
const ORG={P0:700,sag:.05};
// one pipe, from its scale: every length in metres. cor: what the voicer changed when tuning it (cents)
function fluePipe(S,f,sr,env,cor,P0){
  const key=69+12*Math.log2(f/440),D=.1555*Math.pow(2,-(key-36-(S.sc||0))/16),a=D/2,A=Math.PI*a*a,g=gas(env.t,env.rh,env.P,.0004),dt=1/sr,mw=Math.PI*D*S.mw,h=.00095*Math.pow(D/.1555,.5),om=2*Math.PI*f,U0=Math.sqrt(2*P0/g.rho),Zp=g.rho*g.c/A,X=Math.pow(a*sr/g.c,2),rb=(-1+Math.sqrt(1+4*X))/(2*X),
    at=3e-5*Math.sqrt(f)/a,L=g.c/(f*(S.stopped?4:2)),loss=Math.exp(-2*at*L)*(S.stopped?.985:.997),fT=f*Math.pow(2,-(cor||0)/1200),dl=2.4*a,per=sr/fT/(S.stopped?2:1);
  // cut-up: a quarter of the mouth width in the bass; in the treble so low that jet and pipe stay in step. A long jet is thick when it arrives and follows fast ripples less
  let W=Math.pow(2*P0*h/(g.rho*S.I*S.I*f*f),1/3),js=.35;for(let i=0;i<6;i++){js=.35*h/(h+(S.thick||.08)*(1+Math.pow(110/f,1.6))*W);W=Math.min(W,Math.max(2.2*h,.5*U0/om*((S.phi||2.2)-2*Math.atan(om*h/(js*U0)))));}const Am=W*mw;
  const lp=S.stopped?.35:0,rb2=S.stopped?1/(1+lp):rb,own=(1-rb2)/rb2,dm=2*dl/g.c*sr; // the open end and the mouth make the tube sound longer
  const del=(4/Math.PI)*Math.sqrt(2*h*W),Rr=g.rho*om*om/(4*Math.PI*g.c)*2,Rin=Zp*((1-loss)+Math.pow(om*a/g.c,2)/2)/2+Rr,oj=js*U0/h,al=S.G*Rin*W*W*mw/(g.rho*del*om*h)*(1+Math.pow(om/oj,2));
  return {al,js,y0:S.y0,f,D,W,h,mw,A,Am,L,del:Math.max(4.2,per-own-dm-1),Zp,rb:rb2,rg:loss,Mm:g.rho*dl/(A*dt),Rr,Kv:.5*g.rho/Math.pow(.6*Am,2),gain:g.rho*(4/Math.PI)*Math.sqrt(2*h*W)/(Am*dt),tk:.010*Math.pow(262/f,.45),use:.6*mw*h*Math.sqrt(2*P0/g.rho)/.0035,out:g.rho/(4*Math.PI*dt)};}
const mulOf=(f,os)=>os>1?(f>3000?2:1):f>3000?4:f>900?2:1;
// builds one pipe in the engine. gl, gr: how loud it arrives at the two microphones
function pipe(x,i,S,f,sr,os,env,cor,gl,gr,P0){const mul=mulOf(f,os),p=(S.reed?reedPipe:fluePipe)(S,f,sr*mul,env,cor,P0);x.opClear(i);x.opTube(i,p.del,p.Zp,p.rb,p.rg,S.stopped?1:0,p.cw||0);if(S.reed)x.opReed(i,p.h0,p.om,p.rq,p.Pc,p.Wr,p.cl);else x.opJet(i,p.Mm,p.Rr,p.Kv,p.W,p.h,p.mw,p.al,p.y0,p.gain,p.js,.04,p.Am);x.opOut(i,S.reed?0:-p.out,S.stopped?0:p.out,gl,gr,p.tk,p.tk*1.3,p.use);x.opKick(i,S.kick===undefined?2:S.kick,mul,Math.max(1.8,Math.min(16,1.8*Math.pow(262/f,1.15))));return p;}
// what a player pulls when nobody chose the stops: louder music, more stops. Below: manual, pedal
const LADDER=[[.30,["ged8"],["sub16"]],[.42,["ged8","fl4"],["sub16"]],[.54,["ged8","sal8","prin8"],["sub16","ged8"]],[.66,["prin8","ged8","okt4"],["sub16","prin8"]],[.80,["prin8","ged8","okt4","okt2"],["sub16","prin16","prin8"]],[2,["prin8","okt4","okt2","mix","tromp8"],["sub16","prin16","prin8","okt4","tromp8"]]];
const ladder=(v,ped)=>LADDER.find(l=>v<l[0])[ped?2:1];
const pipeTab=(id,os,f,k)=>{const T=PIPES[id]&&PIPES[id][os];if(!T)return k?-20:0;const S=STOPS[id],m=69+12*Math.log2(f/440)-12*Math.log2(8/S.ft*(S.rk?4/3/1.5:1)),x=Math.max(0,Math.min(14.999,(m-36)/4)),i=Math.floor(x);return T[k][i]+(T[k][i+1]-T[k][i])*(x-i);};
// ranks of a stop for one key: frequency factors
const ranks=(id,m)=>{const S=STOPS[id];if(!S.rk)return [8/S.ft];const o=S.rk[Math.max(0,Math.min(3,Math.floor((m-36)/12)))];return o.map(d=>({8:2,12:3,15:4,19:6,22:8,26:12}[d]));};
class OrganRig{
  constructor(eng,idx,insId,env,q){this.e=eng;this.i=idx;this.ins=INSTRUMENTS[insId];this.id=insId;this.q=q||"live";this.x=eng.x;this.pm=0;this.cur="";this.s=eng.chest(idx,1)[0];this.dead=this.s===undefined;this.on=new Map();this.eng=eng;eng.pipes(idx);eng.pown[idx]=this;this.setEnv(env);}
  setEnv(env){this.env=env;if(this.dead)return;this.os=this.q==="live"?1:2;this.x.orReset(this.s,this.e.sr,this.os,ORG.P0,ORG.sag);for(const L of this.on.values())L.forEach(i=>{this.x.opClear(i);this.eng.pfree.push(i);});this.on.clear();}
  // one key with the stops that are drawn
  press(m,stops,c){const x=this.x,K=[],a4=this.env.a4||440,f0=a4*Math.pow(2,(m-69)/12+(c||0)/1200),ped=this.ins.ped;for(const id of stops){const S=STOPS[id];if(!S)continue;ranks(id,m).forEach((r,j)=>{const f=f0*r;if(f>8800||f<24)return;const key=id+":"+m+":"+j;let L=this.on.get(key);if(!L){const i=this.eng.pfree.pop();if(i===undefined)return;const os=this.os,side=(m%2?1:-1)*(j===1?-1:1),pan=side*(.12+.42*clamp01((78-m)/50))*(ped?1.15:1),lv=pipeTab(id,os,f,1),
          tilt=f<200?1.5*Math.log2(200/f)*.8:f>1500?-1.6*Math.log2(f/1500):0,g=Math.pow(10,(-20+S.g+tilt-lv)/20)*ORG.level;pipe(x,i,S,f,this.e.sr*os,os,{t:20,rh:.5,P:101325},pipeTab(id,os,f,0),g*Math.cos((pan+1)*.7854)*1.414,g*Math.sin((pan+1)*.7854)*1.414,ORG.P0);L=[i];L.f=f;this.on.set(key,L);}
        x.opKey(L[0],1,1/L.f);K.push(key);});}return K;}
  release(K){for(const key of K){const L=this.on.get(key);if(L)this.x.opKey(L[0],0,0);}}
  list(){const x=this.x,a=new Int32Array(x.memory.buffer,x.orList(),150);let n=0;for(const [k,L] of this.on){if(!x.opOn(L[0])){this.eng.pfree.push(L[0]);this.on.delete(k);continue;}a[n++]=L[0];}return n;}
}
class OrganPlayer extends RigPlayer{
  setNotes(notes){const I=this.v.ins;this.n=notes.map(a=>{let m=Math.round(a.m);while(m<I.lo)m+=12;while(m>I.hi)m-=12;return {t:a.t,e:a.t+Math.max(.03,a.d),m,v:a.v,c:Math.round(a.c||0)};}).sort((a,b)=>a.t-b.t);this.k=0;this.live=[];
    // the player changes the stops only where all fingers leave the keys, and not every moment
    let seg=[],end=-1,last=-1e9;const fix=()=>{if(!seg.length)return;const v=seg.reduce((s,n)=>s+n.v*(n.e-n.t),0)/seg.reduce((s,n)=>s+n.e-n.t,0),st=ladder(v,I.ped);seg.forEach(n=>n.st=st);};for(const n of this.n){if(seg.length&&n.t>end-.06&&n.t-last>5){fix();seg=[];}if(!seg.length)last=n.t;seg.push(n);end=Math.max(end,n.e);}fix();this.sw=.6;}
  get dyn(){return this.sw;}
  halt(){super.halt();}
  block(t,n){const V=this.v;if(V.dead)return null;const x=V.x,sr=V.e.sr,te=t+n/sr,o=V.e.out,S=this.opt.stops;
    if(this.stop){this.stop=0;for(const L of V.on.values())x.opKey(L[0],0,0);this.live=[];}
    // a key pressed again while the old note still sounds takes over
    this.live=this.live.filter(l=>{if(l.e>te)return true;V.release(l.K.filter(k=>!this.live.some(q=>q!==l&&q.e>te&&q.K.includes(k))));return false;});
    while(this.k<this.n.length&&this.n[this.k].t<te){const a=this.n[this.k++];if(a.t<t-.08&&a.e<te)continue;const st=S&&S.length?S:a.st;this.live.push({...a,K:V.press(a.m,st,a.c)});this.note=a;V.st=st;}
    if(!V.on.size){V.pm=0;return null;}V.pm=1;
    let v=0,w=0;for(const l of this.live){v+=l.v;w++;}if(w)this.sw+=((v/w)-this.sw)*(1-Math.exp(-n/sr/.25));x.orSwell(V.s,this.opt.box===0?1:clamp01((this.sw-.12)/.68));x.orTrem(V.s,this.opt.trem?.035:0,5.6);
    x.orProcess(V.s,n,V.list());if(!isFinite(o[n-1])){V.restarts=(V.restarts||0)+1;V.setEnv(V.env);o.fill(0,0,n);o.fill(0,1024,1024+n);}return o;}
  get quiet(){return !this.v.on.size;}
  snap(){const V=this.v,x=V.x,P=[];for(const [k,L] of V.on)P.push([L.f,x.opGet(L[0],0),k.split(":")[0]]);return {kind:"organ",keys:this.live.map(l=>l.m),stops:V.st||[],wind:V.dead?0:x.orGet(V.s,0),pipes:P,sw:V.dead?1:x.orGet(V.s,2)};}
}
ORG.level=1;
Object.assign(INSTRUMENTS,{orgel:{name:"Church organ",rig:1,kind:"organ",family:"keys",fam:"keys",key:"C",angle:0,poly:true,lo:36,hi:96,mat:"tin",mats:["tin"],mic:4},pedal:{name:"Church organ, pedals",rig:1,kind:"organ",ped:1,family:"keys",fam:"keys",key:"C",angle:0,poly:true,lo:36,hi:67,mat:"tin",mats:["tin"],mic:4}});
