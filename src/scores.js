// ---------- built-in scores, concert pitch ----------
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function nm(s){const m=/^([A-G])([b#]?)(-?\d)$/.exec(s);return PC[m[1]]+(m[2]==="b"?-1:m[2]==="#"?1:0)+12*(+m[3]+1);}
// "F4:1.5 ~G4:.5 r:1" -> notes; ~ slurs from the previous note; unit in quarter notes
function seq(str,unit,v,start){let b=start||0;const o=[];for(const w of str.trim().split(/\s+/)){let[a,d]=w.split(":");d=(+d)*unit;const s=a[0]==="~";if(s)a=a.slice(1);
  if(a!=="r")o.push({b,d,m:nm(a),v,...(s?{s:1}:{})});b+=d;}return o;}
function swell(ns,f){return ns.map(n=>({...n,v:+Math.max(0,Math.min(1,n.v+f(n.b))).toFixed(2)}));}
const SCORES={};
SCORES.stille=()=>{
  const u=.5,dyn=b=>{const bar=b/3;return bar<4?-.05:bar<8?0:bar<10?.22:bar<11?.08:-.1;};
  const f1="F4:1.5 ~G4:.5 F4:1 D4:3 F4:1.5 ~G4:.5 F4:1 D4:3 C5:2 C5:1 A4:3 Bb4:2 Bb4:1 F4:3 G4:2 G4:1 Bb4:1.5 ~A4:.5 G4:1 F4:1.5 ~G4:.5 F4:1 D4:3 G4:2 G4:1 Bb4:1.5 ~A4:.5 G4:1 F4:1.5 ~G4:.5 F4:1 D4:3 C5:2 C5:1 Eb5:1.5 ~C5:.5 A4:1 Bb4:3 ~D5:3 Bb4:1.5 ~F4:.5 D4:1 F4:1.5 ~Eb4:.5 C4:1 Bb3:6";
  const f2="D4:1.5 ~Eb4:.5 D4:1 Bb3:3 D4:1.5 ~Eb4:.5 D4:1 Bb3:3 A4:2 A4:1 F4:3 F4:2 F4:1 D4:3 Eb4:2 Eb4:1 G4:1.5 ~F4:.5 Eb4:1 D4:1.5 ~Eb4:.5 D4:1 Bb3:3 Eb4:2 Eb4:1 G4:1.5 ~F4:.5 Eb4:1 D4:1.5 ~Eb4:.5 D4:1 Bb3:3 A4:2 A4:1 C5:1.5 ~A4:.5 F4:1 F4:3 ~Bb4:3 F4:1.5 ~D4:.5 Bb3:1 C4:1.5 ~A3:.5 A3:1 Bb3:6";
  const H="I I V I IV I IV I V I C I".split(" ");
  const ten={I:"F3:3 ~F3:3",V:"Eb4:3 C4:3",IV:"Bb3:3 G3:3",C:"F3:3 Eb3:3"},ar={I:"Bb2:1 ~D3:1 ~F3:1 Bb3:1 ~F3:1 ~D3:1",V:"A2:1 ~C3:1 ~F3:1 A3:1 ~F3:1 ~C3:1",IV:"Bb2:1 ~Eb3:1 ~G3:1 Bb3:1 ~G3:1 ~Eb3:1",C:"Bb2:1 ~D3:1 ~F3:1 A2:1 ~Eb3:1 ~C3:1"},
    tu={I:"Bb1:3 F1:3",V:"F2:3 C2:3",IV:"Eb2:3 Bb1:3",C:"F2:3 F1:3"};
  const j=o=>H.map((h,i)=>i===11?null:o[h]).filter(Boolean).join(" ");
  return {name:"Stille Nacht (Gruber, 1818)",bpm:66,bar:3,tracks:[
    {ins:"fluegel",pan:-.35,gain:1,notes:swell(seq(f1,u,.5),dyn)},{ins:"fluegel",pan:-.1,gain:.7,notes:swell(seq(f2,u,.38),dyn)},
    {ins:"tenorhorn",pan:.3,gain:.55,notes:swell(seq(j(ten)+" D3:6",u,.25),dyn)},{ins:"bariton",pan:.5,gain:.6,notes:swell(seq(j(ar)+" Bb2:6",u,.25),dyn)},
    {ins:"btuba",pan:.05,gain:.75,notes:swell(seq(j(tu)+" Bb1:6",u,.3),dyn)}]};
};
// Nachschlag: bass on the beat, two horns after it
const CH={I:{b:["Bb1","F2"],a:["D4","F3"],b2:"Bb3"},V:{b:["F2","C2"],a:["Eb4","A3"],b2:"C4"},IV:{b:["Eb2","Bb1"],a:["Eb4","G3"],b2:"Bb3"}};
SCORES.augustin=()=>{
  const m="F4:1.5 ~G4:.5 F4:.5 ~Eb4:.5 D4:1 Bb3:1 Bb3:1 C4:1 F3:1 F3:1 D4:1 Bb3:1 Bb3:1 F4:1.5 ~G4:.5 F4:.5 ~Eb4:.5 D4:1 Bb3:1 Bb3:1 C4:1 F3:1 F3:1 Bb3:2 r:1 C4:1 F3:1 F3:1 D4:1 Bb3:1 Bb3:1 C4:1 F3:1 F3:1 D4:1 Bb3:1 Bb3:1 F4:1.5 ~G4:.5 F4:.5 ~Eb4:.5 D4:1 Bb3:1 Bb3:1 C4:1 F3:1 F3:1 Bb3:2 r:1".replace(/([A-G]b?)(\d)/g,(_,a,o)=>a+(+o+1));
  const m2="D4:1.5 ~Eb4:.5 D4:.5 ~C4:.5 Bb3:1 F3:1 F3:1 A3:1 Eb3:1 Eb3:1 Bb3:1 F3:1 F3:1 D4:1.5 ~Eb4:.5 D4:.5 ~C4:.5 Bb3:1 F3:1 F3:1 A3:1 Eb3:1 Eb3:1 D3:2 r:1 A3:1 Eb3:1 Eb3:1 Bb3:1 F3:1 F3:1 A3:1 Eb3:1 Eb3:1 Bb3:1 F3:1 F3:1 D4:1.5 ~Eb4:.5 D4:.5 ~C4:.5 Bb3:1 F3:1 F3:1 A3:1 Eb3:1 Eb3:1 D3:2 r:1".replace(/([A-G]b?)(\d)/g,(_,a,o)=>a+(+o+1));
  const H="I I V I I I V I V I V I I I V I".split(" "),tu=[],t1=[],t2=[];
  H.forEach((h,i)=>{const c=CH[h],l=i%8===7;tu.push(c.b[i%2]+":.8 r:2.2");t1.push(l?"r:1 "+c.a[0]+":.5 r:1.5":`r:1 ${c.a[0]}:.45 r:.55 ${c.a[0]}:.45 r:.55`);t2.push(l?"r:1 "+c.a[1]+":.5 r:1.5":`r:1 ${c.a[1]}:.45 r:.55 ${c.a[1]}:.45 r:.55`);});
  return {name:"O du lieber Augustin (Vienna, trad.)",bpm:156,bar:3,tracks:[
    {ins:"fluegel",pan:-.35,gain:1,notes:seq(m,1,.6)},{ins:"fluegel",pan:-.1,gain:.65,notes:seq(m2,1,.45)},
    {ins:"tenorhorn",pan:.3,gain:.5,notes:seq(t1.join(" "),1,.35)},{ins:"tenorhorn",pan:.45,gain:.5,notes:seq(t2.join(" "),1,.35)},
    {ins:"btuba",pan:.05,gain:.85,notes:seq(tu.join(" "),1,.55)}]};
};
SCORES.marsch=()=>{
  const A="Bb4:.75 Bb4:.25 D5:.5 Bb4:.5 F5:1 D5:1 Eb5:.75 D5:.25 C5:.5 Eb5:.5 D5:1 Bb4:1 G4:.75 A4:.25 Bb4:.5 G4:.5 F4:1 D5:1 C5:.5 D5:.5 C5:.5 A4:.5 Bb4:1.5 r:.5";
  const B="C5:.75 C5:.25 C5:.5 D5:.5 Eb5:1 C5:1 D5:.75 D5:.25 D5:.5 Eb5:.5 F5:1 D5:1 G5:.75 F5:.25 Eb5:.5 G5:.5 F5:.75 Eb5:.25 D5:.5 F5:.5 Eb5:.5 C5:.5 A4:.5 C5:.5 Bb4:1 Bb4:.4 r:.6";
  const A2="F4:.75 F4:.25 Bb4:.5 F4:.5 D5:1 Bb4:1 C5:.75 Bb4:.25 A4:.5 C5:.5 Bb4:1 F4:1 Eb4:.75 F4:.25 G4:.5 Eb4:.5 D4:1 Bb4:1 A4:.5 Bb4:.5 A4:.5 F4:.5 D4:1.5 r:.5";
  const B2="A4:.75 A4:.25 A4:.5 Bb4:.5 C5:1 A4:1 Bb4:.75 Bb4:.25 Bb4:.5 C5:.5 D5:1 Bb4:1 Bb4:.75 Bb4:.25 Bb4:.5 Bb4:.5 D5:.75 C5:.25 Bb4:.5 D5:.5 C5:.5 A4:.5 F4:.5 A4:.5 D4:1 D4:.4 r:.6";
  const K="Bb2:1 ~D3:.5 ~F3:.5 Bb3:1.5 ~A3:.5 A3:1 ~G3:.5 ~F3:.5 F3:2 Eb3:1 ~G3:.5 ~Bb3:.5 Bb3:1 ~F3:1 Eb3:1 ~C3:1 Bb2:1.5 r:.5",
    K2="F3:1 ~G3:.5 ~A3:.5 A3:1 ~F3:1 F3:1 ~Bb3:1 Bb3:1 ~F3:1 G3:1 ~Bb3:1 Bb3:1 ~F3:1 F3:1 ~Eb3:1 D3:1 Bb2:.4 r:.6";
  const H="I I V I IV I V I V V I I IV I V I".split(" ");const HH=[...H,...H],tu=[],t1=[],t2=[];
  HH.forEach((h,i)=>{const c=CH[h];if(i===31){tu.push("Bb1:.8 r:.2 Bb1:.4 r:.6");t1.push("D4:.8 r:.2 D4:.4 r:.6");t2.push("Bb3:.8 r:.2 Bb3:.4 r:.6");return;}
    tu.push(`${c.b[0]}:.7 r:.3 ${c.b[1]}:.7 r:.3`);t1.push(`r:.5 ${c.a[0]}:.3 r:.7 ${c.a[0]}:.3 r:.2`);t2.push(`r:.5 ${c.b2}:.3 r:.7 ${c.b2}:.3 r:.2`);});
  const tw=(a,b)=>[a,b,a,b].join(" ");
  return {name:"Kleiner Marsch (written for this page)",bpm:112,bar:2,tracks:[
    {ins:"trompete",pan:-.45,gain:.8,notes:seq(tw(A,B),1,.7)},{ins:"trompete",pan:-.25,gain:.6,notes:seq(tw(A2,B2),1,.55)},
    {ins:"fluegel",pan:0,gain:.45,notes:seq(t1.join(" "),1,.45)},{ins:"tenorhorn",pan:.2,gain:.5,notes:seq(t2.join(" "),1,.4)},
    {ins:"bariton",pan:.45,gain:.8,notes:seq(tw(K,K2),1,.6)},{ins:"btuba",pan:.05,gain:.9,notes:seq(tu.join(" "),1,.6)}]};
};
// ---- a small notation for the pieces below
// [~]note:length  ~ slur, ' short, ! accent, Eb5/E5:1 grace note, @.5 loudness from here, <.8 grow or fade to .8 until the next @ or <
function voice(str,start,o={}){let b=start,v=o.v||.5,from=null;const N=[],tr=o.tr||0,ramp=to=>{if(from){const n=N.length-from.i;for(let k=from.i;k<N.length;k++)N[k].v=from.v+(from.to-from.v)*(k-from.i+1)/n;v=from.to;from=null;}};
  for(let w of str.trim().split(/\s+/)){if(w==="|")continue;if(w[0]==="@"){ramp();v=+w.slice(1);continue;}if(w[0]==="<"){ramp();from={i:N.length,v,to:+w.slice(1)};continue;}
    let s=0,st=0,ac=0;if(w[0]==="~"){s=1;w=w.slice(1);}while(/['!]$/.test(w)){if(w.endsWith("'"))st=1;else ac=1;w=w.slice(0,-1);}
    let[a,d]=w.split(":");d=+d*(o.u||1);if(a!=="r"){let g=null;if(a.includes("/"))[g,a]=a.split("/");const n={b,d:st?Math.min(d*.5,.42):d,m:nm(a)+tr,v,...(s?{s:1}:{}),...(ac?{ac:1}:{})};
      if(g){const q=o.g||.11;N.push({b:b-q*.4,d:q,m:nm(g)+tr,v,...(s?{s:1}:{})});n.b=b+q*.6;n.d-=q*.6;n.s=1;}N.push(n);}b+=d;}
  ramp();N.forEach(n=>{if(n.ac){n.v+=.13;delete n.ac;}n.v=+Math.max(.03,Math.min(1,n.v)).toFixed(3);});return N;}
// swing the off-beats, lean behind or ahead of the beat
function feel(t,o){const sw=o.sw||.5,W=b=>{const i=Math.floor(b+1e-6),f=b-i;return i+(f<.5?f*sw/.5:sw+(f-.5)*(1-sw)/.5);};
  return t.map(n=>{const j=n.s?0:(o.lag||0),b=W(n.b),e=W(n.b+n.d);return {...n,b:+Math.max(0,b+j).toFixed(4),d:+Math.max(.03,e-b-(n.s?0:Math.max(0,j))).toFixed(4)};}).sort((a,b)=>a.b-b.b||a.m-b.m);} // jit, dyn and seed of older pieces are the business of the musician now

// Es ist ein Ros: symphonic fantasy on the old Christmas song (melody Speyer 1599, setting Praetorius 1609). Everything around the melody is new and written for this page.
SCORES.ros=()=>{
  const T={};for(const k of["v1","v2","va","vc","kb","fl","ob","kl","hn","hp","pk","so"])T[k]=[];let Z=0;const add=(k,b,s,o)=>T[k].push(...voice(s,Z+b,o));
  // harp figures: [length, chord] after each other, u = one step
  const arp=(b,v,u,list)=>{for(const [len,c]of list){const p=c.split(" ").map(nm),n=Math.round(len/u),P=u<.3?[0,1,2,3,4,5,6,7]:n<=3?[0,2,4]:[0,1,2,3,4,3];for(let k=0;k<n;k++)T.hp.push({b:Z+b+k*u,d:Math.max(u,len-k*u),m:p[Math.min(P[k%P.length],p.length-1)],v:+(v*(k?.80+.05*(k%3):1)).toFixed(3)});b+=len;}};
  const roll=(b,c,v,d)=>c.split(" ").forEach(n=>T.hp.push({b:Z+b,d:d||4,m:nm(n),v})),pizz=(k,l,v)=>{for(const [b,m]of l)T[k].push({b:Z+b,d:.9,m:nm(m),v,z:1});},pk=(b,d,m,v,v2)=>T.pk.push({b:Z+b,d,m:nm(m),v,...(v2===undefined?{}:{v2,z:1})});

  // ---- 1. The song, strings alone. F major
  add("v1",2,"@.40 C5:2 | C5:1 C5:1 <.50 D5:1 C5:1 | C5:2 A4:2 | @.46 Bb4:2 A4:1 G4:2 <.36 F4:2 E4:1 | F4:3");
  add("v2",2,"@.30 A4:2 | A4:1 F4:1 <.38 F4:1 F4:1 | E4:2 D4:2 | @.34 D4:2 C4:1 D4:1 | C4:1 C4:2 ~Bb3:1 | A3:3");
  add("va",2,"@.30 C4:2 | C4:1 A3:1 <.38 Bb3:1 A3:1 | G3:2 F3:2 | @.34 G3:2 F3:1 G3:1 | G3:1 A3:1 G3:2 | F3:3");
  add("vc",2,"@.32 F3:2 | F3:1 F3:1 <.40 Bb2:1 F3:1 | C3:2 D3:2 | @.36 G2:2 A2:1 Bb2:1 | C3:4 | F2:3");
  add("kb",8,"@.30 C2:2 D2:2 | G1:2 A1:1 Bb1:1 | C2:4 | F1:3");
  add("v1",23,"@.36 A4:1 | G4:1 E4:1 F4:1 D4:1 | C4:2.5");
  add("v2",23,"@.28 F4:1 | C4:1 C4:1 A3:1 B3:1 | G3:2.5");
  add("va",23,"@.28 C4:1 | G3:1 G3:1 F3:1 G3:1 | E3:2.5");
  add("vc",23,"@.32 F3:1 | E3:1 C3:1 D3:1 G2:1 | C3:2.5");
  add("v1",31,"@.42 C5:1 | C5:1 C5:1 <.56 D5:1 C5:1 | C5:2 A4:2 | @.52 Bb4:2 A4:1 G4:2 <.34 F4:2 E4:1 | F4:4");
  add("v2",31,"@.34 F4:1 | F4:1 E4:1 <.44 F4:1 F4:1 | F4:1 ~E4:1 D4:2 | @.40 D4:2 C4:1 D4:1 <.28 C4:1 D4:1 ~C4:1 ~Bb3:1 | C4:4");
  add("va",31,"@.34 C4:1 | A3:1 C4:1 <.44 Bb3:1 C4:1 | Bb3:2 A3:2 | @.42 G3:2 F3:1 G3:1 <.30 G3:1 F3:1 G3:2 | A3:4");
  add("vc",31,"@.38 A2:1 | D3:1 A2:1 <.48 Bb2:1 A2:1 | G2:1 ~C3:1 D3:1 ~C3:1 | @.44 Bb2:1 ~G2:1 A2:1 Bb2:1 <.32 C3:1 D3:1 C3:2 | F2:4");
  add("kb",36,"@.32 G1:1 ~C2:1 D2:2 | @.36 G1:2 A1:1 Bb1:1 <.26 C2:1 D2:1 C2:2 | F1:4");

  // ---- 2. Flute and harp, then the oboe sings and the flute dances above it
  const F="F2 C3 F3 A3 C4",Bb="Bb2 F3 Bb3 D4 F4",Cc="C3 G3 C4 E4 G4",Dm="D3 A3 D4 F4 A4",Gm="G2 D3 G3 Bb3 D4",FA="A2 F3 A3 C4 F4",GB="Bb2 G3 Bb3 D4 G4",song=[[2,F],[2,F],[1,Bb],[1,F],[2,Cc],[2,Dm],[2,Gm],[1,FA],[1,GB],[1,Cc],[1,"C3 A3 C4 F4 A4"],[1,"C3 G3 C4 F4 G4"],[1,"C3 G3 Bb3 C4 E4"],[2,F]],base=[[0,"F2"],[2,"F2"],[4,"Bb2"],[5,"F2"],[6,"C3"],[8,"D3"],[10,"G2"],[12,"A2"],[13,"Bb2"],[14,"C3"],[16,"C2"],[18,"F2"]];
  arp(48,.26,.5,[[4,F],[4,"F2 D3 F3 Bb3 D4"]]);arp(56,.27,1/3,[[2,F]]);arp(58,.28,1/3,song);
  add("kl",52,"@.28 F4:2 ~D4:1 ~Bb3:1 | ~C4:2.5");
  add("fl",58,"@.40 C6:2 | C6:1 C6:.5 ~D6:.25 ~C6:.25 <.52 D6:1 C6:1 | C6:1.5 ~Bb5:.25 ~A5:.25 A5:2 | @.48 Bb5:1 ~C6:.5 ~Bb5:.5 A5:1 G5:1.5 ~A5:.25 ~G5:.25 <.38 F5:1.5 ~G5:.25 ~F5:.25 E5:1 | F5:1.5");
  add("v2",60,"@.27 A4:2 Bb4:1 A4:1 | G4:2 F4:2 | G4:2 F4:1 F4:1 | E4:1 F4:1 F4:1 ~E4:1 | F4:2");
  add("va",60,"@.27 F4:2 F4:1 F4:1 | E4:2 D4:2 | D4:2 C4:1 D4:1 | C4:1 C4:1 C4:1 ~Bb3:1 | A3:2");
  pizz("vc",base.slice(1).map(([b,m])=>[b+58,m]),.34);
  arp(78,.30,1/3,song);
  add("ob",78,"@.44 C5:2 | C5:1 C5:1 <.56 D5:1 C5:1 | C5:2 A4:2 | @.50 Bb4:2 A4:1 G4:2 <.40 F4:2 E4:1 | F4:2.5");
  add("fl",81,"@.36 F5:.25 ~A5:.25 ~C6:.25 ~A5:.25 D6:.5 ~Bb5:.25 ~D6:.25 C6:.25' A5:.25' F5:.25' A5:.25' | G5:.25 ~C6:.25 ~E6:.5 E6:.25 ~D6:.25 ~C6:.25 ~G5:.25 A5:.5 ~D6:.5 D6:.25 ~C6:.25 ~Bb5:.25 ~A5:.25 | @.40 Bb5:.25 ~C6:.25 ~D6:.5 D6:.25 ~Bb5:.25 ~G5:.25 ~Bb5:.25 C6:.5 ~A5:.5 D6:.5 ~Bb5:.5 | E6:.5 ~C6:.5 C6:.25 ~D6:.25 ~C6:.25 ~A5:.25 <.30 G5:.5 ~C6:.5 Bb5:.25 ~C6:.25 ~Bb5:.25 ~G5:.25 | A5:.5 ~C6:2");
  add("v2",78,"@.28 F4:2 | F4:2 F4:1 F4:1 | E4:2 D4:2 | D4:2 C4:1 D4:1 | C4:1 C4:1 C4:1 ~Bb3:1 | A3:2.5");
  add("va",78,"@.28 A3:2 | A3:2 Bb3:1 A3:1 | G3:2 A3:2 | G3:2 F3:1 G3:1 | G3:1 A3:1 G3:2 | F3:2.5");
  pizz("vc",base.map(([b,m])=>[b+78,m]),.36);pizz("kb",[[80,"F1"],[82,"Bb1"],[84,"C2"],[86,"D2"],[88,"G1"],[90,"A1"],[91,"Bb1"],[92,"C2"],[96,"F1"]],.34);

  // ---- 3. The middle phrase goes astray: clarinet, oboe, then horn and cellos in D minor
  add("kl",99,"@.42 A4:1 | <.48 G4:1 E4:1 F4:1 D4:1 | @.42 C4:2.5");
  add("v2",99,"@.29 F4:1 | E4:1 C4:1 C4:1 B3:1 | G3:2.5");add("va",99,"@.29 C4:1 | C4:1 G3:1 A3:1 G3:1 | E3:2.5");add("vc",99,"@.30 F3:1 | C3:1 C3:1 A2:1 G2:1 | C3:2.5");
  Z=4;
  add("ob",103,"@.46 D5:1 | <.52 C5:1 A4:1 Bb4:1 G4:1 | @.44 A4:2.5");
  add("v1",103,"@.30 Bb4:1 | A4:1 F4:1 G4:1 E4:1 | E4:2.5");add("v2",103,"@.30 G4:1 | F4:1 D4:1 D4:1 C#4:1 | C#4:2.5");add("va",103,"@.30 D4:1 | C4:1 A3:1 Bb3:1 Bb3:1 | A3:2.5");add("vc",103,"@.32 G2:1 | A2:1 D3:1 G2:1 E3:1 | A2:2");
  add("vc",110,"@.50 A3:2 | A3:1 A3:1 <.60 Bb3:1 A3:1 | A3:2 F3:2 | @.56 G3:2 F3:1 E3:2 <.48 D3:2 C#3:1 | D3:4");
  add("hn",110,"@.34 A3:2 | A3:1 A3:1 <.44 Bb3:1 A3:1 | A3:2 F3:2 | @.40 G3:2 F3:1 E3:2 <.34 D3:2 C#3:1 | D3:3");
  add("v2",112,"@.28 D4:.5 ~F4:.5 ~A4:.5 ~F4:.5 D4:.5 ~G4:.5 D4:.5 ~F4:.5 | C#4:.5 ~E4:.5 ~A4:.5 ~E4:.5 D4:.5 ~F4:.5 ~A4:.5 ~F4:.5 | D4:.5 ~G4:.5 ~Bb4:.5 ~G4:.5 C4:.5 ~F4:.5 C#4:.5 ~G4:.5 | ~A4:.5 ~G4:.5 D4:.5 ~F4:.5 ~A4:.5 ~F4:.5 C#4:.5 ~G4:.5 | D4:.5 ~F4:.5 ~A4:.5 ~F4:.5 ~D4:2");
  add("v1",116,"@.30 E5:2 D5:2 | D5:1 ~Bb4:1 C5:1 C#5:1 | ~E5:1 F5:1 ~D5:1 E5:1 | D5:3");
  add("va",112,"@.28 F4:2 G4:1 F4:1 | E4:2 F4:2 | Bb3:2 A3:1 G3:1 | G3:1 F3:1 ~A3:1 G3:1 | F3:4");
  add("kb",110,"@.36 D2:2 | D2:4 | A1:2 D2:2 | G1:2 A1:1 A1:1 | A1:4 | D2:4");
  // the first notes climb: B flat, C minor, D minor, and the dominant of G
  add("v1",131,"@.46 F4:.5 ~A4:.5 | D5:1 D5:1 <.56 Eb5:1 D5:1 | @.54 Eb5:1 Eb5:1 <.64 F5:1 Eb5:1 | @.62 F5:1 F5:1 <.74 G5:1 F5:1 | @.70 F#5:1 G5:1 <.86 A5:1 C6:1 ~A5:1 ~C6:1".replace("C6:1 ~A5:1 ~C6:1","C6:1"));
  add("ob",132,"@.44 D5:1 D5:1 <.52 Eb5:1 D5:1 | @.52 Eb5:1 Eb5:1 <.60 F5:1 Eb5:1 | @.60 F5:1 F5:1 <.70 G5:1 F5:1 | @.70 F#5:1 G5:1 <.80 F#5:2");
  add("va",132,"@.40 Bb3:.5 ~D4:.5 ~F4:.5 ~D4:.5 Bb3:.5 ~Eb4:.5 ~F4:.5 ~D4:.5 | <.56 C4:.5 ~Eb4:.5 ~G4:.5 ~Eb4:.5 C4:.5 ~F4:.5 ~G4:.5 ~Eb4:.5 | <.66 D4:.5 ~F4:.5 ~A4:.5 ~F4:.5 D4:.5 ~G4:.5 ~A4:.5 ~F4:.5 | <.78 D4:.5 ~F#4:.5 ~D4:.5 ~G4:.5 D4:.5 ~F#4:.5 ~A4:.5 ~F#4:.5");
  add("v2",132,"@.42 F4:1 F4:1 <.52 G4:1 F4:1 | @.50 G4:1 G4:1 <.60 Ab4:1 G4:1 | @.58 A4:1 A4:1 <.70 Bb4:1 A4:1 | @.68 A4:1 Bb4:1 <.80 C5:1 D5:1");
  add("vc",132,"@.50 Bb2:2 <.58 G2:1 Bb2:1 | C3:2 F2:1 C3:1 | <.70 D3:2 Bb2:1 D3:1 | <.82 D3:2 C3:1 A2:1");
  add("hn",136,"@.44 G3:2 <.56 Ab3:1 G3:1 | A3:2 Bb3:1 A3:1 | <.78 A3:1 Bb3:1 C4:1 D4:1");
  add("kb",132,"@.42 Bb1:2 G1:1 Bb1:1 | <.56 C2:2 F1:1 C2:1 | <.66 D2:2 Bb1:1 D2:1 | <.76 D2:4");
  add("kl",140,"@.40 A4:.5 ~D5:.5 ~F5:.5 ~D5:.5 Bb4:.5 ~D5:.5 A4:.5 ~D5:.5 | <.62 A4:.5 ~D5:.5 Bb4:.5 ~D5:.5 A4:.5 ~C5:.5 ~F#5:.5 ~C5:.5");
  add("fl",144,"@.50 A5:.5 ~F#5:.25 ~A5:.25 Bb5:.5 ~G5:.5 <.78 C6:.25 ~D6:.25 ~C6:.25 ~A5:.25 ~F#5:.25 ~A5:.25 ~C6:.25 ~D6:.25");
  pk(136,3.9,"C3",.12,.28);pk(140,3.9,"D3",.26,.42);pk(144,5.8,"D3",.38,.8);roll(144,"D2 A2 D3",.5);arp(146,.5,.25,[[2,"D3 F#3 A3 C4 D4 F#4 A4 C5"],[2,"C3 F#3 A3 C4 D4 F#4 A4 D5"]]);
  add("v1",148,"@.86 ~A5:1 ~C6:1");add("v2",148,"@.80 F#4:.5 ~A4:.5 ~C5:.5 ~F#5:.5");add("va",148,"@.80 D4:.5 ~F#4:.5 ~A4:.5 ~C5:.5");add("vc",148,"@.84 F#2:1 ~A2:1");add("kb",148,"@.78 D2:2");add("hn",148,"@.80 C4:1 ~D4:1");add("fl",148,"@.80 E6:.25 ~D6:.25 ~C6:.25 ~A5:.25 ~F#5:.25 ~A5:.25 ~C6:.25 ~D6:.25");add("ob",148,"@.8 A4:1 ~F#5:1");

  // ---- 4. The whole orchestra. G major
  Z=6;
  add("v1",148,"@.86 D6:2 | D6:1 D6:1 <.94 E6:1 D6:1 | D6:2 B5:2 | @.88 C6:2 B5:1 A5:2 <.80 G5:2 F#5:1 | G5:3");
  add("v2",148,"@.80 D5:2 | D5:1 B4:1 <.88 C5:1 D5:1 | D5:1 ~F#5:1 E5:2 | @.80 E5:2 D5:1 E5:1 | <.72 D5:1 B4:1 D5:1 ~C5:1 | B4:3");
  add("va",148,"@.76 B4:2 | B4:1 G4:1 <.84 G4:1 B4:1 | A4:2 G4:2 | @.78 A4:1 ~G4:1 G4:1 A4:1 | <.70 A4:1 G4:1 G4:1 ~A4:1 | G4:3");
  add("vc",148,"@.80 G3:2 | G3:1 B2:1 <.86 C3:1 G2:1 | D3:2 E3:1 ~D3:1 | @.80 C3:1 ~A2:1 B2:1 C3:1 | <.72 D3:1 E3:1 D3:2 | G2:3");
  add("kb",148,"@.72 G1:2 | G1:1 B1:1 C2:1 G1:1 | D2:2 E2:2 | @.74 A1:2 B1:1 C2:1 | <.66 D2:1 E2:1 D2:2 | G1:3");
  add("hn",148,"@.80 G3:1 ~B3:1 | D4:1.5 ~B3:.5 <.88 E4:1 ~D4:1 | F#4:1.5 ~D4:.5 G4:1 ~E4:1 | @.82 A4:1 ~E4:1 D4:1 E4:1 | <.74 F#4:1 G4:1 D4:2 | B3:3");
  add("fl",148,"@.72 B5:2 | D6:.5 ~B5:.25 ~C6:.25 D6:.5 ~B5:.5 <.82 E6:.5 ~C6:.5 D6:.5 ~B5:.5 | D6:1.5 ~C6:.25 ~A5:.25 B5:1 ~E6:1 | C6:1 ~E6:1 D6:1 C6:.5 ~E6:.5 | D6:.5 ~A5:.5 B5:.5 ~E6:.5 D6:1 C6:.5 ~A5:.5 | B5:3");
  add("ob",148,"@.70 G5:2 | G5:1 D5:1 <.78 E5:1 G5:1 | F#5:2 G5:2 | @.72 E5:2 D5:1 E5:1 | <.66 F#5:1 G5:1 D5:1 F#5:1 | G5:3");
  pk(149.97,2,"G2",.80);pk(154,1.9,"D3",.48,.5);pk(162,.9,"D3",.5);pk(164,1.95,"D3",.40,.56);pk(166,3,"G2",.62);roll(148,"G2 D3 G3 B3 D4 G4",.6,2);
  const G="G2 D3 G3 B3 D4 G4 B4 D5";arp(150,.44,.25,[[1,G],[1,"B2 G3 B3 D4"],[1,"C3 G3 C4 E4"],[1,"G2 D3 G3 B3"],[2,"D3 A3 D4 F#4 A4 D5 A4 F#4"],[2,"E3 B3 E4 G4 B4 E5 B4 G4"],[2,"A2 E3 A3 C4 E4 A4 C5 E5"],[1,"B2 G3 B3 D4"],[1,"C3 A3 C4 E4"],[1,"D3 A3 D4 F#4"],[1,"E3 B3 E4 G4"],[1,"D3 G3 B3 D4"],[1,"D3 A3 C4 F#4"],[2,G]]);
  // suddenly quiet: the middle phrase
  add("v1",169,"@.40 B4:1 | <.44 A4:1 F#4:1 G4:1 E4:1 | <.26 D4:1.5");
  add("kl",169,"@.30 B3:1 | A3:1 F#3:1 G3:1 E3:1 | <.2 D3:1.5");
  add("v2",169,"@.32 D4:1 | D4:1 D4:1 B3:1 C#4:1 | <.2 A3:2");
  add("va",169,"@.32 G3:1 | F#3:1 A3:1 G3:1 A3:1 | <.2 F#3:2");
  add("vc",169,"@.36 G2:1 | D3:1 D3:1 G2:1 A2:1 | <.2 D3:2");

  // ---- 5. One violin remembers the song; horn, flute and harp say good night
  add("so",176,"@.42 D5:2 | D5:1 D5:1 <.52 E5:1 D5:1 | D5:2 ~B4:2 | @.48 C5:2 ~B4:1 A4:2 <.34 G4:1.5 ~A4:.25 ~G4:.25 ~F#4:1 | G4:2 <.38 B4:1 ~D5:1 | G5:4 <.16 ~B5:2 ~D6:6");
  add("v2",178,"@.27 B4:2 C5:1 B4:1 | A4:2 G4:2 | A4:2 G4:1 E4:1 | F#4:1 E4:1 D4:1 ~C4:1 | B3:4 | Eb4:2 ~D4:2 | D4:8");
  add("va",178,"@.27 G4:2 G4:1 G4:1 | F#4:2 E4:2 | E4:2 D4:1 C4:1 | A3:1 B3:1 A3:2 | G3:4 | C4:2 ~B3:2 | B3:8");
  add("vc",178,"@.29 G3:2 C3:1 B2:1 | D3:2 E3:2 | A2:2 B2:1 C3:1 | D3:1 E3:1 D3:2 | G2:4 | G2:4 | G2:8");
  add("kb",190,"@.27 D2:1 E2:1 D2:2 | G1:4 | G1:4 | G1:8");
  add("hn",194,"@.29 G3:1 ~A3:1 ~B3:1 ~D4:1 | C4:2 ~B3:2 | <.14 G3:5");
  arp(178,.24,1/3,[[2,"G2 D3 G3 B3 D4"],[1,"C3 G3 C4 E4 G4"],[1,"B2 D3 G3 B3 D4"],[2,"D3 A3 D4 F#4 A4"],[2,"E3 B3 E4 G4 B4"],[2,"A2 E3 A3 C4 E4"],[1,"B2 G3 B3 D4 G4"],[1,"C3 A3 C4 E4 A4"],[1,"D3 A3 D4 F#4 A4"],[1,"E3 B3 E4 G4 B4"],[1,"D3 G3 B3 D4 G4"],[1,"D3 A3 C4 D4 F#4"],[2,"G2 D3 G3 B3 D4"],[2,"G2 D3 G3 B3 D4"],[2,"G2 Eb3 G3 C4 Eb4"],[2,"G2 D3 G3 B3 D4"]]);
  add("fl",198,"@.29 C6:1 ~Eb6:1 ~D6:2 | <.12 B5:5");roll(202,"G2 D3 G3 B3 D4 G4",.26,8);T.hp.push({b:Z+204,d:5,m:nm("D5"),v:.22},{b:Z+205,d:5,m:nm("G5"),v:.2},{b:Z+206,d:4,m:nm("B5"),v:.17});pk(202,4,"G2",.1,.03);
  const srt=k=>T[k].sort((a,b)=>a.b-b.b||a.m-b.m);
  return {name:"Es ist ein Ros, fantasy for orchestra",bpm:66,bar:4,env:{room:"saal",wet:100},mus:{style:"singer"},phrases:[23,31,48,58,78,99,107,114,135,154,175,182,200],tempos:[{b:0,bpm:66},{b:48,bpm:69},{b:99,bpm:66},{b:114,bpm:72},{b:136,bpm:80},{b:148,bpm:74},{b:154,bpm:66},{b:175,bpm:62},{b:196,bpm:60}],tracks:[
    {ins:"violinen",label:"Violins I",leads:[[0,48],[135,182]],pan:-.62,gain:.9,notes:srt("v1")},{ins:"violinen",label:"Violins II",pan:-.3,gain:.85,who:1,notes:srt("v2")},{ins:"bratschen",label:"Violas",pan:.18,gain:.9,notes:srt("va")},{ins:"celli",label:"Cellos",leads:[[114,135]],pan:.5,gain:.9,notes:srt("vc")},{ins:"baesse",label:"Double basses",pan:.68,gain:.68,notes:srt("kb")},
    {ins:"floete",leads:[[58,78]],pan:-.12,gain:1.6,ride:16,notes:srt("fl")},{ins:"oboe",leads:[[78,99],[107,114]],pan:.1,gain:1.75,ride:16,notes:srt("ob")},{ins:"klarinette",leads:[[52,58],[99,107]],pan:-.2,gain:1.1,ride:14,notes:srt("kl")},{ins:"waldhorn",pan:-.4,gain:.36,ride:14,notes:srt("hn")},
    {ins:"harfe",pan:-.5,gain:1.4,role:"acc",notes:srt("hp")},{ins:"pauken",pan:.35,gain:.4,notes:srt("pk")},{ins:"violine",label:"Solo violin",pan:-.22,gain:.95,leads:[[182,220]],notes:srt("so")}]};
};

// Für Manfred: a birthday song for five players, one late-evening swing from the first bar to the last.
SCORES.manfred=()=>{
  const T={fh:[],kl:[],gt:[],kb:[],dr:[]},B=n=>n*4,add=(k,bar,s)=>T[k].push(...voice(s,B(bar),{})),put=(k,b,d,m,v,o)=>T[k].push({b,d,m:typeof m==="string"?nm(m):m,v,...o});
  const K={Bb:"Bb2 F3 G3 D4",Ah:"A2 G3 C4 Eb4",D7:"D3 F#3 A3 C4",Gm:"G2 F3 Bb3 D4",Fm:"F2 Eb3 Ab3 C4",B7:"Bb2 F3 Ab3 D4",Eb:"Eb3 G3 Bb3 C4",Em:"Eb3 Gb3 Bb3 C4",Dm:"D3 F3 A3 C4",G7:"G2 F3 B3 D4",Cm:"C3 Eb3 G3 Bb3",F7:"F2 Eb3 A3 C4",C7:"C3 E3 G3 Bb3",F6:"F2 D3 A3 C4"};
  const strum=(b,d,c,v)=>K[c].split(" ").forEach((m,j)=>put("gt",b+j*.02,d,m,v*(1-.04*j),{w:.3}));
  const each=(bar,H,f)=>H.split("|").forEach((h,i)=>{const c=h.trim().split(" ");c.forEach((x,j)=>f(B(bar+i)+j*4/c.length,4/c.length,x,i));});
  const comp=(bar,H,v)=>each(bar,H,(b,d,c,i)=>{if(d===4){strum(b,2.3,c,v);strum(b+2.5,1.2,c,v-.06);}else strum(b,1.75,c,v);});
  const bass=(bar,s,v)=>s.split("|").forEach((l,i)=>{let b=B(bar+i);const w=l.trim().split(" "),u=4/w.length;w.forEach((m,k)=>{put("kb",b,u*.94,m,v-(k%2?.04:0),{z:1});b+=u;});});
  const D=(b,m,v)=>put("dr",b,.2,m,v),drums=(bar,n,v)=>{for(let i=0;i<n;i++){const b=B(bar+i);for(let k=0;k<4;k++){D(b+k,51,v+(k%2?.05:0));if(k%2){D(b+k+.5,51,v-.09);D(b+k,42,v+.02);}}D(b,36,v-.04);if(i%4===3)D(b+3.5,38,v-.06);}};
  const h6="Bb|Ah D7|Gm|Fm B7|Eb|Em|",A1=h6+"Dm G7|Cm F7",A2=h6+"Cm F7|Bb",Br="Fm B7|Eb|Gm C7|F6|Ah D7|Gm|C7|Cm F7",Tag="Eb|Em|Dm G7|Cm F7";
  // two beats to the bar at first, walking later, always the same falling line
  const t6="Bb1 F1|A1 D2|G1 D2|F1 Bb1|Eb2 Bb1|Eb2 C2|",w6="Bb1 D2 F2 Bb1|A1 C2 D2 F#1|G1 D2 Bb1 G1|F1 Ab1 Bb1 D2|Eb2 Bb1 C2 G1|Eb2 Bb1 Gb1 Eb2|",wB="F1 Ab1 Bb1 D2|Eb2 Bb1 G1 Bb1|G1 Bb1 C2 E1|F1 A1 C2 Bb1|A1 C2 D2 F#1|G1 Bb1 D2 B1|C2 Bb1 G1 E1|C2 G1 F1 A1";
  const m6="D5:2 ~C5:1 Bb4:1 | C5:1.5 ~A4:.5 F#4:1 ~A4:1 | Bb4:2.5 r:.5 G4:.5 ~A4:.5 | Bb4:1.5 ~Ab4:.5 D5:1.5 ~C5:.5 | C5:1 ~Bb4:1 G4:2 | C5:1 ~Bb4:1 Gb4:2 | ",
    e1="F4:1 ~A4:.5 ~C5:.5 B4:2 | Bb4:1 ~G4:1 A4:1 F4:.5 ~G4:.5",e2="Eb5:1.5 ~D5:.5 C5:1 ~A4:1 | Bb4:3 r:1";
  const top="C5:1 ~Eb5:1 D5:1.5 ~Bb4:.5 | Bb4:2.5 r:.5 Bb4:.5 ~C5:.5 | D5:1 ~F5:1 E5:1.5 ~C5:.5 | C5:2.5 r:.5 C5:.5 ~D5:.5 | Eb5:1.5 ~D5:.5 C5:1 ~A4:1 | Bb4:1.5 ~A4:.5 ~G4:1 D5:1 | E5:1.5 ~D5:.5 ~C5:1 ~G4:1 | Eb5:1 ~C5:1 A4:1 F4:.5 ~G4:.5",
    und="Ab4:1 ~C5:1 Bb4:1.5 ~F4:.5 | G4:2.5 r:.5 G4:.5 ~G4:.5 | Bb4:1 ~D5:1 C5:1.5 ~G4:.5 | A4:2.5 r:.5 A4:.5 ~A4:.5 | C5:1.5 ~A4:.5 F#4:2 | G4:1.5 ~F4:.5 ~D4:1 Bb4:1 | C5:1.5 ~Bb4:.5 ~E4:2 | C5:1 ~G4:1 F4:1 r:1".replace("G4:.5 ~G4:.5","G4:1").replace("A4:.5 ~A4:.5","A4:1"),
    long="F4:3 ~D4:1 | Eb4:2 ~D4:2 | D4:3 r:1 | Eb4:2 ~D4:2 | Bb3:2 ~C4:2 | C4:3.5 r:.5 | ";
  // 0 the guitar opens with the heart of the tune
  comp(0,Tag,.30);add("gt",0,"@.46 C5:1 Bb4:1 G4:2 | C5:1 Bb4:1 Gb4:2 | F4:1 A4:.5 C5:.5 B4:2 | Bb4:1 G4:1 A4:2");bass(0,"Eb2 Bb1|Eb2 C2|D2 G1|C2 F1",.42);
  // 4 the song
  add("fh",3,"@.42 r:3 F4:.5 ~G4:.5 | @.46 "+m6+e1);comp(4,A1,.33);bass(4,t6+"D2 G1|C2 F1",.48);drums(4,8,.24);
  add("fh",12,"@.50 "+m6+e2);add("kl",12,"@.34 "+long+"Bb3:2 ~A3:2 | D4:3 r:1");comp(12,A2,.34);bass(12,t6+"C2 F1|Bb1 F1",.5);drums(12,8,.25);
  add("fh",20,"@.52 "+top);add("kl",20,"@.46 "+und);comp(20,Br,.34);bass(20,wB,.52);drums(20,8,.26);
  add("fh",28,"@.54 "+m6+e2);add("kl",28,"@.36 "+long+"Bb3:2 ~A3:2 | D4:3 r:1");comp(28,A2,.35);bass(28,w6+"C2 G1 F1 A1|Bb1 F1 G1 A1",.52);drums(28,8,.27);
  // 36 clarinet tells it in its own words, then the flugelhorn
  add("kl",36,"@.50 r:.5 F4:.5 ~Bb4:.5 ~D5:.5 F5:1.5 ~D5:.5 | Eb5:1 ~C5:.5 ~A4:.5 F#4:.5 ~A4:.5 ~C5:.5 ~D5:.5 | Bb4:2 r:.5 D5:.5 ~C5:.5 ~Bb4:.5 | Ab4:.5 ~C5:.5 Eb5:1 D5:.5 ~Bb4:.5 ~Ab4:.5 ~F4:.5 | G4:1.5 ~Bb4:.5 C5:1 ~Eb5:1 | C5:1 ~Bb4:.5 ~Gb4:.5 Eb4:2 | F4:.5 ~A4:.5 ~C5:.5 ~D5:.5 B4:1.5 ~G4:.5 | Eb5:1 ~C5:.5 ~Bb4:.5 A4:2");comp(36,A1,.34);bass(36,w6+"D2 A1 G1 B1|C2 G1 F1 A1",.54);drums(36,8,.27);
  add("fh",44,"@.52 r:1 D5:.5 ~F5:.5 ~D5:1 ~Bb4:1 | C5:1 ~Eb5:1 D5:.5 ~C5:.5 A4:1 | Bb4:.5 ~D5:.5 F5:2 ~D5:1 | Eb5:1 ~C5:.5 ~Ab4:.5 D5:1 ~F5:1 | G5:1.5 ~F5:.5 Eb5:1 ~C5:1 | Gb5:1.5 ~F5:.5 ~Eb5:1 ~C5:1 | Eb5:1 ~D5:.5 ~C5:.5 A4:1 ~C5:1 | Bb4:2.5 r:1.5");add("kl",44,"@.34 "+long+"Bb3:2 ~A3:2 | D4:3 r:1");comp(44,A2,.36);bass(44,w6+"C2 G1 F1 A1|Bb1 F1 G1 E1",.55);drums(44,8,.29);
  // 52 together again
  add("fh",52,"@.54 "+top);add("kl",52,"@.48 "+und);comp(52,Br,.36);bass(52,wB,.55);drums(52,8,.29);
  add("fh",60,"@.56 "+m6+e2);add("kl",60,"@.40 "+long+"Bb3:2 ~A3:2 | D4:2 r:2");comp(60,A2,.35);bass(60,w6+"C2 G1 F1 A1|Bb1 F1 Bb1 D2",.53);drums(60,8,.27);
  // 68 the heart of the tune goes round once more and comes to rest
  add("fh",68,"@.46 C5:1 ~Bb4:1 G4:2 | r:4 | @.40 F4:1 ~A4:.5 ~C5:.5 B4:2 | r:2 A4:2 | <.24 Bb4:6");add("kl",68,"@.30 r:4 | @.44 C5:1 ~Bb4:1 Gb4:2 | @.32 F4:2 ~F4:2 | @.38 Bb4:1 ~G4:1 F4:2 | <.2 D4:6".replace("F4:2 ~F4:2","D4:2 ~F4:2"));
  comp(68,Tag,.30);bass(68,"Eb2 Bb1|Eb2 C2|D2 G1|C2 F1",.45);drums(68,3,.22);
  "Bb2 F3 G3 D4 C5".split(" ").forEach((m,j)=>put("gt",B(72)+j*.14,6,m,.32));put("kb",B(72),6,"Bb1",.44,{z:1});D(B(72),51,.2);
  const N=k=>feel(T[k],{sw:.64,lag:{fh:.04,kl:.03}[k]||0});
  return {name:"Für Manfred (birthday song for jazz quintet)",bpm:92,bar:4,env:{room:"heim",wet:80},mus:{style:"singer",free:.25,clean:.97,tuning:"equal"},phrases:[15,32,47,64,80,96,112,128,143,160,176,192,208,224,240,256,272,288],tracks:[
    {ins:"fluegel",label:"Flugelhorn",pan:-.15,dep:3.5,gain:.4,ride:12,leads:[[15,143],[176,276],[280,284]],notes:N("fh")},{ins:"klarinette",pan:.28,dep:4,gain:.85,ride:12,leads:[[143,176],[276,280]],notes:N("kl")},{ins:"gitarre",pan:-.4,dep:2.5,gain:1,leads:[[0,15]],notes:N("gt")},{ins:"kontrabass",pan:.05,dep:4,gain:1.25,notes:N("kb")},{ins:"schlagwerk",label:"Drums",pan:.15,gain:.3,notes:N("dr")}]};
};

// Bach, Prelude in C from the first book of the Well-Tempered Clavier (1722), on a harp. The notes are perfectly regular, so everything that breathes comes from the musician.
SCORES.wtk=()=>{
  const N=[],B="C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4|E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4|C3 G3 Bb3 C4 E4|F2 F3 A3 C4 E4|F#2 C3 A3 C4 Eb4|Ab2 F3 B3 C4 D4|G2 F3 G3 B3 D4|G2 E3 G3 C4 E4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|G2 Eb3 A3 C4 F#4|G2 E3 G3 C4 G4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|C2 C3 G3 Bb3 E4".split("|");
  B.forEach((b,i)=>{const p=b.split(" ").map(nm);for(let h=0;h<2;h++)[0,1,2,3,4,2,3,4].forEach((j,k)=>N.push({b:i*4+h*2+k*.25,d:j===0?2:j===1?1.75:.5,m:p[j],v:j===0?.50:j===1?.40:.42}));});
  const run=(b,s)=>s.split(" ").forEach((a,k)=>N.push({b:b+k*.25,d:k===0?4:k===1?3.75:k>12?.5:.75,m:nm(a),v:k<2?.48:.42}));run(128,"C2 C3 F3 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3");run(132,"C2 B2 G3 B3 D4 F4 D4 B3 D4 B3 G3 B3 D3 F3 E3 D3");
  ["C2","C3","E4","G4","C5"].forEach(a=>N.push({b:136,d:6,m:nm(a),v:.42}));
  return {name:"Prelude in C, BWV 846 (Bach, 1722) on the harp",bpm:66,bar:4,env:{room:"saal",wet:90},mus:{style:"singer",tuning:"well"},phrases:[16,28,44,60,76,92,112,128],tracks:[{ins:"harfe",pan:0,dep:4,gain:1.3,notes:N.sort((a,b)=>a.b-b.b||a.m-b.m)}]};
};

// Schneefrei: an original Christmas rock'n'roll shuffle for trumpet, tenor horn, guitar, bass and drums. AABA, solos, up a semitone for the last chorus.
SCORES.schneefrei=()=>{
  const TP=[],TH=[],GT=[],KB=[],DR=[],B=n=>n*4,put=(t,b,d,m,v,o)=>t.push({b,d,m:typeof m==="string"?nm(m):m,v,...o});
  const add=(t,bar,s,o)=>t.push(...voice(s,B(bar),o));
  // tune
  const A1="F4:.5 A4:1! C5:.5 r:.5 D5:1! ~C5:.5 | Eb5:1.5! ~D5:.5 C5:1 ~A4:1 | Bb4:.5 D5:1! F5:.5 r:.5 D5:1! ~Bb4:.5 | D5:1.5! ~C5:.5 Bb4:1 ~G4:1 | A4:.5 C5:1! F5:.5 r:.5 Eb5:1! ~C5:.5 | D5:1 F5:1 Ab5:1! ~F5:1",
    e1=" | C5:1.5 ~D5:.5 C5:1 ~A4:1 | G4:1 Bb4:1 A4:.5 ~G4:1 r:.5",e2=" | C5:1 ~D5:.5 F5:1! A5:.5! ~G5:.5 ~E5:.5 | F5:1.5 r:2.5";
  const h1="C4:.5 F4:1! A4:.5 r:.5 A4:1! ~G4:.5 | F#4:1.5! ~F#4:.5 D4:1 ~C4:1 | D4:.5 F4:1! A4:.5 r:.5 F4:1! ~D4:.5 | A4:1.5! ~G4:.5 E4:1 ~C4:1 | C4:.5 F4:1! A4:.5 r:.5 A4:1! ~F4:.5 | F4:1 G4:1 F4:1! ~D4:1".replace("~F#4","F#4"),h2=" | A4:1 ~F4:.5 A4:1! F4:.5! E4:.5 ~Bb3:.5 | A3:1.5 r:2.5";
  const Br="D5:3 ~F5:1 | Db5:3 ~F5:1 | C5:2.5 ~A4:.5 ~C5:1 | Eb5:1.5! ~D5:.5 ~C5:1 ~A4:1 | B4:3 ~D5:1 | F5:1.5! ~E5:.5 ~D5:1 ~B4:1 | Bb4:1 D5:1 F5:1 A5:1! | ",BrH="Bb3:2 ~D4:2 | Bb3:2 ~Db4:2 | A3:2 ~C4:2 | F#4:2 ~Eb4:2 | F4:3 ~G4:1 | F4:2 ~D4:2 | F4:2 ~D4:2 | ";
  // rhythm section: bass line and four-to-the-bar guitar grips
  const bA=["F1 A1 C2 D2","D2 C2 A1 F#1","G1 Bb1 D2 F2","E2 C2 G1 E1","F1 C2 A1 C2","Bb1 D2 B1 D2"],bT=["C2 A1 D2 F#1","G1 D2 C2 E1"],bE=["C2 A1 C2 E1","F1 C2 D2 A1"],bB=["Bb1 D2 F2 D2","Bb1 Db2 F2 G2","A1 C2 F2 C2","D2 A1 F#1 A1","G1 B1 D2 F2","G2 F2 D2 B1","G1 Bb1 D2 G1","C2 Bb1 G1 E1"];
  const K={F:"F2 D3 A3",D7:"F#2 C3 A3",Gm:"G2 F3 Bb3",C9:"C3 E3 Bb3 D4",F7:"A2 Eb3 C4",Bb:"Bb2 G3 D4",Bo:"B2 Ab3 D4",FC:"C3 A3 D4",C7:"G2 E3 Bb3",Bm:"Bb2 G3 Db4",FA:"A2 F3 C4",D9:"A2 F#3 C4 Eb4",G9:"G2 F3 B3",Cp:"Bb2 E3 Ab3",Am:"A2 G3 C4",Ab:"Ab2 F3 B3 D4",Gb:"Gb2 E3 Bb3"};
  const cA="F F|D7 D7|Gm Gm|C9 C9|F F7|Bb Bo".split("|"),cT=["FC D7","Gm C7"],cE=["FC C7","F F"],cB="Bb Bb|Bm Bm|FA FA|D9 D9|G9 G9|G9 G9|Gm Gm|C7 Cp".split("|");
  const bass=(bar,L,v,tr=0)=>L.forEach((l,i)=>l.split(" ").forEach((m,k)=>{put(KB,B(bar+i)+k,.88,nm(m)+tr,v+(k%2?.06:0),{z:1});if(k===3&&i%2)put(KB,B(bar+i)+3.5,.3,nm(m)+tr,v-.3,{z:1});}));
  const grip=(b,c,d,v,tr=0,up)=>{const N=K[c].split(" ").map(nm);(up?N.reverse():N).forEach((m,j)=>put(GT,b+j*.022,d-j*.022,m+tr,v*(1-.04*j),{w:.62}));};
  const comp=(bar,L,v,tr=0)=>L.forEach((l,i)=>{const c=l.split(" ");for(let k=0;k<4;k++)grip(B(bar+i)+k,c[k>>1],k%2?.26:.5,v+(k%2?.14:0),tr);if(i%4===3)grip(B(bar+i)+3.5,c[1],.3,v+.05,tr,1);});
  // boogie: root and fifth, sixth, seventh on the low strings
  const boog=(bar,L,v,tr=0)=>L.forEach((r,i)=>{const n=r.split(" ");for(let k=0;k<8;k++){const R=nm(n[k>>2]||n[0]),x=[7,7,9,9,10,9,7,9][k];put(GT,B(bar+i)+k*.5,k%2?.22:.42,R+tr,v+(k%2?-.12:0),{w:.45});put(GT,B(bar+i)+k*.5+.012,k%2?.22:.42,R+x+tr,v+(k%2?-.1:.04),{w:.45});}});
  const bg=["F2","D3 D3","G2","C3","F2","Bb2 Bb2"],bgE=["C3 C3","F2"];
  // drums
  const D=(b,m,v,o)=>put(DR,b,.2,m,v,o);
  const kit=(bar,n,o={})=>{for(let i=0;i<n;i++){const b=B(bar+i),q=o.v||0,last=i===n-1&&o.fill;
    for(let k=0;k<4;k++){if(last&&k>1)break;const c=o.ride?51:42;D(b+k,c,(k%2?.5:.36)+q);if(k%2||o.busy)D(b+k+.5,c,.24+q);}
    D(b,36,.62+q);D(b+2,36,.5+q);if(i%2)D(b+2.5,36,.42+q);D(b+1,38,(o.soft?.34:.56)+q);if(!last)D(b+3,38,(o.soft?.36:.6)+q);if(!o.soft){D(b+1.5,38,.1);if(i%4===1)D(b+3.5,38,.16);}
    if(last){const F={a:[[2,38,.5],[2.5,38,.34],[3,48,.6],[3.333,48,.5],[3.667,45,.66]],b:[[2,48,.55],[2.333,48,.42],[2.667,48,.5],[3,45,.62],[3.333,45,.5],[3.667,36,.7]],c:[[2,38,.42],[2.333,38,.48],[2.667,38,.54],[3,38,.62],[3.333,38,.7],[3.667,38,.8]]}[o.fill];F.forEach(([t,m,v])=>DR.push({b:b+t,d:.2,m,v:v+q,tri:1}));}}};
  const bells=(bar,n,v)=>{for(let k=0;k<n*4;k++)D(B(bar)+k,83,v+(k%2?.16:0));};
  // 0 intro: boogie guitar and bells, band drops in
  boog(0,["F2","F2","Bb2 B2"],.6);["C3 E3 Bb3 D4"].forEach(c=>c.split(" ").forEach((m,j)=>put(GT,B(3)+j*.02,.45,m,.72)));bells(0,3,.3);bass(2,["Bb1 D2 B1 D2"],.62);put(KB,B(3),.5,"C2",.7,{z:1});kit(2,1,{});D(B(3),36,.7);D(B(3),49,.5);[[1,38,.3],[1.5,38,.38],[2,38,.5],[2.5,38,.6],[3,45,.7],[3.5,36,.7]].forEach(([t,m,v])=>D(B(3)+t,m,v));
  add(TP,3,"r:2.5 C5:.5' D5:.5' E5:.5'",{v:.6});
  // 4 first chorus
  add(TP,4,A1+e1,{v:.55});comp(4,[...cA,...cT],.36);bass(4,[...bA,...bT],.6);kit(4,8,{fill:"a"});
  add(TP,12,A1.replace("D5:1! ~C5:.5","D5:1! ~E5:.5")+e2,{v:.6});comp(12,[...cA,...cE],.38);bass(12,[...bA,...bE],.62);kit(12,8,{fill:"b"});
  add(TH,12,"r:4 | r:2.5 F#3:.5 ~A3:.5 ~C4:.5 | Bb3:1.5 r:2.5 | r:2.5 G3:.5 ~Bb3:.5 ~D4:.5 | C4:1.5 r:2.5 | r:4 | A3:2 ~Bb3:2 | A3:1 r:1 D4:.5' ~C4:.5 ~A3:.5 ~F3:.5",{v:.42});
  add(TP,20,Br+"Ab5:2! ~G5:1 ~E5:1",{v:.5});add(TH,20,BrH+"E4:2 ~Bb3:2",{v:.4});comp(20,cB,.34);bass(20,bB,.6);kit(20,8,{ride:1,soft:1,fill:"c"});D(B(20),49,.4);
  add(TP,28,A1+e2,{v:.68});add(TH,28,h1+h2,{v:.55});boog(28,[...bg,...bgE],.55);bass(28,[...bA,...bE],.68);kit(28,8,{busy:1,v:.05,fill:"b"});D(B(28),49,.55);
  // 36 guitar solo over bass and drums, 44 the horns trade
  add(GT,35,"r:3 C4:.5 E4:.5",{v:.6});
  add(GT,36,"F4:.5! A4:.5 C5:.5 D5:.5 F5:.5! D5:.5 C5:.5 A4:.5 | F#4:.5 A4:.5 C5:.5 Eb5:.5! D5:.5 C5:.5 Bb4:.5 A4:.5 | Bb4:.5 D5:.5 F5:.5 A5:.5! G5:1 r:.5 D5:.5 | E5:.5 G5:.5 Bb5:.5! Ab5:.5 G5:.5 E5:.5 Db5:.5 Bb4:.5 | A4:1! r:.5 C5:.5 F5:.5 Eb5:.5! C5:.5 A4:.5 | Bb4:.5 D5:.5 F5:.5 G5:.5 Ab5:.5! F5:.5 D5:.5 B4:.5 | A5:.5! F5:.5 D5:.5 C5:.5 F#4:.5 A4:.5 C5:.5 Eb5:.5! | D5:.5 Bb4:.5 G4:.5 A4:.5 Bb4:.5 Db5:.5! C5:1",{v:.62});
  [["A3",0],["C4",4],["F3",8],["Bb3",12],["A3",16],["D4",20],["C4",24],["Bb3",28]].forEach(([m,b])=>{put(GT,B(36)+b,.4,nm(m)-(nm(m)>57?12:0),.34);}); // thumb keeps a tenth below
  bass(36,[...bA,...bT],.68);kit(36,8,{ride:1,fill:"a"});
  add(TP,44,"C5:.5' r:.5 C5:.5 ~D5:.5 E5/F5:1! ~D5:.5 ~A4:.5 | C5:.5 ~A4:.5 F#4:.5 ~A4:.5 Eb5:1! ~D5:.5 r:.5 | r:8 | A4:.5 ~C5:.5 Eb5:.5 ~F5:.5 Eb5:.5! ~C5:.5 A4:.5' r:.5 | Bb4:.5 ~D5:.5 F#5/G5:1! ~F5:.5 ~D5:.5 B4:.5' r:.5"+e2,{v:.66});
  add(TH,46,"F3:.5 ~Bb3:.5 D4:.5 ~F4:.5 F#4/G4:1! ~F4:.5 ~D4:.5 | E4:.5 ~D4:.5 Db4:.5 ~C4:.5 Bb3:1! ~G3:.5 r:.5 | r:8"+h2,{v:.62});comp(44,[...cA,...cE],.36);bass(44,[...bA,...bE],.66);kit(44,8,{ride:1,busy:1,fill:"b"});
  // 52 breakdown: trumpet, bells, guitar in broken chords; the band creeps back
  add(TP,52,"@.3 D5:3 ~F5:1 | Db5:3 ~F5:1 | C5:2.5 ~A4:.5 ~C5:1 | Eb5:1.5 ~D5:.5 ~C5:1 ~A4:1 | @.4 <.75 B4:3 ~D5:1 | F5:1.5 ~E5:.5 ~D5:1 ~B4:1 | Bb4:1 D5:1 F5:1 A5:1 | Ab5:2 ~F5:1 ~Db5:.5 r:.5");bells(52,8,.14);
  [["Bb2 F3 D4 G3"],["Bb2 F3 Db4 G3"],["A2 F3 C4 F3"],["D3 A3 Eb4 C4"]].forEach(([c],i)=>{const n=c.split(" ");[0,1,2,3,2,1,2,3].forEach((k,q)=>put(GT,B(52+i)+q*.5,1.4,n[k],.38+(q?0:.08)));put(KB,B(52+i),3.6,["Bb1","Bb1","A1","D2"][i],.45,{z:1});});
  comp(56,["G9 G9","G9 G9","Gm Gm"],.36);["C#3 G#3 B3 F4"].forEach(c=>c.split(" ").forEach((m,j)=>put(GT,B(59)+j*.02,1.6,m,.6)));bass(56,["G1 B1 D2 F2","G2 F2 D2 B1","G1 Bb1 D2 G1","C#2 G#1 C#2 E#1".replace("E#1","F1")],.62);
  add(TH,56,"@.3 <.62 F4:3 ~G4:1 | F4:2 ~D4:2 | F4:2 ~D4:2 | F4:3 ~B3:.5 r:.5");
  for(let k=0;k<12;k++){D(B(56)+k,36,.3+.02*k);if(k%2)D(B(56)+k,38,.2+.03*k);}for(let k=0;k<6;k++)DR.push({b:B(59)+k/3,d:.2,m:38,v:.3+.06*k,tri:1});for(let k=0;k<6;k++)DR.push({b:B(59)+2+k/3,d:.2,m:k<3?48:45,v:.6+.05*k,tri:1});
  // 60 up a semitone, everybody
  const t=1;add(TP,60,A1,{v:.78,tr:t});add(TH,60,h1,{v:.66,tr:t});boog(60,bg,.62,t);bass(60,bA,.74,t);kit(60,6,{busy:1,v:.1});D(B(60),49,.75);bells(60,10,.32);
  // tag: three times round, chromatic way home
  add(TP,66," C5:1 ~D5:.5 F5:1! A5:.5! ~G5:.5 ~E5:.5 | C5:1 ~D5:.5 F5:1! ~D5:.5 Eb5:.5! ~C5:.5 | Bb4:1 ~D5:.5 F5:1! A5:.5! ~G5:.5 ~E5:.5 | C5:1 ~E5:.5 G5:1! ~D5:.5 F5:.5! ~B4:.5 | Bb4:1 D5:1 F5:1.5! ~E5:.5",{v:.8,tr:t});
  add(TH,66," A4:1 ~F4:.5 A4:1! F4:.5! E4:.5 ~Bb3:.5 | G4:1 ~G4:.5 A4:1! ~F#4:.5 F#4:.5! ~C4:.5 | D4:1 ~F4:.5 A4:1! F4:.5! E4:.5 ~Bb3:.5 | G4:1 ~C4:.5 E4:1! ~F4:.5 Ab4:.5! ~D4:.5 | F4:1 F4:1 Ab4:1.5! ~Bb3:.5".replace("~G4:.5","E4:.5"),{v:.68,tr:t});
  comp(66,["FC C7","Am D7","Gm C7","Am Ab","Gm Gb"],.5,t);bass(66,["C2 A1 C2 E1","A1 C2 D2 F#1","G1 D2 C2 Bb1","A1 E2 Ab1 D2","G1 D2 Gb1 Db2"],.76,t);kit(66,5,{busy:1,v:.1,fill:"c"});
  // stop, bass has the last word, band hits
  add(TP,71,"F5:.5'! r:3.5 | r:3.5 A5:.5'! ",{v:.85,tr:t});add(TH,71,"A4:.5'! r:3.5 | r:3.5 G4:.5'!",{v:.72,tr:t});D(B(71),36,.85);D(B(71),49,.7);D(B(71),38,.7);"F D3 A3 C4".split(" ");["F2","C3","A3","D4"].forEach((m,j)=>put(GT,B(71)+j*.02,.4,nm(m)+t,.75));put(KB,B(71),.5,nm("F1")+t,.85,{z:1});
  "r A1 C2 D2 F2 D2 C2".split(" ").forEach((m,k)=>m!=="r"&&put(KB,B(71)+k,.9,nm(m)+t,.7,{z:1}));D(B(71)+2,83,.4);D(B(71)+3,83,.5);D(B(72),83,.4);D(B(72)+1,83,.55);DR.push({b:B(72)+2.333,d:.2,m:38,v:.4,tri:1},{b:B(72)+2.667,d:.2,m:38,v:.55,tri:1},{b:B(72)+3,d:.2,m:45,v:.7,tri:1});
  D(B(72)+3.5,36,.95);D(B(72)+3.5,49,.8);D(B(72)+3.5,38,.8);["F2","A2","D3","G3","C4"].forEach((m,j)=>put(GT,B(72)+3.5+j*.03,4,nm(m)+t,.75));put(KB,B(72)+3.5,3.5,nm("F1")+t,.85,{z:1});DR.push({b:B(72)+3.6,d:3,m:83,v:.4,v2:.03,z:1});
  const sw=.64,F=(x,o)=>feel(x,{sw,jit:.022,dyn:.08,...o}),dr=[...feel(DR.filter(n=>!n.tri),{sw,jit:.012,dyn:.1,seed:3}),...feel(DR.filter(n=>n.tri).map(({tri,...n})=>n),{jit:.012,dyn:.08,seed:5})].sort((a,b)=>a.b-b.b);
  return {name:"Schneefrei (Christmas shuffle, written for this page)",bpm:168,bar:4,env:{room:"heim",wet:70},tempos:[{b:0,bpm:168}],tracks:[
    {ins:"trompete",pan:-.25,gain:.6,ride:8,notes:F(TP,{lag:.03,seed:11})},{ins:"tenorhorn",pan:.3,gain:.55,ride:8,notes:F(TH,{lag:.025,seed:12})},{ins:"gitarre",pan:-.45,gain:.7,notes:F(GT,{seed:13,jit:.012})},{ins:"kontrabass",pan:.08,gain:1,notes:F(KB,{seed:14,lag:-.012,jit:.012})},{ins:"schlagwerk",pan:.1,gain:.32,notes:dr}]};
};
// Jingle Bells (J. L. Pierpont, 1857) for flute, clarinet, bassoon and a handful of sleigh bells: song, siciliana in minor, fugato, finale.
SCORES.jingle=()=>{
  const FL=[],CL=[],FG=[],DR=[],B=n=>n*4,add=(t,bar,s,o)=>t.push(...voice(s,B(bar),o)),bell=(b,v,o)=>DR.push({b,d:.2,m:83,v,...o});
  // 0-3: the bassoon starts too early, the others are not amused
  add(FG,0,"D3:1' D3:1' D3:1' r:1 | D3:1' D3:1' r:2 | D3:.5' D3:.5' D3:1' C#3:.5' C#3:.5' C#3:1' | C3:1 ~B2:.5 ~A2:.5 ~F#2:.5 ~D2:1' r:.5",{v:.5});
  add(CL,1,"r:3 G#4:.5' A4:.5' | r:2 r:1 G4:.5' G4:.5' | F#4:1' r:3",{v:.45});add(FL,1,"r:3 D6:.5' Eb6:.5' | r:3 C#6:.5' C#6:.5' | C6:1' r:3",{v:.5});
  // 4-11 verse: clarinet sings, bassoon trots, the flute comments
  add(CL,4,"D4:1' B4:1' A4:1' G4:1' | D4:3 D4:.5' D4:.5' | D4:1' B4:1' A4:1' G4:1' | E4:4 | E4:1' C5:1' B4:1' A4:1' | F#4:4 | D5:1' D5:1' C5:1' A4:1' | B4:3.5 r:.5",{v:.6});
  add(FG,4,"G2:1' D3:1' B2:1' D3:1' | G2:1' B2:.5 ~C3:.5 D3:1' B2:1' | G2:1' D3:1' B2:1' G2:1' | C3:1' E3:1' G3:1' E3:1' | A2:1' C3:1' E3:1' C3:1' | D3:1' A2:1' F#2:1' A2:1' | D3:1' C3:1' A2:1' F#2:1' | G2:1' B2:1' D3:1' r:1",{v:.42});
  add(FL,5,"r:1.5 B5:.5' A5:.5 ~G5:.5 F#5:.5' G5:.5' | r:4 | r:1 G5:.5 ~A5:.5 G5:.5' E5:.5' C5:1 | r:4 | r:1 A5:.5 ~B5:.5 C6:.5' A5:.5' F#5:1 | r:4 | r:1 D5:.5 ~E5:.5 F#5:.5 ~G5:.5 ~A5:.5 ~C6:.5",{v:.5});
  // 12-19 second verse: flute on top, running clarinet, falling bass
  add(FL,12,"D5:1 B5:1 A5:1 G5:1 | D5:4 | D5:1 B5:1 A5:1 G5:1 | E5:3 E5:1 | <.75 E5:1 C6:1 B5:1 A5:1 | ~D6:.8 r:.2 D6:1' D6:1' D6:1' | @.7 E6:1! D6:1 C6:1 A5:1 | G5:2 D6:1.5 r:.5",{v:.6});
  add(CL,12,"@.4 B4:.5 ~D5:.5 ~G4:.5 ~B4:.5 ~G4:.5 ~B4:.5 ~E4:.5 ~G4:.5 | F#4:.5 ~A4:.5 ~D4:.5 ~F#4:.5 ~B4:.5 ~D4:.5 ~G4:.5 ~B4:.5 | E4:.5 ~G4:.5 ~C5:.5 ~G4:.5 ~D4:.5 ~G4:.5 ~B4:.5 ~G4:.5 | C4:.5 ~E4:.5 ~A4:.5 ~C5:.5 ~E5:.5 ~C5:.5 ~G4:.5 ~E4:.5 | <.55 C4:.5 ~E4:.5 ~A4:.5 ~G4:.5 ~E4:.5 ~A4:.5 ~G4:.5 ~E4:.5 | A4:1' A4:1' G#4:1' G4:1' | F#4:.5 ~A4:.5 ~C5:.5 ~A4:.5 ~F#4:.5 ~A4:.5 ~D4:.5 ~F#4:.5 | B3:1 ~D4:1 F#4:1 ~A4:.5 r:.5");
  add(FG,12,"G3:2 ~E3:2 | D3:2 ~B2:2 | C3:2 ~B2:2 | A2:2 ~G2:2 | A2:2 ~C#3:2 | F#3:1' F3:1' E3:1' Eb3:1' | D3:1 ~C3:1 ~A2:1 ~F#2:1 | G2:1' G2:1' D3:1' D2:1'",{v:.5});
  // 20-35 chorus: canon at the sixth, then the harmony goes its own way
  add(FL,20,"@.68 B5:1' B5:1' B5:2 | B5:1' B5:1' B5:2 | B5:1 D6:1 G5:1.5 ~A5:.5 | B5:3.5 r:.5 | C6:1' C6:1' C6:1.5 C6:.5' | C6:1 B5:1 B5:1 B5:.5' B5:.5' | B5:1 A5:1 A5:1 B5:1 | A5:2 D6:1.5 r:.5 | @.5 B5:1 B5:1 B5:2 | B5:1 B5:1 B5:2 | <.8 B5:1 D6:1 G5:1.5 ~A5:.5 | B5:3.5 r:.5 | @.78 C6:1' C6:1' C6:1.5 C6:.5' | C6:1 B5:1 B5:1 B5:.5' B5:.5' | D6:1! D6:1! C6:1 A5:1 | G5:2 r:2");
  add(CL,21,"@.55 D5:1' D5:1' D5:2 | D5:1' D5:1' D5:2 | D5:1 F#5:1 B4:1.5 ~C5:.5 | E5:1' G4:1' E5:1' G4:1' | D5:1' G4:1' D5:1' G4:1' | C#5:.5 ~E5:.5 ~G5:.5 ~E5:.5 ~C#5:.5 ~A4:.5 ~G4:.5 ~E4:.5 | F#4:.5 ~G4:.5 ~A4:.5 ~B4:.5 ~C5:.5 ~A4:.5 ~F#4:.5 ~A4:.5 | @.4 G4:2 ~D5:2 | E5:2 ~G4:2 | <.6 D5:1 ~G4:1 ~B4:1 ~C5:1 | D5:.5 ~E5:.5 ~G#4:.5 ~B4:.5 ~D5:.5 ~B4:.5 ~G#4:.5 ~E4:.5 | @.58 C5:.5 ~E5:.5 ~A4:.5 ~C5:.5 ~D5:.5 ~A4:.5 ~F#4:.5 ~A4:.5 | G4:.5 ~B4:.5 ~D5:.5 ~B4:.5 ~G4:.5 ~B4:.5 ~D5:.5 ~B4:.5 | G4:1! Eb4:1! F#4:1 C5:1 | B4:2 r:2");
  add(FG,20,"@.55 G2:1' D3:1' G2:1' D3:1' | B2:1' D3:1' B2:1' D3:1' | G2:1' D3:1' B2:1' D3:1' | G2:1' A2:1' B2:1' G2:1' | C3:1' G2:1' E3:1' C3:1' | B2:1' D3:1' G3:1' D3:1' | A2:1' E3:1' C#3:1' A2:1' | D3:1' C3:1' B2:1' A2:1' | @.42 E2:2 ~B2:2 | C3:2 ~G2:2 | <.62 B2:1 ~G2:1 ~E3:1 ~C3:1 | E3:1 ~D3:1 ~G#2:1 ~E2:1 | @.6 A2:1' E3:1' F#2:1' A2:1' | G2:1' D3:1' B2:1' G2:1' | C3:1! Eb3:1! D3:1 F#2:1 | G2:1' D3:1' G2:1 r:1");
  for(let i=20;i<35;i++)for(const q of i<28?[0,2]:i<31?[0]:[0,1,2,3])bell(B(i)+q,.16+(q?0:.08));
  // 36-43 siciliana in G minor, one beat = one dotted quarter. Second half: verse and chorus at the same time.
  const S=36,T="@.42 Bb4:.5 ~C5:.1667 ~Bb4:.3333 Bb4:1 | Bb4:.5 ~A4:.1667 ~Bb4:.3333 Bb4:.6667 ~C5:.3333 | <.55 Bb4:.6667 ~D5:.3333 ~G4:.6667 ~A4:.3333 | Bb4:1.8 r:.2 | C5:.5 ~D5:.1667 ~C5:.3333 C5:.6667 ~Eb5:.3333 | <.35 C5:.3333 ~Bb4:.6667 Bb4:.6667 ~G4:.3333 | Bb4:.3333 ~A4:.6667 A4:.6667 ~Bb4:.3333 | A4:1 ~D5:.85 r:.15";
  add(CL,S,T);
  add(FG,S,"@.36 G2:.6667 ~D3:.3333 ~G3:.6667 ~D3:.3333 | Eb3:.6667 ~Bb2:.3333 ~C3:.6667 ~G2:.3333 | <.45 Bb2:.6667 ~D3:.3333 ~C3:.6667 ~Eb3:.3333 | G2:.6667 ~D3:.3333 ~F2:.6667 ~D3:.3333 | Eb2:.6667 ~Bb2:.3333 ~C3:.6667 ~G3:.3333 | <.3 G2:.6667 ~Eb3:.3333 ~Bb2:.6667 ~Eb3:.3333 | C3:.6667 ~Eb3:.3333 ~C#3:.6667 ~E3:.3333 | D3:.6667 ~F#3:.3333 ~D2:.85 r:.15");
  add(FL,S+4,"@.5 D5:.6667 ~Bb5:.3333 ~A5:.6667 ~G5:.3333 | D5:1.8 r:.2 | <.68 D5:.6667 ~Bb5:.3333 ~A5:.6667 ~G5:.3333 | Eb5:1.8 r:.2 | Eb5:.6667 ~C6:.3333 ~Bb5:.6667 ~A5:.3333 | <.4 F#5:1.8 r:.2 | G5:1 ~F#5:.6667 ~A5:.3333 | <.25 G5:1.9 r:.1");
  add(CL,S+4,"@.42 Bb3:.5 ~C4:.1667 ~Bb3:.3333 Bb3:1 | Bb3:.5 ~A3:.1667 ~Bb3:.3333 Bb3:1 | <.55 Bb3:.6667 ~D4:.3333 ~G3:.6667 ~A3:.3333 | Bb3:1.8 r:.2 | C4:.5 ~D4:.1667 ~C4:.3333 C4:1 | <.35 C4:1 ~Bb3:1 | D4:1 ~C4:.6667 ~A3:.3333 | <.22 B3:1.9 r:.1");
  add(FG,S+4,"@.36 G2:1.9 r:.1 | G2:1 ~F2:1 | <.45 Bb2:1 ~C3:1 | Eb3:1.9 r:.1 | C3:1.9 r:.1 | <.3 D3:1 ~D2:.9 r:.1 | D2:1.9 r:.1 | <.2 G2:1.9 r:.1");
  bell(B(S)+15.9,.05);bell(B(S)+31.4,.06);
  // 44-53 fugato: the chorus at double speed, as subject, answer, subject, then piled up
  const F=44;
  add(FG,F,"@.62 B2:.5' B2:.5' B2:1 B2:.5' B2:.5' B2:1 | B2:.5' D3:.5' G2:.75 ~A2:.25 B2:1 ~C#3:1 | @.5 D3:.5 ~E3:.5 F#3:.5' G3:.5' A3:.5 ~G3:.5 F#3:.5' E3:.5' | D3:.5 ~C#3:.5 B2:.5' A2:.5' D3:.5 ~C3:.5 B2:.5' A2:.5' | G2:1' D3:1' G2:1' D3:1' | G2:.5' B2:.5' E3:.5' C3:.5' G2:1' D3:1' | A2:.5 ~C3:.5 E3:.5' C3:.5' D3:.5 ~F#3:.5 A3:.5' F#3:.5' | B2:.5 ~D3:.5 G3:.5' D3:.5' E3:.5 ~G#3:.5 B3:.5' G#3:.5' | <.72 r:2 A2:.5' A2:.5' A2:1 | D3:.5' D3:.5' D3:1 D2:2");
  add(CL,F+2,"@.62 F#4:.5' F#4:.5' F#4:1 F#4:.5' F#4:.5' F#4:1 | F#4:.5' A4:.5' D4:.75 ~E4:.25 F#4:1 ~A4:1 | @.48 D5:.5 ~E5:.5 D5:.5' C5:.5' B4:.5 ~C5:.5 D5:.5' E5:.5' | D5:.5 ~B4:.5 G4:.5' A4:.5' D4:.5 ~G4:.5 B4:.5' D5:.5' | r:2 @.6 F#4:.5' F#4:.5' F#4:1 | r:2 G#4:.5' G#4:.5' G#4:1 | <.75 r:1 C5:.5' C5:.5' C5:1 C5:.5' C5:.5' | A4:.5 ~G4:.5 F#4:.5' E4:.5' D4:.5 ~F#4:.5 A4:.5' C5:.5'");
  add(FL,F+4,"@.66 B5:.5' B5:.5' B5:1 B5:.5' B5:.5' B5:1 | B5:.5' D6:.5' G5:.75 ~A5:.25 B5:1.8 r:.2 | C6:.5' C6:.5' C6:1 r:2 | B5:.5' B5:.5' B5:1 r:2 | <.8 E6:.5' E6:.5' E6:1 E6:.5' E6:.5' E6:1 | D5:.5 ~E5:.5 ~F#5:.5 ~G5:.5 ~A5:.5 ~B5:.5 ~C6:.5 ~D6:.5");
  // 54-69 finale: verse and chorus together in major, bassoon at a gallop
  const Z=54;
  add(FL,Z,"@.74 B5:1' B5:1' B5:2 | B5:1' B5:1' B5:2 | B5:1 D6:1 G5:1.5 ~A5:.5 | B5:3.5 r:.5 | C6:1' C6:1' C6:1.5 C6:.5' | C6:1 B5:1 B5:1 B5:.5' B5:.5' | B5:1 A5:1 A5:1 B5:1 | A5:2 D6:1.5 r:.5 | @.8 B5:1' B5:1' C6/B5:2 | B5:1' B5:1' C6/B5:2 | B5:1 D6:1 G5:1.5 ~A5:.5 | B5:2 ~C6:.5 ~B5:.5 ~A5:.5 ~B5:.5 | C6:1' C6:1' D6/C6:1.5 C6:.5' | C6:1 B5:1 B5:1 B5:.5' B5:.5' | @.88 D6:1.5! D6:1.5! C6:.5' A5:.5' | G5:1'! r:3");
  add(CL,Z,"@.66 D4:1' B4:1' A4:1' G4:1' | D4:3 D4:.5' D4:.5' | D4:1' B4:1' A4:1' G4:1' | E4:3.5 r:.5 | E4:1' C5:1' B4:1' A4:1' | F#4:3.5 r:.5 | D5:1' D5:1' C5:1' A4:1' | F#4:.5 ~A4:.5 ~C5:.5 ~D5:.5 ~F#5:.5 ~E5:.5 ~D5:.5 ~C5:.5 | @.62 B4:.5 ~G4:.5 A4:.5' D#4:.5' D4:.5 ~G4:.5 G4:.5' E4:.5' | G4:.5 ~B4:.5 G4:.5' Eb4:.5' D4:.5 ~G4:.5 B4:.5' G4:.5' | D4:.5 ~G4:.5 B4:.5' D4:.5' E4:.5 ~G4:.5 C5:.5' A4:.5' | B4:.5 ~G4:.5 D4:.5' G4:.5' G#4:.5 ~B4:.5 D5:.5' B4:.5' | C5:.5 ~A4:.5 E4:.5' A4:.5' C5:.5 ~A4:.5 F#4:.5' A4:.5' | B4:.5 ~G4:.5 D4:.5' G4:.5' B4:.5 ~D5:.5 B4:.5' G4:.5' | @.8 G4:1.5! G4:1.5! F#4:.5' C5:.5' | B4:1'! r:3");
  add(FG,Z,"@.6 G2:.5 ~B2:.5 D3:.5' G3:.5' D3:.5 ~B2:.5 G2:.5' B2:.5' | D3:.5 ~B2:.5 G2:.5' A2:.5' B2:.5 ~C3:.5 D3:.5' B2:.5' | G2:.5 ~B2:.5 D3:.5' B2:.5' G3:.5 ~D3:.5 C3:.5' A2:.5' | E3:.5 ~B2:.5 G2:.5' B2:.5' E3:.5 ~D3:.5 C3:.5' B2:.5' | A2:.5 ~C3:.5 E3:.5' A3:.5' E3:.5 ~C3:.5 A2:.5' C3:.5' | D3:.5 ~F#3:.5 A3:.5' F#3:.5' D3:.5 ~C3:.5 B2:.5' A2:.5' | D3:.5 ~A2:.5 F#2:.5' A2:.5' D3:.5 ~E3:.5 F#3:.5' D3:.5' | C3:.5 ~A2:.5 F#2:.5' D2:.5' D3:.5 ~C3:.5 B2:.5' A2:.5' | @.68 G3:1 F#3:1 F3:1 E3:1 | Eb3:2 D3:1 B2:1 | G3:1 B2:1 E3:1 C3:1 | G3:1 D3:1 E3:1 E2:1 | A2:1' E3:1' A2:1' D3:1' | D3:1' G2:1' B2:1' D3:1' | @.8 Eb3:1.5! Eb3:1.5! D3:.5' F#2:.5' | G2:1'! r:3");
  for(let i=Z;i<Z+14;i++)for(let q=0;q<4;q++)bell(B(i)+q,.2+(q%2?.1:0));bell(B(Z+14),.5);bell(B(Z+14)+1.5,.5);bell(B(Z+15),.55);
  // the bassoon tries once more
  add(FG,Z+16,"@.3 r:1 B2:1' B2:1' B2:1' | r:4 | @.75 D2:.5'! G2:.5'! r:3");add(CL,Z+17,"@.3 r:1 C5:.5' C5:.5' r:2 | @.75 F#4:.5'! B4:.5'! r:3");add(FL,Z+17,"@.4 r:1 C#6:.5' C#6:.5' r:2 | @.8 D6:.5'! G5:.5'! r:3");bell(B(Z+18)+.5,.6);
  const f=(x,s,o)=>feel(x,{jit:.02,dyn:.07,seed:s,...o});
  return {name:"Jingle Bells (Pierpont, 1857; variations for wind trio)",bpm:184,bar:4,env:{room:"stube",wet:80},tempos:[{b:0,bpm:176},{b:B(3),bpm:150},{b:B(4),bpm:184},{b:B(20),bpm:190},{b:B(35),bpm:170},{b:B(35)+2,bpm:120},{b:B(36),bpm:54},{b:B(39)+3,bpm:46},{b:B(40),bpm:54},{b:B(43),bpm:48},{b:B(43)+2,bpm:38},{b:B(44),bpm:192},{b:B(53)+2,bpm:176},{b:B(54),bpm:200},{b:B(62),bpm:206},{b:B(68),bpm:190},{b:B(70),bpm:150},{b:B(72),bpm:200}],tracks:[
    {ins:"floete",pan:-.4,gain:1.5,ride:20,notes:f(FL,21)},{ins:"klarinette",pan:.05,gain:.9,ride:20,notes:f(CL,22)},{ins:"fagott",pan:.4,gain:1.5,ride:20,notes:f(FG,23)},{ins:"schlagwerk",pan:.2,gain:.3,notes:f(DR,24,{jit:.012})}]};
};
// Vier Zuendhoelzer: an original study after Andersen's "The Little Match Girl" (1845) in the spirit of Helmut Lachmann's musique concrete instrumentale.
// The energy of making a sound is the material: breath, hair on a damped string, scraping, wood. Pitch is rare, and warm when it comes. One beat = one second.
SCORES.hoelzer=()=>{
  const FL=[],VL=[],VC=[],PK=[],DR=[],p=(t,b,d,m,v,o)=>t.push({b,d,m:typeof m==="string"?nm(m):m,v,...o});let r=1845;const R=()=>(r=(r*16807)%2147483647)/2147483647;
  const air=(t,b,d,m,v,v2)=>p(t,b,d,m,v,{x:"air",v2}),tk=(t,b,m,v)=>p(t,b,.045,m,v,{x:"air"}),leg=(t,b,m,v,w)=>p(t,b,.12,m,v,{x:"leg",w:w===undefined?R():w});
  // a match: dry strokes that fail, then the head catches and hisses out
  const miss=(b,v)=>p(DR,b,.09,49,v,{x:"rub",v2:v*.3}),strike=(b,v)=>{p(DR,b,.13,49,v,{x:"rub",v2:Math.min(1,v+.2)});p(DR,b+.13,.35,49,Math.min(1,v+.15),{x:"rub",v2:v*.6});p(DR,b+.48,1.9,49,v*.6,{x:"rub",v2:0});};
  // I frost
  air(VL,0,5,"A4",.05,.35);air(FL,3.2,2.6,"C4",.25,.75);air(VC,6.4,3.4,"C3",.3,.05);tk(FL,7.1,"G4",.8);
  [9.5,10.35,10.95,11.35,11.6,11.75,11.85].forEach((b,i)=>leg(VL,b,["A4","E5","G4","D5","A4","F5","G4"][i],.35-.03*i,.9-.12*i));p(PK,10.2,3.6,43,.1,{x:"rub",v2:.8,w:.1,w2:1});tk(FL,12.05,"D4",.9);
  p(VC,13.6,4.2,"D3",.04,{x:"pont",v2:.6,w:.9});tk(FL,17.8,"C4",1);leg(VC,17.8,"D2",.8,1);
  air(FL,20.2,3.2,"F4",.05,.5);p(VL,21.4,5.4,"E7",.05,{x:"harm",v2:.12});p(VC,24.6,2.6,"C2",.12,{x:"press",w:.3,v2:.2});air(VC,27.3,2.2,"G2",.4,.05);
  // II first match: an iron stove
  miss(29.2,.35);tk(FL,29.3,"C4",.5);miss(30.6,.45);miss(31.15,.5);strike(33,.6);
  p(VC,33.35,6.2,"D4",.35,{x:"harm",v2:.16});p(VL,33.6,5.6,"A5",.3,{x:"harm",v2:.1});p(FL,34.6,3.4,"A4",.3,{});p(FL,38,1.5,"G#4",.24,{s:1});p(PK,34.2,4.4,38,.22,{z:1,v2:.05,w:0});
  air(VL,39.3,1.6,"A4",.35,.05);air(VC,39.6,1.6,"D3",.4,.02);leg(VC,42.1,"G2",.5,.8);
  // III second match: a table, a goose that hops down and comes closer. Wood, plucking, slides
  miss(43,.5);strike(44.2,.65);
  let b=45.6;["C3","G3","D3","Bb2","F#3","C3","A3","E3"].forEach((m,i)=>{p(VC,b,.38,m,.6+.03*i,{z:1,w:.7});if(i%3===1)p(VC,b+.42,.5,m,.35,{p:-500+90*i});b+=[.95,1.15,.7,1.05,.6,.9,.5,.4][i];});
  [45.9,46.3,47.35,47.5,47.65,48.9,49.6,49.75,50.6,50.72,50.84,51.3,51.42,51.8].forEach((t,i)=>leg(VL,t,["E5","A4","C#5","G4","D5","B4","F5","A4","G#4","E5","C5","A4","D5","Bb4"][i],.45+.02*i));
  [[46.7,"F5"],[48.2,"B4"],[49.2,"C#5"],[50.3,"G5"],[51.1,"E5"]].forEach(([t,m],i)=>{p(FL,t,.09,m,.5+.05*i,{});tk(FL,t+.16,"C4",.8);});
  p(PK,46,.3,45,.4,{w:1});p(PK,48.6,.3,41,.45,{w:1});p(PK,50.9,.3,50,.5,{w:1});p(PK,51.9,2,43,.45,{x:"bow",w:.2,v2:.6});p(VL,52.2,1.6,"G4",.5,{x:"press",w:.6,v2:.8});p(VC,52.6,1.2,"C2",.6,{x:"press",w:.7});tk(FL,53.85,"C4",1);leg(VL,53.85,"G3",1,1);
  // IV third match: the Christmas tree. A thousand lights that rise and become stars, one falls
  air(FL,55.4,2,"D4",.35,.05);miss(57.6,.4);strike(59.2,.6);
  p(DR,60,5,81,.12,{x:"bow",v2:.45,w:.2});
  const H=["D5","A5","D6","F#6","A6","E6","B5","E6","G#6","B6","G5","D6","A5","D6","F#6","E7"];b=61;for(let i=0;b<73.6;i++){const u=(b-61)/12.6,d=.62-.42*u;p(VL,b,d*.92,H[(i*5+(i>>2))%H.length],.22+.4*u,{x:"harm"});b+=d*(.9+.2*R());}
  p(VC,62.4,4.4,"A4",.12,{x:"harm",v2:.4});p(VC,67,3.2,"D5",.3,{x:"harm",v2:.4});p(VC,70.4,3.4,"A5",.35,{x:"harm",v2:.6});
  for(let k=0,t=64.5;t<73.2;k++){p(FL,t,.11,["D6","A5","D#6","B5","F#5","C#6"][k%6],.35+.3*(t-64)/9,{});t+=1.1-.09*k>.24?1.1-.09*k:.24;}
  [[63.2,81],[65.1,51],[66.8,81],[68,51],[69.1,81],[70,51],[70.7,81],[71.3,51],[71.8,81],[72.2,51],[72.55,81],[72.85,51],[73.1,81]].forEach(([t,m],i)=>p(DR,t,.1,m,.06+.018*i,{w:.9}));
  p(VL,74.1,4.6,"E6",.5,{p:-2300,v2:.08,w:.6});p(VC,74.4,3.2,"D3",.05,{x:"air",v2:.3});p(PK,78.4,.4,40,.16,{w:0});
  // V the whole bundle at once
  [81,81.9,82.6,83.15,83.6,83.95,84.25,84.5,84.7,84.88].forEach((t,i)=>p(DR,t,.12,49,.3+.05*i,{x:"rub",v2:.4+.06*i}));p(DR,85.02,5.6,49,.3,{x:"bow",v2:.42,w:.25});
  air(FL,82.4,2.4,"C4",.2,.9);p(FL,85,2.2,"D5",.4,{});p(FL,87.2,1.6,"Eb5",.55,{s:1});p(FL,88.8,1.75,"C6",.8,{s:1});
  p(VL,83.2,3.2,"G3",.25,{x:"press",w:.2,v2:.6});p(VL,86.5,4,"Bb4",.4,{x:"pont",v2:1,w:.9,p:300});p(VC,84,3,"C2",.4,{x:"press",w:.4,v2:.7});p(VC,87.1,3.45,"F#3",.5,{x:"pont",v2:1,w:.9});p(PK,84.4,6.1,38,.12,{z:1,v2:.95,w:.4});p(DR,90.62,.2,36,.6);
  // the grandmother: only the overtones of one low D, untempered
  p(PK,90.75,.5,38,.5,{w:.15});p(VC,91,5.6,"D4",.5,{x:"harm",v2:.4});p(VC,96.7,6.6,"A4",.36,{x:"harm",v2:.06});p(VL,91.6,5.4,"A5",.42,{x:"harm",v2:.4});p(VL,97.1,6.9,"F#6",.32,{x:"harm",v2:.04});p(FL,93.2,4.2,"D5",.34,{});p(FL,97.6,4,"A5",.3,{});p(PK,95.8,6,38,.16,{z:1,v2:.03,w:0});p(DR,99.5,.1,81,.05,{w:.2});
  // VI morning
  air(VC,104.6,3.6,"C3",.3,.03);air(FL,106.2,2.8,"C4",.45,.05);p(PK,107.6,3.6,43,.6,{x:"rub",v2:.05,w:1,w2:.1});leg(VL,111.8,"A4",.25,.7);air(VL,113.2,4.6,"A4",.25,.02);miss(117.2,.12);air(FL,119,2.6,"C4",.22,.01);
  const o=t=>t.sort((a,b)=>a.b-b.b||a.m-b.m).map(n=>({x:"ord",...n,b:+n.b.toFixed(3),d:+n.d.toFixed(3),v:+n.v.toFixed(3)}));
  return {name:"Vier Zündhölzer (after Andersen; a study in Lachmann's manner)",bpm:60,bar:4,env:{room:"heim",wet:75},tempos:[{b:0,bpm:60}],tracks:[
    {ins:"hauchfloete",pan:-.55,gain:1.4,notes:o(FL)},{ins:"kratzgeige",pan:-.2,gain:.8,notes:o(VL)},{ins:"kratzcello",pan:.35,gain:.8,notes:o(VC)},{ins:"reibpauke",pan:.6,gain:.5,notes:o(PK)},{ins:"reibzeug",pan:.05,gain:.45,notes:o(DR)}]};
};
// Almrausch: 65 bars of 3/4 for strings and percussion. A Landler that grows a half-time beat.
SCORES.almrausch=()=>{
  const bars=a=>a.join(" "),R=n=>`r:${n*3}`,T=[...Array(12)].map(()=>[]),B=n=>n*3; // B: bar to beat
  const [HB,HP,GT,V1,V2,VA,VC,KB,DR,PK,GL,KG]=T;
  const put=(t,b,d,m,v,o)=>t.push({b:+b.toFixed(4),d,m:typeof m==="string"?nm(m):m,v:+Math.max(.03,Math.min(1,v)).toFixed(2),...o});
  const line=(t,bar,str,v,o)=>seq(str,1,v,B(bar)).forEach(n=>t.push({...n,...(o||{})}));
  const roll=(t,b,d,ms,v,step)=>ms.forEach((m,i)=>put(t,b+i*(step||.05),d-i*(step||.05),m,v*(1-.03*i)));
  // chords: bass, fifth, guitar voicing (low to high), arpeggio
  const X={G:["G1","D2",["G3","B3","D4"],["G3","D4","G4","B4","D5","G5"]],Fs:["F#1","D2",["F#3","A3","D4"],["F#3","D4","A4","D5","F#5","A5"]],Em:["E1","B1",["G3","B3","E4"],["E3","B3","G4","B4","E5","G5"]],C:["C2","G1",["G3","C4","E4"],["C3","G3","E4","G4","C5","E5"]],
    Gb:["B1","D2",["G3","B3","D4"],["B3","D4","G4","B4","D5","G5"]],D:["D2","A1",["F#3","A3","D4"],["D3","A3","F#4","A4","D5","F#5"]],Am:["A1","E2",["E3","A3","C4"],["A3","E4","A4","C5","E5","A5"]],B7:["B1","F#1",["F#3","A3","D#4"],["B3","F#4","A4","D#5","F#5","A5"]]};
  const PA="G Fs Em C Gb C D G".split(" "),PB1="Em C G D Em C Am B7".split(" "),PB2="Em C G D Em C Am D".split(" "),PC_="Em C Am D Em C D D".split(" ");
  // Landler melody: main voice, voice below, second ending
  const m1=["D5:1 ~B4:.5 ~D5:.5 G5:1","F#5:1.5 ~E5:.5 ~D5:.5 ~A4:.5","B4:1 ~G4:.5 ~B4:.5 E5:1","E5:1.5 ~D5:.5 ~C5:1","D5:1 ~B4:.5 ~D5:.5 B5:1","A5:.5 ~G5:.5 ~E5:1 ~C5:1","F#5:1 ~E5:.5 ~F#5:.5 A5:1","G5:2 r:1"],
    m1b=[...m1.slice(0,4),"D5:1 ~G5:.5 ~B5:.5 D6:1","C6:.5 ~B5:.5 ~A5:.5 ~G5:.5 ~E5:1","F#5:.5 ~G5:.5 A5:1 ~F#5:1","G5:3"],
    m2=["B4:1 ~G4:.5 ~B4:.5 D5:1","D5:1.5 ~C5:.5 ~A4:.5 ~F#4:.5","G4:1 ~E4:.5 ~G4:.5 B4:1","C5:1.5 ~B4:.5 ~G4:1","B4:1 ~G4:.5 ~B4:.5 G5:1","C5:1 ~G4:1 ~E4:1","D5:1 ~C5:.5 ~D5:.5 F#5:1","B4:2 r:1"],
    m2b=[...m2.slice(0,4),"B4:1 ~D5:.5 ~G5:.5 B5:1","A5:.5 ~G5:.5 ~F#5:.5 ~E5:.5 ~C5:1","D5:.5 ~E5:.5 F#5:1 ~D5:1","D5:3"];
  const oom=(bar,ch,v,bass)=>ch.forEach((c,i)=>{const x=X[c],b=B(bar+i),last=i===7;if(bass)put(KB,b,.9,x[i%2&&c!=="Gb"?1:0],v+.2,{z:1});
    for(const q of last?[.94]:[.94,2]){x[2].forEach((m,k)=>put(GT,b+q+k*.03,.55,m,v+(q>1?-.04:0)));}}); // the second beat comes a little early, as Landler players do
  const arp=(t,bar,ch,v,o=0)=>ch.forEach((c,i)=>X[c][3].forEach((m,k)=>put(t,B(bar+i)+k*.5,k===5?.5:3-k*.5,nm(m)+o,v+(k===0?.1:0)-(k%2)*.05)));
  // 0-3 intro
  arp(HB,0,["G","Fs","Em","C"],.38);[[1.5,"G4"],[4,"B4"],[5.33,"D5"],[8.2,"G4"],[9.7,"E5"],[10.5,"B4"]].forEach(([b,m],i)=>put(KG,b,1,m,.18+.05*(i%3),{w:.35}));put(PK,B(3)+1,2,"D3",.05,{z:1,v2:.3});
  // 4-19 Landler: Hackbrett leads, then violins
  line(HB,4,bars(m1),.55);line(HB,12,bars(m2b),.45);oom(4,PA,.3,1);oom(12,PA,.36,1);
  line(V1,12,bars(m1b),.5);line(V2,12,bars(m2b),.36);line(VC,12,"G2:2.8 r:.2 F#2:2.8 r:.2 E2:2.8 r:.2 C3:1.5 ~B2:1.5 B2:1.5 ~D3:1.5 C3:1.5 ~E3:1.5 D3:1.5 ~C3:1.5 G2:2.6 r:.4",.4);
  for(let i=4;i<20;i++){const b=B(i);put(DR,b+.94,.2,42,.18);put(DR,b+2,.2,42,.13);if(i>=12)put(DR,b,.3,36,.35);if(i%4===3)put(DR,b+2.5,.2,76,.22);}
  arp(HP,16,PA.slice(4),.4);put(DR,B(18),6,49,.03,{z:1,v2:.5,w:.2});put(PK,B(19),2.9,"D3",.1,{z:1,v2:.65});
  // half-time beat, two bars long
  const beat=(bar,n,o={})=>{for(let i=0;i<n;i+=2){const b=B(bar+i),v=o.v||0,end=(i%8)===6;for(const [q,m,x]of[[0,36,.8],[2.5,36,.5],[4.5,36,.6],[3,38,.72],[4,38,.14],[5.75,38,.2]])put(DR,b+q,.25,m,x+v);
    for(let k=0;k<12;k++){const op=end&&k===11;if(o.ride)put(DR,b+k*.5,.25,51,(k%2?.12:.34)+v);else put(DR,b+k*.5,.25,op?46:42,op?.5:(k%2?.16:.38)+v);}
    if(end){for(let k=0;k<5;k++)put(DR,b+5+k/6,.1,42,.18+.05*k);if(o.fill)[[4.5,48],[4.75,48],[5,45],[5.25,45],[5.5,45]].forEach(([q,m],k)=>put(DR,b+q,.2,m,.5+.07*k));}}};
  // 20-35 E minor
  put(DR,B(20),3,49,.6);beat(20,8);beat(28,8,{v:.05,fill:1});
  const os={Em:"E3 B3 G3 B3 E4 B3",C:"C3 G3 E3 G3 C4 G3",G:"D3 B3 G3 B3 D4 B3",D:"D3 A3 F#3 A3 D4 A3",Am:"C3 A3 E3 A3 C4 A3",B7:"D#3 B3 F#3 B3 D#4 B3"};
  const ost=(bar,ch,v)=>ch.forEach((c,i)=>os[c].split(" ").forEach((m,k)=>put(VA,B(bar+i)+k*.5,.42,m,v+(k%3?0:.12))));
  const low=(bar,ch,v)=>ch.forEach((c,i)=>{const x=X[c],b=B(bar+i);put(KB,b,1.3,x[0],v,{z:1});if(i%2===0)put(KB,b+2.5,.45,x[0],v-.1,{z:1});else{put(KB,b+1.5,.5,nm(x[0])+12,v-.08,{z:1});put(KB,b+2.5,.45,x[1],v-.12,{z:1});}});
  ost(20,PB1,.34);ost(28,PB2,.4);low(20,PB1,.62);low(28,PB2,.68);
  line(VC,20,"E2:3 C2:3 G2:3 D2:3 E2:3 C2:3 A2:3 B2:1.5 ~A2:1.5",.42);line(VC,28,"E2:1.5 ~B2:1.5 C3:2 ~B2:1 G2:1.5 ~D3:1.5 D3:2 ~C3:1 B2:1.5 ~G2:1.5 C3:2 ~E3:1 A2:3 D3:1.5 ~C3:1.5",.5);
  line(V1,20,"B4:2 ~E5:1 E5:1.5 ~D5:.5 ~C5:1 D5:2 ~B4:1 A4:3 B4:2 ~G5:1 G5:1.5 ~F#5:.5 ~E5:1 E5:1 ~D5:.5 ~C5:.5 ~A4:1 B4:2 ~D#5:1",.48);
  line(V1,28,"E5:2 ~B5:1 G5:1.5 ~A5:.5 ~G5:.5 ~E5:.5 D5:1 ~G5:1 ~B5:1 A5:2 ~F#5:1 G5:1.5 ~F#5:.5 ~E5:1 C6:2 ~B5:.5 ~A5:.5 A5:1 ~G5:.5 ~E5:.5 ~C5:1 D5:1 ~E5:.5 ~F#5:.5 ~A5:1",.6);
  line(V2,24,"G4:3 ~G4:3 E4:3 F#4:2 ~A4:1",.36);line(V2,28,"B4:3 C5:3 B4:3 A4:2 ~D5:1 B4:3 E5:3 C5:3 A4:1.5 ~C5:1.5",.46);
  PB2.forEach((c,i)=>{if(i%2===0)arp(HP,28+i,[c],.45);else X[c][3].slice().reverse().forEach((m,k)=>put(HP,B(28+i)+k*.25,1.5,nm(m)+12,.36));});
  [...PB1,...PB2].forEach((c,i)=>{const x=X[c][3],b=B(20+i);[0,3,2,4,1,3].forEach((k,q)=>put(HB,b+q*.5,1,x[k],.34+(q%3?0:.1)+(i>7?.06:0)));if(i>7)roll(GT,b+(i%2?0:1.5),1.3,X[c][2],.45);});
  // 36-43 break: plucked strings pass the tune around
  put(DR,B(36),3,49,.45);const pz=(t,bar,str,v)=>line(t,bar,str,v,{z:1});
  pz(V1,36,"B4:1 G4:.5 B4:.5 E5:1 E5:1.5 D5:.5 C5:1 r:3 r:3 G5:1 E5:.5 G5:.5 B5:1 G5:1 E5:1 C5:1 r:6",.6);pz(V2,36,"r:6 A4:1 E4:.5 A4:.5 C5:1 D5:1.5 C5:.5 A4:1 r:3 r:1 G4:1 G4:1 r:6",.6);pz(VA,36,"r:1 G3:1 B3:1 r:1 G3:1 E3:1 r:1 E3:1 A3:1 r:1 F#3:1 A3:1 r:1 G3:1 B3:1 r:1 G3:1 E3:1 r:6",.5);pz(VC,36,"E2:3 C3:3 A2:3 D3:3 E2:3 C3:3 r:6",.6);
  arp(HP,36,PC_.slice(0,6),.34);line(GL,36,"r:3 r:1.5 G5:.5 E6:1 r:3 r:1.5 F#5:.5 D6:1 r:1.5 G5:.5 B5:1 r:1.5 E6:.5 G6:1",.35);[[108.5,"E5"],[111.3,"B4"],[113,"G4"],[116.6,"D5"],[119.4,"E5"],[122,"B4"]].forEach(([b,m])=>put(KG,b,1,m,.25,{w:.35}));
  for(let i=36;i<42;i++){put(DR,B(i),.2,76,.3);put(DR,B(i)+1.5,.2,81,.16);put(DR,B(i)+2.5,.2,76,.18);}
  line(V1,42,"D5:.5 ~E5:.5 ~F#5:.5 ~A5:.5 ~D6:1 C6:1 ~A5:1 ~F#5:1",.62);line(V2,42,"F#4:1 ~A4:1 ~D5:1 A4:1 ~F#4:1 ~A4:1",.5);line(VA,42,"A3:3 ~C4:3",.5);line(VC,42,"D3:3 ~D2:3",.55);put(KB,B(42),2.8,"D2",.5);put(KB,B(43),2.8,"D2",.65);
  put(PK,B(42),5.8,"D3",.12,{z:1,v2:.9});put(DR,B(42),5.8,49,.03,{z:1,v2:.75,w:.2});for(let k=0;k<12;k++)put(DR,B(43)+k*.25,.2,38,.15+.055*k);
  // 44-59 tutti
  put(DR,B(44),3,49,.85);put(DR,B(52),3,49,.8);beat(44,8,{v:.08,fill:1});beat(52,8,{v:.1,fill:1,ride:1});ost(44,"G D Em C G C D G".split(" "),.42);ost(52,"G D Em C G C D G".split(" "),.46);low(44,PA,.75);low(52,PA,.8);
  line(V1,44,bars(m1),.72);line(V2,44,bars(m2),.6);line(V1,52,bars(m1b),.82);line(V2,52,bars(m2b),.68);
  line(VC,44,"G2:1 ~B2:1 ~D3:1 F#3:2 ~D3:1 E3:1.5 ~G3:1.5 E3:2 ~C3:1 B2:1.5 ~D3:1.5 E3:1.5 ~G3:1.5 F#3:1.5 ~D3:1.5 G3:1 ~D3:1 ~B2:1",.62);line(VC,52,"G2:1 ~B2:1 ~D3:1 F#3:2 ~D3:1 E3:1.5 ~B2:1.5 C3:1 ~E3:1 ~G3:1 G3:1.5 ~D3:1.5 E3:1.5 ~C3:1.5 A2:1.5 ~D3:1.5 G2:3",.68);
  const tune=[...m1,...m1b].map(b=>b.replace(/~/g,""));tune.forEach((b,i)=>{seq(b,1,.6,B(44+i)).forEach(n=>{const k=Math.max(1,Math.round(n.d*4));for(let q=0;q<k;q++)put(HB,n.b+q*.25,.6,n.m,(q%2?.4:.55)+(i>7?.06:0));});});
  [...PA,...PA].forEach((c,i)=>{const b=B(44+i),x=X[c];roll(GT,b,1.4,x[2],.55);roll(GT,b+1.5,1.4,x[2],.45);X[c][3].forEach((m,k)=>put(HP,b+k*.25,1.5,nm(m),.5));put(PK,b,1,c==="C"||c==="Em"||c==="Am"?(c==="C"?"C3":"E3"):c==="D"||c==="Fs"?"D3":"G2",.5);if(i%4===3)put(PK,b+2.5,.4,"D3",.4);
    if(i>7){const t=x[3];[[.5,3],[1,5],[2,4]].forEach(([q,k])=>put(GL,b+q,1,nm(t[k])+12,.45));}});
  // 60-64 the herd walks home
  put(DR,B(60),3,49,.7);put(DR,B(60),.4,36,.85);put(KB,B(60),3,"G1",.7,{z:1});put(PK,B(60),2,"G2",.65);
  arp(HB,60,["G","Fs","Em"],.36);line(V1,60,"D5:3 ~A4:3 B4:3 G4:3 ~G4:3",.3);line(V2,60,"B4:3 ~F#4:3 G4:3 E4:3 ~D4:3",.25);line(VA,60,"G3:3 ~D4:3 B3:3 C4:3 ~B3:3",.28);line(VC,60,"G2:3 F#2:3 E2:3 C2:3 G2:3",.3);
  X.C[3].forEach((m,k)=>put(HB,B(63)+k*.5,3,m,.32));roll(HP,B(64),3,["G2","D3","G3","B3","D4","G4","B4","D5","G5"],.42,.09);roll(GT,B(64),3,["G2","D3","G3","B3","D4","G4"],.35,.07);put(HB,B(64)+.9,2.1,"G5",.3);put(KB,B(64),3,"G1",.45,{z:1});put(GL,B(64)+1.2,1.8,"D7",.22);
  [[181.5,"G4"],[184,"D5"],[185.6,"B4"],[188.1,"E5"],[190.3,"G4"],[191.4,"D5"],[193.5,"B4"]].forEach(([b,m],i)=>put(KG,b,1,m,.3-.025*i,{w:.35}));
  T.forEach(t=>t.sort((a,b)=>a.b-b.b||a.m-b.m));
  const N=["hackbrett","harfe","gitarre","violine","violine","bratsche","cello","kontrabass","schlagwerk","pauken","glockenspiel","kuhglocken"],P=[-.15,.5,-.5,-.65,-.4,.3,.6,.25,0,.15,.4,-.75],G=[.6,.42,.42,.7,.52,.42,.46,.66,.25,.5,.36,.75];
  return {name:"Almrausch (for strings and percussion)",bpm:138,bar:3,env:{room:"stube",wet:90},tempos:[{b:0,bpm:138},{b:B(60),bpm:132},{b:B(62),bpm:118},{b:B(63),bpm:104},{b:B(64),bpm:84}],tracks:N.map((ins,i)=>({ins,pan:P[i],gain:G[i],notes:T[i]}))};
};
// Montagem Eucalipto: one didgeridoo, 32 bars. w/w2 tongue height at start and end, p pitch sag in cents, g voice.
SCORES.montagem=()=>{
  const N=[];let b=0;const D=38,E3=52,Eb=63,E=64,G=67,Ab=68,B=71,TW=.25; // TW: overblown notes need a low tongue
  const p=(d,m,v,w,o)=>{N.push({b:+b.toFixed(4),d,m,v,w,...(b?{s:1}:{}),...o});b+=d;};
  // 1. the overtones inside one drone: only the tongue moves
  p(8,D,.75,0,{w2:1});p(4,D,.8,1,{w2:0});p(2,D,.85,0,{w2:1});p(2,D,.85,1,{w2:0});
  // 2. the overblown notes of the tube, one after another
  p(2,D,.8,.1);p(2,E3,.8,.2);p(1,D,.8,.1);p(1.5,Eb,.9,TW);p(.5,E,.9,TW);p(1,D,.8,.1);p(1.5,G,.9,TW);p(.5,Ab,.9,TW);p(1,D,.8,.1);p(2,B,1,TW);p(3,D,1,.2,{w2:.9,g:.4});
  // 3. groove in sixteenths: long bass, short bells on 3, 6, 11 and 12
  const u=.25,bar=(a,c,d,e,f,o={})=>{const g=o.g?{g:o.g}:{},v=o.v||.85;
    p(3*u,D,v+.1,.05,g);p(u,a,1,TW);p(2*u,D,v,.3,g);p(u,c,1,TW);p(u,D,v-.15,.5);p(3*u,D,v+.1,.05,g);p(u,d,1,TW);
    if(o.slide){p(4*u,D,1,.1,{p:-500,g:.3});}else{p(u,e,1,TW);p(u,f,1,TW);p(2*u,D,v,.9,{w2:.1,...g});}};
  const four=(o={})=>{bar(G,Ab,G,Eb,Eb,o);bar(G,Ab,B,Ab,G,o);bar(G,Ab,G,Eb,E,o);bar(Ab,G,Eb,Eb,D,{...o,slide:1});};
  four();four({v:.9});
  // 4. half-time break: voice in the drone, sagging lips
  p(3,D,1,.1,{w2:.9,g:.45});p(1,D,.9,.9,{p:-600});p(3,D,1,.9,{w2:.1,g:.5});p(1,E3,.9,.3);
  p(2,D,1,.1,{w2:1,g:.45});p(1,D,1,1,{w2:.1,g:.3});p(.5,Eb,1,TW);p(.5,D,.9,.1);p(2,D,1,.2,{p:-700,g:.4});p(.5,G,1,TW);p(.5,Ab,1,TW);p(.5,B,1,TW);p(.5,D,1,.1);
  // 5. groove returns, dirtier
  four({v:1,g:.3});bar(Ab,B,Ab,G,Eb,{v:1,g:.4});bar(G,Ab,G,Eb,Eb,{v:1,g:.3});bar(Ab,B,Ab,B,Ab,{v:1,g:.4});bar(G,G,Eb,Eb,D,{v:1,g:.4,slide:1});
  // 6. the tape runs down
  bar(G,Ab,G,Eb,Eb,{v:.85});bar(G,Ab,G,Eb,Eb,{v:.75});p(4,D,.8,1,{w2:0});p(4,D,.7,0,{w2:.8,p:-700});
  const end=b;
  return {name:"Montagem Eucalipto (slowed), didgeridoo solo",bpm:92,bar:4,env:{room:"kirche",wet:85},tempos:[{b:0,bpm:92},{b:end-16,bpm:86},{b:end-12,bpm:78},{b:end-8,bpm:68},{b:end-4,bpm:58}],
    tracks:[{ins:"didge",pan:0,gain:1.5,notes:N.map(n=>({...n,v:+Math.min(1,n.v).toFixed(2)}))}]};
};
// Lichterkette: 36 bars over one didgeridoo drone. Every chord contains or suspends the D.
SCORES.lichter=()=>{
  const bars=a=>a.join(" "),R=(n)=>`r:${n*4}`;
  const fl=["r:.5 F#5:.5 A5:.5 B5:1 ~A5:.5 F#5:1","E5:.5 ~F#5:1.5 D5:1 r:1","r:.5 B4:.5 D5:.5 F#5:1 ~E5:.5 D5:1","E5:1.5 A4:.5 ~B4:.5 ~D5:.5 E5:1","r:.5 F#5:.5 A5:.5 B5:1 ~D6:.5 A5:1","B5:.5 ~A5:.5 F#5:1 ~E5:.5 ~D5:1.5","r:.5 B4:.5 D5:.5 F#5:.5 A5:.5 ~G5:.5 ~F#5:1","E5:3 r:1"];
  const flB=["B5:2 ~D6:2","C#6:3 ~B5:1","A5:4","A5:2 ~F#5:2","B5:2 ~D6:2","E6:3 ~D6:1","D6:2 ~B5:2","A5:1 B5:.5 ~D6:.5 ~E6:2"];
  const fl2=[...fl.slice(0,4),"r:.5 F#5:.5 A5:.5 B5:1 ~D6:.5 ~B5:1","D6:.5 ~B5:.5 A5:1 ~F#5:.5 ~A5:1.5","r:.5 B5:.5 C#6:.5 D6:1 ~B5:.5 ~A5:1","D6:3 r:1"];
  const ob=["D5:1.5 B4:.5 D5:.5 G5:1.5","F#5:1 ~E5:.5 ~C#5:.5 E5:2","D5:1.5 B4:.5 F#4:.5 B4:1.5","A4:1 ~D5:1 ~F#5:2","G5:1.5 ~F#5:.5 ~E5:.5 D5:1.5","E5:1 ~D5:.5 ~B4:.5 G4:2","A4:.5 ~B4:.5 ~D5:.5 E5:2.5","E5:1 ~D5:.5 ~E5:.5 r:2"];
  const obA=["r:2 D5:2","~B4:4","B4:2 ~D5:2","D5:2 ~E5:2","r:.5 D5:.5 F#5:.5 G5:1 ~F#5:.5 F#5:1","F#5:.5 ~E5:.5 D5:1 ~B4:.5 ~A4:1.5","r:.5 D5:.5 G5:1 ~F#5:1 ~D5:1","D5:2 ~C#5:1 r:1"];
  const A="D Bm G As D Bm G As".split(" "),B="G D Bm Fs G Em As As".split(" ");
  const cl={D:"D4 F#4 A4 E4",Bm:"B3 D4 F#4 A4",G:"B3 D4 F#4 G4",As:"A3 D4 E4 G4",Em:"B3 E4 G4 D4",Fs:"A3 D4 F#4 E4"};
  const arp=c=>{const n=cl[c].split(" ");return [0,1,2,3,0,1,2,3].map((k,i)=>(i%4?"~":"")+n[k]+":.5").join(" ");};
  const ba={D:["D2","A2","D3"],Bm:["B1","F#2","B2"],G:["G2","D3","G3"],As:["A2","E3","A3"],Em:["E2","B2","E3"],Fs:["F#2","D3","F#3"]};
  const bass=c=>{const [r,f,o]=ba[c];return `${r}:.75 r:.25 ${r}:.5 ${f}:.5 r:.5 ${o}:.5 ${f}:.5 r:.5`;};
  const be={D:["F#5","A5","E5","D5"],Bm:["F#5","A5","D5","B4"],G:["G5","B5","F#5","D5"],As:["E5","A5","D5","E5"],Em:["G5","B5","E5","D5"],Fs:["F#5","A5","E5","D5"]};
  const bell=c=>{const [a,b,d,e]=be[c],x=`${a}:.25 r:.25 ${b}:.25 ${d}:.25 r:.25 ${a}:.25 ${e}:.25 r:.25`;return x+" "+x;};
  const half=c=>{const [a,b,d]=be[c];return `r:1 ${a}:.25 r:.25 ${b}:.25 r:.25 r:1 ${d}:.25 r:.75`;};
  // didgeridoo: d duration, w tongue position 0..1, v breath, g voice in the drone
  const dg=[];let b=0;const put=(d,w,v,g,m)=>{dg.push({b,d,m:m||38,v,w,...(b?{s:1}:{}),...(g?{g}:{})});b+=d;};
  for(let k=0;k<36;k++){const br=k>=20&&k<24,o=k<4?.05:br?.1:0;
    if(k===35){put(1.5,.1,.5);put(1,.9,.35);put(1.5,.2,.15);continue;}
    put(.75,.05,.75+o);put(.25,.9,.6);put(.5,.35,.6,br?.45:0);put(.5,.95,.6);put(.75,.1,.7+o,br&&k%2?.5:0);put(.25,.8,.6);
    if(k%4===3)put(1,.4,.8,0,52);else{put(.5,.4,.55);put(.5,1,.58);}}
  const flute=bars([R(4),...fl,...flB,R(4),...fl2,"r:.5 F#5:.5 A5:.5 B5:1 ~A5:.5 F#5:1","E5:.5 ~F#5:1.5 D5:2","r:.5 B4:.5 D5:.5 ~F#5:1 ~E5:1.5","A5:4"]);
  const rec=bars([R(2),bell("D"),bell("G"),...A.map(half),...B.slice(0,4).map(()=>R(1)),...B.slice(4).map(half),...["D","G","D","As"].map(bell),...A.map(bell),bell("D"),half("Bm"),half("G"),"E5:4"]);
  const oboe=bars([R(12),...ob,R(4),...obA,R(2),"B4:2 ~D5:2","F#5:4"]);
  const clar=bars([R(3),"r:2 A3:.5 ~D4:.5 ~E4:.5 ~G4:.5",...A.map(arp),...B.map(arp),...["D","G","D","As"].map(arp),...A.map(arp),arp("D"),arp("Bm"),arp("G"),"D4:4"]);
  const fag=bars([R(4),...A.map(bass),...B.map(bass),R(3),"r:2 A2:.5 B2:.5 C#3:.5 D3:.5",...A.map(bass),bass("D"),bass("Bm"),"G2:4","D2:4"]);
  const sw=b=>b<16?0:b<48?0:b<80?.12:b<96?-.05:b<128?.18:-.15*(b-128)/16;
  return {name:"Lichterkette (for woodwinds and didgeridoo)",bpm:100,bar:4,tracks:[
    {ins:"floete",pan:-.2,gain:1.5,notes:swell(seq(flute,1,.6),sw)},{ins:"blockfloete",pan:.55,gain:1.5,notes:seq(rec,1,.7)},
    {ins:"oboe",pan:.2,gain:.9,notes:swell(seq(oboe,1,.6),sw)},{ins:"klarinette",pan:-.55,gain:.5,notes:swell(seq(clar,1,.25),sw)},
    {ins:"fagott",pan:.35,gain:1,notes:swell(seq(fag,1,.5),sw)},{ins:"didge",pan:0,gain:1.5,notes:dg.map(n=>({...n,v:+Math.min(1,n.v).toFixed(2),b:+n.b.toFixed(3)}))}]};
};
// ---------- MIDI file reader ----------
// "Stille Nacht" (Franz Xaver Gruber, words by Joseph Mohr, Oberndorf 1818), set for choir, a woman's solo voice, organ and grand piano
SCORES.heilige=()=>{
  const T={solistin:[],sopran:[],alt:[],tenor:[],chorbass:[],klavier:[],orgel:[],pedal:[]},W={solistin:[],sopran:[],alt:[],tenor:[],chorbass:[]},n=s=>typeof s==="number"?s:nm(s),r3=x=>+x.toFixed(3);
  // sing(part, bar, "note:eighths …", loudness, half tones up): one note per syllable, ~ keeps the syllable
  const sing=(p,bar,str,v,tr)=>{let b=bar*3;str.trim().split(/\s+/).forEach(w=>{let [a,d]=w.split(":");d=d/2;const s=a[0]==="~";if(s)a=a.slice(1);if(a!=="r")T[p].push({b:r3(b),d:r3(d),m:n(a)+(tr||0),v:typeof v==="function"?v(b/3-bar):v,...(s?{s:1}:{})});b+=d;});},say=(p,w)=>W[p].push(w);
  const L=1.5,H=.5; // dotted eighth, sixteenth in eighths
  // ---- the melody, bars 1 to 12
  const MEL=["F4:1.5 G4:.5 F4:1 D4:3","F4:1.5 G4:.5 F4:1 D4:3","C5:2 C5:1 A4:3","Bb4:2 Bb4:1 F4:3","G4:2 G4:1 Bb4:1.5 A4:.5 G4:1","F4:1.5 G4:.5 F4:1 D4:3","G4:2 G4:1 Bb4:1.5 A4:.5 G4:1","F4:1.5 G4:.5 F4:1 D4:3","C5:2 C5:1 Eb5:1.5 C5:.5 A4:1","Bb4:3 ~D5:3","Bb4:1.5 ~F4:.5 D4:1 F4:1.5 Eb4:.5 C4:1","Bb3:5"];
  const slur=(s,k)=>s.split(" ").map((w,i)=>k.includes(i)?"~"+w:w).join(" ");
  // which notes of bars 6 and 8 share a syllable: verse 1 none, verse 2 "lu", "und", verse 3 "li", "ten"
  const bars=(M,six,eight)=>M.map((s,i)=>i===0?slur(s,[1]):i===5?slur(s,six):i===7?slur(s,eight):s);
  const V1="Stil-le Nacht, hei-li-ge Nacht, al-les schläft, ein-sam wacht, nur das trau-te hoch-hei-li-ge Paar. Hol-der Kna-be im lok-ki-gen Haar, schlaf in himm-li-scher Ruh, schlaf in himm-li-scher Ruh.",
    V2="Stil-le Nacht, hei-li-ge Nacht, Hir-ten erst kund-ge-macht, durch der En-gel Hal-le-lu-ja, tönt es laut von fern und nah: Christ, der Ret-ter ist da, Christ, der Ret-ter ist da!",
    V3="Stil-le Nacht, hei-li-ge Nacht, Got-tes Sohn, o wie lacht, Lieb aus dei-nem gött-li-chen Mund, da uns schlägt die ret-ten-de Stund, Christ, in dei-ner Ge-burt, Christ, in dei-ner Ge-burt.",END="Christ, in dei-ner Ge-burt, Christ, in dei-ner Ge-burt.";
  // ---- four voices, note against note
  const ALT=["D4:1.5 Eb4:.5 D4:1 Bb3:3","D4:1.5 Eb4:.5 D4:1 Bb3:3","G4:2 G4:1 F4:3","F4:2 F4:1 D4:3","Eb4:2 Eb4:1 G4:1.5 F4:.5 Eb4:1","D4:1.5 Eb4:.5 D4:1 Bb3:3","Eb4:2 Eb4:1 G4:1.5 F4:.5 Eb4:1","D4:1.5 Eb4:.5 D4:1 Bb3:3","G4:2 G4:1 A4:1.5 A4:.5 F4:1","F4:3 ~Bb4:3","F4:1.5 ~D4:.5 Bb3:1 C4:1.5 C4:.5 A3:1","F3:5"],
    TEN=["Bb3:1.5 Bb3:.5 Bb3:1 F3:3","Bb3:1.5 C4:.5 Bb3:1 G3:3","Eb4:2 Eb4:1 C4:3","D4:2 D4:1 Bb3:3","Bb3:2 Bb3:1 Bb3:1.5 Bb3:.5 C4:1","Bb3:1.5 Bb3:.5 Bb3:1 F3:3","C4:2 C4:1 Bb3:1.5 C4:.5 A3:1","Bb3:1.5 C4:.5 Bb3:1 G3:3","Eb4:2 Eb4:1 C4:1.5 Eb4:.5 Eb4:1","D4:3 ~D4:3","D4:1.5 ~Bb3:.5 F3:1 A3:1.5 A3:.5 F3:1","D3:5"],
    BAS=["Bb2:1.5 Bb2:.5 Bb2:1 Bb2:3","D3:1.5 C3:.5 Bb2:1 G2:3","C3:2 C3:1 F2:3","Bb2:2 Bb2:1 Ab2:3","G2:2 G2:1 Eb3:1.5 D3:.5 C3:1","D3:1.5 Eb3:.5 F3:1 Bb2:3","C3:2 C3:1 Eb3:1.5 Eb3:.5 C3:1","D3:1.5 C3:.5 Bb2:1 G2:3","C3:2 C3:1 F2:1.5 F2:.5 F2:1","Bb2:3 ~G2:3","F2:1.5 ~F2:.5 F2:1 F2:1.5 F2:.5 F2:1","Bb2:5"];
  const choir=(at,tr,vf,six,eight,words)=>{for(const [p,M,dv]of[["sopran",MEL,.03],["alt",ALT,-.03],["tenor",TEN,-.02],["chorbass",BAS,0]]){bars(M,six,eight).forEach((s,i)=>sing(p,at+i,s,x=>r3(vf(i+x)+dv),tr));say(p,words);}};
  // ---- chords for the players: bass and upper notes for every half bar
  const CH=[["Bb2","F3 Bb3 D4 F4"],["Bb2","F3 Bb3 D4 F4"],["D3","F3 Bb3 D4 F4"],["G2","D3 G3 Bb3 D4"],["C3","G3 Bb3 Eb4 G4"],["F2","C3 F3 A3 Eb4"],["Bb2","F3 Bb3 D4 F4"],["Ab2","F3 Bb3 D4 F4"],["G2","Eb3 Bb3 Eb4 G4"],["Eb3","G3 Bb3 Eb4 G4"],["F2","D3 Bb3 D4 F4"],["Bb2","F3 Bb3 D4 F4"],["C3","G3 Bb3 Eb4 G4"],["Eb3","G3 C4 Eb4 G4"],["D3","F3 Bb3 D4 F4"],["G2","D3 G3 Bb3 D4"],["C3","G3 Bb3 Eb4 G4"],["F2","C3 F3 A3 Eb4"],["Bb2","F3 Bb3 D4 F4"],["G2","D3 G3 Bb3 F4"],["F2","D3 Bb3 D4 F4"],["F2","C3 F3 A3 Eb4"],["Bb2","F3 Bb3 D4 F4"],["Bb2","F3 Bb3 D4 F4"]];
  const P=(b,d,m,v)=>T.klavier.push({b:r3(b),d:r3(d),m:n(m),v:r3(v)});
  // broken chords in eighths; the bass carries, the upper notes only colour
  const arp8=(at,i,v,tr,c)=>{const [b,u]=c||CH[i],U=u.split(" ").map(nm),t0=at*3+i*1.5,up=i%2;P(t0,1.45,nm(b)+(tr||0),v+.06);P(t0+.5,.95,U[up?2:1]+(tr||0),v-.07);P(t0+1,.48,U[up?1:3]+(tr||0),v-.05);};
  // sixteenths over three octaves for the last verse
  const arp16=(at,i,v,tr,c)=>{const [b,u]=c||CH[i],U=u.split(" ").map(nm),t0=at*3+i*1.5,B=nm(b)+(tr||0);P(t0,1.45,B-12<24?B:B-12,v+.04);P(t0,1.45,B,v);const run=i%2?[U[1]+24,U[3]+12,U[2]+12,U[1]+12,U[3],U[2]]:[U[0],U[1],U[2],U[3],U[1]+12,U[2]+12];run.forEach((m,k)=>{if(k)P(t0+k*.25,.3,m+(tr||0),v-.12+(k===5?.03:0));});};
  const org=(at,i,v,tr,len)=>{const [b,u]=CH[i],U=u.split(" ").map(nm);[U[1],U[2],U[3]].forEach(m=>T.orgel.push({b:r3(at*3+i*1.5),d:r3((len||1)*1.5),m:m+(tr||0),v}));T.pedal.push({b:r3(at*3+i*1.5),d:r3((len||1)*1.5),m:Math.max(36,nm(b)+(tr||0)),v});};
  // ================= prelude: the piano remembers the last line
  const line=(at,str,v,tr)=>{let b=at*3;str.split(" ").forEach(w=>{const [a,d]=w.split(":");if(a!=="r")a.split("+").forEach((x,k)=>P(b,d/2,nm(x)+(tr||0),v-(k?.10:0)));b+=d/2;});};
  line(0,"C5+Eb5+C6:2 C6:1 Eb5+Eb6:1.5 C6:.5 A5:1 Bb5+D5:3 F5+D6:3 Bb5+D5:1.5 F5:.5 D5:1 A4+F5:1.5 Eb5:.5 C5:1 Bb4+D4:6",.44);for(let i=0;i<8;i++)arp8(0,i,.33,0,CH[16+i]);
  // ================= verse 1: one woman and the piano, at the end the choir hums
  const a1=4;bars(MEL,[],[]).forEach((s,i)=>sing("solistin",a1+i,s,x=>r3([.42,.40,.47,.45,.50,.47,.52,.47,.58,.60,.50,.42][i]),0));say("solistin",V1);
  for(let i=0;i<24;i++)arp8(a1,i,i<8?.33:i<18?.38:.34);
  // small answers in the right hand while the voice holds its note
  line(a1+1,"r:4 D5:.5 F5:.5 Bb5:1",.33);line(a1+3,"r:4 F5:.5 D5:.5 Bb4:1",.32);line(a1+5,"r:4 Bb5:.5 F5:.5 D5:1",.35);line(a1+7,"r:4 G5:.5 Bb5:.5 D6:1",.36);
  for(const [p,s]of[["sopran","Bb4:6 A4:6 F4:6 F4:3 Eb4:3 D4:5"],["alt","G4:6 F4:6 D4:6 D4:3 C4:3 Bb3:5"],["tenor","Eb4:6 Eb4:6 Bb3:6 Bb3:3 A3:3 F3:5"],["chorbass","C3:6 F2:6 Bb2:6 F2:6 Bb2:5"]]){const w=s.split(" ").slice(p==="chorbass"?0:0);let b=a1+8;sing(p,b,(p==="chorbass"?"C3:3 F2:3 Bb2:3 G2:3 F2:6 Bb2:5":p==="tenor"?"Eb4:3 Eb4:3 D4:3 D4:3 Bb3:3 A3:3 F3:5":p==="alt"?"G4:3 F4:3 F4:3 F4:3 D4:3 C4:3 Bb3:5":"r:6 Bb4:6 F4:3 Eb4:3 D4:5"),.27);say(p,"/u/ ".repeat(p==="sopran"||p==="chorbass"?(p==="sopran"?4:6):7));}
  // ================= two bars of organ
  const i1=a1+12;for(const [b,d,u,ba]of[[0,1.5,"D4 F4 Bb4","Bb2"],[1.5,1.5,"Eb4 G4 Bb4","Bb2"],[3,1.5,"Eb4 G4 C5","F2"],[4.5,1.5,"Eb4 F4 A4","F2"]]){u.split(" ").forEach(m=>T.orgel.push({b:i1*3+b,d,m:nm(m),v:.34}));T.pedal.push({b:i1*3+b,d,m:Math.max(36,nm(ba)),v:.34});}
  line(i1,"r:1 F5:1 Bb5:1 r:1 G5:1 Bb5:1 r:1 G5:1 C6:1 r:1 F5:1 A5:1",.31);
  // ================= verse 2: the choir, the organ underneath
  const a2=i1+2;choir(a2,0,x=>.40+(x<4?.02*x:x<8?.07+.015*(x-4):x<10?.16:.10-.05*(x-10)),[1,2].slice(1),[1,2],V2);for(let i=0;i<24;i++)org(a2,i,i<8?.34:i<16?.40:i<20?.47:.40);
  for(const i of[7,15])line(a2+(i-1)/2,"r:1 F5:1 Bb5:1",.30);
  // ================= three bars that climb from B flat to C
  const i2=a2+12,BR=[["Bb2","F3 Bb3 D4 F4"],["A2","F3 C4 F4 A4"],["G2","D3 Bb3 D4 G4"],["F2","D3 A3 D4 F4"],["G2","D3 C4 D4 G4"],["G2","D3 B3 F4 G4"]];BR.forEach(([b,u],i)=>{const v=.42+.05*i;arp16(i2,i,v,0,[b,u]);u.split(" ").slice(1).forEach(m=>T.orgel.push({b:i2*3+i*1.5,d:1.5,m:nm(m)+(i>3?0:0),v:r3(v+.04)}));T.pedal.push({b:i2*3+i*1.5,d:1.5,m:Math.max(36,nm(b)),v:r3(v+.04)});});
  line(i2,"F5+F4:1.5 G5+G4:.5 F5+F4:1 A5+A4:3 Bb5+Bb4:1.5 A5+A4:.5 G5+G4:1 F5+F4:3 G5+G4:1.5 A5+A4:.5 G5+G4:1 B5+B4+D5:3",.56);
  // ================= verse 3 in C: everybody, and the solo voice above the choir
  const a3=i2+3;choir(a3,2,x=>x<4?.60+.02*x:x<8?.68+.015*(x-4):x<10?.80:.72-.09*(x-10),[1,2].slice(0,1),[1,2].slice(0,1),V3);
  const DES=["E5:1.5 F5:.5 E5:1 G5:3","G5:1.5 A5:.5 G5:1 E5:3","A5:2 F5:1 G5:3","E5:2 E5:1 G5:3","A5:2 A5:1 A5:1.5 G5:.5 F5:1","E5:1.5 F5:.5 E5:1 G5:3","F5:2 F5:1 A5:1.5 G5:.5 F5:1","G5:1.5 A5:.5 G5:1 E5:3","A5:2 A5:1 G5:1.5 G5:.5 G5:1","G5:3 ~A5:3","G5:1.5 ~E5:.5 E5:1 D5:1.5 D5:.5 D5:1","E5:5"];
  bars(DES,[1],[1]).forEach((s,i)=>sing("solistin",a3+i,s,x=>r3([.42,.44,.48,.48,.52,.50,.54,.52,.62,.64,.52,.40][i]),0));say("solistin",V3);
  for(let i=0;i<24;i++){arp16(a3,i,i<16?.58:i<20?.68:.52,2);org(a3,i,i<8?.62:i<16?.68:i<20?.84:.60,2);}
  // ================= farewell: the last line once more, softly, over a held C
  const a4=a3+12,tail=(p,M)=>{[8,9,10,11].forEach((k,i)=>sing(p,a4+i,k===11?M[k].replace(":5",":6"):M[k],x=>r3([.33,.35,.29,.24][i]),2));};for(const [p,M]of[["sopran",MEL],["alt",ALT],["tenor",TEN],["chorbass",BAS]]){tail(p,M);say(p,END.split(", Christ").map((s,i)=>i?"Christ"+s:s).join(", "));}
  for(let i=0;i<8;i++)arp8(a4,i,i<4?.30:.26,2,CH[16+i]);
  // Amen: F over C, then C
  for(const [p,s]of[["sopran","F4:6 E4:9"],["alt","C4:6 C4:9"],["tenor","A3:6 G3:9"],["chorbass","C3:6 C3:9"]]){sing(p,a4+4,s,x=>x<1?.26:.22,0);say(p,"A-men.");}
  for(const [b,d,u]of[[0,3,"F3 A3 C4 F4"],[3,4.5,"E3 G3 C4 E4"]])u.split(" ").forEach(m=>T.orgel.push({b:(a4+4)*3+b,d,m:Math.max(36,nm(m)),v:.24}));T.pedal.push({b:(a4+4)*3,d:7.5,m:36,v:.24});
  line(a4+4,"C4+C3:1 F4:1 A4:1 C5:1 F5:1 A5:1 C4+C3:1 G4:1 C5:1 E5:1 G5:1 C6:1 E6:1 G6:1 C7:3",.27);
  const O=[["solistin",0,.95],["sopran",-.45,.85],["alt",-.15,.9],["tenor",.18,.9],["chorbass",.48,1.1],["klavier",-.08,.66],["orgel",0,.55],["pedal",.05,.8]];
  return {name:"Stille Nacht, choir, organ and piano",bpm:66,bar:3,env:{room:"kirche",wet:66,t:16},mus:{style:"singer",tuning:"equal",free:.5},phrases:[4,8,12,14,16,18,22,26,28,31,35,39,41,43,47].map(b=>b*3),tracks:O.map(([k,pan,gain])=>({ins:k,pan,gain,...(W[k]?{text:W[k].join(" ")}:{}),...(k==="solistin"?{role:"lead"}:{}),...(k==="sopran"?{leads:[[a2*3,i2*3],[a4*3,(a4+6)*3]]}:{}),notes:T[k].sort((a,b)=>a.b-b.b||a.m-b.m)}))};
};
// ---- club music: bodies that vibrate, moved by the DJ layer. rep: a pattern over bars, hz: a filter setting from a frequency
const hz=f=>+(Math.log2(f/20)/10).toFixed(3),rnd3=x=>+x.toFixed(4);
const hits=(T,m,b0,bars,pat,v,o={})=>{const p=pat.replace(/[\s|]/g,""),st=o.st||.25,L=p.length*st;for(let b=0;b<bars*4-1e-6;b+=L)for(let k=0;k<p.length;k++){const c=p[k];if(c==="."||c==="-")continue;const x=c==="x"?1:+c/9;if(b+k*st<bars*4)T.push({b:rnd3(b0*4+b+k*st),d:o.d||.2,m,v:+(v*(.35+.65*x)).toFixed(2),...(o.w!==undefined?{w:o.w}:{})});}};
// Glockengoa: psytrance in G minor. A bell of this shape already holds G, B flat and D, so the harmony hangs in the tower.
SCORES.glockengoa=()=>{
  const K=[],D=[],BA=[],AC=[],VL=[],BR=[],DI=[],GL=[],GO=[],TT=[],B=n=>n*4,up=T=>T.sort((a,b)=>a.b-b.b||a.m-b.m);
  const kick=(a,n,v=.9)=>hits(K,36,a,n,"x...",v,{st:.25}),hat=(a,n,v)=>{hits(D,46,a,n,"..x.",v);hits(D,42,a,n,"x7.4",v*.8);},clap=(a,n,v)=>hits(D,38,a,n,"....x...",v,{w:.6}),crash=(b,v)=>D.push({b:B(b),d:.3,m:49,v});
  const bass=(a,roots)=>roots.forEach((m,i)=>BA.push({b:B(a+i),d:4,m,v:.85,w:.85,...(i?{s:1}:{})}));
  const g=31,G8=[g,g,g,g,g,g,g,g];
  // acid line: a steel string with a pickup, plucked in sixteenths. The valve makes it sustain, the filter makes it squelch
  const A1="G2 G2 G3 G2 Bb3 G2 G2 Ab2 G2 D3 G2 F3 G3 G2 Bb2 F2".split(" "),A2="G2 G2 G3 G2 Bb3 C4 Bb3 G2 G2 D3 G2 Ab3 G3 F3 D3 F2".split(" "),A3="G3 G2 Bb3 G3 D4 G2 C4 Bb3 G3 G2 F3 G3 Ab3 G2 F3 D3".split(" "),AE="G2 G2 G3 G2 Bb3 G2 G2 Eb3 G2 D3 G2 Eb3 G3 G2 Bb2 D3".split(" "),AC4="G2 G2 C4 G2 Eb3 G2 G2 Ab3 C3 D3 G2 Eb3 G3 C3 C4 D4".split(" "),AD="D3 D3 F#3 D3 A3 D3 D3 Eb3 D3 A3 D3 C4 D4 D3 F#3 A3".split(" ");
  const acid=(a,seqs)=>seqs.forEach((q,i)=>q.forEach((n,k)=>AC.push({b:rnd3(B(a+i)+k*.25),d:.25,m:nm(n),v:k%4===2?.95:.78,w:.8})));
  const lead=(a,v)=>{VL.push(...voice(`@${v} G4:3 ~A4:1 | ~Bb4:3 ~D5:1 | ~Eb5:3 ~D5:1 | ~Bb4:4 | ~C5:3 ~D5:1 | ~Eb5:2 ~G5:2 | ~D5:3 ~Eb5:1 | ~D5:2 ~F#5:2`,B(a)));BR.push(...voice(`@${v} D4:8 | ~Eb4:4 ~G4:4 | ~G4:8 | ~A4:4 ~F#4:4`,B(a)));};
  const lead2=(a,v)=>{VL.push(...voice(`@${v} G5:3 ~F5:1 | ~D5:3 ~Bb4:1 | ~Eb5:3 ~F5:1 | ~G5:4 | ~Eb5:3 ~D5:1 | ~C5:2 ~Eb5:2 | ~D5:2 ~F#5:2 | ~A5:2 ~F#5:2`,B(a)));BR.push(...voice(`@${v} Bb4:4 ~D4:4 | ~G4:4 ~Bb4:4 | ~G4:8 | ~A4:4 ~D5:4`,B(a)));};
  const bell=(b,n,v,w)=>GL.push({b:B(b),d:6,m:nm(n),v,w:w===undefined?.5:w}),gong=(a,n,pat,v)=>{for(let i=0;i<n;i++)pat.split(" ").forEach((x,k)=>{if(x!=="r")GO.push({b:rnd3(B(a+i*2)+k*.75),d:2,m:nm(x),v,w:.6});});},P1="G3 D3 r G3 Bb3 r D3 F3 r G2",P2="G3 D3 F3 G3 Bb3 D3 G3 F3 r G2";
  // 0 the tower: bell, great gong, breath in a hollow trunk
  bell(0,"G3",.75);bell(2,"G3",.6);bell(4,"D4",.55);bell(6,"G3",.65);TT.push({b:0,d:8,m:24,v:.5,w:.4},{b:B(7),d:4,m:26,v:.12,v2:.7,z:1,w:.5});
  DI.push({b:B(1),d:12,m:38,v:.6,w:0,w2:1},{b:B(4),d:4,m:38,v:.7,w:1,w2:.1,s:1});for(let i=5;i<16;i++){const q=[[1,.1,.75],[.5,.8,.6],[.5,.2,.7],[.75,.9,.65],[.25,.3,.6],[.5,.9,.7],[.5,.1,.8]];let b=B(i);q.forEach(([d,w,v],k)=>{DI.push({b:rnd3(b),d,m:38,v,w,s:1});b+=d;});}
  gong(4,2,P1,.45);
  // 8 the kick walks in behind a closed door
  kick(8,7.75);hits(D,42,10,6,"..5.",.5);hat(12,3,.55);gong(8,4,P1,.55);acid(8,[A1,A1,A1,A2,A1,A2,A1,A2]);TT.push({b:B(15),d:4,m:26,v:.1,v2:.75,z:1,w:.6},{b:B(15)+3,d:1,m:31,v:.8});D.push({b:B(15)+3.5,d:.25,m:38,v:.5},{b:B(15)+3.75,d:.25,m:38,v:.7});
  // 16 first drop
  crash(16,.8);bell(16,"G3",.8);TT.push({b:B(16),d:6,m:24,v:.55,w:.4});kick(16,15.5);bass(16,[...G8,...G8]);hat(16,16,.7);clap(20,12,.6);acid(16,[A1,A2,A1,A3,A1,A2,A1,A3,A1,A2,A3,A2,A1,A3,A2,A3]);gong(24,4,P2,.6);bell(24,"D4",.6);crash(24,.6);hits(D,51,24,8,"x.x.x.x.",.35);
  TT.push({b:B(19)+3,d:1,m:33,v:.8},{b:B(23)+3,d:1,m:31,v:.85},{b:B(27)+3,d:1,m:33,v:.8},{b:B(31),d:4,m:26,v:.1,v2:.6,z:1,w:.6});for(let k=0;k<8;k++)D.push({b:B(31)+2+k*.25,d:.2,m:k<4?48:45,v:.45+.05*k});
  // 32 breakdown: the strings as one wide sawtooth, gated
  crash(32,.7);bell(32,"G3",.85);bell(34,"Eb4",.6);bell(36,"C4",.65);bell(38,"D4",.7);TT.push({b:B(32),d:8,m:24,v:.6,w:.4});lead(32,.62);lead2(40,.72);bell(40,"G3",.7);bell(42,"Eb4",.6);bell(44,"C4",.65);bell(46,"D4",.7);
  DI.push({b:B(36),d:16,m:38,v:.55,w:.1,w2:.9});
  // 40 climb
  kick(40,6.75);hits(D,42,40,7,"x.x.",.4);hits(D,38,42,2,"x...",.4,{w:.6});hits(D,38,44,2,"x.x.",.5,{w:.6});hits(D,38,46,1,"xxxx",.6,{w:.6});hits(D,38,47,.5,"xxxxxxxx",.7,{st:.125,w:.6});TT.push({b:B(44),d:15,m:24,v:.08,v2:.8,z:1,w:.6},{b:B(47)+3,d:1,m:31,v:1});acid(44,[AC4,AC4,AD,AD]);
  // 48 second drop: everything
  crash(48,.95);bell(48,"G3",.9);TT.push({b:B(48),d:6,m:24,v:.7,w:.45});kick(48,15.75,.95);bass(48,[g,g,g,g,36,36,38,38,g,g,g,g,36,36,38,38]);hat(48,16,.75);clap(48,16,.65);hits(D,51,56,8,"x.x.x.x.",.4);acid(48,[A1,A3,AE,AE,AC4,AC4,AD,AD,A3,A2,AE,AE,AC4,AC4,AD,AD]);lead(48,.75);lead2(56,.82);gong(56,4,P2,.55);crash(56,.8);bell(56,"D4",.65);
  TT.push({b:B(51)+3,d:1,m:33,v:.85},{b:B(55)+3,d:1,m:31,v:.9},{b:B(59)+3,d:1,m:33,v:.85},{b:B(63),d:4,m:26,v:.1,v2:.6,z:1,w:.6});for(let k=0;k<8;k++)D.push({b:B(63)+2+k*.25,d:.2,m:k<4?48:45,v:.5+.05*k});
  // 64 the way out
  crash(64,.7);bell(64,"G3",.75);kick(64,8);bass(64,G8);hat(64,6,.6);acid(64,[A1,A2,A1,A3,A1,A1,A1,A1]);gong(64,4,P1,.5);bell(68,"D4",.55);bell(72,"G3",.8);TT.push({b:B(72),d:10,m:24,v:.65,w:.4});bell(74,"G3",.55,.4);
  const gate="x_x.x_x.x.x_x.x.",gate2="x.xx.xx.x.xx.xx.",on=(a,b)=>[[B(a),0],[B(b),0,0]];
  return {name:"Glockengoa (psytrance)",bpm:142,bar:4,env:{room:"club",wet:55},mus:{style:"score"},
    dj:{kick:0,loud:6,high:1.5,filt:0,res:.45,
      auto:{filt:[[B(8),.52],[B(14),.3],[B(16),0],[B(40),0],[B(46),.42],[B(48),0,0],[B(66),0],[B(72),-.62],[B(72)+.01,0,0]],vol:[[B(47)+3,0],[B(47)+3.02,-3,0],[B(48),0,0]]},
      pads:[[B(15)+2,1,"roll",.25],[B(23)+3,1,"roll",.5],[B(31)+3,1,"roll",.25],[B(47),1,"roll",.5],[B(47)+1,1,"roll",.25],[B(47)+2,1,"roll",.125],[B(55)+3,1,"roll",.25],[B(63)+2,2,"spin",2]]},
    tracks:[
      {ins:"clubkit",label:"Kick",pan:0,gain:.62,notes:up(K),fx:{low:3,mid:1,high:15,drive:.2}},
      {ins:"clubkit",label:"Drums",pan:.05,gain:.34,notes:up(D),fx:{hp:hz(130),high:5,drive:.14,echo:.05,echoT:.75,fb:.3}},
      {ins:"kontrabass",pan:0,gain:1.5,pick:1,notes:up(BA),fx:{chop:".xxx",glen:.72,cdec:.14,drive:.3,cut:hz(120),env:.42,dec:.055,res:.25,high:-6,auto:{cut:[[B(16),hz(110)],[B(32),hz(190)],[B(48),hz(130)],[B(64),hz(230)],[B(72),hz(70)]]}}},
      {ins:"gitarre",mat:"steelstr",pan:-.12,gain:.34,pick:1,notes:up(AC),fx:{chop:"xx9.x_x7x.xx_x.x",glen:.8,drive:.34,cut:.4,res:.82,env:.4,dec:.11,grit:.18,high:5,hp:hz(170),echo:.26,echoT:.75,fb:.42,pump:.35,auto:{cut:[[B(8),hz(110)],[B(16),hz(420)],[B(24),hz(700)],[B(32),hz(1500)],[B(44),hz(200)],[B(48),hz(620)],[B(64),hz(1900)],[B(72),hz(130)]]}}},
      {ins:"violinen",pan:.1,gain:2.5,pick:1,detune:13,notes:up(VL),fx:{high:9,chops:[[0,gate],[B(40),gate2],[B(48),gate]],glen:.82,drive:.3,cut:.6,res:.25,env:.16,dec:.12,hp:hz(230),echo:.3,echoT:.75,fb:.45,width:1.6,pump:.55,auto:{cut:[[B(32),hz(380)],[B(47),hz(7000)],[B(48),hz(3200),0],[B(64),hz(9000)]]}}},
      {ins:"bratschen",pan:-.2,gain:2.1,pick:1,detune:13,notes:up(BR),fx:{high:8,chops:[[0,gate2],[B(40),gate],[B(48),gate2]],glen:.82,drive:.3,cut:.6,res:.25,env:.16,dec:.12,hp:hz(180),echo:.25,echoT:.5,fb:.4,width:1.6,pump:.55,auto:{cut:[[B(32),hz(300)],[B(47),hz(5000)],[B(48),hz(2400),0],[B(64),hz(7000)]]}}},
      {ins:"didge",pan:0,gain:2.6,notes:up(DI),fx:{hp:hz(45),echo:.18,echoT:.75,fb:.5,flange:.3,width:1.3}},
      {ins:"glocken",pan:-.1,gain:.42,notes:up(GL),fx:{hp:hz(90),echo:.12,echoT:1.5,fb:.4}},
      {ins:"gongs",pan:.35,gain:0.07,notes:up(GO),fx:{echo:.3,echoT:.75,fb:.5,width:1.4}},
      {ins:"tamtam",pan:.1,gain:1.0,notes:up(TT),fx:{hp:hz(50),echo:.1,echoT:.75,fb:.4}}]};
};
// Tiefenrausch: dubstep in F minor. Piano and bell above water, below it a section of double basses and a tuba.
SCORES.tiefenrausch=()=>{
  const K=[],D=[],BS=[],SU=[],TU=[],KL=[],VL=[],GL=[],TT=[],rate=[],chB=[],chT=[],B=n=>n*4,up=T=>T.sort((a,b)=>a.b-b.b||a.m-b.m);
  // piano: broken chords and a tune that keeps falling back
  const lh={f:"F2 C3 Ab3 C4 Ab3 C3 Ab3 C3",d:"Db2 Ab2 F3 Ab3 C4 Ab3 F3 Ab2",a:"Ab2 Eb3 C4 Eb4 C4 Ab3 Eb3 C4",e:"Eb2 Bb2 G3 Bb3 Eb4 Bb3 G3 Bb2",c:"C2 G2 E3 G3 Bb3 G3 E3 G2"},prog="f f d d a e d c".split(" ");
  const tune="C5:1.5 Ab4:.5 G4:.5 Ab4:1.5 | F4:1 Ab4:1 C5:1 Eb5:1 | F5:1.5 Eb5:.5 Db5:.5 C5:1.5 | Ab4:3 r:1 | C5:1.5 Eb5:.5 Ab5:1 G5:1 | G5:.5 F5:.5 Eb5:1 Bb4:2 | Ab4:1 C5:1 Db5:1 F5:1 | E5:2 G5:2";
  const piano=(a,v,n=8)=>{prog.slice(0,n).forEach((c,i)=>lh[c].split(" ").forEach((x,k)=>KL.push({b:B(a+i)+k*.5,d:k?.5:1,m:nm(x),v:+(v*(k%4?.62:.8)).toFixed(2)})));KL.push(...voice(`@${v} `+tune,B(a)).filter(x=>x.b<B(a+n)));};
  const str="C5:4 | ~Eb5:2 ~C5:2 | ~Db5:4 | ~F5:2 ~Ab5:2 | ~Ab5:3 ~G5:1 | ~G5:2 ~Bb5:2 | ~Ab5:2 ~F5:2 | ~E5:2 ~G5:2",strings=(a,v,tr=0)=>VL.push(...voice(`@${v} `+str,B(a),{tr}));
  const bell=(b,n,v,w)=>GL.push({b:rnd3(B(b)),d:6,m:nm(n),v,w:w===undefined?.5:w}),tam=(b,m,v,o={})=>TT.push({b:rnd3(b),d:o.d||4,m,v,w:.45,...o});
  // half time: kick on one, snare on three
  const beat=(a,n,o={})=>{const kp=["x.....x...x.....","x............x..","x.....x...x...x.","x..x.........x.x"];for(let i=0;i<n;i++){hits(K,36,a+i,1,kp[i%4],.95);hits(D,38,a+i,1,"........x.......",.95,{w:.7});hits(D,42,a+i,1,o.fast?"x4x4x4x4x4x4x4x4":["x.4.x.4...4.x.4.","x.4.x.44..4.x.4."][i%2],.6);if(i%2)hits(D,46,a+i,1,"..........x.....",.5);if(o.ride)hits(D,51,a+i,1,"x...x...x...x...",.4);}};
  const crash=(b,v)=>D.push({b:rnd3(B(b)),d:.3,m:49,v}),fill=(b,n)=>{for(let k=0;k<n;k++)D.push({b:rnd3(b+k*.25),d:.2,m:k<n/2?48:45,v:.55+.35*k/n});};
  // one bar of bass: notes (with lengths), wobbles per beat (with lengths), gate in sixteenths
  const wob=(i,notes,rates,gate)=>{let b=B(i),q=b;for(const w of notes.split(" ")){const [n,d]=w.split(":"),m=nm(n);BS.push({b:rnd3(q),d:+d,m,v:.9,w:.95,...(BS.length&&Math.abs(BS[BS.length-1].b+BS[BS.length-1].d-q)<1e-3?{s:1}:{})});SU.push({b:rnd3(q),d:+d-.02,m:m<36?m+12:m,v:.8});q+=+d;}for(const w of rates.split(" ")){const [r,d]=w.split(":");rate.push([rnd3(b),+r,0]);b+=+d;}chB.push([B(i),gate]);};
  const growl=(i,s,gate,tr=0)=>{TU.push(...voice("@.95 "+s,B(i),{tr}));chT.push([B(i),gate]);};
  const X="x_______________",G1="x_______x___x_x_",G2="x_____x_........",G3="x___x_x_x___x_x_",G4="x_x_x_x_........";
  const drop=(a,k)=>{const f=k>1;
    wob(a,"F1:4","2:2 4:1 3:1",G1);wob(a+1,"F1:2 Ab1:1 Bb1:1",f?"6:1 3:1 4:2":"3:2 4:2",G2);growl(a+1,"r:2 F2:.5 F2:.5 Ab2:.5 C3:.5",".........x_x_x_x".replace(/^\.{9}/,"........x"));
    wob(a+2,"F1:4","1:1 2:1 4:1 6:1",G1);wob(a+3,"Db2:1 C2:1 Bb1:1 Ab1:1",f?"3:1 3:1 6:1 8:1":"4:1 4:1 3:1 3:1",G3);
    wob(a+4,"F1:4",f?"4:1 8:1 3:1 2:1":"2:1 3:1 4:1 6:1",G1);wob(a+5,"F1:4","4:2 4:2",G4);growl(a+5,"r:2 C3:.75 Ab2:.25 F2:.5 C3:.5","........x__xx_x_");
    wob(a+6,"Db2:2 Ab1:2","2:1 6:1 3:2",G1);wob(a+7,"C2:2 E1:2","4:1 3:1 6:1 8:1",G3);};
  // 0 above water
  piano(0,.5);bell(0,"F3",.6,.35);bell(4,"Ab3",.4,.35);tam(0,24,.35,{d:8,w:.35});
  // 8 sinking
  piano(8,.62);strings(8,.42);bell(8,"F3",.6);bell(12,"Ab3",.5);hits(D,42,8,8,"x...4...x...4.4.",.35);hits(K,36,8,6,"x...............",.6);hits(D,38,10,6,"........x.......",.45,{w:.5});for(const [i,m]of[[8,41],[10,37],[12,44],[13,39],[14,37],[15,36]])SU.push({b:B(i),d:(i===8||i===10?8:4)-.05,m,v:.55});
  // 16 pressure
  hits(D,38,16,2,"x...x...",.5,{w:.6});hits(D,38,18,1,"x.x.x.x.",.6,{w:.6});hits(D,38,19,.5,"xxxxxxxx",.7,{w:.6});hits(K,36,16,2,"x...x...",.7);strings(16,.62);VL.splice(VL.findIndex(n=>n.b>=B(19)+3),99);tam(B(16),24,.08,{d:14.5,v2:.85,z:1,w:.6});bell(16,"F3",.6);KL.push(...voice("@.6 F4:1 C5:1 Ab4:1 F4:1 | G4:1 C5:1 Ab4:1 G4:1 | Ab4:.5 C5:.5 Ab4:.5 F5:.5 Ab4:.5 C5:.5 Ab4:.5 F5:.5 | G4:.5 E5:.5 G4:.5 C5:.5 r:2",B(16)));
  bell(19.75,"C4",.8);tam(B(19)+3.25,31,.95,{d:1});
  // 20 the drop
  crash(20,.95);tam(B(20),24,.75,{d:6});bell(20,"F3",.8);beat(20,16);drop(20,1);drop(28,1);crash(28,.8);bell(28,"F3",.6);fill(B(27)+3,4);fill(B(35)+2,4);tam(B(23)+3.5,33,.9,{d:1});tam(B(31)+3.5,31,.9,{d:1});tam(B(35),26,.1,{d:4,v2:.7,z:1,w:.6});
  // 36 air
  crash(36,.6);piano(36,.6);strings(36,.6);bell(36,"F3",.75);bell(38,"Db4",.5);bell(40,"Ab3",.55);bell(42,"Db4",.5);bell(43,"C4",.6);tam(B(36),24,.5,{d:8});for(const [i,m]of[[36,41],[38,37],[40,44],[41,39],[42,37],[43,36]])SU.push({b:B(i),d:(i===36||i===38?8:4)-.05,m,v:.6});
  // 44 pressure again, shorter
  hits(D,38,44,2,"x...x...",.55,{w:.6});hits(D,38,46,1,"x.x.x.x.",.65,{w:.6});hits(D,38,47,.5,"xxxxxxxx",.75,{w:.6});hits(K,36,44,2,"x...x...",.75);strings(44,.72);VL.splice(VL.findIndex(n=>n.b>=B(47)+3),99);tam(B(44),24,.08,{d:14.5,v2:.9,z:1,w:.6});bell(47.75,"C4",.85);tam(B(47)+3.25,31,1,{d:1});
  // 48 deeper
  crash(48,1);tam(B(48),24,.85,{d:6});bell(48,"F3",.85);beat(48,8);beat(56,8,{fast:1,ride:1});drop(48,2);drop(56,2);strings(56,.85);crash(56,.9);bell(56,"F3",.7);bell(60,"Ab3",.6);fill(B(55)+2,8);fill(B(63)+3,4);tam(B(51)+3.5,33,.95,{d:1});tam(B(55),26,.1,{d:4,v2:.7,z:1,w:.6});tam(B(59)+3.5,31,.95,{d:1});
  // 64 back up
  crash(64,.6);bell(64,"F3",.8);tam(B(64),24,.6,{d:10,w:.35});piano(64,.5,4);KL.push({b:B(68),d:8,m:nm("F2"),v:.4},{b:B(68)+.03,d:8,m:nm("C4"),v:.35},{b:B(68)+.06,d:8,m:nm("Ab4"),v:.4},{b:B(68)+.1,d:8,m:nm("C5"),v:.42});bell(68,"F3",.5,.3);
  const T=t=>up(t);
  return {name:"Tiefenrausch (dubstep)",bpm:140,bar:4,env:{room:"saal",wet:85},mus:{style:"score"},
    dj:{kick:0,loud:6,res:.4,low:1.5,high:1,
      auto:{filt:[[0,-.18],[B(8),-.08],[B(16),0],[B(19)+2,.5],[B(20),0,0],[B(44),0],[B(47)+2,.52],[B(48),0,0]],vol:[[B(19)+3,0],[B(19)+3.02,-2,0],[B(20),0,0],[B(47)+3,0],[B(47)+3.02,-2,0],[B(48),0,0]]},
      pads:[[B(19)+2,1,"roll",.125],[B(27)+3.5,.5,"roll",.125],[B(35)+2,2,"brake",1.6],[B(47)+2,.5,"roll",.25],[B(47)+2.5,.5,"roll",.125],[B(51)+3,1,"scratch",[[0,1],[.25,-1.6],[.5,1.8],[.75,-1.8],[1,1.4]]],[B(59)+3.5,.5,"roll",.125],[B(63)+2,2,"brake",1.8]]},
    tracks:[
      {ins:"clubkit",label:"Kick",pan:0,gain:.7,room:.1,notes:T(K),fx:{low:4,mid:1,high:14,drive:.22}},
      {ins:"clubkit",label:"Drums",pan:0,gain:.4,room:.35,notes:T(D),fx:{hp:hz(110),low:3,high:7,drive:.24}},
      {ins:"baesse",label:"Wobble basses",pan:0,gain:.84,room:.05,pick:1,detune:11,notes:T(BS),fx:{chops:chB,glen:.92,low:-4,mid:7,drive:.62,cut:hz(75),wob:.86,shape:.25,res:.62,grit:.5,talk:.35,vow:.2,wvow:.45,hp:hz(85),high:16,flange:.22,pump:.7,plen:.6,width:1.4,auto:{rate,talk:[[B(20),.15],[B(28),.5,0],[B(48),.6,0],[B(56),.45,0]],cut:[[B(20),hz(70)],[B(36),hz(95)],[B(48),hz(90),0],[B(64),hz(140)]]}}},
      {ins:"pedal",label:"Sub (organ pedal)",pan:0,gain:1.9,room:.05,stops:["sub16"],notes:T(SU),fx:{cut:hz(140),chops:[[0,"x_______________"],...chB.map(c=>[...c]),[B(36),"x_______________"]].sort((a,b)=>a[0]-b[0]),glen:.98,pump:.75,plen:.6,drive:.1}},
      {ins:"btuba",label:"Growling tuba",pan:0,gain:1.15,room:.12,notes:T(TU),fx:{chops:chT,glen:.85,drive:.6,cut:hz(300),wob:.5,rate:3,shape:.6,res:.45,talk:.85,vow:.15,wvow:.75,grit:.45,crush:.2,hp:hz(120),high:4,pump:.4,echo:.08,echoT:.75,fb:.3,width:1.2}},
      {ins:"klavier",pan:-.08,gain:.42,mus:{style:"dreamer",free:0},notes:T(KL),fx:{echo:.14,echoT:.75,fb:.35,hp:hz(60)}},
      {ins:"violinen",pan:.12,gain:.72,mus:{style:"singer",free:0},notes:T(VL),fx:{hp:hz(180),echo:.15,echoT:.75,fb:.35,width:1.4,pump:.3}},
      {ins:"glocken",pan:-.15,gain:.4,notes:T(GL),fx:{hp:hz(90)}},
      {ins:"tamtam",pan:.12,gain:1,notes:T(TT),fx:{hp:hz(45),echo:.08,echoT:.75,fb:.3}}]};
};
function readMidi(buf){
  const d=new DataView(buf);let p=0;const str=n=>{let s="";while(n--)s+=String.fromCharCode(d.getUint8(p++));return s;},u32=()=>{p+=4;return d.getUint32(p-4);},u16=()=>{p+=2;return d.getUint16(p-2);};
  if(str(4)!=="MThd")throw new Error("This is not a MIDI file.");const hl=u32(),hp=p;u16();const nt=u16(),div=u16();p=hp+hl;
  if(div&0x8000)throw new Error("This MIDI file uses SMPTE timing, which is not supported.");
  const tempos=[],groups=[];let bar=4;
  for(let k=0;k<nt&&p<d.byteLength;k++){const id=str(4),len=u32(),end=p+len;if(id!=="MTrk"){p=end;continue;}
    let t=0,st=0,name="",lyr="";const on={},prog={},ch={};const vl=()=>{let v=0,b;do{b=d.getUint8(p++);v=v<<7|b&127;}while(b&128);return v;};
    while(p<end){t+=vl();let b=d.getUint8(p);if(b&128){p++;if(b<240)st=b;}else b=st;
      if(b===255){const ty=d.getUint8(p++),l=vl(),q=p;if(ty===81)tempos.push({b:t/div,bpm:6e7/(d.getUint8(q)<<16|d.getUint8(q+1)<<8|d.getUint8(q+2))});
        else if(ty===3){name="";for(let i=0;i<l;i++)name+=String.fromCharCode(d.getUint8(q+i));}else if(ty===5){for(let i=0;i<l;i++)lyr+=String.fromCharCode(d.getUint8(q+i));}else if(ty===88&&t===0)bar=d.getUint8(q)*4/Math.pow(2,d.getUint8(q+1));p=q+l;}
      else if(b===240||b===247){const l=vl();p+=l;}
      else{const c=b&15,op=b>>4,x=d.getUint8(p++),y=op===12||op===13?0:d.getUint8(p++);
        if(op===12)prog[c]=x;
        else if(op===9||op===8){const key=c*128+x;if(on[key]){const n=on[key];n.d=Math.max(.05,t/div-n.b);delete on[key];}
          if(op===9&&y>0){const n={b:t/div,d:.25,m:x,v:Math.max(.05,Math.min(1,(y-25)/95))};on[key]=n;(ch[c]=ch[c]||[]).push(n);}}}
    }
    p=end;try{lyr=decodeURIComponent(escape(lyr));}catch(e){}for(const c in ch)groups.push({name,lyr,prog:prog[c]||0,drum:+c===9,known:c in prog,notes:ch[c]});}
  // drums, guitars, harps and mallets keep their chords; bowed strings and winds are split into single lines, highest first
  const poly=g=>{const p=g.prog,n=(g.name||"").toLowerCase();if(g.drum)return "schlagwerk";if(/pauk|timp/.test(n)||p===47)return "pauken";if(/glock/.test(n)||p===9||p===10||p===8)return "glockenspiel";if(/xylo/.test(n)||p===13)return "xylophon";if(/marim|vibra/.test(n)||p===11||p===12)return "marimba";if(/kuhgl|cowbell/.test(n)||p===14||p===112||p===113)return "kuhglocken";if(/hackbr|dulcimer|zither/.test(n)||p===15)return "hackbrett";if(/harfe|harp(?!s)/.test(n)||p===46)return "harfe";if(/gitar|guitar/.test(n)||(p>=24&&p<=31))return "gitarre";if(/piano|klavier/.test(n)||(g.known&&p<8))return "klavier";if(/pedal/.test(n)&&/org/.test(n))return "pedal";if(/organ|orgel/.test(n)||p>=16&&p<=20)return "orgel";return "";};
  const lines=[],whole=[];for(const g of groups){const L=[],pl=poly(g);g.notes.sort((a,b)=>a.b-b.b||b.m-a.m);if(pl){const w=whole.filter(q=>q.ins===pl)[pl==="schlagwerk"?0:1];if(w)w.notes=w.notes.concat(g.notes).sort((a,b)=>a.b-b.b);else whole.push({ins:pl,notes:g.notes});continue;}
    if(g.prog===45||(g.prog>=32&&g.prog<=39)||/pizz/i.test(g.name||""))for(const n of g.notes)n.z=1;g.notes.sort((a,b)=>a.b-b.b||b.m-a.m);
    for(const n of g.notes){let l=L.find(q=>{const e=q[q.length-1];return e.b+e.d<=n.b+.06&&Math.abs(e.m-n.m)<=14;})||L.find(q=>{const e=q[q.length-1];return e.b+e.d<=n.b+.06;});if(l)l.push(n);else L.push([n]);}
    for(const l of L)lines.push({name:g.name,lyr:g.lyr,prog:g.prog,notes:l});}
  for(const w of whole)lines.push(w);if(!lines.length)throw new Error("No notes found in this MIDI file.");
  const total=lines.length;lines.sort((a,b)=>b.notes.length-a.notes.length);const keep=lines.slice(0,12);
  const med=l=>{const s=l.notes.map(n=>n.m).sort((a,b)=>a-b);return s[s.length>>1];};keep.sort((a,b)=>med(b)-med(a));
  const pick=l=>{if(l.ins)return l.ins;const m=med(l),g=l.prog,nm=(l.name||"").toLowerCase();if(/sopran|mezzo|\balto?\b|tenor(?!h|s| s)|choir|chor\b|voice|vocal|stimme|gesang/.test(nm)&&!(g>=56&&g<=79)||g>=52&&g<=54)return /sopran/.test(nm)?"sopran":/tenor/.test(nm)?"tenor":/\balto?\b|mezzo/.test(nm)?"alt":m>=67?"sopran":m>=60?"alt":m>=52?"tenor":"chorbass";if(/fl(ü|ue|u)gel/.test(nm))return "fluegel";if(/tenorh/.test(nm))return "tenorhorn";if(/bariton|euph/.test(nm))return "bariton";if(/f.?tuba/.test(nm))return "ftuba";if(/picc|fl(ö|oe|u)t/.test(nm)||g===72||g===73)return "floete";if(/recorder|block/.test(nm)||g===74)return "blockfloete";if(/klari|clari/.test(nm)||g===71)return "klarinette";if(/obo|engl/.test(nm)||g===68||g===69)return "oboe";if(/fagott|bassoon/.test(nm)||g===70)return "fagott";if(/did[gj]/.test(nm))return "didge";if(/tuba/.test(nm)||g===58)return "btuba";
    if(/violon?cell|cello/.test(nm)||g===42)return "cello";if(/viola|bratsche/.test(nm)||g===41)return "bratsche";if(/violin|geige/.test(nm)||g===40)return "violine";if(/bass/.test(nm)||g===43||(g>=32&&g<=39))return "kontrabass";if((g>=44&&g<=55)||(g>=88&&g<=95)||/string|streich/.test(nm))return m>=67?"violine":m>=57?"bratsche":m>=43?"cello":"kontrabass";
    if(m>=62)return g===56?"trompete":"fluegel";if(m>=55)return "tenorhorn";if(m>=45)return "bariton";return "btuba";};
  tempos.sort((a,b)=>a.b-b.b);const N=keep.length;
  return {name:"Imported MIDI",bpm:Math.round((tempos[0]||{bpm:100}).bpm),bar,tempos:tempos.length>1?tempos:undefined,dropped:total-N,
    tracks:keep.map((l,i)=>({ins:pick(l),...(/[a-z]/i.test(l.lyr||"")&&/^(sopran|alt|tenor|chorbass)$/.test(pick(l))?{text:l.lyr.replace(/[\r\n\/\\]+/g," ").trim().slice(0,2000)}:{}),pan:N>1?+(-.5+i/(N-1)).toFixed(2):0,gain:l.ins==="schlagwerk"?.35:.8,notes:l.notes}))};
}
// who plays the older pieces, unless somebody else is chosen
const MUS={stille:{style:"singer"},augustin:{style:"dancer"},marsch:{style:"dancer",clean:.96},schneefrei:{style:"dancer",free:.05,warm:.4,connect:.4},jingle:{style:"virtuoso",free:.35},hoelzer:{style:"noble",free:.2,contrast:.4},almrausch:{style:"dancer",warm:.5,connect:.4},montagem:{style:"dancer",free:0,contrast:.3},lichter:{style:"singer"}};
for(const k in MUS){const f=SCORES[k];SCORES[k]=()=>({mus:{...MUS[k]},...f()});}
// the list on the page
const SHELF=[["Club",["glockengoa","tiefenrausch"]],["Symphonic",["heilige","ros","wtk","stille","lichter"]],["Folk, dance and jazz",["manfred","schneefrei","jingle","almrausch","augustin","marsch","montagem"]],["Cursed",["hoelzer"]]];
