// Blechphysik engine: lips + bore, 1-D nonlinear finite-difference time-domain simulation.
// Sources: 0 lips (brass, didgeridoo), 1 reed (clarinet, oboe, bassoon), 2 air jet (flute, recorder)
// No libc. Build: see build.sh
//
//  Cells i = 0..N-1 carry pressure p[i]; faces j = 0..N carry volume flow U[j].
//  U[0] is the flow through the lips, U[N] the flow out of the bell.
//    dU/dt = (S/rho)(-dp/dx)(1 - p/(gamma P0)) - S d(u^2/2)/dx - viscous boundary layer
//    dp/dt = -(rho c^2/S) dU/dx (1 + p/P0)     - u dp/dx       - thermal boundary layer
//  The sqrt(j w) boundary-layer operators are sums of KB first-order relaxation branches.
#define MAXN 2600
#define PAD 8
#define NV 13
#define KB 4
#define MAXOUT 2048
#define HALF 1024
#define MAXH 64      // tone-hole branches (each hole is shared by two cells)
#define MAXT 56      // cells of the player's mouth cavity
#define MAXJ 1024    // jet travel time in steps
typedef float A[MAXN+2*PAD] __attribute__((aligned(16)));

enum {C_BM,C_GV,C_DV,C_AU,C_IS,C_CC,C_GT,C_DT,C_AP,C_HV,NCOEF};

typedef struct {
  A pa,pb,ua,ub;            // double buffered fields
  A zp[KB],zu[KB];          // boundary-layer memory
  A c[NCOEF];               // coefficients for the current fingering
  int flip,N,jt,jv,nbranch;
  float ak[KB],bk[KB];      // branch weights / update factors
  float cR,cP;              // 1/(2 gamma P0), 1/P0
  float dt,rho,nu;
  float Rq;                 // quadratic throat loss
  float padK,tgT,tgK; // touch
  float occ;                // valve occlusion (linear resistance, already * dt/M)
  float radRx,radRL,uL;     // bell radiation (R parallel L)
  float outGain;
  // lips
  float h,v,invMu,Q,W,h0k;
  float pm,fl,dpm,dfl;
  float turb; unsigned rng; float nz; float blow,bz;
  // measurement
  float hm; int above; float per,tcross; float hprev; int ncross;
  float hmax,hmin,flow,pk;
  float d1,d2,dirA;         // off-axis low-pass
  float dR1,dR2,dcR;
  float dc1,dc2;
  float fb[4][64]; int fp[4];
  float lastU,lastR; int two; // two: several openings, heard from two directions
  float rgL[1024],rgR[1024]; int rp; int dEL,dER,d0L,d0R,dHL[MAXH],dHR[MAXH]; float w0; // arrival times of end, mouth hole and tone holes; w0 = share of the mouth hole
  // ---- woodwind
  int kind,nh,nt;
  int hi[MAXH]; float hB[MAXH],hRx[MAXH],hRL[MAXH],hRq[MAXH],hR0[MAXH],hU[MAXH],hL[MAXH],hg[MAXH],hgT[MAXH]; int hc; float hp[MAXH],hInv[MAXH],hQ[MAXH],hIl[MAXH],hm1[MAXH],hs2[MAXH],dIv[MAXH],dM[MAXH];
  float rOm,rQ,rH0,rInvMu,rRest,rTg;     // reed
  float jW,jh,jH,jSw,jB,jRx,jRL,jGain,jY0,jAl,jNoise; float jSt,jl1,jl2,jdc,jbk; float jUL,jQ,jd[MAXJ]; int jp; // jet and its window
  float mf,m1,m2;                    // pitch-detector smoothing
  float jAir,ha,hb_,hc_;              // hiss of the jet on the edge, radiated directly
  float tP[MAXT+2],tU[MAXT+2],tC[MAXT+2],tM[MAXT+2],tLoss,tG,tRg; float vAmp,vF,vPh; // mouth cavity, glottis, voice
  int os;                   // 1,2,4 = oversampling, 0 = half rate
} V;

static V vs[NV];
static float out[MAXOUT] __attribute__((aligned(16))); // first half left, second half right
static float sideR;
static float scope[MAXOUT];
static float hb[32]; static int hbn; // half-band taps (odd side), set from JS

