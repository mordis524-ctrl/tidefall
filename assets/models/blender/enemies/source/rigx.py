# bones, hand-made poses, foot planting (two-bone reach) and springs for hanging things
from base import *
FPS=30
def about(pv,R): return tr(*pv)@R@tr(*(-np.asarray(pv,float)))
def raa(ax,ang):
    ax=np.asarray(ax,float);ax=ax/(np.linalg.norm(ax)+1e-12);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);m=np.eye(4);m[:3,:3]=np.eye(3)+np.sin(ang)*K+(1-np.cos(ang))*K@K;return m
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);return I4.copy() if s<1e-8 else raa(c,np.arctan2(s,a@b))
def R3(r): return rot('z',r[2])@rot('y',r[1])@rot('x',r[0])
def pt(M,v): return (M@np.array([*v,1.]))[:3]
def ns(M): m=M.copy();u,_,v=np.linalg.svd(M[:3,:3]);m[:3,:3]=u@v;return m
"""a pose is a dict: bone -> (rx,ry,rz) degrees, or dict(r=,t=,s=); 'aim': {bone:(direction in ref frame, twist)}; 'foot': {leg:(offset xyz, foot rx)}"""
def solve(C,ctrl,nf,loop,sub=4):
    B=C.B;PIV={n:np.array(v,float) for n,v in getattr(C,'tips',{}).items()};PIV.update({n:np.array(v) for n,_,v in B});PAR={n:p for n,p,_ in B};SP={s[0]:s for s in C.spr};leg={}
    for k,(a,b,c,pole) in C.ik.items(): leg[a]=(k,0);leg[b]=(k,1);leg[c]=(k,2)
    kid={};[kid.setdefault(p,n) for n,p,_ in B];st={};prev={};out=[];dt=1/FPS/sub;tip=getattr(C,'tip',{})
    for f in range(-nf*3 if loop else -20,nf+1):
        for su in range(sub):
            if f==nf and su>0: break
            t=f+su/sub;c=ctrl(t%nf if loop else max(t,0));D={};Kn={}
            for n,p,_ in B:
                Dp=D[p] if p else I4;pv=PIV[n]
                if n in SP:
                    _,q0,fr,dm,lim=SP[n];q0=np.array(q0,float);Dq=Dp
                    if n in c: Dq=Dp@about(pv,R3(c[n]))
                    p1=pt(Dp,pv);L=np.linalg.norm(q0-pv);tg=pt(Dq,q0);tg=p1+(tg-p1)/np.linalg.norm(tg-p1)*L
                    if n not in st: st[n]=[tg.copy(),np.zeros(3)]
                    x,v=st[n];w=2*PI*fr;vp=(p1-prev.get(n,p1))/dt;prev[n]=p1;a=w*w*(tg-x)-2*dm*w*(v-vp);v=v+a*dt;x=x+v*dt;d=x-p1;d/=np.linalg.norm(d);bd=(tg-p1)/L;ang=np.degrees(np.arccos(np.clip(d@bd,-1,1)))
                    if ang>lim: d=(raa(np.cross(bd,d),np.radians(lim))@np.array([*bd,0]))[:3];v=v*.6
                    x=p1+d*L;v=v-d*((v-vp)@d);st[n]=[x,v];D[n]=about(p1,between(bd,d))@Dq
                elif n in leg:
                    k,i=leg[n];a,b,e,pole=C.ik[k];o,rx=c.get('foot',{}).get(k,((0,0,0),0));pole=c.get('pole',{}).get(k,pole);HB=C.hold.get(k)
                    if i==0:
                        h=pt(Dp,pv);an=(pt(D[HB],PIV[e]) if HB else PIV[e])+np.array(o);v=an-h;L1=np.linalg.norm(PIV[b]-PIV[a]);L2=np.linalg.norm(PIV[e]-PIV[b]);dd=np.linalg.norm(v)
                        if dd>(L1+L2)*.998: an=h+v/dd*(L1+L2)*.998;v=an-h;dd=np.linalg.norm(v)
                        dd=max(dd,abs(L1-L2)+.01);u=v/np.linalg.norm(v);aa=(L1*L1-L2*L2+dd*dd)/(2*dd);hh=np.sqrt(max(L1*L1-aa*aa,0));q=np.array(pole,float);q=ns(Dp)[:3,:3]@q;q=q-u*(q@u);q/=np.linalg.norm(q);kn=h+u*aa+q*hh;Kn[k]=(h,kn,an)
                        R=ns(Dp);D[n]=tr(*h)@between(R[:3,:3]@(PIV[b]-PIV[a]),kn-h)@np.block([[R[:3,:3],np.zeros((3,1))],[np.zeros((1,3)),np.ones((1,1))]])@tr(*-pv)
                    elif i==1: h,kn,an=Kn[k];R=ns(D[a]);D[n]=tr(*kn)@between(R[:3,:3]@(PIV[e]-PIV[b]),an-kn)@np.block([[R[:3,:3],np.zeros((3,1))],[np.zeros((1,3)),np.ones((1,1))]])@tr(*-pv)
                    else: D[n]=tr(*Kn[k][2])@(ns(D[HB])-tr(*ns(D[HB])[:3,3])+I4 if HB else rot('z',c.get('footyaw',{}).get(k,0))@R3(rx) if np.ndim(rx) else rot('x',rx))@tr(*-pv)
                elif n in c.get('aim',{}):
                    v,tw=c['aim'][n];ref=C.aimref.get(n,p);Rr=ns(D[ref])[:3,:3] if ref else np.eye(3);d0=C.dirs[n] if n in C.dirs else PIV[kid[n]]-pv;v=np.array(v,float);v/=np.linalg.norm(v);h=pt(Dp,pv)
                    R=np.eye(4);R[:3,:3]=Rr@(raa(v,np.radians(tw))@between(np.array(d0,float),v))[:3,:3];D[n]=tr(*h)@R@tr(*-pv)
                else:
                    x=c.get(n);
                    if x is None: D[n]=Dp.copy()
                    elif isinstance(x,dict):
                        S=np.diag([*np.broadcast_to(x.get('s',1.),3),1.]);D[n]=Dp@tr(*x.get('t',(0,0,0)))@about(pv,R3(x.get('r',(0,0,0)))@S)
                    else: D[n]=Dp@about(pv,R3(x))
        if f>=0: out.append({n:D[n].copy() for n in D})
    return out

def reach(S,W,L1,L2,pole):   # elbow or knee for a two-part limb at rest
    S=np.array(S,float);W=np.array(W,float);v=W-S;d=min(np.linalg.norm(v),(L1+L2)*.998);u=v/np.linalg.norm(v);a=(L1*L1-L2*L2+d*d)/(2*d);h=np.sqrt(max(L1*L1-a*a,0));q=np.array(pole,float);q=q-u*(q@u);q/=np.linalg.norm(q);return S+u*a+q*h
def gait(u,st,h,stance=.55,heel=28,toe=22):   # one foot over a cycle: forward-back, lift, tilt
    a=u%1
    if a<stance: k=a/stance;return -st+2*st*k,0.,12*ss(.75,1,k)
    k=(a-stance)/(1-stance);e=k*k*(3-2*k);return st-2*st*e,h*np.sin(PI*k)**.85,heel*np.sin(PI*min(k*1.3,1))-toe*np.sin(PI*max(0,(k-.45)/.55))
bump=lambda t,a,b:np.where((t>a)&(t<b),np.sin(PI*np.clip((t-a)/(b-a),0,1))**2,0.)
s_=np.sin;c_=np.cos;w_=2*PI
