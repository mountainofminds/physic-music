// The musician: a layer between the score and the instrument.
// It reads the notes, finds phrases, melody and harmony, and decides on tempo, weight, connection, attack, release, vibrato, intonation and slips.
// The written notes stay untouched. Output: notes in seconds with gestures (see GEST in core.js) and a map between beats and seconds.
const TRAITS=[["pace","Pace","dragging","swift",-1],["free","Freedom","steady beat","breathing beat",0],["contrast","Emphasis","even","strong contrasts",0],["connect","Connection","detached","carried over",0],["warm","Warmth","plain","soft and vibrant",0],["lead","Melody","all equal","melody in front",0],["clean","Precision","rough","flawless",0]];
const STYLES={
  score:{name:"Nobody, exactly as written",about:"Every note starts and ends where the score says. Useful to hear what the musician adds.",pace:0,free:0,contrast:0,connect:.5,warm:.35,lead:0,clean:1},
  noble:{name:"The principal",about:"Long orchestra experience: clear phrases, warm tone, nothing exaggerated.",pace:0,free:.45,contrast:.6,connect:.72,warm:.62,lead:.6,clean:.95},
  singer:{name:"The singer",about:"Carries every note into the next, breathes between phrases, leans on dissonances.",pace:-.15,free:.68,contrast:.72,connect:.95,warm:.85,lead:.75,clean:.92},
  dreamer:{name:"The dreamer",about:"Drags, lingers on the peaks, loses the beat and finds it again.",pace:-.6,free:1,contrast:.8,connect:1,warm:1,lead:.65,clean:.86},
  virtuoso:{name:"The virtuoso",about:"Swift, brilliant attacks, large contrasts, almost no mistakes.",pace:.6,free:.55,contrast:1,connect:.3,warm:.45,lead:.9,clean:.985},
  dancer:{name:"The dancer",about:"Steady beat, light and short notes, weight on the first beat of the bar.",pace:.2,free:.12,contrast:.55,connect:.18,warm:.3,lead:.45,clean:.94},
  village:{name:"The village player",about:"Full of heart. Rushes a little, scoops, and some notes crack.",pace:.15,free:.35,contrast:.6,connect:.45,warm:.7,lead:.3,clean:.45}
};
const TUNINGS={pure:"Listening to each other: chords are tuned pure",well:"Well-tempered, Werckmeister III",equal:"Equal temperament"};
const traits=m=>{const s=STYLES[m&&m.style]||STYLES.noble,o={};for(const [k]of TRAITS)o[k]=m&&typeof m[k]==="number"&&isFinite(m[k])?m[k]:s[k];return o;};
const WERCK=[0,-9.8,-7.8,-5.9,-9.8,-2,-11.7,-3.9,-7.8,-11.7,-3.9,-7.8].map(x=>x+11.7); // cents against equal temperament, A at zero below
const JUST=[0,12,4,16,-14,-2,-10,2,14,-16,-4,-12]; // small whole-number ratios above the root of the chord
const CHORDS=[[[0,4,7],0],[[0,3,7],.05],[[0,4,7,10],.1],[[0,3,7,10],.12],[[0,4,7,11],.14],[[0,3,6],.2],[[0,3,6,10],.18],[[0,3,6,9],.2],[[0,5,7],.22],[[0,2,7],.24],[[0,4,8],.25]];
const KMAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMIN=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];