#define X __attribute__((visibility("default")))
X float* outPtr(void){return out;}
X float* scopePtr(void){return scope;}
X float* hbPtr(int n){hbn=n;return hb;}
X float* coefPtr(int v,int k){return vs[v].c[k]+PAD;}
X float* fieldPtr(int v,int k){V*s=&vs[v]; return (k?(s->flip?s->ub:s->ua):(s->flip?s->pb:s->pa))+PAD;}
X float* branchPtr(int v,int k){return k?vs[v].bk:vs[v].ak;}

static inline float sq(float x){return __builtin_sqrtf(x);}
static inline float fa(float x){return __builtin_fabsf(x);}

X void reset(int v){
  V*s=&vs[v]; char*b=(char*)s; for(unsigned i=0;i<sizeof(V);i++)b[i]=0;
  s->rng=22222u+v*7919u; s->os=1; s->fl=s->dfl=0; s->nbranch=KB; s->padK=300.f; s->tgT=.005f; s->tgK=900.f;
}
X void setBore(int v,int N,int jt,int jv,float Rq,float radRx,float radRL){
  V*s=&vs[v]; s->N=N;s->jt=jt;s->jv=jv;s->Rq=Rq;s->radRx=radRx;s->radRL=radRL;
}
X void setAir(int v,float dt,float rho,float nu,float gP0,float P0,float gain,int os,int nb){
  V*s=&vs[v]; s->dt=dt;s->rho=rho;s->nu=nu;s->cR=.5f/gP0;s->cP=1.f/P0;s->outGain=gain;s->os=os;s->nbranch=nb;
}
X void setBlow(int v,float a){vs[v].blow=a;} // toneless breath: turbulence at the mouthpiece, coloured by the tube
X void setLip(int v,float invMu,float Q,float W,float h0k,float turb,float dirA){
  V*s=&vs[v]; s->invMu=invMu;s->Q=Q;s->W=W;s->h0k=h0k;s->turb=turb;s->dirA=dirA;
}
// tongue release: the attack starts from closed lips
X void tongue(int v){V*s=&vs[v]; if(s->kind==2)return; if(s->kind==1){s->rTg=s->tgT;return;} s->h=0.f; s->v=0.f; s->hprev=0.f; s->above=0; s->per=0.f;}
X void setReed(int v,float om,float Q,float h0,float invMu,float W,float turb){V*s=&vs[v];s->kind=1;s->rOm=om;s->rQ=Q;s->rH0=h0;s->rRest=h0;s->rInvMu=invMu;s->W=W;s->turb=turb;s->dirA=1.f;}
X void setJet(int v,float W,float h,float H,float Sw,float B,float Rx,float RL,float gain,float y0,float al,float noise,float st,float bk){V*s=&vs[v];s->kind=2;s->jbk=bk;
  s->jW=W;s->jh=h;s->jH=H;s->jSw=Sw;s->jB=B;s->jRx=Rx;s->jRL=RL;s->jGain=gain;s->jY0=y0;s->jAl=al;s->jNoise=noise;s->jSt=st;s->dirA=1.f;}
