// Singers. Lung pressure drives two coupled masses per vocal cord (after Ishizaka and Flanagan, in the reduced form of Steinecke and Herzel).
// The air they let through enters a tube whose cross-section is set by throat, tongue, teeth and lips, with the nose as a side branch.
// Every unit is SI unless a name ends in c (centimetres or square centimetres).
#define X __attribute__((visibility("default")))
#define NS 40
#define MT 112
#define MN 64
#define RHO 1.14f
#define NU 1.65e-5f
float *outPtr(void);
static inline float sq(float x){return __builtin_sqrtf(x);}
static inline float fa(float x){return x<0?-x:x;}
static inline float mn(float a,float b){return a<b?a:b;}
static inline float mx(float a,float b){return a>b?a:b;}
static float ex(float x){ if(x<-20.f)return 0; if(x>12.f)x=12.f; float y=1.f+x/256.f; y*=y;y*=y;y*=y;y*=y;y*=y;y*=y;y*=y;y*=y; return y; }
typedef struct {
  int on,n,nn,nv,os,flip; float dt,dx,c; unsigned rs;
  float l,d1,d2,m1,m2,k1,k2,kc,r1,r2; // the vocal cords of this person
  float x1,v1,x2,v2,U,Ulp,amin;
  float ps,psT,Q,QT,a0,a0T,ch,chT,rough,rj,rjT; int rjn;
  // tube
  float R[2][MT],L[2][MT],A[MT],AT[MT],B[MT],gd[MT],r[MT],dr[MT],qa,qb,dqa,dqb; int fresh; float loss[MT];
  float NR[2][MN],NL[2][MN],Nr[MN],NA[MN]; float vel,velT;
  int kc_,k1_,kt,mv; float sm,zip,wk,q1a,q1b,da1,db1; float rcl,ncl,tee; // tightest place, teeth
  float lg0,lg1,lg2,lz,ng0,ng1,ng2,nz,Zl,Zn; float ulp,unp,wall,wall2;
  float hd,hk; float nk,ng,h0; // noise: filter step, level per sample
  float va,vb; float epl,phw; // length of the narrow tube above the cords (cm), widening of the lower throat
  float len,ratio,epi,wid,ext,extT; // body; ext: length of the lips beyond the last slice (m)
  float mean,per,tl,prev,clk; int nc; float h1,h2,h3,h4,dc,asp,dps,dQ,da0,dch,dvel,g0,g1,g2,zl,dg0,dg1,dg2,dzl;
  float dec[16]; float pk,cpl;
  float th,thT,dth,moist,shim,shT,flowin; // thickness of the cords that takes part, moisture
  float T[MT],P[4][MT],llT,lyT,ll4[4],ly4[4]; // the body: goal, the four soft steps, lips forward, voice box down
  float vis,Uw[3],xw[3],Mw,Rw,Kw; int kw[3]; float wrad;   // soft walls
  int kp,pl,pi; float Vp,pfr,pb[32],pin,spm; float inj;      // the two pockets beside the voice box
} S;
static S ss[NS] __attribute__((aligned(16)));
static inline float noise(S*s){ s->rs=s->rs*1664525u+1013904223u; return (int)s->rs*(1.f/2147483648.f); }
static inline float gn(S*s){ return (noise(s)+noise(s)+noise(s)); }

