"""ROCKS OF GLIMMERHOLLOW: walls, low rims, spires, the feet of the crystal pillars, pebbles, glow caps. Sculpted and painted with the shared shape kit
(assets/models/blender/enemies/source: base.py, build.py). Authored at a quarter of their size; kit_export.py makes one node per piece.
  python3 build.py hollow_rocks 2048 2048; python3 kit_export.py hollow_rocks 4 out.glb"""
from base import *
from bk import facets
C=Model('hollow_rocks',1.); C.ground=False; C.tone=(1.12,1.2,1.12); C.sat=1.18
ROCK=('#12082e','#2a1660','#4c2f96','#7a56c4','#b48fe8','#e6ccff'); WARM=('#1a0830','#4a1a5e','#8a3a8e','#c86cb4','#f4b4dc'); MOSS=('#062436','#0c5460','#1c9a90','#6fe0bc','#dcfff0')

SLOT={}
def place(name): SLOT[name]=len(SLOT); return tr(SLOT[name]*3.,0,0)
def sym(p): return p
def rock(seed,veins=.8,moss=.55,base=0.,warm=.35):
    def f(q,N,Nw,ao,cv):
        L,rr=light(Nw,np.maximum(ao,.12),cv,q,seed,up=.34,dens=70,var=.085); z=q[:,2]
        L=L+.02+base+(fbm(q,.30,seed)-.5)*.20+.10*ss(.1,1.0,z)-.16*ss(.22,.0,z)
        # layers in the stone: broad bands, each its own shade, with a dark seam under a lit lip
        s=z*5.2+.55*(fbm(q*A(1,1,.4),.5,seed+2)-.5)*4+.25*q[:,0]; k=np.floor(s); u=s-k; r=np.random.default_rng(seed).random(64)[(k.astype(int))%64]
        L=L+(r-.5)*.15-.20*ss(.13,.03,u)+.13*ss(.80,.95,u)*(1-ss(.97,1.,u))
        c=ramp(L,*ROCK); w=ss(.50,.74,fbm(q,.42,seed+9)+.10*Nw[:,0]); c=mix(c,ramp(L,*WARM),w*warm)
        # painted chips: small flat strokes of light on every edge
        ch=noise(q*A(1,1,2.2),.05,seed+4); c=mix(c,ramp(L+.26,*ROCK),ss(.70,.80,ch)*ss(.05,.25,cv+.12)*.8)
        m=ss(.50,.62,fbm(q,.16,seed+5)+.30*Nw[:,2]-.10-.42*ss(.05,.55,z)); c=mix(c,ramp(L+.10+.2*(noise(q,.03,seed)-.5),*MOSS),m*moss)
        v=np.abs(fbm(q*A(1,1,.75),.34,seed+7)-.5); vv=ss(.020,.007,v)*ss(.40,.60,noise(q,.33,seed+1)); c=mix(c,'#ff63d8',vv*veins); c=mix(c,'#ffd8f6',ss(.008,.002,v)*ss(.40,.60,noise(q,.33,seed+1))*veins*.8)
        return c
    return f
def boulders(L):   # [(center, radius, seed, squash, up)]
    def f(p):
        d=None
        for c,R,s,sq,up in L: e=facets(p,c,R,s,10,sq,up); d=e if d is None else smin(d,e,.035)
        return d+.010*(fbm(p,.16,3)-.5)*2+.006*(noise(p,.05,8)-.5)*2
    return f
def add(name,L,tris,h=.022,w=1.,paint=None,m=.10):
    lo=np.min([np.array(c)-R*np.array(sq)*1.18 for c,R,_,sq,_ in L],0)-m; hi=np.max([np.array(c)+R*np.array(sq)*1.18 for c,R,_,sq,_ in L],0)+m; lo[2]=max(lo[2],-.12)
    f0=boulders(L); f=lambda p:np.maximum(f0(p),-p[:,2]-.10)
    C.part(name,f,(tuple(lo),tuple(hi)),h,tris,None,paint or rock(len(SLOT)*7+3),[(place(name),name)],w)
