"use strict";
const C=coreFactory(),INS=C.INSTRUMENTS,$=id=>document.getElementById(id),NN=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"],nname=m=>NN[m%12]+(Math.floor(m/12)-1);
const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
const ROOMS={open:{name:"Open air"},stube:{name:"Wirtshaus parlour",V:220,S:240,a:[.12,.16,.2,.24,.28,.32],r:4,d:[9,7,3.2]},heim:{name:"Rehearsal hall",V:900,S:620,a:[.15,.2,.28,.33,.36,.4],r:6,d:[15,10,6]},zelt:{name:"Beer tent",V:9000,S:3600,a:[.35,.4,.45,.5,.55,.6],r:12,d:[50,22,8]},kirche:{name:"Baroque church",V:9500,S:3900,a:[.07,.08,.09,.1,.12,.15],r:12,d:[42,16,14]}};
const DEF={t:20,rh:50,alt:300,warm:80,ear:60,a4:443,trigger:true,wall:1,room:"heim",wet:100};
let S={score:SCORES.stille(),key:"stille",env:{...DEF}},sel=0,noteSel=-1,undo=[],ac=null,node=null,mix=null,playing=false,posT=0,live=[],starting=false;
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function say(t,ms){$("msg").textContent=t;$("msg").hidden=false;clearTimeout(say.h);say.h=setTimeout(()=>$("msg").hidden=true,ms||6000);}
const copy=o=>JSON.parse(JSON.stringify(o));
function push(){undo.push(JSON.stringify(S.score));if(undo.length>60)undo.shift();$("undo").disabled=false;}
function store(){try{localStorage.setItem("blech1",JSON.stringify({score:S.score,key:S.key,env:S.env}));}catch(e){}}
// ---------- time ----------
function secMap(){const s=S.score,k=s.bpm/((s.tempos&&s.tempos[0].bpm)||s.bpm),T=(s.tempos||[{b:0,bpm:s.bpm}]).map(t=>({b:t.b,bpm:t.bpm*(s.tempos?k:1)}));if(T[0].b>0)T.unshift({b:0,bpm:T[0].bpm});
  let a=0;for(let i=0;i<T.length;i++){T[i].t=a;if(i+1<T.length)a+=(T[i+1].b-T[i].b)*60/T[i].bpm;}
  return {sec(b){let i=T.length-1;while(i>0&&T[i].b>b)i--;return T[i].t+(b-T[i].b)*60/T[i].bpm;},beat(t){let i=T.length-1;while(i>0&&T[i].t>t)i--;return T[i].b+(t-T[i].t)*T[i].bpm/60;}};}
const LEAD=.12;
function dur(){const M=secMap();let e=0;for(const t of S.score.tracks)for(const n of t.notes)e=Math.max(e,M.sec(n.b+n.d));return e+LEAD;}
const pressure=()=>101325*Math.pow(1-2.25577e-5*S.env.alt,5.25588);
function envOf(tr){const e=S.env;return {t:e.t,rh:e.rh/100,P:pressure(),warm:e.warm/100,mat:tr.mat||"yellow",wall:e.wall,a4:e.a4,trigger:e.trigger?1:0};}
const optOf=()=>({ear:S.env.ear/100,a4:S.env.a4});
function voiceData(tr,M){M=M||secMap();const ns=[...tr.notes].sort((a,b)=>a.b-b.b).map(n=>{const t=M.sec(n.b)+LEAD;return {t,d:M.sec(n.b+n.d)+LEAD-t,m:n.m,v:n.v,s:n.s};});
  for(let i=0;i<ns.length-1;i++){const gap=ns[i+1].t-(ns[i].t+ns[i].d);if(gap<.04&&!ns[i+1].s)ns[i].d=Math.max(ns[i].d*.5,ns[i+1].t-ns[i].t-.05);} // tonguing gap
  return {ins:tr.ins,env:envOf(tr),opt:optOf(),notes:ns};}
// ---------- room ----------
function roomIR(ctx,key){const e=S.env,R=ROOMS[key],sr=ctx.sampleRate,F=[125,250,500,1000,2000,4000],P=pressure();
  if(!R.V){const b=ctx.createBuffer(2,sr*.1|0,sr);b.getChannelData(0)[sr*.006|0]=.35;b.getChannelData(1)[sr*.0068|0]=.35;return {b,t60:0};}
  const m=F.map(f=>C.airAbs(f,e.t,e.rh/100,P)/4.343),A=R.a.map((a,i)=>a*R.S+4*m[i]*R.V),T=A.map(a=>.161*R.V/a),L=Math.min(5,Math.max(...T)*1.05),N=sr*L|0,b=ctx.createBuffer(2,N,sr),t0=R.V/R.S/343*2;
  for(let c=0;c<2;c++){const o=b.getChannelData(c);
    F.forEach((f,i)=>{const g=Math.sqrt(16*Math.PI*R.r*R.r/A[i])/Math.sqrt(sr*T[i]/13.8)*(i===5?1.6:1.25);const w=2*Math.PI*f/sr,al=Math.sin(w)/(2*(i===5?.7:1.41)),a0=1+al,b0=al/a0,a1=-2*Math.cos(w)/a0,a2=(1-al)/a0;let x1=0,x2=0,y1=0,y2=0;const k=Math.exp(-6.908/(T[i]*sr)),st=t0*sr|0;let env=1;const nrm=Math.sqrt(sr/(Math.PI*f/(i===5?.7:1.41)))*.8*Math.sqrt(f/(i===5?.7:1.41)/sr*2);
      for(let n=st;n<N;n++){const x=(Math.random()*2-1)*1.732;const y=b0*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;o[n]+=y*g*env*nrm*Math.min(1,(n-st)/(sr*.012));env*=k;}});
    const D=R.d;[[D[0]*.7,.7],[D[1]*.62,.7],[D[1]*.8+1,.65],[D[2]*1.1,.75],[D[0]*1.1,.55],[D[2]*1.5+3,.5]].forEach(([x,g],i)=>{const n=(x/343+c*.0004*(i%2?1:-1)+.002*i)*sr|0;if(n>0&&n<N)o[n]+=g*R.r/(R.r+x)*(1-R.a[3])*(c^i&1?1:.7);});}
  return {b,t60:T[3]};}
