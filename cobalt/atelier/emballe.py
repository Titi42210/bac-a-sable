import numpy as np,glob,json,os
D='../modeles/';os.makedirs(D,exist_ok=True);o=b'';J={}
for f in sorted(f for f in glob.glob('out/*.npz') if '/a_' not in f):
    z=np.load(f);n=os.path.basename(f)[:-4];p=z['p'];a=p.min(0);b=p.max(0);q=np.round((p-a)/(b-a)*65535).astype('<u2');u=np.round(np.clip(z['u'],0,1)*65535).astype('<u2');N=np.round(z['n']*127).astype('i1');i=z['i'].astype('<u2').reshape(-1)
    N4=np.zeros((len(p),4),'i1');N4[:,:3]=N;q4=np.zeros((len(p),4),'<u2');q4[:,:3]=q
    J[n]=dict(o=len(o),v=len(p),i=len(i),a=[round(float(x),4) for x in a],b=[round(float(x),4) for x in b]);o+=q4.tobytes()+N4.tobytes()+u.tobytes()+i.tobytes();o+=b'\0'*(-len(o)%4)
    for s in 'cnm': os.system(f'cp out/{n}_{s}.webp {D}')
open(D+'formes.bin','wb').write(o);json.dump(J,open(D+'formes.json','w'),separators=(',',':'));print(len(J),len(o)//1024,'Ko');os.system('du -sh '+D)