const leadsAt=(t,b)=>!!t.leads&&t.leads.some(([a,e])=>b>=a-1e-6&&b<e-1e-6); // a score may say who has the tune: leads:[[from,to],…] in beats
function readScore(score,INS){ // what a musician sees before playing: melody, phrases, harmony
  const bar=score.bar||4,T=score.tracks.map(t=>({t,I:INS[t.ins],n:[...t.notes].map(n=>n.x==="ord"?{...n,x:undefined,ord:1}:{...n}).sort((a,b)=>a.b-b.b||a.m-b.m)})),end=Math.max(bar,...T.map(x=>x.n.reduce((e,n)=>Math.max(e,n.b+n.d),0))),NB=Math.ceil(end/bar-1e-6);
  const pitched=T.map(x=>x.I&&x.I.kind!=="kit"&&x.I.family!=="perc"&&!x.I.tract||x.I&&x.I.family==="perc"&&x.I.kind!=="kit"&&!/pauk/i.test(x.t.ins));
  // who carries the melody in each bar
  const S=T.map((x,i)=>{const r=new Float32Array(NB+1);if(!pitched[i]||x.t.role==="acc")return r;const B=[...Array(NB+1)].map(()=>[]);x.n.forEach(n=>B[Math.min(NB,Math.max(0,Math.floor(n.b/bar+1e-6)))].push(n));
    B.forEach((l,k)=>{if(!l.length)return;const on=new Map();l.forEach(n=>on.set(n.b,Math.max(on.get(n.b)||0,n.m)));const top=[...on.values()],mean=top.reduce((a,b)=>a+b)/top.length,v=l.reduce((a,n)=>a+n.v,0)/l.length;r[k]=.2+mean/90+.35*Math.min(1,new Set(top).size/4)+.5*v-(l.length>on.size*1.5?.25:0)+(x.t.role==="lead"||leadsAt(x.t,(k+.5)*bar)?.9:0);});return r;});
  const lead=[];let cur=-1;for(let k=0;k<=NB;k++){let b=-1,q=0;S.forEach((r,i)=>{const s=r[k]+.4*(r[k-1]||0)+.4*(r[k+1]||0)+(i===cur&&r[k]>0?.22:0);if(s>q){q=s;b=i;}});cur=b;lead.push(b);}
  // the melody as one line, and where it could breathe
  const line=[];T.forEach((x,i)=>x.n.forEach(n=>{const k=Math.floor(n.b/bar+1e-6);if(lead[k]===i)line.push(n);}));line.sort((a,b)=>a.b-b.b||b.m-a.m);const L=line.filter((n,i)=>!i||n.b-line[i-1].b>.02),med=[...L].map(n=>n.d).sort((a,b)=>a-b)[L.length>>1]||1;
  const cand=[{b:0,s:1}];for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i],gap=c.b-a.b-a.d,near=k=>{const x=(c.b/(bar*k))%1,d=Math.min(x,1-x)*bar*k;return d<.02?1:(1-x)*bar*k<=1.02?.6:0;};
    const s=Math.min(1,Math.max(0,gap)/.75)*.9+Math.min(1,Math.max(0,(c.b-a.b)/med-1)/3)*.55+Math.min(12,Math.abs(c.m-a.m))/12*.18+.42*near(4)+.2*near(2)+.08*near(1)+(c.ph?2:0);if(s>.3)cand.push({b:c.b,s});}
  cand.push({b:end,s:1});const bpm=score.bpm||100,sec4=4*bar*60/bpm,want=(sec4<4.5?8:sec4>15?2:4)*bar,D=cand.map(()=>[-1e9,-1]);D[0]=[0,-1];
  for(let i=1;i<cand.length;i++)for(let j=0;j<i;j++){const len=(cand[i].b-cand[j].b)/want;if(len>2.6&&j<i-1)continue;const c=D[j][0]+cand[i].s-1.1*Math.pow(Math.log2(len+1e-3),2)-.35;if(c>D[i][0])D[i]=[c,j];}
  const marks=score.phrases&&score.phrases.length?[...new Set([0,...score.phrases,end])].filter(b=>b>=0&&b<=end).sort((a,b)=>a-b):null,cuts=[];if(marks)for(let i=1;i<marks.length;i++)cuts.push([marks[i-1],marks[i],.8]);else for(let i=cand.length-1;i>0;i=D[i][1])cuts.unshift([cand[D[i][1]].b,cand[i].b,cand[i].s]);
  const P=[];for(const [a,e,str]of cuts){const mid=cand.filter(c=>c.b>a+.3*(e-a)&&c.b<a+.72*(e-a)).sort((x,y)=>y.s-x.s)[0];
    const inside=L.filter(n=>n.b>=a-1e-6&&n.b<e-1e-6);let pk=a+.62*(e-a),best=-1e9;for(const n of inside){const u=(n.b-a)/(e-a),q=n.m+4*Math.min(1,n.d/bar)-14*Math.pow(u-.62,2)*4+(n.v||.5)*10;if(q>best&&u>.2&&u<.9){best=q;pk=n.b+.3*n.d;}}
    P.push({a,e,s:str,pk:(pk+a+.62*(e-a))/2,mid:mid&&mid.s>.35&&e-a>=1.9*bar?mid.b:0});}
  // harmony: the chord at every change, the key around it
  const ev=new Set();T.forEach((x,i)=>{if(pitched[i])x.n.forEach(n=>ev.add(Math.round(n.b*8)/8));});const E=[...ev].sort((a,b)=>a-b),flat=[];T.forEach((x,i)=>{if(pitched[i])x.n.forEach(n=>flat.push(n));});flat.sort((a,b)=>a.b-b.b);const H=[];let p0=0;const longest=flat.reduce((m,n)=>Math.max(m,n.d),0);
  E.forEach((b,k)=>{const e=Math.max(b+.25,E[k+1]||b+1),w=new Float32Array(12);while(p0<flat.length&&flat[p0].b<b-longest)p0++;let bass=128;for(let i=p0;i<flat.length&&flat[i].b<e-.02;i++){const n=flat[i],o=Math.min(e,n.b+n.d)-Math.max(b,n.b);if(o<=.02)continue;w[n.m%12]+=Math.min(1,o)*(n.b<=b+.05?1:.8);bass=Math.min(bass,n.m);}H.push({b,e,w,bass});});
  // smooth over one beat so that passing notes do not change the chord
  H.forEach((h,k)=>{const w=Float32Array.from(h.w);for(let j=k-1;j>=0&&h.b-H[j].b<1;j--)for(let c=0;c<12;c++)w[c]+=.45*H[j].w[c]*(1-(h.b-H[j].b));for(let j=k+1;j<H.length&&H[j].b-h.b<1;j++)for(let c=0;c<12;c++)w[c]+=.45*H[j].w[c]*(1-(H[j].b-h.b));const sum=w.reduce((a,b)=>a+b,1e-9);let best=-9;for(let r=0;r<12;r++)for(const [ch,pen]of CHORDS){let s=0,miss=0;for(const c of ch){const x=w[(r+c)%12]/sum;s+=x;if(x<.04)miss+=.12;}s-=miss+pen*.6-(h.bass%12===r?.12:0);if(s>best){best=s;h.r=r;h.ch=ch;}}h.fit=best;});
  const K=[];for(let k=0;k<=NB;k++){const w=new Float32Array(12);for(const h of H)if(h.b>(k-3)*bar&&h.b<(k+4)*bar)for(let c=0;c<12;c++)w[c]+=h.w[c];let q=-1e9,kk=0;for(let r=0;r<24;r++){const pr=r<12?KMAJ:KMIN;let s=0,m=0,mp=0,a=0,b=0;for(let c=0;c<12;c++){m+=w[c]/12;mp+=pr[c]/12;}for(let c=0;c<12;c++){const x=w[(c+r)%12]-m,y=pr[c]-mp;s+=x*y;a+=x*x;b+=y*y;}s/=Math.sqrt(a*b)+1e-9;if(s>q){q=s;kk=r;}}K.push(kk);}
  H.forEach(h=>{const k=K[Math.min(NB,Math.floor(h.b/bar))],f=((h.r-k%12)*7%12+12)%12,x=f>6?f-12:f;h.tn=Math.min(1,Math.abs(k<12?x-.4:x)/6+(h.ch.length>3?.18:0)+(h.ch.includes(6)?.2:0));});
  return {T,bar,end,NB,lead,P,H,K,pitched};
}
const arch=(b,a,p,e)=>b<=a||b>=e?0:b<p?1-Math.pow((p-b)/(p-a),2):1-Math.pow((b-p)/(e-p),2);

