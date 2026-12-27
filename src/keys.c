// Keyboards. Piano: stiff strings as sums of their partials, two or three to a note, coupled through the bridge; felt hammers with a real contact;
// dampers, pedal, all the other strings that answer, a soundboard. Organ: every pipe is an air column blown by a flat jet (or a brass tongue), fed from a shared wind chest.
#define X __attribute__((visibility("default")))
#define MP 160
#define NPN 26
#define NPI 4
#define MSB 256
#define MSY 480
#define NZ 8
typedef float v4 __attribute__((vector_size(16)));
float *outPtr(void);
static inline float sq(float x){return __builtin_sqrtf(x);}
static inline float fa(float x){return x<0?-x:x;}
static inline float mx(float a,float b){return a>b?a:b;}
static inline float mn(float a,float b){return a<b?a:b;}
static inline float hs(v4 a){return a[0]+a[1]+a[2]+a[3];}
static inline v4 sp(float a){return (v4){a,a,a,a};}
static float ln_(float x){union{float f;unsigned u;}a={x};int e=(int)(a.u>>23)-127;a.u=(a.u&0x7fffff)|0x3f800000;float m=a.f,t=(m-1.f)/(m+1.f),t2=t*t;return 2.f*t*(1.f+t2*(1.f/3+t2*(.2f+t2*(1.f/7+t2/9))))+e*.69314718f;}
static float ex_(float x){if(x<-80.f)return 0;if(x>80.f)x=80.f;float k=x*1.44269504f;int i=(int)(k<0?k-.5f:k+.5f);float r=(k-i)*.69314718f,y=1.f+r*(1.f+r*(.5f+r*(1.f/6+r*(1.f/24+r*(1.f/120+r/720)))));union{float f;unsigned u;}a;a.u=(unsigned)(i+127)<<23;return y*a.f;}
static float pw(float x,float p){return x<=0?0:ex_(p*ln_(x));}

