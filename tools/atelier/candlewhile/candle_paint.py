"""The painted pictures of Candlewhile: one warm Halloween evening that never ends. Run: python3 tools/atelier/candlewhile/candle_paint.py [names]
Writes assets/models/blender/candlewhile/tex/candle_*.webp. Darks go to deep teal, lights to cream; the warm colors are kept for leaves, pumpkins and candles."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'redmoon'))
import grand_paint as gp
from grand_paint import *
gp.OUT=gp.OUT.parents[1]/'candlewhile/tex';gp.PREFIX='candle_'
def mix(a,b,m):return a*(1-m[...,None])+b*m[...,None]
def stone(n=1024,seed=11):
    """Painted clapboard, 5 m across, 17 boards: almost white, so the house's color comes from its tint. Paint has flaked off to cool grey wood."""
    rng=np.random.default_rng(seed);R=17;yy,xx=np.mgrid[:n,:n].astype(np.float32);y=yy+noise(n,n,10,90,seed)*2.6+4.*np.sin(xx/n*2*np.pi);v=y/n*R;r=np.floor(v).astype(int)%R;f=v%1
    off=rng.uniform(0,n,R)[r];ln=n/2;u=((xx+off)%ln)/ln;ib=(np.floor((xx+off)/ln).astype(int)%2+r*2);t=rng.normal(0,.055,R*2+2)[ib]
    val=.66+t+.07*strokes(n,n,seed+3,.02,1.3)+.05*noise(n,n,2,60,seed+5)+.16*np.exp(-((f-.08)/.07)**2)-.13*f-.55*np.exp(-((1-f)/.07)**2)-.4*np.exp(-(np.minimum(u,1-u)*ln/2.6)**2)
    c=ramp(val,['173040','3f5e68','8fa39c','cfd2bd','f0ead2','fffbea']);fl=np.clip((noise(n,n,5,26,seed+9)-1.15)*2.2,0,1)*(f>.12);c=mix(c,ramp(.45+.2*noise(n,n,1.6,30,seed+12),['1f3a48','3e5c66','6d8486']),fl*.8)
    for i in range(46):
        a,b=int(rng.uniform(0,n)),int((rng.integers(0,R)+.5)/R*n);c[max(0,b-2):b+2,max(0,a-2):a+2]*=.35
    gp.save('stone',c,84)
def rock(n=512,seed=30):
    """Round field stones in dark mortar, 2.6 m across."""
    rng=np.random.default_rng(seed);P=[];k=8
    for j in range(k):
        for i in range(k):P.append(((i+.5*(j%2)+rng.uniform(-.22,.22))/k%1,(j+rng.uniform(-.2,.2))/k%1,rng.uniform(.85,1.15),rng.uniform(-.1,.1),rng.integers(0,3)))
    yy,xx=np.mgrid[:n,:n].astype(np.float32)/n;xx=xx+noise(n,n,14,14,seed)*.006;yy=yy+noise(n,n,14,14,seed+1)*.006;b1=np.full((n,n),9.);b2=b1.copy();id_=np.zeros((n,n),int)
    for q,(x,y,s,_,_) in enumerate(P):dx=np.abs(xx-x);dy=np.abs(yy-y);d=np.hypot(np.minimum(dx,1-dx),np.minimum(dy,1-dy)*1.12)*k*s;m=d<b1;b2=np.where(m,b1,np.minimum(b2,d));id_=np.where(m,q,id_);b1=np.where(m,d,b1)
    e=b2-b1;t=np.array([p[3] for p in P])[id_];h=np.array([p[4] for p in P])[id_];oy=(yy*1.0-np.array([p[1] for p in P])[id_]);oy=(oy+.5)%1-.5;val=.55+t-oy*2.6+.1*strokes(n,n,seed+4,.5,.8);m=np.clip((e-.1)/.09,0,1)
    A=ramp(val,['16303e','2c4f5c','557a7c','92a894','d3d3b0']);B=ramp(val,['2c1f42','4a3560','75587f','a98d9c','dcc8b8']);C=ramp(val,['1c3530','355a48','648457','a3ad72','dcd69c']);c=np.where((h==0)[...,None],A,np.where((h==1)[...,None],B,C));gp.save('rock',mix(ramp(.4+.2*noise(n,n,20,20,seed+7),['0c1f2c','17303c','24424a']),c,m),84)
