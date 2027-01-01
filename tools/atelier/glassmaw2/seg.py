import numpy as np,scipy.sparse as sp,scipy.sparse.csgraph as g,cv2
d=np.load('hi.npz');k=np.load('hi_col.npz');V=d['v'].astype(float);c=k['c'].astype(float);ro=k['o'][:,1];w=d['w'];nw=w.max()+1
P=V[d['f']];T=w[d['t']];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
cnt=np.bincount(w);C=np.stack([np.bincount(w,c[:,i])/cnt for i in range(3)],1)
i=np.r_[T[:,0],T[:,1],T[:,2]];j=np.r_[T[:,1],T[:,2],T[:,0]];A=sp.coo_matrix((np.ones(len(i)),(i,j)),shape=(nw,nw)).tocsr();A=((A+A.T)>0).astype(float);R=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
h=cv2.cvtColor((C[None]).astype('f4'),cv2.COLOR_RGB2HSV)[0];H,S,B=h.T   # H 0..360
def smooth(m,n):
    m=m.astype(float)
    for _ in range(n): m=.5*m+.5*(R@m)
    return m
def parts(m,least=0):
    q=np.where(m)[0];n,l=g.connected_components(A[q][:,q],directed=False);c=np.bincount(l);o=np.argsort(-c);return [q[l==a] for a in o if c[a]>least]
