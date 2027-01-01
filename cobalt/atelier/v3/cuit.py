import sys,time,struct;from soldats import *;from fusil import fusil;import anim;from vue import *
g=sys.argv[1];t0=time.time();S=bpy.context.scene;SORT='/home/user/a3/jeu/';import os;os.makedirs(SORT,exist_ok=True)
NB={'ami':(7000,1600,420),'fant':(6000,1400,380),'cour':(1400,360),'cost':(1900,480),'boucl':(1600,440),'lanc':(1600,440),'fusil':(2200,420,110),'poteau3':(900,),'poutre3':(420,),'cage3':(2600,)}[g];TXS=(1024,512,256) if g in('ami','fant') else (512,256) if g in('cour','cost','boucl','lanc') else (512,256,128)
FIXE={'poteau3':((900,8,8),.012),'poutre3':((420,8,8),.01),'cage3':((2600,8,8),.016)}
vx=FIXE[g][1] if g in FIXE else (.0075 if g!='fusil' else .0035);fx=g in FIXE or g=='fusil'
if fx:
    import props;vide();k=Kit.__new__(Kit);k.l=[];k.P=None;(fusil if g=='fusil' else getattr(props,g[:-1]))(k);h=assemble(k,None);J=None
else:
    k,rig=soldat(g);h=assemble(k,rig);P=rig.data.bones
    # doigts refermés sur l'arme
    md=h.modifiers.new('a','ARMATURE');md.object=rig;active(rig);bpy.ops.object.mode_set(mode='POSE')
    for c,s in(('l',1),('r',-1)):
        ax=(P['pinky_01_'+c].head_local-P['index_01_'+c].head_local).normalized()*s
        for d in('index','middle','ring','pinky'):
            for i,a in((1,.75),(2,.95),(3,.6)):
                b=rig.pose.bones[f'{d}_0{i}_{c}'];L=b.bone.matrix_local.to_3x3();b.rotation_mode='QUATERNION';b.rotation_quaternion=Matrix(L.inverted()@Matrix.Rotation(a*(.5 if d=='index' and c=='r' else 1),3,ax)@L).to_quaternion()
    bpy.ops.object.mode_set(mode='OBJECT');applique(h)
    H=lambda n:list(P[n].head_local);J={n:H(n) for n in anim.OS if n!='arme'}
    for c in'lr':J['m_'+c]=H('middle_01_'+c);J['i_'+c]=H('index_01_'+c);J['q_'+c]=H('pinky_01_'+c)
    json.dump(J,open(SORT+g+'_os.json','w'))
def copie(o,n):q=o.copy();q.data=o.data.copy();q.name=n;bpy.context.collection.objects.link(q);return q
def reduit(o,n):
    d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,n/max(1,sum(len(p.vertices)-2 for p in o.data.polygons)));applique(o)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.use_denoising=False;B=S.render.bake;B.use_selected_to_active=True;B.cage_extrusion=.024;B.max_ray_distance=.07;B.margin=6
from PIL import Image
sr=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-9,None)**(1/2.4)-.055);sv=lambda a,f,q:Image.fromarray((np.clip(a[::-1],0,1)*255+.5).astype(np.uint8)).save(SORT+f,quality=q,method=6)
plein=copie(h,'plein');q=plein.modifiers.new('s','SOLIDIFY');q.thickness=.014 if not fx else .004;q.offset=-1;r=plein.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vx;q=plein.modifiers.new('l','SMOOTH');q.factor=.4;q.iterations=2;applique(plein);plein.data.materials.clear()
# ne garder que l'enveloppe extérieure
bm=bmesh.new();bm.from_mesh(plein.data);vus=set();il=[]
for v in bm.verts:
    if v.index in vus:continue
    p=[v];c=[]
    while p:
        w=p.pop()
        if w.index in vus:continue
        vus.add(w.index);c.append(w);p+=[e.other_vert(w) for e in w.link_edges if e.other_vert(w).index not in vus]
    il.append(c)
mx=max(len(c) for c in il)
for c in il:
    vol=sum(f.calc_center_median().dot(f.normal)*f.calc_area() for f in {f for v in c for f in v.link_faces})
    if vol<0 or len(c)<mx*.002:bmesh.ops.delete(bm,geom=c,context='VERTS')
