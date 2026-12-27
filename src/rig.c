// physic-music engine, part 2: strings on a wooden body, and struck membranes, plates and bars.
// No libc. Compiled together with engine.c (see build.sh).
//
//  Strings   mu u_tt = T u_xx - EI u_xxxx - 2 mu s0 u_t + 2 mu s1 u_txx + bow + finger + pluck + hammer
//            finite differences in space and time; the bridge end moves with the body.
//  Body,     sums of vibration modes q'' + 2 s q' + w^2 q = F phi / m, stepped with the exact recursion.
//  drums,    Membranes stretch when they move (pitch glide), share the air inside the shell and throw the
//  plates    snares off; plates stiffen locally at large amplitude, which feeds the high modes.
#define NR 37        // 13 tracks, the rest for the desks of string sections
#define MAXP 1600
#define PAD 8
#define NSTR 20
#define MB 96
#define MM 2048
#define NO 24
#define MPHI 20000
#define NW 12
#define MAXOUT 2048

typedef struct {
  float u[3][MAXP+2*PAD];
  int c,N,on; float B0,B1,B2,C0,C1,g,T_h,dmp;   // scheme coefficients, bridge force factor, extra damping factor
  float fx,dfx,fg,dfg,soft,fl; int fw;             // finger: position (cells from the nut), pressure, softness, width
  float bx,bN,dbN,bv,dbv,Y,Zt,Kt,th; int stick; // bow: cells from the bridge, force, speed; torsion of the string: impedance, stiffness, angle
  float px,pF,pt,pT; int pw;                    // pluck: position, force, time, duration, width
  float hx,hy,hv,hM,hK; int hon,hp;             // hammer
  float mv;                                     // largest recent motion
} Str;

typedef struct {
  int i0,n,on; float dmp,Kt,Kc,Rc,dv,e;
  int cP,cO; float cB,cW;                       // plate: stiffening points
  int wn,wO,wi,wm_; float wM,wK,wS,wR,wP,ws[NW],wv[NW],wG[NW]; // snares
  float my,mv,mM,mK,mG; int mon,mp;                // mallet
  float bN,dbN,bv,rb,drb,rz;                       // bow or rubbing finger on the edge: force, speed; brush: noise force
  float eps,cap,mi,po;                             // mi: microphone inside the shell, hears the pressure of the enclosed air
} Obj;

typedef struct {
  Str s[NSTR]; int ns;
  float bq[MB],bp[MB],ba[MB],bb[MB],bg[MB],bf[MB],br[MB],bR[MB]; int nb; float wb; // body: state, recursion, force gain, bridge shape, radiation to the left and to the right
  float q[MM],p[MM],a[MM],b[MM],g[MM],ph[MM],r[MM],w2[MM],st[MM],vol[MM],F[MM],cc[MM],dd[MM]; // dd: step of each mode since the last sample, cc: what the spring adds to it. Small numbers, no cancellation
  float phi[MPHI]; Obj o[NO]; int no;
  float dt,dt2,mus,mud,v0,rough; unsigned rng; float nz;
  int os,ms; float m1,m2,mf,hm,hprev,per,tc; int above; float bforce,mono;
  float fb[4][64]; int fp[4]; float dc,pk,lp,lpa,dcR,lpR;
  int alive; float pick;                        // pickup at the bridge instead of a microphone in the room
} Rig;

static Rig rg[NR];
static float hb2[8]={0.3143334f,-0.0946032f,0.0460591f,-0.0237425f,0.0116248f,-0.0050375f,0.0017603f,-0.0003944f};
extern float* outPtr(void); extern float* scopePtr(void);
#define X __attribute__((visibility("default")))
static inline float fa(float x){return __builtin_fabsf(x);}
static inline float sq(float x){return __builtin_sqrtf(x);}

