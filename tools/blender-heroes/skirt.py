"""Split the robe at both vents. Close the inside with dark tailored lining."""
from mesh import *


# Rear-panel shin weights from the two tightly folded strides. Rows start at
# the hem, columns run from the outside seam toward the vent. For each quad
# the fit keeps the cloth on the outer side of a supporting plane of the
# calf and boot cuff. These are ordinary skin weights, no playback driver.
REAR = (
    (0.09152, 0.31495, 0.58071, 0.80426, 0.90067, 0.90444, 0.90652, 0.90711, 0.90703),
    (0.08528, 0.29519, 0.54489, 0.75575, 0.84844, 0.85419, 0.85660, 0.85608, 0.85484),
    (0.07072, 0.24853, 0.46038, 0.64189, 0.72712, 0.73908, 0.74192, 0.73675, 0.73095),
    (0.04784, 0.17427, 0.32628, 0.46339, 0.54354, 0.57528, 0.57769, 0.55501, 0.53313),
    (0.01872, 0.07713, 0.15055, 0.23194, 0.32533, 0.43027, 0.42646, 0.33993, 0.26319),
    (0.00260, 0.01826, 0.04030, 0.07507, 0.13893, 0.27580, 0.26959, 0.12481, 0.00000),
    (0.00000, 0.00000, 0.00000, 0.00000, 0.00000, 0.00000, 0.00000, 0.00000, 0.00000),
)

# The back of the boot and the trouser cuff compress together at full flex.
def knee_weight(height):
    return float(np.interp(height,
        [119,146,162,182,248,275,333,390,452,500,536,575],
        [0,.012,.044,.082,.147,.165,.182,.194,.215,.32,.54,.8]))

def skirt(s,side):
    thigh,shin=side+'UpLeg',side+'Leg'
    # When the knee folds, the lip behind the shin needs to move with it.
    # The front edge rests over the kneecap and can follow the thigh.
    rows=[(464,285,188,52,7),(510,278,184,45,8),
          (568,267,181,38,11),(652,249,174,25,17),
          (740,229,161,12,24),(826,206,147,0,29),
          (910,179,134,0,32),(981,158,121,0,33),(1037,140,103,0,31)]
    panels=[]
    for i,(y,rx,rz,gap,z) in enumerate(rows):
        row=[]
        for k in range(17):
            t=k/16
            a=pi*t
            x=gap+(rx-gap)*sin(a)
            # A narrow central reveal keeps the paired gold hems distinct.
            if k==16: x+=17*max(0,1-(y-464)/325)
            rise=max(0,1-(y-464)/335)
            rear=max(0,-cos(a))
            h=y+(46*sin(a)**2+64*rear)*rise
            depth=rz*cos(a)*(1+.023*sin(11*a+y*.006))
            front=.22*max(0,min(1,(584-h)/126))
            hip=max(0,min(1,(1010-y)/183))*min(1,x/88+max(0,(826-y)/65))
            calf=hip*front
            if k>=8:
                calf=min(hip,REAR[i][k-8]) if i<len(REAR) else 0
            w={'Hips':1-hip,thigh:hip-calf,shin:calf}
            if y>981: w=blend('Hips','Spine',.45)
            row.append(vertex((s*x,h,z+depth),w,(10+487*t,1012-379*(y-464)/573)))
        if i: bridge(panels[-1],row,rev=s<0)
        panels.append(row)
    # The lining is part of the skirt, so there is no pair of hidden
    # upper thighs pushing through the outer silk when the legs spread.
    def inside(idx,u,v):
        x,z,h=verts[idx]
        return vertex((x*1000,h*1000,-z*1000),weights[idx],(805+u*188,650+v*149))
    lip=[inside(idx,i/16,0) for i,idx in enumerate(panels[0])]
    ring=[]
    for k in range(17):
        a=(k/16-.245)*pi*1.98
        ring.append(vertex((s*(142+78*sin(a)),522,7+79*cos(a)),blend(shin,thigh,knee_weight(522)),(805+k*11,712)))
    bridge(lip,ring,rev=s>0)
    for i,row in enumerate(panels[:6]):
        left,right=inside(row[0],0,i/6),inside(row[-1],1,i/6)
        center=vertex((s*(63-i*9),[522,562,613,676,749,826][i],7+4*i),weights[row[0]],(900,650+i*25))
        lining=[right,center,left]
        if i: bridge(prev,lining,rev=s<0)
        prev=lining
    # Dark inset at the root of the vents.
    for k in [0,16]:
        edge=[inside(row[k],.01 if k==0 else .99,i/6) for i,row in enumerate(panels[:6])]
        inner=[]
        for i,id in enumerate(edge):
            x,z,h=verts[id]
            inner.append(vertex((x*980,h*1000+6,-z*915),weights[id],(815 if k==0 else 977,657+i*24)))
        bridge(edge,inner,rev=(s<0)^(k==0))
