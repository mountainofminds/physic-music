// ---------- singers ----------
// tongue, jaw and lips for each vowel, found by vowels.js: [tongue place, tongue height, jaw, lip opening, lip length, larynx]
const VOWEL=/*VOWELS*/{};
const VF1={a:725,A:720,e:380,E:520,i:285,I:370,o:400,O:520,u:310,U:390,y:290,Y:370,2:390,9:510,"@":450,6:640};
// from person to body: age (years), height (cm), sex, build of the larynx (-1 light and high, 1 heavy and low), training, breathiness, roughness, teeth gap
const PERSON={sex:"f",age:30,height:167,voice:0,training:.6,breath:.25,rough:.1,teeth:.4,vibrato:.5,moist:.75,diction:.6,life:.6};
function bodyOf(p){const m=p.sex==="m",grown=clamp01((p.age-12)/6),ch=2+.5*Math.min(12,p.age),old=clamp01((p.age-55)/35);
  const len=5.3+.058*p.height+(m?1.9*grown:0),lf=(ch+(m?16-8:10-8)*grown)*(1+.13*p.voice)*Math.pow(p.height/(m?178:grown>.5?167:130),.25);
  return {len,ratio:.44+.02*grown+(m?.045*grown:0),wid:Math.pow(len/17.5,1.1),epi:(.75-.4*p.training)*Math.pow(len/17.5,.8),epl:(1.9+.8*p.training)*len/17.5,phw:.05+.32*p.training,lf:lf/1000,thick:1+.18*p.voice,leak:.012+.05*p.breath+.03*old,rough:(.011+.035*p.rough+.02*old)*(1.6-.8*p.moist),zip:(.0018+.011*(1-p.training)+.03*p.breath)*(.55+.6*p.moist),old,f0:127*14/lf*.98};}
const clamp01=x=>Math.max(0,Math.min(1,x));
// ---- words. German and Latin spelling rules plus a list of words that do not follow them; /S t I l/ gives the sounds directly.
// A comma allows a breath, a full stop or a new line asks for one, | forces one
const LEX={};("nacht:n a x t|hoch:h o x|nach:n a x|buch:b u x|tuch:t u x|such:z u x|suche:z u . x @|der:d e 6|er:e 6|wer:v e 6|den:d e n|dem:d e m|wem:v e m|wen:v e n|her:h e 6|mehr:m e 6|sehr:z e 6|wir:v i 6|mir:m i 6|dir:d i 6|ihr:i 6|ihn:i n|ihm:i m|nur:n u 6|vor:f o 6|empor:E m . p o 6|chor:k o 6|tor:t o 6|tür:t y 6|für:f y 6|zur:ts u 6|"+
 "erst:e 6 s t|erste:e 6 s . t @|erde:e 6 . d @|erden:e 6 . d @ n|werden:v e 6 . d @ n|werde:v e 6 . d @|pferd:pf e 6 t|wert:v e 6 t|zart:ts a 6 t|art:a 6 t|geburt:g @ . b u 6 t|schläft:S l E f t|schlaft:S l a f t|schlägt:S l E k t|schlaf:S l a f|lebt:l e p t|liebt:l i p t|gibt:g i p t|sagt:z a k t|sagte:z a k . t @|hört:h 2 6 t|führt:f y 6 t|tönt:t 2 n t|lobt:l o p t|lobet:l o . b @ t|lob:l o p|gelobt:g @ . l o p t|wohnt:v o n t|mond:m o n t|trost:t r o s t|ostern:o s . t 6 n|höchst:h 2 C s t|nächst:n E C s t|obst:o p s t|tag:t a k|weg:v e k|hinweg:h I n . v E k|gott:g O t|herz:h E r ts|jesus:j e . z U s|jesu:j e . z u|christus:k r I s . t U s|maria:m a . r i . a|josef:j o . z E f|bethlehem:b e t . l e . h E m|halleluja:h a . l e . l u . j a|alleluja:a . l e . l u . j a|amen:a . m @ n|"+
 "weihnacht:v a I . n a x t|weihnachten:v a I . n a x . t @ n|himmel:h I . m @ l|engel:E . N @ l|jungfrau:j U N . f r a U|bleibt:b l a I p t|lebendig:l e . b E n . d I C|vom:f O m|von:f O n|ob:O p|bis:b I s|dass:d a s|deß:d E s|davon:d a . f O n|warum:v a . r U m|darum:d a . r U m|herein:h E . r a I n|herab:h E . r a p|voran:f o . r a n|hinab:h I . n a p|vater:f a . t 6|viel:f i l|vier:f i 6|voll:f O l|vogel:f o . g @ l|vöglein:f 2 . g l a I n|blümlein:b l y m . l a I n|blume:b l u . m @|blumen:b l u . m @ n|volk:f O l k|ewig:e . v I C|ewigkeit:e . v I C . k a I t|heilig:h a I . l I C|könig:k 2 . n I C|selig:z e . l I C|seligkeit:z e . l I C . k a I t|fröhlich:f r 2 . l I C|geist:g a I s t|heut:h O Y t|heute:h O Y . t @|zwei:ts v a I|jetzt:j E ts t|wald:v a l t|"+
 "o:o|oh:o|ach:a x|ja:j a|da:d a|so:z o|wo:v o|du:d u|zu:ts u|nun:n u n|gut:g u t|blut:b l u t|mut:m u t|not:n o t|tot:t o t|rot:r o t|brot:b r o t|tod:t o t|ruh:r u|ros:r o s|schön:S 2 n|grün:g r y n|jubel:j u . b @ l|jubilieren:j u . b i . l i . r @ n|melodie:m e . l o . d i|musik:m u . z i k").split("|").forEach(e=>{const i=e.indexOf(":");LEX[e.slice(0,i)]=e.slice(i+1).replace(/ts/g,"t s").replace(/pf/g,"p f").split(" . ").map(s=>s.split(" "));});
