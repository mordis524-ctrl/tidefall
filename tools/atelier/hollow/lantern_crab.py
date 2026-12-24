"""THE LANTERN CRAB, mini-boss of Glimmerhollow: the Plunder Crab's body (assets/models/blender/enemies/source/barrel_crab.py) in deep-water blue,
two big claws, and half a broken geode for a shell (cut from Glimmergut's own, assets/models/blender/bosses/source/geode.py) with a lantern of
gold crystal in it. Copy this file next to both source folders' scripts, then:  python3 build.py lantern_crab 1536 1024; python3 export.py lantern_crab 84
Clip seconds must match js/data/lanternCrab.js."""
from rigx import *
import barrel_crab as b, geode as g
C=b.C; C.name='lantern_crab'; P=C.P
for n in('lid','barrel','glow','coins','cup','gem','barn','patch','palmL','armL','palm','fing'): P.pop(n,None)
b.CR=('#0a0c3c','#14246a','#1f4a9c','#2f84c2','#58c4d2','#cffaf0'); b.TIPC=('#5a2a86','#c874c0','#ffbcd8','#fff0f0'); b.CREAM=('#2c2a78','#7a78c4','#c4b8ea','#fbeeff')
CR=b.CR
# ---- eyes: both open now, gold
P['eye']['inst'].append((MIR@tr3(b.EL_),'eyeR'))
# ---- two big claws
SR,ERb,WR=b.SR,b.ERb,b.WR; CRR,FG=b.CRR@sc(1.16),b.FG
C.part('palm',b.f_palm,((-.14,-.28,-.46),(1.22,.28,.48)),.020,560,None,b.p_palm,[(CRR,'clawR'),(MIR@CRR,'clawL')],1.3)
C.part('fing',b.f_fing,((-.2,-.2,-.2),(.68,.2,.42)),.018,230,None,b.p_fing,[(CRR@FG,'fingR'),(MIR@CRR@FG,'fingL')],1.1)
b.arm(mx(SR),mx(ERb),mx(WR),'L',.115)
B2=[]
for n,p,v in C.B:
    if n=='arm1L': v=mx(SR)
    if n=='arm2L': v=mx(ERb)
    if n=='clawL': v=mx(WR)
    B2.append((n,p,tuple(float(x) for x in v)))
C.B[:]=B2; C.bone('fingL','clawL',mx((CRR@FG)[:3,3])); C.ik['AL']=('arm1L','arm2L','clawL',(.6,.6,.5))
# ---- the shell: half a geode, open to the front and up
CEN=np.array((0,.24,1.22)); K=.66; NN=np.array((0,-.74,.67)); NN/=np.linalg.norm(NN)
X=-NN; Y=np.array((1.,0,0)); Z=np.cross(X,Y); R=np.eye(4); R[:3,0]=X; R[:3,1]=Y; R[:3,2]=Z
M=tr(*CEN)@R@sc(K)@tr(*(-g.C))
C.part('half',g.f_half,((-.12,-1.7,.35),(1.7,1.7,3.7)),.040,1500,g.f_half,g.p_half,[(M,'shell')],1.35,ao=False)
r=np.random.default_rng(12); pts=[]
while len(pts)<30:
    v=r.normal(size=3); v/=np.linalg.norm(v)
    if v[0]<.06 or v[0]>.90 or any(np.linalg.norm(v-a)<.30 for a in pts): continue
    pts.append(v)
CRY={'p':[],'k':[],'l':[]}
def crys(k,o,d,L,w,spin=0): CRY[k].append((M@g.onto(np.array(o,float),d,1.,spin,hint=(.3,1,.2))@g.sc3(w*2,w*2,L),'shell'))
for i,v in enumerate(pts):
    L=r.uniform(.36,.60)*(1.15 if v[0]<.45 else .8); crys('pkl'[i%3],g.C+v*1.15,-v+r.normal(size=3)*.22,L,L*r.uniform(.2,.27),r.uniform(0,60))