// Shape of the throat and mouth in square centimetres. x runs from the vocal cords to the lips.
// The body: tongue, throat, jaw and lips as one soft mass that flows from posture to posture.
// 0 tx, 1 td: place and degree of the tongue body; 2 jaw; 3 la: lip opening; 4 ll: how far the lips are pushed forward (cm); 5 ly: how far the voice box is lowered (cm); 6 ep: width of the narrow tube
// Closures on top of it, made by tongue tip, back of the tongue, lips and teeth:
// 7 lc: opening left by the lips; 8 ta, 9 tp: opening at the tongue tip and its distance from the teeth; 10 ba, 11 bp: opening under the back of the tongue and its place; 12 th: gap between the teeth
static float artb[16];
X float *huArtPtr(void){return artb;}
static int scope_; X void huScope(int v){scope_=v;} // for tests: the right channel carries the air flow through the cords
// the posture in artb becomes the goal of the body; w<1 pulls the goal only part of the way, which is how a consonant bends the vowel around it
X void huBody(int v,float w){
  S*s=&ss[v]; const float*p=artb; float tx=p[0],td=p[1],jaw=p[2],la=p[3],ll=p[4],ly=p[5],ep=p[6];
  float L0=s->len,L=L0+ll+ly; int n=s->n; float h=L/n, Lp=L0*s->ratio+ly, xL=L-1.1f-ll;
  for(int k=0;k<n;k++){ float x=(k+.5f)*h, u=x<Lp?.5f*x/Lp:.5f+.5f*(x-Lp)/(L-ll-Lp); if(u>1.f)u=1.f;
    float a=3.2f+1.0f*ex(-((u-.30f)/.13f)*((u-.30f)/.13f))+.9f*ex(-((u-.80f)/.14f)*((u-.80f)/.14f));
    float g=(u-tx)/.155f, o=(u-(tx>.5f?tx-.42f:tx+.42f))/.20f;
    float e=-td*ex(-g*g)+.52f*td*ex(-o*o); float f=(u-.55f)/.45f; if(f>0)e+=jaw*f*(1.25f-.5f*f);
    a*=ex(e)*s->wid;
    // the narrow tube right above the vocal cords
    float ze=(x-s->epl-ly*.4f)/.5f; {float uu=(x-s->epl-1.8f*L0/17.5f)/(1.9f*L0/17.5f); a*=1.f+s->phw*ex(-uu*uu);} if(ze<1.f){float w1=ze<-1.f?0.f:.5f+.5f*ze; w1=w1*w1*(3.f-2.f*w1); a=s->epi*ep*s->wid*(1.f-w1)+a*w1;}
    if(x<.5f)a=mn(a,.45f*s->wid+x*1.0f*s->wid);
    if(x>xL+.25f){ float q=mn(1.f,(x-xL-.25f)/.5f); a=a*(1.f-q)+la*q; }
    s->T[k]+=w*(sq(a)-s->T[k]); }
  s->llT+=w*(ll-s->llT); s->lyT+=w*(ly-s->lyT);
}
// flesh has mass and follows its goal in four soft steps; the lips and the front of the tongue are quicker than the throat. k: share of the way per step, 1 jumps
X void huMove(int v,float k){
  S*s=&ss[v]; int n=s->n; for(int i=0;i<n;i++){ float q=k*(.72f+.5f*i/n); if(q>1.f||k>=1.f)q=1.f; float a=s->T[i]; for(int j=0;j<4;j++){s->P[j][i]+=q*(a-s->P[j][i]); a=s->P[j][i];} }
  float a=s->llT,b=s->lyT,q=mn(1.f,k); for(int j=0;j<4;j++){s->ll4[j]+=q*(a-s->ll4[j]);a=s->ll4[j];s->ly4[j]+=.8f*q*(b-s->ly4[j]);if(k>=1.f)s->ly4[j]=b;b=s->ly4[j];}
}
X int huShape(int v){ // the body as it is now, with the closures
  S*s=&ss[v]; float*A=s->AT; const float*p=artb; float ll=s->ll4[3],ly=s->ly4[3],lc=p[7],ta=p[8],tp=p[9],ba=p[10],bp=p[11],th=p[12];
  // when lips move forward the tube really gets longer: stretch the cell grid instead of adding cells while singing
  float dx=s->dx*100.f,L=s->len+ll+ly; int n=s->n; float h=L/n,xL=L-1.1f-ll,xT=xL-.35f; s->extT=(L-n*dx)*.01f;
  for(int k=0;k<n;k++){ float x=(k+.5f)*h,a=s->P[3][k]*s->P[3][k];
    float q; q=mx(0.f,fa(x-(xT-tp))-.5f*h)/.62f; a=mn(a,ta+4.2f*q*q); q=mx(0.f,fa(x-bp*(L-ll))-.5f*h)/.85f; a=mn(a,ba+3.4f*q*q);
    if(fa(x-xL)<h*.5f+.12f)a=mn(a,th*2.6f);
    if(x>xL+.25f&&lc<8.f){ float w=mn(1.f,(x-xL-.25f)/.5f),z=mn(a,lc); a=a*(1.f-w)+z*w; }
    A[k]=mx(a,.0004f); }
  return n;
}
X float huExt(int v){return ss[v].extT;}
X float *huArea(int v,int w){ return w?ss[v].AT:ss[v].A; }

