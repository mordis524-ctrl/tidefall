"""The new Warrior's two-handed hits with HUMAN ARMS (switch `trueHold`, the owner, Dec 26: "he must move like a real human, no broken wrists").

node tools/heroes/arm-dump.mjs /tmp/arms.json && python3 tools/blender-heroes/rig/solar_true.py /tmp/arms.json [--check]      about 6 minutes

solar_two.py lets the blade win: the wrists went 58 degrees sideways and the forearms were rolled past 180. This takes its finished clips
(two_* in solar_moves.json, CleaveTwo in hero_solar.glb), keeps body, legs, seconds and nearly the whole way of the blade, and works the ARMS out again, all
pictures of a hit at once: wrists, forearms, elbows, the roll of the handle in the fingers and the sharp side in front while the blade is fast.
Writes assets/models/open/solar_true.json, nothing else. Played by js/openCamera/body.js, js/looks/trueHold.js.
Angles: sideways + = toward the little finger (real: 30, thumb 20). roll of a forearm 0 = thumb toward the upper arm (real: 80 each way).
Each clip also has `roll`, degrees the weapon turns in the fists, and `flip`, half a turn more for a blade that is sharp on one side only."""
import base64, json, sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Rot
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[2]; sys.path.insert(0, str(HERE)); OPEN = REPO / 'assets/models/open'
from glb import read_glb, accessor, bare, mat_quat
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
D=json.loads(Path(sys.argv[1]).read_text()); B=D['bones']
J=json.loads((OPEN / 'solar_moves.json').read_text()); NM=J['bones']
M4=lambda e: np.array(e).reshape(4,4).T
top=M4(D['top'])
def clip(name):
    c=J['clips'][name]; n=c['n']; q=np.frombuffer(base64.b64decode(c['q']),'<i2').reshape(n,len(NM),4)/32767.; h=np.frombuffer(base64.b64decode(c['hips']),'<f4').reshape(n,3); return n,{b:q[:,i] for i,b in enumerate(NM)},h
S0=np.linalg.norm(top[:3,0]); TR=top[:3,:3]/S0
def world(q,h):
    """world (body frame, meters of the model x body scale 1) rotation matrices and positions of the bones"""
    n=len(h); R={}; P={}
    def go(b):
        if b in R: return
        par=B[b]['par']; loc=Rot.from_quat(q[b]).as_matrix() if b in q else np.repeat(Rot.from_quat(B[b]['q']).as_matrix()[None],n,0)
        if b=='Hips': R[b]=TR@loc; P[b]=(h@top[:3,:3].T)+top[:3,3]; return
        go(par); R[b]=R[par]@loc; P[b]=P[par]+np.einsum('nij,j->ni',R[par],np.array(B[b]['pos']))*S0
    for b in ['Hips','Spine','Spine1','Spine2','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand']: go(b)
    return R,P
unit=lambda v: v/np.linalg.norm(v,axis=-1,keepdims=True)
def handaxes(s):
    i=np.array(B[s+'HandIndex1']['pos']);k=np.array(B[s+'HandPinky1']['pos']);H=unit((i+k)/2);L=i-k;L=unit(L-(L@H)*H);return H,L,np.cross(H,L)
AX={s:handaxes(s) for s in ('Left','Right')}
def bendof(s,Rh,F):
    H,L,N=AX[s]; f=np.einsum('nji,nj->ni',Rh,F); return np.degrees(np.arctan2(f@L,f@H)),np.degrees(np.arctan2(f@N,f@H))
def rest(s):
    m={b:M4(B[b]['bind']) for b in (s+'ForeArm',s+'Hand')}; F=unit(m[s+'Hand'][:3,3]-m[s+'ForeArm'][:3,3]); R=m[s+'Hand'][:3,:3];R=R/np.linalg.norm(R,axis=0);a,b=bendof(s,R[None],F[None]);return a[0],b[0]
