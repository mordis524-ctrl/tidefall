# THE SHEPHERD OF NO SHEEP. Nine meters of quiet in a felt coat. The lead's Meshy body gave the scarf, the moss cape, the sleeves, the mittens
# and the clogs (shepherd_body.npz); everything else is made here: a wide drooping hat with a piece of moor growing on it, an empty hood with
# a cold light far inside, a coat of six loose tiers that swing one after the other, empty collars with their bells, and the lantern crook.
# 1 unit = 2.5 m. He looks down -Y.
from shepherd_crook import *
from shepherd_crook import _c
from scipy.spatial import cKDTree as KD
g=np.random.default_rng(8);K_=2.0;DZ=-.35   # the ground is this far below 0: he got longer than the body he came from
glow('pale','#62f0da',1.2,1.,.25);glow('soul','#2ad0c4',.75,1.,.1)
COAT=('#140a30','#34205a','#63408a','#9c74b0','#dcb8cc');COAT2=('#0c0f34','#1f2c5c','#3f5a8c','#7b9cb4','#c4dcd4');LILAC2=('#28104a','#5c3686','#9a68b4','#cfa0d2','#f6dcea');WINE2=('#2c0628','#6a1440','#ac2e56','#e26c72','#ffbea4');KNIT=('#4a0a40','#a02a6c','#e0608e','#ff9cae','#ffdcd0');CREAM=('#5c3a68','#a8809c','#e2c0b4','#fbe6cc','#fff8e6');CLOG=('#3a1024','#8a3e2a','#cc7a3a','#f4b462','#ffe6ac');NIGHT=('#080a2a','#13224c','#1f4a70','#4a8894','#a0d4c4')
WR=np.array((-.85,-.42,2.38));B=bone;B('root',None,(0,0,0));B('weapon','root',WR);B('hips','root',(0,.02,2.30));B('chest','hips',(0,.03,2.60));B('head','chest',(0,.08,3.02));B('hat','head',(0,.06,3.32));spring('hat',(0,.06,3.95),2.6,.34,7)
SH=(.40,.04,2.905);EL=(.80,.05,2.82);WR_=(1.27,.045,2.82);bones2('arm','chest',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WR_,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.7,.55,-.75));B('foot'+k,'root',(s*.27,-.02,.24+DZ))
held('weapon',(0,0,1),(0,-1,0));HOLD['handR']=('weapon',tuple(WR),(0,-1,0));WM=tr(*WR);LT=(WM@np.array([*TIP,1]))[:3];B('light','weapon',LT);spring('light',tuple(LT-[0,0,.4]),.75,.08,60,.9)
B('flame','light',LT-[0,0,.33]);crook(WM,'weapon','light','flame')
for n,t,s in(('cb1',.665,1),('cb2',.665,-1),('cb3',.80,1)): p=(WM@np.array([*(_c(t)+np.array([s*.09,-.02,-.02])),1]))[:3];B(n,'weapon',p);spring(n,tuple(p-[0,0,.2]),1.6,.10,55,.8);part('bell_'+n,mesh=join([moved(bellmesh(),tr(0,0,-.16)),tube([(0,0,0),(0,0,-.06)],.012,4)]),paint=p_bell,inst=[(tr(*p),n)],w=.9,ao=False)
# ---- what stays of the Meshy body, painted over
Z=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shepherd_body.npz'));BV=Z['V']*K_;BF=Z['F'].astype(int);BW=Z['W']/255.;BN_=[str(n) for n in Z['names']];PT=Z['pt'].astype(F)*K_;PCOL=Z['pc'].astype(F)/255.;CLOUD=KD(PT)
PAL=dict(teal=(34,52,72),wine=(80,34,56),plum=(52,42,58),lilac=(120,92,135),green=(70,76,34),cream=(200,186,170),pink=(150,82,110),wood=(150,92,60),wood2=(190,140,95));RM=dict(teal=NIGHT,wine=WINE2,plum=WINE2,lilac=LILAC2,green=MOSS,cream=CREAM,pink=KNIT,wood=CLOG,wood2=CLOG);PN=list(PAL);PV=np.array([PAL[n] for n in PN],F)/255.
fe=lambda a:np.c_[a.mean(-1)*1.2,(a-a.mean(-1,keepdims=True))*2.2]
def p_old(moss=False):
    def f(q,N,Nw,ao,cv):
        d,i=CLOUD.query(q,k=6,workers=-1);c0=PCOL[i];a=c0.mean(1);lum=c0[:,0].mean(-1);k=KD(fe(PV)).query(fe(a))[1]
        if not moss: k=np.where(PV[k].tolist()==PV[PN.index('green')].tolist(),k,k)
        z=q[:,2]
        if moss: k[:]=PN.index('green')
        else: k=np.where((z>1)&np.isin(k,[PN.index('wood'),PN.index('wood2')]),PN.index('lilac'),k);k=np.where(z<.42,PN.index('wood'),k);k=np.where((np.abs(q[:,0])<.42)&(z>2.9)&(k!=PN.index('green')),PN.index('lilac'),k)
        nb=CLOUD.query(q,k=60,workers=-1)[1];v=PT[nb]-q[:,None];l=np.sqrt((v*v).sum(-1))+1e-5;oc=np.clip((v*N[:,None]).sum(-1)/l,0,1).mean(1);m=np.array([lum[k==j].mean() if (k==j).any() else 0 for j in range(len(PN))])[k]
        L=.45+(.10 if moss else 0)+.28*Nw[:,2]-.10*Nw[:,1]-.05*Nw[:,0]-1.1*np.clip(oc-.08,0,.5)+(lum-m)*1.7+.16*(noise(q,.08,3)-.5)+(.10*np.sin(z*0+q[:,0]*70)*np.isin(k,[PN.index('pink')]))
        o=np.zeros((len(q),3),F)
        for j,n in enumerate(PN): w=k==j;o[w]=ramp(L[w],*RM[n])
        return o
    return f
