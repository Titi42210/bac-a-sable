from kit import *
Z=Vector
def casque(k,mc,mn,haut=1,plein=0):
    c=(0,-.048,1.705)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40);o=bpy.context.object;o.scale=(.113,.14,.122);o.location=c;bpy.ops.object.transform_apply(location=True,scale=True)
    bm=bmesh.new();bm.from_mesh(o.data)
    def coupe(p):
        y=p.y-c[1];av=max(0,min(1,(-y+.02)/.1));ar=max(0,min(1,(y-.02)/.08));z=1.692+.036*av-.05*ar
        if plein:z=1.66+.05*av-.05*ar
        return p.z<z
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if coupe(f.calc_center_median())],context='FACES');bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if v.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True);bm.to_mesh(o.data);bm.free()
    s=o.modifiers.new('s','SOLIDIFY');s.thickness=.011;s.offset=1;q=o.modifiers.new('b','SUBSURF');q.levels=1;applique(o);k.garde(o,mc,'head')
    for s in(-1,1): # rails et casque audio
        k.boite((.012,.11,.02),(s*.12,-.045,1.722),mn,'head',(0,s*.12,0),.004)
        if haut:
            k.cyl(.036,.034,(s*.104,-.035,1.672),mn,'head',(0,math.pi/2,0),.031,.009);k.boite((.02,.02,.05),(s*.118,-.03,1.705),mn,'head',(0,s*.2,0),.005)
    k.boite((.05,.016,.036),(0,-.196,1.755),mn,'head',(-.35,0,0),.004);k.boite((.07,.03,.045),(0,.094,1.70),mn,'head',(.25,0,0),.008)
    for x in(-.045,0,.045):k.boite((.022,.055,.008),(x,-.03+abs(x)*.3,1.836-abs(x)*.33),mn,'head',(0,x*7,0),.003)
    for s in(-1,1):k.tube([(s*.098,-.1,1.70),(s*.088,-.115,1.64),(s*.045,-.13,1.583),(0,-.135,1.577)],.006,mn,'head')
def gilet(k,T,m,mp,mn,devant=3,dos=1,radio=1,epais=.03):
    def zone(p):
        if abs(p.x)>.215:return 0
        if p.z<1.11 or p.z>1.475:return 0
        if p.z>1.36:return abs(p.x)<.135-.25*(p.z-1.36)*0 and not(p.z>1.40 and abs(p.x)<.062 and p.y<.03)
        if p.z>1.30:return abs(p.x)<.17
        return 1
    k.extrait(T,zone,.006,m,sol=.016,lisse=8)
    dv=-.19
    k.boite((.27,epais,.29),(0,dv-.006,1.285),m,'spine_03',(-.06,0,0),.03,courbe=.9);k.boite((.28,epais,.31),(0,.128,1.285),m,'spine_03',(.05,0,0),.03,courbe=-.9)
    for z in(1.345,1.375,1.405):k.boite((.22,.005,.012),(0,dv-.025+(z-1.34)*.12,z),mn,'spine_03',(-.06,0,0),.002,courbe=.9)
    for z in(1.17,1.2,1.23,1.26,1.29,1.32,1.35):k.boite((.24,.005,.01),(0,.146,z),mn,'spine_03',(.05,0,0),.002,courbe=-.9)
    for i in range(devant):
        x=(i-(devant-1)/2)*.083;y=dv-.038+x*x*.9
        k.boite((.074,.042,.13),(x,y,1.205),mp,'spine_03',(-.04,0,x*-1.6),.013,gonf=.006);k.boite((.078,.05,.045),(x,y-.002,1.262),mp,'spine_03',(-.12,0,x*-1.6),.012,gonf=.004);k.boite((.02,.006,.05),(x,y-.03,1.235),mn,'spine_03',(-.05,0,0),.002)
    for s in(-1,1):
        k.boite((.05,.13,.15),(s*.212,-.02,1.19),mp,'spine_02',(0,0,0),.016,gonf=0);k.tube([(s*.1,-.165,1.415),(s*.105,-.11,1.487),(s*.105,-.02,1.508),(s*.105,.06,1.475),(s*.1,.115,1.41)],.018,m,'spine_03')
        k.boite((.055,.012,.03),(s*.1,-.175,1.43),mn,'spine_03',(-.6,0,0),.003)
    if radio:k.boite((.05,.035,.11),(.15,.125,1.37),mn,'spine_03',(0,0,0),.008);k.tube([(.163,.125,1.42),(.168,.13,1.56),(.18,.15,1.72)],.0035,mn,'spine_03');k.tube([(.14,.11,1.42),(.11,.06,1.53),(.1,-.02,1.62)],.004,mn,'spine_03')
