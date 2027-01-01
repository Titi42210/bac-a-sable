# Explosion : petit simulateur de fluide (air chaud, tourbillons, combustion) puis rendu de volume. 36 images.
import numpy as np,time
from scipy.ndimage import map_coordinates as mc,gaussian_filter as gf,zoom
from PIL import Image
t0=time.time();N=96;g=np.random.default_rng(3);I=np.stack(np.meshgrid(*[np.arange(N,dtype=np.float32)]*3,indexing='ij'));k=np.stack(np.meshgrid(*[np.fft.fftfreq(N)]*2,np.fft.rfftfreq(N),indexing='ij')).astype(np.float32)*2*np.pi;k2=(k**2).sum(0);k2[0,0,0]=1
c=np.array([N/2,N/2,11]);d=I-c[:,None,None,None];r=np.sqrt((d**2).sum(0))
n=lambda s:(lambda a:a/a.std())(gf(g.normal(size=(N,)*3),s,mode='wrap')).astype(np.float32)
b=n(5)*2.2+n(2.5)*1.0;R=10+b*1.3;S=np.clip((R-r)/2,0,1);D=S*1.0;T=S*(1.25+.18*n(3));F=S*(1+.25*n(4));V=d/np.maximum(r,1)*S*(3.6+n(4)*1.1);V[2]=np.abs(V[2])*1.25+S*1.0
# quelques jets qui partent plus loin
for a in np.linspace(0,6.28,9)[:-1]:
    u=np.array([np.cos(a+.3),np.sin(a+.3),.55+.5*g.random()]);p=(d*u[:,None,None,None]).sum(0);q=np.sqrt(np.maximum(0,r**2-p**2));J=np.clip(1-q/3.2,0,1)*(p>0)*(r<16);V+=u[:,None,None,None]*J*3.4;T+=J*.5;D+=J*.4;F+=J*.5
def proj(V,S=None):
    W=np.fft.rfftn(V,axes=(1,2,3));p=(k*W).sum(0)/k2;W=W-k*p
    if S is not None:W=W-1j*k*np.fft.rfftn(S)/k2
    return np.fft.irfftn(W,s=(N,)*3,axes=(1,2,3)).astype(np.float32)
def adv(A,P):return mc(A,P,order=1,mode='nearest')
def rend(D,T,R=176):
    th=.62;Z=np.linspace(0,N-1,R);o=np.linspace(-N*.68,N*.68,150);x=np.linspace(0,N-1,R);ry=np.linspace(N*.5,-N*.5,R)
    X,H,Y=np.meshgrid(x,ry,o,indexing='ij');yy=N/2+Y*np.cos(th)-H*np.sin(th);zz=N*.47+H*np.cos(th)+Y*np.sin(th);P=np.stack([X,yy,zz])
    sh=np.exp(-np.cumsum(D[::-1],0)[::-1]*.34)*.72+np.exp(-np.cumsum(D[:,:,::-1],2)[:,:,::-1]*.2)*.28
    dn=mc(D,P,order=1);tt=mc(T,P,order=1);ss=mc(sh.astype(np.float32),P,order=1);w=.72;al=1-np.exp(-np.clip(dn-.03,0,None)*1.5*w);tr=np.cumprod(1-al[:,:,::-1],2);tr=np.concatenate([np.ones_like(tr[:,:,:1]),tr[:,:,:-1]],2)[:,:,::-1]
    h=np.clip((tt-.22)/1.5,0,1)[...,None];em=np.concatenate([np.clip(h*2.3,0,1)**1.3,np.clip(h*1.5-.16,0,1)**1.7*.72,np.clip(h*1.5-.72,0,1)**1.8*.5],-1)*(h**1.0)*5.5;li=np.array([.62,.47,.35])*(.06+1.3*ss[...,None]**1.25)
    # la lueur du feu éclaire la fumée voisine
    C=((li*.5+em)*(al*tr)[...,None]).sum(2);A=1-np.prod(1-al,2);return np.concatenate([C,A[...,None]],-1).transpose(1,0,2).astype(np.float32)
from concurrent.futures import ThreadPoolExecutor as E
ex=E(4);im=[];vu=[0]+[int(round(1.5*i**1.13)) for i in range(1,36)];st=0
fut=[]
for i in range(vu[-1]+1):
    if i in vu:fut.append(ex.submit(rend,D.copy(),T.copy()))
    P=I-np.clip(V,-7,7);V=np.stack(list(ex.map(lambda a:adv(a,P),V)));D,T,F=ex.map(lambda a:adv(a,P),(D,T,F))
    V[2]+=np.clip(T,0,2)*.135-D*.012;V*=.972
    w=np.stack([np.gradient(V[2],axis=1)-np.gradient(V[1],axis=2),np.gradient(V[0],axis=2)-np.gradient(V[2],axis=0),np.gradient(V[1],axis=0)-np.gradient(V[0],axis=1)]);m=np.sqrt((w**2).sum(0));G=np.stack(np.gradient(m));G/=np.sqrt((G**2).sum(0))+1e-4;V+=np.cross(G,w,axis=0)*.5
    V[2][:,:,:3]=np.maximum(0,V[2][:,:,:3]);tb=np.stack([n(1.6),n(1.6),n(1.6)])*np.clip(D+T,0,1)*(.34 if i<16 else .13);V=proj(V+tb,np.clip(T,0,1.5)*(.42*np.exp(-i/3.2)) if i<12 else None);b=np.clip(F,0,1)*.045;F-=b;T=(T+b*1.5)*(.955 if i<12 else .93);D=(D+b*.9)*(.992 if i<34 else .975)
im=[f.result() for f in fut];R=im[0].shape[0]
e=np.clip(np.minimum.reduce([np.arange(R),np.arange(R)[::-1]])/8,0,1);e=np.minimum.outer(e,e)[...,None];L=[a*e*min(1,(36-i)/9) for i,a in enumerate(im)]
Q=np.concatenate([np.concatenate(L[j*6:j*6+6],1) for j in range(6)],0);rgb=np.sqrt(np.clip(Q[...,:3]/6,0,1));Image.fromarray((np.concatenate([rgb,np.clip(Q[...,3:],0,1)],-1)*255).astype(np.uint8)).save('jeu/boum.webp',quality=85,method=6,exact=True)
v=Q[...,:3]+np.array([.42,.27,.15])*(1-Q[...,3:]);Image.fromarray((np.clip(v/(1+v*.4),0,1)**.45*255).astype(np.uint8)).save('/tmp/boum.png');print('FIN',round(time.time()-t0),Q.shape)
