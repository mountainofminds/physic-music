// The DJ layer: what a mixing desk, a rack and a turntable do to a finished sound. Every box follows its circuit or its mechanics.
// Order on a player: 3-band isolator -> [4x: valve -> transistor ladder -> diodes] -> high-pass -> sampler -> vowel tube -> tape flanger -> gate -> tape echo -> width.
// Order on the whole mix: turntable -> isolator -> ladder / high-pass -> tape echo -> limiter.
#define X __attribute__((visibility("default")))
#define NC 13            // 12 players and the whole mix (last)
#define NP 48
#define EL 131072        // echo, 2.7 s
#define FL 1024
#define RL 1048576       // record on the turntable, 21.8 s
typedef float F;
typedef float V4 __attribute__((vector_size(16)));      // left and right travel together
#define VMIN(a,b) ((V4)__builtin_wasm_min_f32x4(a,b))
#define VMAX(a,b) ((V4)__builtin_wasm_max_f32x4(a,b))
#define VC(x) ((V4){x,x,x,x})
typedef struct { F l1,l2,b1,b2; } Svf2; // two cascaded state-variable sections
typedef struct {
  F cur[NP],tar[NP]; int on;
  F eq[2][16];                      // isolator states
  V4 hx[4][32]; int hp[6];        // half-band histories (up 2, up 4, down 4, down 2)
  V4 lz[4],lin; F dcx[2],dcy[2];
  F hs[2][4],ls[2][4]; F cv[2],cp; F tk[2][3][2];
  F fl[2][FL]; int fp;
  F ec[2][EL]; int ep; F ef[2],eh[2]; int alive;
  F env,la[2][256]; int lp; F pkh; int pkt; F gr;
} Ch;
static Ch ch[NC];
static F buf[2][512]; static unsigned dith=1u;
static F rec[2][RL]; static int rw; static double rp; static F rate,rate1,dmix,dmix1; static int lstart,llen,plen,porg,nlen; static int rmode; static F rgl;
X F* xBuf(int c){return buf[c];}
X F* xPar(int i){return ch[i].tar;}
X void xReset(int i){char*b=(char*)&ch[i];for(unsigned k=0;k<sizeof(Ch);k++)b[k]=0;ch[i].env=ch[i].gr=1.f;if(i==NC-1){rw=0;rp=0;rate=rate1=1.f;dmix=dmix1=0.f;rmode=0;for(int k=0;k<RL;k++)rec[0][k]=rec[1][k]=0.f;}}
X void xOn(int i,int mask){ch[i].on=mask;}
X void xJump(int i){for(int k=0;k<NP;k++)ch[i].cur[k]=ch[i].tar[k];}
static inline F ab(F x){return __builtin_fabsf(x);}
static inline F sq(F x){return __builtin_sqrtf(x);}
static inline F clampf(F x,F a,F b){return x<a?a:x>b?b:x;}
static inline F th(F x){x=clampf(x,-4.97f,4.97f);F a=x*x;return x*(135135.f+a*(17325.f+a*(378.f+a)))/(135135.f+a*(62370.f+a*(3150.f+a*28.f)));}
static inline V4 vth(V4 x){x=VMAX(VMIN(x,VC(4.97f)),VC(-4.97f));V4 a=x*x;return x*(135135.f+a*(17325.f+a*(378.f+a)))/(135135.f+a*(62370.f+a*(3150.f+a*28.f)));}
// tanh(x)/x. Beyond its range the fraction keeps falling like the real curve, close enough
static inline void thx2(V4 a,V4*n,V4*d){a=VMIN(a*a,VC(30.f));*n=(a+105.f)*a+945.f;*d=(15.f*a+420.f)*a+945.f;}
static const F hb[8]={0.3143334f,-0.0946032f,0.0460591f,-0.0237425f,0.0116248f,-0.0050375f,0.0017603f,-0.0003944f};
// half-band filters: 31 taps, every other one zero
static inline void up2(V4*h,int*p,V4 x,V4*o){int q=*p=(*p+1)&31;h[q]=x;V4 s=VC(0.f);for(int k=0;k<8;k++)s+=hb[k]*(h[(q-7+k+32)&31]+h[(q-8-k+32)&31]);o[0]=2.f*s;o[1]=h[(q-7+32)&31];}
static inline V4 dn2(V4*h,int*p,V4 a,V4 b){int q=*p;h[q&31]=a;h[(q+1)&31]=b;q=(q+2)&31;*p=q;int c=(q-1-15+64)&31;V4 y=.5f*h[c];for(int k=0;k<8;k++){int o=2*k+1;y+=hb[k]*(h[(c-o+32)&31]+h[(c+o)&31]);}return y;}
// valve stage: grid current bends one side earlier than the other
static inline V4 valve(V4 x){V4 up=VMAX(x,VC(0.f)),dn=VMIN(x,VC(0.f));return vth(up+1.08f*dn)*(1.f)-.08f*vth(1.08f*dn);}
// four transistor pairs with a capacitor each, output fed back (after the ladder patent of 1969); the pairs limit at their thermal voltage
static inline V4 ladder(V4*s,V4*zi,V4 in,F g,F k){
  V4 ih=.5f*(in+*zi);*zi=in; V4 n0,d0,n1,d1,n2,d2,n3,d3,n4,d4; thx2(ih-k*s[3],&n0,&d0);thx2(s[0],&n1,&d1);thx2(s[1],&n2,&d2);thx2(s[2],&n3,&d3);thx2(s[3],&n4,&d4);
  V4 t0=n0/d0; // each stage: 1/(1+g n/d) = d/(d+g n)
  V4 i1=1.f/(d1+g*n1),i2=1.f/(d2+g*n2),i3=1.f/(d3+g*n3),i4=1.f/(d4+g*n4),g0=d1*i1,g1=d2*i2,g2=d3*i3,g3=d4*i4,h0=n1*i1,h1=n2*i2,h2=n3*i3,h3=n4*i4; // h = t*g of the stage
  V4 t1g=h0,t2g=h1,t3g=h2;
  V4 f3=g*t3g*g3,f2=g*t2g*f3,f1=g*t1g*f2,f0=g*t0*f1;
  V4 y3=(g3*s[3]+f3*s[2]+f2*s[1]+f1*s[0]+f0*in)/(1.f+k*f0);
  V4 xx=t0*(in-k*y3),y0=t1g*(s[0]+g*xx),y1=t2g*(s[1]+g*y0),y2=t3g*(s[2]+g*y1);
  s[0]+=2.f*g*(xx-y0);s[1]+=2.f*g*(y0-y1);s[2]+=2.f*g*(y1-y2);s[3]+=2.f*g*(y2-(n4/d4)*y3); return y3;}