function buildMix(ctx,out,nt){const m={g:[],p:[]},cv=ctx.createConvolver(),wet=ctx.createGain(),bus=ctx.createGain();cv.normalize=false;m.cv=cv;m.wet=wet;m.bus=bus;bus.connect(out);cv.connect(wet);wet.connect(out);
  for(let i=0;i<nt;i++){const g=ctx.createGain(),p=ctx.createStereoPanner();g.connect(p);p.connect(bus);p.connect(cv);m.g.push(g);m.p.push(p);}return m;}
let lastRoom="";
function setMix(m,ctx,final){const T=S.score.tracks,solo=T.some(t=>t.solo),R=ROOMS[S.env.room];m.g.forEach((g,i)=>{const t=T[i],v=i===8?.9:t&&!t.mute&&(!solo||t.solo)?t.gain:0;g.gain.value=v;m.p[i].pan.value=t?t.pan*.85:0;});
  m.wet.gain.value=S.env.wet/100*(R.V?.55:1);m.bus.gain.value=1;const k=[S.env.room,S.env.t,S.env.rh,S.env.alt].join();if(final||k!==lastRoom){const r=roomIR(ctx,S.env.room);m.cv.buffer=r.b;m.t60=r.t60;if(!final){lastRoom=k;}}}
// ---------- live engine ----------
async function boot(){if(node)return true;if(!window.AudioContext||!window.AudioWorkletNode){say("This browser cannot play live. The render tab still works.");return false;}
  try{ac=new AudioContext({sampleRate:48000,latencyHint:"playback"});}catch(e){ac=new AudioContext();}
  const src=`(${workletMain})(${coreFactory})`;
  try{if(!ac.audioWorklet)throw new Error("it needs an https address.");try{await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([src],{type:"text/javascript"})));}
    catch(e){await ac.audioWorklet.addModule("data:text/javascript;charset=utf-8,"+encodeURIComponent(src));}/* opened as a local file */node=new AudioWorkletNode(ac,"blech",{numberOfInputs:0,numberOfOutputs:9,outputChannelCount:Array(9).fill(1),processorOptions:{wasm:WASM}});}catch(e){say("The live engine could not start: "+e.message);ac=null;return false;}
  const mg=ac.createGain(),li=ac.createDynamicsCompressor();mg.gain.value=.055;li.threshold.value=-8;li.ratio.value=14;li.attack.value=.003;li.release.value=.15;li.knee.value=6;mg.connect(li);li.connect(ac.destination);
  mix=buildMix(ac,mg,9);for(let i=0;i<9;i++)node.connect(mix.g[i],i);setMix(mix,ac);node.port.onmessage=e=>onAudio(e.data);node.onprocessorerror=()=>say("The live engine stopped. Reload the page to restart it.");sendTracks();return true;}
function sendTracks(){if(!node)return;const M=secMap();node.port.postMessage({k:"tracks",tracks:S.score.tracks.map(t=>voiceData(t,M))});}
function sendEnv(){if(!node)return;node.port.postMessage({k:"env",tracks:S.score.tracks.map(t=>({env:envOf(t),opt:optOf()}))});}
let warned=false;
function onAudio(m){
  if(m.k==="t"){if(m.on)posT=m.t;if(m.load>.85&&!warned&&playing){warned=true;say("This device is too slow to play this many instruments live. Mute some, or use the Render tab.",9000);}}
  else if(m.k==="field"){m.at=performance.now();live[m.i===8?sel:m.i]=m;}
  else if(m.k==="end"){playing=false;posT=0;ui();}}
