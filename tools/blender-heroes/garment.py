"""Tailor the garment around the rest skeleton. Each skirt panel travels with its thigh."""
from mesh import *
from skirt import skirt, knee_weight

skin=(270,77,51,84)
brass=(887,320,124,282)
pants=(792,637,218,174)
def lathe(rows,box,n=20,turn=0):
    for i,(y,x,z,w,d,b) in enumerate(rows):
        ring=[vertex((x+w*sin(k*tau/n+turn),y,z+d*cos(k*tau/n+turn)),b,
                     (box[0]+box[2]*k/n,box[1]+box[3]*i/(len(rows)-1))) for k in range(n+1)]
        if i: bridge(prev,ring)
        prev=ring

def trunk():
    # Shoulder line slopes from the collar to the sleeve heads.
    rows=[(1030,133,98,34),(1080,153,110,31),(1115,160,124,25),(1136,171,127,18),
          (1160,159,117,18),(1210,171,124,13),(1280,202,137,7),(1354,230,146,4),
          (1410,236,135,0),(1450,218,111,2),(1487,139,93,6),(1510,92,76,8),(1524,63,64,9)]
    for i,(y,rx,rz,z) in enumerate(rows):
        row=[]
        for k in range(29):
            t=k/28
            a=t*tau-pi/2
            f=1+(.032*cos(9*a+i*.64)+.019*cos(15*a-i*.31))*(1 if i in range(2,6) else .25)
            bone=blend('Spine','Spine1',(y-1080)/140) if y<1210 else blend('Spine1','Spine2',(y-1210)/142)
            if y>=1354:
                side='Left' if sin(a)>0 else 'Right'
                bone=blend('Spine2',side+'Shoulder',.56*max(0,(abs(rx*sin(a))-92)/148))
            row.append(vertex((rx*sin(a)*f,y,z+rz*cos(a)*f),bone,(10+t*621,604-282*(y-1030)/494)))
        if i: bridge(last,row)
        last=row
    lathe([(y,0,z,w,d,b) for y,z,w,d,b in [
        (1430,7,87,88,'Spine2'),(1510,10,66,63,blend('Spine2','Neck',.6)),
        (1560,14,62,63,'Neck'),(1600,24,65,72,blend('Neck','Head',.8)),(1640,19,61,57,'Head')]],(271,117,49,62),16)
    lathe([(y,0,30,w,d,blend('Hips','Spine',(y-937)/170)) for y,w,d in
        [(992,138,103),(1000,160,123),(1011,164,127),(1038,157,125),(1065,155,124),
         (1090,160,125),(1100,162,126),(1105,150,114)]],(522,768,246,-135),24,-pi/2)


def leg(s,side):
    tibia=side+'Leg'
    foot=side+'Foot'
    lathe([(y,s*(198-.107*y),min(35,-73+y*.15),w,d,blend(tibia,side+'UpLeg',knee_weight(y)))
           for y,w,d in [(274,62,61),(318,71,78),(344,77,80),(365,80,82),(390,75,77),
                       (412,78,79),(452,73,77),(500,73,74),(536,71,73),(575,65,64)]],pants,12)
    # Rounded leather toe, stacked welt, fitted shaft and folded boot cuff.
    rows=[(0,34,69,145),(7,35,81,157),(24,35,81,158),(30,35,78,155),(36,35,80,156),
          (59,36,77,149),(78,28,76,140),(93,-3,71,109),(119,-34,61,81),
          (146,-49,64,71),(162,-51,58,66),(182,-51,62,68),(248,-39,67,75),
          (262,-37,69,76),(257,-38,85,91),(269,-36,88,93),(326,-25,87,93),
          (333,-25,84,90),(328,-25,72,78)]
    for i,(y,z,w,d) in enumerate(rows):
        ring=[]
        for k in range(13):
            a=k*tau/12
            f=cos(a)
            dx=w*sin(a)*(1+.09*f)
            dz=d*f
            p=(s*(185+(z+dz+57)*.235-max(0,y-120)*.071)+dx,y+(min(0,13*(abs(f)-1)) if i==14 else 0),z+dz-.19*s*dx)
            b=blend(foot,tibia,(y-84)/118)
            if y>=119:
                # Share the same knee falloff as the trousers under the cuff.
                b=blend(tibia,side+'UpLeg',knee_weight(p[1]))
            if y<96: b=blend(foot,side+'ToeBase',(p[2]-70)/150)
            ring.append(vertex(p,b,(522+k*20.4,1014-222*i/18)))
        if not i:
            bottom=ring
        else: bridge(last,ring)
        last=ring
    for k in range(1,11):
        faces.append((bottom[0],bottom[k+1],bottom[k]))
        materials.append(0)

