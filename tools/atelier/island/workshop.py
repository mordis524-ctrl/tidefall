import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from island import *
from pack import pack

ramps.update({
 'brick':'30102e 64172f 992533 c8382b ed6537 ffbd69',
 'wrought':'0d0c24 1a1532 2b2444 443d62 686286 aaa8c1',
 'slate':'151437 272557 313f82 4567a3 719fce d9e5ef',
 'ivory':'51213b 8b4f47 bb7961 deab7c f5d7a4 fff3ca',
 'wine':'230e32 510f2e 811331 a91b35 d73539 ff8b5d',
 'brass':'391534 763034 a35621 d58834 f4b652 ffe3a2'
})
def build(name,stand,blocks,length=None,motion=None):
    deliver(name,stand,blocks,{'idle':(length,True)} if length else None,motion)
    if glow or length:pack(OUT/'island'/(name+'.glb'),glow,rigid=bool(length))

def rim(x,y,z,r,h,k='brass',n=10):
    turn([(-h/2,.94*r,.21),(-.26*h,r,.44),(.25*h,r,.7),(.5*h,.938*r,.9)],k,n,(x,y,z))

def slab(at,d,k='cedar',v=.53,rot=(0,0,0)):
    # Square-edged beams with a high worn arris.
    a,b,c=[t*.5 for t in d]
    e=min(a,b,c,.09)*.43
    mat=Euler(rot).to_matrix()
    rows=[]
    for h,t,l in [(-b,0,-.22),(b-e,0,.021),(b,e,.234)]:
        rows.append([(tuple(Vector(at)+mat@Vector(((a-t)*u,h,(c-t)*w))),v+l-.08*u,.5+.39*u)
                     for u,w in [(-1,1),(1,1),(1,-1),(-1,-1)]])
    loft(rows,k,False)

def upright(x,z,h,k='cedar',r=.159):
    turn([(0,r*1.46,.21),(.32,r*1.37,.32),(.58,r,.52),(h-.413,r*.84,.63),(h-.08,r*1.52,.47),(h,r*1.33,.72)],k,8,(x,0,z))
    for y,radius in [(.35,1.51),(h-.2,1.43)]:
        rim(x,y,z,r*radius,.11,n=8)

def fern(x,y,z,r):
    for j in range(6):
        a=j*2.4
        sweep([(x,y,z,.023),(x+.5*r*sin(a),y+.58*r,z+.5*r*cos(a),.223*r),
               (x+r*sin(a),y+r*(.763+.318*cos(3*j)),z+r*cos(a),.004)],'green' if j%2 else 'lagoon',5,.47)

def gems(x,y,z,r,h,k,lean=0):
    rows=[]
    for u,w,v in [(0,.7,.16),(.16,1,.45),(.727,.93,.6),(1,.015,.95)]:
        rows.append([((x+r*w*sin(a)+lean*u,y+u*h,z+r*w*cos(a)),v+.116*cos(a*3)+.07*sin(a),u)
                     for a in np.arange(6)*tau/6])
    loft(rows,k,False)
