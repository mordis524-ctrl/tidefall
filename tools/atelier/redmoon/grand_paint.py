"""The painted pictures every Stairwater landmark shares. Run: python3 tools/atelier/redmoon/grand_paint.py
Writes assets/models/blender/redmoon/tex/grand_*.webp. All tile, except the flower and glow sheets (cells).
No outlines, no grey: shadows go to plum and wine, lights go to peach and cream (docs/LOOK_STANDARD.md)."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/redmoon/tex'

PREFIX='grand_'
def rgb(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)/255
def ramp(v,cols):
    c=np.array([rgb(x) for x in cols]);t=np.linspace(0,1,len(c));v=np.clip(v,0,1)
    return np.stack([np.interp(v,t,c[:,i]) for i in range(3)],-1).astype(np.float32)
def noise(h,w,sy,sx,seed,ang=0):
    """Soft noise that tiles. sy, sx = blob size in pixels; ang turns the strokes."""
    r=np.random.default_rng(seed).standard_normal((h,w))
    fy=np.fft.fftfreq(h)[:,None];fx=np.fft.fftfreq(w)[None]
    c,s=np.cos(ang),np.sin(ang);u=fx*c+fy*s;v=-fx*s+fy*c
    k=np.exp(-2*np.pi**2*((u*sx)**2+(v*sy)**2)*.5)
    n=np.fft.ifft2(np.fft.fft2(r)*k).real
    return (n/n.std()).astype(np.float32)
def strokes(h,w,seed,ang=.5,size=1.):
    """Overlapping brush dabs: a few directions, sharpened so each dab has an edge."""
    a=noise(h,w,3*size,22*size,seed,ang);b=noise(h,w,5*size,34*size,seed+1,ang-.5);c=noise(h,w,2*size,12*size,seed+2,ang+.35)
    return np.tanh(a*1.3)*.5+np.tanh(b*1.4)*.35+np.tanh(c)*.2
def save(name,a,q=86,alpha=None):
    OUT.mkdir(parents=True,exist_ok=True)
    x=(np.clip(a,0,1)*255+.5).astype('u1')
    if alpha is not None:x=np.dstack([x,(np.clip(alpha,0,1)*255).astype('u1')])
    p=OUT/f'{PREFIX}{name}.webp';Image.fromarray(x).save(p,quality=q,method=6,exact=True);print(p.name,x.shape,p.stat().st_size)

STONES=[('8f5140 c07f50 e0a968 f3cd8d fbe5b4',.36),('8a4a45 b9704f dc9668 f2bd85 fadcab',.2),('94603f c8934f e8bd70 f8dc9c fff0c4',.22),
        ('7d4348 a9614e cd8759 e8ae76 f8d6a2',.12),('86505a b57a6c d9a283 f0c9a0 fbe6c4',.1)]
def stone(n=1024,rows=10,seed=4,name='stone'):
    """Honey ashlar, 5 m across. Every block has its own tone, a lit top left lip and a soft plum joint."""
    rng=np.random.default_rng(seed);img=np.zeros((n,n,3),np.float32)
    yy,xx=np.mgrid[:n,:n].astype(np.float32)
    wob=noise(n,n,26,26,seed+3)*3.2;wob2=noise(n,n,26,26,seed+4)*3.2
    br=strokes(n,n,seed+7,.45,1.3);fine=strokes(n,n,seed+17,1.2,.55);blot=noise(n,n,46,60,seed+9)
    hs=rng.uniform(.75,1.3,rows);ys=np.concatenate([[0],np.cumsum(hs/hs.sum()*n)])
    probs=np.array([p for _,p in STONES]);probs/=probs.sum()
    joint=ramp(.5+.22*blot,['4d2740','70394a','8f5150'])
    img[:]=joint
    for r in range(rows):
        y0,y1=ys[r],ys[r+1];h=y1-y0;k=rng.integers(5,8);ws=rng.uniform(.6,1.5,k);xs=np.concatenate([[0],np.cumsum(ws/ws.sum()*n)])+rng.uniform(0,n)
        for i in range(k):
            w=xs[i+1]-xs[i];X=(xx-xs[i]+wob)%n;Y=yy-y0+wob2
            iy=slice(max(0,int(y0)-12),min(n,int(y1)+12));X=X[iy];Y=Y[iy]
            Xc=np.where(X>n-14,X-n,X);cr=17
            dx=np.minimum(Xc,w-Xc);dy=np.minimum(Y,h-Y)
            qx,qy=np.maximum(cr-dx,0),np.maximum(cr-dy,0)
            d=np.where((qx>0)&(qy>0),cr-np.hypot(qx,qy),np.minimum(dx,dy))-3.4
            m=np.clip(d/2.2,0,1)
            cols=STONES[rng.choice(len(STONES),p=probs)][0].split()
            tone=.56+rng.normal(0,.085)
            u,v=np.clip(Xc/w,0,1),np.clip(Y/h,0,1)
            val=tone+.13*(.5-v)+.05*(.5-u)+.075*br[iy]+.03*fine[iy]+.045*blot[iy]
            lip=np.exp(-(np.maximum(d,0)/6.5)**2)
            val+=lip*(.2*np.clip(1.15-v*2.1,-.9,1)+.08*np.clip(.6-u*2,-.6,.6))
            c=ramp(val,cols)
            img[iy]=img[iy]*(1-m[...,None])+c*m[...,None]
    # a few chips and moss dabs keep it from looking printed
    ch=np.clip(noise(n,n,7,11,seed+30)-2.25,0,1)*1.6
    img=img*(1-ch[...,None]*.45)+rgb('a35d50')*ch[...,None]*.45
    save(name,img,84)

def trim(n=512,seed=40):
    """Pale carved stone with no joints: corner blocks, arches, cornices."""
    v=.6+.09*strokes(n,n,seed,.6,1.3)+.05*noise(n,n,40,40,seed+4)+.03*strokes(n,n,seed+8,-.6,.6)
    save('trim',ramp(v,['8a4f4c','bd7a58','e0a56c','f4cd8c','fde4b0','fff4d6']))

def roof(n=512,seed=60):
    """Barrel tiles, 2 m across: 7 columns, 5 rows."""
    rng=np.random.default_rng(seed);C,R=7,5;yy,xx=np.mgrid[:n,:n].astype(np.float32)
    wob=noise(n,n,18,18,seed)*2.2
    cx=(xx+wob)/n*C;ry=(yy+noise(n,n,14,30,seed+1)*2.5)/n*R;ci=np.floor(cx).astype(int)%C
    ry=(ry+(ci%2)*.13+np.array(rng.uniform(-.05,.05,C))[ci])%R
    ri=np.floor(ry).astype(int)%R;u=cx%1;v=ry%1
    tone=rng.normal(0,.075,(R,C))[ri,ci]
    br=strokes(n,n,seed+5,1.45,.9)
    val=.62+tone+.2*np.sin(np.clip((u-.03)/.78,0,1)*np.pi)-.17*u-.1+.08*br+.12*v
    val-=.55*np.exp(-((1-u)/.09)**2)+.55*np.exp(-(u/.05)**2)*.5
    val+=.16*np.exp(-((v-.93)/.05)**2);val-=.5*np.exp(-(v/.1)**2)
    hot=ramp(val,['3e1230','74233a','b34432','de6d3a','f59a55','ffcf8c'])
    pink=ramp(val,['431434','752445','ad4450','d8705a','f0a172','ffd3a0'])
    pick=(rng.random((R,C))<.26)[ri,ci]
    save('roof',np.where(pick[...,None],pink,hot))

def wood(n=256,seed=80):
    yy,xx=np.mgrid[:n,:n].astype(np.float32);k=4;w=n/k;i=(xx//w).astype(int)
    t=np.random.default_rng(seed).normal(0,.08,k)[i];u=(xx%w)/w
    v=.5+t+.12*noise(n,n,40,2.2,seed)+.07*noise(n,n,60,5,seed+1)-.4*np.exp(-(u/.05)**2)-.3*np.exp(-((1-u)/.05)**2)+.12*np.exp(-((u-.14)/.07)**2)
    save('wood',ramp(v,['2a1330','55243a','8a3f39','b8653f','dd9554','f8c884']))

def brass(n=256,seed=90):
    v=.56+.12*strokes(n,n,seed,.2,1.1)+.07*noise(n,n,30,30,seed+2)
    save('brass',ramp(v,['4a1c38','8a3a2c','c06a1c','e8941e','ffbe3c','ffe48c']))

def cloth(n=512,seed=100):
    """Left half: a wine banner, gold hem, a bell over a wave. Right half: wine and cream awning stripes."""
    yy,xx=np.mgrid[:n,:n].astype(np.float32);h=n//2
    v=.5+.1*strokes(n,n,seed,1.5,1)+.09*np.sin(xx/n*2*np.pi*6+noise(n,n,60,20,seed+2)*.6)
    wine=ramp(v,['330a2c','5e0f35','941a3a','c42f42','e85a50','ff9a76'])
    cream=ramp(v+.12,['8a4a50','c98568','eebd88','fde3b4','fff4d8'])
    gold=ramp(v+.05,['6b2c35','b8652f','eba53d','ffd670','fff3bd'])
    S=4;im=Image.new('L',(h*S,n*S),0);d=ImageDraw.Draw(im);q=h*S
    def P(pts):return [(x*q,y*q) for x,y in pts]
    b=[(.5+.0,.5)]
    prof=[(.045,.56),(.06,.62),(.14,.67),(.18,.78),(.195,.93),(.25,1.05),(.29,1.12)]
    d.polygon(P([(.5-x,y) for x,y in prof]+[(.5+x,y) for x,y in prof[::-1]]),fill=255)
    d.ellipse([(.5-.06)*q,.47*q,(.5+.06)*q,.59*q],outline=255,width=int(.022*q))
    d.ellipse([(.5-.055)*q,1.11*q,(.5+.055)*q,1.22*q],fill=255)
    for k,y in enumerate((1.33,1.45)):
        pts=[(.5+t*.31,y+.035*np.sin(t*9+k*1.6)) for t in np.linspace(-1,1,40)]
        d.line(P(pts),fill=255,width=int((.03-.006*k)*q))
    d.rectangle([.055*q,.05*q,.945*q,1.95*q],outline=255,width=int(.028*q))
    for sx in (.5,):
        for k in range(8):
            a=k*np.pi/4;d.line(P([(sx,.26),(sx+.1*np.cos(a),.26+.1*np.sin(a))]),fill=255,width=int(.022*q))
    m=np.asarray(im.resize((h,n),Image.LANCZOS),np.float32)/255
    out=wine.copy();out[:,:h]=out[:,:h]*(1-m[...,None])+gold[:,:h]*m[...,None]
    st=(np.floor((xx-h)/h*4)%2==1);out[:,h:]=np.where(st[:,h:,None],cream[:,h:],wine[:,h:])
    save('cloth',out)

def petals(d,cx,cy,r,cols,rng,n=5,mid='#ffd15c'):
    a0=rng.uniform(0,6.28)
    for i in range(n):
        a=a0+i*2*np.pi/n
        for t,c in enumerate(cols):
            s=1-t*.24;L=r*s
            x,y=cx+np.cos(a)*r*.52*(1+.05*t),cy+np.sin(a)*r*.52*(1+.05*t)
            e=Image.new('L',(int(r*3),int(r*3)),0);ImageDraw.Draw(e).ellipse([r*1.5-L*.56,r*1.5-L*.42,r*1.5+L*.56,r*1.5+L*.42],fill=255)
            e=e.rotate(-np.degrees(a),resample=Image.BILINEAR);d.paste(Image.new('RGBA',e.size,c),(int(x-r*1.5),int(y-r*1.5)),e)
    q=r*.17;ImageDraw.Draw(d).ellipse([cx-q,cy-q,cx+q,cy+q],fill=mid)
def leaf(d,cx,cy,L,a,cols):
    s=int(L*3);e=Image.new('RGBA',(s,s),(0,0,0,0));g=ImageDraw.Draw(e);c=s/2
    def shape(w,x0,x1):
        t=np.linspace(0,1,12);x=c+(x0+(x1-x0)*t)*L;y=np.sin(t**.8*np.pi)*w*L
        return [*zip(x,c-y)]+[*zip(x[::-1],(c+y)[::-1])]
    g.polygon(shape(.25,-.5,.5),fill=cols[0]);t=np.linspace(0,1,12)
    x=c+(-.42+.86*t)*L;y=np.sin(t**.8*np.pi)*.2*L
    g.polygon([*zip(x,c-y)]+[*zip(x[::-1],[c]*12)],fill=cols[1])
    g.line([(c-.42*L,c),(c+.4*L,c)],fill=cols[2],width=max(1,int(L*.045)))
    e=e.rotate(-np.degrees(a),resample=Image.BICUBIC);d.alpha_composite(e,(int(cx-s/2),int(cy-s/2)))
def flower(n=1024,seed=120):
    """Four cells of cards: bougainvillea, leaves, both, hanging spray. Painted as clusters, no outlines."""
    S=n//2;rng=np.random.default_rng(seed);img=Image.new('RGBA',(n,n),(0,0,0,0))
    G=[('#104443','#1f6e4e','#378f52'),('#1a6250','#38995a','#6cc05c'),('#2a7a4e','#62b955','#b4e06c')]
    F=[('#6e0a48','#a30f5c','#cf1f74'),('#8e0d50','#c9186c','#f0408c'),('#ae1560','#e62c7c','#ff6ba2'),('#c92a72','#fb5590','#ffa6b8')]
    def cell(kind):
        c=Image.new('RGBA',(S,S),(0,0,0,0))
        nl={0:26,1:84,2:70,3:60}[kind];nf={0:36,1:0,2:13,3:18}[kind]
        items=[]
        for i in range(nl):
            t=(i/max(1,nl-1));a=i*2.4+rng.uniform(-.3,.3);r=S*.4*np.sqrt((i+.5)/nl if kind!=3 else rng.uniform(.05,1))
            x,y=S/2+np.cos(a)*r,S/2+np.sin(a)*r*(.92)
            if kind==3:x=S/2+(x-S/2)*(1.05-.75*(y/S)**1.4);y=S*.1+(y/S)*S*.9
            L=S*rng.uniform(.13,.19);items.append((r if kind!=3 else -y,'l',x,min(y,S*.9),L,np.arctan2(y-S/2,x-S/2)+rng.uniform(-.7,.7) if kind!=3 else np.pi/2+rng.uniform(-.8,.8),min(2,int((1-y/S)*3.2*rng.uniform(.75,1.25)))))
        items.sort(key=lambda q:-q[0])
        for _,_,x,y,L,a,g in items:leaf(c,x,y,L,a,G[max(0,g)])
        fl=[]
        for i in range(nf):
            a=i*2.4+1;r=S*.39*np.sqrt((i+.5)/nf)
            x,y=S/2+np.cos(a)*r,S/2+np.sin(a)*r
            if kind==3:x=S/2+(x-S/2)*(1.05-.7*(y/S));y=S*.08+y*.95
            fl.append((y,x))
        rng.shuffle(fl)
        for y,x in fl:
            g=int(np.clip((1-y/S)*4.4+rng.uniform(-.8,.8),0,3));petals(c,x,min(y,S*.88),S*(.088 if kind!=2 else .078)*rng.uniform(.85,1.15),F[g],rng)
        return c
    for k,(i,j) in enumerate([(0,0),(1,0),(0,1),(1,1)]):img.alpha_composite(cell(k),(i*S,j*S))
    a=np.asarray(img,np.float32)/255;al=a[...,3]
    # bleed color outward so far mips keep their hue
    col=a[...,:3]*al[...,None];w=al.copy();cc=col.copy();ww=w.copy()
    from scipy.ndimage import gaussian_filter
    for s in (3,12,40):
        cc+=np.dstack([gaussian_filter(col[...,i],s) for i in range(3)])*1e-2;ww+=gaussian_filter(w,s)*1e-2
    fill=cc/np.maximum(ww,1e-5)[...,None];fill=np.where(ww[...,None]>1e-5,fill,rgb('1c6047'))
    im=Image.fromarray((np.dstack([np.clip(np.where(al[...,None]>.98,a[...,:3],fill),0,1),al])*255).astype('u1')).resize((n,n),Image.LANCZOS)
    x=np.asarray(im,np.float32)/255;save('flower',x[...,:3],84,x[...,3])

def glow(n=512,seed=140):
    """Light sheet, four cells: honey window with lattice, lantern glass, sea green door light, plain honey."""
    S=n//2;out=np.zeros((n,n,3),np.float32);yy,xx=np.mgrid[:S,:S].astype(np.float32)/S
    st=strokes(S,S,seed,.7,.8)
    hon=['5a1810','b8420e','f98a1c','ffb340','ffe08a']
    r=np.hypot((xx-.5)*1.1,(yy-.62)*.8);val=.95-r*1.05+.06*st
    lat=np.minimum(np.abs(((xx+yy)*5)%1-.5),np.abs(((xx-yy)*5)%1-.5));mu=np.abs(xx-.5)
    bar=np.clip((lat-.05)/.03,0,1)*np.clip((mu-.022)/.012,0,1)*np.clip((np.abs(yy-.52)-.02)/.012,0,1)
    out[:S,:S]=ramp(val,hon)*(.16+.84*bar[...,None])
    r=np.hypot((xx-.5)*1.5,(yy-.58)*1.05);out[:S,S:]=ramp(1.1-r*1.0+.05*st,['9a2e0c','ea6a10','ff9c26','ffc858','fff0b8'])
    r=np.hypot((xx-.5)*.9,(yy-.6)*.7);sw=np.sin(yy*22+np.sin(xx*9)*1.2+2*st)*.06
    out[S:,:S]=ramp(.96-r*1.15+sw+.06*st,['03343a','05706a','0fb98c','2fe8a8','9affce'])
    out[S:,S:]=ramp(.74+.05*st,hon)
    save('glow',out,90)

def rose(n=512,seed=160):
    """The palace window: twelve sea green petals round a honey moon, wine and amber beads at the rim. Turns by a twelfth without a seam."""
    yy,xx=np.mgrid[:n,:n].astype(np.float32);x=(xx-n/2+.5)/(n/2);y=(yy-n/2+.5)/(n/2);r=np.hypot(x,y);a=np.arctan2(y,x);K=12
    st=strokes(n,n,seed,.6,.8)*.5+noise(n,n,9,9,seed+3)*.12
    s=((a/(2*np.pi)*K)%1)-.5;A=s*2*np.pi/K                       # angle inside one petal
    sea=['023038','046a66','0ca888','2fe0a4','9cffd4'];teal=['04203e','0a4a78','1488a8','48d0cc','b8fff0'];hon=['6a1c10','c4500e','ff9c24','ffc858','fff2c0'];wine=['3a0626','7c0e3c','cc2350','ff5a6e','ffb8a0']
    out=ramp(.5+.3*st+.25*(1-r),teal);lead=np.zeros((n,n),np.float32)
    def put(d,cols,v,w=.014):                                      # d>0 inside, in units of the radius
        nonlocal out,lead
        m=np.clip(d/.006,0,1);out=out*(1-m[...,None])+ramp(v,cols)*m[...,None];lead=np.maximum(lead*(1-m),np.clip(1-np.abs(d)/w,0,1)**.5)
    # outer beads, long petals, short petals between, inner ring, moon
    def dot(rad,size,cols,shift=0):
        S=(((a/(2*np.pi)*K)+shift)%1)-.5;B=S*2*np.pi/K;px,py=r*np.cos(B)-rad,r*np.sin(B);d=size-np.hypot(px,py);put(d,cols,.45+.4*d/size+.35*st-.12*py/size)
    def petal(r0,r1,wid,cols,shift=0):
        S=(((a/(2*np.pi)*K)+shift)%1)-.5;B=S*2*np.pi/K;t=(r*np.cos(B)-r0)/(r1-r0);h=wid*np.sin(np.clip(t,0,1)**.75*np.pi)**.8;d=np.where((t>0)&(t<1),h-np.abs(r*np.sin(B)),-1);put(d,cols,.3+.75*t+.3*st-1.2*np.abs(r*np.sin(B)))
    petal(.3,.93,.135,sea,.5);petal(.26,.8,.1,sea,0)
    dot(.88,.075,hon,0);dot(.68,.035,wine,.25);dot(.68,.035,wine,-.25)
    d=.31-r;put(d,wine,.5+.4*np.cos(a*K)*0+.35*st);d=.265-r;put(d,hon,1.02-r*2.2+.25*st)
    lead=np.maximum(lead,np.clip(1-np.abs(r-.985)/.02,0,1))
    out=out*(1-.92*lead[...,None])+rgb('140a24')*.92*lead[...,None];save('rose',out,90)

def rope(n=256,seed=180):
    """The red rope: three fat strands. One picture = once round the rope and as far along."""
    yy,xx=np.mgrid[:n,:n].astype(np.float32)/n;p=(xx*3+yy*3)%1;f=noise(n,n,2,16,seed,-.785)
    v=.3+.62*np.sin(np.clip(p,0,1)*np.pi)**.8+.09*f-.12*p+.05*noise(n,n,30,30,seed+1)
    save('rope',ramp(v,['2a0420','5e0a2a','a01428','d8302e','f8684a','ffb08a']))

GUILDS=dict(fighters='ffe2a8 d9803a 7a2f1c',thieves='d9f7c6 5aa86a 1d4f42',mages='e6dcff 8b74e0 3a2a86',monsters='d2fff0 3fae9d 155060',dark='ffc9d6 b23a62 3f0f33',keepers='fff6cf f0b445 8a4a14')
def signs(S=256,seed=200):
    """Leaded glass behind the guild pictures, in each guild's own colors: deep in the middle, so a pale picture stands out. 3 x 2 cells."""
    out=np.zeros((S*2,S*3,3),np.float32);yy,xx=(np.mgrid[:S,:S].astype(np.float32)+.5)/S*2-1;r=np.hypot(xx,yy);a=np.arctan2(yy,xx)
    for i,(k,c) in enumerate(GUILDS.items()):
        hi,mid,lo=c.split();rng=np.random.default_rng(seed+i);K=[9,7,10,8,11,9][i];st=strokes(S,S,seed+i*7,.6+i*.4,.7);ph=rng.uniform(0,6)
        A=((a+ph+.12*np.sin(r*5+i))/(2*np.pi)*K)%K;s=np.floor(A).astype(int);t1=rng.uniform(-.1,.1,K)[s];t2=rng.uniform(-.1,.1,K)[(s+3)%K];inner=r<.7
        v=np.where(inner,.27+t1,.6+t2)+.07*st+np.where(inner,.1*r,.12*(1-r))+.06*(-yy)
        c_=ramp(v,[f'{lo}',f'{lo}',f'{mid}',f'{hi}'])*(.9 if k!='dark' else .8)
        e=np.minimum(A%1,1-A%1)*r*2*np.pi/K;lead=np.maximum(np.clip(1-(e-.012)/.012,0,1),np.clip(1-(np.abs(r-.7)-.014)/.012,0,1))
        c_=c_*(1-lead[...,None]*.9)+rgb('1a0e2a')*lead[...,None]*.9;out[(i//3)*S:(i//3+1)*S,(i%3)*S:(i%3+1)*S]=c_
    save('signs',out,90)

if __name__=='__main__':
    import sys
    fs=dict(stone=stone,trim=trim,roof=roof,wood=wood,brass=brass,cloth=cloth,flower=flower,glow=glow,rose=rose,rope=rope,signs=signs)
    for k in (sys.argv[1:] or fs):fs[k]()