def trim(n=512,seed=40):
    v=.62+.09*strokes(n,n,seed,.08,1.3)+.06*noise(n,n,3,50,seed+2)+.04*noise(n,n,40,40,seed+4);gp.save('trim',ramp(v,['2c4450','6d8480','b9bfa4','ead9b0','fdf0cc','fffbe6']))
def roof(n=512,seed=60):
    """Shingles cut like leaves, 2 m across, plum with moon green edges where the moss has got in."""
    rng=np.random.default_rng(seed);C,R=8,7;yy,xx=np.mgrid[:n,:n].astype(np.float32);x=(xx+noise(n,n,20,20,seed)*2)/n*C;y=(yy+noise(n,n,16,30,seed+1)*2)/n*R;out=np.zeros((n,n,3),np.float32);done=np.zeros((n,n),bool);st=strokes(n,n,seed+5,1.5,.8)
    pal=['1a0f33 3c1f52 6c3674 a05a90 d99aa8','151a3c 2c3264 4d4f8c 7f7cae c4b4c8','2a0f30 561d48 8a3560 bf6076 f0a890']
    for row in range(R+1,-2,-1):                               # lower rows lie under upper ones: paint from the bottom row up
        o=.5*(row%2);cx=x-o;i=np.floor(cx);u=cx-i-.5;v=y-row;L=1.45-1.3*np.abs(u)**1.7*1.6;m=(v>=0)&(v<L)&(np.abs(u)<.49);k=((i.astype(int)%C)*7+(row%R)*3)
        t=rng.permutation(np.linspace(-.1,.1,64))[k%64];val=.52+t+.1*st+.22*(v/1.45)-.28*np.exp(-(v/.16)**2)+.2*np.exp(-((L-v)/.09)**2)-.18*np.abs(u)*2
        for p in range(3):q=m&(k%5%3==p);out[q]=ramp(val[q],pal[p].split())
        s=m&((L-v)<.05);out[s]=rgb('120a24');done|=m
    ms=np.clip((noise(n,n,18,26,seed+9)-1.25)*1.4,0,1);out=mix(out,ramp(.5+.25*st,['1e4a40','4a8a58','a6c878']),ms*.75);gp.save('roof',out,86)
