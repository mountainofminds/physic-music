// Audio worklet (live) and render worker (high detail). Both run the same core.
function workletMain(coreFactory){
  const C=coreFactory(),NV=C.NV,clock={t:0,on:false};
  registerProcessor("blech",class extends AudioWorkletProcessor{
    constructor(o){super();this.E=new C.Engine(new WebAssembly.Module(o.processorOptions.wasm),sampleRate);
      this.X=C.newFx(new WebAssembly.Module(o.processorOptions.fx));this.F=[];this.P=[];this.t=0;this.on=false;this.at=0;this.tick=0;this.ph=0;this.load=0;this.ln=0;
      this.port.onmessage=e=>this.msg(e.data);}
    make(i,d){const P=C.makePlayer(this.E,i,d,"live"),v=P.v;if(!v.ins.rig)for(const n of d.notes)v.grid(C.fingering(v.ins,C.snapNote(v.ins,n.m)).v); /* prepare every valve setting before the music starts */return P;}
    fx(i,d,soft){if(!d){this.F[i]=null;return;}const f=soft&&this.F[i]||(this.F[i]=new C.FxUnit(this.X,i,sampleRate));f.config(d,soft);f.o=f.o||new Float32Array(2048);}
    msg(m){
      if(m.k==="tracks"){for(let i=0;i<NV-1;i++){this.P[i]=m.tracks[i]?this.make(i,m.tracks[i]):null;this.fx(i,m.tracks[i]&&m.tracks[i].fx);}}
      else if(m.k==="fx")this.fx(m.i,m.d,true);
      else if(m.k==="play"){this.t=m.t;for(let i=0;i<NV-1;i++)if(this.P[i]){this.P[i].off=0;this.P[i].seek(m.t);}this.end=m.end;this.on=true;}
      else if(m.k==="stop"){this.on=false;}
      else if(m.k==="env"){for(let i=0;i<NV-1;i++)if(this.P[i]&&m.tracks[i]){this.P[i].v.setEnv(m.tracks[i].env);this.P[i].opt=m.tracks[i].opt;}}
      else if(m.k==="audition"){this.P[NV-1]=this.make(NV-1,m.d);this.at=0;this.aEnd=m.end;this.aOn=true;}
    }
    process(_,outs){
      const t0=Date.now(),n=outs[0][0].length,dt=n/sampleRate;let cap=null;this.tick++;
      const want=this.tick%12===0; if(want)this.ph=(this.ph+.045)%1;
      for(let i=0;i<NV;i++){const P=this.P[i];if(!P)continue;const au=i===NV-1;
        if(au&&!this.aOn)continue; if(!au&&!this.on&&P.v.pm<1&&P.v.quiet&&!(this.F[i]&&!this.F[i].dead))continue;
        const t=au?this.at:this.on?this.t:1e9; const o=outs[i][0],o2=outs[i][1];
        if(!this.on&&!au&&!P.off){P.off=1;P.halt();}
        let n1=0,now=0;
        if(!P.capt&&this.tick%12===i%12)P.capt=1;
        if(P.capt){const s=P.strobe(this.ph);if(s<0)now=!!P.v.ins.rig;else if(s*sampleRate<n)n1=Math.max(2,Math.floor(s*sampleRate/2)*2);} // catch the wave at a slowly moving phase
        const put=(a,b)=>{if(b>a){let q=P.block(t+a/sampleRate,b-a);const f=!au&&this.F[i];if(f)q=f.run((this.on?this.t:this.t0||0)+a/sampleRate,q,b-a,f.o);if(q)for(let k=a;k<b;k++){o[k]=q[k-a];if(o2)o2[k]=q[1024+k-a];}}};
        const show=()=>{P.capt=0;this.port.postMessage(Object.assign({k:"field",i,ins:P.v.id},P.snap()));};
        if(n1&&n1<n){put(0,n1);show();put(n1,n);}
        else{put(0,n);if(now)show();}
      }
      clock.t=this.t;clock.on=this.on;this.t0=this.t;if(this.on){this.t+=dt;if(this.t>this.end){this.on=false;this.port.postMessage({k:"end"});}}
      if(this.aOn){this.at+=dt;if(this.at>this.aEnd){this.aOn=false;this.P[NV-1]=null;}}
      this.load+=Date.now()-t0;this.ln+=dt*1e3;
      if(this.ln>900&&this.load/this.ln>.82){let c=0;for(const P of this.P)if(P&&P.shrink&&P.shrink())c++;if(c){this.load=this.ln*.7;this.port.postMessage({k:"desks"});}} // too much for this computer: every section plays with one desk less
      if(this.tick%24===0){this.port.postMessage({k:"t",t:this.t,on:this.on,load:this.ln>1500?this.load/this.ln:undefined});if(this.ln>1500){this.load=0;this.ln=0;}}
      return true;
    }
  });
  // the DJ's desk behind the room: one stereo signal in, one out
  registerProcessor("deck",class extends AudioWorkletProcessor{
    constructor(o){super();this.D=new C.Deck(C.newFx(new WebAssembly.Module(o.processorOptions.fx)),sampleRate);this.n=0;this.pk=0;this.port.onmessage=e=>{const m=e.data,D=this.D;if(m.k==="cfg")D.config(m);else if(m.k==="set")D.set(m.p,m.v);else if(m.k==="press")D.press(m.kind,m.arg);else if(m.k==="touch")D.touch(m.v);else if(m.k==="free"){D.live={};D.pad=null;D.hand=null;}};}
    process(ins,outs){const a=ins[0],o=outs[0],n=o[0].length;if(a.length){o[0].set(a[0]);o[1].set(a[1]||a[0]);}this.D.on=clock.on;if(!clock.on)clock.idle=(clock.idle||0)+n/sampleRate;this.D.run(clock.on?clock.t:clock.t+(clock.idle||0),o[0],o[1],n);if(clock.on)clock.idle=0;
      let p=0;for(let i=0;i<n;i+=2)p=Math.max(p,Math.abs(o[0][i]));this.pk=Math.max(this.pk,p);if(++this.n%8===0){const w=this.pk;this.pk=0;this.port.postMessage({w,rate:this.D.rate,mode:this.D.mode,gr:this.D.mask?this.D.x.xGr():1});}return true;}
  });
}
function workerMain(coreFactory){
  const C=coreFactory();
  onmessage=e=>{const m=e.data,E=new C.Engine(new WebAssembly.Module(m.wasm),m.sr),P=C.makePlayer(E,0,m.d,m.q),V=P.v,f=m.d.fx?new C.FxUnit(C.newFx(new WebAssembly.Module(m.fx)),0,m.sr):null,fo=new Float32Array(2048);if(f)f.config(m.d.fx);
    const N=Math.ceil(m.dur*m.sr),o=new Float32Array(N),r=new Float32Array(N),B=64;let last=Date.now();
    for(let i=0;i<N;i+=B){let q=P.block(i/m.sr,B);if(f)q=f.run(i/m.sr,q,B,fo);if(q){const n=Math.min(B,N-i);o.set(q.subarray(0,n),i);r.set(q.subarray(1024,1024+n),i);}
      if((i&8191)===0&&Date.now()-last>200){last=Date.now();postMessage({k:"p",id:m.id,p:i/N});}}
    postMessage({k:"done",id:m.id,o,r,re:V.restarts|0},[o.buffer,r.buffer]);};
}
