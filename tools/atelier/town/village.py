import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from commons import *

def bloom(x,y,z,r,k='rose'):
    ball(x,y,z,.85*r,.312*r,r,'green',7,4)
    for i in range(5):
        a=tau*i/5
        flower(x+.63*r*cos(a),y+r*.241,z+.622*r*sin(a),r*.522,k)
    flower(x,y+r*.442,z,.616*r,k)

def grain(x,y,z,length,k='cedar',side=0):
    for j in [-1,1]:
        path=[]
        for u in range(6):
            a=(u/5-.5)*length
            b=j*.036+.018*cos(u*2+j*.566)
            path.append((x+a,y+(0 if side else b),z+(b if side else 0),.012 if 0<u<5 else .001))
        sweep(path,k,4,light=.287 if j==1 else .613)

def stone(x,y,z,w,h,d,v=.44,twist=0):
    box((x,y,z),(w,h,d),'stone',min(h*.231,.109),(0,twist,0),v=v)

def cap(x,y,z,r=.142):
    turn([(0,r*.87,.39),(.052,r,.766),(.104,r*.891,.592),(.299,r*.067,.973)],'brass',8,(x,y,z),sm=False)

def sprig(x,z,r=.227):
    patch(x,z,r)
    flower(x+.072,r*.764,z,r*.539)