static void glue(S*s,int steps){ // reflections between neighbouring slices, lips, nostrils; the shape changes smoothly from sample to sample
  int n=s->n; float*A=s->A,iv=steps>0?1.f/steps:0.f; if(steps>0)for(int k=0;k<n-1;k++)s->dr[k]=((A[k]-A[k+1])/(A[k]+A[k+1])-s->r[k])*iv; else for(int k=0;k<n-1;k++){s->r[k]=(A[k]-A[k+1])/(A[k]+A[k+1]);s->dr[k]=0;}
  // openings radiate into the room: a small piston in a wall
  float a=sq(A[n-1]*1e-4f/3.14159f),e0=8.f*a/(3.f*3.14159f),e1=mx(.3f*e0,e0+s->ext),g=2.f*e1/s->c/s->dt,R=1.441f*(e1/e0)*(e1/e0),d=g*(R+1.f)+R; s->lg0=(g*(R-1.f)-R)/d; s->lg1=(-g*(R-1.f)-R)/d; s->lg2=(-g*(R+1.f)+R)/d; s->Zl=RHO*s->c/(A[n-1]*1e-4f);
  if(steps<=0){s->g0=s->lg0;s->g1=s->lg1;s->g2=s->lg2;s->zl=s->Zl;} s->dg0=(s->lg0-s->g0)*iv; s->dg1=(s->lg1-s->g1)*iv; s->dg2=(s->lg2-s->g2)*iv; s->dzl=(s->Zl-s->zl)*iv;
  // the tightest place between tongue and lips resists the flow and makes it turbulent
  int b=n*45/100,m=b; for(int k=b;k<n;k++)if(A[k]<A[m])m=k; float am_=A[m]; if(m>n-2)m=n-2; if(m<1)m=1; if(s->kc_>0&&s->kc_<n-1){ float ak=mn(A[s->kc_],A[s->kc_+1]); if(am_>.75f*ak)m=s->kc_; } if(m!=s->kc_&&steps>0){s->k1_=s->kc_;s->wk=0.f;} s->kc_=m; if(steps<=0){s->k1_=m;s->wk=1.f;} s->q1a=s->B[s->k1_]; s->q1b=s->B[s->k1_+1]; s->da1=(A[s->k1_]-s->q1a)*iv; s->db1=(A[s->k1_+1]-s->q1b)*iv; if(steps<=0)for(int k=0;k<n;k++)s->B[k]=A[k];
  // a slice that opens or closes keeps the air flowing through it: the flow is what carries on, not the wave
  s->mv=0; for(int k=0;k<n;k++){ float e=(s->B[k]-A[k])/(s->B[k]+A[k])*iv; if(e>0)e=0; s->gd[k]=e; if(e>2e-6f||e<-2e-6f)s->mv=1; }
  s->qa=s->B[m]; s->qb=s->B[m+1]; s->dqa=(A[m]-s->qa)*iv; s->dqb=(A[m+1]-s->qb)*iv; for(int k=0;k<n;k++)s->B[k]=A[k];
}
// person: tract length c, share of the throat, width of the narrow larynx tube c2, width of the tract, length of the vocal cords (m), thickness factor
static inline float sq2(float a){return a*a;}
// how gradually the cords close along their length (cm2): small for a trained, firm voice, large for a soft one
X void huZip(int v,float z){S*s=&ss[v];s->zip=z*1e-4f*sq2(s->l/.014f);}
X void huInit(int v,float fs,int os,float cs,float len,float ratio,float epi,float wid,float lf,float thick,int seed){
  S*s=&ss[v]; unsigned char*z=(unsigned char*)s; for(unsigned i=0;i<sizeof(S);i++)z[i]=0;
  s->os=os; s->dt=1.f/(fs*os); s->c=cs; s->vis=.025f*os; s->dx=cs*s->dt*(1.f+s->vis); s->len=len; s->ratio=ratio; s->epi=epi; s->wid=wid; s->rs=seed*7919u+17u; s->on=1; s->epl=1.7f*len/17.5f; s->phw=0; s->nk=1.f-ex(-6.2832f*1900.f*s->dt); s->ng=os>1?1.41f:1.f; s->hk=1.f-ex(-6.2832f*900.f*17.5f/len/fs);
  float q=lf/.014f; s->l=lf; s->d1=.0025f*q*thick; s->d2=.0005f*q*thick; s->m1=1.25e-4f*q*q*q*thick; s->m2=.25e-4f*q*q*q*thick; s->k1=80.f*q*thick; s->k2=8.f*q*thick; s->kc=25.f*q*thick; s->r1=s->r2=.02f*q*q*thick;
  s->cpl=.45f; s->zip=.012e-4f*q*q; s->Q=s->QT=1.f; s->a0=s->a0T=.1e-4f; s->n=(int)((len+.35f)/(s->dx*100.f)+.5f); s->nv=(int)(s->n*.50f);
  // the nose: about 11 cm from the soft palate to the nostrils
  static const float N[12]={1.2f,1.9f,3.6f,5.2f,5.6f,5.0f,4.2f,3.6f,3.0f,2.6f,2.1f,1.6f}; float Ln=11.4f*len/17.5f; s->nn=(int)(Ln/(cs*s->dt*100.f)+.5f); if(s->nn>MN-2)s->nn=MN-2;
  for(int k=0;k<s->nn;k++){ float t=(k+.5f)/s->nn*11.f; int i=(int)t; if(i>10)i=10; s->NA[k]=(N[i]+(N[i+1]-N[i])*(t-i))*wid; } for(int k=0;k<s->nn-1;k++)s->Nr[k]=(s->NA[k]-s->NA[k+1])/(s->NA[k]+s->NA[k+1]);
  { float A=s->NA[s->nn-1]*1e-4f,a=sq(A/3.14159f),g=2.f*8.f*a/(3.f*3.14159f*cs)/s->dt,R=1.441f,d=g*(R+1.f)+R; s->ng0=(g*(R-1.f)-R)/d; s->ng1=(-g*(R-1.f)-R)/d; s->ng2=(-g*(R+1.f)+R)/d; s->Zn=RHO*cs/A; }
  for(int k=0;k<MT;k++)s->A[k]=s->AT[k]=3.f;
  s->th=s->thT=1.f; s->moist=.75f;
  // walls of flesh: about 1.4 cm of tissue take part (Hanna, Smith and Wolfe 2016), on 105 cm2 in a man, gathered at three places
  float S3=.0105f*len/17.5f*sq(wid)/3.f; s->Mw=14.5f/S3; s->Rw=9000.f/S3; s->Kw=s->Mw*(6.2832f*22.f)*(6.2832f*22.f); s->kw[0]=s->n*18/100; s->kw[1]=s->n*42/100; s->kw[2]=s->n*78/100; s->wrad=.6f;
  // piriform pockets: two blind tubes beside the voice box, together about 1.6 cm2 wide and 1.7 cm deep
  float cell=s->dx*100.f,Lp=1.65f*len/17.5f; s->kp=(int)(2.3f*len/17.5f/cell+.5f); if(s->kp<1)s->kp=1; s->Vp=.85f*wid; float rt=2.f*Lp/(cs*s->dt*100.f); s->pl=(int)rt; s->pfr=rt-s->pl; if(s->pl<1)s->pl=1; s->spm=6.f;
}
// thickness of the vibrating part of the cords (1 chest voice, .4 head voice) and moisture of the mucosa (0 dry to 1)
X void huReg(int v,float th,float moist,float in){ss[v].thT=th;ss[v].moist=moist;ss[v].flowin=in;}
// a trained singer lowers the larynx: a longer narrow tube that opens into a wider throat
X void huTube(int v,float epl,float wide){S*s=&ss[v];s->epl=epl;s->phw=wide;float cell=s->dx*100.f;s->kp=(int)((epl+.6f*s->len/17.5f)/cell+.5f);if(s->kp<1)s->kp=1;}
X void huTune(int v,float vis,float pocket){S*s=&ss[v];s->vis=vis*s->os;s->Vp=pocket*s->wid;} // for tests: absorption along the throat, width of the side pockets
X void huPulse(int v,float a){ss[v].inj=a;}
// how strongly the sound in the throat pushes back on the cords
X void huCouple(int v,float c){ss[v].cpl=c;}
// the cords are brought together with a small jolt when a tone starts
X void huKick(int v,float a){ss[v].v1+=a;ss[v].v2+=a*1.4f;}
X void huFree(int v){ss[v].on=0;}
X void huSnapArea(int v){S*s=&ss[v];for(int k=0;k<s->n;k++)s->A[k]=s->AT[k];s->ext=s->extT;glue(s,0);s->ps=s->psT;s->Q=s->QT;s->a0=s->a0T;s->ch=s->chT;s->vel=s->velT;s->th=s->thT;}
// control: lung pressure (Pa), stretch of the cords, gap between them at rest (cm2), leak (cm2), soft palate opening (cm2), roughness, teeth hiss, breath noise
X void huSet(int v,float ps,float Q,float a0,float ch,float vel,float rough,float tee,float asp){S*s=&ss[v];s->psT=ps;s->QT=Q;s->a0T=a0*1e-4f;s->chT=ch*1e-4f;s->velT=vel;s->rough=rough;s->tee=tee;s->asp=asp;}

