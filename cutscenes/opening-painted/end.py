# shots 8 to 11 of the first opening, cut and sped up to fit her voice: python3 end.py   -> /tmp/w/end.avi (from T8 to the end)
import cv2,numpy as np
from scipy.interpolate import PchipInterpolator as PC
from times import *
D='../opening/parts/'
def load(n):
    c=cv2.VideoCapture(n if n[0]=='/' else D+n);o=[]
    while 1:
        ok,f=c.read()
        if not ok: return o
        o.append(f)
MAP={8:PC([0,3.28,10],[0,3.17,9.9]),9:PC([0,.55,1.05,2.4,4.0,4.9],[0,.62,1.25,3.1,5.25,6.1]),10:PC([0,8.5],[.05,8.45]),11:PC([0,1,7.2,8.45,20],[0,1.1,8.2,9.2,20.75])}   # seconds of the new shot -> seconds of the old one
if __name__=='__main__':
    V={8:load('/tmp/w/8_giant_clean.avi'),9:load('9_ruin.mp4'),10:load('10_ship.mp4'),11:load('11_island.mp4')};ST={8:T8,9:T9,10:T10,11:T11};FD={8:0,9:.5,10:.55,11:.7}
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);yy,xx=np.mgrid[0:720,0:1280].astype(np.float32)
    def pic(s,t):
        j=float(np.clip(MAP[s](t-ST[s])*24,0,len(V[s])-1));a=int(j);u=j-a;A=V[s][a]
        if u<.04: return A.astype(np.float32)
        B=V[s][min(a+1,len(V[s])-1)]
        if u>.96: return B.astype(np.float32)
        ga,gb=[cv2.cvtColor(q,cv2.COLOR_BGR2GRAY) for q in (A,B)];f,b=dis.calc(ga,gb,None),dis.calc(gb,ga,None)      # a picture in between, along the movement
        r=lambda I,F,k:cv2.remap(I,xx+F[...,0]*k,yy+F[...,1]*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        return r(A,b,u)*(1-u)+r(B,f,1-u)*u
    vw=cv2.VideoWriter('/tmp/w/end.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(1280,720))
    for i in range(int(round(T8*24)),int((T11+8.5)*24)):
        t=i/24;o=None
        for s in (8,9,10,11):
            if t<ST[s]-.03 or (s<11 and t>=ST[s+1]+FD[s+1]): continue
            p=pic(s,t);o=p if o is None else o*(1-(k:=np.clip((t-ST[s])/max(FD[s],.01),0,1)))+p*k
        vw.write(np.clip(o+.5,0,255).astype(np.uint8))
    vw.release()
