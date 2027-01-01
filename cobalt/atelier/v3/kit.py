# Équipement : gilet, casque, poches, sac, bottes, gants, fusil. Tout est sculpté en haute définition puis « cuit » sur une version légère.
from corps import *
import random
NOIR=(.018,.019,.021)
def mat(nom,coul,rug=.7,met=0,tissu=0,camo=None,usure=0,lueur=None,pous=.35):
    """coul : couleur ; tissu : taille de trame ; camo : autres couleurs ; usure : arêtes éclaircies ; pous : poussière du bas"""
    m=bpy.data.materials.get(nom)
    if m:return m
    m=bpy.data.materials.new(nom);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;B=N['Principled BSDF'];out=N['Material Output']
    def n(k,**p):
        q=N.new(k)
        for a,v in p.items():setattr(q,a,v)
        return q
    def rgb(c):q=n('ShaderNodeRGB');q.outputs[0].default_value=(*c,1);return q.outputs[0]
    def mel(f,a,b,mode='MIX'):
        q=n('ShaderNodeMix',data_type='RGBA',blend_type=mode);
        if hasattr(f,'links'):L.new(f,q.inputs[0])
        else:q.inputs[0].default_value=f
        L.new(a,q.inputs[6]);L.new(b,q.inputs[7]);return q.outputs[2]
    def seuil(v,a,b,inv=0):
        q=n('ShaderNodeMapRange');q.inputs[1].default_value=a;q.inputs[2].default_value=b;q.inputs[3].default_value=inv;q.inputs[4].default_value=1-inv;L.new(v,q.inputs[0]);return q.outputs[0]
    g=n('ShaderNodeNewGeometry');pos=n('ShaderNodeTexCoord').outputs['Object']
    def bruit(e,d=4,dist=0):q=n('ShaderNodeTexNoise');q.inputs['Scale'].default_value=e;q.inputs['Detail'].default_value=d;q.inputs['Distortion'].default_value=dist;L.new(pos,q.inputs['Vector']);return q.outputs['Fac']
    c=rgb(coul)
    for i,k in enumerate(camo or []):
        mp=n('ShaderNodeMapping');mp.inputs['Location'].default_value=(i*7.3,i*3.1,i*5.7);mp.inputs['Scale'].default_value=(1,1,.62);L.new(pos,mp.inputs[0]);b=n('ShaderNodeTexNoise');b.inputs['Scale'].default_value=9+i*5;b.inputs['Detail'].default_value=3;b.inputs['Distortion'].default_value=.9;L.new(mp.outputs[0],b.inputs['Vector']);c=mel(seuil(b.outputs['Fac'],.53+.03*i,.55+.03*i),c,rgb(k))
    c=mel(.35,c,mel(1,c,rgb((.55,.55,.55)),'MULTIPLY')) if 0 else c
    v=mel(seuil(bruit(5,6),.3,.75),rgb((.78,.78,.78)),rgb((1.2,1.2,1.2)));c=mel(1,c,v,'MULTIPLY')
    r=n('ShaderNodeMapRange');r.inputs[3].default_value=max(.05,rug-.14);r.inputs[4].default_value=min(1,rug+.14);L.new(bruit(30,5),r.inputs[0]);rg=r.outputs[0]
    if usure:
        bv=n('ShaderNodeBevel');bv.samples=6;bv.inputs[0].default_value=.006;d=n('ShaderNodeVectorMath',operation='DOT_PRODUCT');L.new(bv.outputs[0],d.inputs[0]);L.new(g.outputs['Normal'],d.inputs[1]);ed=seuil(d.outputs['Value'],.9,.995,1);mu=n('ShaderNodeMath',operation='MULTIPLY');L.new(ed,mu.inputs[0]);L.new(seuil(bruit(45,6),.42,.6),mu.inputs[1]);u2=n('ShaderNodeMath',operation='MULTIPLY');L.new(mu.outputs[0],u2.inputs[0]);u2.inputs[1].default_value=usure;c=mel(u2.outputs[0],c,rgb((.42,.4,.37)))
    if pous:
        sp=n('ShaderNodeSeparateXYZ');L.new(pos,sp.inputs[0]);h=seuil(sp.outputs[2],-.1,.55,1);a=n('ShaderNodeMath',operation='MULTIPLY');L.new(h,a.inputs[0]);L.new(seuil(bruit(14,8),.3,.62),a.inputs[1]);a2=n('ShaderNodeMath',operation='MULTIPLY');L.new(a.outputs[0],a2.inputs[0]);a2.inputs[1].default_value=pous*1.5;c=mel(a2.outputs[0],c,rgb((.34,.22,.13)))
    L.new(c,B.inputs['Base Color']);L.new(rg,B.inputs['Roughness']);B.inputs['Metallic'].default_value=met
    if tissu:
        h=None
        for ax in((1,0,0),(0,0,1)):
            w=n('ShaderNodeTexWave',bands_direction='X' if ax[0] else 'Z');w.inputs['Scale'].default_value=tissu;L.new(pos,w.inputs['Vector']);
            if h is None:h=w.outputs['Fac']
            else:k=n('ShaderNodeMath',operation='MULTIPLY');L.new(h,k.inputs[0]);L.new(w.outputs['Fac'],k.inputs[1]);h=k.outputs[0]
    else:h=bruit(160,3)
    bu=n('ShaderNodeBump');bu.inputs['Strength'].default_value=.1 if tissu else .1;bu.inputs['Distance'].default_value=.0012;L.new(h,bu.inputs['Height']);L.new(bu.outputs[0],B.inputs['Normal'])
    if lueur:B.inputs['Emission Color'].default_value=(*lueur,1);B.inputs['Emission Strength'].default_value=1
    return m