static float step(S*s){
  int n=s->n,f=s->flip,g=f^1; float*R=s->R[f],*L=s->L[f],*Rn=s->R[g],*Ln=s->L[g];
  // ---- vocal cords
  s->ps+=s->dps; s->Q+=s->dQ; s->a0+=s->da0; s->ch+=s->dch; s->vel+=s->dvel; s->th+=s->dth; s->g0+=s->dg0; s->g1+=s->dg1; s->g2+=s->dg2; s->zl+=s->dzl;
  float th=s->th,d1=s->d1*th,d2=s->d2*th; float a0=s->a0,l=s->l,a1=a0+2.f*l*s->x1,a2=a0+2.f*l*s->x2,am=a1<a2?a1:a2,wz=s->zip,az=am>wz?am:am<-wz?0.f:(am+wz)*(am+wz)/(4.f*wz); if(am<0)am=0; s->amin=az; // the gap closes like a zip, from front to back
  float Z0=RHO*s->c/(s->A[0]*1e-4f), pm=L[0], a=mx(az+s->ch,0.f), ra=a*a/RHO, li=(d1+d2+.96f*sq(a))/s->dt, Lt=RHO*li/mx(a,1e-8f), pl=s->ps*(1.f+4.f*s->rough*s->shim),D=pl-2.f*pm+Lt*s->U, zz=(Z0+2.0e5f)*ra+a*li; // 2e5: resistance of the windpipe; li: the air in the gap has mass
  float U=sq(zz*zz+2.f*ra*fa(D))-zz; if(D<0)U=-U;
  float Re=fa(U)/(l*NU),nz=0; if(Re>450.f){ float e=(Re*Re-202500.f); nz=(U<0?s->flowin:s->asp)*2.2e-7f*e; if(nz>600.f)nz=600.f; nz*=1.45f*gn(s)*s->ng; }
  { float nk=U<0?s->nk:mn(.9f,.85f*s->nk); s->h0+=mn(1.f,1.5f*nk)*(nz-s->h0); s->h1+=nk*(s->h0-s->h1); } s->U=U; float ps=pm*2.f+Z0*U; Rn[0]=pm+Z0*U+s->h1+s->inj; s->inj=0;
  float sub=pl-2.0e5f*U, P1=0,P2=0; // pressure on the lower and the upper part of the cords
  { float pc=ps*s->cpl; if(a1>0){ P1=am>0?pc+(sub-pc)*(1.f-(am/a1)*(am/a1)):sub; } if(a2>0&&a1>0)P2=pc; }
  float Q=s->Q*(1.f+s->rough*s->rj),tq=th*Q,k1=s->k1*tq,k2=s->k2*tq,kc=s->kc*tq,im1=Q/(s->m1*th),im2=Q/(s->m2*th);
  // the wet surfaces meet gradually: contact grows from the first touch at one end to full closure
  float w2=wz+.004e-4f,c1=a1>w2?0.f:a1<-w2?a1:-(w2-a1)*(w2-a1)/(4.f*w2),c2=a2>w2?0.f:a2<-w2?a2:-(w2-a2)*(w2-a2)/(4.f*w2),t1=a1>w2?0.f:a1<-w2?1.f:(w2-a1)/(2.f*w2),t2=a2>w2?0.f:a2<-w2?1.f:(w2-a2)/(2.f*w2),visc=(1.7f-.95f*s->moist)*th;
  float F1=l*d1*P1-k1*s->x1-kc*(s->x1-s->x2)-3.f*k1*c1/(2.f*l), F2=l*d2*P2-k2*s->x2-kc*(s->x2-s->x1)-3.f*k2*c2/(2.f*l);
  float r1=s->r1*visc*(1.f+2.2f*t1),r2=s->r2*visc*(1.f+2.2f*t2);
  s->v1=(s->v1+s->dt*F1*im1)/(1.f+s->dt*r1*im1); s->v2=(s->v2+s->dt*F2*im2)/(1.f+s->dt*r2*im2); s->x1+=s->dt*s->v1; s->x2+=s->dt*s->v2;
  // period, taken from the upward swing of the lower mass
  s->mean+=.0004f*(48000.f*s->dt)*(s->x1-s->mean); { float y=s->x1-s->mean; s->clk+=1.f; if(s->prev<0&&y>=0&&s->clk-s->tl>10.f){ float t=s->clk-y/(y-s->prev+1e-20f),p=(t-s->tl)*s->dt; if(s->v1>.004f){ s->per=p; s->nc++; s->rjT=gn(s)*.33f; s->shT=gn(s)*.33f; } s->tl=t; } s->prev=y; if(s->clk>4e6f){s->clk-=4e6f;s->tl-=4e6f;} s->rj+=.01f*(s->rjT-s->rj); s->shim+=.01f*(s->shT-s->shim); }
  // ---- throat and mouth
  // the walls give way a little and swallow low tones
  float uw=0; for(int j=0;j<3;j++){ int k=s->kw[j]; float A=s->A[k],Zh=.5f*RHO*s->c/((A>.3f?A:.3f)*1e-4f),p=R[k]+L[k],u=(s->Uw[j]*s->Mw+s->dt*(p-s->Kw*s->xw[j]))/(s->Mw+s->dt*(s->Rw+Zh)); s->xw[j]+=s->dt*u; uw+=(u-s->Uw[j]); s->Uw[j]=u; float q=u*Zh; R[k]-=q; L[k]-=q; }
  s->wall2+=s->wrad*uw;
  const float vis=s->vis; int m0=s->kc_; float*r=s->r; const float*ls=s->loss,*dr=s->dr; for(int k=0;k<n-1;k++)r[k]+=dr[k];
  if(s->mv)for(int k=0;k<n;k++){ float w=s->gd[k]*(R[k]-L[k]); R[k]+=w; L[k]-=w; }
  for(int k=0;k<n-1;k++){ float w=r[k]*(R[k]-L[k+1]); float x=(R[k]+w)*ls[k],y=(L[k+1]+w)*ls[k]; Rn[k+1]=x+vis*(R[k+1]-x); Ln[k]=y+vis*(L[k]-y); }
  // the tightest place; when it moves from tongue to lips, the resistance is handed over within three milliseconds
  if(s->wk<1.f){s->wk+=s->dt*330.f; if(s->wk>1.f)s->wk=1.f;}
  for(int c=0;c<2;c++){ int m=c?s->k1_:m0; float wt=c?1.f-s->wk:s->wk; if(c&&(wt<=0.f||m==m0))break; float w=c?s->da1:s->dqa,v=c?s->db1:s->dqb,*qa=c?&s->q1a:&s->qa,*qb=c?&s->q1b:&s->qb; *qa+=w; *qb+=v;
    float Aq=mx(*qa,.0003f)*1e-4f,Ar=mx(*qb,.0003f)*1e-4f,Za=RHO*s->c/Aq,Zb=RHO*s->c/Ar,A=Aq<Ar?Aq:Ar,u=s->Ulp; float Rs=A<1.2e-4f?wt*RHO*.5f*fa(u)*(1.f/(A*A)-6.944e7f):0.f; if(Rs>4e8f)Rs=4e8f;
    float p=0; if(A<.6e-4f){ float De=2.f*sq(A/3.14159f),re=fa(u)*De/(A*NU); if(re>1700.f){ p=1.5e-6f*(re*re-2.89e6f); if(p>160.f)p=160.f; p*=wt*s->tee*gn(s)*s->ng; } }
    if(!c){ float fr=((float)m/n-.58f)/.35f; fr=fr<0.f?0.f:fr>1.f?1.f:fr; float k=(.10f+.54f*fr*fr)*48000.f*s->dt; p*=1.f+1.1f*(1.f-fr); s->h2+=k*(p-s->h2); s->h3+=k*(s->h2-s->h3); s->h4+=mn(.8f,.42f*48000.f*s->dt)*(s->h3-s->h4); p=1.9f*(s->h3-(.3f+.7f*fr)*s->h4); } else p=0;
    float q=(2.f*(R[m]-L[m+1])+p)/(Za+Zb+Rs); { float x=(L[m+1]+Zb*q)*ls[m],y=(R[m]-Za*q)*ls[m]; Rn[m+1]=x+vis*(R[m+1]-x); Ln[m]=y+vis*(L[m]-y); } if(!c)s->Ulp+=.02f*(q-s->Ulp); }
  // ---- the pockets beside the voice box take out a band near 4 to 5 kHz
  { int k=s->kp,i=s->pi; float q0=s->pb[(i-s->pl)&31],q1=s->pb[(i-s->pl-1)&31],in=.94f*(q0+(q1-q0)*s->pfr); s->spm+=.05f*(s->A[k]+s->A[k+1]-s->spm); float Aa=.5f*s->spm*(1.f+r[k]),Ab=.5f*s->spm*(1.f-r[k]),V=s->Vp,p=2.f*(Aa*R[k]+Ab*L[k+1]+V*in)/(Aa+Ab+V); float x=(p-L[k+1])*ls[k],y=(p-R[k])*ls[k]; Rn[k+1]=x+vis*(R[k+1]-x); Ln[k]=y+vis*(L[k]-y); s->pb[i&31]=p-in; s->pi=(i+1)&31; }
  // ---- soft palate: three tubes meet
  float un=0; if(s->vel>.004f||s->wall>1e-7f){ int nv=s->nv,m=s->nn; float*NR=s->NR[f],*NL=s->NL[f],*NRn=s->NR[g],*NLn=s->NL[g]; s->sm+=.05f*(s->A[nv]+s->A[nv+1]-s->sm); float Aa=.5f*s->sm*(1.f+r[nv]),Ab=.5f*s->sm*(1.f-r[nv]),V=s->vel,p=2.f*(Aa*R[nv]+Ab*L[nv+1]+V*s->vb)/(Aa+Ab+V);
    { float x=(p-L[nv+1])*ls[nv],y=(p-R[nv])*ls[nv]; Rn[nv+1]=x+vis*(R[nv+1]-x); Ln[nv]=y+vis*(L[nv]-y); } float wv=(V-s->NA[0])/(V+s->NA[0])*(s->va-NL[0]); // the opening is a short tube of its own: closed, it lets nothing through
    const float nl=s->os>1?.9968f:.9936f; NRn[0]=(s->va+wv)*nl; { float vb=NL[0]+wv,lv=.96f*V/(V+.04f); /* a narrow slit rubs */ s->va=(p-s->vb)*lv; s->vb=vb*lv; } for(int k=0;k<m-1;k++){ float w=s->Nr[k]*(NR[k]-NL[k+1]); NRn[k+1]=(NR[k]+w)*nl; NLn[k]=(NL[k+1]+w)*nl; }
    float x=NR[m-1],y=s->ng0*x+s->nz; s->nz=s->ng1*x-s->ng2*y; NLn[m-1]=y; un=(x-y)/s->Zn; s->wall+=.0005f*(fa(x)-s->wall); }
  float x=R[n-1],y=s->g0*x+s->lz; s->lz=s->g1*x-s->g2*y; Ln[n-1]=y; float ul=(x-y)/s->zl;
  s->flip=g; s->wall2*=.9995f; return ul+un+s->wall2; }