hs,rs=D['hs'],D['rs']; m=rs/hs
at={s:np.array(D['hands'][s]['at'])*m for s in ('Left','Right')}
A=M4(D['adj']); X=A[:3,:3]/np.linalg.norm(A[:3,0]); bl,ed=X[:,1],X[:,0]
piv=M4(D['piv'])[:3,3]; adj=A[:3,3]; gR=(adj-bl*((adj-piv)@bl))*rs          # the place on the handle in the right fist
thruL=unit(np.array(D['hands']['Left']['thru'])); HL,LL,NL=AX['Left']; sgn=np.sign(thruL@LL)
rotv=lambda ax,ang: Rot.from_rotvec(ax*ang[...,None]).as_matrix()
def turnm(a,b):
    v=np.cross(a,b); c=(a*b).sum(-1); K=np.zeros(v.shape[:-1]+(3,3)); K[...,0,1],K[...,0,2],K[...,1,0],K[...,1,2],K[...,2,0],K[...,2,1]=-v[...,2],v[...,1],v[...,2],-v[...,0],-v[...,1],v[...,0]
    return np.eye(3)+K+K@K/np.maximum(1e-6,1+c)[...,None,None]
ap=lambda R,v: np.einsum('...ij,...j->...i',R,v)
wrap=lambda a:(a+180)%360-180
class Clip:
    def __init__(s,name,hit,fps=60,data=None,use=None):
        s.name=name; s.n,s.q,s.h=data or clip(name); s.hit=hit; s.fps=fps; s.R,s.P=world(s.q,s.h); R,P=s.R,s.P
        s.root={k:P[k+'Arm'] for k in ('Left','Right')}; s.l={k:(np.linalg.norm(P[k+'ForeArm']-P[k+'Arm'],axis=1).mean(),np.linalg.norm(P[k+'Hand']-P[k+'ForeArm'],axis=1).mean()) for k in ('Left','Right')}
        s.b0=ap(R['RightHand'],bl); s.G0=P['RightHand']+ap(R['RightHand'],gR); s.e1=unit(np.cross(s.b0,np.where(abs(s.b0[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]))); s.e2=np.cross(s.b0,s.e1)
        s.el0={k:P[k+'ForeArm'] for k in ('Left','Right')}; s.chest=R['Spine2']; s.t=np.arange(s.n)/fps
        # the left hand's own roll at the start: as recorded
        x=unit(ap(R['LeftHand'],HL)); 
        s.xL=unit(x-(x*s.b0).sum(1,keepdims=True)*s.b0)
def limb(root,wr,l1,l2,el0,phi):
    d=wr-root; L=np.linalg.norm(d,axis=1); over=np.maximum(0,L-(l1+l2)*.985); under=np.maximum(0,.45*(l1+l2)-L); u=d/L[:,None]; Lc=np.clip(L,abs(l1-l2)*1.05,(l1+l2)*.985); x=(l1*l1-l2*l2+Lc*Lc)/(2*Lc); y=np.sqrt(np.maximum(1e-6,l1*l1-x*x))
    o=el0-root; o=unit(o-(o*u).sum(1,keepdims=True)*u); o=o*np.cos(phi)[:,None]+np.cross(u,o)*np.sin(phi)[:,None]; el=root+u*x[:,None]+o*y[:,None]; wr2=root+u*Lc[:,None]; return el,wr2,over,under
def fore(s,root,el,wr,Rh):
    """how far the forearm is rolled: 0 = the thumb toward the upper arm, + = palm down (degrees)"""
    F=unit(wr-el); U=unit(root-el); u=unit(U-(U*F).sum(1,keepdims=True)*F); L=ap(Rh,AX[s][1]); L=unit(L-(L*F).sum(1,keepdims=True)*F); a=np.degrees(np.arctan2((np.cross(u,L)*F).sum(1),(u*L).sum(1))); return a if s=='Left' else -a
NV=11; GAPS=(.112,.19)
def pose(c,v):
    r=np.radians; dp=v[:,0:3]; k1,k2=r(v[:,3]),r(v[:,4]); b=unit(c.b0+c.e1*np.tan(k1)[:,None]+c.e2*np.tan(k2)[:,None]); Rh=rotv(b,r(v[:,5]))@turnm(c.b0,b)@c.R['RightHand']; G=c.G0+dp; o={}
    wr=G-ap(Rh,gR); el,wr2,ov,un=limb(c.root['Right'],wr,*c.l['Right'],c.el0['Right'],r(v[:,6])); o['R']=(Rh,el,wr2,ov,un); o['b']=b; o['G']=G
    lam=r(v[:,8]); hd=np.cos(lam)[:,None]*thruL+np.sin(lam)[:,None]*HL; hd=unit(hd); xx=HL-(hd*HL).sum(1,keepdims=True)*hd; xx=unit(xx); f0=np.stack([hd,xx,np.cross(hd,xx)],2)
    x=ap(turnm(c.b0,b),c.xL); x=unit(x-(x*b).sum(1,keepdims=True)*b); al=r(v[:,7])[:,None]; x=x*np.cos(al)+np.cross(b,x)*np.sin(al); f1=np.stack([b,x,np.cross(b,x)],2); RL=f1@f0.transpose(0,2,1); o['L']=[]
    for g in GAPS:
        w=G-b*g-ap(RL,at['Left']); e,w2,ov,un=limb(c.root['Left'],w,*c.l['Left'],c.el0['Left'],r(v[:,9])); o['L'].append((RL,e,w2,ov,un))
    ed0=ap(Rh,ed); ro=r(v[:,10])[:,None]; o['edge']=ed0*np.cos(ro)+np.cross(b,ed0)*np.sin(ro); return o
hinge=lambda x,lo,hi: np.maximum(0,x-hi)-np.maximum(0,lo-x)
def edgeang(c,o,tip=.8):
    T=o['G']+o['b']*tip; V=np.gradient(T,1/c.fps,axis=0); sp=np.linalg.norm(V,axis=1); w=V-(V*o['b']).sum(1,keepdims=True)*o['b']; w=unit(w+1e-9); return np.degrees(np.arctan2((np.cross(o['edge'],w)*o['b']).sum(1),(o['edge']*w).sum(1))),sp
LIM=dict(lo=-16,hi=25,fold=40,roll=80)
def res(c,v,W):
    o=pose(c,v); r=[]
    # the path of the blade stays: a few centimeters, a few degrees, least of all around the hit
    near=W.get('path',1)*(1+1.2*np.exp(-((c.t-c.hit)/.05)**2))
    r+=[v[:,i]/.035*near for i in range(3)]+[v[:,i]/7*near for i in (3,4)]
    for s,(Rh,el,wr,ov,un),k in [('Right',o['R'],1)]+[('Left',x,.7) for x in o['L']]:
        a,f=bendof(s,Rh,unit(wr-el)); fr=fore(s,c.root[s],el,wr,Rh); r+=[k*hinge(a,LIM['lo'],LIM['hi'])/1.6,k*hinge(f,-LIM['fold'],LIM['fold'])/5,k*(a-5)/60,k*f/90,k*hinge(wrap(fr),-LIM['roll'],LIM['roll'])/7,k*np.sin(np.radians(fr)/2)*.5,k*ov/.004,k*un/.03,k*np.r_[0,wrap(np.diff(fr))]/14]
        # elbows: never above the shoulder line by much, never into the chest
    r+=[v[:,6]/60,v[:,9]/60,hinge(v[:,8],-3,22)/2]
    a,sp=edgeang(c,o); w=np.clip((sp-9)/8,0,1)*np.exp(-(np.maximum(0,abs(c.t-c.hit)-.045)/.03)**2); r+=[W['edge']*w*(np.sin(np.radians(a)) if W.get('two') else 2*np.sin(np.radians(a)/2))/.14*.5]; r+=[W['rho']*v[:,10]/60]
    S=np.array([.012,.012,.012,2.5,2.5,7,6,7,2.5,6,W.get('rs',9)]); d2=np.zeros_like(v); d2[1:-1]=(v[2:]-2*v[1:-1]+v[:-2])/S; r+=list(d2.T*.8); d1=np.zeros_like(v); d1[1:]=(v[1:]-v[:-1])/(S*5); r+=list(d1.T)
    return np.stack(r,1)
def solve(c,v0,W,it=60):
    n=c.n; nr=res(c,v0,W).shape[1]; sp=lil_matrix((n*nr,n*NV),dtype=int)
    for i in range(n):
        for j in range(max(0,i-2),min(n,i+3)): sp[i*nr:(i+1)*nr,j*NV:(j+1)*NV]=1
    f=lambda x: res(c,x.reshape(n,NV),W).ravel(); s=least_squares(f,v0.ravel(),jac_sparsity=sp,method='trf',max_nfev=it,x_scale=np.tile([.03,.03,.03,6,6,20,20,20,6,20,30],n),loss='linear'); return s.x.reshape(n,NV),s.cost
def tell(c,v,tag=''):
    o=pose(c,v); a,sp=edgeang(c,o); h=int(round(c.hit*c.fps)); out=[c.name,tag]
    for s,(Rh,el,wr,ov,un) in [('Right',o['R']),('Left',o['L'][0]),('Left',o['L'][1])]:
        x,f=bendof(s,Rh,unit(wr-el)); fr=wrap(fore(s,c.root[s],el,wr,Rh)); out.append('%s side %.0f..%.0f fold %.0f..%.0f roll %.0f..%.0f over %.1fcm'%(s[0],x.min(),x.max(),f.min(),f.max(),fr.min(),fr.max(),ov.max()*100))
    print(' | '.join(out)); print('    edge at hit-2..+2',a[h-2:h+3],'moved cm %.1f deg %.1f, at hit cm %.1f deg %.1f'%(np.linalg.norm(v[:,:3],axis=1).max()*100,np.hypot(v[:,3],v[:,4]).max(),np.linalg.norm(v[h,:3])*100,np.hypot(v[h,3],v[h,4])),'fingers %.0f..%.0f'%(v[:,10].min(),v[:,10].max()))
def glbclip(name,path=str(REPO / 'assets/models/hero_solar.glb'),fps=60):
    from scipy.spatial.transform import Rotation as R, Slerp
    j,b,s=read_glb(path); a=next(x for x in j['animations'] if x['name']==name); q={};h=None;T=0
    for c in a['channels']:
        sm=a['samplers'][c['sampler']]; t=accessor(j,b,s,sm['input']).ravel(); v=accessor(j,b,s,sm['output']); n=bare(j['nodes'][c['target']['node']]['name']); T=max(T,t[-1])
        if j['accessors'][sm['output']]['componentType']==5122 and abs(v).max()>2: v=v/32767
        if c['target']['path']=='rotation': q[n]=(t,v/np.linalg.norm(v,axis=1,keepdims=True))
        elif c['target']['path']=='translation' and n=='Hips': h=(t,v)
    N=int(round(T*fps))+1; at=np.minimum(np.arange(N)/fps,T); Q={}
    for n,(t,v) in q.items(): Q[n]=np.repeat(v,N,0) if len(t)==1 else Slerp(t,R.from_quat(v))(np.clip(at,t[0],t[-1])).as_quat()
    H=np.stack([np.interp(at,h[0],h[1][:,i]) for i in range(3)],1); return N,Q,H

HIT = {'light1': .15, 'light2': .15, 'light3': .24, 'airLight': .12, 'cleave': .25}
# where the search begins: how far each hand is rolled around the handle [right, left], the fingers, and how strictly the blade keeps its way in each round
FROM = {'light1': ((-120, -120), 0, (1.,)), 'light2': ((-120, -120), 60, (3, 1.8, 1.)), 'light3': ((-60, -60), 0, (1.,)), 'airLight': ((240, 240), 0, (1.,)), 'cleave': ((0, 300), 0, (1.,))}
FLIP = {'light2': ((0, 0), (.10, 1), (.25, 1), (.42, 0))}          # his second hit comes back up: a blade sharp on one side is turned over first


def bake(c, v):
    """the solved arms as turns of his own bones"""
    o = pose(c, v); out = {}; bind = {k: M4(B[k]['bind']) for k in B if B[k]['bind']}; Rr = {k: m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0) for k, m in bind.items()}; p = {k: m[:3, 3] for k, m in bind.items()}
    for s, (Rh, el, wr, _, _) in (('Right', o['R']), ('Left', o['L'][0])):
        A_, F_, H_ = s + 'Arm', s + 'ForeArm', s + 'Hand'; sh = c.R[s + 'Shoulder']; base = sh @ Rr[s + 'Shoulder'].T; root = c.root[s]
        ra = turnm(unit(ap(base, p[F_] - p[A_])), unit(el - root)) @ base @ Rr[A_]; b2 = ra @ Rr[A_].T; d = unit(wr - el); rf = turnm(unit(ap(b2, p[H_] - p[F_])), d) @ b2 @ Rr[F_]
        q = (Rh @ Rr[H_].T) @ (rf @ Rr[F_].T).transpose(0, 2, 1); tw = np.arctan2((np.stack([q[:, 2, 1] - q[:, 1, 2], q[:, 0, 2] - q[:, 2, 0], q[:, 1, 0] - q[:, 0, 1]], 1) * d).sum(1) / 2, (np.trace(q, axis1=1, axis2=2) - 1) / 2)
        tw = np.unwrap(tw); tw -= 2 * np.pi * np.round(np.median(tw) / (2 * np.pi)); rf = rotv(d, tw * .6) @ rf          # the skin of the forearm takes part of the turn, as in body.py
        out[A_] = sh.transpose(0, 2, 1) @ ra; out[F_] = ra.transpose(0, 2, 1) @ rf; out[H_] = rf.transpose(0, 2, 1) @ Rh; print(f'      {s}: forearm turned {np.degrees(tw).min():.0f}..{np.degrees(tw).max():.0f} from the pose of his bones')
    return {k: mat_quat(m) for k, m in out.items()}