MP={'Hips':'hips','Spine':'chest','Spine1':'chest','Spine2':'chest','Neck':'chest','Head':'head','HeadTop_End':'head','headfront':'head','LeftShoulder':'chest','RightShoulder':'chest','LeftArm':'armL','RightArm':'armR','LeftForeArm':'foreL','RightForeArm':'foreR','LeftHand':'handL','RightHand':'handR','LeftHandMiddle4':'handL','RightHandMiddle4':'handR'}
def sk(V):
    d,i=KD(BV).query(np.asarray(V),k=3);w=1/(d+1e-4);w/=w.sum(1)[:,None];o={}
    for j,n in enumerate(BN_):
        b=MP.get(n.split(':')[-1]);
        if b is None: b='footL' if 'Left' in n else 'footR'
        x=(BW[i,j]*w).sum(1);o[b]=o.get(b,0)+x
    lo=np.asarray(V)[:,2]<.6;x=np.asarray(V)[:,0]
    for b in o: o[b]=np.where(lo,0,o[b]) if not b.startswith('foot') else np.where(lo,0.,0.)
    o['footL']=np.where(lo&(x>0),1.,0);o['footR']=np.where(lo&(x<=0),1.,0);s=sum(o.values());return {b:v/np.maximum(s,1e-6) for b,v in o.items()}
def cutdown(V,Fc,n):
    import bpy;me=bpy.data.meshes.new('d');me.from_pydata(V.tolist(),[],Fc.tolist());ob=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(ob);m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(Fc));m.use_collapse_triangulate=True;e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',v);f=np.empty(len(e.polygons)*3,np.int32);e.polygons.foreach_get('vertices',f);bpy.data.objects.remove(ob);return v.reshape(-1,3),f.reshape(-1,3)
_cl=np.array(PN)[KD(fe(PV)).query(fe(PCOL[CLOUD.query(BV[BF].mean(1))[1]]))[1]];_m=(_cl=='green')&(BV[BF].mean(1)[:,2]>2)
part('cape',mesh=cutdown(BV,BF[_m],1250),paint=p_old(True),skin=sk,w=1.1,ao=False);_z=BV[BF].mean(1)[:,2]
part('cloth',mesh=cutdown(BV,BF[~_m&(_z>1)],2700),paint=p_old(),skin=sk,w=1.15,ao=False);part('clogs',mesh=cutdown(BV,BF[~_m&(_z<=1)],760),paint=p_old(),inst=[(tr(0,0,DZ),None)],skin=sk,w=.95,ao=False)
# ---- moor on his shoulders
cp=[]
CK=KD(BV[BF[_m]].mean(1))
_mv=BV[np.unique(BF[_m])];_s=_mv[g.choice(len(_mv),900,replace=False)];_s=_s[(_s[:,2]>2.72)];sel=[]
for p in _s:
    if all(np.linalg.norm(p-q)>.105 for q in sel): sel.append(p)
