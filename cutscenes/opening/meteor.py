import cv2,numpy as np
c=cv2.VideoCapture('clips/5_meteor.mp4');F=[]
while 1:
    ok,x=c.read()
    if not ok:break
    F.append(x)
H,W=F[0].shape[:2]
# fall: starts at normal speed and gets faster. The pop where the rock vanishes (120 to 126) is left out
idx=[];p=0.
while p<119.5: idx.append(int(round(p)));p+=1.05+.62*(p/119)**1.6
hit=len(idx);p=127.
while p<191: idx.append(int(round(p)));p+=1.25+.7*((p-127)/64)
end=len(idx);idx+=[191]*8;N=len(idx);print(N,N/24,'hit at',hit/24)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rng=np.random.default_rng(3)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
O=np.array([.12,.48,1],np.float32);Y=np.array([.45,.82,1],np.float32);IX,IY=716,412
S=[];D=[];vw=cv2.VideoWriter('/tmp/s5fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
dx,dy=.79,.61
for i,k in enumerate(idx):
    im=F[k].astype(np.float32)/255;add=np.zeros_like(im);sx=sy=0;z=1.018
    if i<hit:
        u=k/119;cx,cy=450+280*u,206+216*u;r=np.hypot(xx-cx,yy-cy);fl=1+.07*np.sin(i*1.9)+.05*np.sin(i*3.3)
        add+=(np.exp(-r/120)*.20+np.exp(-r/330)*(.07+.13*u))[...,None]*O*fl
        lit=np.exp(-np.hypot((xx-cx)/1.6,yy-cy-90)/230)*np.clip((yy-250)/140,0,1)*(.25+.75*u);im=im*(1+lit[...,None]*np.array([.12,.45,.75],np.float32))
        for _ in range(3): S.append([cx+rng.normal(0,45),cy+rng.normal(0,45),-dx*rng.uniform(2,6)+rng.normal(0,1.2),-dy*rng.uniform(2,6)+rng.normal(0,1.2),rng.uniform(.8,2.3),rng.integers(14,34),0])
        a=.3+2.6*u**2.5;sx,sy=rng.normal(0,a),rng.normal(0,a)
    else:
        j=i-hit;t=j/24
        if j==0:
            for _ in range(150):
                an=rng.uniform(np.pi*1.02,np.pi*1.98);v=rng.uniform(5,19);D.append([IX,IY,np.cos(an)*v*1.25,np.sin(an)*v,rng.uniform(1.0,3.0),rng.integers(26,60),0])
        a=17*np.exp(-t*2.3)+5;sx,sy=rng.normal(0,a),rng.normal(0,a);z=1.05
        r=np.hypot(xx-IX,yy-IY);add+=(np.exp(-r/300)*.42*np.exp(-t*.6))[...,None]*Y
        ring=np.exp(-((np.hypot((xx-IX),(yy-IY-40)*2.6)-90-1050*t**1.15)/26)**2)*np.exp(-t*1.1)*.4*np.clip((yy-235)/70,0,1);add+=ring[...,None]*Y
    m=np.zeros((H,W),np.float32)
    for L,gv in ((S,.05),(D,.34)):
        for q in L:
            ox,oy=q[0],q[1];q[0]+=q[2];q[1]+=q[3];q[3]+=gv;q[2]*=.985;q[6]+=1
            f=max(0,1-q[6]/q[5])**.7;cv2.line(m,(int(ox*16),int(oy*16)),(int(q[0]*16),int(q[1]*16)),float(f),max(1,int(round(q[4]))),cv2.LINE_AA,4)
        L[:]=[q for q in L if q[6]<q[5]]
    add+=(m*1.1+blur(m,4)*1.5)[...,None]*np.array([.22,.6,1],np.float32)
    o=1-(1-im.clip(0,1))*(1-add.clip(0,1))
    M=np.array([[z,0,W/2*(1-z)+np.clip(sx,-(z-1)*W/2,(z-1)*W/2)],[0,z,H/2*(1-z)+np.clip(sy,-(z-1)*H/2,(z-1)*H/2)]],np.float32)
    o=cv2.warpAffine(o,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if i>=hit:
        j=i-hit;fsh=[1,.92,.62,.36,.18,.08][j] if j<6 else 0
        w=max(fsh,np.clip((i-(end-14))/13,0,1)**1.7);o=o*(1-w)+w*np.array([.97,1,1],np.float32)
    vw.write((o.clip(0,1)*255+.5).astype(np.uint8))
vw.release();print(hit)
