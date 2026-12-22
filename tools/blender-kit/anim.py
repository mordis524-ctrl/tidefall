from parts import *
from scipy.interpolate import PchipInterpolator
FPS=30;I=np.eye(4)
def about(pv,R): return tr(*pv)@R@tr(*(-np.asarray(pv,float)))
def raa(ax,ang):
    ax=np.asarray(ax,float);ax=ax/(np.linalg.norm(ax)+1e-12);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);m=np.eye(4);m[:3,:3]=np.eye(3)+np.sin(ang)*K+(1-np.cos(ang))*K@K;return m
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);return I.copy() if s<1e-8 else raa(c,np.arctan2(s,a@b))
def noscale(M): m=M.copy();m[:3,:3]/=scl(M);return m
def scl(M): return abs(np.linalg.det(M[:3,:3]))**(1/3)
BONES=[]  # name,parent,pivot
def bone(n,p,v): BONES.append((n,p,tuple(float(x) for x in np.asarray(v)[:3])))
org=lambda M:M[:3,3]
bone('root',None,(0,0,0));bone('body','root',(0,-.25,.60))
for s,k in((1,'L'),(-1,'R')):
    bone('jaw'+k,'body',(s*.10,-1.02,.80));bone('eye'+k,'body',(s*.20,-.95,1.0));bone('lid'+k,'eye'+k,(s*EY[0],EY[1],EY[2]))
A0={'R':armpose(BIG),'L':armpose(SML)};SP={'R':(BIG,PB),'L':(SML,PS)}
for k in 'RL':
    f=A0[k];M=SP[k][1]@(I if k=='R' else np.diag([1.,-1,1,1]))
    bone('arm1'+k,'body',org(f[0]));bone('arm2'+k,'arm1'+k,org(f[1]));bone('claw'+k,'arm2'+k,org(f[2]));bone('fing'+k,'claw'+k,org(M@tr(*FING)))
LG0={k:legpose(HIPS[k],FEET[k]) for k in HIPS}
for k in LG0:
    for i,c in enumerate('ABC'): bone('leg'+c+k,'body' if i==0 else 'leg'+'ABC'[i-1]+k,org(LG0[k][i]))
bone('shell','body',org(TW));bone('top','shell',org(TOP));bone('lamp','top',org(LAMP));bone('float','shell',(TW@np.array([*rp[0],1]))[:3])
SPR=[]   # dangling chains: name,parent,pivot,tip,freq,damp,limit deg
for n,M,pa,w,b in WEEDS:
    c=bez(pa,33);c=c@M[:3,:3].T+M[:3,3];bone('weed_'+n+'_1',b,c[5]);bone('weed_'+n+'_2','weed_'+n+'_1',c[17])
    SPR+=[('weed_'+n+'_1',b,c[5],c[17],1.7,.16,32),('weed_'+n+'_2','weed_'+n+'_1',c[17],c[32],2.1,.16,38)]
for s,k in((1,'L'),(-1,'R')):
    c=bez(ANTP,33)*np.array([s,1,1]);bone('ant_'+k+'_1','body',c[0]);bone('ant_'+k+'_2','ant_'+k+'_1',c[15])
    SPR+=[('ant_'+k+'_1','body',c[0],c[15],3.0,.22,22),('ant_'+k+'_2','ant_'+k+'_1',c[15],c[32],2.4,.18,30)]
PIV={n:np.array(v) for n,_,v in BONES};PAR={n:p for n,p,_ in BONES}
sh0=org(TW);SPR=[('shell','body',sh0,sh0+TW[:3,2]*1.6,3.7,.30,9),('top','shell',org(TOP),org(TOP)+TOP[:3,2]*1.0,3.3,.16,15),
     ('lamp','top',org(LAMP),org(LAMP)-TOP[:3,2]*.56,1.25,.055,40),('float','shell',PIV['float'],(TW@np.array([*FL,1]))[:3],1.3,.10,30)]+SPR