typedef struct {
  float x[3][MP],y[3][MP],c[3][MP],s[3][MP];   // every partial of every string: displacement, velocity/omega, rotation per sample
  float ph[MP],kk[3][MP],w[MP],g[MP],da[MP];   // hammer shape, force to motion, pull on the bridge, loss into the bridge, damper
  int n,ns,on,key; float hp[3],b[3];              // share of the hammer blow, coupling to the bridge
  float hx,hv,hm,hK,hp_,comp,Fh,al; int hon;       // hammer: place, speed, mass, felt
  float d,dT,z,lx,ly,lc,ls,lg,ldc; int zi; float zf,kn,kt,pk;    // damper, zone on the bridge, stretching wave along the string, knock of the key
} Note;
typedef struct {
  Note k[NPN];
  float bx[MSB],by[MSB],bc[MSB],bs[MSB],bw[NZ][MSB],bl[MSB],br[MSB]; int nb;   // soundboard
  float sx[MSY],sy[MSY],sc[MSY],ss[MSY],sg[MSY],sw[MSY],sd[MSY],sz[MSY]; int ny; float ped,pedT; float sf[NZ]; // the other strings
  float dl,h1,h2,h3,h4,ap[4][512]; int api; unsigned rs; float dt,sig; int soft;
} Piano;
static Piano pi_[NPI] __attribute__((aligned(16)));
static inline float nz(unsigned*r){*r=*r*1664525u+1013904223u;return (int)*r*(1.f/2147483648.f);}
X void pnReset(int p,float dt,float dl){char*b=(char*)&pi_[p];for(unsigned i=0;i<sizeof(Piano);i++)b[i]=0;pi_[p].dt=dt;pi_[p].dl=dl;pi_[p].rs=4711u+p;}
// arrays to be filled by the page: 0..2 c, 3..5 s, 6 hammer shape, 7..9 force gain, 10 pull, 11 bridge loss, 12 damper
X float*pnArr(int p,int k,int a){Note*N=&pi_[p].k[k];return a<3?N->c[a]:a<6?N->s[a-3]:a==6?N->ph:a<10?N->kk[a-7]:a==10?N->w:a==11?N->g:N->da;}
X float*pnBoard(int p,int a){Piano*P=&pi_[p];return a==0?P->bc:a==1?P->bs:a==2?P->bl:a==3?P->br:P->bw[a-4];}
X float*pnSym(int p,int a){Piano*P=&pi_[p];return a==0?P->sc:a==1?P->ss:a==2?P->sg:a==3?P->sw:a==4?P->sd:P->sz;}
X void pnSizes(int p,int nb,int ny){pi_[p].nb=nb;pi_[p].ny=ny;}
X void pnNote(int p,int k,int key,int n,int ns,float mh,float K,float pe,float al,float zone,float lc,float ls,float lg){Note*N=&pi_[p].k[k];if(N->key!=key||!N->on){for(int j=0;j<3;j++)for(int i=0;i<MP;i++)N->x[j][i]=N->y[j][i]=0;N->lx=N->ly=0;}N->key=key;N->n=n;N->ns=ns;N->hm=mh;N->hK=K;N->hp_=pe;N->al=al;N->zi=(int)zone;if(N->zi>NZ-2)N->zi=NZ-2;N->zf=zone-N->zi;N->lc=lc;N->ls=ls;N->lg=lg;N->on=1;}
X void pnShare(int p,int k,int j,float hp,float b){pi_[p].k[k].hp[j]=hp;pi_[p].k[k].b[j]=b;}
static float hamU(Note*N){float u=0;for(int j=0;j<N->ns;j++){v4 a=sp(0),*x=(v4*)N->x[j],*h=(v4*)N->ph;for(int i=0;i<N->n/4;i++)a+=x[i]*h[i];u+=hs(a)*N->hp[j];}return u;}
X void pnStrike(int p,int k,float v,float kn){Note*N=&pi_[p].k[k];N->hx=hamU(N);N->hv=v;N->hon=1;N->Fh=0;N->d=N->dT=0;N->kn=kn;N->kt=0;N->pk=1;
  float c=0;for(int j=0;j<N->ns;j++)for(int i=0;i<N->n;i++)c+=N->hp[j]*N->hp[j]*N->ph[i]*N->ph[i]*N->kk[j][i]*N->s[j][i];N->comp=c+pi_[p].dt*pi_[p].dt/N->hm;}
X void pnDamp(int p,int k,float d){pi_[p].k[k].dT=d;}
X void pnPedal(int p,float d){pi_[p].pedT=d;}
X int pnOn(int p,int k){return pi_[p].k[k].on;}
X int pnKey(int p,int k){return pi_[p].k[k].key;}
X float pnLevel(int p,int k){return pi_[p].k[k].pk;}
X float pnGet(int p,int k,int w){Note*N=&pi_[p].k[k];return w==0?N->hx:w==1?(float)N->hon:w==2?N->Fh:w==3?(float)N->n:w==4?N->d:0;}
X float pnString(int p,int k,int m,int j){Note*N=&pi_[p].k[k];return N->x[j][m];}

