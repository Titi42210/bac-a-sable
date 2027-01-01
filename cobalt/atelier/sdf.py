import numpy as np, xatlas, fast_simplification as fs, json, sys, os
from skimage import measure
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
F=np.float32
_r=np.random.default_rng(3); _N=gaussian_filter(_r.random((64,64,64)).astype(F),1.0,mode='wrap'); _N=(_N-_N.min())/(_N.max()-_N.min())
def bruit(p,e): # bruit doux périodique, e = taille d'un grain
    return map_coordinates(_N,(p.T/e*2)%64,order=1,mode='grid-wrap').astype(F)
def fbm(p,e): return bruit(p,e)*.55+bruit(p+7.3,e/2)*.28+bruit(p+3.1,e/4)*.17
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return (np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])).astype(F)
def caps(a,b,r1,r2=None):
    a=np.array(a,F);b=np.array(b,F);r2=r1 if r2 is None else r2;ab=b-a;L=max(1e-9,float(ab@ab))
    def f(p):
        t=np.clip((p-a)@ab/L,0,1); return np.linalg.norm(p-a-t[:,None]*ab,axis=1)-(r1+(r2-r1)*t)
    f.b=(np.minimum(a-r1,b-r2)-.0,np.maximum(a+r1,b+r2)); f.b=(np.minimum(np.minimum(a,b)-max(r1,r2),a-r1),np.maximum(a,b)+max(r1,r2)); return f
def boite(c,t,r=.02,R=None):
    c=np.array(c,F);h=np.array(t,F)/2;r=min(r,float(h.min())*.98)
    def f(p):
        q=p-c
        if R is not None: q=q@R
        q=np.abs(q)-(h-r); return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
    e=h if R is None else np.abs(R)@h; f.b=(c-e,c+e); return f
def ell(c,t,R=None):
    c=np.array(c,F);h=np.array(t,F)
    def f(p):
        q=p-c
        if R is not None:q=q@R
        k0=np.linalg.norm(q/h,axis=1);k1=np.linalg.norm(q/(h*h),axis=1)+1e-9;return k0*(k0-1)/k1
    e=h if R is None else np.abs(R)@h; f.b=(c-e,c+e); return f
def cyl(a,b,r,bi=.01):
    a=np.array(a,F);b=np.array(b,F);ab=b-a;L=float(np.linalg.norm(ab));u=ab/L
    def f(p):
        q=p-a;t=q@u;d=np.linalg.norm(q-t[:,None]*u,axis=1)-r+bi;h=np.abs(t-L/2)-L/2+bi
        return np.minimum(np.maximum(d,h),0)+np.hypot(np.maximum(d,0),np.maximum(h,0))-bi
    f.b=(np.minimum(a,b)-r,np.maximum(a,b)+r);return f
def tronque(f,g): # f moins g
    h=lambda p:np.maximum(f(p),-g(p)); h.b=f.b; return h
def inter(f,g):
    h=lambda p:np.maximum(f(p),g(p)); h.b=f.b; return h
def miroir(f): 
    h=lambda p:f(p*np.array([-1,1,1],F)); a,b=f.b; h.b=(np.array([-b[0],a[1],a[2]]),np.array([-a[0],b[1],b[2]])); return h
def dep(f,t,R=None,s=1.):
    t=np.array(t,F)
    def h(p):
        q=p-t
        if R is not None:q=q@R
        return f(q/s)*s
    a,b=f.b; C=np.array([[x,y,z] for x in(a[0],b[0]) for y in(a[1],b[1]) for z in(a[2],b[2])])*s
    if R is not None:C=C@R.T
    h.b=(C.min(0)+t,C.max(0)+t);return h