X void rReset(int r){char*b=(char*)&rg[r];for(unsigned i=0;i<sizeof(Rig);i++)b[i]=0;rg[r].rng=77777u+r*7919u;rg[r].os=1;rg[r].lpa=1.f;rg[r].ms=-1;}
X void rSetup(int r,float dt,int os,float mus,float mud,float v0,float rough,float lpa){Rig*R=&rg[r];R->dt=dt;R->dt2=dt*dt;R->os=os;R->mus=mus;R->mud=mud;R->v0=v0;R->rough=rough;R->lpa=lpa;}
X void rPick(int r,float x){rg[r].pick=x;}
X float* rBody(int r,int k){Rig*R=&rg[r];return k==0?R->ba:k==1?R->bb:k==2?R->bg:k==3?R->bf:k==4?R->br:k==5?R->bR:R->bq;}
X void rBodyN(int r,int n){rg[r].nb=n;}
X float* rMode(int r,int k){Rig*R=&rg[r];return k==0?R->a:k==1?R->b:k==2?R->g:k==3?R->ph:k==4?R->r:k==5?R->w2:k==6?R->st:k==7?R->vol:k==8?R->q:k==9?R->p:k==11?R->cc:R->phi;}
X float* sField(int r,int s){Str*S=&rg[r].s[s];return S->u[S->c]+PAD;}
// ---- strings
X void sSet(int r,int s,int N,float B0,float B1,float B2,float C0,float C1,float g,float T_h,float Zt,int clear){
  Str*S=&rg[r].s[s]; if(clear||N!=S->N){for(int k=0;k<3;k++)for(int i=0;i<MAXP+2*PAD;i++)S->u[k][i]=0.f;S->on=0;S->stick=0;S->hon=0;S->pT=0.f;S->bN=0.f;S->dbN=0.f;S->bv=0.f;S->dbv=0.f;}
  S->N=N;S->B0=B0;S->B1=B1;S->B2=B2;S->C0=C0;S->C1=C1;S->g=g;S->T_h=T_h;S->Zt=Zt;S->Y=g/(2.f*rg[r].dt);if(S->dmp==0.f)S->dmp=1.f; if(rg[r].ns<s+1)rg[r].ns=s+1;}
