# HER SKELETON. Places are in the sculpture's own space (glTF axes: x = her left, y up, z = where she looks), her right side is x < 0; the left side is the mirror.
# to_b() brings a place into the game's size in Blender's axes (z up, she looks down -y).
import numpy as np
import hands as HA
S=5.0;Y0=-.538;Z0=.160          # 1 of the sculpture = 5 m, toes at 0, the middle of her body over the origin
def to_b(p): p=np.asarray(p,float);return np.stack([p[...,0]*S,-(p[...,2]-Z0)*S,(p[...,1]-Y0)*S],-1)
WING=.86                        # her wings, a little smaller than sculpted: they must not hide the hero
ROOT=np.array([-.030,.170,.103])
def wing(p): return ROOT+(np.asarray(p,float)-ROOT)*WING
MID=[('hips',None,(0,.005,.160)),('spine','hips',(0,.060,.165)),('chest','spine',(0,.110,.160)),('neck','chest',(0,.200,.160)),('head','neck',(0,.222,.166))]
SIDE=[('cap','chest',(-.050,.185,.160)),('up','chest',(-.088,.178,.160)),('fore','up',(-.160,.086,.147)),('tw','fore',tuple(HA.ELBOW+HA.ARM*.045)),*[(n,p,tuple(v)) for n,p,v in HA.JOINTS],
 ('tas','hips',(-.050,.020,.165)),('thigh','hips',(-.040,-.030,.155)),('shin','thigh',(-.032,-.212,.180)),('foot','shin',(-.022,-.385,.134)),
 ('w1','chest',tuple(ROOT)),('w2','w1',tuple(wing((-.262,.268,.020)))),('w3','w2',tuple(wing((-.325,.405,-.012)))),
 ('f1','w1',tuple(wing((-.120,.130,.010)))),('f2','w2',tuple(wing((-.330,.200,-.060)))),('f3','w3',tuple(wing((-.480,.285,-.090)))),('f4','w3',tuple(wing((-.560,.400,-.100))))]
ONCE={n for n,_,_ in MID}
GRIP=tuple(HA.GRIP);BLADE=HA.BLADE      # the swords lead, her hands hold on to them (arms.py works out the arms)
def bones():
    o=[('swordR',None,to_b(GRIP)),('swordL',None,to_b((-GRIP[0],GRIP[1],GRIP[2])))]+[(n,p,to_b(v)) for n,p,v in MID]
    for s,k in((1,'R'),(-1,'L')):
        for n,p,v in SIDE: o.append((n+k,p if p in ONCE else p+k,to_b((v[0]*s,v[1],v[2]))))
    return o
# feathers fan out like spokes: where each spoke starts on the arm and where it ends (seen from the front)
SPOKE=np.array([[(-.045,.190),(-.090,-.030)],[(-.130,.222),(-.200,-.040)],[(-.200,.243),(-.310,-.025)],[(-.250,.272),(-.440,.015)],[(-.280,.315),(-.560,.075)],[(-.300,.355),(-.720,.165)],[(-.322,.395),(-.880,.280)],[(-.350,.425),(-.945,.355)],[(-.385,.445),(-.925,.440)],[(-.440,.462),(-.800,.530)]])
def fan(P):   # -> u (which spoke, 0..9) and s (0 on the arm, 1 at the tip)
    p=P[:,:2];U=np.linspace(0,9,181);k=np.minimum(U.astype(int),8);f=(U-k)[:,None];A=SPOKE[k,0]*(1-f)+SPOKE[k+1,0]*f;B=SPOKE[k,1]*(1-f)+SPOKE[k+1,1]*f;d=B-A;L=(d*d).sum(1)
    best=np.full(len(p),1e9);u=np.zeros(len(p));s=np.zeros(len(p))
    for i in range(len(U)):
        t=((p-A[i])@d[i])/L[i];q=np.linalg.norm(p-A[i]-np.clip(t,0,1.1)[:,None]*d[i],axis=1);m=q<best;best[m]=q[m];u[m]=U[i];s[m]=t[m]
    return u,np.clip(s,0,1)
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

def hold(name,V):   # which bones hold the points of a piece of her right half: {bone: weight}. 'cap' becomes capR or capL later
    x,y,z=V.T;one=np.ones(len(V));E=np.array([-.160,.086,.147]);d=np.array([-.062,-.072,.003]);d/=np.linalg.norm(d)
    if name=='sword': return {'sword':one}
    if name=='arm': f=step(-.012,.012,(V-E)@d);h=step(.030,.095,(V-E)@d);c=step(.149,.161,y)*(x>-.165);return {'cap':c,'up':(1-c)*(1-f),'fore':(1-c)*f*(1-h),'tw':(1-c)*f*h}      # tw: the lower half of her forearm turns with her hand
    if name in('torso','back'): c=step(.070,.112,y);return {'chest':c,'spine':1-c}
    if name=='tas': t=step(.012,-.022,y)*step(-.026,-.046,x);return {'tas':t,'hips':1-t}
    if name=='thigh': t=step(-.012,-.055,y);return {'thigh':t,'hips':1-t}
    if name=='leg': f=step(-.366,-.396,y);return {'shin':1-f,'foot':f}
    if name=='s_fore': h=step(.030,.095,(V-HA.ELBOW)@HA.ARM);return {'fore':1-h,'tw':h}
    if name[:2]=='s_': return {name[2:].split('_')[0]:one}
    if name=='suit': n=step(.190,.204,y);c=step(.075,.125,y)*(1-n);h=step(.050,.005,y);return {'neck':n,'chest':c,'hips':h,'spine':np.clip(1-n-c-h,0,1)}
    if name=='helm': h=step(.199,.214,y);return {'head':h,'neck':1-h}
    if name[:5]=='plume': return {'head':one}
    u,s=fan(ROOT+(V-ROOT)/WING);a=step(1.9,3.6,u);b=step(4.8,6.8,u);g=step(.28,.80,s)*.9;q1=1-step(2.0,3.2,u);q3=step(4.4,5.8,u)*(1-step(6.6,7.8,u));q4=step(6.6,7.8,u);q2=1-q1-q3-q4
    return {'w1':(1-a)*(1-g),'w2':a*(1-b)*(1-g),'w3':b*(1-g),'f1':q1*g,'f2':np.clip(q2,0,1)*g,'f3':q3*g,'f4':q4*g}
