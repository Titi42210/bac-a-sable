import sys;from soldats import *;from vue import *
g=sys.argv[1];k,r=soldat(g);h=assemble(k,r);print(g,len(h.data.polygons));bpy.ops.wm.save_as_mainfile(filepath=f'/home/user/a3/out/{g}_haut.blend')
monde();photo(f'/home/user/a3/out/{g}1.png',(1.3,-3.2,1.7),larg=480,haut=760,n=12);photo(f'/home/user/a3/out/{g}2.png',(-1.1,2.8,3.1),larg=480,haut=760,n=12)