X void sDamp(int r,int s,float d){rg[r].s[s].dmp=d;}
X void sFinger(int r,int s,float x,float g,float soft,float fl,int w,int now,int m){Str*S=&rg[r].s[s];S->soft=soft;S->fl=fl;S->fw=w; if(now){S->fx=x;S->fg=g;S->dfx=S->dfg=0.f;}else{S->dfx=(x-S->fx)/m;S->dfg=(g-S->fg)/m;}}
X void sBow(int r,int s,float x,float N,float v,float Kr,int m){Str*S=&rg[r].s[s];S->bx=x;S->Kt=2.f*S->Zt*Kr;S->dbN=(N-S->bN)/m;S->dbv=(v-S->bv)/m; if(N>0.f)S->on=1;}
X void sPluck(int r,int s,float x,float F,float T,int w){Str*S=&rg[r].s[s];S->px=x;S->pF=F;S->pT=T;S->pt=0.f;S->pw=w;S->on=1;}
X void sHammer(int r,int s,float x,float v,float M,float K,int p){Str*S=&rg[r].s[s];const float*u=S->u[S->c]+PAD;int i=(int)x;S->hx=x;S->hv=v;S->hM=M;S->hK=K;S->hp=p;S->hy=u[i]-1e-6f;S->hon=1;S->on=1;}
X void sOn(int r,int s,int on){rg[r].s[s].on=on;}
X int sIsOn(int r,int s){return rg[r].s[s].on;}
X float sMove(int r,int s){return rg[r].s[s].mv;}
X void rMeas(int r,int s,float a){Rig*R=&rg[r]; if(R->ms!=s){R->per=0.f;R->above=0;} R->ms=s;R->mf=a;}
X float rGet(int r,int k){Rig*R=&rg[r];float x;switch(k){case 0:return R->per>0.f?1.f/R->per:0.f;case 1:return R->tc;case 2:x=R->pk;R->pk=0.f;return x;case 3:return R->bforce;case 4:return (float)R->alive;}return 0.f;}
// ---- struck objects
X void oSet(int r,int o,int i0,int n,float Kt,float Kc,float Rc){Rig*R=&rg[r];Obj*O=&R->o[o];O->i0=i0;O->n=n;O->Kt=Kt;O->Kc=Kc;O->Rc=Rc;O->dv=0.f;O->dmp=1.f;O->cap=1.5f;O->mi=0.f;O->cP=O->wn=0;O->on=0;O->mon=0;for(int i=i0;i<i0+n;i++)R->q[i]=R->p[i]=R->dd[i]=0.f;if(R->no<o+1)R->no=o+1;}
X void oCap(int r,int o,float c,float mi){rg[r].o[o].cap=c;rg[r].o[o].mi=mi;}
X void oPlate(int r,int o,int P,int off,float B,float W){Obj*O=&rg[r].o[o];O->cP=P;O->cO=off;O->cB=B;O->cW=W;}
X void oWires(int r,int o,int n,int off,int i0,int m,float M,float K,float S,float Rr,float P){Obj*O=&rg[r].o[o];O->wn=n;O->wO=off;O->wi=i0;O->wm_=m;O->wM=M;O->wK=K;O->wS=S;O->wR=Rr;O->wP=P;for(int i=0;i<n;i++){O->ws[i]=0.f;O->wv[i]=0.f;const float*h=rg[r].phi+off+i*m;float G=0.f;for(int j=0;j<m;j++)G+=h[j]*h[j]*rg[r].g[i0+j];O->wG[i]=G;}}
X void rRough(int r,float x){rg[r].rough=x;}
// friction on a struck object (bowed cymbal, rubbed drumhead) and the grain of a brush or a match; shape in ph
X void oRub(int r,int o,float N,float v,float g,int m){Rig*R=&rg[r];Obj*O=&R->o[o];O->mG=0.f;for(int i=O->i0;i<O->i0+O->n;i++)O->mG+=R->ph[i]*R->ph[i]*R->g[i];O->dbN=(N-O->bN)/m;O->bv=v;O->drb=(g-O->rb)/m;if(N>0.f||g>0.f){O->on=1;if(O->e<1e-6f)O->e=1e-6f;}}
X void oDamp(int r,int o,float d){rg[r].o[o].dmp=d;}
X void oHit(int r,int o,float v,float M,float K,int p){Rig*R=&rg[r];Obj*O=&R->o[o];float y=0.f;O->mG=0.f;for(int i=O->i0;i<O->i0+O->n;i++){y+=R->ph[i]*R->q[i];O->mG+=R->ph[i]*R->ph[i]*R->g[i];}O->my=y-1e-7f;O->mv=v;O->mM=M;O->mK=K;O->mp=p;O->mon=1;O->on=1;O->e=1.f;}
X float oLevel(int r,int o){return rg[r].o[o].on?rg[r].o[o].e:0.f;}
X int oIsOn(int r,int o){return rg[r].o[o].on;}

static inline float noise(Rig*R){R->rng=R->rng*1664525u+1013904223u;return (float)(int)R->rng*4.6566e-10f;}
// power law with exponents in half steps: p=3 -> x^1.5 (Hertz), 4 -> x^2, 5 -> x^2.5 (felt), 6 -> x^3
static inline float powh(float x,int p){float y=p&1?sq(x):1.f;for(int k=p>>1;k>0;k--)y*=x;return y;}

