# the giant's face stays clean: python3 giant_clean.py [look]   -> /tmp/w/8_giant_clean.avi
# In Flow's video birds fly over his face and melt into his eye, nostril and mouth. Picture J0 is clean: that head is put over every later picture, moved exactly the way his head moves. The birds now fly behind him.
import cv2,numpy as np,sys
from scipy.ndimage import gaussian_filter1d
from end import load
G=load('8_giant.mp4');J0=107;T=G[J0].astype(np.float32)/255;H,W=T.shape[:2];X0,Y0,X1,Y1=860,150,1120,380
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s);gr=lambda f:blur(cv2.cvtColor(f.astype(np.float32),cv2.COLOR_BGR2GRAY),1.6)[Y0:Y1,X0:X1]
POLY=np.array([(938,238),(958,231),(976,233),(988,237),(996,245),(1002,260),(1015,273),(1025,283),(1027,294),(1023,303),(1013,308),(996,305),(972,298),(938,295)],np.float32)
m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[(POLY*8).astype(np.int32)],1,cv2.LINE_8,3)
track=cv2.dilate(m,np.ones((9,9),np.uint8))[Y0:Y1,X0:X1]*255
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);al=blur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))).astype(np.float32),1.6);al*=np.clip((xx-926)/26,0,1)          # soft into the neck
t0=gr(T);P=[];M=np.eye(2,3,dtype=np.float32)
for j in range(J0,len(G)):
    g=gr(G[j]/255.)
    try: _,M=cv2.findTransformECC(t0,g,M.copy(),cv2.MOTION_EUCLIDEAN,(3,200,1e-7),track,5)
    except cv2.error as e: print('kept',j)
    P.append([M[0,2],M[1,2],np.arctan2(M[1,0],M[0,0])])
P=np.array(P);raw=P.copy()
from scipy.signal import medfilt
P=np.stack([gaussian_filter1d(medfilt(P[:,k],9),2.5) for k in range(3)],1);P-=P[0]*np.exp(-np.arange(len(P))/6)[:,None]
print('largest step between two pictures',np.abs(np.diff(P,axis=0)).max(0),'moves in all',P[-1]);OUT=[f for f in G[:J0]]
for k,j in enumerate(range(J0,len(G))):
    a=P[k,2];M=np.float32([[np.cos(a),-np.sin(a),P[k,0]],[np.sin(a),np.cos(a),P[k,1]]]);S=np.float32([[1,0,X0],[0,1,Y0]])
    A=np.vstack([M,[0,0,1]]);B=np.array([[1,0,X0],[0,1,Y0],[0,0,1.]]);F=(B@A@np.linalg.inv(B))[:2].astype(np.float32)
    w=cv2.warpAffine(T,F,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);q=cv2.warpAffine(al,F,(W,H),flags=cv2.INTER_LINEAR);f=G[j].astype(np.float32)/255
    ma=q+1e-3;lo=lambda a:blur(a*ma[...,None],16)/blur(ma,16)[...,None];gain=np.clip((lo(f)+.02)/(lo(w)+.02),.85,1.18);w=w*gain                  # the light of that moment
    q=q*min(1,(k+1)/5);OUT.append(((f*(1-q[...,None])+w*q[...,None]).clip(0,1)*255+.5).astype(np.uint8))
if 'look' in sys.argv:
    t=[]
    for j in range(107,155): c=cv2.resize(OUT[j][205:325,920:1070],None,fx=2.4,fy=2.4,interpolation=cv2.INTER_CUBIC);cv2.putText(c,str(j),(4,20),0,.6,(0,0,255),2);t.append(c)
    cv2.imwrite('/tmp/w/g/eye2.jpg',np.vstack([np.hstack(t[r*6:r*6+6]) for r in range(8)]));cv2.imwrite('/tmp/w/g/full3.jpg',OUT[135])
vw=cv2.VideoWriter('/tmp/w/8_giant_clean.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
for f in OUT: vw.write(f)
vw.release()
