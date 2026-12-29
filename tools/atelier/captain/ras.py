# small fast renderer: numba
import numpy as np, numba as nb
@nb.njit(cache=True)
def ras(X,Y,Z,F,UV,NN,T,W,H,L):
    zb=np.full((H,W),-1e9);C=np.full((H,W,3),.42);th,tw=T.shape[:2]
    for i in range(len(F)):
        a,b,c=F[i];x0,x1,x2=X[a],X[b],X[c];y0,y1,y2=Y[a],Y[b],Y[c]
        d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
        if abs(d)<1e-9: continue
        for y in range(max(int(min(y0,y1,y2)),0),min(int(max(y0,y1,y2))+2,H)):
            for x in range(max(int(min(x0,x1,x2)),0),min(int(max(x0,x1,x2))+2,W)):
                p=((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/d;q=((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/d;r=1-p-q
                if p<-1e-5 or q<-1e-5 or r<-1e-5: continue
                z=p*Z[a]+q*Z[b]+r*Z[c]
                if z<=zb[y,x]: continue
                zb[y,x]=z;n=p*NN[a]+q*NN[b]+r*NN[c];n/=np.sqrt((n*n).sum())+1e-9;s=n@L;l=.62+.5*max(s,0.) if n[2]>0 else .62+.5*max(-s,0.)
                u=(p*UV[a,0]+q*UV[b,0]+r*UV[c,0])%1.;v=(p*UV[a,1]+q*UV[b,1]+r*UV[c,1])%1.;t=T[min(int(v*th),th-1),min(int(u*tw),tw-1)]
                for k in range(3): C[y,x,k]=min(t[k]*l,1.)
    return C
def view(P,N,U,F,T,yaw=0,pitch=0,S=800,W=700,H=900,c=(0,0,0)):
    a,b=np.cos(yaw),np.sin(yaw);R=np.array([[a,0,-b],[0,1,0],[b,0,a]]);a,b=np.cos(pitch),np.sin(pitch);R=np.array([[1,0,0],[0,a,-b],[0,b,a]])@R
    p=(P-np.array(c))@R.T;n=N@R.T;L=np.array([.35,.55,.76])
    return (ras(W/2+p[:,0]*S,H/2-p[:,1]*S,p[:,2],F,U,n,T,W,H,L)*255).astype(np.uint8)