// contact force at the end of the step: solves d + c K d^p = x for the remaining compression d
static float contact(float x,float c,float K,int p){ float d=x,e=.5f*p; for(int k=0;k<6;k++){float f=K*powh(d,p),r=d+c*f-x; d-=r/(1.f+c*e*f/(d+1e-12f)); if(d<0.f)d=0.f;} return K*powh(d,p); }
__attribute__((noinline)) static void stringStep(int N,float B0,float B1,float B2,float C0,float C1,const float*restrict u,const float*restrict up,float*restrict un){
  #pragma clang loop vectorize(enable) interleave(enable)
  for(int i=1;i<N;i++)un[i]=B0*u[i]+B1*(u[i-1]+u[i+1])+B2*(u[i-2]+u[i+2])+C0*up[i]+C1*(up[i-1]+up[i+1]);
}
static float strStep(Rig*R,Str*S,float wb){ // returns the force on the bridge
  int c=S->c,N=S->N; float*u=S->u[c]+PAD,*up=S->u[(c+2)%3]+PAD,*un=S->u[(c+1)%3]+PAD; float d=S->dmp,d2=d*d;
  u[0]=0.f;u[-1]=-u[1];u[N]=wb;u[N+1]=2.f*wb-u[N-1];
  stringStep(N,S->B0*d,S->B1*d,S->B2*d,S->C0*d2,S->C1*d2,u,up,un);
  // plucking finger or plectrum: pulls, then lets go
  if(S->pT>0.f){ float t=S->pt/S->pT; if(t<1.f){ float F=S->pF*t*t*(3.f-2.f*t)*S->g; int i=(int)S->px,w=S->pw; float a=S->px-i;
      if(w<1){un[i]+=(1.f-a)*F;un[i+1]+=a*F;} else {float f=F/(2*w+1);for(int j=-w;j<=w;j++)if(i+j>0&&i+j<N)un[i+j]+=f;} S->pt+=R->dt; } else S->pT=0.f; }
  if(S->hon){ int i=(int)S->hx; float a=S->hx-i,y=(1.f-a)*un[i]+a*un[i+1],x=S->hy+S->hv*R->dt-y,F=0.f; if(x>0.f){F=contact(x,S->g*((1.f-a)*(1.f-a)+a*a)+R->dt2/S->hM,S->hK,S->hp);}
    S->hv-=F/S->hM*R->dt; S->hy+=S->hv*R->dt; F*=S->g; un[i]+=(1.f-a)*F; un[i+1]+=a*F; if(x<0.f&&S->hv<0.f)S->hon=0; }
  // stopping finger: holds the string at a point between two cells, its flesh absorbs what leaks behind
  S->fx+=S->dfx;S->fg+=S->dfg;
  if(S->fg>.001f&&S->fx>.5f){ int i=(int)S->fx; float a=S->fx-i,g=S->fg*S->soft,v=((1.f-a)*un[i]+a*un[i+1])/((1.f-a)*(1.f-a)+a*a)*g;
    un[i]-=(1.f-a)*v;un[i+1]-=a*v; for(int j=i-1;j>0&&j>=i-S->fw;j--)un[j]*=1.f-S->fl*S->fg; }
  // bow hair: rosin sticks, then slips
  S->bN+=S->dbN;S->bv+=S->dbv;
  if(S->bN>1e-4f){ float x=N-S->bx; int i=(int)x; float a=x-i,wj=(1.f-a)*(1.f-a)+a*a; R->nz+=.3f*(noise(R)-R->nz);
    float Fn=S->bN*(1.f+R->rough*R->nz),tD=1.f/(2.f*S->Zt+S->Kt*R->dt),Y=S->Y*wj+tD; float vs=((1.f-a)*(un[i]-up[i])+a*(un[i+1]-up[i+1]))/(2.f*R->dt),V0=vs-S->Kt*S->th*tD-S->bv,A0=fa(V0),F;
    float Fs=A0/Y; int slip=1; float x1=0.f;
    if(S->stick&&Fs<=R->mus*Fn)slip=0;
    else { float A=A0-Y*Fn*R->mud,q=A-R->v0,D=q*q+4.f*(A*R->v0-Y*Fn*(R->mus-R->mud)*R->v0); if(D<0.f)slip=0; else {x1=.5f*(q+sq(D)); if(x1<=0.f)slip=0;} if(!slip&&Fs>R->mus*Fn){slip=1;x1=1e-6f;} }
    if(slip)F=(A0-x1)/Y; else F=Fs; S->stick=!slip; if(V0>0.f)F=-F; S->th+=(F-S->Kt*S->th)*tD*R->dt; R->bforce+=(F-R->bforce)*.002f;
    F*=S->g; un[i]+=(1.f-a)*F; un[i+1]+=a*F; }
  float f=S->T_h*(un[N-1]-wb); float m=fa(un[N-1]-u[N-1])+fa(un[N>>1]-u[N>>1])+fa(un[N/3]-u[N/3]); if(m>S->mv)S->mv=m;
  S->c=(c+1)%3; return f;
}
__attribute__((noinline)) static void bodyStep(Rig*R,float F,float*w,float*out,float*outR){int n=(R->nb+3)&~3;float s=0.f,o=0.f,t=0.f;
  float*restrict q=R->bq,*restrict p=R->bp; const float*restrict a=R->ba,*restrict b=R->bb,*restrict g=R->bg,*restrict f=R->bf,*restrict r=R->br,*restrict rr=R->bR;
  #pragma clang loop vectorize(enable)
  for(int i=0;i<n;i++){float x=a[i]*q[i]-b[i]*p[i]+g[i]*F; float y=x-2.f*q[i]+p[i]; o+=r[i]*y; t+=rr[i]*y; p[i]=q[i]; q[i]=x; s+=f[i]*x;}
  *w=s;*out=o;*outR=t;}