static float noteStep(Piano*P,Note*N){
  int q=N->n/4,ns=N->ns; v4*w=(v4*)N->w,*g=(v4*)N->g; v4 F=sp(0);
  if(N->hon){ // hammer and string: the force is found for the end of this sample
    float u=0; for(int j=0;j<ns;j++){ v4 a=sp(0),*x=(v4*)N->x[j],*y=(v4*)N->y[j],*c=(v4*)N->c[j],*s=(v4*)N->s[j],*h=(v4*)N->ph; for(int i=0;i<q;i++)a+=(c[i]*x[i]+s[i]*y[i])*h[i]; u+=hs(a)*N->hp[j]; }
    float hx=N->hx+N->hv*P->dt,xi=hx-u,f=0;
    if(xi>0){ f=N->Fh; float K=N->hK,pe=N->hp_,C=N->comp,damp=1.f+N->al*(N->hv); if(damp<.35f)damp=.35f; K*=damp; for(int it=0;it<5;it++){ float z=xi-C*f; if(z<=0){f*=.5f;if(it==4)f=0;continue;} float e=pw(z,pe-1.f)*K,r=f-e*z,d=1.f+pe*e*C; f-=r/d; if(f<0)f=0; } }
    else if(N->hv<0)N->hon=0;
    N->Fh=f; N->hv-=f/N->hm*P->dt; N->hx+=N->hv*P->dt;
    if(f>0)for(int j=0;j<ns;j++){ v4*y=(v4*)N->y[j],*h=(v4*)N->ph,*k=(v4*)N->kk[j]; v4 fv=sp(f*N->hp[j]); for(int i=0;i<q;i++)y[i]+=fv*h[i]*k[i]; }
  }
  v4*da=(v4*)N->da; float dq=N->d*(1.f-P->ped); int dm=dq>1e-4f; v4 dv=sp(dq);
  v4 b0=sp(N->b[0]),b1=sp(N->b[1]),b2=sp(N->b[2]); v4*x0=(v4*)N->x[0],*y0=(v4*)N->y[0],*c0=(v4*)N->c[0],*s0=(v4*)N->s[0],*x1=(v4*)N->x[1],*y1=(v4*)N->y[1],*c1=(v4*)N->c[1],*s1=(v4*)N->s[1],*x2=(v4*)N->x[2],*y2=(v4*)N->y[2],*c2=(v4*)N->c[2],*s2=(v4*)N->s[2];
  if(ns==3)for(int i=0;i<q;i++){
    v4 a0=c0[i]*x0[i]+s0[i]*y0[i],e0=c0[i]*y0[i]-s0[i]*x0[i],a1=c1[i]*x1[i]+s1[i]*y1[i],e1=c1[i]*y1[i]-s1[i]*x1[i],a2=c2[i]*x2[i]+s2[i]*y2[i],e2=c2[i]*y2[i]-s2[i]*x2[i];
    v4 sx=b0*a0+b1*a1+b2*a2,gx=g[i]*sx,gy=g[i]*(b0*e0+b1*e1+b2*e2); F+=w[i]*sx;
    a0-=b0*gx;e0-=b0*gy;a1-=b1*gx;e1-=b1*gy;a2-=b2*gx;e2-=b2*gy;
    if(dm){v4 m=1.f-dv*da[i];a0*=m;e0*=m;a1*=m;e1*=m;a2*=m;e2*=m;}
    x0[i]=a0;y0[i]=e0;x1[i]=a1;y1[i]=e1;x2[i]=a2;y2[i]=e2; }
  else for(int i=0;i<q;i++){
    v4 a0=c0[i]*x0[i]+s0[i]*y0[i],e0=c0[i]*y0[i]-s0[i]*x0[i],a1=c1[i]*x1[i]+s1[i]*y1[i],e1=c1[i]*y1[i]-s1[i]*x1[i];
    v4 sx=b0*a0+b1*a1,gx=g[i]*sx,gy=g[i]*(b0*e0+b1*e1); F+=w[i]*sx;
    a0-=b0*gx;e0-=b0*gy;a1-=b1*gx;e1-=b1*gy;
    if(dm){v4 m=1.f-dv*da[i];a0*=m;e0*=m;a1*=m;e1*=m;}
    x0[i]=a0;y0[i]=e0;x1[i]=a1;y1[i]=e1; }
  float f=hs(F);
  if(N->lg>0){ // a loud bass string is also stretched: the tension follows the square of the slope and rings along the wire
    float e=f*f; N->ldc+=.0004f*(e-N->ldc); float a=N->lc*N->lx+N->ls*N->ly,b=N->lc*N->ly-N->ls*N->lx; N->lx=a; N->ly=b+N->lg*(e-N->ldc); f+=N->lx; }
  if(N->kn>0){ N->kt+=P->dt; float t=N->kt; if(t>.012f)N->kn=0; else { float u=t/.012f; f+=N->kn*u*(1.f-u)*(1.f-u)*(4.f+9.f*nz(&P->rs)); } } // the key lands on its felt
  return f;
}
static void prune(Note*N){ // partials that have died away need no more work; strings at rest are free again
  float top=0,all=0; int n=N->n; for(int j=0;j<N->ns;j++)for(int i=0;i<n;i++){ float e=(N->x[j][i]*N->x[j][i]+N->y[j][i]*N->y[j][i])*N->w[i]*N->w[i]; all+=e; if(i>=n-4)top+=e; }
  N->pk=sq(all); if(!N->hon){ if(n>8&&top<1e-9f)N->n=n-4; if(N->pk<5e-5f)N->on=0; }
}
X void pnProcess(int p,int n){ Piano*P=&pi_[p]; float*out=outPtr(); int nb=P->nb/4,ny=P->ny/4; float kp=1.f-ex_(-P->dt/.025f),kd=1.f-ex_(-P->dt/.018f);
  for(int k=0;k<NPN;k++)if(P->k[k].on)prune(&P->k[k]);
  v4*bx=(v4*)P->bx,*by=(v4*)P->by,*bc=(v4*)P->bc,*bs=(v4*)P->bs,*bl=(v4*)P->bl,*br=(v4*)P->br,*sx=(v4*)P->sx,*sy=(v4*)P->sy,*sc=(v4*)P->sc,*ss=(v4*)P->ss,*sg=(v4*)P->sg,*sw=(v4*)P->sw,*sd=(v4*)P->sd;
  for(int i=0;i<n;i++){
    float z[NZ]={0},all=0; for(int k=0;k<NPN;k++){ Note*N=&P->k[k]; if(!N->on)continue; N->d+=kd*(N->dT-N->d); float f=noteStep(P,N); all+=f; z[N->zi]+=f*(1.f-N->zf); z[N->zi+1]+=f*N->zf; }
    P->ped+=kp*(P->pedT-P->ped);
    { v4 fv=sp(all),m=sp(1.f-P->ped); v4 lo=sp(0),hi=sp(0); int h=ny*6/10; for(int j=0;j<ny;j++){ v4 a=sc[j]*sx[j]+ss[j]*sy[j]-sg[j]*fv,b=sc[j]*sy[j]-ss[j]*sx[j],q=1.f-m*sd[j]; a*=q;b*=q; sx[j]=a;sy[j]=b; if(j<h)lo+=sw[j]*a; else hi+=sw[j]*a; } float a=hs(lo),b=hs(hi); z[1]+=a*.5f;z[2]+=a*.5f;z[4]+=b*.5f;z[5]+=b*.5f; all+=a+b; }
    v4 L=sp(0),R=sp(0),Z[NZ]; for(int k=0;k<NZ;k++)Z[k]=sp(z[k]);
    for(int j=0;j<nb;j++){ v4 f=sp(0); for(int k=0;k<NZ;k++)f+=Z[k]*((v4*)P->bw[k])[j]; v4 a=bc[j]*bx[j]+bs[j]*by[j],b=bc[j]*by[j]-bs[j]*bx[j]+f; bx[j]=a; by[j]=b; L+=bl[j]*b; R+=br[j]*b; }
    // above the modes that are followed one by one the board answers like a large plate: straight and a little smeared, different for the two ears
    float h=all-P->h1; P->h1=all; P->h2+=.45f*(h-P->h2); h=P->h2; int q=P->api=(P->api+1)&511; float a=h,b=h; static const int D[4]={61,149,83,173};
    for(int c=0;c<2;c++){ float v=P->ap[c][(q-D[c])&511],u=a-.6f*v; P->ap[c][q]=u; a=v+.6f*u; v=P->ap[c+2][(q-D[c+2])&511]; u=b-.6f*v; P->ap[c+2][q]=u; b=v+.6f*u; }
    out[i]=hs(L)+P->dl*(.6f*h+a); out[1024+i]=hs(R)+P->dl*(.6f*h+b);
  }
}
X float pnBoardE(int p){Piano*P=&pi_[p];float e=0;for(int i=0;i<P->nb;i++)e+=P->bx[i]*P->bx[i]+P->by[i]*P->by[i];for(int i=0;i<P->ny;i++)e+=1e-3f*(P->sx[i]*P->sx[i]*P->sw[i]*P->sw[i]);return e;}

