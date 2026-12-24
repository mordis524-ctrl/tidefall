# A quick look at how she moves, without the game:  python3 peek.py <clip> [frames, e.g. 0,12,24]  -> $WK/peek_<clip>.jpg   (top row from the front, bottom row the game's camera)
import sys,os,numpy as np,look,clips,bk,ship
def rig():
    V,N,Fc,U,M,W=ship.gather();B=[n for n,_,_ in bk.BONES];w=np.zeros((len(V),len(B)))
    for b,l in W.items():
        for o,x in l: w[o:o+len(x),B.index(b)]+=x
    w/=w.sum(1)[:,None];C=np.where(M[:,None]==1,[[.42,.30,.62]],[[.62,.66,.74]]);c=np.full((len(V),3),.7);c[Fc.ravel()]=np.repeat(C,3,0);return V,Fc,w,B,c
def posed(R,D): V,Fc,w,B,c=R;return np.einsum('vb,bij,vj->vi',w,np.stack([D[n] for n in B]),np.c_[V,np.ones(len(V))],optimize=True)[:,:3]
if __name__=='__main__':
    R=rig()
    for name in sys.argv[1].split(','):
        c=bk.CLIPS[name];fs=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else np.linspace(0,c['n'],8).astype(int).tolist();fr=bk.solve(c);ship.reach(name,fr);top=[];low=[]
        for f in fs:
            X=posed(R,fr[f]);G=np.stack([X[:,0],X[:,2],-X[:,1]],1);G2=np.r_[G,[[-9,0,-9],[9,0,-9],[9,0,9],[-9,0,9]]];n=len(G);F2=np.r_[R[1],[[n,n+2,n+1],[n,n+3,n+2]]];C2=np.r_[R[4],np.full((4,3),.55)]
            top.append(look.shot(G2,F2,C2,20,8,(0,2.9,0),7.6,400)[0]);low.append(look.shot(G2,F2,C2,0,52,(0,1.9,.4),8.6,400)[0])
        look.sheet(top+low,len(fs),os.environ.get('WK','/tmp/sw/')+f'peek_{name}.jpg');print(name,fs)
