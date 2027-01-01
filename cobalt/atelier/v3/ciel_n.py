import bpy,numpy as np,json,urllib.request as U
from PIL import Image
S='/home/user/a3/jeu/';D='/tmp/src/neige/'
g=lambda u:U.urlopen(U.Request(u,headers={'User-Agent':'curl/8'}),timeout=90).read()
j=json.loads(g('https://api.polyhaven.com/files/snowy_hillside'))['hdri'];open(D+'h4.hdr','wb').write(g(j['4k']['hdr']['url']))
def lit(f):
    i=bpy.data.images.load(f);W,H=i.size;a=np.empty(W*H*4,np.float32);i.pixels.foreach_get(a);return a.reshape(H,W,4)[::-1,:,:3]
a=lit(D+'snowy_hillside.hdr');med=np.median(a);e=np.minimum(a/med*.55,9);e=e.reshape(128,8,256,8,3).mean((1,3))
o=np.fromfile(S+'ciel.bin',np.float16).reshape(128,256,4);print('canyon env moy',o[...,:3].mean((0,1)),'haut',o[:20].mean(),'bas',o[-20:].mean(),'neige',e.mean((0,1)))
q=np.ones((128,256,4),np.float16);q[...,:3]=e if o[:20,:,2].mean()>o[-20:,:,2].mean() else e[::-1];q.tofile(S+'ciel_n.bin')
b=lit(D+'h4.hdr')/med*.55;b=b/(1+b*.55);Image.fromarray((np.clip(b,0,1)**(1/2.2)*255).astype(np.uint8)).save(S+'ciel_n.webp',quality=76,method=5)
for n,s,sz in(('neige','snow_02',1024),('givre','snow_floor',768)):
    for k in'cn':Image.open(f'{D}{s}_{k}.jpg').convert('RGB').resize((sz,sz),Image.LANCZOS).save(f'{S}{n}_{k}.webp',quality=82 if k=='c' else 86,method=5)
    print(n,np.asarray(Image.open(f'{S}{n}_c.webp')).mean((0,1)))
