# Bells and gongs from their cross-section: solid finite elements of revolution (8-node rings, one Fourier order at a time).
# Shapes are for 1 m diameter. The church bell is tuned like on a lathe: metal is taken off inside until the partials fit.
# python3 bells.py  ->  ../bells.json
import numpy as np, json, os, sys
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import eigsh
from scipy.interpolate import PchipInterpolator
from scipy.optimize import least_squares
from scipy.special import h1vp
GP=np.array([-1,1])/np.sqrt(3)
def shape(x,e):
    n=[];X=[-1,1,1,-1];Y=[-1,-1,1,1]
    N=np.zeros(8);dx=np.zeros(8);de=np.zeros(8)
    for i in range(4):
        a=1+X[i]*x;b=1+Y[i]*e;N[i]=.25*a*b*(X[i]*x+Y[i]*e-1);dx[i]=.25*X[i]*b*(2*X[i]*x+Y[i]*e);de[i]=.25*Y[i]*a*(X[i]*x+2*Y[i]*e)
    N[4]=.5*(1-x*x)*(1-e);dx[4]=-x*(1-e);de[4]=-.5*(1-x*x)
    N[5]=.5*(1+x)*(1-e*e);dx[5]=.5*(1-e*e);de[5]=-(1+x)*e
    N[6]=.5*(1-x*x)*(1+e);dx[6]=-x*(1+e);de[6]=.5*(1-x*x)
    N[7]=.5*(1-x)*(1-e*e);dx[7]=-.5*(1-e*e);de[7]=-(1-x)*e
    return N,dx,de
SH=[shape(x,e) for x in GP for e in GP]
G3=np.array([-np.sqrt(.6),0,np.sqrt(.6)]);W3=np.array([5,8,5])/9
SH3=[(shape(x,e),wx*we) for x,wx in zip(G3,W3) for e,we in zip(G3,W3)]
def mesh(mid,th):   # mid: points along the middle line at element ends and middles (2n+1,2); th: thickness there
    t=np.gradient(mid,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];nr=np.stack([t[:,1],-t[:,0]],1) # normal
    a=mid-nr*th[:,None]/2;b=mid+nr*th[:,None]/2;n=(len(mid)-1)//2;P=[];ids={}
    def nd(k,s):
        if (k,s) not in ids: ids[(k,s)]=len(P);P.append(a[k] if s==0 else b[k] if s==2 else mid[k])
        return ids[(k,s)]
    E=[[nd(2*i,0),nd(2*i+2,0),nd(2*i+2,2),nd(2*i,2),nd(2*i+1,0),nd(2*i+2,1),nd(2*i+1,2),nd(2*i,1)] for i in range(n)]
    return np.array(P),np.array(E),ids,nr