sel=np.array(sel);n_=len(sel);print('tufts',n_)
part('grass',mesh=blades([p-[0,0,.03] for p in sel],.17,.028,4,7,.8),paint=lambda q,N,Nw,ao,cv:ramp(.46+.30*Nw[:,2]+.9*(noise(q,.07,3)-.5)+.25*(noise(q,.4,8)-.5),*MOSS),skin=sk,w=.6,ao=False)
part('sprigs',mesh=heather(7,3,.17),paint=p_heather,inst=[(onto(p,(p-np.array([0,.05,2.55]))*[1,1,.9]+[0,0,.35],g.uniform(.9,1.3),g.uniform(0,360)),'chest') for p in sel[g.choice(n_,min(10,n_),replace=False)]],w=.9,ao=False)
# ---- the empty hood
def bowl():
    v,f=lathe([(.001,.0),(.10,.012),(.19,.06),(.262,.16),(.285,.27)],14);return v,f
HM=tr(0,.13,3.275)@rot('x',90);part('hollow',mesh=bowl(),paint=lambda q,N,Nw,ao,cv:ramp(1.05-3.3*np.hypot(q[:,0],q[:,1])+.35*(noise(q,.09,4)-.5),'#04061c','#07143a','#0b3a5c','#1c8c94','#7af0dc'),inst=[(HM,'head')],w=1.6,ao=False)
part('soul',mesh=lathe([(.001,-.052),(.034,-.040),(.050,-.004),(.036,.036),(.012,.060),(.001,.085)],8),inst=[(tr(0,.03,3.262),'soul')],mat='soul',ao=False);B('soul','head',(0,.03,3.262))
# ---- vest, cords and the big bells on his chest
def vest():
    v,f=lathe([(.34,2.10),(.375,2.30),(.36,2.55),(.33,2.78),(.22,2.98),(.12,3.05)],18);v[:,1]=v[:,1]*.80+.05;return v,f
part('vest',mesh=vest(),paint=lambda q,N,Nw,ao,cv:mix(ramp(.36+.22*Nw[:,2]-.08*Nw[:,1]+.3*(noise(q*A(1,1,.4),.05,3)-.5)+.2*(fbm(q,.2,4)-.5),*NIGHT),ramp(.45,*RED) if 0 else '#d8495a',ss(.020,.012,np.abs(np.abs(q[:,0])-.05-.03*np.sin(q[:,2]*40)))*(q[:,1]<0)*.8),bone='chest',w=.9,ao=False)
def chestpt(a,z,o=.05): r=np.interp(z,[2.1,2.3,2.55,2.78,2.98],[.34,.375,.36,.33,.22])+o;return np.array([np.sin(a)*r,-np.cos(a)*r*.80+.05,z])
BI=[]
for j,(z0,dp,wd,n) in enumerate(((2.86,.20,.82,4),(2.74,.32,.98,5),(2.62,.44,1.08,6))):
    b='gar'+'abc'[j]+'_';B(b,'chest',(0,-.20,z0+.02));spring(b,(0,-.34,z0-dp-.1),1.5+.2*j,.12,16,.2);cat=lambda t:chestpt((2*t-1)*wd,z0-dp*(1-(2*t-1)**2),.055+.02*j)
    part('cord'+str(j),mesh=tube([cat(t) for t in np.linspace(0,1,15)],.020,5),paint=lambda q,N,Nw,ao,cv:ramp(.45+.3*Nw[:,2]+.22*np.sin(q[:,0]*110+q[:,2]*60),*RED),bone=b,w=.7,ao=False)
    for i in range(n): p=cat((i+.5)/n);BI.append((tr(*(p+np.array([0,-.035,-.115])))@rot('z',g.uniform(-30,30))@sc(1.0+.10*(j==1)),b))
