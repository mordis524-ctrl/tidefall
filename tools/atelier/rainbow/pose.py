"""A pose is a handful of numbers (degrees, metres). solve() turns it into the turn and place of every joint; legs reach for their skates; hair, tail, ears and wing tips swing by themselves."""
import numpy as np
FPS=30
def Rx(a):a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a):a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def tilt(p=0,y=0,l=0): return Ry(y)@Rx(p)@Rz(-l)      # p: nose down, y: to his left, l: leans to his left (x+)
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b
    if c<-.9999: return np.eye(3)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
LEGS=('FL','FR','HL','HR')
class Pose(dict):
    def __missing__(s,k): return 1. if k=='bubble_' else 0.
class Rig:
    def __init__(s,n):
        d=np.load(f'{n}_rig.npz');s.n=n;s.names=[str(k) for k in d['names']];s.ix={k:i for i,k in enumerate(s.names)};s.pos=d['pos'];s.par=d['parent'];s.F=np.load(f'{n}_rigfeet.npy',allow_pickle=True).item();s.d=d
        J=lambda k:s.pos[s.ix[k]];s.J=J;s.foot={}
        for k in LEGS:
            f=s.F[k];ph=np.degrees(np.arctan2(f['dr'][0],f['dr'][2]));o=np.mean([J(f'wheel{k}{i}') for i in(1,2,3,4)],0)*[1,0,1];s.foot[k]=dict(ph=ph,o=o,ank=J('skate'+k)-o,la=f['la'],home=np.array([.150*np.sign(o[0]),0,.40 if k[0]=='F' else -.405]))
        # straight wings, tail and head: what the sculpt has turned to one side
        s.base={}
        for S,g in(('L',1),('R',-1)):
            v=d['v'][:int(d['nb'])];k=(v[:,0]*g>.3)&(v[:,2]<.42)&(v[:,2]>-.2);tip=v[k][np.argmax(v[k][:,1])];r=J(f'wing{S}1');q=tip-r;s.base['wing'+S]=(np.degrees(np.arctan2(q[2],q[0]*g)),np.degrees(np.arctan2(q[1],np.hypot(q[0],q[2]))))
        t=J('tail4')-J('tail1');s.base['tail']=np.degrees(np.arctan2(t[0],-t[2]))
        s.stretch=0
        # who swings: bone, end point, stiffness, drag, weight
        s.sw=[]
        for i in range(1,5):
            a,b=J(f'mane{i}a'),J(f'mane{i}b');s.sw+=[(f'mane{i}a',b,150 if i<4 else 420,13 if i<4 else 24,.9),(f'mane{i}b',b+(b-a)*.9,90 if i<4 else 260,9 if i<4 else 18,.9)]
        for i in range(1,6): s.sw.append((f'tail{i}',J(f'tail{i+1}') if i<5 else J('tail5')+(J('tail5')-J('tail4'))*1.1,[190,130,95,75,60][i-1],[13,10,8.5,7.5,6.5][i-1],1.1))
        for S in 'LR':
            s.sw+=[('ear'+S,J('ear'+S)+[0,.12,0],420,22,.3),(f'ant{S}1',J(f'ant{S}2'),300 if S=='R' else 900,12 if S=='R' else 30,.3),(f'ant{S}2',J(f'ant{S}2')+(J(f'ant{S}2')-J(f'ant{S}1')),160 if S=='R' else 500,7 if S=='R' else 20,.3)]
            a,b,c=(J(f'wing{S}{i}') for i in(1,2,3));s.sw+=[(f'wing{S}2',c,520,28,.16),(f'wing{S}3',c+(c-b),560,26,.12)]
            a,b=J(f'low{S}1'),J(f'low{S}2');s.sw.append((f'low{S}2',b+(b-a),300,18,.25))
        s.swk={k[0]:k for k in s.sw}
    def solve(s,p,sim=None,wind=(0,0,0),dt=1/FPS,sub=4):
        J,ix=s.J,s.ix;G=[None]*len(s.names);loc={}
        def put(k,R,T=None):
            i=ix[k];pr=s.par[i]
            if pr<0: G[i]=(R,np.asarray(T if T is not None else s.pos[i]*0,float));return
            Rp,Tp=G[pr];at=Rp@(s.pos[i]-s.pos[pr])+Tp if T is None else T;G[i]=(Rp@R,at)
        def putW(k,R,T): G[ix[k]]=(R,T)
        r=s.n=='r'
        put('root',Ry(p['rootYaw']),np.array([p['rx'],p['ry'],p['rz']]))
        R0,T0=G[0];b=J('body')+[p['px'],p['py'],p['pz']];put('body',tilt(p['pitch'],p['yaw'],p['lean']),R0@b+T0)
        put('hips',tilt(p['hp'],p['hy'],p['hl']));put('spine',tilt(p['sp'],p['sy'],p['sl']));put('chest',tilt(p['cp'],p['cy'],p['cl']))
        ny,nl=p['ny']-(3 if r else 2),p['nl']
        for i in(1,2,3): put(f'neck{i}',tilt(p['np']/3,ny/3,nl/3))
        put('head',tilt(p['Hp'],p['Hy']-(9 if r else 10),p['Hl']))
        put('jaw',Rx(p['jaw'])@Ry(p['jawY']));put('cheekL',np.eye(3),None);put('cheekR',np.eye(3),None)
        for S,g in(('L',1),('R',-1)):
            i=ix['cheek'+S];R,T=G[i];q=p['cheek']+p['cheek'+S];G[i]=(R,T+R@np.array([g*.022,-.004,.0])*q)
        put('gum',np.eye(3));s.gscale=max(p['bubble'],.001)
        for i in range(1,5): put(f'mane{i}a',np.eye(3));put(f'mane{i}b',np.eye(3))
        tb=s.base['tail']
        for i in range(1,6): put(f'tail{i}',tilt(p['tp']*(1. if i==1 else .35),(tb*.55 if i==1 else tb*.45 if i==2 else 0)+p['ty']*(1 if i==1 else .5),0))
        for S,g in(('L',1),('R',-1)):
            e=p['earP']+p['ear'+S];put('ear'+S,tilt(-e,0,0)@Ry(g*p['earY']));aq=1. if S=='R' else .4;put(f'ant{S}1',Rx(-p['ant']*aq)@Ry(g*p['antY']*aq));put(f'ant{S}2',Rx(-p['ant']*.8*aq))
            sw,el=s.base['wing'+S];up=p['wUp']+p['wUp'+S];bk=p['wBack']+p['wBack'+S];tw=p['wTw']+p['wTw'+S];fo=p['wFold']+p['wFold'+S]
            # sculpt -> level spread, then lift, then sweep
            un=Ry(g*sw);A=Ry(g*(18+bk))@Rz(g*(55+up-el))@Rx(-tw)@un;put(f'wing{S}1',A)
            put(f'wing{S}2',un.T@Ry(g*fo)@Rz(g*p['wBend'])@un);put(f'wing{S}3',un.T@Ry(g*fo*.8)@Rz(g*p['wBend'])@un)
            lo=p['lUp']+p['lUp'+S];A2=Ry(g*(18+bk*.9))@Rz(g*(up*.55+lo))@Rx(-tw)@un;put(f'low{S}1',A2);put(f'low{S}2',un.T@Ry(g*fo*.8)@un)
        for k in LEGS:
            f=s.foot[k];g=1 if k[1]=='L' else -1;fr=k[0]=='F'
            sg=lambda c:g if c in('x','yaw','roll') else 1
            q=lambda c:(p[('F' if fr else 'B')+c]+p['A'+c]+p[k+'_'+c])*sg(c)      # x, yaw, roll: outward is plus. F front pair, H hind pair, A all, FL_ one leg
            c=f['home']+[q('x')+p['feetx'],0,q('z')+p['feetz']];c=c.copy();h=max(0,q('y'));yw=q('yaw')+p['feetyaw']
            Rt=Ry(yw)@Rx(q('pitch'))@Rz(-q('roll'));Rl=Rt@Ry(-f['ph'])
            pv=np.array([0,0,(.12 if q('pitch')>0 else -.12)]);lift=pv-Rx(q('pitch'))@pv;cw=c+[0,h,0]+Ry(yw)@lift
            Rw=R0@Rl;ank=R0@(cw+Rl@f['ank'])+T0
            pi=ix['chest' if fr else 'hips'];Rp,Tp=G[pi];H=Rp@(J('up'+k)-s.pos[pi])+Tp;a=J('lo'+k)-J('up'+k);b_=J('skate'+k)-J('lo'+k);la,lb=np.linalg.norm(a),np.linalg.norm(b_);v=ank-H;D=np.linalg.norm(v)
            mx=(la+lb)*.9985
            if D>mx: s.stretch=max(s.stretch,D-mx);H=H+v/D*(D-mx);v=ank-H;D=mx
            mn=abs(la-lb)*1.02+.02
            u=v/D;Dm=max(D,mn);ca=np.clip((la*la+Dm*Dm-lb*lb)/(2*la*Dm),-1,1);sa=np.sqrt(1-ca*ca)
            fw=R0@Ry(yw*.45)@np.array([0,0,1.]);fw=.5*fw+.5*(Rp@np.array([0,0,1.]));po=fw*(1 if fr else -1)+Rp@np.array([g*.12+p[k+'knee']*g,.0,0]);po-=po@u*u;po/=np.linalg.norm(po)+1e-9
            kn=H+u*ca*la+po*sa*la;x_=np.cross(u,po)*(1 if not fr else -1)       # his left, seen from the leg
            def fr_(d,x): d=d/np.linalg.norm(d);x=x-x@d*d;x/=np.linalg.norm(x);return np.stack([x,d,np.cross(x,d)],1)
            x0=np.array([1.,0,0]);xl=x_ if x_@(Rp@x0)>0 else -x_
            putW('up'+k,fr_(kn-H,xl)@fr_(a,x0).T,H);xl2=.55*xl/np.linalg.norm(xl)+.45*(Rw@Ry(f['ph'])@x0);putW('lo'+k,fr_(ank-kn,xl2)@fr_(b_,x0).T,kn);putW('skate'+k,Rw,ank)
            an=p['wh'+k]+p['wheel'];la3=f['la'];c_,s_=np.cos(np.radians(an)),np.sin(np.radians(an));K=np.array([[0,-la3[2],la3[1]],[la3[2],0,-la3[0]],[-la3[1],la3[0],0]]);W=np.eye(3)+s_*K+(1-c_)*K@K
            for i in range(1,5): put(f'wheel{k}{i}',W)
        # swinging parts
        if sim is not None:
            wd=np.asarray(wind,float)
            for k,end,ks,dr,wt in s.sw:
                i=ix[k];pr=s.par[i];Rp,Tp=G[pr]
                # rest turn of this joint inside its parent comes from the pose; its parent may have swung already
                R,T=G[i];R=Rp@s._l[k] if k in s._l else R;T=Rp@(s.pos[i]-s.pos[pr])+Tp;tgt=T+R@(end-s.pos[i]);L=np.linalg.norm(end-s.pos[i])
                x,vv=sim['x'].get(k,(tgt.copy(),np.zeros(3)));last=sim['t'].get(k,tgt)
                for q in range(sub):
                    h=dt/sub;tg=last+(tgt-last)*(q+1)/sub;ac=(tg-x)*ks-vv*dr+wd*wt*(.5+3*L)+np.array([0,-1.2,0])*wt;vv=vv+ac*h;x=x+vv*h
                    dv=x-tg;m=np.linalg.norm(dv);
                    if m>L*.75: x=tg+dv/m*L*.75
                sim['x'][k]=(x,vv);sim['t'][k]=tgt;G[i]=(between(tgt-T,x-T)@R,T)
        return G
    def frames(s,fn,dur,loop,wind=None,warm=3):
        n=int(round(dur*FPS));N=n+1;sim=dict(x={},t={},loc={});out=[];rng=range(-n*(warm if loop else 0)-(0 if loop else 25),N)
        for f in rng:
            t=(f%n)/FPS if loop and f!=n else max(f,0)/FPS
            p=fn(t);w=wind(t) if callable(wind) else (wind or (0,0,0))
            s._l={};G0=s.solve(p)
            for k,*_ in s.sw: i=s.ix[k];s._l[k]=G0[s.par[i]][0].T@G0[i][0]
            G=s.solve(p,sim,w)
            if f>=0: out.append((G,s.gscale))
        if loop: out[-1]=(out[0][0],out[0][1]) if not getattr(s,'spinloop',False) else out[-1]
        return out
