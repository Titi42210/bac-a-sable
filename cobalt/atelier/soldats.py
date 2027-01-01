from sdf import *
import sys
def mats(camp):
    if camp=='ami': base,cam,gil,gil2,cas,acc=('#2f4f86',['#4674bb','#213762','#6a93d0'],'#27406b','#1a2536','#3562a8','#3f8cff')
    elif camp=='rouge': base,cam,gil,gil2,cas,acc=('#7c2322',['#a8302c','#451719','#bd4438'],'#37302d','#211c1b','#a82a28','#ff3b2a')
    elif camp=='orange': base,cam,gil,gil2,cas,acc=('#8a3d16',['#b5531c','#3a2013'],'#2a2420','#1b1714','#a8481a','#ff9a2c')
    elif camp=='lourd': base,cam,gil,gil2,cas,acc=('#5a1f20',['#7d2625','#33171a'],'#6e2223','#241c1b','#8a2422','#ffb02e')
    else: base,cam,gil,gil2,cas,acc=('#7a3153',['#a33f6e','#431f33'],'#37302d','#211c1b','#96335f','#ffb02e')
    return {'tissu':dict(c=base,camo=cam,r=.92,pli=.05,ce=.17),'gilet':dict(c=gil,r=.85,pan=.075,panl=.006,panp=.005),'sangle':dict(c=gil2,r=.8),'casque':dict(c=cas,r=.62,use=.35),'peau':dict(c='#a8765a',r=.6),'botte':dict(c='#1b1816',r=.7),'metal':dict(c='#22262b',r=.42,m=.75,use=.8),'gant':dict(c='#1c1d1f',r=.85),'verre':dict(c='#0c1418',r=.12,m=.6),'lueur':dict(c=acc,r=.5,e=1.),'acier':dict(c='#4b5158',r=.45,m=.7,use=1.,pan=.3,panl=.008,panp=.008),'marque':dict(c=acc,r=.7,e=.25)}
def fusil(m,o=(0,0,0),s=1.,R=None):
    A=lambda f,mt:m.a(dep(f,o,R,s),mt)
    A(boite((0,0,0),(.055,.1,.36),.012),'metal');A(cyl((0,.012,-.16),(0,.012,-.5),.017),'metal');A(boite((0,.008,-.27),(.056,.062,.24),.014),'sangle');A(cyl((0,.012,-.48),(0,.012,-.58),.026),'metal')
    A(boite((0,-.12,-.07),(.036,.2,.075),.012,rot(.22)),'sangle');A(boite((0,-.085,.12),(.034,.13,.05),.014,rot(-.35)),'sangle');A(boite((0,-.012,.27),(.04,.1,.22),.018),'sangle');A(cyl((0,.085,-.1),(0,.085,.06),.03),'metal');A(cyl((0,.085,-.13),(0,.085,-.1),.036),'verre')