// ---------------------------------------------------------------- organ
#define NOR 4
#define NPP 150
#define PDL 2048
#define JDL 512
typedef struct {
  int mul,on,kind,stopped,half,w,jp; float f0,f1,f2,f3;             // kind 0 flue pipe, 1 reed; delay of one way, fraction (Lagrange) on the way back
  float Zp,Mm,Rr,Kv,U,rb,rg,rz,ez,cw,cz;                      // tube, mouth, open end; cw: opening angle of a conical tube
  float W,h,H,b,al,y0,gain,jQ,j1,j2,js,ze,aj,st,sT,sk,sd,nz,nl,dc,A;             // jet
  float hh,vv,h0,om,rq,Pc,Wr,cl;                             // tongue
  float pf,op,opT,tk,tr,use,drv; int age;                         // foot of the pipe: pressure, pallet, filling time, air it needs
  float uo; float gm,ge,pl,pr,T0,kk,km,pk,hb,tc,per,mean; int ab; float jd[JDL],d1[PDL],d2[PDL];
} Pipe;
typedef struct {float P0,p,v,dt,w,z,use,sag,trd,trf,trp,sw,swT,z1,z2,g1,cut; unsigned rs; int os; float hbL[4],hbR[4],yl,yr;} Chest;
static Pipe pp[NPP] __attribute__((aligned(16)));
static Chest ch_[NOR];
#define RA 1.2f
X void orReset(int o,float fs,int os,float P0,float sag){char*b=(char*)&ch_[o];for(unsigned i=0;i<sizeof(Chest);i++)b[i]=0;Chest*c=&ch_[o];c->dt=1.f/(fs*os);c->os=os;c->P0=P0;c->p=P0;c->sag=sag;c->rs=991u+o;c->sw=c->swT=1.f;}
X void orTrem(int o,float depth,float f){ch_[o].trd=depth;ch_[o].trf=f;}
X void orSwell(int o,float s){ch_[o].swT=s;}
X float orGet(int o,int k){Chest*c=&ch_[o];return k==0?c->p:k==1?c->use:c->sw;}
X void opClear(int i){char*b=(char*)&pp[i];for(unsigned k=0;k<sizeof(Pipe);k++)b[k]=0;}
X void opTube(int i,float del,float Zp,float rb,float rg,int stopped,float cw){Pipe*p=&pp[i];p->on=1;p->stopped=stopped;int h=(int)(del*.5f);float r=del-h;int k=(int)r;p->half=h;p->w=0;float f=r-k+1.f;/* read between four samples */p->ab=k-1;
  p->f0=-(f-1.f)*(f-2.f)*(f-3.f)/6.f;p->f1=f*(f-2.f)*(f-3.f)/2.f;p->f2=-f*(f-1.f)*(f-3.f)/2.f;p->f3=f*(f-1.f)*(f-2.f)/6.f;p->Zp=Zp;p->rb=rb;p->rg=rg;p->cw=cw;}
