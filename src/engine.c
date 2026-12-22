// Blechphysik engine: lips + bore, 1-D nonlinear finite-difference time-domain simulation.
// No libc. Build: see build.sh
//
//  Cells i = 0..N-1 carry pressure p[i]; faces j = 0..N carry volume flow U[j].
//  U[0] is the flow through the lips, U[N] the flow out of the bell.
//    dU/dt = (S/rho)(-dp/dx)(1 - p/(gamma P0)) - S d(u^2/2)/dx - viscous boundary layer
//    dp/dt = -(rho c^2/S) dU/dx (1 + p/P0)     - u dp/dx       - thermal boundary layer
//  The sqrt(j w) boundary-layer operators are sums of KB first-order relaxation branches.
#define MAXN 2600
#define PAD 8
#define NV 10
#define KB 4
#define MAXOUT 2048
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
  float occ;                // valve occlusion (linear resistance, already * dt/M)
  float radRx,radRL,uL;     // bell radiation (R parallel L)
  float outGain;
  // lips
  float h,v,invMu,Q,W,h0k;
  float pm,fl,dpm,dfl;
  float turb; unsigned rng; float nz;
  // measurement
  float hm; int above; float per,tcross; float hprev; int ncross;
  float hmax,hmin,flow,pk;
  float d1,d2,dirA;         // off-axis low-pass
  float dc1,dc2;
  float fb[2][64]; int fp[2];
  float lastU;
  int os;                   // 1,2,4 = oversampling, 0 = half rate
} V;