async function toggle(){if(starting)return;starting=true;try{if(!await boot())return;await ac.resume();if(playing){playing=false;node.port.postMessage({k:"stop"});}else{$("aud").pause();const D=dur();if(posT>=D-.05)posT=0;playing=true;node.port.postMessage({k:"play",t:posT,end:D+.6});}}finally{starting=false;ui();}}
function restart(){if(!node)return;const was=playing;node.port.postMessage({k:"stop"});sendTracks();if(was)node.port.postMessage({k:"play",t:posT,end:dur()+.6});}
let rsT;function later(){clearTimeout(rsT);rsT=setTimeout(restart,playing?250:30);store();stale();}
async function audition(notes,tr){if(!await boot())return;await ac.resume();const e=notes[notes.length-1];node.port.postMessage({k:"audition",d:{ins:tr.ins,env:envOf(tr),opt:optOf(),notes},end:e.t+e.d+.4});}
// ---------- stage ----------
function shape(tr,v){const I=INS[tr.ins],o=envOf(tr),Ls=C.lengths(I,o),Lv=C.loopLen(I,v||[],o),L=Ls.A+Lv+Ls.B;return {I,Ls,Lv,L,r:x=>C.radiusAt(I,Ls,Lv,Math.min(L-1e-6,x))};}
const cvs=(c)=>{const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}const g=c.getContext("2d");g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return [g,w,h];};
let COL={};function colors(){for(const k of["paper","sheet","ink","soft","line","brass","brassfill","hi","lo","loden"])COL[k]=css("--"+k);COL.rh=hex(COL.hi);COL.rl=hex(COL.lo);COL.rs=hex(COL.sheet);}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function pcol(p){const s=Math.max(-1,Math.min(1,Math.sign(p)*Math.pow(Math.abs(p)/3500,.45))),a=Math.abs(s),t=s>0?COL.rh:COL.rl;return `rgb(${COL.rs.map((c,i)=>Math.round(c+(t[i]-c)*a)).join()})`;}
function drawBore(g,sh,x0,cy,sx,sy,f,minr){const n=110,L=sh.L,R=x=>Math.max(minr,sh.r(x)*sy);
  if(f)for(let k=0;k<n;k++){const a=k/n*L,b=(k+1)/n*L,r=R((a+b)/2);g.fillStyle=pcol(f[k]);g.fillRect(x0+a*sx,cy-r,(b-a)*sx+.7,2*r);}
  const N=Math.max(120,L*sx|0);g.beginPath();for(const s of[-1,1]){for(let i=0;i<=N;i++){const x=i/N*L,y=cy+s*R(x);i?g.lineTo(x0+x*sx,y):g.moveTo(x0+x*sx,y);}}g.strokeStyle=COL.brass;g.lineWidth=1.6;g.stroke();
  // valve block
  g.fillStyle=COL.ink;const vx=x0+sh.Ls.A*sx;g.fillRect(vx-1,cy-R(sh.Ls.A)-5,Math.max(2,sh.Lv*sx+2),2.5);}
function stage(){const st=$("stage");st.textContent="";S.score.tracks.forEach((t,i)=>{const b=document.createElement("button");b.className="row";b.setAttribute("aria-pressed",i===sel);b.innerHTML='<span class="cap"><b></b><span class="now"></span></span><canvas aria-hidden="true"></canvas>';b.querySelector("b").textContent=INS[t.ins].name+(t.mute?" (muted)":t.solo?" (solo)":"");b.onclick=()=>{sel=i;noteSel=-1;ui();fitRoll();};st.append(b);});}

function frame(){requestAnimationFrame(frame);const now=performance.now();if(document.hidden)return;
  if(playing||now-frame.last>400||frame.dirty){}else return;if(now-frame.last<(reduced?200:32))return;frame.last=now;frame.dirty=false;const maxL=Math.max(2.2,...S.score.tracks.map(t=>INS[t.ins].Leff*1.36));
  document.querySelectorAll(".row").forEach((b,i)=>{const t=S.score.tracks[i];if(!t)return;const m=live[i],ok=m&&now-m.at<220,[g,w,h]=cvs(b.querySelector("canvas"));const sh=shape(t,ok&&m.v?m.v.split("").map(Number):[]);const sx=(w-16)/maxL;drawBore(g,sh,8,h/2,sx,Math.min(sx*2,h/2/.232),ok?m.f:null,1.6);
    let s="";if(ok&&m.hz>0){const x=69+12*Math.log2(m.hz/S.env.a4),n=Math.round(x),c=Math.round((x-n)*100);s=nname(n)+(c<0?" −":" +")+Math.abs(c)+" ct, "+(m.pm/1000).toFixed(1)+" kPa";}const e=b.querySelector(".now");if(e.textContent!==s)e.textContent=s;});
  if(!$("p-ins").hidden)drawBig(now);if(!$("p-score").hidden)drawRoll();
  const D=dur();if(!frame.seek){$("pos").value=posT/D;}$("pos").setAttribute("aria-valuetext",fmt(posT));$("time").textContent=fmt(posT)+" / "+fmt(D);}