def assemble(P,E,m,Em,nu,rho):
    c=Em/((1+nu)*(1-2*nu));D=np.zeros((6,6));D[:3,:3]=c*nu;D[range(3),range(3)]=c*(1-nu);D[range(3,6),range(3,6)]=Em/2/(1+nu)
    ne=len(E);X=P[E];K=np.zeros((ne,24,24));M=np.zeros((ne,24,24))
    for N,dx,de in SH: # reduced integration keeps thin walls soft enough
        J=np.stack([np.einsum('i,eij->ej',dx,X),np.einsum('i,eij->ej',de,X)],1);dt=J[:,0,0]*J[:,1,1]-J[:,0,1]*J[:,1,0];s=np.sign(dt);iJ=np.linalg.inv(J)
        g=np.einsum('eij,jk->eik',iJ,np.stack([dx,de]));r=np.einsum('i,ei->e',N,X[:,:,0]);r=np.maximum(r,1e-6)
        B=np.zeros((ne,6,24));B[:,0,0::3]=g[:,0];B[:,1,0::3]=N/r[:,None];B[:,1,1::3]=m*N/r[:,None];B[:,2,2::3]=g[:,1]
        B[:,3,0::3]=g[:,1];B[:,3,2::3]=g[:,0];B[:,4,0::3]=-m*N/r[:,None];B[:,4,1::3]=g[:,0]-N/r[:,None];B[:,5,1::3]=g[:,1];B[:,5,2::3]=-m*N/r[:,None]
        w=np.abs(dt)*r;K+=np.einsum('eki,kl,elj,e->eij',B,D,B,w)
    for (N,dx,de),wt in SH3:
        J=np.stack([np.einsum('i,eij->ej',dx,X),np.einsum('i,eij->ej',de,X)],1);dt=np.abs(J[:,0,0]*J[:,1,1]-J[:,0,1]*J[:,1,0]);r=np.einsum('i,ei->e',N,X[:,:,0]);NN=np.outer(N,N)
        for k in range(3): M[:,k::3,k::3]+=NN*(rho*wt*dt*r)[:,None,None]
    f=np.pi*(2 if m==0 else 1);d=(E[:,:,None]*3+np.arange(3)).reshape(ne,24);I=np.repeat(d,24,1).ravel();Jx=np.tile(d,(1,24)).ravel();n=3*len(P)
    return coo_matrix((K.ravel()*f,(I,Jx)),(n,n)).tocsc(),coo_matrix((M.ravel()*f,(I,Jx)),(n,n)).tocsc()
def modes(mid,th,m,nev,Em=1.0e11,nu=.34,rho=8700,clamp=0,sig=None):
    P,E,ids,nr=mesh(mid,th);K,M=assemble(P,E,m,Em,nu,rho);n=3*len(P);fix=set()
    for i,(r,z) in enumerate(P):
        if m==0: fix.add(3*i+1)
        if clamp and r<clamp: fix.update([3*i,3*i+1,3*i+2])
        elif r<1e-4:
            if m==0: fix.add(3*i)
            elif m==1: fix.add(3*i+2)
            else: fix.update([3*i,3*i+1,3*i+2])
    fr=np.array([i for i in range(n) if i not in fix]);K=K[fr][:,fr];M=M[fr][:,fr]
    s=(2*np.pi*(sig or 30))**2;w2,V=eigsh(K,k=nev+ (3 if m<2 else 0),M=M,sigma=-s,which='LM');o=np.argsort(w2);w2=w2[o];V=V[:,o];U=np.zeros((n,len(w2)));U[fr]=V
    keep=w2>(2*np.pi*(sig or 30)*.3)**2;return np.sqrt(np.maximum(w2[keep],0))/2/np.pi,U[:,keep],(P,E,ids,nr)
def sigma_m(m,x):  # radiation efficiency of a cylinder that swings with m waves around it
    x=np.maximum(x,1e-3);return np.minimum(1.6,2/(np.pi*x*np.abs(h1vp(m,x))**2))