static V vs[NV];
static float out[MAXOUT] __attribute__((aligned(16)));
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
  s->rng=22222u+v*7919u; s->os=1; s->fl=s->dfl=0; s->nbranch=KB;
}
X void setBore(int v,int N,int jt,int jv,float Rq,float radRx,float radRL){
  V*s=&vs[v]; s->N=N;s->jt=jt;s->jv=jv;s->Rq=Rq;s->radRx=radRx;s->radRL=radRL;
}
X void setAir(int v,float dt,float rho,float nu,float gP0,float P0,float gain,int os,int nb){
  V*s=&vs[v]; s->dt=dt;s->rho=rho;s->nu=nu;s->cR=.5f/gP0;s->cP=1.f/P0;s->outGain=gain;s->os=os;s->nbranch=nb;
}
X void setLip(int v,float invMu,float Q,float W,float h0k,float turb,float dirA){
  V*s=&vs[v]; s->invMu=invMu;s->Q=Q;s->W=W;s->h0k=h0k;s->turb=turb;s->dirA=dirA;
}
// tongue release: the attack starts from closed lips
X void tongue(int v){V*s=&vs[v]; s->h=0.f; s->v=0.f; s->hprev=0.f; s->above=0; s->per=0.f;}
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
X void changeLoop(int v,int nOld,int nNew){
  V*s=&vs[v]; int e=s->N+1;
  float*p=(s->flip?s->pb:s->pa)+PAD,*u=(s->flip?s->ub:s->ua)+PAD;
  remap(p,s->jv,nOld,nNew,e); remap(u,s->jv,nOld,nNew,e);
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
  // ---- lips (outward striking, one degree of freedom)
  s->pm+=s->dpm; s->fl+=s->dfl;
  float om=6.2831853f*s->fl, dt=s->dt, h0=s->fl>1.f?s->h0k/s->fl:0.f;
  float invMu=s->invMu*s->fl; // surface mass density falls as the lips tighten
  float dp=s->pm-p[0], k2=om*om, r=om/s->Q, ex=0.f;
  if(s->h<0.f){k2*=4.f;r*=4.f;ex=-3.f*om*om*h0;} // lips collide: stiffer, more lossy, same rest force
  float a=dp*invMu-k2*s->h+om*om*h0;(void)ex;
  s->v=(s->v+dt*a)/(1.f+dt*r); s->h+=dt*s->v;
  float h=s->h>0.f?s->h:0.f;
  // ---- jet through the lips, solved implicitly with the cup pressure
  float B=s->c[C_CC][PAD]*(1.f+s->cP*p[0]);
  float A0=(p[0]-B*un[1]+s->c[C_GT][PAD]*(s->ak[0]*s->zp[0][PAD]+s->ak[1]*s->zp[1][PAD]))*s->c[C_DT][PAD];
  B*=s->c[C_DT][PAD];
  float kk=s->W*h; kk=kk*kk*2.f/s->rho;
  float D=s->pm-A0, aD=fa(D);
  float U=.5f*(-kk*B+sq(kk*kk*B*B+4.f*kk*aD)); if(D<0)U=-U;
  // turbulent jet: noise grows with (Re^2 - Re_crit^2)
  { float Re=2.f*fa(U)/(s->W*s->nu), e=Re*Re-1.44e6f; s->nz+=.35f*(noise(s)-s->nz);
    if(e>0.f) U+=U*s->nz*s->turb*e/(e+4.e7f); }
  un[0]=U;
  float p0=A0+B*U; pn[0]=p0; for(int k=0;k<KB;k++)s->zp[k][PAD]+=s->bk[k]*(p0-s->zp[k][PAD]);
  s->flow+=(U-s->flow)*.0005f;
  // ---- pressure
  p[-1]=p[-2]=p[0]; p[N]=p[N+1]=0.f;
  cells(N,s->nbranch,s->cP,s->ak,s->bk,p,un,pn,s);
  s->flip^=1;
  // ---- pitch from lip motion
  s->hm+=(s->h-s->hm)*dt*30.f; s->tcross+=dt;
  float d=s->h-s->hm;
  if(!s->above&&d>0.f&&s->v>0.f){float back=d/(s->v+1e-9f); if(back>dt)back=dt; float T=s->tcross-back;
    s->per=(T<.05f&&T>.0004f)?T:0.f; s->tcross=back; s->above=1; s->ncross++; }
  else if(d<0.f&&s->hprev<0.f) s->above=0;
  s->hprev=d;
  if(s->tcross>.06f)s->per=0.f;
  if(h>s->hmax)s->hmax=h;
  float rad=(un[N]-s->lastU)*s->outGain; s->lastU=un[N];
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
  s->dpm=(pm1-s->pm)/m; if(s->fl<1.f)s->fl=fl1; s->dfl=(fl1-s->fl)/m;
  for(int i=0;i<n;){
    float y;
    if(os==1){y=step(s);out[i]=y;scope[i]=(s->flip?s->pb:s->pa)[PAD];i++;}
    else if(os==2){float a=step(s),b=step(s);out[i]=dec(s,0,a,b);scope[i]=(s->flip?s->pb:s->pa)[PAD];i++;}
    else if(os==4){float a=step(s),b=step(s),c=step(s),d=step(s);out[i]=dec(s,0,dec(s,1,a,b),dec(s,1,c,d));scope[i]=(s->flip?s->pb:s->pa)[PAD];i++;}
    else { // half rate: insert zeros and filter
      float x=step(s); float*f=s->fb[0]; int q=s->fp[0];
      for(int z=0;z<2;z++){ f[q&63]=z?0.f:2.f*x; q++; int c=q-1-(2*hbn-1); y=.5f*f[c&63];
        for(int k=0;k<hbn;k++){int o=2*k+1; y+=hb[k]*(f[(c-o)&63]+f[(c+o)&63]);}
        out[i]=y; scope[i]=(s->flip?s->pb:s->pa)[PAD]; i++; }
      s->fp[0]=q;
    }
  }
  s->pm=pm1; s->fl=fl1;
  float a=s->dirA;
  for(int i=0;i<n;i++){ // directivity off the bell axis, then remove any drift
    s->d1+=a*(out[i]-s->d1); s->d2+=a*(s->d1-s->d2);
    float x=s->d2; s->dc1+=.001f*(x-s->dc1); x-=s->dc1; out[i]=x;
    float q=fa(x); if(q>s->pk)s->pk=q;
  }
}