X void opJet(int i,float Mm,float Rr,float Kv,float W,float h,float H,float al,float y0,float gain,float js,float nl,float A){Pipe*p=&pp[i];p->kind=0;p->Mm=Mm;p->Rr=Rr;p->Kv=Kv;p->W=W;p->h=h;p->H=H;p->b=.4f*h;p->al=al;p->y0=y0; /* the sounding pipe pushes its jet outwards */p->gain=gain;p->js=js;p->nl=nl;p->A=A;}
X void opReed(int i,float h0,float om,float rq,float Pc,float Wr,float cl){Pipe*p=&pp[i];p->kind=1;p->h0=h0;p->hh=h0;p->om=om;p->rq=rq;p->Pc=Pc;p->Wr=Wr;p->cl=cl;}
X void opOut(int i,float gm,float ge,float pl,float pr,float tk,float tr,float use){Pipe*p=&pp[i];p->gm=gm;p->ge=ge;p->pl=pl;p->pr=pr;p->tk=tk;p->tr=tr;p->use=use;}
// at first the jet misses the lip and blows into the pipe for about half a period: this kick starts the tone
X void opKey(int i,float v,float T0){Pipe*p=&pp[i];p->opT=v;if(v>0){p->T0=T0;p->sd=0;p->sT=p->pf<60.f?p->kk:0;p->sk=1.f/(48000.f*.05f*T0+4.f);}}
X void opKick(int i,float k,int mul,float km){pp[i].kk=k;pp[i].km=km;pp[i].mul=mul<1?1:mul;}
X int opOn(int i){return pp[i].on;}
X float opGet(int i,int k){Pipe*p=&pp[i];return k==0?p->pk:k==1?p->pf:k==2?(p->per>0?1.f/p->per:0):k==3?p->U:p->hh;}
X int orSizes(void){return NPP;}
static inline float pipeStep(Pipe*p,float dt,unsigned*rs,float U0){
  int w=p->w=(p->w+1)&(PDL-1); float pe=p->d1[(w-p->half)&(PDL-1)],y;
  p->rz+=p->rb*(pe-p->rz); float r=p->stopped?p->rg*p->rz:-p->rg*p->rz; p->d2[w]=r;
  int q=w-p->ab; float pm=p->f0*p->d2[(q)&(PDL-1)]+p->f1*p->d2[(q-1)&(PDL-1)]+p->f2*p->d2[(q-2)&(PDL-1)]+p->f3*p->d2[(q-3)&(PDL-1)];
  float U=p->U,un;
  if(!p->kind){
    float v=U/p->A; p->dc+=.0008f*(v-p->dc); p->jp=(p->jp+1)&(JDL-1); p->jd[p->jp]=v-p->dc; float src;
    if(U0>1.f){ float d=p->W/(.5f*U0*dt); if(d>JDL-3)d=JDL-3; int di=(int)d; float fr=d-di,vd=p->jd[(p->jp-di)&(JDL-1)]*(1.f-fr)+p->jd[(p->jp-di-1)&(JDL-1)]*fr;
      float a=p->aj; p->j1+=a*(vd-p->j1); p->j2+=a*(p->j1-p->j2); p->nz+=.22f*(nz(rs)-p->nz); p->st+=p->sk*(p->sT-p->st);
      float zs=p->h/U0*p->al*p->j2/p->b*(1.f+p->km/(1.f+2.f*p->ze*p->ze)); /* a jet that still flows calmly is deflected more */ p->ze+=.0015f*(fa(zs)-p->ze); float z=zs-p->y0*p->ze+p->nl*p->nz+p->st,z2=z*z,th=z>3.f?1.f:z<-3.f?-1.f:z*(27.f+z2)/(27.f+9.f*z2),Q=p->b*p->H*U0*(1.f+th)*(U0<4.f?(U0-1.f)*.3333f:1.f); src=(Q-p->jQ)*p->gain; p->jQ=Q; }
    else { src=-p->jQ*p->gain*.02f; p->jQ*=.98f; }
    un=(p->Mm*U+src-2.f*pm)/(p->Mm+p->Zp+p->Rr+p->Kv*fa(U)); p->U=un;
    p->d1[w]=pm+p->Zp*un;
  } else { // brass tongue over the opening of a shallot; it rolls down its curve and closes little by little
    float pb=U0,Z=p->Zp,pin=2.f*pm-Z*p->cz; // cz: flow into the growing cone
    float hh=p->hh,c=p->cl,o=hh>c?hh:hh<-c?0:(hh+c)*(hh+c)/(4.f*c),k=p->Wr*o; k=k*k*2.f/RA; float D=pb-pin,aD=fa(D),q2=.5f*(-k*Z+sq(k*k*Z*Z+4.f*k*aD)); un=D<0?-q2:q2; p->nz+=.3f*(nz(rs)-p->nz); un*=1.f+p->nl*p->nz;
    float pr=pin+Z*un,dp=pb-pr,om=p->om,a=om*om*(p->h0*(1.f-dp/p->Pc)-hh),rr=p->rq*om; if(hh<-c){a-=om*om*8.f*(hh+c);rr*=6.f;} p->vv=(p->vv+dt*a)/(1.f+dt*rr); p->hh=hh+dt*p->vv;
    p->cz+=p->cw*pr; p->cz*=.9999f; p->U=un; p->d1[w]=pr-pm;
  }
  int e=p->half>>1; float ue=(p->d1[(w-p->half-e)&(PDL-1)]-p->d2[(w-e)&(PDL-1)])/p->Zp; /* the open end is heard a little later than the mouth */ y=p->gm*(un-U)+p->ge*(ue-p->ez); p->ez=ue;
  { float s=p->kind?p->hh-p->mean:un; p->mean+=.0004f*(p->hh-p->mean); p->tc+=1.f; if(p->hb<=0&&s>0&&p->tc>8.f){ float t=p->tc-s/(s-p->hb+1e-20f); p->per=t*dt; p->tc-=t; } p->hb=s; }
  return y;
}
// own[]: list of pipes of this organ
static int own_[NPP]; X int*orList(void){return own_;}
X void orProcess(int o,int n,int cnt){ Chest*c=&ch_[o]; float*out=outPtr(); int os=c->os; float dt=c->dt;
  for(int i0=0;i0<n;i0+=16){ int m=n-i0<16?n-i0:16; float T=m*os*dt,use=0; float L[32]={0},R[32]={0};
    for(int j=0;j<cnt;j++){Pipe*p=&pp[own_[j]];if(p->on)use+=p->use*p->op;}
    c->use=use; // the bellows give way a little when many pipes open, swing back and settle
    c->trp+=c->trf*T; if(c->trp>1.f)c->trp-=1.f; float tri=c->trp<.5f?4.f*c->trp-1.f:3.f-4.f*c->trp; tri*=1.5f-.5f*tri*tri;
    float goal=c->P0*(1.f-c->sag*use/(1.f+use)+c->trd*tri),w=2.f*3.14159f*7.f; c->v+=T*(w*w*(goal-c->p)-1.1f*w*c->v); c->p+=T*c->v;
    for(int j=0;j<cnt;j++){ Pipe*p=&pp[own_[j]]; if(!p->on)continue; float tk=p->opT>p->op?p->tk:p->tr; p->op+=(p->opT-p->op)*(1.f-ex_(-T/tk)); p->pf+=(c->p*p->op-p->pf)*(1.f-ex_(-T/(.2f*tk)));
      float U0=p->kind?p->pf:sq(2.f*mx(p->pf,0)/RA),pk=0; if(p->pf>.3f*c->P0&&p->sT>0){p->sd+=T; float q=1.f-p->sd/(.9f*p->T0); p->sT=q>0?p->kk*mn(1.f,1.5f*q):0; } int mu=p->mul,N=m*os*mu,om_=os*mu; float dp=dt/mu,im=1.f/mu,ua=p->uo,du=(U0-ua)/N; p->uo=U0; /* the wind rises evenly, not in steps */ p->aj=1.f-ex_(-p->js*U0/p->h*dp); for(int i=0;i<N;i++){ ua+=du; float y=pipeStep(p,dp,&c->rs,ua)*im; if(fa(y)>pk)pk=fa(y); int k=i/om_; L[k]+=y*p->pl; R[k]+=y*p->pr; }
      p->pk=mx(pk,p->pk*.97f); if(p->opT<=0&&p->op<.002f&&p->pk<2e-6f)p->on=0; }
    c->sw+=(c->swT-c->sw)*(1.f-ex_(-T/.12f)); float g=c->sw,fc=900.f*ex_(3.2f*g),a=1.f-ex_(-6.2832f*mn(fc,20000.f)*dt*os),gg=.30f+.70f*g*g; // wooden shades in front of the box
    for(int i=0;i<m;i++){ c->g1+=.02f*(gg-c->g1); float l=L[i]/os,r=R[i]/os; c->yl+=a*(l-c->yl); c->yr+=a*(r-c->yr); out[i0+i]=c->yl*c->g1; out[1024+i0+i]=c->yr*c->g1; }
  }
}