__attribute__((noinline)) static float dot(const float*restrict a,const float*restrict b,int n){float s=0.f;
  #pragma clang loop vectorize(enable)
  for(int i=0;i<n;i++)s+=a[i]*b[i]; return s;}
__attribute__((noinline)) static void axpy(float*restrict y,const float*restrict x,float k,int n){
  #pragma clang loop vectorize(enable)
  for(int i=0;i<n;i++)y[i]+=k*x[i];}
__attribute__((noinline)) static float dot3(const float*restrict s,const float*restrict q,int n){float e=0.f;
  #pragma clang loop vectorize(enable)
  for(int i=0;i<n;i++)e+=s[i]*q[i]*q[i]; return e;}
__attribute__((noinline)) static float modes(Rig*R,int i0,int n,float d,float eps){float o=0.f,d2=d*d,k=d-1.f,d1=d+1.f;
  float*restrict q=R->q+i0,*restrict p=R->p+i0,*restrict F=R->F+i0,*restrict v=R->dd+i0; const float*restrict c=R->cc+i0; const float*restrict a=R->a+i0,*restrict b=R->b+i0,*restrict g=R->g+i0,*restrict r=R->r+i0,*restrict w=R->w2+i0;
  #pragma clang loop vectorize(enable)
  for(int i=0;i<n;i++){float x=(c[i]+k*(a[i]-b[i]*d1)-eps*w[i])*q[i]+b[i]*d2*v[i]+g[i]*F[i]; o+=r[i]*(x-v[i]); p[i]=q[i]; q[i]+=x; v[i]=x; F[i]=0.f;}
  return o;}
__attribute__((noinline)) static float predict(Rig*R,int i0,int n,float d){float o=0.f,d2=d*d;const float*restrict q=R->q+i0,*restrict p=R->p+i0,*restrict a=R->a+i0,*restrict b=R->b+i0,*restrict h=R->ph+i0;
  #pragma clang loop vectorize(enable)
  for(int i=0;i<n;i++)o+=h[i]*(a[i]*d*q[i]-b[i]*d2*p[i]); return o;}