frame.last=0;const fmt=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
let impC={key:""};
function drawBig(now){const t=S.score.tracks[sel];if(!t)return;const m=live[sel],ok=m&&now-m.at<220,v=ok&&m.v?m.v.split("").map(Number):[],sh=shape(t,v),I=sh.I;
  {const [g,w,h]=cvs($("big"));const sx=(w-28)/(sh.L*1.0),bell=sh.r(sh.L);const sy=(h/2-16)/bell;drawBore(g,sh,14,h/2,sx,sy,ok?m.f:null,2);
   g.fillStyle=COL.ink;const gap=ok?Math.max(0,m.h)*4e3:2;g.fillRect(4,h/2-gap/2-14,8,14);g.fillRect(4,h/2+gap/2,8,14);}
  $("bigcap").textContent=ok&&m.hz?`Slow motion of the pressure wave, red above and blue below room pressure. Lips open ${Math.max(0,m.h*1e3).toFixed(2)} mm, breath uses ${(m.q*1e3).toFixed(2)} litres per second.`:"Width is stretched to show the taper. Play the piece or the natural series to see the pressure wave in slow motion.";
  const key=JSON.stringify([t.ins,t.mat,v,S.env]);if(impC.key===key&&impC.w===$("imp").clientWidth&&impC.col===COL.paper)return;impC={key,w:$("imp").clientWidth,col:COL.paper};
  const o=envOf(t),G=C.buildGrid(I,v,o,{fs:48000,nb:4}),semis=v.reduce((a,k)=>a+C.VS[k],0),f0=C.mtof(I.fund-semis,S.env.a4),fm=f0*13,[g,w,h]=cvs($("imp")),n=Math.min(700,w*1.5|0),Z=[];let mx=0;
  for(let i=0;i<n;i++){const f=20+(fm-20)*i/(n-1),z=C.impedance(G,f),a=Math.hypot(z[0],z[1]);Z.push(a);mx=Math.max(mx,a);}
  const X=f=>40+(w-50)*f/fm,Y=a=>h-24-(h-36)*a/mx;g.font="13px "+css("--body");g.fillStyle=COL.soft;g.strokeStyle=COL.line;g.lineWidth=1;g.setLineDash([3,4]);
  for(const k of[2,3,4,5,6,8,10,12]){const midi=Math.round(I.fund-semis+12*Math.log2(k)),f=C.mtof(midi,S.env.a4);g.beginPath();g.moveTo(X(f),8);g.lineTo(X(f),h-22);g.stroke();g.textAlign="center";if(k!==10||w>500)g.fillText(nname(midi),X(f),h-7);}
  g.setLineDash([]);g.textAlign="left";g.save();g.translate(14,h-30);g.rotate(-Math.PI/2);g.fillText("MPa·s/m³, max "+(mx/1e6).toFixed(0),0,0);g.restore();
  g.beginPath();Z.forEach((a,i)=>{const x=X(20+(fm-20)*i/(n-1));i?g.lineTo(x,Y(a)):g.moveTo(x,Y(a));});g.strokeStyle=COL.loden;g.lineWidth=2;g.stroke();
  const row=(a,b)=>`<dt>${a}</dt><dd>${b}</dd>`;$("iout").innerHTML=row("Tube length",sh.L.toFixed(2)+" m"+(v.length?" with valves "+v.join(", "):""))+row("Bore at the valves",(I.bore*1e3).toFixed(1)+" mm")+row("Bell",(2000*Math.exp(I.bell.lr[0])).toFixed(0)+" mm")+row("Range",nname(I.lo)+" to "+nname(I.hi)+", sounding")+row("Bell points",I.angle>45?"up, "+I.angle+"° away from the listener":"forward, "+I.angle+"° off axis");}
// ---------- note editor ----------
const roll={x:0,y:60,px:44,ph:13};
function fitRoll(){const t=S.score.tracks[sel];if(!t)return;const ms=t.notes.map(n=>n.m),I=INS[t.ins],h=$("roll").clientHeight||290;const mid=ms.length?(Math.max(...ms)+Math.min(...ms))/2:(I.lo+I.hi)/2;roll.y=mid+h/roll.ph/2;}
const RX=38;
function drawRoll(){const c=$("roll"),t=S.score.tracks[sel];if(!t||!c.clientWidth)return;const [g,w,h]=cvs(c),I=INS[t.ins],M=secMap(),pb=M.beat(Math.max(0,posT-LEAD));
  if(playing){const x=(pb-roll.x)*roll.px;if(x>w*.7||x<0)roll.x=Math.max(0,pb-1);}
  g.font="12px "+css("--body");const top=Math.floor(roll.y),X=b=>RX+(b-roll.x)*roll.px,Y=m=>(roll.y-m)*roll.ph;
  for(let m=top;m>roll.y-h/roll.ph-1;m--){const y=Y(m);if(m<I.lo||m>I.hi){g.fillStyle=COL.line;g.globalAlpha=.45;g.fillRect(RX,y,w,roll.ph);g.globalAlpha=1;}else if(![0,2,4,5,7,9,11].includes(((m%12)+12)%12)){g.fillStyle=COL.paper;g.fillRect(RX,y,w,roll.ph);}}
  const bar=S.score.bar||4,sub=roll.px>26?1:bar;for(let b=Math.ceil(roll.x/sub)*sub;X(b)<w;b+=sub){const ib=Math.abs(b/bar-Math.round(b/bar))<1e-6;g.strokeStyle=ib?COL.soft:COL.line;g.lineWidth=ib?1:.6;g.beginPath();g.moveTo(X(b),0);g.lineTo(X(b),h);g.stroke();if(ib){g.fillStyle=COL.soft;g.fillText(Math.round(b/bar)+1,X(b)+3,12);}}
  t.notes.forEach((n,i)=>{const x=X(n.b),e=X(n.b+n.d);if(e<RX||x>w)return;const y=Y(n.m);g.fillStyle=COL.brass;g.globalAlpha=.35+.65*n.v;g.fillRect(x,y+1,Math.max(3,e-x-1.5),roll.ph-2);g.globalAlpha=1;if(n.s){g.strokeStyle=COL.ink;g.lineWidth=1.4;g.beginPath();g.arc(x,y,6,Math.PI,2*Math.PI);g.stroke();}
    if(i===noteSel){g.strokeStyle=COL.ink;g.lineWidth=2;g.strokeRect(x-.5,y,Math.max(4,e-x-.5),roll.ph);g.fillStyle=COL.ink;g.fillRect(e-4,y-3,5,roll.ph+6);}});
  if(playing||posT>0){g.strokeStyle=COL.hi;g.lineWidth=2;g.beginPath();g.moveTo(X(pb),0);g.lineTo(X(pb),h);g.stroke();}
  g.fillStyle=COL.sheet;g.fillRect(0,0,RX,h);g.fillStyle=COL.ink;for(let m=top;m>roll.y-h/roll.ph-1;m--)if([0,5,10].includes(((m%12)+12)%12))g.fillText(nname(m),4,Y(m)+roll.ph-2);}