X void setJetLen(int v,float W,float h){vs[v].jW=W;vs[v].jh=h;}
X void setHiss(int v,float a){vs[v].jAir=a;}
X void setDir(int v,float a){vs[v].dirA=a;}
X void setRad(int v,int eL,int eR,int oL,int oR,float w0){V*s=&vs[v];s->two=1;s->dEL=eL;s->dER=eR;s->d0L=oL;s->d0R=oR;s->w0=w0;}
X void setRadHole(int v,int j,int l,int r){vs[v].dHL[j]=l;vs[v].dHR[j]=r;}
X void setMeas(int v,float a){vs[v].mf=a;}
X void setHoles(int v,int n){vs[v].nh=n;vs[v].hc=0;}
X void setHole(int v,int j,int cell,float B,float Rx,float RL,float Rq,float R0){V*s=&vs[v];s->hi[j]=cell;s->hB[j]=B;s->hRx[j]=Rx;s->hRL[j]=RL;s->hRq[j]=Rq;s->hR0[j]=R0;}
// the player's hands and tongue: how fast pads travel (1/s), how long the tongue rests on the reed (s), how fast it lets go (1/s)
X void setTouch(int v,float pad,float tt,float tk){V*s=&vs[v];s->padK=pad;s->tgT=tt;s->tgK=tk;}
X void setHoleOpen(int v,int j,float g,int now){V*s=&vs[v];s->hgT[j]=g;if(now){s->hg[j]=g;s->hs2[j]=g;}}
X float* tractPtr(int v,int k){return k?vs[v].tM:vs[v].tC;}
X void setTract(int v,int n,float loss,float g,float rg){V*s=&vs[v];s->nt=n;s->tLoss=loss;s->tG=g;s->tRg=rg;}
X void setVoice(int v,float amp,float f){vs[v].vAmp=amp;vs[v].vF=f;}
X void setOcc(int v,float o){vs[v].occ=o;}
X float getF(int v){V*s=&vs[v]; return s->per>0?1.f/s->per:0;}
X float getStat(int v,int k){V*s=&vs[v]; float r;
  switch(k){case 0:return s->h; case 1:r=s->hmax;s->hmax=0;return r; case 2:return s->flow; case 3:r=s->pk;s->pk=0;return r; case 4:return s->ncross; case 5:return s->tcross;}
  return 0;}

// Valve change: the loop between faces [jv, jv+nOld) becomes nNew cells long.
static void remap(float*a,int jv,int nOld,int nNew,int end){
  float l=a[jv-1], r=a[jv+nOld];
  int tail=end-(jv+nOld);
  if(nNew>nOld) for(int i=tail-1;i>=0;i--)a[jv+nNew+i]=a[jv+nOld+i];
  else if(nNew<nOld) for(int i=0;i<tail;i++)a[jv+nNew+i]=a[jv+nOld+i];
  for(int i=0;i<nNew;i++){float t=(i+1.f)/(nNew+1.f); a[jv+i]=l+(r-l)*t;}
  if(nNew<nOld) for(int i=jv+nNew+tail;i<end+PAD;i++)a[i]=0;
}
// where two pieces of air meet that did not touch before, the step between them is spread over a short length of tube
static void heal(float*a,int j,int lo,int hi){ int M=28; if(j-M<lo)M=j-lo; if(j+M>hi)M=hi-j; if(M<4)return;
  float d=a[j]-a[j-1]-.5f*((a[j-1]-a[j-2])+(a[j+1]-a[j]));
  for(int k=0;k<M;k++){float q=1.f-(k+.5f)/M,g=.5f*d*q*q*(3.f-2.f*q);a[j+k]-=g;a[j-1-k]+=g;} }
X void changeLoop(int v,int nOld,int nNew){
  V*s=&vs[v]; int e=s->N+1;
  float*p=(s->flip?s->pb:s->pa)+PAD,*u=(s->flip?s->ub:s->ua)+PAD;
  remap(p,s->jv,nOld,nNew,e); remap(u,s->jv,nOld,nNew,e);
  heal(p,s->jv,2,s->N-2);heal(p,s->jv+nNew,2,s->N-2+nNew-nOld);heal(u,s->jv,2,s->N-2);heal(u,s->jv+nNew,2,s->N-2+nNew-nOld);
  for(int k=0;k<KB;k++){remap(s->zp[k]+PAD,s->jv,nOld,nNew,e);remap(s->zu[k]+PAD,s->jv,nOld,nNew,e);}
}

static inline float noise(V*s){ s->rng=s->rng*1664525u+1013904223u; return (float)(int)s->rng*4.6566e-10f; }

