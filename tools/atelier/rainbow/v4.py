import numpy as np,sys,parts
from rend import *
def full(n):
    d=np.load(f'{n}_low1.npz');M=[[d['v'],d['n'],d['uv'],d['t']]];ch=parts.chassis(n);wh=parts.wheel(n)
    for f in np.load(f'{n}_feet.npy',allow_pickle=True):
        A=np.stack([f['la'],[0,1,0],f['dr']],1);s0=f['C'][:,0].mean();O=f['o']*[1,0,1]+f['dr']*s0
        (V,T),N,U=ch;M.append([V@A.T+O,N@A.T,U,T])
        for i in range(4):
            (V,T),N,U,*_=wh;M.append([(V+[0,parts.R0[n],(i-1.5)*parts.GAP[n]])@A.T+O,N@A.T,U,T])
    b=0;out=[[],[],[],[]]
    for V,N,U,T in M:
        for o,a in zip(out,(V,N,U,T+b)): o.append(a)
        b+=len(V)
    return [np.vstack(o) for o in out]
if __name__=='__main__':
    n=sys.argv[1];V,N,U,T=full(n);print('total tris',len(T));H=(0,1.33,.65)
    C={'a':[(45,10,(0,.95,0),2.1),(-45,8,(0,.95,0),2.1),(90,0,H,.8),(-20,-5,H,.8),(130,-5,(.15,.15,.35),.55),(180,15,(0,1.1,-.2),1.5)],'e':[(75,0,(.12,1.38,.7),.3),(-60,0,(-.02,1.38,.7),.3),(0,0,(.06,1.3,.8),.45)]}[sys.argv[2] if len(sys.argv)>2 else 'a']
    rend([dict(v=V,t=T,uv=U,n=N,tex=f'{n}_color.png',ntex=f'{n}_normal.png')],C,f'v4_{n}.png',w=640,h=640,samples=10,cols=3)