ORDER=[n for n,_,_ in BONES]
def solve(ctrl,nf,loop):
    """ctrl(t in frames)-> dict of hand-made controls; springs are simulated on top. returns list of D dicts"""
    sub=8;dt=1/FPS/sub;st={};out=[];warm=nf*4 if loop else 20;prev={}
    for f in range(-warm if loop else -20,nf+1):
        for su in range(sub):
            if f==nf and su>0: break
            t=f+su/sub;c=ctrl(t%nf if loop else max(t,0));D={'root':I}
            pv=PIV['body'];D['body']=tr(*c['pos'])@about(pv,rot('z',c['yaw'])@rot('y',c['roll'])@rot('x',c['pitch']));B=D['body']
            def spring(n):
                for (nm,par,p0,q0,fr,dm,lim) in SPR:
                    if nm!=n: continue
                    Dp=D[par];h=lambda v:(Dp@np.array([*v,1.]))[:3];p=h(p0);L=np.linalg.norm(q0-p0);tg=h(q0)
                    if n=='lamp': tg=p+np.array([0,0,-L])*.4+(tg-p)*.6;tg=p+(tg-p)/np.linalg.norm(tg-p)*L
                    if n in('shell','top') and n in c: tg=p+(about((0,0,0),c[n])@np.array([*(tg-p),0]))[:3]
                    if n not in st: st[n]=[tg.copy(),np.zeros(3)]
                    x,v=st[n];w=2*PI*fr;pp=prev.get(n,p);pv_=(p-pp)/dt;prev[n]=p
                    a=w*w*(tg-x)-2*dm*w*(v-(pv_ if n!='lamp' else pv_*.3));a+=c.get('gust',0)*np.array([1,.3,0])*(1.2 if n.startswith(('weed','ant')) else 0)
                    v=v+a*dt;x=x+v*dt;d=x-p;d/=np.linalg.norm(d);bd=(h(q0)-p)/L;ang=np.degrees(np.arccos(np.clip(d@bd,-1,1)));lm=lim
                    if n=='lamp':   # it may swing out through the missing front posts, the brass posts stop it elsewhere
                        l=np.linalg.inv((Dp@TOP)[:3,:3])@d;az=np.degrees(np.arctan2(l[0],-l[1]));lm=15+25*np.clip(1-(abs(az)-8)/16,0,1)
                    if ang>lm: d=(between(bd,d if ang>0 else bd)@np.array([*bd,0]))[:3];ax=np.cross(bd,d);d=(raa(ax,np.radians(lm))@np.array([*bd,0]))[:3];nx=p+d*L;v=v*.0+(v-2*0*v)*.55 if n!='lamp' else v-1.35*((v-pv_)@((x-nx)/(np.linalg.norm(x-nx)+1e-9)))*((x-nx)/(np.linalg.norm(x-nx)+1e-9));x=nx
                    else: x=p+d*L
                    v=v-d*((v-pv_)@d);st[n]=[x,v];return about(p,between(bd,d))@Dp
            for n in('shell','top','lamp','float'): D[n]=spring(n)
            # arms before anything that hangs from them
            for k in 'RL':
                A,Ms=SP[k];a=c['arm'+k];fr=armpose(A,a['wr'],a['dir'],a['roll'],B);f0=A0[k]
                D['arm1'+k]=fr[0]@np.linalg.inv(f0[0]);D['arm2'+k]=fr[1]@np.linalg.inv(f0[1]);D['claw'+k]=fr[2]@np.linalg.inv(f0[2])
                Mm=noscale(Ms)if k=='R' else noscale(Ms);ax=Mm[:3,1];pf=PIV['fing'+k];D['fing'+k]=D['claw'+k]@about(pf,raa(ax,-np.radians(a['open'])))
            for n,*_ in SPR:
                if n.startswith(('weed','ant')): D[n]=spring(n)
        for s,k in((1,'L'),(-1,'R')):
            e=c['eye'+k];D['eye'+k]=B@about(PIV['eye'+k],rot('x',e[0])@rot('y',e[1])@rot('z',e[2]));D['lid'+k]=D['eye'+k]@about(PIV['lid'+k],rot('x',c['lid']))
            D['jaw'+k]=B@about(PIV['jaw'+k],rot('y',s*c['jaw']))
        for k in LG0:
            hip=(B@np.array([*HIPS[k],1]))[:3];ft=np.array(FEET[k])+c['feet'].get(k,0);fr=legpose(hip,ft)
            for i,ch in enumerate('ABC'): D['leg'+ch+k]=fr[i]@np.linalg.inv(LG0[k][i])
        if f>=0: out.append({n:D[n].copy() for n in ORDER})
    return out