__attribute__((noinline))
static void faces(int N,int K,float cR,const float*restrict ak,const float*restrict bk,
  const float*restrict p,const float*restrict u,float*restrict un,V*s){
  const float*restrict bM=s->c[C_BM]+PAD,*restrict gv=s->c[C_GV]+PAD,*restrict dv=s->c[C_DV]+PAD,
    *restrict aU=s->c[C_AU]+PAD,*restrict iS=s->c[C_IS]+PAD;
  float*restrict z0=s->zu[0]+PAD,*restrict z1=s->zu[1]+PAD,*restrict z2=s->zu[2]+PAD,*restrict z3=s->zu[3]+PAD;
  float a0=ak[0],a1=ak[1],a2=ak[2],a3=ak[3],b0=bk[0],b1=bk[1],b2=bk[2],b3=bk[3];
  if(K==4){
    #pragma clang loop vectorize(enable) interleave(disable)
    for(int j=1;j<N;j++){
      float ul=u[j-1]*iS[j-1],ur=u[j+1]*iS[j+1];
      float cu=4.f*aU[j]*iS[j]*iS[j]*u[j]; // Courant number of the flow; 0.5 cu^2 cancels the scheme's anti-diffusion
      float f=(p[j-1]-p[j])*bM[j]*(1.f-cR*(p[j-1]+p[j]))-aU[j]*(ur-ul)*(ur+ul)+.6f*cu*cu*(u[j+1]-2.f*u[j]+u[j-1]);
      float w=(u[j]+f+gv[j]*(a0*z0[j]+a1*z1[j]+a2*z2[j]+a3*z3[j]))*dv[j];
      un[j]=w; z0[j]+=b0*(w-z0[j]); z1[j]+=b1*(w-z1[j]); z2[j]+=b2*(w-z2[j]); z3[j]+=b3*(w-z3[j]);
    }
  } else {
    #pragma clang loop vectorize(enable) interleave(disable)
    for(int j=1;j<N;j++){
      float ul=u[j-1]*iS[j-1],ur=u[j+1]*iS[j+1];
      float cu=4.f*aU[j]*iS[j]*iS[j]*u[j]; // Courant number of the flow; 0.5 cu^2 cancels the scheme's anti-diffusion
      float f=(p[j-1]-p[j])*bM[j]*(1.f-cR*(p[j-1]+p[j]))-aU[j]*(ur-ul)*(ur+ul)+.6f*cu*cu*(u[j+1]-2.f*u[j]+u[j-1]);
      float w=(u[j]+f+gv[j]*(a0*z0[j]+a1*z1[j]))*dv[j];
      un[j]=w; z0[j]+=b0*(w-z0[j]); z1[j]+=b1*(w-z1[j]);
    }
  }
}
__attribute__((noinline))
static void cells(int N,int K,float cP,const float*restrict ak,const float*restrict bk,
  const float*restrict p,const float*restrict u,float*restrict pn,V*s){
  const float*restrict cC=s->c[C_CC]+PAD,*restrict gt=s->c[C_GT]+PAD,*restrict dd=s->c[C_DT]+PAD,
    *restrict aP=s->c[C_AP]+PAD,*restrict hv=s->c[C_HV]+PAD;
  float*restrict z0=s->zp[0]+PAD,*restrict z1=s->zp[1]+PAD,*restrict z2=s->zp[2]+PAD,*restrict z3=s->zp[3]+PAD;
  float a0=ak[0],a1=ak[1],a2=ak[2],a3=ak[3],b0=bk[0],b1=bk[1],b2=bk[2],b3=bk[3];
  if(K==4){
    #pragma clang loop vectorize(enable) interleave(disable)
    for(int i=1;i<N;i++){
      float cu=aP[i]*(u[i]+u[i+1]),d2=p[i+1]-2.f*p[i]+p[i-1];
      float sh=4.f*cP*fa(d2); sh=sh<.07f?sh:.07f; // shock sensor: extra diffusion only where the front is steep
      float f=(u[i]-u[i+1])*cC[i]*(1.f+cP*p[i])-cu*(p[i+1]-p[i-1])+(2.4f*cu*cu+(hv[i]>0.f?sh:0.f))*d2
        -hv[i]*(p[i-2]+p[i+2]-4.f*(p[i-1]+p[i+1])+6.f*p[i]);
      float w=(p[i]+f+gt[i]*(a0*z0[i]+a1*z1[i]+a2*z2[i]+a3*z3[i]))*dd[i];
      pn[i]=w; z0[i]+=b0*(w-z0[i]); z1[i]+=b1*(w-z1[i]); z2[i]+=b2*(w-z2[i]); z3[i]+=b3*(w-z3[i]);
    }
  } else {
    #pragma clang loop vectorize(enable) interleave(disable)
    for(int i=1;i<N;i++){
      float cu=aP[i]*(u[i]+u[i+1]),d2=p[i+1]-2.f*p[i]+p[i-1];
      float sh=4.f*cP*fa(d2); sh=sh<.07f?sh:.07f; // shock sensor: extra diffusion only where the front is steep
      float f=(u[i]-u[i+1])*cC[i]*(1.f+cP*p[i])-cu*(p[i+1]-p[i-1])+(2.4f*cu*cu+(hv[i]>0.f?sh:0.f))*d2
        -hv[i]*(p[i-2]+p[i+2]-4.f*(p[i-1]+p[i+1])+6.f*p[i]);
      float w=(p[i]+f+gt[i]*(a0*z0[i]+a1*z1[i]))*dd[i];
      pn[i]=w; z0[i]+=b0*(w-z0[i]); z1[i]+=b1*(w-z1[i]);
    }
  }
}