class M:
    def __init__(s,nom): s.nom=nom;s.P=[];s.mats=[]
    def a(s,f,mat,k=0.,sym=0):
        for g in ([f,miroir(f)] if sym else [f]): s.P.append((g,mat,k))
        return s
    def d(s,p,mats):
        D=np.full(len(p),1e3,F);I=np.zeros(len(p),np.int16);N=list(mats)
        for g,m,k in s.P:
            a,b=g.b; e=np.maximum(np.maximum(a-p,p-b),0).max(1); ok=e<np.minimum(D,.35)+k+.02
            if not ok.any(): continue
            v=g(p[ok]).astype(F); mt=mats[m]
            if mt.get('pli'): v=v+(bruit(p[ok]*np.array([1,.55,1],F),.11)-.5)*mt['pli']
            if mt.get('rocher'): v=v+(fbm(p[ok],mt['rocher'][0])-.5)*mt['rocher'][1]
            if mt.get('pan'):
                q=p[ok]; w=mt['panl'] if 'panl' in mt else .012
                for ax in range(3):
                    u=np.abs(((q[:,ax]/mt['pan']+.37)%1)-.5)*mt['pan']; v=v+mt.get('panp',.012)*np.clip(1-u/w,0,1)
            o=D[ok]; win=v<o
            if k>0: h=np.clip(.5+.5*(o-v)/k,0,1); nv=o*(1-h)+v*h-k*h*(1-h)
            else: nv=np.minimum(o,v)
            D[ok]=nv; J=I[ok]; J[win]=N.index(m); I[ok]=J
        return D,I