def hand(side):
    palm=side+'Hand'
    start=joint[palm]
    mid=joint[palm+'Middle1']
    across=(joint[palm+'Index1']-joint[palm+'Pinky1']).normalized()
    sweep([(start.lerp(mid,f),r,d,palm) for f,r,d in
           [(-.19,35,30),(.11,42,33),(.53,59,34),(.86,62,30),(1,56,23),(1.13,42,6)]],
          12,skin,across)
    for digit,r in [('Thumb',19),('Index',15.5),('Middle',16),('Ring',15),('Pinky',13)]:
        bones_=[palm+digit+str(i) for i in range(1,4)]
        a,b,c=bones_
        p,q,t=map(joint.get,bones_)
        d=(t-q).normalized()
        sweep([(p.lerp(q,-.22),r*.73,r*.77,palm),(p,r*1.05,r,blend(palm,a,.72)),
               (p.lerp(q,.7),r*.94,r*.95,a),(q,r,r,blend(a,b,.6)),
               (t,r*.9,r*.87,blend(b,c,.58)),(t+d*r*.99,r*.8,r*.78,c),(t+d*r*1.47,.5,.5,c)],
               6,skin,(0,0,1))

def arm(side):
    shoulder,b,e,h=[side+n for n in ('Shoulder','Arm','ForeArm','Hand')]
    p,q,r=map(joint.get,[b,e,h])
    def at(t): return p.lerp(q,t) if t<1 else q.lerp(r,t-1)
    def wt(t):
        if t<.29: return blend(shoulder,b,(t+.22)/.51)
        if t>1.73: return blend(e,h,(t-1.78)/.36)
        return blend(b,e,(t-.72)/.58)
    def tube(rows,box,n=12):
        sweep([(at(t),w,d,wt(t)) for t,w,d in rows],n,box,(0,0,1))
    tube([(-.34,50,55),(-.16,90,88),(.05,95,89),(.31,99,88),(.58,82,78),
          (.79,78,74),(.94,84,76),(1,76,71),(1.1,71,72),(1.26,73,70),
          (1.52,84,84),(1.61,91,86),(1.69,84,80),(1.76,50,49),(1.8,36,34)],(653,322,214,282),14)
    tube([(1.705,42,42),(1.721,59,59),(1.757,58,58),(1.78,52,52),
          (1.95,45,45),(1.97,49,49),(2.008,49,49),(2.02,34,34)],brass)
    # Flared mantle over the upper sleeve, ending in a wide gold binding.
    # Raised outer corner, with the binding slanting down into the armpit.
    axis=(q-p).normalized()
    u=V((0,0,1))
    v=u.cross(axis)
    for band,box in [(False,(795,837,210,161)),(True,brass)]:
        sections=([(-.48,54),(-.25,94),(-.05,113),(.12,120),(.18,122)] if not band
                  else [(.12,119),(.135,124),(.27,131),(.295,125),(.245,101)])
        for i,(t,radius) in enumerate(sections):
            row=[]
            for k in range(17):
                a=k*pi/8
                radial=sin(a)*u+cos(a)*v
                g=max(0,radial.y/.66)
                slope=min(1,max(0,(t+.35)*2))
                pos=at(t-.16*g*slope)+radius*radial
                pos.y+=slope*g*g*19
                row.append(vertex(pos,wt(t),(box[0]+box[2]*k/16,box[1]+box[3]*i/4)))
            if i: bridge(last,row)
            last=row
    hand(side)

def body():
    trunk()
    for side,s in [('Left',1),('Right',-1)]:
        skirt(s,side)
        leg(s,side)
        arm(side)