let drag=null;const ptrs=new Map();
function hit(px,py){const t=S.score.tracks[sel],b=roll.x+(px-RX)/roll.px,m=Math.ceil(roll.y-py/roll.ph);let best=-1;t.notes.forEach((n,i)=>{const pad=8/roll.px;if(b>=n.b-pad*.5&&b<=n.b+n.d+pad&&Math.abs(n.m-m)<=(i===noteSel?1:0))best=best<0||i===noteSel?i:best;});return {b,m,i:best};}
const snap=()=>+$("snap").value;
$("roll").onpointerdown=e=>{const r=e.target.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;e.target.setPointerCapture(e.pointerId);const h=hit(x,y);drag={x,y,h,sx:roll.x,sy:roll.y,mv:false};
  if(h.i>=0&&h.i===noteSel){const n=S.score.tracks[sel].notes[h.i],ex=RX+(n.b+n.d-roll.x)*roll.px;drag.note={...n};drag.size=x>ex-Math.min(14,n.d*roll.px*.4);}};
$("roll").onpointermove=e=>{if(!drag)return;const r=e.target.getBoundingClientRect(),dx=e.clientX-r.left-drag.x,dy=e.clientY-r.top-drag.y;if(!drag.mv&&Math.hypot(dx,dy)<6)return;if(!drag.mv){drag.mv=true;if(drag.note)push();}
  if(drag.note){const n=S.score.tracks[sel].notes[noteSel],q=snap();if(drag.size)n.d=Math.max(q/2,Math.round((drag.note.d+dx/roll.px)/q)*q||q);else{n.b=Math.max(0,Math.round((drag.note.b+dx/roll.px)/q)*q);n.m=Math.max(INS[S.score.tracks[sel].ins].lo,Math.min(INS[S.score.tracks[sel].ins].hi,drag.note.m-Math.round(dy/roll.ph)));}}
  else{roll.x=Math.max(0,drag.sx-dx/roll.px);roll.y=Math.max(30,Math.min(100,drag.sy+dy/roll.ph));}frame.dirty=true;drawRoll();};
$("roll").onpointerup=()=>{const d=drag;drag=null;if(!d)return;const t=S.score.tracks[sel];
  if(d.mv){if(d.note){clean(t);later();noteUi();}return;}
  if(d.h.i>=0){noteSel=d.h.i;const n=t.notes[noteSel];if(!playing)audition([{t:.05,d:.6,m:n.m,v:n.v}],t);}
  else{const I=INS[t.ins];if(d.h.m<I.lo||d.h.m>I.hi){say(`${I.name} plays ${nname(I.lo)} to ${nname(I.hi)}.`);return;}if(d.x<RX)return;push();const q=snap(),n={b:Math.max(0,Math.floor(d.h.b/q)*q),d:q,m:d.h.m,v:.5};t.notes.push(n);clean(t,n);noteSel=t.notes.indexOf(n);if(!playing)audition([{t:.05,d:.6,m:n.m,v:n.v}],t);later();}
  noteUi();frame.dirty=true;drawRoll();};
$("roll").onpointercancel=()=>drag=null;
$("roll").onwheel=e=>{e.preventDefault();roll.x=Math.max(0,roll.x+(e.deltaX+(e.shiftKey?e.deltaY:0))/roll.px);if(!e.shiftKey)roll.y=Math.max(30,Math.min(100,roll.y-e.deltaY/roll.ph/3));drawRoll();};
$("roll").onkeydown=e=>{const t=S.score.tracks[sel],n=t.notes[noteSel];if(!n)return;const q=snap(),I=INS[t.ins];const k={ArrowLeft:()=>n.b=Math.max(0,n.b-q),ArrowRight:()=>n.b+=q,ArrowUp:()=>n.m=Math.min(I.hi,n.m+1),ArrowDown:()=>n.m=Math.max(I.lo,n.m-1),Delete:()=>del(),Backspace:()=>del()}[e.key];if(!k)return;e.preventDefault();if(!/Del|Back/.test(e.key))push();k();clean(t,n);later();noteUi();drawRoll();};
function clean(t,keep){const cur=t.notes[noteSel];t.notes.sort((a,b)=>a.b-b.b);// one player, one note at a time
  for(let i=0;i<t.notes.length-1;i++){const a=t.notes[i],b=t.notes[i+1];if(a.b+a.d>b.b+1e-6){if(b.b-a.b<.03){t.notes.splice(a===(keep||cur)?i+1:i,1);i--;}else a.d=b.b-a.b;}}noteSel=t.notes.indexOf(keep||cur);}