def grille(mod,mats,pas):
    a=np.min([g.b[0] for g,_,_ in mod.P],0)-3*pas-.02;b=np.max([g.b[1] for g,_,_ in mod.P],0)+3*pas+.02
    n=np.ceil((b-a)/pas).astype(int)+1; ax=[a[i]+np.arange(n[i])*pas for i in range(3)]; V=np.empty(n,F)
    yz=np.stack(np.meshgrid(ax[1],ax[2],indexing='ij'),-1).reshape(-1,2).astype(F)
    bl=max(1,400000//len(yz))
    for i in range(0,n[0],bl):
        X=ax[0][i:i+bl]; p=np.concatenate([np.repeat(X,len(yz))[:,None].astype(F),np.tile(yz,(len(X),1))],1); V[i:i+bl]=mod.d(p,mats)[0].reshape(len(X),n[1],n[2])
    return V,a
def grad(mod,mats,p,e):
    g=np.empty_like(p)
    for i in range(3): o=np.zeros(3,F);o[i]=e; g[:,i]=mod.d(p+o,mats)[0]-mod.d(p-o,mats)[0]
    return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
def construit(mod,mats,pas,tris,taille,camo=None,sol=0.,plat=False,ech=1.):
    V,a=grille(mod,mats,pas); v,f,_,_=measure.marching_cubes(V,0,spacing=(pas,)*3); v=(v+a).astype(F)
    f=f[:,::-1] if True else f
    vs,fa=fs.simplify(v,f.astype(np.int32),target_count=min(tris,len(f)),agg=5)
    vs=vs.astype(F)
    # orientation vers l'extérieur
    n=np.cross(vs[fa[:,1]]-vs[fa[:,0]],vs[fa[:,2]]-vs[fa[:,0]]); 
    if np.mean(np.sum(n*grad(mod,mats,vs[fa].mean(1),pas),1)>0)<.5: fa=fa[:,::-1]
    at=xatlas.Atlas();at.add_mesh(vs,fa.astype(np.uint32)); po=xatlas.PackOptions();po.resolution=taille;po.padding=max(2,taille//170);po.bilinear=True;co=xatlas.ChartOptions();co.max_iterations=3;at.generate(co,po)
    vm,idx,uv=at[0]; vs=vs[vm]; W,H=at.width,at.height; uv=uv.copy()
    # remplissage des texels
    T=taille; pos=np.zeros((T,T,3),F);cv=np.zeros((T,T),bool);U=uv*T-.5
    for t in idx:
        A,B,C=U[t]; x0,y0=np.floor(np.minimum(np.minimum(A,B),C)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(A,B),C)).astype(int)
        gx,gy=np.meshgrid(np.arange(max(0,x0-1),min(T,x1+2)),np.arange(max(0,y0-1),min(T,y1+2))); de=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])
        if abs(de)<1e-9: continue
        w1=((gx-A[0])*(C[1]-A[1])-(C[0]-A[0])*(gy-A[1]))/de;w2=((B[0]-A[0])*(gy-A[1])-(gx-A[0])*(B[1]-A[1]))/de
        m=(w1>-.12)&(w2>-.12)&(w1+w2<1.12); w1,w2=w1[m],w2[m]; pos[gy[m],gx[m]]=vs[t[0]]*(1-w1-w2)[:,None]+vs[t[1]]*w1[:,None]+vs[t[2]]*w2[:,None]; cv[gy[m],gx[m]]=1
    p=pos[cv]; 
    for _ in range(3): p=p-grad(mod,mats,p,pas*.6)*np.clip(mod.d(p,mats)[0],-.06,.06)[:,None]
    N=grad(mod,mats,p,pas*.5); d,I=mod.d(p,mats)
    ao=np.ones(len(p),F); L=float(np.max(v.max(0)-v.min(0)))
    for k,w in ((.02,.6),(.045,.5),(.09,.45)):
        s=k*L; ao-=w*np.clip((s-mod.d(p+N*s,mats)[0])/s,0,1)
    ao=np.clip(ao,.05,1)*np.clip(.72+.28*N[:,1]+.1,.45,1)
    e=.012*L; cb=np.clip((mod.d(p-N*e,mats)[0]+e)/e,0,1) # arêtes vives
    N0=list(mats); col=np.zeros((len(p),3),F);ro=np.zeros(len(p),F);me=np.zeros(len(p),F);em=np.zeros(len(p),F)
    lin=lambda h:(np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.)**2.2
    for i,mn in enumerate(N0):
        q=I==i
        if not q.any(): continue
        m=mats[mn];P=p[q];c=np.tile(lin(m['c']),(q.sum(),1)).astype(F)
        if m.get('camo'):
            b=fbm(P,m.get('ce',.2));b2=fbm(P+11,m.get('ce',.2)*.8); c[b>.55]=lin(m['camo'][0]);c[b2>.57]=lin(m['camo'][1]);
            if len(m['camo'])>2:c[(b2<.38)]=lin(m['camo'][2])
        g=fbm(P,.035*L/1.7);c*=(.82+.36*g)[:,None];r=np.full(len(P),m.get('r',.8),F)+(g-.5)*.2;mt=np.full(len(P),m.get('m',0.),F)
        if m.get('use'):
            w=np.clip((cb[q]-.28)*4*m['use']*(.3+1.4*bruit(P+5,.05*L/1.7)),0,1);c=c*(1-w)[:,None]+w[:,None]*lin('#8f9499');r=r*(1-w)+.4*w;mt=mt*(1-w)+.85*w
        if sol>0:
            y=np.clip(1-(P[:,1]-v[:,1].min())/(sol*L),0,1)*(.4+.9*fbm(P+2,.1*L/1.7));y=np.clip(y,0,.8);c=c*(1-y)[:,None]+y[:,None]*lin('#6b5d4c');r=r*(1-y)+.95*y;mt*=1-y
        A=ao[q] if not m.get('e') else np.ones(q.sum())
        col[q]=c*(.25+.75*A)[:,None];ro[q]=r;me[q]=mt;em[q]=m.get('e',0)
    def im(x): 
        o=np.zeros((T,T,3),F);o[cv]=x;m=cv.copy()
        for _ in range(6): # débord pour éviter les coutures
            for ax,s in((0,1),(0,-1),(1,1),(1,-1)):
                r=np.roll(o,s,ax);rm=np.roll(m,s,ax);n=rm&~m;o[n]=r[n];m|=n
        o[~m]=x.mean(0);return (np.clip(o,0,1)*255+.5).astype(np.uint8)
    os.makedirs('out',exist_ok=True);n=mod.nom
    Image.fromarray(im(np.clip(col,0,1)**(1/2.2))).save(f'out/{n}_c.webp',quality=86,method=6);Image.fromarray(im(N*.5+.5)).save(f'out/{n}_n.webp',quality=90,method=6);Image.fromarray(im(np.stack([em,np.clip(ro,.05,1),np.clip(me,0,1)],1))).save(f'out/{n}_m.webp',quality=82,method=6)
    Nv=grad(mod,mats,vs,pas)
    np.savez(f'out/{n}.npz',p=vs*ech,n=Nv,u=uv,i=idx.astype(np.uint16 if len(vs)<65536 else np.uint32)); print(n,len(idx),'tris',len(vs),'pts',flush=True)
