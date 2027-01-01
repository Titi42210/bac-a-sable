import bpy,math
from mathutils import Vector
def monde(f='/tmp/src/ph/goegap/goegap.hdr',i=.9):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree;e=n.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(f);n.links.new(e.outputs[0],n.nodes['Background'].inputs[0]);n.nodes['Background'].inputs[1].default_value=i
def photo(f,pos,vise=(0,0,.95),larg=600,haut=800,foc=60,n=24):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.lens=foc;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(vise)-Vector(pos)).to_track_quat('-Z','Y').to_euler();s.camera=o
    if 'sol' not in bpy.data.objects:
        l=bpy.data.lights.new('sol','SUN');l.energy=3.5;l.angle=.03;l.color=(1,.86,.68);q=bpy.data.objects.new('sol',l);q.rotation_euler=(.9,0,-.8);bpy.context.collection.objects.link(q)
    s.render.engine='CYCLES';s.cycles.samples=n;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.resolution_x=larg;s.render.resolution_y=haut;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.9;s.render.filepath=f;bpy.ops.render.render(write_still=True)
