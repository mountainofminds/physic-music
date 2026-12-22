// Audio worklet (live) and render worker (high detail). Both run the same core.
function workletMain(coreFactory){
  const C=coreFactory(),NV=9;
  registerProcessor("blech",class extends AudioWorkletProcessor{
    constructor(o){super();this.E=new C.Engine(new WebAssembly.Module(o.processorOptions.wasm),sampleRate);
      this.P=[];this.t=0;this.on=false;this.at=0;this.tick=0;this.ph=0;this.load=0;this.ln=0;
      this.port.onmessage=e=>this.msg(e.data);}
    make(i,d){const v=new C.Voice(this.E,i,d.ins,d.env,"live");for(const n of d.notes){let m=n.m;const I=v.ins;while(m<I.lo)m+=12;while(m>I.hi)m-=12;v.grid(C.fingering(I,m).v);}
      return new C.Player(v,d.notes,d.opt);}
    msg(m){
      if(m.k==="tracks"){for(let i=0;i<NV-1;i++)this.P[i]=m.tracks[i]?this.make(i,m.tracks[i]):null;}
      else if(m.k==="play"){this.t=m.t;for(let i=0;i<NV-1;i++)if(this.P[i])this.P[i].seek(m.t);this.end=m.end;this.on=true;}
      else if(m.k==="stop"){this.on=false;}
      else if(m.k==="env"){for(let i=0;i<NV-1;i++)if(this.P[i]&&m.tracks[i]){this.P[i].v.setEnv(m.tracks[i].env);this.P[i].opt=m.tracks[i].opt;}}
      else if(m.k==="audition"){this.P[NV-1]=this.make(NV-1,m.d);this.at=0;this.aEnd=m.end;this.aOn=true;}
    }
    process(_,outs){
      const t0=Date.now(),n=outs[0][0].length,dt=n/sampleRate;let cap=null;this.tick++;
      const want=this.tick%12===0; if(want)this.ph=(this.ph+.045)%1;
      for(let i=0;i<NV;i++){const P=this.P[i];if(!P)continue;const au=i===NV-1;
        if(au&&!this.aOn)continue; if(!au&&!this.on&&P.v.pm<1&&P.v.quiet)continue;
        const t=au?this.at:this.on?this.t:1e9; const o=outs[i][0];
        if(!this.on&&!au)P.k=P.n.length;
        const f=P.v.freq,x=this.E.x;let n1=0;
        if(!P.capt&&this.tick%12===i%12)P.capt=1;
        if(P.capt&&f>0){const d=((this.ph-x.getStat(i,5)*f)%1+1)%1/f*sampleRate;if(d<n)n1=Math.max(2,Math.floor(d/2)*2);}
        const put=(a,b)=>{if(b>a){const q=P.block(t+a/sampleRate,b-a);if(q)for(let k=a;k<b;k++)o[k]=q[k-a];}};
        if(n1&&n1<n){put(0,n1);this.port.postMessage({k:"field",i,f:P.v.field(110),h:x.getStat(i,0),hz:f,pm:P.v.pm,v:P.v.cur,q:x.getStat(i,2),r:P.v.restarts|0});P.capt=0;put(n1,n);}
        else put(0,n);
      }
      if(this.on){this.t+=dt;if(this.t>this.end){this.on=false;this.port.postMessage({k:"end"});}}
      if(this.aOn){this.at+=dt;if(this.at>this.aEnd){this.aOn=false;this.P[NV-1]=null;}}
      this.load+=Date.now()-t0;this.ln+=dt*1e3;
      if(this.tick%24===0){this.port.postMessage({k:"t",t:this.t,on:this.on,load:this.ln>1500?this.load/this.ln:undefined});if(this.ln>1500){this.load=0;this.ln=0;}}
      return true;
    }
  });
}
function workerMain(coreFactory){
  const C=coreFactory();
  onmessage=e=>{const m=e.data,E=new C.Engine(new WebAssembly.Module(m.wasm),m.sr),V=new C.Voice(E,0,m.d.ins,m.d.env,m.q),P=new C.Player(V,m.d.notes,m.d.opt);
    const N=Math.ceil(m.dur*m.sr),o=new Float32Array(N),B=64;let last=Date.now();
    for(let i=0;i<N;i+=B){const q=P.block(i/m.sr,B);if(q)o.set(N-i<B?q.subarray(0,N-i):q.subarray(0,B),i);
      if((i&8191)===0&&Date.now()-last>200){last=Date.now();postMessage({k:"p",id:m.id,p:i/N});}}
    postMessage({k:"done",id:m.id,o,r:V.restarts|0},[o.buffer]);};
}