def keyed(rows):
    t=[r[0] for r in rows];v=np.array([np.hstack(r[1:]) for r in rows],float);p=PchipInterpolator(t,v);return lambda x:p(np.clip(x,t[0],t[-1]))
def arm(A,dw=(0,0,0),dd=(0,0,0),dr=0,op=0): return dict(wr=np.array(A['wr'])+dw,dir=np.array(A['dir'],float)+dd,roll=A['roll']+dr,open=op)
bump=lambda t,a,b:np.where((t>a)&(t<b),np.sin(PI*np.clip((t-a)/(b-a),0,1))**2,0.)
def c_idle(f,n=90):
    w=2*PI*f/n;s=np.sin;b=s(2*w);look=keyed([(0,0,0),(12,0,0),(20,14,4),(38,14,4),(46,-13,2),(62,-13,2),(72,0,0),(90,0,0)])(f)
    bl=bump(f,40,48)+bump(f,76,83);sn=bump(f,24,30)+bump(f,31,37);bs=bump(f,52,66)
    return dict(pos=(.02*s(w),0,.028*b-.01),yaw=1.2*s(w),roll=1.0*s(w+.6),pitch=1.1*s(2*w+.8),eyeL=(3*s(2*w),2*s(w),look[0]),eyeR=(3*s(2*w+.7),2*s(w+1),look[0]),lid=-10+4*s(w)+78*bl-look[1],jaw=6*s(6*w)+4*s(4*w),
      armR=arm(BIG,(.02*s(w),.02*b,.045*s(2*w-.6)),(0,0,.07*s(2*w-.9)),2*s(w),6+3*s(2*w)+20*bs),armL=arm(SML,(0,.02*b,.05*s(2*w+.5)+.06*(sn)),(0,0,.12*sn),0,10+22*(sn)),feet={},gust=1.6*s(w)+1.0*s(3*w))
def c_walk(f,n=26):
    u=f/n;w=2*PI*u;s=np.sin;ft={}
    for k in LG0:
        a=(u+(0 if k in('R1','L2','R3') else .5))%1;st=.56
        if a<st: y=-.27+.54*a/st;z=0
        else: q=(a-st)/(1-st);e=q*q*(3-2*q);y=.27-.54*e;z=.30*np.sin(PI*q)**.9
        ft[k]=np.array([0,y,z])
    b=np.cos(2*w-1.4)
    return dict(pos=(.05*s(w),-.03,.05*b-.02),yaw=3.5*np.cos(w),roll=4.0*s(w),pitch=3+2.2*s(2*w),eyeL=(5*s(2*w-.8),4*s(w-.7),0),eyeR=(5*s(2*w-.8),4*s(w-.7),0),lid=-10+4*s(2*w),jaw=8*s(2*w),
      armR=arm(BIG,(.03*s(w),.07*s(w+.4),.05*np.cos(2*w-2.0)),(0,0,.10*s(2*w-1)),3*s(w),8+6*s(2*w-.6)),armL=arm(SML,(0,-.07*s(w+.4),.05*np.cos(2*w-2.0)),(0,0,.12*s(2*w-1)),0,12+10*s(2*w)),feet=ft,gust=0)
SLN=60;HIT=22
_B=keyed([ # frame, x y z  yaw roll pitch
 (0,0,0,0,0,0,0),(5,0,-.05,-.09,2,2,4),(12,.06,.13,.02,-9,-5,-13),(17,.07,.17,.06,-12,-6,-17),(19,.03,.05,.05,-5,-2,-8),(HIT,-.08,-.32,-.17,9,5,15),(25,-.07,-.30,-.12,8,4,12),(31,-.07,-.28,-.14,8,4,12),(44,0,-.06,.03,1,0,-2),(52,0,0,0,0,0,0),(SLN,0,0,0,0,0,0)])
