import sys
from common import *
m,img=load_glb(sys.argv[1] if len(sys.argv)>1 else '../nolan_meshy_locked.glb')
v=m['v']; v[:,1]-=v[:,1].min(); H=v[:,1].max(); v/=H   # 1 tall, soles at 0
v[:,0]-=0; 
u,inv=np.unique(np.round(v,6),axis=0,return_inverse=True); inv=inv.ravel()
T=inv[m['t']]
np.savez('hi.npz',v=v,n=m['n'],uv=m['uv'],t=m['t'],weld=inv,u=u)
for i,name in ((0,'tex'),(1,'mr'),(2,'nor')): 
    im=img(i); im.convert('RGB').save(f'src/{name}.png'); print(name,im.size)
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
nw=len(u); A=sp.coo_matrix((np.ones(len(T)*3),(np.r_[T[:,0],T[:,1],T[:,2]],np.r_[T[:,1],T[:,2],T[:,0]])),(nw,nw))
k,lab=connected_components(A,directed=False); s=np.bincount(lab[T[:,0]],minlength=k); o=np.argsort(s)[::-1]
print('welded',nw,'parts',k,[int(s[i]) for i in o[:12]], 'H',H)
