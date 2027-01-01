import sys;sys.path.insert(0,'.');from corps import *
# trois carrures, gardées en .blend pour ne simuler qu'une fois
n,mu,pd=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
vide();V,F=corps(mu,pd);r=squelette(V);b=maille('corps',V,[f for g,f in F if g=='body'],1);poids(b,b['src']);e=maille('yeux',V,[f for g,f in F if g in('helper-l-eye','helper-r-eye')],1);poids(e,e['src']);T=uniforme(V,F,r)
bpy.ops.wm.save_as_mainfile(filepath=f'/home/user/a3/out/{n}.blend')