static inline float dec2(float*z,float a,float b){ // half-band filter before halving the rate
  for(int i=0;i<9;i++)z[i]=z[i+2]; z[9]=a; z[10]=b; return .5f*z[5]+.2991f*(z[4]+z[6])-.0564f*(z[2]+z[8])+.0073f*(z[0]+z[10]); }
X void huProcess(int v,int n){ S*s=&ss[v]; float*out=outPtr(); const int B=16; float idt=1.f/(s->dt*s->os);
  { float w=1.f/(n*s->os); s->dps=(s->psT-s->ps)*w; s->dQ=(s->QT-s->Q)*w; s->da0=(s->a0T-s->a0)*w; s->dch=(s->chT-s->ch)*w; s->dvel=(s->velT-s->vel)*w; s->dth=(s->thT-s->th)*w; }
  for(int i=0;i<n;i+=B){ int e=i+B>n?n:i+B; float w=(float)(e-i)/(n-i); // glide to the new posture within this block
    for(int k=0;k<s->n;k++)s->A[k]+=(s->AT[k]-s->A[k])*w; s->ext+=(s->extT-s->ext)*w; glue(s,(e-i)*s->os);
    float dl=150.f*s->dt; for(int k=0;k<s->n;k++){ float z=dl*(1.f+.9f/sq(s->A[k]+.05f)); s->loss[k]=1.f-mn(z,.2f); }
    for(int j=i;j<e;j++){ float u; if(s->os==1)u=step(s); else { float a=step(s),b=step(s); u=dec2(s->dec,a,b); }
      // sound pressure one metre away: change of the flow
      float p=RHO/(4.f*3.14159f)*(u-s->ulp)*idt; s->ulp=u; s->dc+=.004f*(p-s->dc); p-=s->dc; s->hd+=s->hk*(p-s->hd); p+=p-s->hd; /* the head is a wall behind the mouth: what is shorter than the head goes forward only, twice as strong */ out[j]=p; out[1024+j]=scope_?s->U:p; float q=fa(p); if(q>s->pk)s->pk=q; } } }
X float huGet(int v,int k){S*s=&ss[v]; switch(k){case 0:return s->per>0?1.f/s->per:0; case 1:return (float)s->nc; case 2:return s->amin*1e4f; case 3:return s->U; case 4:{float p=s->pk;s->pk=0;return p;} case 5:return (float)s->n; case 6:return s->x1; case 7:return s->Ulp; case 8:return s->ps; case 9:return s->v1; case 10:return s->vel; case 11:return s->clk-s->tl;} return 0;}
