# Lisse les poids du squelette après la cuisson : supprime les os aberrants, adoucit coudes, genoux et chevilles
import sys,json,numpy as np,anim
K=anim.OS;CH={'pelvis':'spine_01','spine_01':'spine_02','spine_02':'spine_03','spine_03':'neck_01','neck_01':'head'}
for c in'lr':CH|={'clavicle_'+c:'upperarm_'+c,'upperarm_'+c:'lowerarm_'+c,'lowerarm_'+c:'hand_'+c,'hand_'+c:'m_'+c,'thigh_'+c:'calf_'+c,'calf_'+c:'foot_'+c,'foot_'+c:'ball_'+c}
for k in sys.argv[1:]:
    J=json.load(open(f'jeu/{k}.json'));B=bytearray(open(f'jeu/{k}.bin','rb').read());H={a:np.array([-v[0],v[2],v[1]]) for a,v in json.load(open(f'jeu/{k}_os.json')).items()}
    for n,j in J.items():
        if not isinstance(j,dict) or 'v' not in j:continue
        v,o=j['v'],j['o'];P=np.frombuffer(B,np.float32,v*3,o).reshape(-1,3).copy();bi=np.frombuffer(B,np.uint8,v*4,o+v*20).reshape(-1,4);bw=np.frombuffer(B,np.uint8,v*4,o+v*24).reshape(-1,4);I=np.frombuffer(B,np.uint16,j['i'],o+v*28).reshape(-1,3).astype(int)
        W=np.zeros((v,23));np.add.at(W,(np.arange(v)[:,None],bi),bw/255.)
        D=np.full((v,23),9.)
        for b,a in enumerate(K[:22]):
            A=H[a];E=H[CH[a]] if a in CH else A+(np.array([0,.2,0]) if a=='head' else np.array([0,-.01,-.09]) );d=E-A;t=np.clip((P-A)@d/(d@d),0,1);D[:,b]=np.linalg.norm(P-A-t[:,None]*d,axis=1)
        m=np.array([a.split('_')[0] in('upperarm','lowerarm','hand','thigh','calf','foot','ball') for a in K]);mn=D.min(1)
        X=W*~((m&(D>mn[:,None]+.12))|(~m&(D>.22)&(mn<.1)[:,None]&(m[D.argmin(1)])[:,None]));X[:,22]=0
        vide=X.sum(1)<.05;X[vide]=0;X[vide,D.argmin(1)[vide]]=1;X/=X.sum(1)[:,None]
        u,q=np.unique((P*2000).round().astype(int),axis=0,return_inverse=True);q=q.ravel();N=len(u);S=np.zeros((N,23));np.add.at(S,q,X);S/=S.sum(1)[:,None]
        E=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]);E=q[E];E=np.unique(np.sort(E,1),axis=0);E=E[E[:,0]!=E[:,1]];l=np.linalg.norm(u[E[:,0]]-u[E[:,1]],axis=1);w=1/(l+5)
        for _ in range(({'0':8,'1':4,'2':2} if k in('ami','fant') else {'0':4,'1':2})[n[-1]]):
            T=np.zeros_like(S);G=np.zeros(N)
            for a,b in((0,1),(1,0)):np.add.at(T,E[:,a],S[E[:,b]]*w[:,None]);np.add.at(G,E[:,a],w)
            S=np.where(G[:,None]>0,.4*S+.6*T/np.maximum(G,1e-9)[:,None],S)
        X=S[q];ix=np.argsort(-X,1)[:,:4];wx=np.take_along_axis(X,ix,1);wx/=wx.sum(1)[:,None];wi=(wx*255).round().astype(int);wi[:,0]+=255-wi.sum(1)
        B[o+v*20:o+v*24]=ix.astype(np.uint8).tobytes();B[o+v*24:o+v*28]=wi.astype(np.uint8).tobytes();print(n,'corrigés',int(vide.sum()))
    open(f'jeu/{k}.bin','wb').write(B)