function del(){const t=S.score.tracks[sel];if(!t.notes[noteSel])return;push();t.notes.splice(noteSel,1);noteSel=-1;later();noteUi();drawRoll();}
function noteUi(){const n=S.score.tracks[sel]&&S.score.tracks[sel].notes[noteSel];$("notebar").hidden=!n;if(n){$("nv").value=n.v;$("nvv").textContent=nname(n.m)+", "+["pp","p","mp","mf","f","ff"][Math.min(5,n.v*6|0)];$("nslur").setAttribute("aria-pressed",!!n.s);}}
$("nv").oninput=()=>{const n=S.score.tracks[sel].notes[noteSel];if(n){n.v=+$("nv").value;noteUi();later();}};$("nv").onpointerdown=push;
$("nslur").onclick=()=>{const n=S.score.tracks[sel].notes[noteSel];if(n){push();if(n.s)delete n.s;else n.s=1;noteUi();later();}};$("ndel").onclick=del;
$("undo").onclick=()=>{if(!undo.length)return;S.score=JSON.parse(undo.pop());sel=Math.min(sel,S.score.tracks.length-1);noteSel=-1;ui();later();};
$("zoomin").onclick=()=>{roll.px=Math.min(160,roll.px*1.4);frame.dirty=true;};$("zoomout").onclick=()=>{roll.px=Math.max(8,roll.px/1.4);frame.dirty=true;};
$("bpm").onchange=()=>{const v=+$("bpm").value;if(v>=20&&v<=300){const f=posT/dur();push();S.score.bpm=v;posT=f*dur();later();}else $("bpm").value=S.score.bpm;};
$("addtrack").onclick=()=>{if(S.score.tracks.length>=8){say("Eight players is the limit.");return;}push();const p=[0,.25,-.25,.4,-.4][S.score.tracks.length%5];S.score.tracks.push({ins:"fluegel",pan:p,gain:.8,notes:[]});sel=S.score.tracks.length-1;noteSel=-1;ui();fitRoll();later();};
$("deltrack").onclick=()=>{if(S.score.tracks.length<2){say("A piece needs at least one player.");return;}push();S.score.tracks.splice(sel,1);live=[];sel=Math.max(0,sel-1);noteSel=-1;ui();later();say("Player removed. Undo brings it back.");};
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e4);}
$("save").onclick=()=>download(new Blob([JSON.stringify({blechphysik:1,...S.score})],{type:"application/json"}),"score.json");
// ---------- pieces and files ----------
function setScore(s,key){if(playing)toggle();S.score=s;S.key=key;sel=0;noteSel=-1;posT=0;live=[];undo=[];roll.x=0;warned=false;ui();fitRoll();later();}
$("piece").onchange=()=>{const k=$("piece").value;if(SCORES[k])setScore(SCORES[k](),k);else if(k==="empty")setScore({name:"New piece",bpm:100,bar:4,tracks:[{ins:"fluegel",pan:-.2,gain:.9,notes:[]},{ins:"btuba",pan:.2,gain:.8,notes:[]}]},"custom");};
$("open").onclick=()=>$("file").click();
$("file").onchange=async()=>{const f=$("file").files[0];$("file").value="";if(!f)return;try{const b=await f.arrayBuffer();let s;if(/\.json$/i.test(f.name)){s=JSON.parse(new TextDecoder().decode(b));if(!s.blechphysik||!Array.isArray(s.tracks)||!s.tracks.length)throw new Error("This JSON file is not a saved score.");
    s.tracks=s.tracks.slice(0,8).filter(t=>INS[t.ins]&&Array.isArray(t.notes)).map(t=>({ins:t.ins,pan:+t.pan||0,gain:t.gain===undefined?.8:+t.gain,mat:C.MATERIALS[t.mat]?t.mat:undefined,notes:t.notes.filter(n=>n.b>=0&&n.d>0&&n.m>0&&n.m<128).map(n=>({b:+n.b,d:+n.d,m:Math.round(n.m),v:Math.max(0,Math.min(1,+n.v||.5)),...(n.s?{s:1}:{})}))}));if(!s.tracks.length)throw new Error("This score has no playable tracks.");s.bpm=Math.max(20,Math.min(300,+s.bpm||100));s.name=String(s.name||f.name);}
  else{s=readMidi(b);s.name=f.name.replace(/\.midi?$/i,"");if(s.dropped)say(`Eight lines loaded. ${s.dropped} quieter or shorter lines were left out.`,9000);}setScore(s,"custom");}catch(e){say(e.message||"The file could not be read.",9000);}};
