import sys;sys.path.insert(0,'.');from kit import *;from fusil import fusil;from vue import *
vide();k=Kit.__new__(Kit);k.l=[];fusil(k);monde(i=1.3);s=bpy.context.scene;s.render.film_transparent=True;photo('/home/user/a3/out/icone.png',(-2.6,-.55,.5),vise=(0,-.2,.0),larg=560,haut=224,foc=82,n=40);s.view_settings.exposure=0