for v,L in(((.75,.35,.70),.62),((.80,-.45,.45),.55),((.85,.55,.05),.48),((.62,-.70,.35),.50),((.95,.05,-.1),.5),((.7,.0,.75),.7)):   # grown out through the crust
    v=np.array(v); v/=np.linalg.norm(v)
    for j,(dv,s) in enumerate((((0,0,0),1),((.18,-.12,.1),.62),((-.1,.16,-.14),.55))): w=v+np.array(dv)*.7; w/=np.linalg.norm(w); crys('pkl'[(j+int(L*50))%3],g.C+w*1.36,v+np.array(dv)*1.6,L*s*1.15,L*s*.20,j*20)
for k,cols,sd in(('p',g.PU,1),('k',g.PK,2),('l',g.LI,3)): C.part('cr_'+k,mesh=g.crys(),paint=g.p_cr(cols,sd),inst=CRY[k],w=.42,ao=False,sharp=25)
# ---- the lantern: a cluster of gold crystal in the middle of it
C.mat('lamp','#ffb032',1.35)
lamp=[]
for d,L,w in(((0,0,0),1.10,.21),((.42,.10,0),.72,.15),((-.40,.16,0),.68,.15),((.10,-.46,0),.62,.14),((-.12,.50,0),.70,.14)):
    f=np.array(NN)+R[:3,1]*d[0]+R[:3,2]*d[1]; f/=np.linalg.norm(f); o=CEN-NN*.30+(R[:3,1]*d[0]+R[:3,2]*d[1])*.30; lamp.append(mv(frame_z(o,f)@np.diag([w*2,w*2,L,1.]),g.crys()))
C.part('lamp',mesh=join(lamp),inst=[(I4,'lamp')],mat='lamp',ao=False,sharp=25)
C.bone('lamp','shell',tuple(CEN-NN*.30))
C.spr=[('shell',(0,.02,1.9),2.3,.24,9)]
C.sat=1.16
# ================================================================ clips
Z0={f'{k}{s}':((0,0,0),0) for k,s in b.KEYS}
_ax=b._ax; mr=lambda t:(-t[0],t[1],t[2]); mrr=lambda r_:(r_[0],-r_[1],-r_[2])
def finL(op): return mrr(b._fing(op))
def pose(pos,rot_,legs,aR,cR,opR,aL,cL,opL,eye=(0,0,0),jaw=0,shell=(0,0,0),lamp=1.,root=None):
    e=eye; o={'body':dict(t=pos,r=rot_),'foot':{**legs,'AR':(aR,cR),'AL':(mr(aL),mrr(cL))},'fingR':b._fing(opR),'fingL':finL(opL),'eyeL':(e[0],0,e[1]),'eyeR':(e[0]+e[2],0,e[1]),'jawL':(0,jaw,0),'jawR':(0,-jaw,0),'shell':shell,'lamp':dict(s=lamp)}
    if root: o['root']=dict(t=root[0],r=root[1])
    return o
def idle(f,n=78):
    u=f/n;w=w_*u;sn=bump(u,.28,.36)+bump(u,.38,.46);s2=bump(u,.70,.80);lk=ss(.50,.58,u)*(1-ss(.80,.88,u))
    return pose((.02*s_(w),0,-.03+.022*s_(2*w)),(1.4*s_(2*w+.6),1.6*s_(w),0),Z0,(.03*s_(w),0,.03*s_(2*w-.6)),(4*s_(2*w-.8),0,4*s_(w)),8+24*sn,(.02*s_(w+1),0,.03*s_(2*w+.4)),(4*s_(2*w),0,3*s_(w)),8+24*s2,(5*s_(2*w)+6*lk,18*lk-7*s_(w)*(1-lk),0),6*s_(5*w),(2*s_(w),0,0),1+.05*s_(4*w))
def walk(f,n=24):
    u=f/n;w=w_*u;return pose((.05*s_(w),-.02,.0+.04*c_(2*w-1.2)),(2+2*s_(2*w),4*s_(w),4*c_(w)),b.legs(u,.24,.24,.55),(.02*s_(w),.05*s_(w),.05*c_(2*w-2)),(6*s_(2*w-1),0,3*s_(w)),12+8*s_(2*w),(0,-.05*s_(w),.05*c_(2*w-2)),(6*s_(2*w),0,0),12+8*c_(2*w),(6*s_(2*w-.8),5*s_(w),0),6*s_(4*w))
