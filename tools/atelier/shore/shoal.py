import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

def eye(x,y,z,r,iris='gold',angry=False):
    s=1 if x>0 else -1
    ball(x,y,z,r*1.19,r*1.06,r*.86,'depth',12,6,.24)
    ball(x+s*.105*r,y,z+r*.24,r,r*.956,.78*r,iris,12,6,.58)
    ball(x+s*.14*r,y+.011*r,z+r*.48,.68*r,.77*r,.64*r,'depth',10,6,.08)
    ball(x-.162*r,y+.343*r,z+1.045*r,.258*r,.27*r,.157*r,'cream',7,4,.94)
    if angry:
        sweep([(x+s*r*i,y+r*(.81+.53*i),z+r*.614,r*d) for i,d in [(-1.25,.13),(-.9,.38),(.16,.36),(1.37,.063)]],'depth',7)

def leaf(x,y,z,a,r,k='green'):
    sweep([(x,y,z,.017),(x+.51*r*sin(a),y+r*.39,z+.51*r*cos(a),.277*r),
           (x+r*sin(a),y+.71*r,z+r*cos(a),.003)],k,6,.52)

def bell(t):
    return sin(pi*t)**2
