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
// ---------- MIDI file reader ----------
function readMidi(buf){
  const d=new DataView(buf);let p=0;const str=n=>{let s="";while(n--)s+=String.fromCharCode(d.getUint8(p++));return s;},u32=()=>{p+=4;return d.getUint32(p-4);},u16=()=>{p+=2;return d.getUint16(p-2);};
  if(str(4)!=="MThd")throw new Error("This is not a MIDI file.");const hl=u32(),hp=p;u16();const nt=u16(),div=u16();p=hp+hl;
  if(div&0x8000)throw new Error("This MIDI file uses SMPTE timing, which is not supported.");
  const tempos=[],groups=[];let bar=4;
  for(let k=0;k<nt&&p<d.byteLength;k++){const id=str(4),len=u32(),end=p+len;if(id!=="MTrk"){p=end;continue;}
    let t=0,st=0,name="";const on={},prog={},ch={};const vl=()=>{let v=0,b;do{b=d.getUint8(p++);v=v<<7|b&127;}while(b&128);return v;};
    while(p<end){t+=vl();let b=d.getUint8(p);if(b&128){p++;if(b<240)st=b;}else b=st;
      if(b===255){const ty=d.getUint8(p++),l=vl(),q=p;if(ty===81)tempos.push({b:t/div,bpm:6e7/(d.getUint8(q)<<16|d.getUint8(q+1)<<8|d.getUint8(q+2))});
        else if(ty===3){name="";for(let i=0;i<l;i++)name+=String.fromCharCode(d.getUint8(q+i));}else if(ty===88&&t===0)bar=d.getUint8(q)*4/Math.pow(2,d.getUint8(q+1));p=q+l;}
      else if(b===240||b===247){const l=vl();p+=l;}
      else{const c=b&15,op=b>>4,x=d.getUint8(p++),y=op===12||op===13?0:d.getUint8(p++);
        if(op===12)prog[c]=x;
        else if((op===9||op===8)&&c!==9){const key=c*128+x;if(on[key]){const n=on[key];n.d=Math.max(.05,t/div-n.b);delete on[key];}
          if(op===9&&y>0){const n={b:t/div,d:.25,m:x,v:Math.max(.05,Math.min(1,(y-25)/95))};on[key]=n;(ch[c]=ch[c]||[]).push(n);}}}
    }
    p=end;for(const c in ch)groups.push({name,prog:prog[c],notes:ch[c]});}
  // split chords into single lines, highest first
  const lines=[];for(const g of groups){const L=[];g.notes.sort((a,b)=>a.b-b.b||b.m-a.m);
    for(const n of g.notes){let l=L.find(q=>{const e=q[q.length-1];return e.b+e.d<=n.b+.06&&Math.abs(e.m-n.m)<=14;})||L.find(q=>{const e=q[q.length-1];return e.b+e.d<=n.b+.06;});if(l)l.push(n);else L.push([n]);}
    for(const l of L)lines.push({name:g.name,prog:g.prog,notes:l});}
  if(!lines.length)throw new Error("No notes found in this MIDI file (percussion is skipped).");
  const total=lines.length;lines.sort((a,b)=>b.notes.length-a.notes.length);const keep=lines.slice(0,8);
  const med=l=>{const s=l.notes.map(n=>n.m).sort((a,b)=>a-b);return s[s.length>>1];};keep.sort((a,b)=>med(b)-med(a));
  const pick=l=>{const m=med(l),g=l.prog,nm=(l.name||"").toLowerCase();if(/fl(ü|u|ue)gel/.test(nm))return "fluegel";if(/tenorh/.test(nm))return "tenorhorn";if(/bariton|euph/.test(nm))return "bariton";if(/f.?tuba/.test(nm))return "ftuba";if(/tuba|bass/.test(nm)||g===58)return "btuba";
    if(m>=62)return g===56?"trompete":"fluegel";if(m>=55)return "tenorhorn";if(m>=45)return "bariton";return "btuba";};
  tempos.sort((a,b)=>a.b-b.b);const N=keep.length;
  return {name:"Imported MIDI",bpm:Math.round((tempos[0]||{bpm:100}).bpm),bar,tempos:tempos.length>1?tempos:undefined,dropped:total-N,
    tracks:keep.map((l,i)=>({ins:pick(l),pan:N>1?+(-.5+i/(N-1)).toFixed(2):0,gain:.8,notes:l.notes}))};
}
