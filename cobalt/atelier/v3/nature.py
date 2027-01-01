# Rochers, falaises, caisse, voiture, buissons (Poly Haven, CC0) : allégés, matières réduites, rangés pour le jeu
import bpy,bmesh,sys,glob,os,json,numpy as np
from PIL import Image
SORT='/home/user/a3/jeu/';N=json.loads(sys.argv[1]);J={};buf=b''
def im(n):
    w=bpy.data.images[n.image.name];W,H=w.size;a=np.empty(W*H*4,np.float32);w.pixels.foreach_get(a);return a.reshape(H,W,4)
def trouve(m,ent):
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');s=b.inputs[ent]
    vu=set()
    def rem(s):
        for l in s.links:
            n=l.from_node
            if n.type=='TEX_IMAGE':return n
            if n not in vu:
                vu.add(n)
                for e in n.inputs:
                    r=rem(e)
                    if r:return r
    return rem(s)
for nom,(src,tri,tx,ech,seul) in N.items():
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glob.glob(f'/tmp/src/ph/{src}/*.gltf')[0])
    M=[o for o in bpy.data.objects if o.type=='MESH'];M.sort(key=lambda o:o.name)
    if isinstance(seul,str):M=[o for o in M if seul in o.name]
    elif seul is not None:M=[M[seul]] if len(M)>seul else M[:1]
    for o in M:bpy.context.view_layer.objects.active=o
    bpy.ops.object.select_all(action='DESELECT')
    for o in M:o.select_set(True)
    bpy.context.view_layer.objects.active=M[0]
    if len(M)>1:bpy.ops.object.join()
    import re;o=bpy.context.object;[bpy.data.objects.remove(x) for x in list(bpy.data.objects) if x!=o and x.type=='MESH'];bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004 if 'shrub' not in src else 1e-6);bm.to_mesh(o.data);bm.free()
    if 'custom_normal' in o.data.attributes:o.data.attributes.remove(o.data.attributes['custom_normal'])
    for p in o.data.polygons:p.use_smooth=True
    [o.data.attributes.remove(a) for a in list(o.data.attributes) if a.name=='sharp_edge']
    n=sum(len(p.vertices)-2 for p in o.data.polygons);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,tri/n);d.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    V0=np.array([v.co[:] for v in o.data.vertices])
    nf=len(o.data.polygons)
    if 'cliff' in src: # dos fermé : les bords du relevé sont prolongés vers l'arrière et vers le sol
        bm=bmesh.new();bm.from_mesh(o.data);zs=[v.co.z for v in bm.verts];z0,z1=min(zs),max(zs)
        for lg,ba in((.18,.1),(.55,.75)):
            E=[e for e in bm.edges if e.is_boundary and (e.verts[0].co.z+e.verts[1].co.z)/2>z0+(z1-z0)*.12]
            if not E:break
            r=bmesh.ops.extrude_edge_only(bm,edges=E)['geom']
            for v in r:
                if isinstance(v,bmesh.types.BMVert):v.co.y+=(z1-z0)*lg;v.co.z-=(v.co.z-z0)*ba
        bm.faces.ensure_lookup_table();r0=[f.normal.copy() for f in bm.faces[:50]];bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.faces.ensure_lookup_table()
        if sum(a.dot(f.normal) for a,f in zip(r0,bm.faces[:50]))<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
        
        uvl=bm.loops.layers.uv.active;bm.faces.ensure_lookup_table();gr=max(bm.faces[:nf],key=lambda f:f.calc_area());c0=gr.loops[0][uvl].uv.copy();c0=[min(.85,max(.15,x%1)) for x in c0];pp=lambda x:abs((x%2)-1)-.5
        for f in bm.faces[nf:]:
            for l in f.loops:q=l.vert.co;l[uvl].uv=(c0[0]+.26*pp(q.x*ech/3.6+.3*q.z),c0[1]+.26*pp((q.y*.8-q.z)*ech/3.6))
        bm.to_mesh(o.data);bm.free()
    V=np.array([v.co[:] for v in o.data.vertices]);c=(V0.min(0)+V0.max(0))/2;c[2]=V0[:,2].min();V=(V-c)*ech
    me=o.data
    for v,q in zip(me.vertices,V):v.co=q
    me.update();me.calc_loop_triangles();uv=me.uv_layers[0].data;CN=me.corner_normals
    mats=[m for m in me.materials];D={};vs=[];id=[]
    multi=len(mats)
    for t in me.loop_triangles:
        for l in t.loops:
            q=(me.loops[l].vertex_index,round(uv[l].uv[0],4),round(uv[l].uv[1],4),t.material_index,tuple(round(x,1) for x in CN[l].vector))
            if q not in D:D[q]=len(vs);vs.append(q)
            id.append(D[q])
    P=np.array([(-V[q[0]][0],V[q[0]][2],V[q[0]][1]) for q in vs],np.float32);NO=np.array([(-q[4][0],q[4][2],q[4][1]) for q in vs]);U=np.array([(q[1],q[2]) for q in vs])
    # matières : côte à côte s'il y en a plusieurs
    U=U-np.floor(U.min(0)) if multi==1 else U%1
    if multi>1:U[:,0]=(U[:,0]*.996+.002+np.array([q[3] for q in vs]))/multi
    T={'c':[],'n':[],'m':[]}
    for m in mats:
        k=trouve(m,'Base Color');al=trouve(m,'Alpha');cc=im(k) if k else np.ones((8,8,4),np.float32)
        nn=trouve(m,'Normal');rr=trouve(m,'Roughness');sz=(tx,tx);re=lambda a:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).resize(sz,Image.LANCZOS))
        rgba=np.concatenate([cc[...,:3],(im(al)[...,3:4] if al else np.ones_like(cc[...,:1]))],-1) if (al is None or im(al).shape==cc.shape) else cc
        T['c'].append(re(rgba));T['n'].append(re(im(nn)[...,:3] if nn else np.full((8,8,3),(.5,.5,1.))));a=im(rr)[...,:3] if rr else np.full((8,8,3),(1,.8,0.));T['m'].append(re(a))
    for k,l in T.items():
        a=np.concatenate(l,1)[::-1];alp=k=='c' and a.shape[2]==4 and a[...,3].min()<200;Image.fromarray(a if alp else a[...,:3]).save(f'{SORT}{nom}_{k}.webp',quality=84 if k!='n' else 88,method=6)
        if k=='c':J.setdefault(nom,{})['alpha']=int(alp)
    buf+=b'\0'*(-len(buf)%4);J[nom].update(o=len(buf),v=len(vs),i=len(id),b=[P.min(0).round(2).tolist(),P.max(0).round(2).tolist()],mats=multi)
    buf+=P.tobytes()+np.concatenate([(NO*127).round().clip(-127,127).astype(np.int8),np.zeros((len(vs),1),np.int8)],1).tobytes()+U.astype(np.float32).tobytes()+np.array(id,np.uint32).tobytes();print('FAIT',nom,J[nom],n)
f=sys.argv[2];open(SORT+f+'.bin','wb').write(buf);json.dump(J,open(SORT+f+'.json','w'))