const SHORTW=/^(ist|in|im|bin|bis|mit|es|das|was|hat|am|an|ab|von|vom|zum|und|um|ob|des|man|weg|et|ex|ut|hin|wes|gen)$/,WEAK=/^(in|im|und|es|ist|an|am|ein|et|ex|ut|er|ihr|uns|auf|aus)$/;
const VSET=new Set(["a","A","e","E","i","I","o","O","u","U","y","Y","2","9","@","6"]);
function sounds(syl,o){ // o: first, last syllable of the word, next syllable, language
  const V="aeiouyäöü";let s=syl.toLowerCase().replace(/[^a-zäöüßæœ]/g,"");if(!s)return null;const la=o.lang==="la";
  if(la)s=s.replace(/ae|æ|oe|œ/g,"ä").replace(/qu/g,"kw").replace(/ph/g,"f").replace(/th/g,"t").replace(/y/g,"i");
  let i=0;while(i<s.length&&!V.includes(s[i])||s[i]==="q"||(s[i]==="u"&&s[i-1]==="q"))i++;if(i>=s.length)return {on:cons(s,true,o),v:["@"],off:[]};
  let j=i;while(j<s.length&&V.includes(s[j]))j++;let nu=s.slice(i,j),on=s.slice(0,i),co=s.slice(j);if(on==="i"||on==="")if(la&&/^i[aeou]/.test(nu)){on="j";nu=nu.slice(1);}
  const nx=(o.next||"").toLowerCase(),h=/^h/.test(co)&&!la;if(h)co=co.slice(1);
  let v;const dip={...(la?{}:{ei:["a","I"],ai:["a","I"],ey:["a","I"],ay:["a","I"]}),au:["a","U"],eu:la?["E","u"]:["O","Y"],"äu":["O","Y"]};
  if(dip[nu])v=dip[nu];else if(la){v=nu.split("").map(c=>({a:"a",e:"E","ä":"E",i:"i",o:"O",u:"u"}[c]||"a"));if(v.length>2)v=v.slice(0,2);}
  else{const L={a:"a",e:"e",i:"i",o:"o",u:"u","ä":"E","ö":"2","ü":"y",y:"y"},K={a:"a",e:"E",i:"I",o:"O",u:"U","ä":"E","ö":"9","ü":"Y",y:"Y"},c=nu[0],n=co.replace(/ch|ck|sch|ng/g,"x").length,verb=n===2&&/^[bdgfhlnr]t$/.test(co)&&/[äöü]/.test(nu);
    const dbl=co&&nx&&(nx[0]===co[co.length-1]||co==="c"&&nx[0]==="k")||!co&&/^(ck|pp|tt|ss|mm|nn|ll|ff|tz)/.test(nx),short=!h&&!verb&&nu.length===1&&(n>1||dbl||SHORTW.test(s)||n>0&&!!nx||(n===1&&/^(ch|ck|sch|ng|x|ss)$/.test(co)));
    if(nu==="e"&&!o.first&&(co===""||/^(n|l|r|s|t|m|nd|st|lt|rn|ns|nt)$/.test(co))&&(o.last||co===""||co==="n"||co==="r"))v=[co[0]==="r"?"6":"@"];else if(nu==="e"&&o.first&&!o.last&&/^(ge|be)$/.test(s))v=["@"];
    else if(nu==="ie")v=["i"];else v=[(short?K:L)[c]||"a"];if(co[0]==="r"&&v[0]==="6")co=co.slice(1);
    else if(co[0]==="r"&&!short&&v.length===1&&(o.last||co.length>1)){v=[v[0],"6"];co=co.slice(1);}} // Paar, mir: the r melts into the vowel
  if(!la&&!o.first&&/^[lnrtdg]?i$/.test(s)&&/^(g|ch|sch)e/.test(nx))v=["I"]; // hei-li-ge, herr-li-che
  if(!la&&/ig$/.test(s)&&o.last)return {on:cons(on,true,o),v:["I"],off:["C"]};
  const back=/[aouAOU]/.test(v[v.length-1])&&!(v[0]==="O"&&v[1]==="Y");return {on:la&&s==="ti"&&/^[aeou]/.test(nx)?["t","s"]:cons(on,true,{...o,nu}),v,off:cons(co,false,{...o,back})};}
function cons(s,on,o){o=o||{};const r=[],la=o.lang==="la";let i=0;const at=p=>s.startsWith(p,i);
  while(i<s.length){let k=1,p;
    if(on&&!la&&o.first&&i===0&&/^s[tp]/.test(s))p=["S"];else if(at("tsch")){p=["t","S"];k=4;}else if(at("sch")){p=["S"];k=3;}else if(at("chs")){p=["k","s"];k=3;}else if(at("chr")&&on){p=["k"];k=2;}else if(at("ch")){p=[la?"k":on?"C":o.back?"x":"C"];k=2;}else if(at("ck")){p=["k"];k=2;}else if(at("ph")){p=["f"];k=2;}else if(at("pf")){p=["p","f"];k=2;}else if(at("qu")){p=["k","v"];k=2;}
    else if(at("ng")){p=["N"];k=2;}else if(at("nk")){p=["N","k"];k=2;}else if(at("tz")){p=["t","s"];k=2;}else if(at("th")){p=["t"];k=2;}else if(at("dt")){p=["t"];k=2;}else if(la&&at("gn")){p=["n","j"];k=2;}
    else{const c=s[i];if(s[i+1]===c)k=2;p=c==="z"?(la?["z"]:["t","s"]):c==="x"?["k","s"]:c==="s"&&k===2?["s"]:c==="s"?[on&&i===s.length-1&&!la?"z":"s"]:c==="ß"?["s"]:c==="w"?["v"]:c==="v"?[la||!on?"v":"f"]:c==="c"?(la&&/^[eiä]/.test(o.nu||"")?["t","S"]:["k"]):la&&on&&c==="g"&&/^[eiä]/.test(o.nu||"")?["d","S"]:c==="b"&&!on?["p"]:c==="d"&&!on?["t"]:c==="g"&&!on?["k"]:c==="r"&&!on?["R"]:"bdfghjklmnprt".includes(c)?[c]:[];}
    r.push(...p);i+=k;}
  return r;}
