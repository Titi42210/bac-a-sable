import numpy as np
from scipy.ndimage import gaussian_filter as gf, sobel
from PIL import Image
D='../modeles/';T=1024
def n(s,g,an=None):
    r=np.random.default_rng(g).standard_normal((T,T));a=gf(r,s if an is None else an,mode='wrap');return (a-a.mean())/a.std()
def fb(s,g):return n(s,g)*.6+n(s/2,g+1)*.35+n(s/4,g+2)*.2
li=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
mx=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
def sauve(nom,c,h,r,f,q=74,t=T):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f;N=np.stack([-gx,gy,np.ones_like(h)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    I=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).resize((t,t),Image.LANCZOS)
    I(c).save(D+nom+'_c.webp',quality=q,method=6);R=N*.5+.5;I(R).save(D+nom+'_n.webp',quality=q-10,method=6);I(np.stack([np.zeros_like(r),r,np.zeros_like(r)],-1)).save(D+nom+'_m.webp',quality=70,method=6);I2=Image.open(D+nom+'_m.webp').resize((t//2,t//2));I2.save(D+nom+'_m.webp',quality=70)
Y,X=np.mgrid[0:T,0:T]/T
def fissures(g,s=60,w=.035): a=n(s,g);b=n(s*.3,g+5)*.25;v=np.abs(a+b);return np.clip(1-v/w,0,1)*(n(90,g+9)>.15)
# 0 digue : grandes dalles de béton
gr=fb(3,1);ta=fb(60,2);co=np.ones((T,T,1))*li('#8e8b83');c=co*(1+.045*gr+.07*ta)[...,None];h=gr*.25
jx=np.minimum((X*3)%1,1-(X*3)%1)/3;jy=np.minimum((Y*2)%1,1-(Y*2)%1)/2;j=np.clip(1-np.minimum(jx,jy)/.0035,0,1);bord=np.clip(1-np.minimum(jx,jy)/.02,0,1)
f=fissures(4);c=mx(c,li('#3b3934'),np.clip(j*.85+f*.6+bord*.12,0,1));h=h-j*5-f*3;tache=np.clip(n(28,7)-1.1,0,1);c=mx(c,li('#4f4b44'),tache*.5)
lg=((np.abs(X-.045)<.008)|(np.abs(X-.955)<.008))*(.55+.45*(n(4,8)>-.4));c=mx(c,li('#c99b2e'),lg*.75);sauve('sol0',c,h,np.clip(.86+.05*gr-tache*.35,0,1),.35)
# 1 canyon : piste de bitume ensablée
a=n(1.0,11);ta=fb(50,12);c=np.ones((T,T,1))*li('#5a524a')*(1+.13*a+.08*ta)[...,None];h=a*.5;f=fissures(13,70,.04);c=mx(c,li('#2a2622'),f*.8);h-=f*3
lb=(np.abs(X-.5)<.008)*((Y*2)%1<.5)*(n(3,14)>-.6);c=mx(c,li('#c9bda0'),lb*.8);sb=np.clip((np.abs(X-.5)-.36)/.12+n(40,15)*.3+n(9,16)*.16,0,1);rid=np.sin((Y*46+n(50,17)*.8)*6.283);sable=np.ones((T,T,1))*li('#b98a5c')*(1+.05*n(1.2,18)+.05*rid*sb)[...,None];c=mx(c,sable,sb);po=np.clip(n(55,19)*.35-.1,0,.5);c=mx(c,li('#b08660')*np.ones((T,T,3)),po);h=h*(1-sb)+sb*(rid*1.1+n(1.2,18)*.25);sauve('sol1',c,h,np.clip(.88+.06*sb,0,1),.33)
# 2 ville : bitume mouillé
a=n(1.1,21);c=np.ones((T,T,1))*li('#3f434a')*(1+.15*a+.08*fb(50,22))[...,None];h=a*.5;f=fissures(23,80,.03);c=mx(c,li('#1b1d20'),f*.8);fl=np.clip(fb(46,24)*.9-.35,0,1);
for x0 in(.335,.665): lb=(np.abs(X-x0)<.007)*((Y*2)%1<.45)*(n(3,25)>-.7);c=mx(c,li('#c6cad2'),lb*.8)
lg=(np.abs(X-.035)<.006)|(np.abs(X-.965)<.006);c=mx(c,li('#c59432'),lg*.7);c=c*(1-.45*fl)[...,None];h=h*(1-fl);r=np.clip(.72-.62*fl,.07,1);sauve('sol2',c,h,r,.35)
# 3 base polaire : neige tassée
a=n(1.6,31);b=fb(26,32);c=np.ones((T,T,1))*li('#ccd8e0')*(1+.03*a+.04*b)[...,None];h=b*2.2+a*.3;gl=np.clip(fb(60,33)*.8-.5,0,1);c=mx(c,li('#8fa9bb'),gl*.75)
for x0 in(.25,.33,.67,.75): d=np.abs(X-x0+n(70,34)*.004);tr=np.clip(1-d/.016,0,1);cr=tr*(((Y*64)%1)<.55);c=mx(c,li('#9fb3c2'),tr*.45+cr*.18);h-=tr*3+cr*1.2
sauve('sol3',c,h,np.clip(.82-gl*.6+.04*a,.12,1),.3)
# bas-côtés : sable, trottoir, neige
a=n(1.2,41);rid=np.sin((Y*30+X*6+n(70,42)*1.3)*6.283);c=np.ones((T,T,1))*li('#bd8d5f')*(1+.06*a+.06*rid+.09*fb(60,43))[...,None];sauve('bas1',c,rid*1.2+a*.4,np.full((T,T),.94),.3,78,512)
a=n(1.2,44);jx=np.minimum((X*8)%1,1-(X*8)%1)/8;jy=np.minimum((Y*8)%1,1-(Y*8)%1)/8;j=np.clip(1-np.minimum(jx,jy)/.005,0,1);c=mx(np.ones((T,T,1))*li('#4b4f57')*(1+.1*a+.1*fb(30,45))[...,None],li('#1e2024'),j*.8);sauve('bas2',c,a*.4-j*4,np.clip(.7-.35*np.clip(fb(40,46),0,1),0,1),.3,78,512)
b=fb(50,47);c=np.ones((T,T,1))*li('#dde6ec')*(1+.03*b+.015*n(1.5,48))[...,None];sauve('bas3',c,b*4+n(2,49)*.3,np.full((T,T),.85),.3,78,512)
# eau : seulement le relief
h=sum(np.sin((X*a+Y*b)*6.283+p)*w for a,b,p,w in((3,5,0,1),(-4,7,1,.8),(7,-3,2,.7),(9,11,3,.45),(-13,8,4,.35),(17,5,5,.25),(-5,21,6,.22),(23,-17,1,.16)))+fb(7,51)*.55
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*5;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*5;N=np.stack([-gx,gy,np.ones_like(h)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).resize((512,512)).save(D+'eau_n.webp',quality=90)
# façades d'immeubles, avec fenêtres allumées
r=np.random.default_rng(6);W,H=512,1024;c=np.ones((H,W,3))*li('#4a4d55');c*=(1+.05*gf(r.standard_normal((H,W)),30)*30)[...,None];e=np.zeros((H,W,3));nx,ny=8,20;
for y in range(ny):
    for x in range(nx):
        x0,y0,w,hh=int(x*W/nx)+12,int(y*H/ny)+12,W//nx-24,H//ny-22;v=r.random();g=np.linspace(.9,1.5,hh)[:,None,None];c[y0:y0+hh,x0:x0+w]=li('#1a2230')*g;c[y0+hh:y0+hh+4,x0-3:x0+w+3]=li('#6b6e76')
        if v<.3: k=li('#ffc274') if v<.2 else li('#cfe2ff') if v<.27 else li('#7fa8ff');e[y0:y0+hh,x0:x0+w]=k*(.35+.65*r.random())*np.linspace(1,.55,hh)[:,None,None];s=int(w*r.random());e[y0:y0+hh,x0+s:x0+s+5]*=.3
    c[int(y*H/ny):int(y*H/ny)+3]*=.6
Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(D+'facade_c.webp',quality=82);Image.fromarray((np.clip(e,0,1)*255).astype(np.uint8)).save(D+'facade_e.webp',quality=82)
# planche d'effets (4x2 cases de 256) : fumées, flammes, éclair de tir, lueur, anneau, étincelle
A=np.zeros((512,1024,4));t=256;yy,xx=np.mgrid[0:t,0:t]/t*2-1;R=np.hypot(xx,yy);th=np.arctan2(yy,xx)
def nb(s,g):a=gf(np.random.default_rng(g).standard_normal((t,t)),s);return a/a.std()
def met(i,rgb,a): y,x=(i//4)*t,(i%4)*t;A[y:y+t,x:x+t,:3]=rgb;A[y:y+t,x:x+t,3]=np.clip(a,0,1)
for i in range(2): q=nb(22,i+1)*.17+nb(9,i+5)*.1+nb(4,i+9)*.05;al=np.clip((.78+q-R)*2.1,0,1)**1.3;lu=np.clip(.62-yy*.28-xx*.12+q*.9,0,1);met(i,lu[...,None]*np.ones(3),al*.9)
for i in range(2): q=nb(18,i+21)*.2+nb(7,i+25)*.13;v=np.clip((.82+q-R)*1.7,0,1);met(2+i,np.stack([np.clip(v*2.2,0,1),np.clip(v*1.6-.18,0,1),np.clip(v*1.5-.75,0,1)],-1),v**.8)
v=np.clip(1-R,0,1)**2.2;ray=np.clip(np.cos(th*5+.6)**8,0,1)*np.clip(1-R*1.02,0,1)**1.3;u=np.clip(v*1.6+ray*.9,0,1);met(4,np.stack([np.ones_like(u),.75+.25*u,.35+.6*u],-1),u)
v=np.clip(1-R,0,1)**2;met(5,np.ones((t,t,3)),v)
v=np.exp(-((R-.8)/.07)**2)+.25*np.clip(R/.8,0,1)**4*(R<.8);met(6,np.ones((t,t,3)),v)
v=np.exp(-(xx/.16)**2)*np.clip(1-np.abs(yy),0,1)**.7;met(7,np.ones((t,t,3)),v)
Image.fromarray((A*255).astype(np.uint8)).save(D+'effets.webp',quality=90,method=6)