# ---- walls: about 3.8 m wide, 3.6 to 5 m high. Their face looks to -y (toward the room)
add('wallA',[((-.24,.10,.24),.36,11,(1.05,.75,1),.15),((.26,.06,.20),.34,12,(1.1,.72,.95),.15),((.02,.16,.62),.36,13,(1.15,.70,1.05),.2),((-.28,.20,.86),.22,14,(1,.8,1.1),.3),((.24,.20,.92),.20,15,(1,.8,1.2),.3),((.40,-.10,.06),.14,16,(1,.9,.8),.3)],720,w=1.1)
add('wallB',[((-.28,.10,.32),.40,21,(.85,.75,1.05),.15),((.10,.12,.26),.34,22,(1.,.72,1),.15),((.38,.10,.42),.30,23,(.8,.8,1.35),.2),((-.10,.18,.78),.28,24,(1.15,.75,1),.25),((-.38,-.10,.07),.15,25,(1.2,.8,.7),.3),((.12,-.14,.05),.11,26,(1,1,.8),.3)],720,w=1.1)
add('wallC',[((-.02,.10,.30),.42,31,(1.18,.72,.95),.12),((-.34,.14,.62),.26,32,(.85,.8,1.25),.25),((.10,.16,.74),.30,33,(.95,.72,1.15),.25),((.40,.12,.30),.26,34,(.8,.8,1.2),.2),((.20,.18,1.10),.16,35,(1,.9,1.3),.4)],720,w=1.1)
# ---- the near side and the banks: low, round, never above a knee
add('lowA',[((-.30,.0,.02),.17,41,(1.25,.9,.75),.2),((.05,.03,.03),.19,42,(1.3,.85,.72),.2),((.36,-.01,.01),.15,43,(1.1,.95,.75),.2)],240,.018,.8)
add('lowB',[((-.34,.02,.01),.15,51,(1.2,.95,.8),.2),((-.06,-.01,.02),.17,52,(1.2,.9,.7),.2),((.26,.03,.04),.20,53,(1.2,.85,.78),.2)],240,.018,.8)
# ---- spires
add('spireA',[((0,0,.14),.20,61,(1,1,1.1),.1),((.02,.01,.46),.145,62,(1,1,1.7),.25),((.03,.0,.80),.085,63,(1,1,2.2),.35),((.16,-.06,.05),.11,64,(1,1,.8),.3)],360,.018,.8)
add('spireB',[((0,0,.10),.17,71,(1.1,1,.9),.1),((-.02,.0,.30),.105,72,(1,1,1.8),.3),((.15,.04,.09),.10,73,(1,1,1.5),.3),((-.14,-.04,.05),.09,74,(1,1,.8),.3)],260,.016,.7)
# ---- the foot of a crystal pillar: a ring of broken rock
add('foot',[((np.sin(a)*.20,np.cos(a)*.20,.04),.115,80+i,(1,1,1.05+.3*(i%2)),.25) for i,a in enumerate(np.arange(7)/7*2*PI)],420,.016,.9)
# ---- gate jambs: a leaning rock each side of a way
add('jamb',[((0,.0,.22),.22,91,(.9,.95,1.15),.12),((.03,.0,.58),.18,92,(.85,.9,1.35),.2),((.09,.0,.90),.125,93,(1.1,.9,1.0),.3),((-.05,-.12,.05),.11,94,(1,1,.8),.3)],420,.018,.9)
# ---- pebbles
add('pebble',[((-.05,0,.0),.055,95,(1.2,1,.7),.2),((.05,.03,.0),.04,96,(1,1,.7),.2),((.02,-.055,.0),.028,97,(1,1,.7),.2)],70,.008,.5,m=.03)
# ---- glow caps: little mushrooms with a lit hat
def stalk(x,y,h,r,l): return lambda p:horn(p,[(x,y,0),(x+l*.3,y,h*.5),(x+l,y,h)],r*1.25,r*.8,5,.004)
ST=[(0,0,.19,.016,.02,.075),(.075,.03,.12,.012,.03,.052),(-.07,.02,.10,.011,-.025,.046),(.02,-.07,.075,.010,.01,.036)]
def f_st(p):
    d=None
    for x,y,h,r,l,_ in ST: e=stalk(x,y,h,r,l)(p); d=e if d is None else np.minimum(d,e)
    return d
M_=place('caps')
C.part('caps',f_st,((-.14,-.12,-.03),(.15,.09,.23)),.006,110,None,lambda q,N,Nw,ao,cv:ramp(.35+.35*Nw[:,2]+2.2*q[:,2],'#2a1450','#7a4aa8','#e4b8ec','#fff0ff'),[(M_,'caps')],.8,ao=False)
hat=lambda x,y,h,r:mv(tr(x,y,h),lathe([(.001,-.10*r),(.62*r,-.05*r),(1.*r,-.16*r),(1.02*r,.02*r),(.80*r,.36*r),(.42*r,.58*r),(.001,.64*r)],10))
C.part('hats',mesh=join([hat(x+l,y,h,r) for x,y,h,_,l,r in ST]),paint=lambda q,N,Nw,ao,cv:mix(ramp(.30+.55*np.clip(Nw[:,2],0,1)+.12*(noise(q,.012)-.5),'#0a2a5a','#0f7f94','#2fe0c4','#c8fff0'),'#fffbe0',ss(.70,.80,noise(q,.022,5))*(Nw[:,2]>.15)*.9),inst=[(M_,'caps')],w=1.2,ao=False,sharp=60)
C.bone('root',None,(0,0,0))
for n in SLOT: C.bone(n,'root',(SLOT[n]*3.,0,0))