def skitter(f,n=12):   # sideways, low and fast, claws out like a gate
    u=f/n;w=w_*u;return pose((.03*s_(w),0,-.06+.05*c_(2*w-1.2)),(-4+4*s_(2*w),9*s_(w),0),b.legs(u,.34,.30,.45),(-.10,-.10,.10+.05*c_(2*w)),(-16,0,18),34+8*s_(2*w),(-.10,-.10,.10+.05*s_(2*w)),(-16,0,18),34+8*c_(2*w),(-10+10*s_(2*w-.8),0,0),10*s_(4*w),(-6,0,0),1.1)
# one claw comes over and snaps shut: lands at frame 14
_B=pw((0,0,0,-.02,0,0,0),(7,.03,.08,-.10,4,3,-8),(11,.03,.12,.05,-14,-4,-10),(14,-.04,-.26,-.14,13,4,12),(18,-.04,-.24,-.12,11,3,11),(26,0,-.06,.0,0,0,2),(36,0,0,-.02,0,0,0))
_R=pw((0,0,0,0,0,0,0,8),(7,-.04,.14,.24,-46,0,-8,34),(11,.02,.26,.66,-100,0,0,50),(12.6,.16,-.10,.62,-60,0,8,48),(14,.26,-.52,-.16,14,0,18,0),(18,.26,-.50,-.10,12,0,18,3),(26,.10,-.14,.06,0,0,6,20),(36,0,0,0,0,0,0,8))
def snapR(f):
    B_=_B(f);r=_R(f);return pose(tuple(B_[:3]),tuple(B_[3:]),Z0,tuple(r[:3]),tuple(r[3:6]),r[6],(.05,.10*float(bump(f,2,30)),.12*float(bump(f,2,30))),(-10*float(bump(f,2,30)),0,8),16,(20*float(ss(9,14,np.float64(f))-ss(18,30,np.float64(f))),0,0),14*float(bump(f,8,20)))
def snapL(f):
    B_=_B(f);r=_R(f);return pose((-B_[0],B_[1],B_[2]),(B_[3],-B_[4],-B_[5]),Z0,(.05,.10*float(bump(f,2,30)),.12*float(bump(f,2,30))),(-10*float(bump(f,2,30)),0,8),16,tuple(r[:3]),tuple(r[3:6]),r[6],(20*float(ss(9,14,np.float64(f))-ss(18,30,np.float64(f))),0,0),14*float(bump(f,8,20)))
# both claws up high, then down on the floor: frame 30
_SB=pw((0,0,0,-.02,0),(12,0,.10,-.14,6),(22,0,.20,.22,-24),(26,0,.18,.26,-26),(30,0,-.22,-.22,16),(36,0,-.20,-.20,14),(48,0,-.02,-.02,0),(56,0,0,-.02,0))
_SC=pw((0,0,0,0,0,8),(12,-.05,.10,.20,-40,30),(22,-.02,.16,1.05,-112,52),(26,-.02,.14,1.10,-116,54),(30,.20,-.62,-.24,18,0),(36,.20,-.60,-.18,16,2),(48,.04,-.06,.02,0,14),(56,0,0,0,0,8))
def slam(f):
    B_=_SB(f);c_v=_SC(f);a=tuple(c_v[:3]);return pose(tuple(B_[:3]),(B_[3],0,0),Z0,a,(c_v[3],0,6),c_v[4],a,(c_v[3],0,6),c_v[4],(-14*float(bump(f,6,30))+16*float(bump(f,28,46)),0,0),16*float(bump(f,14,34)),(0,0,0),1+.35*float(bump(f,6,32)))
# the lamp: he crouches, the shell tips toward you, the crystals swell (frame 36), then he holds it (to frame 150) and sinks back
def beam(f,n=172):
    t=np.float64(f);go=float(ss(0,26,t));fire=float(ss(33,37,t)*(1-ss(150,160,t)));back=float(ss(152,170,t));k=go*(1-back);sh=.012*s_(f*2.9)*fire
    return pose((sh,.10*k-.06*fire,-.16*k),(17*k-3*fire+.8*s_(f*2.3)*fire,0,0),Z0,(-.16*k,-.10*k,-.18*k),(-8*k,0,26*k),30*k+3*s_(f*1.7)*fire,(-.16*k,-.10*k,-.18*k),(-8*k,0,26*k),30*k+3*s_(f*1.9)*fire,(-22*k,0,0),18*fire*float(s_(f*1.1)),(16*k,0,0),1+.55*float(bump(f,4,40))+.35*fire+.06*fire*s_(f*1.3))