const PAIR={d:"t",b:"p",g:"k",z:"s",v:"f",R:"r"},same=(a,b)=>a===b||PAIR[b]===a||PAIR[a]===b;
// out: syllables {on, v, off, t: spelling, w0/w1: first/last of its word, br: 1 comma, 2 full stop or line, 3 forced, weak}
function readWords(text,lang){const out=[];const T=String(text||"").replace(/\/([^/\n]*)\//g,(_,q)=>" /"+q.trim().replace(/\s+/g,".")+"/ ").replace(/\n+/g," ¶ ").replace(/\|/g," | ").split(/\s+/);
  for(const w of T){if(!w)continue;const lastS=out[out.length-1],mark=b=>{if(lastS)lastS.br=Math.max(lastS.br||0,b);};
    if(w==="¶"){mark(2);continue;}if(w==="|"){mark(3);continue;}
    const pun=/[.!?;:…]["»”']*$/.test(w)?2:/[,–—]["»”']*$/.test(w)||w==="-"?1:0;
    if(w[0]==="/"){const p=w.replace(/^\/|\/[,.!?;]*$/g,"").split("."),i=p.findIndex(c=>VSET.has(c));let j=i;while(j<p.length&&VSET.has(p[j]))j++;if(i>=0)out.push({on:p.slice(0,i),v:p.slice(i,j),off:p.slice(j),t:p.join(""),w0:1,w1:1,br:pun});continue;}
    const S=w.split("-").filter(x=>/[a-zäöüßæœ]/i.test(x));if(!S.length){if(pun)mark(pun);continue;}
    const shown=S.map((s,i)=>s+(i<S.length-1?"-":"")),full=S.join("").toLowerCase().replace(/[^a-zäöüßæœ]/g,"");let R;
    if(lang!=="la"&&LEX[full]&&LEX[full].length===S.length)R=LEX[full].map(p=>{const i=p.findIndex(c=>VSET.has(c));let j=i;while(j<p.length&&VSET.has(p[j]))j++;return {on:p.slice(0,i),v:p.slice(i,j),off:p.slice(j)};});
    else{for(let i=1;i<S.length;i++)if(lang!=="la"&&i===S.length-1&&/n$/i.test(S[i-1])&&/^ge[a-z]*$/i.test(S[i])&&S[i-1].length>2&&!/^ein$/i.test(S[i-1])){S[i-1]+="g";S[i]=S[i].slice(1);} // sun-gen is sung as sung-en
      R=S.map((s,i)=>sounds(s,{first:i===0,last:i===S.length-1,next:S[i+1],lang}));}
    // inside a word a doubled consonant is sung once, at the start of the next syllable
    for(let i=0;i+1<R.length;i++){const a=R[i],b=R[i+1];if(a&&b&&a.off.length&&b.on.length&&a.off[a.off.length-1]==="s"&&b.on[0]==="z"){a.off=a.off.slice(0,-1);b.on=["s",...b.on.slice(1)];}else if(a&&b&&a.off.length&&b.on.length&&same(a.off[a.off.length-1],b.on[0]))a.off=a.off.slice(0,-1);}
    R.forEach((r,i)=>{if(r)out.push({...r,t:shown[i],w0:i===0?1:0,w1:i===R.length-1?1:0,br:i===R.length-1?pun:0,weak:WEAK.test(full)?1:0});});}
  return out;}
// consonants: seconds, voiced, and which part of the mouth closes how far. la lips, ta tongue tip, tp its distance from the teeth, ba tongue back, bp its place, th teeth, hi hiss at the teeth, nose; vl: a little air through the nose keeps the cords going in b, d, g; st: a stop, rl: seconds of breath after it opens
const CON={m:{d:.09,vo:1,la:0,nose:1.7},n:{d:.09,vo:1,ta:0,tp:.5,nose:1.7},N:{d:.095,vo:1,ba:0,bp:.62,nose:1.7},l:{d:.088,vo:1,ta:.42,tp:.5},r:{d:.095,vo:1,ta:.10,tp:.9,trill:1},R:{d:.05,vo:1,ta:.05,tp:.9,trill:2},j:{d:.09,vo:1,ba:.35,bp:.74},v:{d:.082,vo:1,la:.22,hi:.4},z:{d:.09,vo:1,ta:.12,tp:.25,th:.35,hi:1.2},
  b:{d:.075,vo:1,vl:.4,la:0,st:1,rl:.006},d:{d:.06,vo:1,vl:.7,ta:0,tp:.5,st:1,rl:.006},g:{d:.065,vo:1,vl:.2,ba:0,bp:.62,st:1,rl:.01},p:{d:.105,la:0,st:1,rl:.035},t:{d:.10,ta:0,tp:.45,st:1,rl:.045},k:{d:.12,ba:0,bp:.62,st:1,rl:.06},f:{d:.115,la:.11,hi:.36},s:{d:.125,ta:.10,tp:.2,th:.3,hi:1.05},S:{d:.13,ta:.15,tp:1.1,th:.5,hi:1.1,round:.9},C:{d:.11,ba:.14,bp:.77,hi:.8},x:{d:.12,ba:.17,bp:.52,hi:.62},h:{d:.075,gl:1},"?":{d:.04,gs:1}};
class SingRig{ // the body of one singer
  constructor(eng,slot,person,env,q,seed){this.e=eng;this.x=eng.x;this.s=slot;this.q=q;this.seed=seed;this.p=person;this.b=bodyOf(person);this.art=new Float32Array(this.x.memory.buffer,this.x.huArtPtr(),16);this.setEnv(env);}
  setEnv(env){this.env=env;const b=this.b,p=this.p,c=331.4*Math.sqrt(1+34/273.15)*1.004;this.x.huInit(this.s,this.e.sr,this.q==="live"?1:2,c,b.len,b.ratio,b.epi,b.wid,b.lf,b.thick,this.seed);this.x.huTube(this.s,b.epl,b.phw);this.x.huZip(this.s,b.zip);this.x.huCouple(this.s,.34);this.x.huReg(this.s,1,p.moist,1);this.fresh=true;} // the air in the throat is always about 34 °C
}
// how a consonant bends the tongue body, jaw and lips of the vowels around it (posture, share), found by consonants.js
const PULL={T:[0.767,1.454,0.429,1.3,0.138,0.478,0.64],S:[0.752,1.31,0.056,1.111,0.256,0.3,0.78],l:[0.7,0.358,0.201,1.3,0.164,0.376,0.64],r:[0.6,1.191,0.209,1.469,0.791,0.277,0.82],C:[0.804,1.648,0.103,2.37,0.15,0.266,0.88]},BQ={t:"T",d:"T",n:"T",s:"T",z:"T",S:"S",l:"l",r:"r",R:"r",j:"C",C:"C",k:"K",g:"K",N:"K",x:"K"};
// where the back of the tongue meets the palate for k, g, ng, ch: the vowel decides
const BACKP=v=>/[iyI]/.test(v)?.76:/[eEY29@]/.test(v)?.665:/[aA6]/.test(v)?.62:.60;
const HX={br:10,kick:.25,lead:.056,body:.015};
const HUMAN={ta:5.5,ba:5.5,tp:.5,bp:.62,th:2.4};
class SingPlayer{
  constructor(rig,notes,opt,who){this.v=rig;this.opt=opt;this.R=seeded(who*7717+41);for(let i=0;i<5;i++)this.R();this.setNotes(notes);this.mem={};this.reset();}
  reset(){this.k=0;this.cur=[.55,0,.2,2,0,5.5,.5,5.5,.62,2.4,0,1];this.cl=[9,5.5,.5,5.5,.62,2.4];this.bkey="";this.a0v=0;this.mu=new Float64Array(6);this.lp=0;this.lm=undefined;this.over=0;this.vel=.0;this.a0=.2;this.ps=0;this.corr=0;this.vp=this.R()*6.28;this.lf=0;this.lfv=0;this.th=1;this.idle=9;this.j=0;this.jv=0;this.note=null;this.hi=0;this.kb=0;this.eff=1;}
  setNotes(notes){const I=INSTRUMENTS[this.opt.ins]||INSTRUMENTS.sopran,W=readWords(this.opt.text||"",this.opt.lang),n=this.n=[],p=this.v.p,clear=.80+.40*p.diction;let w=-1;
    notes.forEach(a=>{let m=a.m;while(m<I.lo-3)m+=12;while(m>I.hi+3)m-=12;const q=n[n.length-1],mel=!!(a.s&&q&&a.t-q.t-q.d<.05);if(!mel)w++;const y=mel?q.y:W.length?W[w%W.length]:{on:[],v:[this.opt.vowel||"a"],off:[],t:"",w0:1,w1:1};n.push(gest({t:a.t,d:a.d,e:a.t+a.d,m,v:a.v,at:.5,re:.12,gl:.035,vb:1,vo:.25,c:0,sc:0,mel,y},a));});
    const C=this.C=[],Vt=this.Vt=[],B=this.B=[],N=n.length,len=(L,z)=>L.reduce((s,c)=>s+CON[c].d,0)*clear*(z||1);
    // ---- where to breathe: in rests, at full stops, at commas after a while, and between words when the air runs out
    let air=-99;n.forEach((a,k)=>{const nx=n[k+1];a.tail=!nx||nx.t-a.e>.09;if(nx&&nx.mel)return;let g=k;while(n[g].mel)g--;const from=n[g].t,rest=nx?nx.t-a.e:9;if(k===0||air<-9)air=from;
      const since=a.e-air,mk=a.y.w1?a.y.br||0:0,want=!nx?0:rest>.28?1:mk>=3||mk===2||mk===1&&since>3.9&&a.d>.45||a.y.w1&&since>8.5&&a.d>.7?1:0;if(want){a.br=1;a.tail=true;air=nx.t;}});
    // ---- consonants before the vowel are sung ahead of the beat, so that the vowel falls on it
    n.forEach((a,k)=>{const pv=n[k-1];if(a.mel){a.t1=a.t-.045;return;}let L=a.y.on.filter(c=>CON[c]);const po=pv&&!pv.tail?pv.y.off:[];
      if(!L.length&&a.y.w0&&(!pv||pv.tail||po.length||pv.y.br))L=["?"]; // a vowel at the start of a word gets a soft start of its own
      const room=pv?Math.max(.06,Math.min(.62*(a.t-pv.t),a.t-pv.t-.40*pv.d)):9,D=len(L)*(a.y.weak&&L[0]==="?"?.7:1),q=Math.min(1,room/(D||1),Math.max(.45,a.d*1.1/(D||1)));a.on=L;a.t1=a.t-D*q;a.q=q*clear*(a.y.weak&&L[0]==="?"?.7:1);
      if(po.length&&L.length&&same(po[po.length-1],L[0]))a.hold=1;});
    n.forEach((a,k)=>{if(a.mel)return;let t=a.t1;Vt.push({t:t-.02,v:a.y.v[0],a});a.on.forEach((c,i)=>{const d=CON[c].d*a.q;C.push({t,e:t+d,c,a});t+=d;});});
    // ---- the end of each syllable: glide of the double vowel, then the closing consonants; at the end of a line they are longer and the last one is let go audibly
    n.forEach((a,k)=>{const nx=n[k+1];if(nx&&nx.mel)return;let g=a,i=k;while(g.mel)g=n[--i];const final=a.tail,L=a.y.off.filter(c=>CON[c]),D=len(L,final?1.25:1);let lim=nx?Math.min(a.e+(final&&!a.br?.05:0),nx.t1):a.e+.05;
      if(a.br){const deep=Math.min(.62,Math.max(.25,.12+.20*(nx?(nx.t-g.t):4)+(nx.t-a.e>.3?.2:0))),be=nx.t1-.066;let bs=Math.max(be-deep,g.t+.55*(be-g.t));const stop=Math.min(a.e+D*.5,bs-.03);lim=Math.max(g.t+.5*(bs-g.t),stop);bs=Math.max(bs,lim+.03);if(be-bs>.10)B.push({t:Math.max(bs,be-.62),e:be});}
      const room=Math.max(.05,lim-g.t),q=Math.min(1,.5*room/(D||1));let t=lim-D*q;a.voe=t;if(a.y.v[1]){ // the glide of a double vowel: a trained singer rests on the first half, others move on early and rest on the second. An r melts in slowly
        const len_=t-g.t,r6=a.y.v[1]==="6",b=r6?Math.min(.34,.42*len_):Math.max(.14,Math.min(len_-.12,(.80-.55*Math.pow(p.training,1.5))*len_));Vt.push({t:t-b,v:a.y.v[1],a,sl:len_>.35?1:0});}
      L.forEach((c,j)=>{const d=CON[c].d*clear*(final?1.25:1)*q,z=j===L.length-1;if(z&&!final&&nx&&nx.hold)return void(t+=d);C.push({t,e:t+d,c,a,co:1,fin:z&&final});t+=d;});
      if(!L.length&&a.y.v.length)a.voe=lim;a.off=t;});
    if(N){const f=n[0];B.unshift({t:Math.max(0,f.t1-.62),e:f.t1-.066});}
    C.sort((a,b)=>a.t-b.t);Vt.sort((a,b)=>a.t-b.t);B.sort((a,b)=>a.t-b.t);
    // held closures: "ist da", "schläft tief" keep the tongue up and let go once
    for(let i=0;i+1<C.length;i++){const a=C[i],b=C[i+1];if(b.t-a.e>.002&&b.t-a.e<.12&&!b.co&&a.a!==b.a&&b.a.hold)b.t=a.e;}
    C.forEach((c,i)=>{const p=C[i-1];if(p&&!c.co&&!p.co&&p.a===c.a&&/[sSf]/.test(p.c)&&/[ptk]/.test(c.c))c.dry=1;});
    for(const c of C){const K=CON[c.c],d=c.e-c.t;c.r=K.st?c.e-Math.min(d*.5,(c.fin?Math.max(.075,K.rl*2):c.dry?.014:K.rl)):c.e;if(c.fin&&K.st){c.e+=.03;}}
    this.kc=0;this.kv=0;}
  seek(t){this.reset();while(this.k<this.n.length&&(this.n[this.k].off||this.n[this.k].e)<t)this.k++;this.kc=0;this.kv=0;this.kb=0;this.stop=0;this.v.fresh=true;}
  halt(){this.stop=1;}strobe(){return -1;}
  get quiet(){return this.idle>.35;}
  block(t,n){
    const V=this.v,x=V.x,b=V.b,p=V.p,o=this.opt,dt=n/V.e.sr,N=this.n,R=this.R;
    while(this.k<N.length&&t>=(N[this.k+1]?Math.min(N[this.k+1].t1-(N[this.k].tail?.045:.004),(N[this.k].off||N[this.k].e)+.25):(N[this.k].off||N[this.k].e)+.25))this.k++;const a=N[this.k];
    while(this.kc<this.C.length&&t>=this.C[this.kc].e)this.kc++;while(this.kv+1<this.Vt.length&&t>=this.Vt[this.kv+1].t)this.kv++;while(this.kb<this.B.length&&t>=this.B[this.kb].e)this.kb++;
    const c=this.C[this.kc],on=c&&t>=c.t-.006?c:null,br=!this.stop&&this.B[this.kb]&&t>=this.B[this.kb].t?this.B[this.kb]:null,near=!this.stop&&(a&&t>a.t1-.10&&t<(a.off||a.e)+.1||on||br);if(!near)this.idle+=dt;else this.idle=0;
    if(this.idle>.35){this.note=null;return null;}
    const vv=this.Vt[this.kv]&&(t>=this.Vt[this.kv].t?this.Vt[this.kv]:this.Vt[Math.max(0,this.kv-1)]),inb=!!br,VN=inb?"@":vv?vv.v:"@",P=VOWEL[VN]||VOWEL["@"],K=on?CON[on.c]:null,open=on&&t>=on.r;
    // ---- which note, how loud, which pitch. The new pitch is reached while the consonant sounds
    const nx=N[this.k+1],k_=this.k===0,sing=!this.stop&&!inb&&a&&t>=a.t1-(k_||N[this.k-1].tail?.040:.006)&&t<Math.max(a.off===undefined?a.e:a.off,on?on.e:0,nx&&!a.tail?nx.t1:0),u=a?clamp01((t-a.t)/(a.d||1)):0,dy=a?loud(a,u)*(a.y.v[0]==="@"||a.y.v[0]==="6"?.86:a.y.weak?.94:1):.4;this.dyn=dy;
    if(a&&this.note!==a){const f=this.note;this.note=a;if(!this.lf||this.gap){const deep=(o.choir?.4:1)*p.life*Math.min(1,a.d/.5)*(70+95*Math.abs(gauss(R)));this.lf=Math.log2(mtof(a.m,o.a4))+a.c/1200-(a.sc||0)/1200*(1.2-p.training)*.8-.008-deep/1200;this.lfv=0;this.scoop=1e9;this.soft=1;}else this.soft=.35;if(f)this.mem[f.m]=this.corr;if(this.mem[a.m]!==undefined)this.corr+=.8*(this.mem[a.m]-this.corr);this.on=0;this.vr=(a.vr||5.55)+.3*gauss(R);this.va=Math.max(.25,1+.45*p.life*gauss(R));this.vd=a.vo*(1.25-p.vibrato)*(1+.7*p.life*(R()*2-.8));this.g1=gauss(R);this.g2=gauss(R);}
    this.gap=!sing;
    const voiced=sing&&(!K||(K.vo||K.gl&&t>on.e-.02)&&!(K.gs));if(sing)this.on+=dt;
    if(a){let goal=Math.log2(mtof(a.m,o.a4))+a.c/1200;const li=p.life*(o.choir?.65:1)*clamp01((a.d-.1)/.45),early=nx&&!a.tail&&Math.abs(nx.m-a.m)<13?.045*li:0,w=1/(t<(this.scoop||0)?.034+.012*li:(a.mel?.030:.025)+.020*li);if(this.scoop>1e8&&voiced&&t>a.t1)this.scoop=t+.22; // the slide into a phrase waits until the voice sounds
     
      // the way to the next note begins with a tiny swing the other way, then the voice sets out before the new syllable is there
      if(early&&t>nx.t1-early)goal+=(nx.m-a.m)/12+(nx.c-a.c)/1200;else if(nx&&!a.tail&&t>nx.t1-early-.055&&t<nx.t1)goal-=Math.max(-.028,Math.min(.028,(nx.m-a.m)/12*.09));
      // a held note is alive: it settles from below, arches, and leans a little one way
      {const s=Math.max(0,t-a.t),q=Math.min(1,a.d/.7);goal+=li*q*(-24*Math.exp(-s/.18)+14*(this.g1||0)*Math.sin(Math.PI*u)+26*(this.g2||0)*(u-.5))/1200;}
      if(K&&K.vo&&t<on.r)goal-=(K.nose?8:K.hi||K.st?34:14)/1200;if(this.scoop<1e8){this.lfv+=dt*(w*w*(goal-this.lf)-1.42*w*this.lfv);this.lf+=dt*this.lfv;}}
    // the unsteadiness every muscle has: a slow drift, a quicker flutter
    this.j=(this.j||0)*Math.exp(-dt/.05)+gauss(R)*Math.sqrt(2*dt/.05);this.j2=(this.j2||0)*Math.exp(-dt/.6)+gauss(R)*Math.sqrt(2*dt/.6);this.j3=(this.j3||0)*Math.exp(-dt/.25)+gauss(R)*Math.sqrt(2*dt/.25);const wob=(1.25-p.training)*(.5+(o.human===undefined?.6:o.human));
    const long_=a?clamp01((a.d-.28)/.5):0,vd=a?p.vibrato*(o.choir?.75:1)*a.vb*long_*ease((t-a.t-(this.vd||0)+.02)/(.45+.35*p.life))*ease((a.voe===undefined?a.e-t:a.voe-t)/.10+.25)*(this.va||1)*(1+(.12+.16*p.life)*this.j3)*(1-.25*p.life+.5*p.life*u):0;this.vp+=2*Math.PI*((this.vr||5.6)-1.1*b.old+(.22+.2*p.life)*this.j3+p.life*(clamp01((t-(a?a.t:t))/1.3)-.5)*.8)*dt;
    const l2=this.lf+(vd*(.62+.55*dy)*50*(Math.sin(this.vp)+.06*Math.sin(2*this.vp+.7))+wob*(2.2*this.j+4.5*this.j2)+2.2*this.j2)/1200,f0=Math.pow(2,l2);
    // ---- register: high notes are sung with a thinner edge of the cords, women change over gradually above about E4
    const wm=p.sex==="m"&&p.age>14,hd=clamp01((Math.log2(f0/b.f0)-(wm?1.05:.55)-.12*(1-p.training))/(wm?1.5:.85))*(wm?.55:1),thk=1-.52*hd;this.th+=(thk-this.th)*(1-Math.exp(-dt/.05));
    const Qn=Math.max(.45,f0/b.f0),Q=Qn*Math.pow(2,this.corr-.055-.15*dy+.033*(Math.min(4.5,Qn)-1));
    // ---- breath and cords
    const scale=Math.pow(b.lf/.014,2),pth=(470+80*Q+20*Q*Q)*(1+.4*hd)*this.eff*(1.22-.30*p.moist),at=a?ease((t-(a.t1-(k_||N[this.k-1].tail?.040:.006)))/(.025+.10*a.at*a.at)):0,last=a&&a.tail,re=last&&!on?ease(((a.off||a.e)+.03-t)/(.05+.55*a.re)):1;
    let ps=sing?pth*(.92+3.3*Math.pow(dy,1.25))*(1.16-.28*hd)*(.6+.4*at)*(.45+.55*re):0,a0=scale*((wm?.056-.040*dy:.040-.036*dy)*(1-hd)+(.046-.032*dy)*hd+.05*p.breath),ch=scale*b.leak*(1.5-dy)*(1+.5*hd),tee=.05,asp=(5+14*p.breath)*Math.pow(.014/b.lf,1.5);asp=Math.max(4,asp*Math.min(1,Math.pow(.06*scale/Math.max(this.a0,.01*scale),2)));
    if(inb){const q=ease((t-br.t)/.07)*ease((br.e-t)/.05);ps=-(150+330*Math.min(1,.45/(br.e-br.t+.05)))*q;a0=scale*(.35+.95*q);ch=scale*.02;}
    else if(!sing)a0=scale*.35;
    else if(K&&K.gs){a0=scale*-.02;ch=0;ps*=1.05;}
    else if(K&&!K.vo){const fin=on.fin;ch+=scale*.02;asp=K.gl?15:open?5:.7;ps=Math.max(ps,pth*(1.5+1.1*dy))*(K.gl?1.05:1.12);if(fin&&open)ps*=ease((on.e-t)/.06);if(on.fin&&!K.st)ps*=ease((on.e-t)/.05);}
    else if(K&&K.vo){if(K.hi){a0+=scale*.028;ps*=.95;}else if(K.nose)ps*=1.15;else if(!K.st)ps*=K.trill?.9:1;}
    // the tone begins with a little more air, then blooms; at the end of a line the air comes back
    if(sing&&a&&!inb){const s=t-a.t1,li=p.life*(o.choir?.8:1);this.soft0=(this.soft||0)*li;a0+=scale*(.026*this.soft0*Math.exp(-Math.max(0,s-.03)/.085)+(last?.030*li*(1-re):0));if(a.d>.35)ps*=1+.13*li*(Math.sin(Math.PI*Math.pow(clamp01((t-a.t)/(a.d||1)),.75))-.45);}
    // singers listen to their loudness too: a vowel that rings far more than its neighbours gets a little less breath
    ps*=(1-Math.min(.4,.055*Math.max(0,this.over||0)))*(1+.018*(.6+wob)*(this.j3+.7*this.j));
    // the cords open and close for voiceless sounds in one soft movement that starts before the mouth is there
    if(sing&&!inb){const tg=t+.022;let kg=null;for(let i=Math.max(0,this.kc-1);i<this.C.length&&this.C[i].t<=tg;i++)if(tg<this.C[i].e)kg=this.C[i];const G=kg&&CON[kg.c];if(G&&!G.vo&&!G.gs){const og=tg>=kg.r,w=(G.gl?.24:G.st?(kg.dry?.10:og?.17:.15):.19)*Math.max(1,Math.min(3.2,Math.pow(pth/650,.9)));a0=scale*w*(!kg.fin&&(G.st?kg.dry&&og:tg>kg.e-.016)?.55:1);}}
    // ---- posture. The body of the tongue with jaw and lips flows from vowel to vowel, each consonant pulls it towards its own shape
    const C=this.C,cs=[];for(let i=Math.max(0,this.kc-2);i<C.length&&C[i].t<t+.40;i++)cs.push(C[i]);
    const tb=t+HX.lead;let vb=this.kv;while(vb+1<this.Vt.length&&tb>=this.Vt[vb+1].t)vb++;const Vb=this.Vt[vb],VB=inb?"@":Vb&&tb>=Vb.t?Vb.v:Vb&&vb>0?this.Vt[vb-1].v:Vb?Vb.v:"@",PB=VOWEL[VB]||VOWEL["@"];let cb=null;for(const q of cs)if(tb>=q.t-.03&&tb<(CON[q.c].st?q.r:q.e)+.036&&!inb&&(!cb||BQ[q.c]))cb=q;
    const F1=(VF1[VB]||480)*17.5/b.len*(.98+.12*(17.5-b.len)/3),up=inb?0:Math.round(25*Math.max(0,Math.log2(f0/(.80*F1))))/25,rest=!sing&&!inb&&!cb&&!(a&&t>a.t1-.09);
    // no muscle holds still: tongue, jaw, lips and voice box drift a little all the time, the voice box also rides on the vibrato, and a long vowel opens slowly
    const M=this.mu,qm=Math.sqrt(2*dt/.22);for(let i=0;i<6;i++)M[i]+=gauss(R)*qm-M[i]*dt/.22;this.mt=(this.mt||0)+dt;
    const key=VB+up+(cb?cb.c:"")+(inb?1:0)+(rest?1:0);if(key!==this.bkey||V.fresh||this.mt>.007){this.bkey=key;this.mt=0;const u1=Math.min(1,up),W=[PB[0]+(.42-PB[0])*Math.min(.5,.55*up),PB[1]*(1-Math.min(.75,.8*up)),PB[2]+1.5*Math.min(1.1,up),Math.min(6,PB[3]*(1+1.2*up)+1.6*up),PB[4]*(1-u1),PB[5]*(1-u1)],mw=.6+.8*(1-p.training)+.4*(o.human===undefined?.6:o.human),op=a?clamp01((t-a.t-.05)/.5)*(1-u):0,uv=a?clamp01((t-a.t)/Math.max(.1,(a.voe||a.e)-a.t)):0,sh=a&&a.d>.4&&!inb?uv*uv*(a.tail?1:.6)*(1-.5*p.training):0;W[0]+=.009*mw*M[0];W[1]*=1+.035*mw*M[1];W[2]+=.035*mw*M[2]+.12*op-.42*sh;W[3]*=(1+(.05*mw*M[3]+.10*op))*(1-(W[3]<1.2?.06:.28)*sh);W[4]=Math.max(0,W[4]+.02*mw*M[4]);W[5]+=.035*mw*M[5]-.05*(vd||0)*Math.sin(this.vp);if(inb){W[2]=.3;W[3]=2.4;W[4]=0;}if(rest){W[2]=.05;W[3]=1.5;}
      const go=(q,w)=>{for(let i=0;i<6;i++)V.art[i]=q[i];V.art[6]=1;x.huBody(V.s,w);};go(W,1);this.bt=W;
      // an l, r or n that closes the syllable colours the vowel long before it is there, and an opening one lingers
      if(!cb&&!inb&&a&&a.d>.3)for(const q of cs){const bk=BQ[q.c];if(!bk||bk==="K")continue;const D=q.c==="l"?.36:/[rR]/.test(q.c)?.24:.13,L=Math.min(D,.45*a.d),z=q.t>t?(q.co?1-(q.t-tb)/L:0):.8*Math.exp(-(t-q.e)/.07);if(z>.04){const w=.55*Math.min(1,z)*Math.min(1,1.22*PULL[bk][6]);go(PULL[bk],w);this.bt=this.bt.map((y,i)=>y+w*(PULL[bk][i]-y));}}
     const bq=cb&&BQ[cb.c];if(bq){const ease_=1-.45*Math.min(1,up),bpv=BACKP(VB),q=bq==="K"?[bpv>.68?.8:.6,2.2,-.1,W[3],W[4],.3]:PULL[bq],w=(bq==="K"?(bpv>.65?.36:.6):Math.min(.95,1.22*q[6]))*ease_;go(q,w);this.bt=W.map((z,i)=>z+w*(q[i]-z));}}
    x.huMove(V.s,V.fresh?1:1-Math.exp(-dt/(HX.body*(!cb&&Vb&&Vb.sl&&tb<Vb.t+.22?2.1:1))));
    // closures: every part of the mouth keeps its own time, so they overlap
    const S=this.cl,T=[9,HUMAN.ta,S[2],HUMAN.ba,S[4],HUMAN.th+up],who=[null,null,null];let nose=inb?.5:0,hiss=tee,vib=0;
    for(const q of cs){const k=CON[q.c],end=k.st?q.r:q.e-(k.vo?.010:.014);if(t<q.t-.030||t>=end)continue;
      if(k.la!==undefined){T[0]=k.la;who[0]=k;}if(k.round)T[0]=Math.min(T[0],k.round+.3);if(k.ta!==undefined){T[1]=k.ta;T[2]=k.tp;who[1]=k;if(k.trill){const z=k.trill===2?(t-q.t<.022?.2:.8):((t-q.t)*25)%1;T[1]=t<q.t-.012?1.2:z<.45?.02:1.4;vib=1;}}if(k.ba!==undefined){T[3]=k.ba;T[4]=q.c==="C"||q.c==="j"?.77:BACKP(VB)-(q.c==="x"&&/[aA]/.test(VB)?.04:0);who[2]=k;}if(k.th!==undefined)T[5]=k.th*(.7+.8*p.teeth);}
    const cl=K&&K.st;if(K&&!K.gs&&!K.gl){if(!cl||!open){nose=K.nose&&t<on.e-.018?K.nose:cl&&K.vo&&t<on.r-.014?Math.max(nose,K.vl):nose;hiss=K.hi===undefined?hiss:K.hi*(.75+.5*p.diction)*(.8+.5*p.teeth);}
      else if(!K.vo){const z=Math.min(1,(t-on.r)/Math.max(.02,on.e-on.r));hiss=on.fin||on.co?.38:.6;if(K.ta!==undefined)T[1]=Math.min(T[1],.10+1.4*z*z),T[2]=.4;if(K.la!==undefined)T[0]=Math.min(T[0],.25+3.5*z);if(K.ba!==undefined)T[3]=Math.min(T[3],.14+1.4*z*z);}}
    for(const q of cs)if(CON[q.c].nose&&q.t>t&&q.t-t<.065&&!inb)nose=Math.max(nose,.30); // the soft palate starts early
    const wet=.8+.4*p.moist,TC=[.013,.010,.02,.014,.03,.016];for(let i=0;i<6;i++){if((i===2&&!who[1]&&S[1]<4)||(i===4&&!who[2]&&S[3]<4))continue;
      if(i===0||i===1||i===3){const g=v=>Math.sqrt(Math.max(0,v)),opening=T[i]>S[i],tc=vib&&i===1?.006:opening&&S[i]<1?TC[i]*.75*wet:TC[i],s0=g(S[i]),y=s0+Math.max(-(vib?150:105)*dt,Math.min((vib?150:s0<.75?52/wet:90)*dt,(g(T[i])-s0)*(1-Math.exp(-dt/tc))));S[i]=T[i]<.03&&y<.12?0:y*y;}
      else S[i]+=(T[i]-S[i])*(1-Math.exp(-dt/TC[i]));}
    // a copy of the posture for the drawing
    {const c=this.cur,h=1-Math.exp(-dt/.045),B=this.bt;for(let i=0;i<5;i++)c[i]+=(B[i]-c[i])*h;c[10]+=(B[5]-c[10])*h;c[5]=S[1];c[6]=S[2];c[7]=S[3];c[8]=S[4];c[9]=S[5];if(S[0]<8)c[3]=Math.min(c[3],S[0]);}
    for(let i=0;i<6;i++)V.art[7+i]=S[i];
    this.vel+=(nose-this.vel)*(1-Math.exp(-dt/.018));{const w=1/.011,m=Math.max(1,Math.ceil(dt/.004)),h=dt/m;for(let i=0;i<m;i++){this.a0v+=h*(w*w*(a0-this.a0)-2*w*this.a0v);this.a0+=h*this.a0v;}}this.ps+=(ps-this.ps)*(1-Math.exp(-dt/(inb?.03:.024)));this.hi+=(.64*hiss-this.hi)*(1-Math.exp(-dt/.01));
    x.huShape(V.s);x.huReg(V.s,this.th,p.moist,HX.br*(o.choir?.9:1.9));x.huSet(V.s,this.ps,Q,this.a0,ch,this.vel>.01?this.vel*b.wid:0,b.rough*(1.4-dy),this.hi,asp);if(V.fresh){x.huSnapArea(V.s);V.fresh=false;}
    if(voiced&&this.ps>.9*pth&&t>(this.tk||0)){const f=x.huGet(V.s,0),w=x.huGet(V.s,11)/(V.e.sr*(V.q==="live"?1:2));if(w>2.3/f0){x.huKick(V.s,HX.kick*b.lf/.014);this.tk=t+.010;if(this.on>.03)this.eff=Math.min(1.7,this.eff+.07);}else this.eff+=(1-this.eff)*dt/.9;}if(t<(this.tk||0)-.1)this.tk=0;
    x.huProcess(V.s,n);const O=V.e.out;if(!isFinite(O[n-1])||Math.abs(O[n-1])>200){this.restarts=(this.restarts||0)+1;V.setEnv(V.env);O.fill(0,0,n);O.fill(0,1024,1024+n);return O;}
    // ---- the ear
    if(voiced&&!K&&this.on>.12){let e=0;for(let i=0;i<n;i+=2)e+=O[i]*O[i];this.lp=(this.lp||0)+(2*e/n-(this.lp||0))*(1-Math.exp(-dt/.07));const L=10*Math.log10(this.lp+1e-9)-16*dy;if(this.lm===undefined)this.lm=L+4;this.lm+=(L-this.lm)*(1-Math.exp(-dt/2.5));const e2=L-this.lm-4;this.over=(this.over||0)+(Math.max(0,e2)-(this.over||0))*(1-Math.exp(-dt/.08));}else this.over=(this.over||0)*Math.exp(-dt/.4);
    const cnt=x.huGet(V.s,1);if(cnt!==this.cnt){this.cnt=cnt;const f=x.huGet(V.s,0);if(voiced&&this.on>.02&&f>40&&this.ps>.7*pth){const e=Math.log2(f0/f);if(Math.abs(e)<.9)this.corr=Math.max(-.7,Math.min(.9,this.corr+Math.max(-.05,Math.min(.05,e))*(this.on<.14?.34:.10)));this.hz=f;}}
    this.voiced=voiced;this.ph=inb?"":on?on.c:vv?vv.v:"";return O;}
  snap(){const V=this.v,x=V.x,n=x.huGet(V.s,5);return {A:Array.from(new Float32Array(x.memory.buffer,x.huArea(V.s,0),n)),art:this.cur.slice(0,12),vel:this.vel,hz:this.voiced?this.hz:0,gap:x.huGet(V.s,2),ps:this.ps,ph:this.ph,syl:this.note?this.note.y.t:"",len:V.b.len,lf:V.b.lf};}
}

// four voices of a choir, a children's choir and solo singers. person: the typical member; every singer differs a little
const CHOIR={
  sopran:{name:"Sopranos, choir",lo:57,hi:81,voices:{live:3,high:7},mic:3.3,person:{sex:"f",age:32,height:166,voice:-.6,training:.6,breath:.22,rough:.05,teeth:.4,vibrato:.4}},
  alt:{name:"Altos, choir",lo:53,hi:74,voices:{live:3,high:6},mic:3.6,person:{sex:"f",age:38,height:169,voice:.55,training:.6,breath:.22,rough:.08,teeth:.4,vibrato:.4}},
  tenor:{name:"Tenors, choir",lo:47,hi:69,voices:{live:3,high:6},mic:4.3,person:{sex:"m",age:36,height:176,voice:-.75,training:.65,breath:.18,rough:.08,teeth:.4,vibrato:.4}},
  chorbass:{name:"Basses, choir",lo:40,hi:64,voices:{live:3,high:6},mic:5.0,person:{sex:"m",age:44,height:183,voice:.6,training:.62,breath:.18,rough:.12,teeth:.4,vibrato:.38}},
  kinder:{name:"Children's choir",lo:58,hi:79,voices:{live:3,high:8},mic:4.2,person:{sex:"f",age:10,height:141,voice:0,training:.35,breath:.35,rough:.05,teeth:.6,vibrato:.05}},
  solistin:{name:"Woman, solo voice",lo:57,hi:84,voices:{live:1,high:1},mic:2.3,person:{life:.85,sex:"f",age:33,height:168,voice:-.45,training:.9,breath:.12,rough:.03,teeth:.4,vibrato:.75}},
  solist:{name:"Man, solo voice",lo:43,hi:69,voices:{live:1,high:1},mic:2.7,person:{life:.85,sex:"m",age:38,height:181,voice:-.1,training:.5,breath:.2,rough:.05,teeth:.4,vibrato:.35}}};
FAMILIES.voice={name:"Voices",mats:["flesh"]};MATERIALS.flesh={name:"Muscle and mucosa"};
for(const k in CHOIR)Object.assign(CHOIR[k],{rig:1,kind:"sing",family:"voice",key:"C",angle:0,poly:false,mats:["flesh"],mat:"flesh",fam:"voice"});
Object.assign(INSTRUMENTS,CHOIR);
const personOf=(ins,p)=>({moist:PERSON.moist,diction:PERSON.diction,life:PERSON.life,...INSTRUMENTS[ins].person,...(p||{})});
class Choir{ // several people, each with an own body, ear and sense of time
  constructor(eng,idx,d,q){const I=INSTRUMENTS[d.ins],K=eng.sing(idx,(d.opt.voices||I.voices)[q==="live"?"live":"high"]),base=personOf(d.ins,d.opt.person),tg=d.opt.together===undefined?.7:d.opt.together;this.out=new Float32Array(2048);this.o={...d.opt,ins:d.ins,choir:K.length>1};this.g=1/Math.sqrt(K.length);const s=this;
    this.A=K.map((slot,k)=>{const R=seeded(613*(k+1)+d.ins.length*97+d.ins.charCodeAt(0)*31+(d.opt.who||0)*7);for(let i=0;i<6;i++)R();const z=K.length>1?1:0,p={...base,height:base.height+z*gauss(R)*4.5,age:Math.max(6,base.age+z*gauss(R)*(base.age>16?6:1)),voice:base.voice+z*gauss(R)*.16,training:clamp01(base.training+z*gauss(R)*.08),breath:clamp01(base.breath+z*gauss(R)*.08),teeth:clamp01(base.teeth+z*gauss(R)*.12),vibrato:clamp01(base.vibrato*(1+z*.3*gauss(R)))};
      const rig=new SingRig(eng,slot,p,d.env,q,k*13+slot+1),own=gauss(R)*(5+14*(1-tg)),notes=z?Section.prototype.part.call(null,d.notes,R,k,tg).map(n=>({...n,c:(n.c||0)+own+gauss(R)*(4+10*(1-tg))})):d.notes; /* even good choirs spread by some ten cents, which makes the sound wide */
      return {P:new SingPlayer(rig,notes,this.o,k+1),pan:K.length>1?.5*((k+.5)/K.length*2-1)*(k&1?1:.75):0,dl:0};});
    const A=this.A;this.K=K.length;this.v={ins:I,id:d.ins,get i(){return idx;},get pm(){return Math.max(...A.map(a=>Math.abs(a.P.ps)));},get quiet(){return A.every(a=>a.P.quiet);},get freq(){return A[0].P.hz||0;},get restarts(){return A.reduce((n,a)=>n+(a.P.restarts|0),0);},cur:"",setEnv(e){A.forEach(a=>a.P.v.setEnv(e));}};}
  set opt(o){this.o={...o,ins:this.o.ins,choir:this.o.choir};this.A&&this.A.forEach(a=>a.P.opt=this.o);}get opt(){return this.o;}
  get dyn(){return this.A[0].P.dyn;}get note(){return this.A[0].P.note;}get n(){return this.A[0].P.n;}get k(){return this.A[0].P.k;}
  set capt(x){this.cp=x;}get capt(){return this.cp;}
  seek(t){this.A.forEach(a=>a.P.seek(t));}halt(){this.A.forEach(a=>a.P.halt());}strobe(){return -1;}snap(){return {kind:"sing",...this.A[0].P.snap(),desks:this.A.length};}
  shrink(){if(this.A.length<2)return false;this.A.pop().P.halt();this.g=1/Math.sqrt(this.A.length);return true;}
  block(t,n){const o=this.out;let any=0;for(const a of this.A){const b=a.P.block(t,n);if(!b)continue;if(!any){any=1;o.fill(0,0,n);o.fill(0,1024,1024+n);}const l=this.g*Math.cos((a.pan+1)*.7854)*1.414,r=this.g*Math.sin((a.pan+1)*.7854)*1.414;for(let i=0;i<n;i++){o[i]+=l*b[i];o[1024+i]+=r*b[1024+i];}}return any?o:null;}
}
// the same tube in plain numbers, for drawings: slices in cm2 from the vocal cords to the lips. p as in voice.c: tongue place, tongue height, jaw, lip opening, lip length, tongue tip and its place, back of the tongue and its place, teeth gap, larynx
function tractShape(b,p,n){const [tx,td,jaw,la,ll,ta,tp,ba,bp,th,ly]=p,L=b.len+ll+ly,h=L/n,Lp=b.len*b.ratio+ly,xL=L-1.1-ll,xT=xL-.35,A=[],E=Math.exp;for(let k=0;k<n;k++){const x=(k+.5)*h,u=Math.min(1,x<Lp?.5*x/Lp:.5+.5*(x-Lp)/(L-ll-Lp));let a=3.2+E(-Math.pow((u-.30)/.13,2))+.9*E(-Math.pow((u-.80)/.14,2));a*=1+b.phw*E(-Math.pow((x-b.epl-1.8*b.len/17.5)/(1.9*b.len/17.5),2));const g=(u-tx)/.155,o=(u-(tx>.5?tx-.42:tx+.42))/.2,f=(u-.55)/.45;let e=-td*E(-g*g)+.52*td*E(-o*o);if(f>0)e+=jaw*f*(1.25-.5*f);a*=E(e)*b.wid;
    const ze=(x-b.epl-ly*.4)/.5;if(ze<1){let w=ze<-1?0:.5+.5*ze;w=w*w*(3-2*w);a=b.epi*b.wid*(1-w)+a*w;}if(x<.5)a=Math.min(a,.45*b.wid+x*b.wid);let q=Math.max(0,Math.abs(x-(xT-tp))-.5*h)/.62;a=Math.min(a,ta+4.2*q*q);q=Math.max(0,Math.abs(x-bp*(L-ll))-.5*h)/.85;a=Math.min(a,ba+3.4*q*q);if(Math.abs(x-xL)<h*.5+.12)a=Math.min(a,th*2.6);if(x>xL+.25){const w=Math.min(1,(x-xL-.25)/.5);a=a*(1-w)+la*w;}A.push(Math.max(a,.0004));}
  return {A,L,xL,Lp,h};}
// how much of the sound at the vocal cords leaves the lips, by frequency
function tractResponse(A,L,f){const c=353,rho=1.14,w=2*Math.PI*f,n=A.length,dx=L/100/n,An=Math.max(.02,A[n-1])*1e-4,a=Math.sqrt(An/Math.PI),e1=8*a/3/Math.PI,Z0=rho*c/An,X=w*e1/c,R=1.441,d=R*R+X*X;let zr=Z0*R*X*X/d,zi=Z0*R*R*X/d,gr=1,gi=0;
  for(let k=n-1;k>=0;k--){const Z=rho*c/(Math.max(.02,A[k])*1e-4),al=150*dx/c*(1+.9/Math.sqrt(A[k]+.05)),t=w*dx/c,Cr=Math.cosh(al)*Math.cos(t),Ci=Math.sinh(al)*Math.sin(t),Sr=Math.sinh(al)*Math.cos(t),Si=Math.cosh(al)*Math.sin(t),ur=Cr+(zr*Sr-zi*Si)/Z,ui=Ci+(zr*Si+zi*Sr)/Z,pr=zr*Cr-zi*Ci+Z*Sr,pi=zr*Ci+zi*Cr+Z*Si,m=ur*ur+ui*ui;zr=(pr*ur+pi*ui)/m;zi=(pi*ur-pr*ui)/m;const hr=(gr*ur+gi*ui)/m,hi=(gi*ur-gr*ui)/m;gr=hr;gi=hi;}
  return f*Math.hypot(gr,gi);}
const artOf=v=>{const P=VOWEL[v]||VOWEL["@"];return [...P.slice(0,5),HUMAN.ta,HUMAN.tp,HUMAN.ba,HUMAN.bp,HUMAN.th,P[5]];};