_A=keyed([ # wrist xyz, dir xyz, roll, open
 (0,*BIG['wr'],*BIG['dir'],BIG['roll'],6),(5,-1.18,-1.12,.80,.26,-1,-.10,-42,2),(12,-1.12,-.72,1.52,.16,-.42,1,-30,30),(17,-1.02,-.52,1.66,.20,.10,1,-22,38),(19.3,-.98,-.98,1.72,.20,-.75,.95,-22,24),(HIT,-.78,-1.52,.67,.24,-1,-.10,-20,0),(25,-.78,-1.50,.73,.24,-1,-.03,-20,3),(31,-.80,-1.48,.69,.24,-1,-.10,-20,2),(41,-1.05,-1.25,.95,.24,-1,.14,-36,12),(50,*BIG['wr'],*BIG['dir'],BIG['roll'],6),(SLN,*BIG['wr'],*BIG['dir'],BIG['roll'],6)])
_S=keyed([(0,0,0,0,0,10),(12,.10,-.10,.22,.5,34),(17,.12,-.08,.30,.6,38),(HIT,.18,.22,.10,.1,2),(31,.12,.16,.06,.1,6),(46,0,0,0,0,10),(SLN,0,0,0,0,10)])
_E=keyed([(0,0,-10,0),(10,-10,-28,8),(17,-14,-34,14),(HIT-1,6,-10,0),(HIT+1,24,66,-6),(28,14,54,-4),(34,-4,-16,6),(46,2,-10,0),(SLN,0,-10,0)])
_F=keyed([(0,0),(HIT-1,0),(HIT+2,.20),(HIT+6,0),(SLN,0)]);_F1=keyed([(0,0),(9,0),(13,.22),(18,.24),(HIT,0),(SLN,0)])
def c_slam(f):
    b=_B(f);a=_A(f);s=_S(f);e=_E(f);z=float(_F(f)[0]);z1=float(_F1(f)[0])
    ft={'R3':np.array([0,0,z]),'L3':np.array([0,0,z*.8]),'R1':np.array([0,-.25*z1-0,z1]),'R2':np.array([0,0,z*.4])}
    return dict(pos=b[:3],yaw=b[3],roll=b[4],pitch=b[5],eyeL=(e[0],0,0),eyeR=(e[0],0,0),lid=e[1],jaw=e[2]*1.5+3,armR=dict(wr=a[:3],dir=a[3:6],roll=a[6],open=a[7]),
      armL=arm(SML,s[:3],(0,0,s[3]),0,s[4]),feet=ft,gust=0)
def make():
    R=dict(idle=solve(c_idle,90,True),walk=solve(c_walk,26,True),slam=solve(c_slam,SLN,False))
    r0=solve(c_idle,90,True)[0] if 0 else R['idle'][0]
    return R
if __name__=='__main__':
    import time,pickle;t=time.time();R=make();pickle.dump(R,open('anim.pkl','wb'))
    ob=pickle.load(open('crab.pkl','rb'));
    for a in R:
        for part_,bn in(('palm','clawR'),('dac','legCR1')):
            i=[i for i in ob[part_]['inst'] if i['bone']==bn][0]['V'];z=[(i@D[bn][:3,:3].T+D[bn][:3,3])[:,2].min() for D in R[a]];print(a,part_,'lowest',round(min(z),3),'at',int(np.argmin(z)))
        l=[np.degrees(np.arccos(np.clip(((D['lamp'][:3,:3]@TOP[:3,2])@(D['top'][:3,:3]@TOP[:3,2])),-1,1))) for D in R[a]];print(a,len(R[a]),'lamp swing deg',np.round(l[::6],0))
        tp=[np.degrees(np.arccos(np.clip((D['top'][:3,2]@D['shell'][:3,2]),-1,1))) for D in R[a]];print('   top wobble',np.round(tp[::6],1))
    print(time.time()-t)