function perform(score,INS,o){ // o: mus {style, traits…, tuning, take}
  const mus=o&&o.mus||score.mus||{},g=traits(mus),R=readScore(score,INS),{T,bar,end,P,H}=R,plain=mus.style==="score"&&TRAITS.every(([k])=>mus[k]===undefined),LEAD=.12;
  const rng=s=>{let r=(s*7919+17+(mus.take||0)*104729)%2147483647||1;for(let i=0;i<4;i++)r=(r*16807)%2147483647;return ()=>(r=(r*16807)%2147483647)/2147483647;},gs=r=>{let s=0;for(let i=0;i<6;i++)s+=r();return (s-3)*1.414;};
  // ---- one common tempo: slower into and out of every phrase, faster towards its peak, a breath in between, a ritardando at the end
  const base=(score.bpm||100)/((score.tempos&&score.tempos[0]&&score.tempos[0].bpm)||score.bpm||100),TP=(score.tempos&&score.tempos.length?score.tempos:[{b:0,bpm:score.bpm||100}]).map(t=>({b:t.b,bpm:t.bpm*(score.tempos&&score.tempos.length?base:1)}));
  const ST=8,N=Math.ceil((end+bar)*ST)+1,sec=new Float64Array(N+1),mult=new Float32Array(N+1),lev=new Float32Array(N+1),fin=Math.max(0,...T.map(x=>x.n.reduce((e,n)=>Math.max(e,n.b),0))),rit=Math.min(fin*.4+.01,Math.max(2,bar*1.25)),fr=g.free,hAt=b=>{let a=0,e=H.length-1;while(a<e){const m=(a+e+1)>>1;if(H[m].b<=b+1e-6)a=m;else e=m-1;}return H[a];};
  let t=LEAD,ip=0,it=0;for(let i=0;i<=N;i++){const b=i/ST;while(ip<P.length-1&&b>=P[ip].e-1e-9)ip++;while(it<TP.length-1&&TP[it+1].b<=b+1e-9)it++;const p=P[ip]||{a:0,e:end,pk:end*.6,s:1},A=arch(b,p.a,p.pk,p.e),s0=p.mid?(b<p.mid?arch(b,p.a,p.a+.6*(p.mid-p.a),p.mid):arch(b,p.mid,p.mid+.55*(p.e-p.mid),p.e)):A,h=H.length?hAt(b):null,tn=h?h.tn:0;
    let l=fr*(.150*(A-.6)+.055*(s0-.6)-.045*(tn-.3)-.12*Math.exp(-Math.max(0,p.e-b)/(.12*bar)))+.26*g.pace;const x=Math.max(0,Math.min(1,(b-(fin-rit))/rit));if(x>0&&!plain)l+=Math.log2(Math.sqrt(1-(1-Math.pow(1-.44*Math.min(1,1.4*fr),2))*x));
    {const nx=TP[it+1],q=nx?1-(nx.b-b)/2:0;if(q>0&&fr>.4&&Math.abs(Math.log2(nx.bpm/TP[it].bpm))<.45)l+=Math.log2(nx.bpm/TP[it].bpm)*q*q*.8;} // a new tempo is prepared, not switched on
    mult[i]=Math.pow(2,plain?0:l);lev[i]=(A-.5)*.62+(s0-.5)*.22+(tn-.3)*.22;sec[i]=t;t+=60/(TP[it].bpm*mult[i])/ST;if(!plain&&ip<P.length-1&&b<P[ip].e-1e-9&&b+1/ST>=P[ip].e-1e-9)t+=fr*Math.min(1.2,P[ip].s)*(.05+.05*60/TP[it].bpm);}
  const at=(A,b)=>{const x=Math.max(0,Math.min(N-1e-6,b*ST)),i=Math.floor(x);return A[i]+(A[i+1]-A[i])*(x-i);},toSec=b=>b*ST>=N?sec[N]+(b-N/ST)*60/TP[TP.length-1].bpm:at(sec,b)-LEAD,toBeat=s=>{s+=LEAD;let a=0,e=N;while(e-a>1){const m=(a+e)>>1;if(sec[m]<=s)a=m;else e=m;}return (a+Math.max(0,s-sec[a])/(sec[a+1]-sec[a]||1))/ST;};
  const phraseOf=b=>{let a=0,e=P.length-1;while(a<e){const m=(a+e+1)>>1;if(P[m].a<=b+1e-6)a=m;else e=m-1;}return P[a]||{a:0,e:end,pk:end/2};};
  // ---- every player
  const out=T.map((x,ti)=>{const I=x.I;if(!I||!x.n.length)return [];const q=x.t.mus?traits({...x.t.mus}):g,rob=x.t.mus?x.t.mus.style==="score":plain,r=rng(ti+3),perc=I.family==="perc",kit=I.kind==="kit",poly=!!I.poly,wind=!I.rig,bow=I.kind==="bow",sing=I.kind==="sing",organ=I.kind==="organ",piano=I.kind==="piano",mono=wind||bow||sing,didge=!!I.tract;
    const ms=x.n.map(n=>n.m).sort((a,b)=>a-b),mid=ms[ms.length>>1],slurs=x.n.filter(n=>n.s).length/x.n.length,rough=1-q.clean,res=[];let pk=0,bowT=0;
    const tune=n=>{const c=mus.tuning||"pure";if(kit||didge||c==="equal")return 0;if(c==="well")return WERCK[n.m%12];if(poly||n.x)return 0;const h=hAt(n.b+.02);if(!h||h.fit<.62)return 0;const iv=(n.m-h.r+120)%12;return h.ch.includes(iv)||n.d>=.5?.8*JUST[iv]*(h.ch.includes(iv)?1:.4):0;};
    x.n.forEach((n,k)=>{const nx=x.n[k+1],pv=x.n[k-1],b=n.b,ph=phraseOf(b+.01),kb=Math.min(R.NB,Math.floor(b/bar+1e-6)),isLead=T.some(y=>leadsAt(y.t,b))?leadsAt(x.t,b):R.lead[kb]===ti,t0=toSec(b),t1=toSec(b+n.d);let d=t1-t0;
      const a={t:t0+LEAD,d,m:n.m,v:n.v,s:n.s,w:n.w,g:n.g,w2:n.w2,p:n.p,z:n.z,x:n.ord?"ord":n.x};if(n.v2!==undefined)a.v2=n.v2;a.c=tune(n);a._=n;
      if(rob){a.at=.2;if(organ){const nn=x.n.find((y,j)=>j>k&&y.m===n.m&&y.b>=b+n.d-.03);if(nn&&nn.b-b-n.d<.03)a.d=Math.max(d*.5,d-.06);}if(mono&&!didge&&!sing&&nx&&!nx.s&&nx.b-b-n.d<.03&&!bow)a.d=Math.max(d*.5,d-.05);res.push(a);return;}
      const pos=((b/bar)%1)*bar,beat1=Math.min(pos,bar-pos)<.03,half=Math.abs(pos-bar/2)<.03,onB=Math.abs(b-Math.round(b))<.03,h=H.length?hAt(b+.02):null,C=q.contrast;
      // weight: phrase, height, beat, harmony, role
      let v=n.v+C*((kit?.10:.21)*at(lev,b)+(perc?0:.0052*Math.max(-14,Math.min(14,n.m-mid)))+(beat1?.03:half?.012:onB?0:-.014)-(d<.16?.012:0));
      if(!perc)v+=isLead?.045*q.lead:-(.08*q.lead)*(R.lead[kb]<0?0:1);
      const sus=!perc&&h&&!h.ch.includes((n.m-h.r+120)%12)&&nx&&(n.m-nx.m===1||n.m-nx.m===2||nx.m-n.m===1)&&nx.b-b-n.d<.05&&(onB||n.d>=.5),rs=pv&&pv._sus;n._sus=sus;if(sus)v+=.055*C;if(rs)v-=.05*C; // lean on the dissonance, let go on its resolution
      const last=nx?nx.b>=ph.e-1e-6:true,gap=nx?nx.b-b-n.d:9,acc=pv&&nx?n.v-(pv.v+nx.v)/2:0;if(last&&!perc)v-=.05*C;
      if(organ)v=n.v+C*.16*at(lev,b); // an organ key knows no touch: only the swell box and the stops change the loudness
      if(piano){let top=n.m,low=n.m,same=0;for(let j=k-1;j>=0&&Math.abs(x.n[j].b-b)<.02;j--){top=Math.max(top,x.n[j].m);low=Math.min(low,x.n[j].m);same=1;}for(let j=k+1;j<x.n.length&&Math.abs(x.n[j].b-b)<.02;j++){top=Math.max(top,x.n[j].m);low=Math.min(low,x.n[j].m);same=1;}if(same)v+=n.m===top?.045*q.lead:n.m===low?0:-.05*q.lead;} // the top note of a chord sings
      // time: a wandering pulse of the hand, melody a little ahead, dragging or pushing
      pk=.62*pk+.78*gs(r);const sg=.0035+.040*Math.pow(rough,1.3);let dt=pk*sg*(n.s?.5:1)-q.pace*.010*(perc?.4:1)-(isLead?.011*q.lead:0)+(sus?.012*fr:0);
      // connection
      const next=nx?toSec(nx.b)-t1:9;
      if(organ){const nn=x.n.find((y,j)=>j>k&&y.m===n.m&&y.b>=b+n.d-.03);if(nn&&nn.b-b-n.d<.03)d=Math.max(d*.5,d-.075+.03*q.connect);else d=Math.max(d*.6,d-.10*(1-q.connect)-(last?.05*fr:0)+.012*q.connect);}
      if(sing){if(last&&gap<.3)d=Math.max(.6*d,d-.10-.10*fr);}
      if(mono&&!didge&&!sing&&nx&&!n.z&&!n.x&&!nx.x&&!nx.z){const step=Math.abs(nx.m-n.m);bowT=n.s?bowT+d:d;
        if(gap<.03&&!nx.s&&!last&&q.connect>(slurs>.08||x.t.art?.8:.6)&&step>0&&step<=(q.connect>.9?7:4)&&d>.1&&acc<.09&&!(Math.abs((nx.b/bar)%1)<.02&&q.connect<.9&&bowT>.5)&&bowT+d<1.1+1.5*q.connect&&nx.v-n.v<.1)nx.s=2;
        if(gap<.03&&!nx.s){const cut=(bow?.75:1)*(.115-.098*q.connect)+(last?.05+.08*fr:0)+(step>7?.012:0);d=Math.max(d*(d<.26?.74:.52),d-cut);}
        else if(gap>=.03&&d<.3)d*=.86+.22*q.connect;}
      if(last&&mono&&!didge&&!sing&&gap<.25)d=Math.max(.6*d,d-.06*fr);
      // gestures of tongue, bow arm, fingers
      const secs=d;let soft=.10+.62*q.warm+.12*q.connect-.55*Math.max(0,v-.55)-.12*q.pace-(acc>.05?.28:0)+(Math.abs(b-ph.a)<.03?.10:0);if(secs<.17)soft=Math.min(soft,bow?.30:.28);else if(secs<.3)soft=Math.min(soft,bow?.45:.6);a.at=Math.max(.02,Math.min(.95,soft));
      if(mono){a.re=Math.min(.45*secs,.035+.17*q.warm*(.4+.6*q.connect)+(last?.05+.16*q.warm:0));a.gl=.012+.050*q.warm*(.35+.65*q.connect)*(nx&&secs>.3?1:.6);
        a.vb=perc?0:(.12+1.05*q.warm)*(isLead?1.1:.85)*(h?.85+.45*h.tn:1);a.vr=5.35+.55*q.pace+.5*(v-.5)+.12*gs(r);a.vo=(n.s?.05:.10)+.24*(1-q.warm);
        if(!n.s&&!n.p&&pv&&secs>.35&&n.m-pv.m>2&&r()<.22*q.warm+.35*rough)a.sc=(12+26*q.warm+40*rough)*(.6+.8*r())*(sing?.5:1);
        if(secs>.5&&!didge){const up=nx&&!last?Math.max(-.12,Math.min(.12,nx.v+C*.21*at(lev,nx.b)-v)):-.12-.10*q.warm;if(a.v2===undefined){a.v1=v+.035*C+.25*up;a.v2=v+.8*up*(.4+.6*C);}}}
      else if(!perc){a.re=(I.open?.05+.16*q.connect:.25+.4*q.connect);}
      if(!perc||I.kind!=="kit")a.c+=gs(r)*(poly?0:1.2+13*Math.pow(rough,1.2))+(isLead&&mono&&nx&&nx.m-n.m===1&&nx.b-b-n.d<.05?5*q.warm:0);
      // chords of harp, guitar and mallets are never struck at exactly one moment
      if(poly&&!kit&&pv&&Math.abs(pv.b-b)<.01){a.roll=(res[res.length-1].roll||0)+1;dt=(res[res.length-1].dt0||0);a.dt0=dt;dt+=a.roll*(I.family==="perc"?.004:organ?0:piano?.002+.007*q.warm:.007+.020*q.warm*(1-.5*Math.max(0,q.pace)));}else a.dt0=dt;
      if(organ)v+=0;else if(!mono)v+=.03*gs(r)*(.4+1.2*rough);else v+=.018*gs(r)*(.4+1.6*rough);
      // slips
      if(rough>.02&&r()<.16*rough*rough&&!n.s){const k2=r();if(k2<.35){v-=.18;a.at=.9;}else if(k2<.65)dt+=.03+.05*rough;else if(k2<.85&&mono&&secs>.2){a.sc=(a.sc||0)+70*(r()<.5?1:-1);}else if(mono&&!didge&&secs>.25&&n.m+1<=I.hi&&n.m-2>=I.lo)a.slip=r()<.5?1:-2;}
      if(didge){v=n.v;dt*=.4;a.c=0;}
      a.t=Math.max(.012,a.t+dt);a.d=Math.max(.03,d);a.v=Math.max(.03,Math.min(1,v));for(const f of["v1","v2"])if(a[f]!==undefined&&(f!=="v2"||n.v2===undefined))a[f]=Math.max(.02,Math.min(1,a[f]));if(n.v2!==undefined)a.v2=Math.max(0,Math.min(1,n.v2+v-n.v));res.push(a);});
    if(organ)res.forEach(a=>{a.t=Math.max(.012,a.t);});
    // slurred notes join without a hole, whatever the timing did
    if(mono)for(let i=0;i<res.length-1;i++){const a=res[i],c=res[i+1];if(c._.s&&c._.b-a._.b-a._.d<.03){c.s=1;a.d=Math.max(.03,c.t-a.t);}else if(a.t+a.d>c.t-.004)a.d=Math.max(.03,c.t-a.t-.004);}
    const fin=[];for(const a of res){if(a.slip){const e=.05+.03*r();fin.push({...a,d:e,m:a.m+a.slip,v:a.v*.9,v1:undefined,v2:undefined});fin.push({...a,t:a.t+e,d:a.d-e,s:1,sc:0});}else fin.push(a);}
    return fin.sort((a,b)=>a.t-b.t).map(a=>{const e={};for(const k of["t","d","m","v","v1","v2","s","w","w2","g","p","z","x","c","at","re","gl","vb","vr","vo","sc"])if(a[k]!==undefined&&a[k]!==0||k==="t"||k==="d"||k==="m"||k==="v")e[k]=typeof a[k]==="number"&&k!=="m"&&k!=="s"&&k!=="z"?+a[k].toFixed(k==="t"||k==="d"?5:3):a[k];return e;});});
  // ---- the right foot of the pianist: a new pedal with every new harmony, just after the keys went down
  const pedals=T.map((x,ti)=>{const I=x.I;if(!I||I.kind!=="piano"||!x.n.length)return undefined;if(Array.isArray(x.t.ped))return x.t.ped.map(([b,v])=>[+(toSec(b)+LEAD).toFixed(4),v]).sort((a,b)=>a[0]-b[0]);const q=x.t.mus?traits({...x.t.mus}):g;if(x.t.ped===0||(x.t.mus?x.t.mus.style==="score":plain)||q.connect<.35)return [];
    const E=[],on=[...new Set(x.n.map(n=>+n.b.toFixed(3)))],ends=x.n.map(n=>n.b+n.d);let key="",low=0,lastB=-9;for(const b of on){const h=H.length?hAt(b+.02):null,bass=Math.min(...x.n.filter(n=>n.b<=b+.01&&n.b+n.d>b+.02).map(n=>n.m)),k=h?h.r+":"+(h.fit>.5?h.ch.join():"?"):"";const rest=!ends.some(e=>e>b-.6&&e<=b+64)?1:0;if(k!==key||(b%bar<.02&&b-lastB>=bar*1.9)||rest||bass<low-2&&bass<55){E.push(b);key=k;lastB=b;low=bass;}}
    const o=[];E.forEach((b,i)=>{const t0=toSec(b)+LEAD,t1=E[i+1]!==undefined?toSec(E[i+1])+LEAD:1e9;o.push([+(t0+.005).toFixed(4),0]);if(t1-t0>.28)o.push([+(t0+.085+.05*q.warm).toFixed(4),+(.72+.28*q.warm).toFixed(2)]);});
    const stop=Math.max(...x.n.map(n=>n.b+n.d));o.push([+(toSec(stop)+LEAD+.25+.5*q.warm).toFixed(4),0]);return o;});
  return {tracks:out,pedals,sec:toSec,beat:toBeat,end:toSec(end),phrases:P,lead:R.lead,keys:R.K,curve:{step:1/ST,tempo:i=>TPat(TP,i/ST)*mult[i],mult,level:lev,n:Math.min(N,Math.ceil(end*ST))}};
}
// what the DJ layer needs to know about the performance: seconds at every beat, the player's own notes, the strokes of the kick
const beatTimes=pf=>{const n=Math.ceil(pf.beat(pf.end))+8,T=new Array(n+1);for(let k=0;k<=n;k++)T[k]=pf.sec(k)+.12;return T;};
function fxOf(score,pf,INS,i){const t=score.tracks[i];if(!t||!t.fx)return null;const k=score.dj&&score.dj.kick!==undefined?score.dj.kick:score.tracks.findIndex(q=>q.ins==="clubkit"||q.ins==="schlagwerk"),K=[];
  if(k>=0&&t.fx.pump!==undefined||t.fx.auto&&t.fx.auto.pump)for(const n of pf.tracks[k]||[])if(n.m===36||n.m===35)K.push(n.t);
  return {fx:t.fx,T:pf.T||(pf.T=beatTimes(pf)),lev:INS[t.ins].mic||1,notes:pf.tracks[i].map(n=>[n.t,n.v]),keys:K};}
// a bell rings on after the piece: the last three seconds fade
const fadeRing=(I,o,r,sr)=>{if(!I.ring)return;const N=o.length,F=Math.min(N,Math.round(3*sr));for(let i=0;i<F;i++){const g=Math.pow(Math.sin(1.5708*i/F),2);o[N-1-i]*=g;r[N-1-i]*=g;}};
const ringOf=(I,n)=>Math.max(n.d,I.ring||0),echoes=s=>s.tracks.some(t=>t.fx&&(t.fx.echo||t.fx.auto&&t.fx.auto.echo))||!!s.dj;
const TPat=(T,b)=>{let i=T.length-1;while(i>0&&T[i].b>b)i--;return T[i].bpm;};
if(typeof module!=="undefined")module.exports={fadeRing,beatTimes,fxOf,ringOf,echoes,perform,readScore,STYLES,TRAITS,TUNINGS,traits};