// finger pads move at control rate; a half-open hole has extra resistance
static void pads(V*s){ float k=s->dt*32.f*s->padK; if(k>.5f)k=.5f;
  for(int j=0;j<s->nh;j++){ s->hs2[j]+=(s->hgT[j]-s->hs2[j])*k; float g=s->hg[j]+=(s->hs2[j]-s->hg[j])*k; if(g>.997f&&s->hgT[j]==1.f)g=1.f;
    float iv=1.f/(1.f+s->hB[j]*(s->hRx[j]+s->hR0[j]*(1.f/(g*g+1e-4f)-.9999f))), m=g<.004f?0.f:1.f; if(g<.004f)iv=0.f;
    s->dIv[j]=(iv-s->hInv[j])*(1.f/32.f); s->dM[j]=(m-s->hm1[j])*(1.f/32.f); s->hQ[j]=s->hRq[j]; s->hIl[j]=1.f/(1.f+s->hRL[j]); } }
__attribute__((noinline)) static float holes(V*s){ int n=(s->nh+3)&~3; float hs=0.f;
  float*restrict U=s->hU,*restrict L=s->hL,*restrict iv=s->hInv,*restrict m=s->hm1; const float*restrict b=s->hB,*restrict rx=s->hRx,*restrict q=s->hQ,*restrict di=s->dIv,*restrict dm=s->dM,*restrict il=s->hIl,*restrict P=s->hp,*restrict rl=s->hRL;
  #pragma clang loop vectorize(enable)
  for(int j=0;j<n;j++){ float w=(U[j]+b[j]*(P[j]+rx[j]*L[j]))*iv[j]*(1.f-q[j]*iv[j]*fa(U[j])/(1.f+q[j]*iv[j]*fa(U[j])))*m[j];
    U[j]=w; L[j]=(L[j]+rl[j]*w)*il[j]*m[j]; hs+=w; iv[j]+=di[j]; m[j]+=dm[j]; }
  return hs; }

