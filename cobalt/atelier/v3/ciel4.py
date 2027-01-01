# Ciel 4K : même rendu de couleurs que ciel.webp (2K), courbe retrouvée par comparaison
import bpy,numpy as np
from PIL import Image
def lit(f):
    i=bpy.data.images.load(f);W,H=i.size;a=np.empty(W*H*4,np.float32);i.pixels.foreach_get(a);return a.reshape(H,W,4)[::-1,:,:3]
d='/home/user/bac-a-sable/cobalt/modeles3/ciel.webp';v=np.asarray(Image.open(d).convert('RGB')).astype(float);a=lit('/tmp/src/ph/goegap/goegap.hdr');b=lit('/tmp/src/ciel4/c.hdr');assert a.shape==v.shape,(a.shape,v.shape)
o=np.empty(b.shape);m=lambda x:np.log2(x+1e-4)
for c in range(3):
    x=m(a[::4,::4,c]).ravel();y=v[::4,::4,c].ravel();g=np.quantile(x,np.linspace(0,1,257));i=np.clip(np.searchsorted(g,x)-1,0,255);t=np.array([np.median(y[i==k]) if (i==k).any() else np.nan for k in range(256)]);ok=~np.isnan(t);o[...,c]=np.interp(m(b[...,c]),((g[1:]+g[:-1])/2)[ok],np.maximum.accumulate(t[ok]))
    print(c,np.abs(np.interp(x,((g[1:]+g[:-1])/2)[ok],t[ok])-y).mean())
Image.fromarray(o.clip(0,255).astype(np.uint8)).save('/home/user/a3/jeu/ciel.webp',quality=80,method=5)
