# shot 11, the home island: python3 island.py [look i j k ...]   reads the pictures filmed by island_film.mjs (folder RAW, default /tmp/w/raw), writes 11_island_fx.avi (or /tmp/w/11_*.png)
# The game's own picture gets the soft brush of the opening: strong while it takes over from the ship, light at the lighthouse, so shot 12 can go on in the real game
import cv2,numpy as np,sys,os,json
RAW=os.environ.get('RAW','/tmp/w/raw');N=222;W,H=1280,720;K=json.load(open('island_keys.json'))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
S=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def tex(h,w,b,o,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);t=0
    for i in range(o): z=r.random((int(b*2**i*h/w)+3,int(b*2**i)+3)).astype(np.float32);a+=cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)*.55**i;t+=.55**i
    a/=t;return (a-a.mean())/a.std()
T=tex(300,2400,14,5,7);T2=tex(300,2400,30,4,8);PAPER=tex(H,W,90,3,9)                 # the mist is the one of shot 10
def cam(t):                                                                          # the same soft line through the keys as in island_film.mjs
    k=K['cam'];i=1
    while i<len(k)-1 and t>k[i][0]: i+=1
    a,b=k[i-1],k[i];p=k[i-2] if i>1 else None;n=k[i+1] if i<len(k)-1 else None;h=b[0]-a[0];u=(t-a[0])/h;o=[]
    for j in range(1,len(a)):
        m0=((b[j]-a[j])/h*(a[0]-p[0])+(a[j]-p[j])/(a[0]-p[0])*h)/(b[0]-p[0]) if p else 0;m1=((n[j]-b[j])/(n[0]-b[0])*h+(b[j]-a[j])/h*(n[0]-b[0]))/(n[0]-a[0]) if n else 0
        o.append((2*u**3-3*u*u+1)*a[j]+(u**3-2*u*u+u)*h*m0+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*m1)
    return o                                                                         # meters out, meters aside, height, yaw, pitch, lens
def brush(a,r):                                                                      # Kuwahara: every point takes the calmest of the corners around it, weighted softly. Flat dabs, clear edges
    a=a.astype(np.float32);g=a@np.array([.114,.587,.299],np.float32);k=(r+1,r+1);num=0;den=0
    for ax in (0,r):
        for ay in (0,r):
            m=cv2.boxFilter(a,-1,k,anchor=(ax,ay),borderType=cv2.BORDER_REFLECT_101);q=cv2.boxFilter(g,-1,k,anchor=(ax,ay),borderType=cv2.BORDER_REFLECT_101);v=np.maximum(cv2.boxFilter(g*g,-1,k,anchor=(ax,ay),borderType=cv2.BORDER_REFLECT_101)-q*q,0);w=1/(4+v)**3;num=num+m*w[...,None];den=den+w
    return num/den[...,None]
def frame(i):
    t=i/24;a=cv2.imread(f'{RAW}/{i:04d}.png');s,o_,y_,yaw,pitch,fov=cam(t);f=H/2/np.tan(np.radians(fov/2));hor=H/2+f*np.tan(np.radians(pitch));lx=W/2+f*np.tan(np.radians(yaw));e=1-S(.6,4.2,t)
    p=.22+.5*(1-S(2.5,7.5,t));b=brush(a,3)
    small=lambda q:cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
    A,B=small(a),small(b);o=A*(1-p)+B*p
    # the sea of shot 10 is a little greener
    if e>0:
        sea=S(hor+4,hor+40,yy)*S(-12,40,o[...,0]-o[...,2]);o+=(sea*e)[...,None]*np.array([-3,19,9],np.float32)
        o+=PAPER[...,None]*1.1*e
        # its mist, low in front of the island, blown away while we come closer
        gone=1-S(.5,3.4,t);z=f/1045*290/s;X=(xx-lx)/z+935;Y=(yy-hor)/z+272
        n1=cv2.remap(T,((X*.9+t*11+94)%2399).astype(np.float32),((Y-120)*1.1).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101);n2=cv2.remap(T2,((X*1.1-t*7+840)%2399).astype(np.float32),((Y-120)*1.1).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
        m=S(-.5+1.6*(1-gone),1.7+1.2*(1-gone),n1*.7+n2*.45+.2);band=np.exp(-((Y-(277+6*n1))/27)**2)*np.exp(-(np.abs(X-935)/290)**4);hi=np.exp(-((Y-(222+14*n2))/30)**2)*np.exp(-((X-935)/170)**2)
        q=np.clip(band*m*.95+hi*m*.62,0,.9)*min(1,gone*1.5);o=o*(1-q[...,None])+np.array([205,228,247],np.float32)*q[...,None]
    # a soft glow of the morning around everything bright, as in the paintings
    l=S(150,250,o.mean(2))[...,None]*o;o=255-(255-o)*(1-blur(l,14)/255*(.10+.06*e))
    return o.clip(0,255).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='look':
        for i in map(int,sys.argv[2:]): cv2.imwrite(f'/tmp/w/11_{i:03d}.png',frame(i))
    else:
        vw=cv2.VideoWriter('11_island_fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
        for i in range(N): o=frame(i);vw.write(o)
        vw.release();cv2.imwrite('11_island_end.png',o)