static float step(V*s){
  int N=s->N;
  float*p=(s->flip?s->pb:s->pa)+PAD,*pn=(s->flip?s->pa:s->pb)+PAD;
  float*u=(s->flip?s->ub:s->ua)+PAD,*un=(s->flip?s->ua:s->ub)+PAD;
  // ---- flow
  faces(N,s->nbranch,s->cR,s->ak,s->bk,p,u,un,s);
  un[s->jt]/=1.f+s->Rq*fa(un[s->jt]);
  un[s->jv]/=1.f+s->occ;
  // bell: radiation resistance parallel to radiation mass
  { float b=s->c[C_BM][PAD+N],rx=s->radRx; // rx = R/(1+R dt/L), radRL = R dt/L
    float w=(u[N]+b*(p[N-1]+rx*s->uL))/(1.f+b*rx);
    un[N]=w; s->uL=(s->uL+s->radRL*w)/(1.f+s->radRL); }
  un[N+1]=un[N];
  s->pm+=s->dpm; s->fl+=s->dfl;
  float dt=s->dt, p0, meas, slope;
  float B=s->c[C_CC][PAD]*(1.f+s->cP*p[0]);
  if(s->kind==2){ // ---- air jet across the mouth hole; fl scales the inertia of the window (how far the lips cover it)
    float U0=s->pm>0.f?sq(2.f*s->pm/s->rho):0.f, bw=s->jB*s->fl, v=u[0]/s->jSw, src=0.f;
    s->nz+=.25f*(noise(s)-s->nz);
    if(U0>.5f){
      float d=s->jW/(.5f*U0*dt); if(d>MAXJ-3)d=MAXJ-3; int di=(int)d; float fr=d-di;
      float vd=s->jd[(s->jp-di)&(MAXJ-1)]*(1.f-fr)+s->jd[(s->jp-di-1)&(MAXJ-1)]*fr;   // disturbance made one travel time ago
      { float a=s->jSt*U0/s->jh*dt; a=a/(1.f+a); s->jl1+=a*(vd-s->jl1); s->jl2+=a*(s->jl1-s->jl2); vd=s->jl2; } // thick jets do not amplify fast ripples
      float b=s->jbk*s->jh, z=(s->jh/U0*s->jAl*vd-s->jY0)/b+s->jNoise*s->nz;
      float z2=z*z, th=z>3.f?1.f:z<-3.f?-1.f:z*(27.f+z2)/(27.f+9.f*z2);
      float q=b*s->jH*U0*(1.f+th); src=(q-s->jQ)*s->jGain; s->jQ=q;
    } else { src=-s->jQ*s->jGain*.02f; s->jQ*=.98f; }
    s->jp=(s->jp+1)&(MAXJ-1); s->jdc+=150.f*dt*(v-s->jdc); s->jd[s->jp]=v-s->jdc; // only the oscillating part steers the jet
    float w=(u[0]+bw*(src-p[0]+s->jRx*s->jUL))/(1.f+bw*(s->jRx+.5f*s->rho*fa(v)/(.36f*s->jSw))); // edge vortices take energy
    s->jUL=(s->jUL+s->jRL*w)/(1.f+s->jRL); un[0]=w;
    p0=(p[0]+(w-un[1])*B+s->c[C_GT][PAD]*(s->ak[0]*s->zp[0][PAD]+s->ak[1]*s->zp[1][PAD]))*s->c[C_DT][PAD];
    meas=w*1e3f;
  } else {
  float pin=s->pm, Bt=0.f;
  if(s->nt){ // ---- mouth cavity between glottis and lips
    int n=s->nt; float*P=s->tP,*T=s->tU; float g=1.f;
    if(s->vAmp>0.f){ s->vPh+=s->vF*dt; if(s->vPh>1.f)s->vPh-=1.f; float x=s->vPh<.6f?s->vPh/.6f:0.f; g=1.f-s->vAmp+s->vAmp*6.75f*x*x*(1.f-x)*1.6f; }
    T[0]=(T[0]+s->tG*g*(s->pm-P[0]))/(1.f+s->tG*g*s->tRg/(g*g+.01f));
    for(int i=1;i<n;i++)T[i]=(T[i]+s->tM[i]*(P[i-1]-P[i]))*s->tLoss;
    for(int i=0;i<n-1;i++)P[i]+=(T[i]-T[i+1])*s->tC[i];
    pin=P[n-1]+T[n-1]*s->tC[n-1]; Bt=s->tC[n-1];
  }
  float Bc=s->kind==1?B*s->fl:B; // reeds: fl scales the springy volume the lips leave to the reed
  if(s->kind==1){ // ---- reed: pushed shut by the breath, stopped by the lay or the other blade
    float dp=pin-p[0], om=s->rOm, r=om/s->rQ;
    s->rTg-=dt; s->rRest+=((s->rTg>0.f?0.f:s->rH0)-s->rRest)*dt*s->tgK; // the tongue closes the reed softly, then lets go
    float a=om*om*(s->rRest-s->h)-dp*s->rInvMu; if(s->pm<1.f&&s->dpm<=0.f)r*=4.f;
    s->v=(s->v+dt*a)/(1.f+dt*r); s->h+=dt*s->v; if(s->h<0.f){s->h=0.f;if(s->v<0.f)s->v=0.f;}
  } else { // ---- lips (outward striking, one degree of freedom)
    float om=6.2831853f*s->fl, h0=s->fl>1.f?s->h0k/s->fl:0.f;
    float invMu=s->invMu*s->fl; // surface mass density falls as the lips tighten
    float dp=pin-p[0], k2=om*om, r=om/s->Q;
    if(s->h<0.f){k2*=4.f;r*=4.f;} // lips collide: stiffer, more lossy
    float a=dp*invMu-k2*s->h+om*om*h0;
    s->v=(s->v+dt*a)/(1.f+dt*r); s->h+=dt*s->v;
  }
  float h=s->h>0.f?s->h:0.f;
  // ---- flow through the slit, solved implicitly with the pressures on both sides
  float A0=(p[0]-Bc*un[1]+s->c[C_GT][PAD]*(s->ak[0]*s->zp[0][PAD]+s->ak[1]*s->zp[1][PAD]))*s->c[C_DT][PAD];
  Bc*=s->c[C_DT][PAD];
  float kk=s->W*h; kk=kk*kk*2.f/s->rho; float BB=Bc+Bt;
  float D=pin-A0, aD=fa(D);
  float U=.5f*(-kk*BB+sq(kk*kk*BB*BB+4.f*kk*aD)); if(D<0)U=-U;
  // turbulent jet: noise grows with (Re^2 - Re_crit^2)
  { float Re=2.f*fa(U)/(s->W*s->nu), e=Re*Re-1.44e6f; s->nz+=.35f*(noise(s)-s->nz);
    if(e>0.f) U+=U*s->nz*s->turb*e/(e+4.e7f); }
  un[0]=U; if(s->nt)s->tP[s->nt-1]=pin-Bt*U;
  p0=A0+Bc*U; meas=s->kind==1?p0:s->h;
  if(h>s->hmax)s->hmax=h;
  }
  p0+=1e-7f*noise(s); // a breath of thermal noise keeps silent tubes out of slow denormal arithmetic
  if(s->blow>0.f){s->bz+=.3f*(noise(s)-s->bz);p0+=s->blow*s->bz;}
  pn[0]=p0; for(int k=0;k<KB;k++)s->zp[k][PAD]+=s->bk[k]*(p0-s->zp[k][PAD]);
  s->flow+=(un[0]-s->flow)*.0005f;
  // ---- tone holes: short side tubes with their own radiation
  float hs=0.f;
  if(s->nh){ if((s->hc++&31)==0)pads(s); for(int j=0;j<s->nh;j++)s->hp[j]=p[s->hi[j]]; hs=holes(s); }
  // ---- pressure
  p[-1]=p[-2]=p[0]; p[N]=p[N+1]=0.f;
  cells(N,s->nbranch,s->cP,s->ak,s->bk,p,un,pn,s);
  for(int j=0;j<s->nh;j++){int i=s->hi[j]; pn[i]-=s->hU[j]*s->c[C_CC][PAD+i]*s->c[C_DT][PAD+i];}
  s->flip^=1;
  // ---- pitch from the motion of the source
  if(s->kind){s->m1+=s->mf*(meas-s->m1); float o=s->m2; s->m2+=s->mf*(s->m1-s->m2); meas=s->m2; slope=(s->m2-o)/dt;} else slope=s->v;
  s->hm+=(meas-s->hm)*dt*30.f; s->tcross+=dt;
  float d=meas-s->hm;
  if(!s->above&&d>0.f&&slope>0.f){float back=d/(slope+1e-9f); if(back>dt)back=dt; float T=s->tcross-back;
    s->per=(T<.05f&&T>.0002f)?T:0.f; s->tcross=back; s->above=1; s->ncross++; }
  else if(d<0.f&&s->hprev<0.f) s->above=0;
  s->hprev=d;
  if(s->tcross>.06f)s->per=0.f;
  if(s->two){ // every opening radiates by itself and arrives when its path is over
    int q=s->rp=(s->rp+1)&1023; float*L=s->rgL,*R=s->rgR,g; L[(q+s->dEL)&1023]+=un[N]; R[(q+s->dER)&1023]+=un[N];
    if(s->kind==2){g=un[0]*s->w0; L[(q+s->d0L)&1023]-=g; R[(q+s->d0R)&1023]-=g;}
    for(int j=0;j<s->nh;j++)if(s->hm1[j]>0.f){g=s->hU[j]; L[(q+s->dHL[j])&1023]+=g; R[(q+s->dHR[j])&1023]+=g;}
    float a=L[q],b=R[q]; L[q]=R[q]=0.f; float l=(a-s->lastU)*s->outGain; sideR=(b-s->lastR)*s->outGain; s->lastU=a; s->lastR=b; return l; }
  float tot=un[N]+hs-(s->kind==2?un[0]:0.f), rad=(tot-s->lastU)*s->outGain; s->lastU=tot;
  return rad;
}