def dazed(f,n=48):   # on his belly, legs out flat, eyes going round, the lamp nearly out
    u=f/n;w=w_*u;lg={f'{k}{s}':(((1 if s=='L' else -1)*.26,(.10 if k==3 else -.10 if k==1 else 0),.02+.05*max(0,s_(w*2+k*2.1+(0 if s=='L' else 1)))),0) for k,s in b.KEYS}
    return pose((.03*s_(w),.02,-.24+.015*s_(2*w)),(5+3*s_(w),6*s_(w+.6),5*c_(w)),lg,(-.10,-.18,-.42),(24+4*s_(2*w),0,18),26+10*s_(2*w),(-.12,-.14,-.42),(24+4*c_(2*w),0,14),20+10*c_(2*w),(16*s_(2*w),24*c_(2*w),0),16*s_(3*w),(8*s_(w),0,0),.62+.05*s_(3*w))
def roar(f,n=84):   # asleep in his shell, a lump. The lamp comes on, he rises, both claws up, snap snap
    t=np.float64(f);up=float(ss(26,42,t));hi=float(ss(40,50,t)*(1-ss(68,82,t)));low=1-up;sn=float(bump(f,50,56)+bump(f,58,64));lg={f'{k}{s}':(((1 if s=='L' else -1)*-.24*low,0,0),0) for k,s in b.KEYS}
    return pose((0,.06*hi,-.26*low+.16*hi),(10*low-16*hi,0,0),lg,(.24*low-.10*hi,.20*low,-.20*low+.86*hi),(10*low-84*hi,0,-30*low),6+44*hi*(1-min(1,sn)),(.24*low-.10*hi,.20*low,-.20*low+.86*hi),(10*low-84*hi,0,-30*low),6+44*hi*(1-min(1,sn)),(30*low-10*hi,14*float(bump(f,28,40)),0),22*hi*float(s_(f*1.2)),(12*low-8*hi,0,0),.35+.65*float(ss(6,30,t))+.5*float(bump(f,20,50))+.2*hi)
def fall(f,n=78):   # hit hard, staggers up, claws reach for the lamp, then he comes down on his face
    t=np.float64(f);hit=float(bump(f,0,10));rise=float(ss(8,24,t)*(1-ss(38,50,t)));dn=float(ss(40,52,t));jol=float(bump(f,50,58));lg={f'{k}{s}':(((1 if s=='L' else -1)*.24*dn,(.12 if k==3 else -.12 if k==1 else 0)*dn,.03*dn*max(0,s_(f*.5+k))*(1-float(ss(60,74,t)))),0) for k,s in b.KEYS}
    return pose((.05*s_(f*.8)*rise,.12*hit+.10*rise-.10*dn,.14*rise-.30*dn+.06*jol),(-12*hit-20*rise+13*dn,7*s_(f*.5)*rise+4*dn,6*dn),lg,(.10*rise-.12*dn,.26*rise-.24*dn,.95*rise-.44*dn),(-120*rise+26*dn,0,-20*rise+20*dn),30*rise+6+12*jol,(.10*rise-.10*dn,.26*rise-.20*dn,.90*rise-.44*dn),(-120*rise+22*dn,0,-20*rise+16*dn),30*rise+6+10*jol,(-20*rise+34*dn,10*s_(f*.6)*rise,0),20*rise*float(s_(f*1.3)),(-10*rise+14*dn,0,8*dn),(1.2+.35*s_(f*2.1))*(1-dn)+.25*dn)
C.clips={'idle':(idle,78,True),'walk':(walk,24,True),'skitter':(skitter,12,True),'snap':(snapR,36,False),'snap2':(snapL,36,False),'slam':(slam,56,False),'beam':(beam,172,False),'dazed':(dazed,48,True),'roar':(roar,84,False),'fall':(fall,78,False)}