static inline F lp1(F*z,F x,F g){F v=(x-*z)*g,y=v+*z;*z=y+v;return y;} // trapezoidal one-pole
static inline F svfbp(F*s,F x,F g,F r){F a=1.f/(1.f+g*(g+r)),v3=x-s[1],v1=a*s[0]+a*g*v3,v2=s[1]+g*v1;s[0]=2.f*v1-s[0];s[1]=2.f*v2-s[1];return v1*r;}
static inline F svfhp(F*s,F x,F g,F r){F a=1.f/(1.f+g*(g+r)),v3=x-s[1],v1=a*s[0]+a*g*v3,v2=s[1]+g*v1;s[0]=2.f*v1-s[0];s[1]=2.f*v2-s[1];return x-r*v1-v2;}
static inline F svflp(F*s,F x,F g,F r){F a=1.f/(1.f+g*(g+r)),v3=x-s[1],v1=a*s[0]+a*g*v3,v2=s[1]+g*v1;s[0]=2.f*v1-s[0];s[1]=2.f*v2-s[1];return v2;}
enum{GL,GM,GH,DRV,DOUT,BIAS,LG,LK,LIN,POST,POUT,HG,HR,TMIX,T1,T2,T3,A1,A2,A3,FMIX,FDEL,FFB,CRATE,CBITS,CMIX,GAIN,ES,ET,EFB,EDMP,DRY,WID,LDRV,E1,E2,LOUT,DBYP};
enum{M_LP=4096,M_EQ=1,M_DRV=2,M_LAD=4,M_POST=8,M_HP=16,M_CR=32,M_TALK=64,M_FL=128,M_EC=256,M_WID=512,M_LIM=1024,M_TT=2048};
// turntable: mode 0 live, 1 roll (a slice of the last beat repeated), 2 record (needle speed set from outside)
X void ttMode(int m,int len,float from){ if(m==1){lstart=porg=rw;llen=plen=len;nlen=0;rp=rw;}else if(m==2){if(rmode!=2)rp=(double)rw-1.0;}else if(m==3){nlen=len;m=rmode;} rmode=m; if(m)dmix1=1.f;else dmix1=0.f; }
X void ttRate(float r){rate1=r;}
X float ttLag(void){double d=rw-rp;return (float)d;}
static inline F rd(const F*b,double pos){if(pos<0)return 0.f;int i=(int)pos;F f=(F)(pos-i);const F a=b[(i-1)&(RL-1)],c=b[i&(RL-1)],d=b[(i+1)&(RL-1)],e=b[(i+2)&(RL-1)];F c1=.5f*(d-a),c2=a-2.5f*c+2.f*d-.5f*e,c3=.5f*(e-a)+1.5f*(c-d);return ((c3*f+c2)*f+c1)*f+c;}
static void turntable(int n){ F dr=(rate1-rate)/n; const F xs=1.f/240.f;
  for(int i=0;i<n;i++){ F x[2]={buf[0][i],buf[1][i]};rec[0][rw&(RL-1)]=x[0];rec[1][rw&(RL-1)]=x[1]; rate+=dr; dmix+=clampf(dmix1-dmix,-xs,xs);
    if(dmix>0.f){ F y[2]; if(rmode==1||(rmode==0&&llen>0)){int k=rw-porg,ph=k%llen; if(nlen&&ph==0){plen=llen;llen=nlen;nlen=0;porg=rw;k=0;}else if(k>=llen)plen=llen; const int xf=144; F w=((k>=llen||porg!=lstart)&&ph<xf)?(F)ph/xf:1.f; for(int c=0;c<2;c++){y[c]=rec[c][(lstart+ph)&(RL-1)];if(w<1.f)y[c]=y[c]*w+rec[c][(lstart+plen+ph)&(RL-1)]*(1.f-w);}}
      else{ rp+=rate; if(rp>rw-3)rp=rw-3; if(rp<rw-RL+64)rp=rw-RL+64; F g=clampf(ab(rate)*3.f,0.f,1.f); rgl+=.02f*(g-rgl); for(int c=0;c<2;c++)y[c]=rd(rec[c],rp)*rgl; } // a cartridge hears speed: a resting record is silent
      for(int c=0;c<2;c++)buf[c][i]=x[c]+(y[c]-x[c])*dmix; }
    else if(rmode==0)llen=0;
    rw++; } if(rw>(1<<30)){rw-=RL*512;rp-=RL*512;lstart-=RL*512;} }
