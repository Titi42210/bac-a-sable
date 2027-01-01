# Corps humain (MakeHuman, CC0), squelette, et uniforme dont les plis viennent d'une simulation de tissu
import bpy, bmesh, json, gzip, math, numpy as np
from mathutils import Vector, Matrix, Euler
D='/tmp/mh/an/anny/data/mpfb2/'
def vide():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def lis():
    V=[];F=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
        elif l[:2]=='g ':g=l.split()[1]
        elif l[:2]=='f ':F.append((g,[int(x.split('/')[0])-1 for x in l.split()[1:]]))
    return np.array(V),F
def cible(V,nom,p):
    for l in gzip.open(D+'targets/'+nom+'.target.gz','rt'):
        q=l.split()
        if len(q)==4 and q[0][0]!='#':V[int(q[0])]+=p*np.array([float(a) for a in q[1:]])
def corps(muscle=.6,poids=0.):
    V,F=lis()
    for e in('caucasian','african','asian'):cible(V,f'macrodetails/{e}-male-young',1/3)
    cible(V,'macrodetails/universal-male-young-maxmuscle-averageweight',muscle*(1-poids));cible(V,'macrodetails/universal-male-young-averagemuscle-averageweight',(1-muscle)*(1-poids))
    if poids:cible(V,'macrodetails/universal-male-young-maxmuscle-maxweight',poids)
    V*=.1; V=np.stack([V[:,0],-V[:,2],V[:,1]],1); V[:,2]-=V[:13380,2].min(); k=1.8/V[:13380,2].max(); return V*k,F
def maille(nom,V,F,idx=None):
    if idx is not None:
        u=sorted({i for f in F for i in f});m={a:b for b,a in enumerate(u)};V=V[u];F=[[m[i] for i in f] for f in F]
    me=bpy.data.meshes.new(nom);me.from_pydata([tuple(v) for v in V],[],F);me.update();o=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    if idx is not None:o['src']=u
    return o
GRP=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json'))
RIG=json.load(open(D+'rigs/standard/rig.game_engine.json'));POIDS=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
def point(V,d):
    if d['strategy']=='CUBE':
        a,b=GRP[d['cube_name']][0];return Vector(V[a:b+1].mean(0))
    if d['strategy']=='MEAN':return Vector(V[d['vertex_indices']].mean(0))
    return Vector(V[d['vertex_index']])
def squelette(V):
    a=bpy.data.armatures.new('sq');o=bpy.data.objects.new('sq',a);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;bpy.ops.object.mode_set(mode='EDIT')
    for k,d in RIG.items():
        b=a.edit_bones.new(k);b.head=point(V,d['head']);b.tail=point(V,d['tail']);b.roll=d['roll']
        if (b.tail-b.head).length<.01:b.tail=b.head+Vector((0,0,.05))
    for k,d in RIG.items():
        if d['parent']:a.edit_bones[k].parent=a.edit_bones[d['parent']]
    bpy.ops.object.mode_set(mode='OBJECT');return o
def poids(o,src=None):
    m={a:b for b,a in enumerate(src)} if src is not None else None
    for k,l in POIDS.items():
        g=o.vertex_groups.new(name=k)
        for i,w in l:
            j=i if m is None else m.get(i)
            if j is not None and j<len(o.data.vertices):g.add([j],w,'REPLACE')
def active(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def applique(o):
    active(o)
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
def gonfle(o,f):
    # f(position) : épaisseur ajoutée, le long de la normale
    me=o.data;n=[v.normal.copy() for v in me.vertices]
    for v,q in zip(me.vertices,n):v.co+=q*f(v.co)
def uniforme(V,F,rig,ampleur=.1,img=26):
    """Combinaison de corps agrandie puis lâchée sur le corps : le tissu en trop fait des plis"""
    B=maille('col',V,[f for g,f in F if g=='body'],1)
    P=rig.data.bones;cou=P['neck_01'].head_local.z+.01
    mainx=P['hand_l'].head_local;che=P['foot_l'].head_local.z
    def garde(f):
        c=V[f].mean(0)
        return c[2]<cou and c[2]>che-.005 and not(abs(c[0])>mainx.x-.01 and c[2]<mainx.z+.05 and abs(c[0])>.3)
    T=maille('tissu',V,[f for g,f in F if g=='helper-tights' and garde(f)],1);poids(T,T['src'])
    s=T.modifiers.new('s','SUBSURF');s.levels=2;s.render_levels=2;applique(T)
    gen=P['calf_l'].head_local.z
    gonfle(T,lambda c:.012+.010*(c.z<.95)+.006*(c.z<gen+.05))
    B.modifiers.new('c','COLLISION');B.collision.thickness_outer=.004
    bord=T.vertex_groups.new(name='fixe');bm=bmesh.new();bm.from_mesh(T.data);idx=[v.index for v in bm.verts if v.is_boundary];bm.free();bord.add(idx,1,'REPLACE')
    for v in T.data.vertices:
        if abs(v.co.z-1.03)<.03 and abs(v.co.x)<.25:bord.add([v.index],.8,'REPLACE')
    c=T.modifiers.new('cl','CLOTH');q=c.settings;q.quality=5;q.mass=.25;q.tension_stiffness=q.compression_stiffness=18;q.shear_stiffness=6;q.bending_stiffness=.35;q.air_damping=2;q.vertex_group_mass='fixe';q.shrink_min=-ampleur;q.shrink_max=-ampleur;c.collision_settings.distance_min=.004;c.collision_settings.use_self_collision=False;c.point_cache.frame_end=img
    for i in range(1,img+1):bpy.context.scene.frame_set(i)
    g=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(T.evaluated_get(g),preserve_all_data_layers=True,depsgraph=g);T.modifiers.clear();T.data=me
    for p in me.polygons:p.use_smooth=True
    bpy.data.objects.remove(B);return T