// ---------- climate ----------
const CTL=[["t","Air temperature",-10,40,1,v=>v+" °C"],["rh","Humidity",0,100,1,v=>v+" %"],["alt","Altitude",0,3000,50,v=>v+" m"],["warm","Instrument warmed up",0,100,1,v=>v+" %"],["ear","Player corrects pitch by ear",0,100,1,v=>v?v+" %":"off"],["a4","Tuning note A",430,450,1,v=>v+" Hz"],["wall","Exaggerate wall flexing",0,3,.1,v=>"×"+Math.round(Math.pow(10,v))],["wet","Room sound",0,150,1,v=>v+" %"]];
const PRE={"Rehearsal":{t:20,rh:50,alt:300,warm:80,room:"heim"},"Frühschoppen in the tent":{t:27,rh:75,alt:450,warm:100,room:"zelt"},"Christmas market":{t:-4,rh:85,alt:300,warm:25,room:"open"},"Midnight mass":{t:9,rh:70,alt:500,warm:60,room:"kirche"},"Alpine summit":{t:6,rh:40,alt:2800,warm:50,room:"open"}};
function airUi(){const e=S.env;for(const [k,,,,,f]of CTL){const v=k==="wall"?Math.log10(e.wall):e[k];$("c-"+k).value=v;$("v-"+k).textContent=f(v);}$("c-room").value=e.room;$("c-trig").checked=e.trigger;
  const P=pressure(),g=C.gas(e.t,e.rh/100,P,.0004),t=S.score.tracks[sel]||S.score.tracks[0],g0=C.buildGrid(INS[t.ins],[],envOf(t),{fs:24000,nb:2}).g0;
  const cents=C.drift(INS[t.ins],envOf(t)),R=ROOMS[e.room],A=R.V?R.a[3]*R.S+4*C.airAbs(1000,e.t,e.rh/100,P)/4.343*R.V:0;
  $("airout").innerHTML=[["Speed of sound outside",g.c.toFixed(1)+" m/s"],["Inside the mouthpiece",g0.c.toFixed(1)+" m/s at "+(g0.T-273.15).toFixed(0)+" °C"],["Air density",g.rho.toFixed(3)+" kg/m³"],["Pitch drift of the "+INS[t.ins].name,(cents<0?"−":"+")+Math.abs(cents).toFixed(0)+" cents against a warm 20 °C room, before the player corrects"],["Reverberation",R.V?(.161*R.V/A).toFixed(1)+" s at 1 kHz":"none, only the ground reflects"]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("");}
let evT;function envChanged(){airUi();store();stale();clearTimeout(evT);evT=setTimeout(()=>{if(mix)setMix(mix,ac);sendEnv();frame.dirty=true;},140);}
(function(){$("airctl").innerHTML=CTL.map(([k,l,a,b,s])=>`<label>${l} <span class="val" id="v-${k}"></span><input type="range" id="c-${k}" min="${a}" max="${b}" step="${s}"></label>`).join("")+`<label>Place<br><select id="c-room" style="width:100%">${Object.entries(ROOMS).map(([k,r])=>`<option value="${k}">${r.name}</option>`).join("")}</select></label><label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" id="c-trig" style="width:22px;height:22px;accent-color:var(--brass)">Player pulls slides for valve combinations</label>`;
  for(const [k]of CTL)$("c-"+k).oninput=()=>{const v=+$("c-"+k).value;S.env[k]=k==="wall"?Math.pow(10,v):v;envChanged();};$("c-room").onchange=()=>{S.env.room=$("c-room").value;envChanged();};$("c-trig").onchange=()=>{S.env.trigger=$("c-trig").checked;envChanged();};
  for(const n in PRE){const b=document.createElement("button");b.textContent=n;b.onclick=()=>{Object.assign(S.env,PRE[n]);envChanged();};$("presets").append(b);}
  $("iins").innerHTML=Object.entries(INS).map(([k,i])=>`<option value="${k}">${i.name} in ${i.key}</option>`).join("").replace(/ tuba in (B♭|F)</g," tuba<");$("imat").innerHTML=Object.entries(C.MATERIALS).map(([k,m])=>`<option value="${k}">${m.name}</option>`).join("");})();
// ---------- instrument ----------
$("iins").onchange=()=>{push();S.score.tracks[sel].ins=$("iins").value;live[sel]=null;const t=S.score.tracks[sel],I=INS[t.ins];if(t.notes.some(n=>n.m<I.lo||n.m>I.hi))say("Notes outside this instrument's range are played an octave up or down.");ui();fitRoll();later();};
$("imat").onchange=()=>{S.score.tracks[sel].mat=$("imat").value;sendEnv();store();stale();};
$("ig").oninput=()=>{S.score.tracks[sel].gain=+$("ig").value;insUi();if(mix)setMix(mix,ac);store();stale();};$("ipan").oninput=()=>{S.score.tracks[sel].pan=+$("ipan").value;if(mix)setMix(mix,ac);store();stale();};
for(const k of["mute","solo"])$(k).onclick=()=>{const t=S.score.tracks[sel];t[k]=!t[k];ui();if(mix)setMix(mix,ac);store();stale();};
$("natural").onclick=()=>{const t=S.score.tracks[sel],I=INS[t.ins],ns=[];let k=0;for(const n of[2,3,4,5,6,8]){const m=I.fund+Math.round(12*Math.log2(n));if(m>=I.lo&&m<=I.hi)ns.push({t:.1+.6*k++,d:.52,m,v:.55});}if(playing)toggle();audition(ns,t);};
function insUi(){const t=S.score.tracks[sel];if(!t)return;$("iins").value=t.ins;$("imat").value=t.mat||"yellow";$("ig").value=t.gain;$("igv").textContent=Math.round(t.gain*100)+" %";$("ipan").value=t.pan;$("mute").setAttribute("aria-pressed",!!t.mute);$("solo").setAttribute("aria-pressed",!!t.solo);}
// ---------- render ----------
let jobs=null,resUrl=null;
function stale(){if(resUrl&&!stale.s){stale.s=true;$("rstat").textContent="You changed something since this render. Render again to hear it in high detail.";}}
function wav(b){const n=b.length,L=b.getChannelData(0),R=b.getChannelData(1),o=new DataView(new ArrayBuffer(44+n*4)),w=(p,s)=>{for(let i=0;i<s.length;i++)o.setUint8(p+i,s.charCodeAt(i));};w(0,"RIFF");o.setUint32(4,36+n*4,true);w(8,"WAVEfmt ");o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,2,true);o.setUint32(24,b.sampleRate,true);o.setUint32(28,b.sampleRate*4,true);o.setUint16(32,4,true);o.setUint16(34,16,true);w(36,"data");o.setUint32(40,n*4,true);
  let pk=1e-9;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const g=.89/pk*32767;for(let i=0,p=44;i<n;i++,p+=4){const d=Math.random()-Math.random();o.setInt16(p,Math.round(L[i]*g+d*.5),true);o.setInt16(p+2,Math.round(R[i]*g+d*.5),true);}return new Blob([o.buffer],{type:"audio/wav"});}
