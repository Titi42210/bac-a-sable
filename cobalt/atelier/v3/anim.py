# Mouvements calculés sur le squelette (cinématique inverse), sans logiciel : sortie = matrices par image et par os
import numpy as np, json
OS=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r','arme']
pi=np.pi
def u(v):v=np.array(v,float);return v/np.linalg.norm(v)
def rot(ax,a):
    ax=u(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
X,Y,Z=np.eye(3);rx=lambda a:rot(X,a);ry=lambda a:rot(Y,a);rz=lambda a:rot(Z,a)
def rep(d,p):
    d=u(d);p=np.array(p,float);p=u(p-d*(p@d));return np.stack([d,p,np.cross(d,p)],1)
class Rig:
    def __init__(s,J):s.h={k:np.array(v) for k,v in J.items()}
    def pose(s,pel=(0,0,0),Rp=np.eye(3),sp=(np.eye(3),)*3,cou=np.eye(3),tete=np.eye(3),pied=None,arme=None,mains=None,bras=None,genou=None):
        h=s.h;R={};p={}
        def enf(k,par,L=np.eye(3)):R[k]=L@R[par];p[k]=p[par]+R[par]@(h[k]-h[par])
        R['pelvis']=Rp;p['pelvis']=h['pelvis']+np.array(pel);enf('spine_01','pelvis',sp[0]);enf('spine_02','spine_01',sp[1]);enf('spine_03','spine_02',sp[2]);enf('neck_01','spine_03',cou);enf('head','neck_01',tete)
        for c in'lr':
            enf('clavicle_'+c,'spine_03')
            # jambe
            a,b,e='thigh_'+c,'calf_'+c,'foot_'+c;p[a]=p['pelvis']+Rp@(h[a]-h['pelvis']);cib,Rf=pied[c];s.ik(a,b,e,p,R,np.array(cib,float),(0,-1,0),(genou or{}).get(c,Rp@np.array([.12 if c=='l' else -.12,-1,0])));R[e]=Rf[0];p['ball_'+c]=p[e]+R[e]@(h['ball_'+c]-h[e]);R['ball_'+c]=Rf[1]
        # arme : position et rotation dans le repère du buste
        A=R['spine_03'];pa,Ra=arme;R['arme']=Ra if mains is None or mains.get('monde') else A@Ra;p['arme']=p['spine_03']+A@(np.array(pa)-h['spine_03']) if not(mains or{}).get('monde') else np.array(pa)
        for c in'lr':
            a,b,e='upperarm_'+c,'lowerarm_'+c,'hand_'+c;p[a]=p['clavicle_'+c]+R['clavicle_'+c]@(h[a]-h['clavicle_'+c]);g=-1 if c=='r' else 1
            if bras and c in bras:
                cib,F,S=bras[c]
            else:
                off,F,S=((.0,.035,-.06),(.12,-1,-.55),(0,-.5,1)) if c=='r' else ((.012,-.30,.005),(-.55,-.8,.15),(.75,-.1,.7));cib=p['arme']+R['arme']@np.array(off)
                F,S=R['arme']@np.array(F,float),R['arme']@np.array(S,float);cib=cib-u(F)*.085
            m0,i0,q0=h['m_'+c],h['i_'+c],h['q_'+c];R[e]=rep(F,S)@rep(m0-h[e],i0-q0).T
            co=h[a]+(h[e]-h[a])*((h[b]-h[a])@(h[e]-h[a]))/((h[e]-h[a])@(h[e]-h[a]));s.ik(a,b,e,p,R,np.array(cib,float),h[b]-co,A@np.array([g*.75,.25,-1]));n=u(p[e]-p[b]);Q=R[e]@R[b].T;tw=2*np.arctan2(np.array([Q[2,1]-Q[1,2],Q[0,2]-Q[2,0],Q[1,0]-Q[0,1]])@n,1+np.trace(Q));tw=(tw+pi)%(2*pi)-pi;s.tw=getattr(s,'tw',{});s.tw.setdefault(c,[]).append(round(float(tw),2));t2=max(-.8,min(.8,tw));R[e]=rot(n,t2-tw)@R[e];R[b]=rot(n,t2*.5)@R[b]
        M=[]
        for k in OS:
            r=R[k];r0=h.get(k,np.zeros(3));M.append(np.concatenate([r,(p[k]-r@r0)[:,None]],1))
        return np.array(M)
    def ik(s,a,b,e,p,R,t,p0,pl):
        h=s.h;la,lb=np.linalg.norm(h[b]-h[a]),np.linalg.norm(h[e]-h[b]);d=t-p[a];D=np.linalg.norm(d)
        if D>(la+lb)*.995:t=p[a]+d/D*(la+lb)*.995;d=t-p[a];D=np.linalg.norm(d)
        c=(la*la+D*D-lb*lb)/(2*la*D);c=min(1,max(-1,c));n=u(d);pl=np.array(pl,float);pl=u(pl-n*(pl@n));k=p[a]+n*la*c+pl*la*np.sqrt(1-c*c)
        ax=lambda v,q:rep(v,q);ze=np.cross(d,pl);zr=np.cross(h[e]-h[a],np.array(p0,float))
        R[a]=ax(k-p[a],ze)@ax(h[b]-h[a],zr).T;R[b]=ax(t-k,ze)@ax(h[e]-h[b],zr).T;p[b]=k;p[e]=t
def lis(x,pts):
    """courbe passant par des points (temps, valeur), en boucle, tangentes douces"""
    from math import floor
    x%=1;n=len(pts)
    for i in range(n):
        t0,v0=pts[i];t1,v1=pts[(i+1)%n];t1+=1 if i==n-1 else 0;xx=x if x>=pts[0][0] else x+1
        if t0<=xx<t1:
            f=(xx-t0)/(t1-t0);tm,vm=pts[i-1];tm-=1 if i==0 else 0;tp,vp=pts[(i+2)%n];tp+=1 if i+2>=n else 0;v0,v1,vm,vp=map(lambda q:np.array(q,float),(v0,v1,vm,vp));m0=(v1-vm)/(t1-tm)*(t1-t0);m1=(vp-v0)/(tp-t0)*(t1-t0);return (2*f**3-3*f*f+1)*v0+(f**3-2*f*f+f)*m0+(-2*f**3+3*f*f)*v1+(f**3-f*f)*m1
def clips(rig):
    h=rig.h;ank=h['foot_l'][2];C={}
    def pieds(q,pas,lev,ec):
        o={}
        for c,d in(('l',0),('r',.5)):
            # temps : contact avant, appui, poussée, talon haut, genou passe, tend
            y,z,a,b=lis(q+d,[(0,(-.48*pas,.0,-.25,0)),(.1,(-.26*pas,0,0,0)),(.25,(.2*pas,.0,.1,0)),(.36,(.5*pas,.10,.75,-.5)),(.52,(.48*pas,.44*lev,1.25,.0)),(.7,(-.12*pas,.36*lev,.6,0)),(.87,(-.56*pas,.13*lev,-.1,0))])
            o[c]=((ec if c=='l' else -ec,y+.01,ank+max(0,z)),(rx(a)@rz(.1 if c=='l' else -.1),rx(a+b)));o[c]=(o[c][0],o[c][1])
        return o
    def course(n,pen,pas,lev,ec,bas,ar,Ra,bob):
        L=[]
        for i in range(n):
            q=i/n;s=np.sin(2*pi*q);c=np.cos(2*pi*q);b=np.cos(4*pi*(q-.17));t=.16*c*pas
            L.append(rig.pose((0.012*s,0,-bas+bob*b*-1),rz(t)@rx(pen*.45)@ry(.05*s),(rz(-t*.7)@rx(pen*.2),rz(-t*.6)@rx(pen*.2),rx(pen*.15)),rx(-pen*.45),rx(-pen*.35),pieds(q,pas,lev,ec),(np.array(ar)+[.006*s,0,.012*b],Ra@rx(.03*b)@rz(.03*s)),{}))
        return L
    C['course']=course(28,.24,.72,.8,.105,.07,(-.075,-.30,1.37),rx(.2)@rz(.0),.03)
    C['assaut']=course(28,.2,.62,.62,.13,.085,(-.09,-.31,1.33),rx(.02)@rz(.06),.022)
    def garde(y,x=0):return {'l':((.13+x,y-.16,ank),(rz(.15),rz(.15))),'r':((-.13,y+.2,ank),(rz(-.5),rz(-.5)))}
    L=[]
    for i in range(28):
        s=np.sin(2*pi*i/28);L.append(rig.pose((0,0,-.05+.006*s),rx(.06),(rx(.03+.015*s),)*3,rx(-.05),rz(.06*s),garde(0),((-.08,-.30,1.24+.006*s),rx(-.55)@rz(.35)),{}))
    C['attente']=L
    # Chutes : touché au buste, genoux qui lâchent, dos au sol ; ou à plat ventre, en avançant
    def chute(sens):
        L=[]
        for i in range(28):
            f=min(1,i/22);e=f*f*(3-2*f);t=min(1,i/6);a=e*1.52*sens;ht=ank*0
            hz=-.05-.28*np.sin(min(1,f*1.3)*pi/2)*(1-e)-e*(h['pelvis'][2]-.15);py=-sens*e*-.45
            Rp=rx(-a)@rz(.25*e);P=np.array([0,py,0]);o={}
            for c,g in(('l',1),('r',-1)):
                T=np.array([g*(.12+.1*e),(-.1 if c=='l' else .18)*(1-e)+py-sens*(.78 if c=='l' else .62)*e*1.0,ank+.02*e+.16*np.sin(pi*f)*(c=='r')]);o[c]=(T,(rx(-a*.9),rx(-a*.9)))
            br={c:(h['clavicle_'+c]*[1,0,0]+np.array([g*(.28+.34*e),py+sens*(.62*e)-.25*(1-e),1.2*(1-e)+.12+.25*np.sin(pi*min(1,f*1.2))]),(g*.7,-.3,.4*(1-e)),(0,-1 if c else 1,.4)) for c,g in(('l',1),('r',-1))}
            L.append(rig.pose((0,py,hz),Rp,(rx(.25*np.sin(pi*f)*sens-.1*t*(1-e)),)*3,rx(.2*np.sin(pi*f)),rx(-.3*t*(1-e)),o,((-.3-.25*e,py-.3+.5*e*sens,1.15*(1-e)**1.5+.05),ry(1.45*e)@rx(.6*np.sin(pi*f))@rz(.9*e)),{'monde':1},br,{'l':(.3,-1,.6*e),'r':(-.35,-1,.8*e)}))
        return L
    C['dos']=chute(1);C['ventre']=chute(-1)
    L=[]
    for i in range(28): # saut de joie, fusil levé à bout de bras
        q=i/28;j=max(0,np.sin(2*pi*q-.9));k=max(0,-np.sin(2*pi*q-.9));z=.30*j;o={c:((g*(.13+.05*j),.02+.16*j,ank+z*1.35),(rx(.7*j),rx(.7*j))) for c,g in(('l',1),('r',-1))}
        L.append(rig.pose((0,0,-.05-.14*k+z),rx(.1*k-.08*j),(rx(-.07*j),)*3,rx(-.1),rx(-.12),o,((-.25,-.16,1.86+z-.3*k),rx(-1.0)@rz(.3)),{'monde':1},{'l':(np.array([.34,-.2,1.95+z-.35*k]),(.15,-.1,1),(0,1,.1))}))
    C['joie']=L
    return C
CV=np.array([[-1,0,0],[0,0,1],[0,1,0]],float)
def sortie(J):
    r=Rig(J);C=clips(r);I={};A=[]
    for k,L in C.items():
        I[k]=[len(A),len(L)]
        for M in L:A.append([np.concatenate([CV@m[:,:3]@CV.T,(CV@m[:,3])[:,None]],1) for m in M])
    return I,np.array(A,np.float32)
if __name__=='__main__':print('ok')