bm.to_mesh(plein.data);bm.free()
L=[]
for i,(nb,TX) in enumerate(zip(NB,TXS)):
    b=copie(plein,f'b{i}');b.hide_render=False;reduit(b,nb)
    active(b);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.35,island_margin=.006,correct_aspect=True);bpy.ops.object.mode_set(mode='OBJECT')
    if not fx:
        b.vertex_groups.clear();d=b.modifiers.new('d','DATA_TRANSFER');d.object=h;d.use_vert_data=True;d.data_types_verts={'VGROUP_WEIGHTS'};d.vert_mapping='POLYINTERP_NEAREST';active(b);bpy.ops.object.datalayout_transfer(modifier='d');applique(b)
    for p in b.data.polygons:p.use_smooth=True
    plein.hide_render=True
    for o in L:o.hide_render=True
    m=bpy.data.materials.new('cu');m.use_nodes=True;n=m.node_tree.nodes.new('ShaderNodeTexImage');m.node_tree.nodes.active=n;b.data.materials.append(m);IM={};B.cage_extrusion=(.024,.03,.05)[i+3-max(3,0)*1 if 0 else min(2,i+(len(NB)==2))];B.max_ray_distance=(.07,.09,.14)[min(2,i+(len(NB)==2))]
    def cuit(nom,ty,ech,**kw):
        im=bpy.data.images.new(nom,TX,TX,float_buffer=True);im.colorspace_settings.name='Non-Color';n.image=im;S.cycles.samples=ech;bpy.ops.object.select_all(action='DESELECT');h.select_set(True);b.select_set(True);bpy.context.view_layer.objects.active=b;bpy.ops.object.bake(type=ty,**kw);a=np.empty(TX*TX*4,np.float32);im.pixels.foreach_get(a);IM[nom]=a.reshape(TX,TX,4)[...,:3]
    cuit('c','DIFFUSE',6,pass_filter={'COLOR'});cuit('n','NORMAL',3,normal_space='OBJECT',normal_r='NEG_X',normal_g='POS_Z',normal_b='POS_Y');cuit('r','ROUGHNESS',2);cuit('a','AO',24);cuit('e','EMIT',2);e=f'{g}{i}'
    sv(sr(IM['c']),e+'_c.webp',88);sv(IM['n'],e+'_n.webp',90);sv(np.stack([IM['e'].max(-1).clip(0,1),IM['r'][...,0],IM['a'][...,0]],-1),e+'_m.webp',86);L.append(b)
# formes
par={}
for a in anim.OS:par[a]=a
def os_de(nm):
    if nm in par:return nm
    return ('hand_'+nm[-1]) if nm[:-2].split('_')[0] in('index','middle','ring','pinky','thumb') else 'pelvis'
out={};buf=b''
for i,o in enumerate(L):
    me=o.data;me.calc_loop_triangles();uv=me.uv_layers[0].data;gn=[v.name for v in o.vertex_groups];D={};vs=[];id=[]
    for t in me.loop_triangles:
        for li in t.loops:
            v=me.loops[li].vertex_index;c=(v,round(uv[li].uv[0],4),round(uv[li].uv[1],4))
            if c not in D:D[c]=len(vs);vs.append(c)
            id.append(D[c])
    po=np.array([(-me.vertices[v].co.x,me.vertices[v].co.z,me.vertices[v].co.y) for v,_,_ in vs],np.float32);no=np.array([(-me.vertices[v].normal.x,me.vertices[v].normal.z,me.vertices[v].normal.y) for v,_,_ in vs]);U=np.array([(a,b_) for _,a,b_ in vs])
    bi=np.zeros((len(vs),4),np.uint8);bw=np.zeros((len(vs),4),np.uint8)
    for j,(v,_,_) in enumerate(vs):
        w={}
        for e in me.vertices[v].groups:
            if not fx:a=anim.OS.index(os_de(gn[e.group]));w[a]=w.get(a,0)+e.weight
        w=sorted(w.items(),key=lambda x:-x[1])[:4] or [(22,1)];s=sum(x for _,x in w) or 1;ws=[round(x/s*255) for _,x in w];ws[0]+=255-sum(ws)
        for q,((a,_),x) in enumerate(zip(w,ws)):bi[j,q]=a;bw[j,q]=x
    buf+=b'\0'*(-len(buf)%4);out[f'{g}{i}']={'o':len(buf),'v':len(vs),'i':len(id)}
    buf+=po.tobytes()+np.concatenate([(no*127).round().astype(np.int8),np.zeros((len(vs),1),np.int8)],1).tobytes()+(U.clip(0,1)*65535).round().astype(np.uint16).tobytes()+bi.tobytes()+bw.tobytes()+np.array(id,np.uint16).tobytes()
open(SORT+g+'.bin','wb').write(buf);json.dump(out,open(SORT+g+'.json','w'))
if J:
    I,A=anim.sortie(J);A.astype(np.float16).tofile(SORT+g+'_anim.bin');json.dump({'clips':I,'n':A.shape},open(SORT+g+'_anim.json','w'))
print('FIN',g,{a:(x['v'],x['i']//3) for a,x in out.items()},round(time.time()-t0),'s')