$("render").onclick=async()=>{if(playing)await toggle();const T=S.score.tracks,solo=T.some(t=>t.solo),M=secMap(),D=dur()+.4,sr=48000,q=$("q").value;const list=T.map((t,i)=>({t,i})).filter(o=>!o.t.mute&&(!solo||o.t.solo)&&o.t.notes.length).sort((a,b)=>INS[b.t.ins].Leff-INS[a.t.ins].Leff);
  if(!list.length){say("There is nothing to render. Add notes or unmute a player.");return;}
  const url=URL.createObjectURL(new Blob([`(${workerMain})(${coreFactory})`],{type:"text/javascript"})),P={},dry={};let k=0,left=list.length;const t0=performance.now();jobs=[];$("render").disabled=true;$("cancel").hidden=false;$("prog").hidden=false;$("prog").value=0;$("aud").hidden=$("dl").hidden=true;$("rstat").textContent="Rendering "+list.length+(list.length>1?" players.":" player.");
  const upd=()=>{let s=0;for(const i in P)s+=P[i];s/=list.length;$("prog").value=s;const el=(performance.now()-t0)/1e3;if(s>.03&&jobs)$("rstat").textContent="About "+fmt(Math.ceil(el*(1-s)/s))+" left. Keep this page open.";};
  const envs=list.map(o=>voiceData(o.t,M));
  const fin=async()=>{$("rstat").textContent="Adding the room.";const tail=Math.min(4,(ROOMS[S.env.room].V?3:.2)),oc=new OfflineAudioContext(2,Math.ceil((D+tail)*sr),sr),mx=buildMix(oc,oc.destination,9);setMix(mx,oc,true);
    for(const i in dry){const b=oc.createBuffer(1,dry[i].length,sr);b.copyToChannel(dry[i],0);const s=oc.createBufferSource();s.buffer=b;s.connect(mx.g[i]);s.start();}
    const r=await oc.startRendering(),b=wav(r);if(resUrl)URL.revokeObjectURL(resUrl);resUrl=URL.createObjectURL(b);stale.s=false;$("aud").src=resUrl;$("dl").href=resUrl;$("dl").download=(S.score.name||"blechphysik").replace(/[^\p{L}\d ._-]+/gu," ").trim()+".wav";$("aud").hidden=$("dl").hidden=false;$("rstat").textContent="Done in "+fmt((performance.now()-t0)/1e3)+".";stop();};
  const stop=()=>{if(jobs)jobs.forEach(w=>w.terminate());jobs=null;$("render").disabled=false;$("cancel").hidden=$("prog").hidden=true;URL.revokeObjectURL(url);};
  const fail=m=>{stop();$("rstat").textContent="The render stopped: "+m;};
  $("cancel").onclick=()=>{stop();$("rstat").textContent="Render cancelled.";};
  const next=w=>{if(k>=list.length)return;const j=k++;w.postMessage({id:list[j].i,wasm:WASM,sr,q,dur:D,d:envs[j]});};
  const n=Math.min(list.length,Math.max(1,(navigator.hardwareConcurrency||2)-1));
  for(let i=0;i<n;i++){const w=new Worker(url);jobs.push(w);w.onmessage=e=>{const m=e.data;if(m.k==="p"){P[m.id]=m.p;upd();}else{P[m.id]=1;dry[m.id]=m.o;upd();if(--left===0)fin().catch(e=>fail(e.message));else next(w);}};w.onerror=e=>fail(e.message||"unknown error");next(w);}};
// ---------- shell ----------
const TABS=[["score","Score"],["air","Climate"],["ins","Instrument"],["ren","Render"]];
function tab(k,focus){for(const [i]of TABS){$("p-"+i).hidden=i!==k;const b=$("t-"+i);b.setAttribute("aria-selected",i===k);b.tabIndex=i===k?0:-1;if(i===k&&focus)b.focus();}if(k==="air")airUi();if(k==="ins")insUi();frame.dirty=true;}
{const l=document.querySelector("[role=tablist]");TABS.forEach(([k,n],i)=>{const b=document.createElement("button");b.id="t-"+k;b.setAttribute("role","tab");b.setAttribute("aria-controls","p-"+k);b.textContent=n;b.onclick=()=>tab(k);b.onkeydown=e=>{const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(d)tab(TABS[(i+d+4)%4][0],true);};l.append(b);});}
function ui(){stage();const p=$("piece");p.innerHTML=Object.keys(SCORES).map(k=>`<option value="${k}"></option>`).join("")+'<option value="empty">New empty piece</option>';[...p.options].forEach(o=>{if(SCORES[o.value])o.textContent=SCORES[o.value]().name;});if(!SCORES[S.key]){const o=new Option(S.score.name,"custom");p.prepend(o);p.value="custom";}else p.value=S.key;
  $("bpm").value=S.score.bpm;$("play").textContent=playing?"Pause":"Play";$("undo").disabled=!undo.length;insUi();noteUi();if(!$("p-air").hidden)airUi();if(mix)setMix(mix,ac);frame.dirty=true;}
$("play").onclick=toggle;$("pos").oninput=()=>{frame.seek=true;posT=+$("pos").value*dur();frame.dirty=true;};$("pos").onchange=()=>{frame.seek=false;posT=+$("pos").value*dur();if(playing)node.port.postMessage({k:"play",t:posT,end:dur()+.6});};
addEventListener("keydown",e=>{if(e.code==="Space"&&!/INPUT|SELECT|BUTTON|AUDIO|SUMMARY/.test(e.target.tagName)){e.preventDefault();toggle();}});
addEventListener("resize",()=>frame.dirty=true);matchMedia("(prefers-color-scheme:dark)").addEventListener("change",()=>{colors();frame.dirty=true;});
try{const s=JSON.parse(localStorage.getItem("blech1"));if(s&&s.score&&s.score.tracks.length&&s.score.tracks.every(t=>INS[t.ins])){S={score:s.score,key:s.key,env:{...DEF,...s.env}};}}catch(e){}
colors();ui();tab("score");fitRoll();frame();