# ---------- the church bell ----------
OUT=np.array([[.500,.000],[.492,.030],[.474,.065],[.449,.100],[.415,.145],[.381,.200],[.350,.265],[.326,.335],[.308,.410],[.295,.490],[.285,.570],[.275,.640],[.258,.700],[.225,.742],[.175,.765],[.110,.780],[.045,.786]])
def arclen(p):return np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
SO=arclen(OUT);SO/=SO[-1]
KS=np.array([0,.035,.085,.15,.23,.33,.46,.60,.72,.84,1.])   # where the wall thickness is set, from the lip upwards
T0=np.array([.020,.050,.077,.058,.041,.032,.028,.026,.028,.034,.040])
def bell(T,n=46):
    # points crowd near the lip
    u=np.linspace(0,1,2*n+1);s=.75*u+.25*u**2.2;fr=PchipInterpolator(SO,OUT[:,0]);fz=PchipInterpolator(SO,OUT[:,1]);o=np.stack([fr(s),fz(s)],1);th=PchipInterpolator(KS,T)(s)
    t=np.gradient(o,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];nr=np.stack([-t[:,1],t[:,0]],1)  # inwards
    if nr[len(nr)//2,0]>0: nr=-nr
    return o+nr*th[:,None]/2,th,o,nr
GOAL=np.array([.5,1,1.2,1.5,2,3.0,4.15])   # hum, prime, minor third, fifth, nominal, twelfth, upper octave
def partials(T,n=34):
    mid,th,_,_=bell(T,n);a=modes(mid,th,2,2,clamp=.05)[0];b=modes(mid,th,3,2,clamp=.05)[0];c=[modes(mid,th,m,1,clamp=.05)[0][0] for m in(4,5,6)]
    return np.array([a[0],a[1],b[0],b[1],*c])
def tune():
    WT=np.array([1,1,1,1,1,.12,.08])
    def res(x):
        T=T0*np.exp(x);f=partials(T);r=f/(f[4]/2)
        T=T0*np.exp(x[:len(T0)]);L=np.log(T);return np.r_[1200*np.log2(r/GOAL)*WT/5,x*2.5,np.diff(x,2)*11,(f[4]/860-1)*6]
    r=least_squares(res,np.zeros(len(T0)),diff_step=.01,max_nfev=14);return T0*np.exp(r.x)

# ---------- the bossed gong: raised knob, slightly domed face, rim turned back ----------
def gong(x,n=46):  # x: knob radius, knob height, face rise, rim depth, thickness, rim angle; all for 1 m diameter
    rb,hb,rise,dep,t,ang=x;pts=[]
    for a in np.linspace(0,1,9): pts.append([rb*a,rise+hb*(np.cos(np.pi*a)+1)/2*(1-.0*a)])
    for a in np.linspace(0,1,9)[1:]: pts.append([rb+(.455-rb)*a,rise*(1-a**2)])
    for a in np.linspace(0,1,6)[1:]: pts.append([.455+.040*np.sin(a*ang),-.040*(1-np.cos(a*ang))])
    e=pts[-1];
    for a in np.linspace(0,1,5)[1:]: pts.append([e[0]+dep*a*np.cos(ang),e[1]-dep*a*np.sin(ang)])
    p=np.array(pts);s=arclen(p);q=np.linspace(0,s[-1],2*n+1);mid=np.stack([PchipInterpolator(s,p[:,0])(q),PchipInterpolator(s,p[:,1])(q)],1);mid[0,0]=0
    return mid,t*(1-.25*np.clip(mid[:,0]/.46,0,1))   # hammered thinner towards the edge
def gongtune():
    x0=np.array([.085,.045,.012,.10,.0060,1.75])
    def res(d):
        f=modes(*gong(x0*np.exp(d),30),0,4,sig=20)[0];g=modes(*gong(x0*np.exp(d),30),2,1,sig=20)[0]
        return np.r_[1200*np.log2(f[1]/f[0]/2)/12,1200*np.log2(f[2]/f[0]/3.98)/60,1200*np.log2(f[0]/82)/60,d*3]
    r=least_squares(res,np.zeros(6),diff_step=.01,max_nfev=14);return x0*np.exp(r.x)
# ---------- the opera gong: flat middle that rings, sloping shoulder, rim turned back ----------
def luo(n=60):
    pts=[[.19*a,.045] for a in np.linspace(0,1,7)]+[[.19+.26*a,.045*(1-a)**1.0] for a in np.linspace(0,1,8)[1:]]+[[.45+.04*np.sin(a*1.5),-.04*(1-np.cos(a*1.5))] for a in np.linspace(0,1,5)[1:]]
    e=pts[-1];pts+=[[e[0]+.003*a,e[1]-.07*a] for a in np.linspace(0,1,4)[1:]];p=np.array(pts);s=arclen(p);q=np.linspace(0,s[-1],2*n+1)
    mid=np.stack([PchipInterpolator(s,p[:,0])(q),PchipInterpolator(s,p[:,1])(q)],1);mid[0,0]=0;return mid,.0044+0*q
def sigma_dish(m,ka): # a dish without a baffle: front and back cancel each other at low frequencies
    y=(ka/(1.7+.8*m))**(2*m+4);return y/(1+y)
# ---------- table for the engine ----------
def table(mid,th,mmax,fmax,strike,clamp=0,nev=8,inner=.3,sig=None,dish=0):
    """f (Hz), modal mass seen by the striker (kg), radiating surface (m2, already times efficiency), m -- for 1 m diameter"""
    L=[]
    for m in range(0,mmax+1):
        f,U,(P,E,ids,nr)=modes(mid,th,m,nev,clamp=clamp,sig=sig);k=np.arange(len(mid)); 
        side=[ids[(i,2)] if (i,2) in ids else -1 for i in k];X=np.array([P[s] for s in side]);sg=1
        ds=np.gradient(np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))])
        is_=np.argmin(np.abs(np.r_[0,np.cumsum(np.linalg.norm(np.diff(mid,axis=0),axis=1))]-strike))
        for j in range(len(f)):
            if f[j]>fmax: break
            u=U[:,j].reshape(-1,3);un=np.array([u[s][0]*nr[i,0]+u[s][2]*nr[i,1] for i,s in enumerate(side)]);ps=un[is_]
            A=np.pi*(2 if m==0 else 1);x=2*np.pi*f[j]/343*np.maximum(X[:,0],1e-3);S=(1+(0 if dish else inner))*np.sum((sigma_dish(m,2*np.pi*f[j]/343*.5) if dish else sigma_m(m,x))*un**2*X[:,0]*ds)*A
            if ps**2<1e-9: continue
            L.append([f[j],1/ps**2,S/ps**2,m])
    return sorted(L)
