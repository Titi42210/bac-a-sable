# Ciels de la mer et de la ville, sols de béton et d'asphalte
import bpy,numpy as np,urllib.request as U
from PIL import Image
S='/home/user/a3/jeu/';D='/tmp/src/ciels/'
def lit(f):
    i=bpy.data.images.load(f);W,H=i.size;a=np.empty(W*H*4,np.float32);i.pixels.foreach_get(a);return a.reshape(H,W,4)[::-1,:,:3]
haut=np.fromfile(S+'ciel.bin',np.float16).reshape(128,256,4);sens=haut[:20,:,2].mean()>haut[-20:,:,2].mean()
for a,q,g,mx,t in(('small_harbour_sunset','_m',.5,7,(1,1,1)),('shanghai_bund','_v',.16,3,(.62,.74,1.1))):
    open(D+a+'4.hdr','wb').write(U.urlopen(U.Request(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/{a}_4k.hdr',headers={'User-Agent':'curl/8'}),timeout=90).read())
    b=lit(D+a+'4.hdr');k=g/np.median(b[:1024]);b=b*k*np.array(t,np.float32);e=np.minimum(b,mx).reshape(128,16,256,16,3).mean((1,3));o=np.ones((128,256,4),np.float16);o[...,:3]=e if sens else e[::-1];o.tofile(S+f'ciel{q}.bin');c=b/(1+b*.6);Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8)).save(S+f'ciel{q}.webp',quality=72,method=5);print(q,e.mean((0,1)))
for n,s,z in(('beton','concrete_floor_worn_001',768),('bitume','asphalt_02',768)):
    for k in'cn':Image.open(f'/tmp/src/sols/{s}_{k}.jpg').convert('RGB').resize((z,z),Image.LANCZOS).save(f'{S}{n}_{k}.webp',quality=82,method=5)
    print(n,np.asarray(Image.open(f'{S}{n}_c.webp')).mean((0,1)))