def ceinture(k,mp,mn,sac=1):
    import numpy as np
    bpy.ops.mesh.primitive_torus_add(major_radius=.185,minor_radius=.024,major_segments=64,minor_segments=12);o=bpy.context.object;o.scale=(1,.74,1.05);o.location=(0,-.022,1.035);bpy.ops.object.transform_apply(location=True,scale=True);k.garde(o,mn,'pelvis')
    for a,d in((.9,(.07,.05,.1)),(1.55,(.06,.05,.12)),(2.3,(.09,.06,.11)),(3.9,(.09,.06,.1)),(4.7,(.055,.045,.12)),(5.3,(.07,.05,.09))):k.boite(d,(math.sin(a)*.208,-.022-math.cos(a)*.158,1.02),mp,'pelvis',(0,0,a),.014,gonf=.006)
def membres(k,C,T,mg,mb,mn,ms,genou=1,holster=1,genc=None):
    H=k.P['hand_l'].head_local;K=k.P['calf_l'].head_local;A=k.P['foot_l'].head_local
    k.extrait(C,lambda p:abs(p.x)>H.x-.018 and p.z<1.25 and p.z>.9,.0035,mg,lisse=1)
    for s in(-1,1):
        q='l' if s>0 else 'r'
        k.extrait(C,lambda p:p.z<.25 and p.x*s>0,.016,mb,sol=.012,vox=.008);k.boite((.112,.17,.088),(s*.212,-.178,.052),mb,'ball_'+q,(-.1,0,s*.03),.04,6)
        k.boite((.094,.285,.028),(s*.209,-.105,.012),mn,'foot_'+q,(0,0,s*.03),.012,4);k.boite((.088,.09,.03),(s*.206,-.002,.028),mn,'foot_'+q,(0,0,0),.01)
        for i in range(5):k.boite((.06,.007,.008),(s*.207,-.078+i*.011-.0,.1+i*.02-.018),ms,'calf_'+q if i>1 else 'foot_'+q,(.6,0,0),.002)
        if genou:k.boite((.115,.035,.15),(s*.158,-.123,.535),genc or mn,'calf_'+q,(.06,0,0),.03,4,courbe=2.2,gonf=.014);k.boite((.07,.02,.07),(s*.158,-.15,.54),mn,'calf_'+q,(.06,0,0),.015,courbe=2);[k.cyl(.083,.022,(s*.16,-.03,z),mn,'calf_'+q,bis=.004) for z in(.475,)]
        0 and k.boite((.085,.03,.1),(s*.39,.012,1.2),mn,'lowerarm_'+q,(.1,s*-.85,0),.02,gonf=-.006) if genou else 0
        k.boite((.05,.016,.03),(s*.545,-.268,1.099),mn,'hand_'+q,(.3,s*.55,s*.0),.006)
    if holster:k.boite((.05,.1,.19),(-.235,.0,.83),mn,'thigh_r',(0,.05,0),.014);k.boite((.03,.05,.07),(-.245,.02,.945),mn,'thigh_r',(.3,.05,0),.01);k.cyl(.105,.022,(-.135,-.005,.85),mn,'thigh_r',(0,.06,0))
def sac(k,m,mn,g=1):
    k.boite((.27*g,.13,.34*g),(0,.215,1.30),m,'spine_03',(.05,0,0),.045,5,gonf=-.012);k.boite((.2*g,.06,.18*g),(0,.285,1.25),m,'spine_03',(.05,0,0),.03,5,gonf=-.01);k.boite((.25*g,.1,.06),(0,.2,1.475),m,'spine_03',(.1,0,0),.028,4)
    for s in(-1,1):k.boite((.016,.007,.3),(s*.085,.285 if 0 else .284,1.33),mn,'spine_03',(.05,0,0),.002)
    for z in(1.2,1.24,1.28):k.boite((.19*g,.005,.011),(0,.318,z),mn,'spine_03',(.05,0,0),.002)
    k.cyl(.042,.3*g,(0,.215,1.10),m,'spine_02',(0,math.pi/2,0),bis=.012)
def visage(k,C,yeux,mt,mpeau,mn,lunettes):
    k.garde(yeux,mat('oeil',(.5,.48,.45),.2,pous=0),None)
    k.extrait(C,lambda p:p.z>1.655 and p.z<1.72 and p.y<-.06 and abs(p.x)<.085,.0005,mpeau)
    k.extrait(C,lambda p:p.z>1.5 and not(p.z>1.665 and p.z<1.702 and p.y<-.09 and abs(p.x)<.062),.004,mt,sol=.004,lisse=4)
    if lunettes:
        o=k.boite((.15,.02,.05),(0,-.162,1.684),lunettes,'head',(0,0,0),.018,5,courbe=5.5)
