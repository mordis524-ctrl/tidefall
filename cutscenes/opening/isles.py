# more islands in the distance: python3 isles.py   pictures/6_islands_flow.png -> pictures/6_islands_many.png
import cv2,numpy as np,os
P='pictures/6_islands_flow.png' if os.path.exists('pictures/6_islands_flow.png') else 'isl.png'
I=cv2.imread(P);H,W=I.shape[:2];F=I.astype(np.float32)/255;HZ=183.;rng=np.random.default_rng(23)
SRC=[(428,280,654,354),(678,286,858,342),(256,338,444,438),(408,416,652,516),(720,438,852,492),(250,220,464,272),(803,226,1032,278),(460,224,540,250),(86,440,178,482),(34,216,160,248),(1026,200,1168,230),(853,320,1030,470)]
ROCK=[(563,648,624,702),(1088,470,1150,524),(944,438,1010,480),(1030,370,1064,408),(270,302,308,336),(512,520,560,546),(745,238,776,262)]
def cut(b):
    p=14;x0,y0,x1,y1=max(0,b[0]-p),max(0,b[1]-p),min(W,b[2]+p),min(H,b[3]+p);im=I[y0:y1,x0:x1];k=3
    big=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);m=np.zeros(big.shape[:2],np.uint8)
    cv2.grabCut(big,m,((b[0]-x0)*k,(b[1]-y0)*k,(b[2]-b[0])*k,(b[3]-b[1])*k),np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_RECT)
    a=((m==1)|(m==3)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(a);j=1+s[1:,4].argmax();a=(l==j).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    x,y,w,h=cv2.boundingRect(a);x2,y2=min(a.shape[1],x+w+6),min(a.shape[0],y+h+6);x,y=max(0,x-6),max(0,y-6)
    return big[y:y2,x:x2].astype(np.float32)/255,cv2.GaussianBlur(a[y:y2,x:x2].astype(np.float32),(0,0),1.6),w/k,(b[3]-HZ)
S=[cut(b) for b in SRC];R=[cut(b) for b in ROCK]
if __name__=='__main__':
    sh=np.full((900,1500,3),90,np.uint8);x=y=0;r=0
    for c,a,w,_ in S+R:
        c=(c*a[...,None]+.35*(1-a[...,None]))*255;c=cv2.resize(c,None,fx=.55,fy=.55)
        if x+c.shape[1]>1500:x=0;y+=r+4;r=0
        sh[y:y+c.shape[0],x:x+c.shape[1]]=c;x+=c.shape[1]+4;r=max(r,c.shape[0])
    cv2.imwrite('sprites.png',sh)
OCC=np.zeros((H,W),np.uint8)
for x0,y0,x1,y1 in [(30,215,165,248),(165,206,285,236),(410,212,462,228),(460,222,568,252),(212,245,252,270),(250,220,464,274),(515,150,835,204),(742,236,802,268),(803,226,1032,280),(1025,200,1170,230),(1180,200,1232,218),(1252,212,1314,228),(936,202,1022,222),(1185,232,1217,258),(1218,230,1344,264),(1030,245,1115,274),(1020,266,1344,372),(0,276,315,396),(425,280,656,356),(676,286,866,346),
  (110,248,218,276),(375,294,455,318),(575,276,668,300),(820,292,1005,335),(645,190,860,232),(192,276,268,296),(368,306,432,328),(250,336,446,440),(405,414,692,520),(718,436,880,496),(832,320,1080,476),(84,440,196,484),(210,390,255,414),(430,330,870,450),(0,455,110,520),(0,484,484,756),(1088,425,1344,756),(640,480,1344,756),(400,520,584,600)]: OCC[y0:y1,x0:x1]=1
out=F.copy();lst=[];tries=0
def spot(y,w,h,x):
    x0,x1,y0,y1=int(x-w/2-1),int(x+w/2+2),int(y-h-1),int(y+2)
    if x0<-w*.4 or x1>W+w*.4 or y0<HZ-6:return False
    q=OCC[max(0,y0):y1,max(0,x0):min(W,x1)]
    if q.size==0 or q.any():return False
    g=max(1,int((y-HZ)*.06));OCC[max(0,y0-g//2):y1+g//2,max(0,x0-g):min(W,x1+g)]=1;return True
# from, to, how many, widths in pictures points. The big ones look for their place first
want=[(212,243,34,(16,62)),(196,212,60,(9,46)),(188.5,196,85,(4,26)),(245,330,26,(9,52)),(330,440,8,(16,56)),(440,756,5,(14,24))]
FLAT=[0,1,3,4,5,6,7,8,9,10]
for a,b,n,(w0,w1) in want:
    got=0;last=None
    for w in np.sort(w0+(w1-w0)*rng.random(n)**2.1)[::-1]:
        for t in range(260):
            y=rng.uniform(a,b);dy=y-HZ;x=rng.uniform(-10,W+10)
            if last and t<60 and rng.random()<.4: x=last[0]+rng.normal(0,46);y=float(np.clip(last[1]+rng.normal(0,dy*.15),a,b));dy=y-HZ      # in groups
            rock=dy>26 and w<dy*.24 and rng.random()<.7 or a>400
            i=int(rng.integers(len(R))) if rock else int(rng.choice(FLAT));ww=w*(.55 if rock and a<400 else 1);c,al,_,d0=(R if rock else S)[i];ar=al.shape[0]/al.shape[1]
            if dy>110 and not rock and i in (5,6,7,9,10): continue
            h=max(1.4,ww*ar*(1 if rock else .66+.34*min(1,dy/d0)))
            if spot(y,ww,h,x): lst.append((y,x,ww,h,rock,i,rng.random()<.5));got+=1;last=(x,y);break
    print(a,b,got)
for y,x,w,h,rk,i,fl in sorted(lst):
    c,al,_,_=(R if rk else S)[i];c,al=(c[:,::-1],al[:,::-1]) if fl else (c,al)
    U=4;pw,ph=int(np.ceil(w))+4,int(np.ceil(h*1.6))+4;x0,y0=int(np.floor(x-w/2))-2,int(np.floor(y-h))-1
    M=np.array([[w/al.shape[1],0,x-w/2-x0],[0,h/al.shape[0],y-h-y0]],np.float32);big=M*U
    def wp(z,M2): return cv2.resize(cv2.warpAffine(z,M2,(pw*U,ph*U),flags=cv2.INTER_AREA,borderValue=0),(pw,ph),interpolation=cv2.INTER_AREA)
    sc=max(1,al.shape[1]/(w*U));k=(0,0)
    cc=cv2.GaussianBlur(c*al[...,None],k,max(.3,sc*.45));aa=cv2.GaussianBlur(al,k,max(.3,sc*.45))
    C=wp(cc,big);A=wp(aa,big);RM=np.array([[w/al.shape[1],0,x-w/2-x0],[0,-h*.55/al.shape[0],y-y0+h*.55-.3]],np.float32)*U;RA=wp(aa,RM);RC=wp(cc,RM)
    X0,X1,Y0,Y1=max(0,x0),min(W,x0+pw),max(0,y0),min(H,y0+ph)
    if X1<=X0 or Y1<=Y0:continue
    s=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0));bg=out[Y0:Y1,X0:X1];dy=y-HZ;hz=.10+.72*np.exp(-dy/58)
    wc=np.median(F[max(int(HZ)+5,Y0):Y1+3,X0:X1].reshape(-1,3),0) if Y1+3>HZ+5 else bg.reshape(-1,3).mean(0)
    tint=wc*np.array([.86,.87,.86]);bg=bg*(1-RA[s][...,None]*.30)+RC[s]*.30*.55+RA[s][...,None]*.30*.45*wc
    bg=bg*(1-A[s][...,None])+(C[s]*(1-hz)+A[s][...,None]*tint*hz);out[Y0:Y1,X0:X1]=bg
print('added',len(lst))
o=(out.clip(0,1)*255+.5).astype(np.uint8);cv2.imwrite(('pictures/' if os.path.isdir('pictures') else '')+'6_islands_many.png',o)