X int xAlive(int i){return ch[i].alive;}
X float xGr(void){return ch[NC-1].gr;}
X void xProcess(int id,int n){
  Ch*C=&ch[id];const int on=C->on; F*P=C->cur,D[NP]; F in=1.f/n; if(on&M_TT)turntable(n); int nd=0,dx[NP]; for(int k=0;k<NP;k++){D[k]=(C->tar[k]-P[k])*in;if(D[k]!=0.f)dx[nd++]=k;}
  F mx=0.f;
  for(int i=0;i<n;i++){ for(int k=0;k<nd;k++)P[dx[k]]+=D[dx[k]]; dith=dith*1664525u+1013904223u; const F hush=(F)(int)dith*1e-25f; F v[2]={buf[0][i]+hush,buf[1][i]+hush}; // far below hearing, keeps the filters from computing with vanishing numbers
    if(on&M_EQ)for(int c=0;c<2;c++){ F*s=C->eq[c],x=v[c]; // two crossovers, 24 dB per octave each: taking a band out leaves nothing of it
        const F r=1.41421f; F lo=svflp(s,x,P[E1],r);lo=svflp(s+2,lo,P[E1],r); F hi=svfhp(s+4,x,P[E1],r);hi=svfhp(s+6,hi,P[E1],r); F mi=svflp(s+8,hi,P[E2],r);mi=svflp(s+10,mi,P[E2],r); F t=svfhp(s+12,hi,P[E2],r);t=svfhp(s+14,t,P[E2],r); v[c]=P[GL]*lo+P[GM]*mi+P[GH]*t; }
    if(on&(M_DRV|M_LAD|M_POST)){ V4 x={v[0],v[1],0.f,0.f},a[2],b[2],o[2]; const F li=P[LIN]*(1.f+.55f*P[LK]);
      up2(C->hx[0],&C->hp[0],x,a);
      for(int k=0;k<2;k++){ up2(C->hx[1],&C->hp[1],a[k],b);
        for(int j=0;j<2;j++){ V4 y=b[j]; if(on&M_DRV)y=valve(y*P[DRV]+P[BIAS])*P[DOUT]; if(on&M_LAD)y=ladder(C->lz,&C->lin,y*li,P[LG],P[LK])*P[LOUT]; if(on&M_POST)y=vth(y*P[POST])*P[POUT]; b[j]=y; }
        o[k]=dn2(C->hx[2],&C->hp[2],b[0],b[1]); }
      x=dn2(C->hx[3],&C->hp[3],o[0],o[1]);
      for(int c=0;c<2;c++){F y=x[c]-C->dcx[c]+.9985f*C->dcy[c];C->dcx[c]=x[c];C->dcy[c]=y;v[c]=y;} }
    if(on&(M_LP|M_HP))for(int c=0;c<2;c++){ F x=v[c];
      if(on&M_LP){ F*s=C->ls[c],y=svflp(s,x,P[LG],P[LK]);y=svflp(s+2,y,P[LG],1.41421f);x+=(y-x)*P[DBYP]; }
      if(on&M_HP){ F*s=C->hs[c]; x=svfhp(s,x,P[HG],P[HR]);x=svfhp(s+2,x,P[HG],1.41421f); }
      v[c]=x; }
    if(on&M_CR){ C->cp+=P[CRATE]; if(C->cp>=1.f){C->cp-=(int)C->cp; for(int c=0;c<2;c++){F q=v[c]*P[CBITS];q=(F)(int)(q+(q>0.f?.5f:-.5f));C->cv[c]=q/P[CBITS];}} for(int c=0;c<2;c++)v[c]+=(C->cv[c]-v[c])*P[CMIX]; } // an early sampler: few steps, few pictures per second
    if(on&M_TALK)for(int c=0;c<2;c++){ F x=v[c],y=P[A1]*svfbp(C->tk[c][0],x,P[T1],.13f)+P[A2]*svfbp(C->tk[c][1],x,P[T2],.10f)+P[A3]*svfbp(C->tk[c][2],x,P[T3],.09f); v[c]=x+(y-x)*P[TMIX]; }
    if(on&M_FL){ int p=C->fp=(C->fp+1)&(FL-1); for(int c=0;c<2;c++){ F d=P[FDEL]*(c?1.13f:1.f)+2.f; int k=(int)d;F f=d-k;F y=C->fl[c][(p-k)&(FL-1)]*(1.f-f)+C->fl[c][(p-k-1)&(FL-1)]*f; C->fl[c][p]=v[c]+th(y*P[FFB]); v[c]+=(y)*P[FMIX]; v[c]*=1.f/(1.f+.4f*P[FMIX]); } }
    v[0]*=P[GAIN];v[1]*=P[GAIN];
    if(on&M_EC){ int p=C->ep=(C->ep+1)&(EL-1); F y[2]; for(int c=0;c<2;c++){ F d=clampf(P[ET],8.f,(F)EL-8.f); int k=(int)d;F f=d-k; y[c]=C->ec[c][(p-k)&(EL-1)]*(1.f-f)+C->ec[c][(p-k-1)&(EL-1)]*f; C->ef[c]+=P[EDMP]*(y[c]-C->ef[c]); C->eh[c]+=.012f*(C->ef[c]-C->eh[c]); y[c]=C->ef[c]-C->eh[c]; }
      C->ec[0][p]=v[0]*P[ES]*.9f+v[1]*P[ES]*.1f+th(y[1]*P[EFB]); C->ec[1][p]=th(y[0]*P[EFB])+v[1]*P[ES]*.25f; // the echo walks from side to side, every round trip loses highs and lows, and the tape saturates
      F a=ab(y[0])+ab(y[1]);if(a>mx)mx=a; for(int c=0;c<2;c++)v[c]=v[c]*P[DRY]+y[c]; }
    if(on&M_WID){ F m=.5f*(v[0]+v[1]),s=.5f*(v[0]-v[1])*P[WID]; v[0]=m+s;v[1]=m-s; }
    if(on&M_LIM){ // looks 2.6 ms ahead, turns down before the peak arrives, then a soft ceiling
      int p=C->lp=(C->lp+1)&255; F a0=v[0]*P[LDRV],a1=v[1]*P[LDRV],pk=ab(a0)>ab(a1)?ab(a0):ab(a1); C->la[0][p]=a0;C->la[1][p]=a1;
      if(pk>=C->pkh){C->pkh=pk;C->pkt=128;}else if(--C->pkt<0)C->pkh+=(pk-C->pkh)*.0007f;
      F w=C->pkh>.86f?.86f/C->pkh:1.f; C->env+=(w-C->env)*(w<C->env?.035f:.00028f); C->gr=C->env;
      for(int c=0;c<2;c++){F y=C->la[c][(p-124)&255]*C->env; v[c]=ab(y)<.8f?y:(y>0.f?1.f:-1.f)*(.8f+.19f*th((ab(y)-.8f)/.19f));} }
    F a=ab(v[0])+ab(v[1]);if(a>mx)mx=a; buf[0][i]=v[0];buf[1][i]=v[1]; }
  for(int k=0;k<nd;k++)P[dx[k]]=C->tar[dx[k]];
  if(mx>1e-5f)C->alive=1;else C->alive=0;
}