def soldat(genre):
    bpy.ops.wm.open_mainfile(filepath=f"/home/user/a3/out/athle.blend");O=bpy.data.objects;rig,C,T,Y=O['sq'],O['corps'],O['tissu'],O['yeux'];k=Kit(rig)
    noir=mat('noir',(.022,.023,.026),.5,usure=.35);cuir=mat('cuir',(.05,.04,.03),.6,usure=.3);peau=mat('peau',(.38,.2,.13),.5,pous=0);sem=mat('semelle',(.03,.028,.026),.85)
    if genre=='ami':
        tis=mat('tis',(.035,.06,.115),.85,tissu=120,camo=[(.018,.03,.062),(.075,.11,.17)]);g=mat('gil',(.045,.055,.07),.8,tissu=90,usure=.25);po=mat('poc',(.06,.07,.085),.85,tissu=90,usure=.2);cs=mat('cas',(.03,.085,.22),.5,usure=.7,camo=[(.02,.05,.12)]);bl=mat('cobalt',(.01,.13,.75),.45,usure=.2)
        k.garde(T,tis);visage(k,C,Y,mat('cag',(.05,.07,.1),.9,tissu=150),peau,noir,mat('lun',(.012,.02,.035),.06,.3,pous=0));casque(k,cs,noir);gilet(k,T,g,po,noir);ceinture(k,po,noir);membres(k,C,T,noir,cuir,sem,noir,genc=g);sac(k,mat('sacb',(.032,.055,.1),.85,tissu=90,usure=.25),noir)
        for s in(-1,1):k.boite((.022,.075,.085),(s*.262,-.02,1.4),bl,'upperarm_'+('l' if s>0 else 'r'),(0,s*-.72,0),.009,4,courbe=0)
        k.boite((.17,.01,.07),(0,.296,1.405),bl,'spine_03',(.05,0,0),.004);k.boite((.055,.045,.018),(0,.1,1.765),bl,'head',(.9,0,0),.006)
    if genre=='cour': # rapide : léger, cagoule claire, lunettes, sac plat
        tis=mat('tis',(.10,.085,.075),.88,tissu=120,camo=[(.05,.04,.036),(.15,.12,.1)]);g=mat('gil',(.24,.03,.012),.7,tissu=90,usure=.4);po=mat('poc',(.045,.04,.038),.85,tissu=90,usure=.2);rg=mat('rouge',(1,.05,.02),.3,pous=0,lueur=(1,.06,.02))
        k.garde(T,tis);visage(k,C,Y,mat('cag',(.26,.028,.012),.9,tissu=150),peau,noir,mat('lun',(.3,.06,.01),.08,.3,pous=0));gilet(k,T,g,po,noir,devant=2,radio=0,epais=.016);ceinture(k,po,noir);membres(k,C,T,noir,cuir,sem,noir,holster=0,genou=0)
        k.boite((.16,.05,.24),(0,.18,1.3),g,'spine_03',(.05,0,0),.022);k.boite((.1,.012,.03),(0,.21,1.37),rg,'spine_03',(.05,0,0),.004)
        for s in(-1,1):k.boite((.03,.05,.09),(s*.255,-.02,1.4),g,'upperarm_'+('l' if s>0 else 'r'),(0,s*-.72,0),.012,4)
    if genre=='cost': # costaud : blindage épais, col et jambières
        tis=mat('tis',(.045,.042,.044),.88,tissu=120,camo=[(.02,.019,.021),(.07,.06,.055)]);g=mat('gil',(.15,.012,.01),.42,.35,usure=1);ac=mat('acier',(.07,.07,.075),.4,.6,usure=1);po=mat('poc',(.045,.04,.038),.85,tissu=90,usure=.2);rg=mat('rouge',(1,.05,.02),.3,pous=0,lueur=(1,.06,.02))
        k.garde(T,tis);visage(k,C,Y,mat('cag',(.03,.028,.028),.9,tissu=150),peau,noir,None);casque(k,ac,noir,0,1);gilet(k,T,g,po,noir,devant=3,radio=0,epais=.085);ceinture(k,po,noir);membres(k,C,T,noir,cuir,sem,noir,holster=0,genc=g)
        k.boite((.18,.06,.17),(0,-.145,1.65),ac,'head',(.12,0,0),.03,5,courbe=5);k.boite((.13,.02,.016),(0,-.19,1.69),rg,'head',(0,0,0),.006,4,courbe=5);k.boite((.34,.2,.1),(0,.03,1.53),g,'spine_03',(0,0,0),.045,5);k.boite((.26,.03,.15),(0,-.24,1.0),g,'pelvis',(-.1,0,0),.025,4,courbe=.9)
        for s in(-1,1):
            q='l' if s>0 else 'r';k.boite((.1,.2,.2),(s*.29,-.02,1.44),g,'upperarm_'+q,(0,s*-.72,0),.04,5);k.boite((.02,.15,.05),(s*.345,-.02,1.46),ac,'upperarm_'+q,(0,s*-.72,0),.008);k.boite((.14,.05,.24),(s*.158,-.125,.36),ac,'calf_'+q,(.06,0,0),.03,4,courbe=2);k.boite((.15,.05,.24),(s*.135,-.14,.78),g,'thigh_'+q,(-.03,0,0),.03,4,courbe=1.6)
        k.boite((.34,.17,.4),(0,.24,1.3),ac,'spine_03',(0,0,0),.05,5);[k.cyl(.06,.3,(s*.09,.35,1.3),g,'spine_03',bis=.02) for s in(-1,1)];k.boite((.05,.02,.16),(0,.345,1.32),rg,'spine_03',(0,0,0),.006)
    if genre in('fant','boucl','lanc'):
        tis=mat('tis',(.055,.05,.05),.88,tissu=120,camo=[(.022,.02,.021),(.085,.07,.06)]);g=mat('gil',(.17,.014,.01),.5,usure=.8);po=mat('poc',(.045,.04,.038),.85,tissu=90,usure=.2);cs=mat('cas',(.19,.022,.018),.45,.2,usure=.8);rg=mat('rouge',(1,.05,.02),.3,pous=0,lueur=(1,.06,.02))
        k.garde(T,tis);visage(k,C,Y,mat('cag',(.03,.028,.028),.9,tissu=150),peau,noir,None);casque(k,cs,noir,0,1);gilet(k,T,g,po,noir,devant=2,radio=0,epais=.045);ceinture(k,po,noir);membres(k,C,T,noir,cuir,sem,noir,holster=0,genc=g)
        k.boite((.17,.055,.15),(0,-.142,1.655),cs,'head',(.12,0,0),.03,5,courbe=5);k.boite((.14,.02,.02),(0,-.184,1.687),rg,'head',(0,0,0),.007,4,courbe=5)
        for s in(-1,1):k.boite((.05,.14,.15),(s*.27,-.02,1.42),g,'upperarm_'+('l' if s>0 else 'r'),(0,s*-.72,0),.024,4);k.cyl(.02,.03,(s*.05,-.19,1.615),noir,'head',(1.2,0,s*.5))
        k.boite((.2,.1,.2),(0,.19,1.3),po,'spine_03',(0,0,0),.03);k.boite((.06,.01,.06),(0,.245,1.36),rg,'spine_03',(0,0,0),.004)
        if genre=='boucl': # bouclier balistique à hublot, tenu devant le buste
            ac=mat('acier',(.05,.05,.056),.42,.5,usure=1);k.boite((.62,.035,1.08),(.03,-.56,1.06),ac,'spine_02',(-.03,0,0),.05,5,courbe=.5);k.boite((.56,.02,.2),(.03,-.585,.86),g,'spine_02',(-.03,0,0),.008,3,courbe=.5);k.boite((.32,.02,.11),(.03,-.583,1.42),mat('vitre',(.01,.014,.02),.05,.4,pous=0),'spine_02',(-.03,0,0),.02,4,courbe=.5)
            for x in(-.26,.32):k.boite((.03,.02,.9),(x,-.55,1.06),g,'spine_02',(-.03,0,0),.006)
            k.boite((.3,.016,.02),(.03,-.592,1.2),rg,'spine_02',(-.03,0,0),.005,3,courbe=.5)
        if genre=='lanc': # tube lance-grenades à l'épaule, munitions dans le dos
            ac=mat('acier',(.05,.052,.045),.45,.5,usure=1);H=(math.pi/2,0,0);k.cyl(.075,1.0,(-.2,-.02,1.62),ac,'spine_03',H,bis=.012);k.cyl(.092,.14,(-.2,-.5,1.62),g,'spine_03',H,bis=.014);k.cyl(.088,.1,(-.2,.46,1.62),g,'spine_03',H,bis=.014);k.cyl(.055,.03,(-.2,-.575,1.62),rg,'spine_03',H);k.boite((.05,.14,.09),(-.2,-.1,1.53),noir,'spine_03',(0,0,0),.012)
            for x in(-.07,0,.07):k.cyl(.032,.36,(x,.27,1.38),g,'spine_03',bis=.01);k.cyl(.033,.08,(x,.27,1.6),ac,'spine_03',r2=.006)
    return k,rig
def assemble(k,rig):
    """Un seul objet haute définition, avec les poids du squelette"""
    for o in k.l:
        for m in list(o.modifiers):o.modifiers.remove(m)
    bpy.ops.object.select_all(action='DESELECT')
    for o in k.l:o.select_set(True)
    bpy.context.view_layer.objects.active=k.l[0];bpy.ops.object.join();h=bpy.context.object;h.name='haut'
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o!=h:bpy.data.objects.remove(o)
    return h
