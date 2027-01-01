import sys,time;sys.path.insert(0,'.');from corps import *;from vue import *
vide();t=time.time();V,F=corps();r=squelette(V);b=maille('corps',V,[f for g,f in F if g=='body'],1);poids(b,b['src']);T=uniforme(V,F,r);print('tissu',time.time()-t,len(T.data.polygons))
m=bpy.data.materials.new('a');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.05,.09,.18,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8;T.data.materials.append(m)
monde();photo('/home/user/a3/out/t1.png',(1.4,-3.6,1.5),larg=560);photo('/home/user/a3/out/t2.png',(-1.2,3.6,2.6),larg=560);print(time.time()-t)