def main():
    clips = {}
    for n, h in HIT.items():
        own = 'CleaveTwo' if n == 'cleave' else 'two_' + n; c = Clip(own, h, data=glbclip(own) if n == 'cleave' else None); z = np.zeros((c.n, NV)); tell(c, z, 'before')
        if '--check' in sys.argv: continue
        (a, b), r, rounds = FROM[n]; v = z.copy(); v[:, 5], v[:, 7], v[:, 10] = a, b, r
        for i, w in enumerate(rounds): v, k = solve(c, v, dict(edge=1.2, rho=1.2, two=1, path=w), 90 if i == len(rounds) - 1 else 25)
        tell(c, v, f'after, cost {k:.0f}'); q = {**c.q, **bake(c, v)}; Q = np.stack([q[b_] for b_ in NM], 1)
        for i in range(1, c.n): Q[i] *= np.where((Q[i] * Q[i - 1]).sum(1, keepdims=True) < 0, -1, 1)
        clips[n] = dict(n=c.n, q=base64.b64encode(np.round(Q * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(np.array(c.h).astype('<f4').tobytes()).decode(), roll=[round(float(x), 1) for x in v[:, 10]])
        if n in FLIP: T, K = zip(*FLIP[n]); x = np.interp(c.t, T, K); clips[n]['flip'] = [round(float(q_ * q_ * (3 - 2 * q_)), 3) for q_ in x]
    if clips: f = OPEN / 'solar_true.json'; f.write_text(json.dumps(dict(fps=60, bones=NM, edge=[round(float(x), 5) for x in ed], clips=clips))); print(f, f.stat().st_size // 1024, 'KB')


if __name__ == '__main__': main()