class Kit:
    def __init__(s,rig):s.rig=rig;s.P=rig.data.bones;s.l=[]
    def garde(s,o,m,os=None):
        """os : pièce rigide attachée à un os, sinon poids déjà présents"""
        o.data.materials.clear();o.data.materials.append(m)
        for p in o.data.polygons:p.use_smooth=True;p.material_index=0
        if os:
            o.vertex_groups.clear();g=o.vertex_groups.new(name=os);g.add(range(len(o.data.vertices)),1,'REPLACE')
        s.l.append(o);return o
    def boite(s,d,c,m,os,rot=(0,0,0),bis=.012,seg=3,courbe=0,gonf=0):
        bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(scale=True)
        b=o.modifiers.new('b','BEVEL');b.width=min(bis,min(d)*.48);b.segments=seg
        if gonf or courbe:q=o.modifiers.new('s','SUBSURF');q.subdivision_type='SIMPLE';q.levels=3
        applique(o)
        for v in o.data.vertices:
            x,y,z=v.co
            if courbe:y+=courbe*x*x
            if gonf:
                k=(1-min(1,abs(x)*2/d[0])**2)*(1-min(1,abs(z)*2/d[2])**2);y-=gonf*k
                y+=.0025*math.sin(z*90+x*33)*k
            v.co=(x,y,z)
        o.rotation_euler=rot;o.location=c;bpy.ops.object.transform_apply(location=True,rotation=True);return s.garde(o,m,os)
    def tube(s,pts,r,m,os,res=10):
        cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;cu.resolution_u=res;cu.use_fill_caps=True;sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1);sp.use_endpoint_u=True;sp.order_u=min(4,len(pts))
        for p,q in zip(sp.points,pts):p.co=(*q,1)
        o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o);active(o);bpy.ops.object.convert(target='MESH');return s.garde(bpy.context.object,m,os)
    def cyl(s,r,l,c,m,os,rot=(0,0,0),r2=None,bis=.003,v=24):
        bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=l);o=bpy.context.object;b=o.modifiers.new('b','BEVEL');b.width=bis;b.segments=2;b.limit_method='ANGLE';applique(o);o.rotation_euler=rot;o.location=c;bpy.ops.object.transform_apply(location=True,rotation=True);return s.garde(o,m,os)
    def extrait(s,src,f,ep,m,sol=.0,lisse=0,vox=0,os=None):
        """Copie une zone d'une maille, l'épaissit et l'écarte : gilet, gants, bottes, cagoule"""
        o=src.copy();o.data=src.data.copy();bpy.context.collection.objects.link(o);bm=bmesh.new();bm.from_mesh(o.data);bm.normal_update();bmesh.ops.delete(bm,geom=[q for q in bm.faces if not f(q.calc_center_median())],context='FACES');bm.to_mesh(o.data);bm.free()
        gonfle(o,lambda c:ep)
        if lisse:k=o.modifiers.new('l','SMOOTH');k.factor=.5;k.iterations=lisse
        if sol:k=o.modifiers.new('s','SOLIDIFY');k.thickness=sol;k.offset=1
        if vox:k=o.modifiers.new('v','REMESH');k.mode='VOXEL';k.voxel_size=vox;k=o.modifiers.new('l2','SMOOTH');k.iterations=3
        applique(o)
        if vox and not os:
            o.vertex_groups.clear();dt=o.modifiers.new('d','DATA_TRANSFER');dt.object=src;dt.use_vert_data=True;dt.data_types_verts={'VGROUP_WEIGHTS'};dt.vert_mapping='POLYINTERP_NEAREST';active(o);bpy.ops.object.datalayout_transfer(modifier='d');applique(o)
        return s.garde(o,m,os)