def wood(n=256,seed=80):
    yy,xx=np.mgrid[:n,:n].astype(np.float32);k=4;w=n/k;i=(xx//w).astype(int);t=np.random.default_rng(seed).normal(0,.08,k)[i];u=(xx%w)/w
    v=.5+t+.12*noise(n,n,40,2.2,seed)+.07*noise(n,n,60,5,seed+1)-.4*np.exp(-(u/.05)**2)-.3*np.exp(-((1-u)/.05)**2)+.12*np.exp(-((u-.14)/.07)**2);gp.save('wood',ramp(v,['161c30','33303f','6a5048','a07a55','d2aa70','f2dba0']))
def brass(n=256,seed=90):
    v=.55+.13*strokes(n,n,seed,.2,1.1)+.08*noise(n,n,30,30,seed+2);gp.save('brass',ramp(v,['1c2a38','4e4a3a','96702c','dc9c30','ffcc58','fff0b0']))
def skin(n=512,seed=100):
    """Pumpkin skin: brush strokes that run from stem to foot."""
    v=.55+.13*strokes(n,n,seed,1.55,1.4)+.08*noise(n,n,60,8,seed+3)+.05*noise(n,n,40,40,seed+5);gp.save('skin',ramp(v,['5a1a28','a8341c','e2641a','ff9430','ffc05c','ffe49c']))
def straw(n=256,seed=110):
    v=.52+.2*noise(n,n,34,1.3,seed)+.12*noise(n,n,22,2.6,seed+1)+.08*strokes(n,n,seed+2,1.4,.6);gp.save('straw',ramp(v,['2c2a3c','6e5034','b88634','ecbc4c','ffe08a','fff6cc']))
def cloth(n=512,seed=120):
    """Left half: a patched quilt of dressing-up clothes. Right half: stripes of ember and plum."""
    yy,xx=np.mgrid[:n,:n].astype(np.float32);h=n//2;st=strokes(n,n,seed,1.5,1);rng=np.random.default_rng(seed);out=np.zeros((n,n,3),np.float32);pal=['3a0f1e 8a2a24 e0602a ffb060','12283a 1f5560 3a9088 b0dcb8','2a1238 5a2a66 9a5094 dca8c0','5a3a10 b07c20 f0bc48 fff0b0']
    q=64;i=(xx//q).astype(int);j=(yy//q).astype(int);k=rng.integers(0,4,(8,8))[j%8,i%8];d=rng.integers(0,3,(8,8))[j%8,i%8];v=.5+.12*st+np.where(d==1,.12*np.sign(np.sin(xx*.4)),0)+np.where(d==2,.2*(np.hypot(xx%16-8,yy%16-8)<4),0)
    for p in range(4):out=np.where((k==p)[...,None],ramp(v,pal[p].split()),out)
    e=np.minimum(np.minimum(xx%q,q-xx%q),np.minimum(yy%q,q-yy%q));out*=(1-.55*np.exp(-(e/2.)**2))[...,None];s=(np.abs(e-7)<1.1)&(((xx+yy)//6)%2==0);out[s]=rgb('fff0c8');sp=(np.floor((xx-h)/h*4)%2==1);A=ramp(.5+.12*st,pal[0].split()+['ffe0a0']);B=ramp(.5+.12*st,pal[2].split());out[:,h:]=np.where(sp[:,h:,None],A[:,h:],B[:,h:]);gp.save('cloth',out)
def flower(n=1024,seed=130):
    """Four cells of leaf cards: ember leaves, dark ivy, ivy with pale moonflowers, a spray that hangs."""
    S=n//2;rng=np.random.default_rng(seed);img=Image.new('RGBA',(n,n),(0,0,0,0))
    E=[('#8c2222','#c23c1c','#ea6a22'),('#b8361a','#ea6420','#ff9434'),('#d85418','#ff8c28','#ffc050'),('#ee8420','#ffb63c','#ffe48a')];I=[('#0e3138','#17505a','#2a7470'),('#164650','#28746c','#50a07c'),('#246058','#4a9a72','#98cc88')];W=[('#8a86b0','#c8c4dc','#f4eedc'),('#a8a4c4','#e4dfe4','#fffbea')]
    def lf(d,x,y,L,a,c):                                       # a five-pointed leaf
        s=int(L*3);e=Image.new('RGBA',(s,s),(0,0,0,0));g=ImageDraw.Draw(e);m=s/2
        for q,col in((1,c[0]),(.84,c[1]),(.5,c[2])):
            P=[]
            for i in range(11):t=(i-5)/5*2.45;r=(.62-.13*abs((i-5)/2.5)) if i%2 else .27;P.append((m+q*L*r*np.cos(t),m+q*L*r*np.sin(t)))
            g.polygon(P+[(m-q*L*.3,m)],fill=col)
        g.line([(m-.55*L,m),(m+.35*L,m)],fill=c[0],width=max(1,int(L*.045)));e=e.rotate(-np.degrees(a),resample=Image.BICUBIC);d.alpha_composite(e,(int(x-m),int(y-m)))
    def cell(k):
        c=Image.new('RGBA',(S,S),(0,0,0,0));N={0:62,1:66,2:58,3:52}[k];it=[]
        for i in range(N):
            a=i*2.4+rng.uniform(-.3,.3);r=S*.40*np.sqrt((i+.5)/N);x,y=S/2+np.cos(a)*r,S/2+np.sin(a)*r
            if k==3:y=S*.08+S*.8*rng.random()**.8;x=S/2+(rng.random()-.5)*S*(.85-.65*y/S)
            it.append((-r if k!=3 else y,x,min(y,S*.9),S*rng.uniform(.15,.2),np.arctan2(y-S/2,x-S/2)+rng.uniform(-.8,.8) if k!=3 else np.pi/2+rng.uniform(-.7,.7)))
        it.sort(key=lambda q:q[0])
        for _,x,y,L,a in it:
            g=int(np.clip((1-y/S)*4.2+rng.uniform(-.9,.9),0,3));lf(c,x,y,L,a,E[g] if k in(0,3) else I[min(2,g)]) if k!=3 or rng.random()<.8 else lf(c,x,y,L,a,I[min(2,g)])
        if k==2:
            for i in range(9):a=i*2.4+1;r=S*.33*np.sqrt((i+.5)/9);petals(c,S/2+np.cos(a)*r,S/2+np.sin(a)*r,S*.075*rng.uniform(.85,1.2),W[i%2],rng,6,'#ffcf5c')
        return c
    for k,(i,j) in enumerate([(0,0),(1,0),(0,1),(1,1)]):img.alpha_composite(cell(k),(i*S,j*S))
    a=np.asarray(img,np.float32)/255;al=a[...,3];from scipy.ndimage import gaussian_filter
    col=a[...,:3]*al[...,None];cc=col.copy();ww=al.copy()
    for s in(3,12,40):cc+=np.dstack([gaussian_filter(col[...,i],s) for i in range(3)])*1e-2;ww+=gaussian_filter(al,s)*1e-2
    fill=np.where(ww[...,None]>1e-5,cc/np.maximum(ww,1e-5)[...,None],rgb('c23c1c'));gp.save('flower',np.where(al[...,None]>.98,a[...,:3],fill),84,al)
def glow(n=512,seed=140):
    """Light sheet: a candle window with crooked panes, lantern glass, moon green, plain candle light."""
    S=n//2;out=np.zeros((n,n,3),np.float32);yy,xx=np.mgrid[:S,:S].astype(np.float32)/S;st=strokes(S,S,seed,.7,.8);can=['5a2410','c06814','ffae2c','ffd65c','fff6c0']
    r=np.hypot((xx-.5)*1.05,(yy-.66)*.85);x2=xx+.03*np.sin(yy*5);y2=yy+.03*np.sin(xx*6+1);bar=np.minimum.reduce([np.abs(x2-.5),np.abs(y2-.36),np.abs(y2-.7)]);out[:S,:S]=ramp(.98-r*.95+.07*st,can)*(.1+.9*np.clip((bar-.016)/.012,0,1))[...,None]
    r=np.hypot((xx-.5)*1.5,(yy-.58)*1.05);out[:S,S:]=ramp(1.08-r+.05*st,['8a3c0c','ee8418','ffbe38','ffe27c','fffce0'])
    r=np.hypot((xx-.5)*.9,(yy-.6)*.7);out[S:,:S]=ramp(1.-r*1.1+.06*np.sin(yy*20+np.sin(xx*9))+.05*st,['0c3a30','2c7a50','7cc860','ccf08c','fbffd8']);out[S:,S:]=ramp(.74+.06*st,can);gp.save('glow',out,90)
def words(n=512,seed=150):
    """The street sign. Every board says something true. (The writer may change these.)"""
    W=['ONE MORE HOUSE','HERE, AGAIN','HOME','LATER'];out=np.zeros((n,n,3),np.float32);st=strokes(n,n,seed,.05,1.2);im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im);fp='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';from PIL import ImageFont
    for i,t in enumerate(W):
        s=74
        while d.textlength(t,font=ImageFont.truetype(fp,s))>n*.88:s-=2
        d.text((n/2,(i+.5)*n/4),t,font=ImageFont.truetype(fp,s),fill=255,anchor='mm')
        if i==2:d.line([(130,(i+.55)*n/4),(380,(i+.45)*n/4)],fill=255,width=7)                      # HOME, crossed out
    out=ramp(.6+.12*st+.06*noise(n,n,2,50,seed+3),['3c4a50','8a8878','cdbd92','f2e2b4','fff6d8']);gp.save('words',mix(out,rgb('2c1236')*np.ones_like(out),np.asarray(im,np.float32)/255*.92),88)
if __name__=='__main__':
    fs=dict(stone=stone,rock=rock,trim=trim,roof=roof,wood=wood,brass=brass,skin=skin,straw=straw,cloth=cloth,flower=flower,glow=glow,words=words)
    for k in(sys.argv[1:] or fs):fs[k]()