def corps(nom,L=1.,casq=1,sac=1,arme='fusil',masque=0,gros=0):
    m=M(nom);h=.125*L
    for s in(-1,1):
        m.a(caps((s*h*.92,.93,0),(s*h*1.25,.52,-.035),.108*L,.083*L),'tissu',.03);m.a(caps((s*h*1.25,.52,-.035),(s*h*1.3,.16,.03),.082*L,.062*L),'tissu',.02)
        m.a(ell((s*h*1.25,.52,-.105),(.062*L,.085,.035)),'sangle');m.a(caps((s*h*1.3,.2,.03),(s*h*1.3,.07,.03),.068,.07),'botte');m.a(boite((s*h*1.32,.055,-.045),(.118,.11,.29),.045),'botte')
    m.a(ell((0,.98,0),(.185*L,.13,.135)),'tissu',.05);m.a(caps((0,1.06,0),(0,1.3,.0),.15*L,.17*L),'tissu',.05);m.a(ell((0,1.36,.01),(.235*L,.12,.14)),'tissu',.06)
    m.a(boite((0,1.235,-.005),(.37*L,.38,.315+.06*gros),.07),'gilet');m.a(boite((0,1.25,-.17),(.27*L,.27,.05),.02),'gilet');m.a(boite((0,.985,0),(.4*L,.065,.3),.028),'sangle')
    for x in(-.1,0,.1): m.a(boite((x*L,1.12,-.19),(.078*L,.145,.06),.018),'sangle')
    for x in(-.205,.205): m.a(boite((x*L,.95,.02),(.07,.13,.12),.025),'sangle')
    m.a(boite((.14*L,.78,0),(.06,.18,.1),.02,rot(0,0,.1)),'sangle');m.a(boite((-.12*L,1.4,-.02),(.07,.05,.27),.02),'sangle');m.a(boite((.12*L,1.4,-.02),(.07,.05,.27),.02),'sangle')
    m.a(caps((0,1.4,0),(0,1.53,-.015),.062,.058),'peau' if not masque else 'tissu',.02);m.a(ell((0,1.62,-.02),(.083,.115,.1)),'peau' if not masque else 'sangle')
    if casq:
        c=inter(ell((0,1.665,.0),(.128,.125,.148)),boite((0,1.79,.01),(.5,.3,.5),.01,rot(.1)));m.a(c,'casque',.012);m.a(boite((.0,1.7,-.14),(.06,.05,.05),.012),'metal');m.a(boite((0,1.7,0),(.272,.022,.14),.008),'sangle')
        m.a(ell((.125,1.6,.01),(.032,.055,.045)),'sangle',0,1);m.a(boite((0,1.66,.145),(.07,.05,.03),.01),'sangle')
    if masque: m.a(ell((0,1.575,-.1),(.058,.058,.058)),'sangle',.02);m.a(cyl((.05,1.56,-.11),(.095,1.545,-.16),.035),'metal');m.a(boite((0,1.645,-.1),(.15,.055,.055),.025),'lueur')
    else: m.a(boite((0,1.645,-.105),(.155,.05,.045),.02),'verre');m.a(ell((0,1.56,-.08),(.066,.055,.05)),'sangle',.01)
    if sac: m.a(boite((0,1.25,.245),(.33,.42,.19),.06),'gilet');m.a(boite((0,1.2,.35),(.23,.2,.07),.03),'sangle');m.a(caps((-.15,1.5,.24),(.15,1.5,.24),.058),'tissu',.0);m.a(cyl((-.13,1.4,.26),(-.14,1.85,.28),.008),'metal');m.a(boite((.07,1.37,.345),(.12,.045,.02),.01),'lueur')
    def bras(s,e,mn): 
        ep=(s*.235*L,1.37,.0);m.a(ell((s*.24*L,1.375,0),(.092*L,.085*L,.092*L)),'tissu',.04);m.a(caps(ep,e,.07*L,.056*L),'tissu',.03);m.a(caps(e,mn,.056*L,.042*L),'tissu',.02);m.a(ell(e,(.055*L,.058*L,.058*L)),'sangle',.01);m.a(ell(mn,(.046,.05,.056)),'gant',.01);m.a(boite((s*.305*L,1.33,0),(.02,.08,.08),.008),'marque')
    if arme=='fusil': bras(1,(.3*L,1.12,-.05),(.1,1.16,-.2));bras(-1,(-.27*L,1.13,-.2),(.02,1.2,-.46));fusil(m,(.075,1.255,-.27))
    if arme=='lames':
        bras(1,(.34,1.12,-.02),(.26,1.14,-.32));bras(-1,(-.34,1.12,-.02),(-.26,1.14,-.32))
        for s in(-1,1): m.a(boite((s*.26,1.19,-.5),(.014,.05,.36),.005,rot(.25)),'acier');m.a(boite((s*.26,1.14,-.32),(.03,.04,.12),.01),'sangle')
    if arme=='mini':
        bras(1,(.42,1.05,.02),(.3,.93,-.2));bras(-1,(-.38,1.1,-.16),(.02,1.05,-.4));
        for k in range(6): a=k*np.pi/3;m.a(cyl((.17+.045*np.cos(a),.95+.045*np.sin(a),-.3),(.17+.045*np.cos(a),.95+.045*np.sin(a),-.95),.017),'metal')
        m.a(cyl((.17,.95,-.12),(.17,.95,-.38),.085),'metal');m.a(cyl((.17,.95,-.8),(.17,.95,-.84),.075),'metal');m.a(boite((.17,.97,.05),(.13,.17,.3),.03),'acier')
        m.a(ell((.3,1.43,0),(.15,.12,.16)),'casque',0,1);m.a(boite((0,1.3,.27),(.46,.5,.24),.06),'acier');m.a(boite((0,1.25,-.18),(.4,.36,.07),.03),'casque');
        for s in(-1,1): m.a(boite((s*.15,.72,-.1),(.15,.27,.07),.03),'casque');m.a(boite((s*.17,.33,-.07),(.13,.28,.07),.03),'casque')
    if arme=='bouclier':
        bras(1,(.33,1.12,-.05),(.2,1.1,-.3));bras(-1,(-.3,1.12,-.15),(-.05,1.1,-.34));B=tronque(boite((0,.98,-.43),(.74,1.25,.05),.02),boite((0,1.42,-.43),(.42,.15,.3),.02));m.a(B,'acier');m.a(boite((0,1.42,-.43),(.44,.17,.02),.005),'verre');m.a(boite((0,.98,-.465),(.5,.1,.02),.005),'marque');m.a(boite((.33,.98,-.455),(.04,1.18,.03),.01),'metal',0,1);fusil(m,(.33,1.25,-.38),.8)
    if arme=='lance':
        bras(1,(.38,1.25,-.1),(.22,1.42,-.3));bras(-1,(-.24,1.2,-.25),(.16,1.42,-.48));m.a(cyl((.2,1.56,.5),(.2,1.56,-.62),.07),'acier');m.a(cyl((.2,1.56,.5),(.2,1.56,.64),.1),'metal');m.a(cyl((.2,1.56,-.6),(.2,1.56,-.7),.088),'metal');m.a(ell((.2,1.56,-.76),(.062,.062,.14)),'lueur');m.a(boite((.1,1.62,-.1),(.07,.1,.14),.02),'metal')
    return m
L={'ami':(lambda n:corps(n),'ami',1),'fant':(lambda n:corps(n,masque=1,sac=0),'rouge',1),'cour':(lambda n:corps(n,L=.9,masque=1,sac=0,arme='lames'),'orange',1),'cost':(lambda n:corps(n,L=1.35,masque=1,sac=0,arme='mini',gros=1),'lourd',1),'boucl':(lambda n:corps(n,masque=1,sac=0,arme='bouclier'),'rouge',1),'lanc':(lambda n:corps(n,masque=1,sac=1,arme='lance'),'rose',1)}
if __name__=='__main__':
    for k in sys.argv[1:]:
        f,c,_=L[k];mt=mats(c);mo=f(k)
        construit(mo,mt,.011,1350 if k in('cost',) else 1000,512,sol=.16); mo.nom=k+'_b';construit(mo,mt,.022,280,128,sol=.16)
        if k=='ami' and not __import__('os').path.exists('out/heros.npz'): mo.nom='heros';construit(mo,mt,.008,9000,1024,sol=.16)