static float dec(V*s,int l,float a,float b){ // half-band decimator
  float*f=s->fb[l]; int q=s->fp[l]; f[q&63]=a; f[(q+1)&63]=b; q+=2; s->fp[l]=q;
  int c=q-1-(2*hbn-1); float y=.5f*f[c&63];
  for(int k=0;k<hbn;k++){int o=2*k+1; y+=hb[k]*(f[(c-o)&63]+f[(c+o)&63]);}
  return y;
}

// Render n output samples; mouth pressure and lip frequency glide linearly to pm1, fl1.
X void process(int v,int n,float pm1,float fl1){
  V*s=&vs[v]; int os=s->os, m=os?n*os:n/2; if(m<1)m=1;
  s->dpm=(pm1-s->pm)/m; if(s->kind?s->fl<=0.f:s->fl<1.f)s->fl=fl1; s->dfl=(fl1-s->fl)/m;
  for(int i=0;i<n;){
    float y;
    if(os==1){y=step(s);out[i]=y;out[HALF+i]=sideR;scope[i]=(s->flip?s->pb:s->pa)[PAD];i++;}
    else if(os==2){float a=step(s),ar=sideR,b=step(s),br=sideR;out[i]=dec(s,0,a,b);if(s->two)out[HALF+i]=dec(s,2,ar,br);scope[i]=(s->flip?s->pb:s->pa)[PAD];i++;}
    else if(os==4){float a=step(s),ar=sideR,b=step(s),br=sideR,c=step(s),cr=sideR,d=step(s),dr=sideR;out[i]=dec(s,0,dec(s,1,a,b),dec(s,1,c,d));if(s->two)out[HALF+i]=dec(s,2,dec(s,3,ar,br),dec(s,3,cr,dr));scope[i]=(s->flip?s->pb:s->pa)[PAD];i++;}
    else { // half rate: insert zeros and filter
      float x=step(s); float*f=s->fb[0]; int q=s->fp[0];
      for(int z=0;z<2;z++){ f[q&63]=z?0.f:2.f*x; q++; int c=q-1-(2*hbn-1); y=.5f*f[c&63];
        for(int k=0;k<hbn;k++){int o=2*k+1; y+=hb[k]*(f[(c-o)&63]+f[(c+o)&63]);}
        out[i]=y; scope[i]=(s->flip?s->pb:s->pa)[PAD]; i++; }
      s->fp[0]=q;
    }
  }
  s->pm=pm1; s->fl=fl1;
  float a=s->dirA, hs=s->pm>1.f?s->jAir*s->pm*sq(s->pm):0.f;
  for(int i=0;i<n;i++){ // directivity off the bell axis, then remove any drift
    s->d1+=a*(out[i]-s->d1); s->d2+=a*(s->d1-s->d2);
    float x=s->d2,z=0.f; if(hs>0.f){s->ha+=.55f*(noise(s)-s->ha);s->hb_+=.22f*(s->ha-s->hb_);z=(s->ha-s->hb_)*hs;} s->dc1+=.001f*(x-s->dc1); x-=s->dc1; x+=z; out[i]=x;
    float q=fa(x); if(q>s->pk)s->pk=q;
    if(s->two){ s->dR1+=a*(out[HALF+i]-s->dR1); s->dR2+=a*(s->dR1-s->dR2); x=s->dR2; s->dcR+=.001f*(x-s->dcR); out[HALF+i]=x-s->dcR+z; } else out[HALF+i]=x;
  }
}