part('chestbells',mesh=bellmesh(),paint=p_bell,inst=BI,w=1.2,ao=False)
# ---- the coat: six loose tiers, each hung from the one above
NT=7;TZ=[2.44-.345*i for i in range(NT)];TR=[.345+.088*i for i in range(NT)];TL=.475;SQ=.84;SG=30
def tsurf(i,a,v):   # v 0 top .. 1 hem
    f=.165*v**1.35+.018*np.sin(a*5+i*1.7)*v+.012*np.sin(a*9-i)*v;r=TR[i]+f;z=TZ[i]-TL*v;return np.array([np.sin(a)*r,-np.cos(a)*r*SQ+.03,z])
def tier(i):
    V=[];Fc=[];nv=4;sc_=11+i
    for lay in(0,1):
        for j in range(nv+1):
            v=j/nv
            for k in range(SG): a=k/SG*2*PI;h=0 if j<nv else .034*abs(np.sin(a*sc_/2+i));p=tsurf(i,a,v);p=p-(np.array([np.sin(a),-np.cos(a),0])*.030 if lay else 0);p[2]+=-h+.017;V.append(p)
    n1=(nv+1)*SG
    for j in range(nv):
        for k in range(SG): a=j*SG+k;b=j*SG+(k+1)%SG;Fc+=[(a,b+SG,b),(a,a+SG,b+SG)]
    for j in range(nv-2,nv):
        for k in range(SG): a=n1+j*SG+k;b=n1+j*SG+(k+1)%SG;Fc+=[(a,b,b+SG),(a,b+SG,a+SG)]
    for k in range(SG): a=nv*SG+k;b=nv*SG+(k+1)%SG;Fc+=[(a,n1+a,n1+b),(a,n1+b,b)]
    return np.array(V),np.array(Fc)
def sheep(u,v):   # one small embroidered sheep in a cell -1..1
    bd=np.hypot(u/.62,(v-.05)/.44)-1-.10*np.sin(np.arctan2(v,u)*9);hd=np.hypot((u-.62)/.22,(v-.18)/.25)-1;lg=np.where(v<-.3,np.minimum(np.abs(u+.26),np.abs(u-.26))/.07-1,9);lg=np.where(v<-.85,9,lg);return bd,hd,lg