static float objStep(Rig*R,Obj*O){
  int i0=O->i0,n=O->n; float*q=R->q+i0,*F=R->F+i0;
  if(O->mon){ float y=predict(R,i0,n,O->dmp),x=O->my+O->mv*R->dt-y,f=0.f; if(x>0.f)f=contact(x,O->mG+R->dt2/O->mM,O->mK,O->mp); O->mv-=f/O->mM*R->dt; O->my+=O->mv*R->dt; if(f>0.f)axpy(F,R->ph+i0,f,n); if(x<0.f&&O->mv<0.f)O->mon=0; }
  O->bN+=O->dbN;O->rb+=O->drb;
  if(O->bN>1e-4f){ float y=predict(R,i0,n,O->dmp)-dot(R->ph+i0,q,n),Y=O->mG/R->dt,V0=y/R->dt-O->bv,A=fa(V0),Fn=O->bN,f; R->nz+=.3f*(noise(R)-R->nz);Fn*=1.f+R->rough*R->nz;
    float As=A-Y*Fn*R->mud,z=As-R->v0,D=z*z+4.f*(As*R->v0-Y*Fn*(R->mus-R->mud)*R->v0),x1=D<0.f?0.f:.5f*(z+sq(D)); if(x1<=0.f)f=A/Y;else f=(A-x1)/Y; if(f>R->mus*Fn)f=R->mus*Fn; axpy(F,R->ph+i0,V0>0.f?-f:f,n); }
  if(O->rb>1e-6f){ float z=noise(R); z=z*z*z; O->rz+=.5f*(z-O->rz); axpy(F,R->ph+i0,O->rb*(z-O->rz),n); }
  float eps=0.f,in=0.f; if(O->Kt!=0.f){eps=O->Kt*dot3(R->st+i0,q,n); if(eps>O->cap)eps=O->cap; if(eps<-.5f)eps=-.5f;} O->eps=eps;
  if(O->Kc>0.f){float dv=dot(R->vol+i0,q,n); axpy(F,R->vol+i0,-O->Kc*dv-O->Rc*(dv-O->dv)/R->dt,n);O->dv=dv;in=O->mi*O->Kc*dv;} // enclosed air as a spring, radiated sound as a brake
  if(O->cP&&O->e>1e-6f) for(int k=0;k<O->cP;k++){const float*h=R->phi+O->cO+k*n;float w=dot(h,q,n); if(fa(w)<O->cW*.0005f)continue; float z=w/O->cW; axpy(F,h,-O->cB*w*w*w/(1.f+z*z),n);}
  if(O->wn){ static float qf[256]; int m=O->wm_,wi=O->wi; // free motion of the lower head at the end of this step, then each snare wire against it
    for(int i=0;i<m;i++)qf[i]=R->a[wi+i]*O->dmp*R->q[wi+i]-R->b[wi+i]*O->dmp*O->dmp*R->p[wi+i]+R->g[wi+i]*R->F[wi+i];
    for(int k=0;k<O->wn;k++){const float*h=R->phi+O->wO+k*m; float vf=O->wv[k]-(O->wS*(O->ws[k]+O->wP)+O->wR*O->wv[k])/O->wM*R->dt,x=dot(h,qf,m)-(O->ws[k]+vf*R->dt),f=0.f; if(x>0.f)f=x/(1.f/O->wK+O->wG[k]+R->dt2/O->wM);
      O->wv[k]=vf+f/O->wM*R->dt; O->ws[k]+=O->wv[k]*R->dt; f-=O->wS*O->wP; axpy(R->F+wi,h,-f,m); for(int i=0;i<m;i++)qf[i]-=R->g[wi+i]*h[i]*f; } } // each wire sees what the others just did
  return in+modes(R,i0,n,O->dmp,eps);
}
static float sideR2;
static float rstep(Rig*R){
  float F=0.f,o=0.f,o2=0.f,w=R->wb,mf=0.f;
  for(int s=0;s<R->ns;s++)if(R->s[s].on){float f=strStep(R,&R->s[s],w);F+=f;if(s==R->ms)mf=f;}
  if(R->nb){bodyStep(R,F,&R->wb,&o,&o2);} if(R->pick>0.f)o=o2=F*R->pick;
  for(int k=0;k<R->no;k++)if(R->o[k].on){float y=objStep(R,&R->o[k]);o+=y;o2+=y;}
  if(R->ms>=0){ // pitch of the string being played
    float dt=R->dt,ol=R->m2; R->m1+=R->mf*(mf-R->m1);R->m2+=R->mf*(R->m1-R->m2);float sl=(R->m2-ol)/dt; R->hm+=(R->m2-R->hm)*dt*30.f;R->tc+=dt; float d=R->m2-R->hm;
    if(!R->above&&d>0.f&&sl>0.f){float bk=d/(sl+1e-9f);if(bk>dt)bk=dt;float T=R->tc-bk;R->per=(T<.05f&&T>.0002f)?T:0.f;R->tc=bk;R->above=1;}else if(d<0.f&&R->hprev<0.f)R->above=0; R->hprev=d; if(R->tc>.06f)R->per=0.f; }
  sideR2=o2; return o;
}
static float dec2(Rig*R,int l,float a,float b){float*f=R->fb[l];int q=R->fp[l];f[q&63]=a;f[(q+1)&63]=b;q+=2;R->fp[l]=q;int c=q-1-15;float y=.5f*f[c&63];for(int k=0;k<8;k++){int o=2*k+1;y+=hb2[k]*(f[(c-o)&63]+f[(c+o)&63]);}return y;}
X void rProcess(int r,int n){
  Rig*R=&rg[r]; float*out=outPtr(); int os=R->os;
  for(int s=0;s<R->ns;s++)R->s[s].mv=0.f;
  for(int i=0;i<n;i++){float y,z; if(os==1){y=rstep(R);z=sideR2;}else if(os==2){float a=rstep(R),ar=sideR2,b=rstep(R);y=dec2(R,0,a,b);z=dec2(R,2,ar,sideR2);}else{float a=rstep(R),ar=sideR2,b=rstep(R),br=sideR2,c=rstep(R),cr=sideR2,d=rstep(R),dr=sideR2;y=dec2(R,0,dec2(R,1,a,b),dec2(R,1,c,d));z=dec2(R,2,dec2(R,3,ar,br),dec2(R,3,cr,dr));}
    R->lp+=R->lpa*(y-R->lp);y=R->lp;R->dc+=.0008f*(y-R->dc);y-=R->dc;out[i]=y;R->lpR+=R->lpa*(z-R->lpR);z=R->lpR;R->dcR+=.0008f*(z-R->dcR);out[1024+i]=z-R->dcR;float q=fa(y);if(q>R->pk)R->pk=q;}
  R->alive=0; float th=2e-9f/os;
  for(int s=0;s<R->ns;s++){Str*S=&R->s[s];S->dbN=S->dbv=S->dfx=S->dfg=0.f; if(S->on==1&&S->mv<th&&S->bN<1e-3f&&!S->hon&&S->pT<=0.f){S->on=0;for(int k=0;k<3;k++)for(int i=0;i<S->N+2*PAD;i++)S->u[k][i]=0.f;} if(S->on)R->alive++;}
  for(int k=0;k<R->no;k++){Obj*O=&R->o[k];if(!O->on)continue;float e=0.f,*q=R->q+O->i0,*p=R->p+O->i0,*v=R->dd+O->i0;for(int i=0;i<O->n;i++){if(fa(q[i])<1e-16f&&fa(v[i])<1e-16f)q[i]=p[i]=v[i]=0.f; /* a millionth of an atom: rest. Numbers near zero slow processors down a lot */ float d=q[i]-p[i];e+=d*d/(R->g[O->i0+i]+1e-30f);} O->e=e; // kinetic energy in joule (x2)
    O->dbN=O->drb=0.f; if(e<1e-13f&&!O->mon&&O->bN<1e-4f&&O->rb<1e-6f){O->on=0;for(int i=0;i<O->n;i++)q[i]=p[i]=R->dd[O->i0+i]=0.f;for(int i=0;i<O->wn;i++)O->ws[i]=O->wv[i]=0.f;}else R->alive++;}
}