if __name__=='__main__':
    T=tune();f=partials(T,46);print('bell on the lathe',np.round(f,1),np.round(1200*np.log2(f/(f[4]/2)/GOAL)),np.round(T,4).tolist())
    mid,th,_,_=bell(T,60);s=arclen(mid);B=table(mid,th,14,7600,s[np.argmin(np.abs(mid[:,1]-.075))],clamp=.05);P,E,ids,nr=mesh(mid,th);mb=assemble(P,E,0,1e11,.34,8700)[1][0::3][:,0::3].sum()
    x=gongtune();mg,tg=gong(x,70);G=table(mg,tg,12,3600,0.02,nev=12,sig=20,dish=1);P,E,ids,nr=mesh(mg,tg);gm=assemble(P,E,0,1e11,.34,8700)[1][0::3][:,0::3].sum()
    print('gong',np.round(x,4).tolist(),'mass',round(gm,2),'m=0:',[round(q[0],1) for q in G if q[3]==0][:7],'m=1',[round(q[0],1) for q in G if q[3]==1][:4])
    ml,tl=luo();Lu=table(ml,tl,10,3400,0.03,nev=12,sig=20,dish=1);print('opera gong m=0',[round(q[0],1) for q in Lu if q[3]==0][:6],'at 28 cm',[round(q[0]/.28) for q in Lu if q[3]==0][:4],len(Lu))
    rd=lambda L,f1:[[float('%.5g'%(a/f1)),float('%.4g'%b),float('%.4g'%c),d] for a,b,c,d in L]
    fg=[q[0] for q in G if q[3]==0][0]
    o=dict(bell=dict(f=round(float(f[4]/2),2),mass=round(float(mb),1),p=rd(B,f[4]/2),out=np.round(OUT,3).tolist()),gong=dict(f=round(float(fg),2),mass=round(float(gm),2),p=rd(G,fg)),luo=dict(f=round(float([q[0] for q in Lu if q[3]==0][0]),2),p=rd(Lu,[q[0] for q in Lu if q[3]==0][0])))
    json.dump(o,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','bells.json'),'w'),separators=(',',':'));print(len(B),len(G),'modes')