def p_tier(i):
    cols=COAT if i%2==0 else COAT2;sc_=11+i
    def f(q,N,Nw,ao,cv):
        a=np.arctan2(q[:,0],-(q[:,1]-.03)/SQ);v=(TZ[i]-q[:,2])/TL;L=.30+.20*Nw[:,2]-.07*Nw[:,1]+.36*np.clip(v,0,1)+.26*(noise(q*A(1,1,.30),.045,3+i)-.5)+.20*(fbm(q,.24,5+i)-.5)-.30*ss(.34,.0,v)+.07*np.sin(a*5+i*1.7);r=np.hypot(q[:,0],(q[:,1]-.03)/SQ);inn=r<TR[i]+.165*np.clip(v,0,1)**1.35-.017
        c=ramp(L,*cols);c=np.where(inn[:,None],ramp(L-.30,*cols),c);hem=v-1-.034/TL*np.abs(np.sin(a*sc_/2+i))+.017/TL
        c=mix(c,ramp(L+.18,'#063048','#0f7078','#36c0ae','#a8f4dc'),ss(-.115,-.095,hem)*(1-inn));c=mix(c,'#fff0cc',ss(.022,.012,np.abs(hem+.135))*(np.abs(((a*sc_*2.2)%1)-.5)<.30)*(1-inn)*.85)
        if i in(1,3,5):
            n=(10,14,18)[(i-1)//2];x=(a/(2*PI)*n);cx=np.floor(x);bd,hd,lg=sheep((x-cx-.5)*2*1.15,-(v-.60)/.17);gone=hsh(cx+20,i+3)<(.25,.5,.72)[(i-1)//2];w=(1-inn);body=np.minimum(bd,hd)
            c=mix(c,ramp(L+.25,*CREAM),ss(.03,-.03,bd)*w*(~gone));c=mix(c,'#2a1440',ss(.05,-.05,np.minimum(hd,lg))*w*(~gone));c=mix(c,ramp(L+.1,*CREAM),ss(.10,.05,np.abs(body))*(((np.arctan2(v-.6,x-cx-.5)*5)%1)<.55)*w*gone*.75)     # the ones he lost are only an outline
        pt=spots(q,.8,.05,.09,11+i,.35)*(1-inn)*(v<.5);c=mix(c,ramp(L+.12,*(WINE2 if i%2 else LILAC2)),pt*.8);return mossy(c,q,N,L,-.20+.05*(i==6),i,.3)
    return f
pr='hips'
for i in range(NT):
    b=f'tier{i+1}';B(b,pr,(0,.03,TZ[i]-.02));spring(b,(0,.03,TZ[i]-.62),1.25-.05*i,.16,(6,7,7,8,8,9,9)[i],.12);part(b,mesh=tier(i),paint=p_tier(i),bone=b,w=.95,ao=False);pr=b
# ---- empty collars, each with its bell, hung all over the coat
def collar():
    v,f=lathe([(.098,-.020),(.112,-.020),(.112,.020),(.098,.020)],8);return moved((v,f),rot('x',78))
def p_collar(q,N,Nw,ao,cv): a=np.arctan2(q[:,0],q[:,2]);L=.42+.26*Nw[:,2]-.12*Nw[:,1]+.2*(noise(q,.04)-.5);return mix(ramp(L,'#3a0c24','#86302a','#cc6a36','#f2ae66'),ramp(L+.2,*GOLD),ss(.32,.24,np.abs(a-.9)))
CI=[]
for i,n in((0,4),(1,5),(2,6),(3,7),(4,7),(5,8),(6,8)):
    for k in range(n):
        a=(k+.5)/n*2*PI+g.uniform(-.2,.2)+i*.7;v=g.uniform(.26,.40);p=tsurf(i,a,v);n_v=np.array([np.sin(a),-np.cos(a)/SQ,.25]);n_v/=np.linalg.norm(n_v);CI.append((tr(*(p+n_v*.045))@rot('z',np.degrees(a))@rot('y',g.uniform(-16,16))@sc(g.uniform(.92,1.2)),f'tier{i+1}'))
part('collars',mesh=collar(),paint=p_collar,inst=CI,w=1.3,ao=False);part('bells',mesh=moved(bellmesh(6),tr(0,-.035,-.185)@sc(.88)),paint=lambda q,N,Nw,ao,cv:p_bell((q-A(0,-.035,-.185))/.88,N,Nw,ao,cv),inst=CI,w=1.2,ao=False)
# ---- the hat: wide, flat, tired
HR=.90;HC=np.array([0,.09,3.40])
def hz(r,a):   # height of the felt over the hat's middle
    cr=.235*ss(.47,.27,r)-.085*np.exp(-((r*np.sin(a)+.02)/.10)**2)*ss(.36,.10,r)*1.+.03*np.sin(a*2+.6)*ss(.45,.2,r)
    return cr-.055*r-.20*np.maximum(r-.30,0)**1.5*(1+.55*np.sin(a*2+2.2)+.28*np.sin(a*3+.4))+.022*np.sin(a*7+1)*ss(.5,.9,r)
def hrad(a): return HR*(1+.045*np.sin(a*3+1)+.03*np.sin(a*5))
def hatmesh():
    RS_=[0,.10,.20,.28,.35,.42,.50,.62,.75,.88,.96,1.];S_=30;V=[];Fc=[]
    for lay in(0,1):
        for r in RS_:
            for k in range(S_): a=k/S_*2*PI;rr=max(r,.004)*hrad(a);V.append((np.sin(a)*rr,-np.cos(a)*rr,hz(rr,a)-(.045*(1-.6*(r>.95)) if lay else 0)-(.0)))
    n=len(RS_)*S_
    for lay in(0,1):
        for j in range(len(RS_)-1):
            for k in range(S_): a=lay*n+j*S_+k;b=lay*n+j*S_+(k+1)%S_;q=[(a,b+S_,b),(a,a+S_,b+S_)];Fc+=[t[::-1] for t in q] if lay==0 else q
    e=(len(RS_)-1)*S_
    for k in range(S_): a=e+k;b=e+(k+1)%S_;Fc+=[(a,n+a,n+b),(a,n+b,b)]
    return np.array(V,float),np.array(Fc)
def p_hat(q,N,Nw,ao,cv):
    r=np.hypot(q[:,0],q[:,1]);a=np.arctan2(q[:,0],-q[:,1]);R=hrad(a);u=r/R;un=q[:,2]<hz(r,a)-.02;L=.52+.22*Nw[:,2]-.09*Nw[:,1]+.30*(noise(np.stack([np.sin(a)*2,np.cos(a)*2,r*.7],1).astype(F),.10,3)-.5)+.24*(fbm(q,.22,6)-.5)+.12*ss(.5,1,u)-.24*np.exp(-((r-.44)/.05)**2)
    c=ramp(L,*FELT);c=np.where(un[:,None],ramp(L-.22,*WINE2),c);bd=ss(.455,.445,r)*ss(.325,.335,r)*(q[:,2]>-.02)*(1-un);c=mix(c,ramp(L+.12+.2*np.sin(a*46),*RED),bd);c=mix(c,ramp(L+.20,*WINE2),ss(.955,.970,u));st=np.abs(((a*21/PI)%1)-.5)<.28;c=mix(c,'#ffe9c0',ss(.012,.006,np.abs(u-.925))*st*(1-un)*.9)
    for a0,r0,s,cc in((.95,.66,.13,LILAC2),(-2.2,.70,.15,NIGHT),(2.7,.60,.11,WINE2)):   # patches, with big stitches
        x=((a-a0+PI)%(2*PI)-PI)*r0;y=r-r0;d=np.maximum(np.abs(x+.2*y),np.abs(y-.15*x))-s;c=mix(c,ramp(L+.12,*cc),ss(.004,-.004,d)*(1-un));c=mix(c,'#ffe9c0',ss(.010,.004,np.abs(d+.012))*((((x+y)*17)%1)<.5)*(1-un)*.9)
    return mossy(c,q,N,L,-.06-.5*un,4,.26)
HMt=tr(*HC)@rot('x',-5)@rot('y',-5);part('hat',mesh=hatmesh(),paint=p_hat,inst=[(HMt,'hat')],w=1.25,ao=False)
hp=lambda a,r,o=0:(HMt@np.array([np.sin(a)*r,-np.cos(a)*r,hz(r,a)+o,1]))[:3]
ht=[(a,r) for a,r in zip(g.uniform(1.1,4.0,13),g.uniform(.46,.74,13))];part('hatgrass',mesh=blades([hp(a,r,-.01) for a,r in ht],.19,.030,4,9,.55),paint=lambda q,N,Nw,ao,cv:ramp(.34+.3*Nw[:,2]+.9*(noise(q,.06,3)-.5)+.8*(q[:,2]-3.32),*MOSS),bone='hat',w=.6,ao=False)
part('hatheather',mesh=heather(9,7,.21),paint=p_heather,inst=[(tr(*hp(a,r,-.01))@rot('z',g.uniform(0,360))@rot('y',g.uniform(-14,14))@sc(s),'hat') for a,r,s in((1.6,.50,1.3),(2.0,.62,1.05),(2.5,.52,1.35),(3.1,.60,1.1),(3.5,.50,1.2),(1.2,.60,.95))],w=.9,ao=False)
for j in range(6):   # bells under the brim
    a=.55+j*1.05;p=hp(a,HR*.955,-.03);b=f'hb{j}';B(b,'hat',p);spring(b,tuple(p-[0,0,.2]),1.5,.09,55,.8)
part('hatbells',mesh=join([moved(bellmesh(),tr(0,0,-.20)),tube([(0,0,.01),(0,0,-.10)],.011,4)]),paint=lambda q,N,Nw,ao,cv:p_bell(q-A(0,0,-.20),N,Nw,ao,cv),inst=[(tr(*hp(.55+j*1.05,HR*.955,-.03)),f'hb{j}') for j in range(6)],w=1.1,ao=False)
for n,b,v in(('sock_light','light',LT-[0,0,.33]),('sock_hook','weapon',(WM@np.array([0,-.80,1.20,1]))[:3]),('sock_foot','weapon',(WM@np.array([0,0,-2.65,1]))[:3]),('sock_face','head',(0,-.15,3.18))): B(n,b,v)
CFG['ground']=False;CFG['tone']=(1.04,1.12,1.12);CFG['face']=.86
try: from shepherd_clips import *
except ImportError as e: print('no clips yet',e)
