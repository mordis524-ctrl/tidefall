"""Pictures for the rooms: quilt (the Count House ring), sun (its ceiling), parlor (Merry's map, tide pool, rug and odds board).
Run: python3 tools/atelier/redmoon/room_paint.py [quilt sun parlor]"""
from grand_paint import *
from PIL import ImageFont
def mask(n,draw,S=3):
    im=Image.new('L',(n*S,n*S),0);draw(ImageDraw.Draw(im),n*S);return np.asarray(im.resize((n,n),Image.LANCZOS),np.float32)/255
def mix(a,b,m):return a*(1-m[...,None])+b*m[...,None]
def smooth(P,k=8):
    P=[np.array(p,float) for p in P];o=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for t in np.linspace(0,1,k,endpoint=False):o.append(tuple(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d)))))
    return o+[tuple(P[-1])]
JACKETS=['3a1230 6a2038 a03a40 c96a50 eaa070','4a2438 8a4a38 c07c40 e0a858 f6d490','241a40 3c3468 5c5a90 8c8cb4 c8c4d8','1c2a3c 24504c 41785a 74a068 b8c890','4c2c40 8c5c58 c49478 e4c29c f8e6c4','30183c 583058 8a5078 b87c90 e4b4b0']
def quilt(n=1024,seed=300):
    """11.2 m of old fighting jackets sewn into one round floor: nine petals, eighteen patches, a nine of bandage in the middle."""
    rng=np.random.default_rng(seed);yy,xx=(np.mgrid[:n,:n].astype(np.float32)+.5)/n*2-1;w1=noise(n,n,40,40,seed)*.004;w2=noise(n,n,40,40,seed+1)*.004
    x,y=xx+w1,yy+w2;r=np.hypot(x,y);a=(np.arctan2(y,x)+np.pi/2)%(2*np.pi);st=strokes(n,n,seed+2,.6,1.);fine=noise(n,n,1.2,1.2,seed+5);blot=noise(n,n,60,60,seed+6)
    def cloth_(k,pat,u,v,puff):
        val=.5+.1*st+.03*fine+.06*blot+.17*(puff-.6)
        if pat==1:val=val+.13*np.sign(np.sin(u*150))
        if pat==2:val=val+.1*np.sign(np.sin(u*95))+.1*np.sign(np.sin(v*95))
        if pat==3:val=val+.3*(np.hypot((u*17)%1-.5,(v*17+np.floor(u*17)*.5)%1-.5)<.2)
        if pat==4:val=val+.16*(np.minimum((u*11+v*11)%1,(u*11-v*11)%1)<.11)
        return ramp(val,JACKETS[k].split())
    out=np.zeros((n,n,3),np.float32);seam=np.full((n,n),9.,np.float32)
    def patch(d,k,pat,u,v):                                    # d = distance inside the patch
        nonlocal out,seam
        m=np.clip(d/.0025,0,1);puff=np.clip(d/.045,0,1)**.6;out[:]=mix(out,cloth_(k,pat,u,v,puff),m);seam=np.where(d>0,d,seam)
    cs,sn=np.cos,np.sin
    for i in range(18):                                        # background wedges, then the outer ring
        for r0,r1,z in((.27,.64,0),(.64,.93,1)):
            am=(i+.5+.0*z)*2*np.pi/18;b=((a-am+np.pi)%(2*np.pi))-np.pi;d=np.minimum(np.minimum(r-r0,r1-r),(np.pi/18-np.abs(b))*r);u,v=x*cs(am)+y*sn(am),-x*sn(am)+y*cs(am)
            patch(d,[2,5,0,2,5,3][i%6] if z==0 else [0,1,3,4,5,2,1,0,4][(i*5)%9],0 if z==0 else int(rng.integers(0,5)),u,v)
    for i in range(9):                                         # nine petals
        am=i*2*np.pi/9;b=((a-am+np.pi)%(2*np.pi))-np.pi;px,py=r*cs(b),r*sn(b);h=np.where(px<.55,.05+.27*(px-.2),.1445*np.sqrt(np.clip(1-((px-.55)/.13)**2,0,1)));d=np.where((px>.22)&(px<.68),h-np.abs(py),-1);patch(d,[1,0,4,3,1,5,4,0,3][i],[0,1,3,2,4,1,0,3,2][i],px,py)
    patch(.31-r,4,0,x,y);patch(np.minimum(r-.93,1.02-r),0,0,x,y)
    ang=np.sin(np.arctan2(y,x)*150)>0;stitch=np.exp(-((seam-.013)/.0028)**2)*(np.sin((x*1.3+y)*330)+np.sin((x-y*1.2)*290)>-.3)
    out=mix(out,rgb('fbe6bd')*np.ones_like(out),stitch*.75);out=out*(1-.62*np.exp(-(seam/.0045)**2))[...,None]
    P=[(.565,.445),(.52,.405),(.455,.42),(.435,.475),(.47,.525),(.53,.52),(.565,.465),(.565,.445),(.572,.53),(.55,.6),(.5,.64),(.45,.635)];P=smooth([(.5+(p[0]-.503)*.98,.5+(p[1]-.52)*.98) for p in P],6)
    def band(wd,c=255):
        def f(d,q):
            pts=[(p[0]*q,p[1]*q) for p in P];d.line(pts,fill=255,width=int(wd*q),joint='curve')
            for p in pts:e=wd*q/2;d.ellipse([p[0]-e,p[1]-e,p[0]+e,p[1]+e],fill=255)
        return f
    m0,m1=mask(n,band(.062)),mask(n,band(.046));out=mix(out,out*.35,m0*.9);out=mix(out,ramp(.68+.1*st+.05*noise(n,n,3,3,seed+9),['7a2838','b04438','d8764a','f0a860','ffd090']),m1)
    L=np.array(P);idx=np.zeros((n,n),np.float32);best=np.full((n,n),9.,np.float32)
    for i,(px,py) in enumerate(L):q=np.hypot((xx+1)/2-px,(yy+1)/2-py);idx=np.where(q<best,i,idx);best=np.minimum(best,q)
    out=mix(out,out*.6,m1*((idx+best*40)%3<.55));wear=np.exp(-((r-.42)/.3)**2)*np.clip(blot*.5+.4,0,1);out=out*(1-.18*wear[...,None])+rgb('f0cfa0')*.18*wear[...,None]
    save('quilt',out*.93,82)
def sun(n=1024,seed=330):
    """The painted ceiling of the Count House. Whoever painted it had never seen the sun. It has eyebrows."""
    yy,xx=(np.mgrid[:n,:n].astype(np.float32)+.5)/n*2-1;r=np.hypot(xx,yy);a=np.arctan2(yy,xx);st=strokes(n,n,seed,.5,1.6);b=noise(n,n,70,70,seed+1)
    out=ramp(.42+.16*st+.1*b+.28*(1-r),['120c30','241a5a','44308a','7a4aa8','c878b0'])
    rng=np.random.default_rng(seed)
    for i in range(70):
        t,q=rng.uniform(0,6.28),rng.uniform(.74,1.);s=rng.uniform(.006,.016);d=np.abs(xx-q*np.cos(t))+np.abs(yy-q*np.sin(t));out=mix(out,rgb('ffe6a0')*np.ones_like(out),np.clip((s-d)/.004,0,1))
    wob=.5+.5*np.cos(a*9+.6*np.sin(r*9));ray=.43+.27*wob**1.6+.05*np.sin(a*3+1);m=np.clip((ray-r)/.008,0,1);out=mix(out,ramp(.35+.75*(r-.4)/.4+.2*st,['fff0a8','ffd050','ff9a2e','e8602c','b83434']),m)
    m=np.clip((.44-r)/.006,0,1);out=mix(out,ramp(.88-.95*np.hypot(xx+.1,yy+.14)+.13*st,['c04020','ee7a24','ffb030','ffd860','fff4b0']),m);out=out*(1-.55*np.exp(-((r-.44)/.012)**2))[...,None]
    def feat(d,q):
        T=lambda P:[((p[0]+1)/2*q,(p[1]+1)/2*q) for p in smooth(P)];W=lambda P,w:(d.line(T(P),fill=255,width=int(w*q/2),joint='curve'),[d.ellipse([p[0]-w*q/4,p[1]-w*q/4,p[0]+w*q/4,p[1]+w*q/4],fill=255) for p in T(P)])
        W([(-.27,-.1),(-.2,-.175),(-.11,-.17),(-.05,-.12)],.062);W([(.06,-.16),(.13,-.225),(.22,-.215),(.28,-.13)],.066)
        W([(-.21,-.02),(-.155,.015),(-.1,-.015)],.022);W([(.11,-.03),(.165,.005),(.22,-.03)],.022);W([(-.02,-.05),(.035,.07),(-.02,.085)],.02);W([(-.15,.17),(-.05,.235),(.08,.23),(.17,.14)],.028);W([(.155,.115),(.19,.15)],.018)
    f=mask(n,feat);out=mix(out,ramp(.35+.3*st,['3a1020','7a2424','b04428','d06c38']),f)
    for s in(-1,1):q=np.hypot((xx-s*.27)/1.2,yy-.09);out=mix(out,rgb('ff7a48')*np.ones_like(out),np.clip(1-q/.085,0,1)*.7)
    save('sun',out,84)
def parlor(S=512,seed=360):
    """Four cells for Merry's house. Top left: the race map. Top right: the tide pool's eight coves. Below: the rug, the odds board."""
    out=np.zeros((S*2,S*2,3),np.float32);yy,xx=(np.mgrid[:S,:S].astype(np.float32)+.5)/S;st=strokes(S,S,seed,.6,.8);b=noise(S,S,30,30,seed+1);X,Y=xx*2-1,yy*2-1;r=np.hypot(X,Y);a=np.arctan2(Y,X)
    # the map: sea at the foot, terraces, a tower at the top; five dotted roads that never cross
    land=np.clip((.86+.05*np.sin(xx*9)-yy)/.006,0,1);m=ramp(.55+.12*st+.09*b,['a86a44','d8a468','f0cc90','fbe6bc','fff4da']);sea=ramp(.5+.2*np.sin(yy*90+3*np.sin(xx*12))+.1*st,['0a5a66','12857e','2cb89a','90e4c0']);m=mix(sea,m,land)
    for k in range(6):d=np.abs(yy-(.76-.115*k+.018*np.sin(xx*7+k*2)));m=mix(m,rgb('b4663c')*np.ones_like(m),np.clip(1-d/.004,0,1)*.65*land)
    def ink(d,q):
        for k in range(5):
            P=smooth([(.12+.19*k+.03*np.sin(k*2+t*7),.93-.8*t) for t in np.linspace(0,1,9)],5)
            for i in range(0,len(P)-1,2):d.line([(P[i][0]*q,P[i][1]*q),(P[i+1][0]*q,P[i+1][1]*q)],fill=255,width=int(.011*q))
        for x,y in((.21,.62),(.4,.48),(.6,.67),(.79,.44),(.3,.3),(.69,.26)):d.polygon([(x*q+u*q,y*q+v*q) for u,v in((-.028,0),(-.028,-.03),(0,-.06),(.028,-.03),(.028,0))],fill=255)
        d.rectangle([.0*q,.112*q,q,.122*q],fill=255)
        for i in range(24):
            if i%2:d.rectangle([i/24*q,.085*q,(i+1)/24*q,.1*q],fill=255)
    m=mix(m,rgb('6a1c34')*np.ones_like(m),mask(S,ink)*.88);e=np.minimum(np.minimum(xx,1-xx),np.minimum(yy,1-yy));m=mix(m,ramp(.5+.15*st,['7a1c30','b83040','e06048']),np.clip((.022-e)/.004,0,1));out[:S,:S]=m
    # cards for Tell Me a Lie: the back (a copper leaf, never a suit) and an empty front, where the game writes a true small thing
    p=np.where((xx<.5)[...,None],ramp(.42+.13*st+.06*b,['04261f','0b4a36','17704c','3c9c68']),ramp(.7+.1*st+.06*b,['c08858','e8c08a','fbe4b8','fff6de']))
    def back(d,q):
        L=lambda t,k:(.25+k*.105*np.sin(np.pi*t)**.8*(1.15-.5*t),.83-.6*t);d.polygon([(a*q,c*q) for a,c in [L(t,1) for t in np.linspace(0,1,16)]+[L(t,-1) for t in np.linspace(1,0,16)]],fill=255);d.line([(.25*q,.9*q),(.25*q,.8*q)],fill=255,width=int(.02*q))
        for x0,x1 in((.03,.47),(.53,.97)):d.rounded_rectangle([x0*q,.05*q,x1*q,.95*q],radius=.04*q,outline=255,width=int(.013*q))
        for x,y in((.08,.12),(.42,.12),(.08,.88),(.42,.88)):d.ellipse([(x-.018)*q,(y-.018)*q,(x+.018)*q,(y+.018)*q],fill=255)
    def veins(d,q):
        d.line([(.25*q,.84*q),(.25*q,.26*q)],fill=255,width=int(.011*q))
        for y in np.linspace(.36,.72,5):[d.line([(.25*q,(y+.05)*q),((.25+k*.075)*q,(y-.02)*q)],fill=255,width=int(.008*q)) for k in(-1,1)]
    m1=mask(S,back);p=mix(p,ramp(.55+.2*st,['7a3418','c0682c','f0a050','ffd48c']),m1);p=mix(p,rgb('7a3418')*np.ones_like(p),mask(S,veins)*.8);out[:S,S:]=p
    # the rug
    q=ramp(.45+.14*st+.05*b,['30081f','5c1030','901c3c','b83244']);w=np.cos(a*12)
    for lo,hi,c in((.88,.93,'e8b050'),(.5,.53,'e8b050')):q=mix(q,rgb(c)*np.ones_like(q)*(.9+.2*st[...,None]),np.clip((np.minimum(r-lo,hi-r))/.004,0,1))
    d=np.minimum(r-.56,.85-r)-.05*(1-w);q=mix(q,ramp(.5+.15*st,['0a4048','106c6c','30a48c']),np.clip(d/.006,0,1));d=.42-r*(1+.16*np.cos(a*8));q=mix(q,ramp(.5+.15*st,['a85a28','e09a3c','ffd880']),np.clip(d/.006,0,1));d=.2-r*(1+.1*np.cos(a*8+3));q=mix(q,ramp(.5+.12*st,['30081f','6c1434','a82840']),np.clip(d/.006,0,1));out[S:,:S]=q
    # the table of the Nine Lamps: green cloth, nine rings to stand in, a border of copper leaves
    o=ramp(.42+.12*st+.07*b,['042018','0a4030','146648','2f9464','6cc48c'])
    def cloth9(d,q):
        for i in range(3):
            for k in range(3):c=(.5+(k-1)*.225,.5+(i-1)*.225);d.ellipse([(c[0]-.083)*q,(c[1]-.083)*q,(c[0]+.083)*q,(c[1]+.083)*q],outline=255,width=int(.009*q))
        for w in(.485,.4):d.ellipse([(.5-w)*q,(.5-w)*q,(.5+w)*q,(.5+w)*q],outline=255,width=int(.007*q))
        for i in range(26):
            t=i*2*np.pi/26;P=[]
            for k in(1,-1):P+=[(.5+(.442+.03*np.cos(np.pi*v))*np.cos(t+k*.055*np.sin(np.pi*v)),.5+(.442+.03*np.cos(np.pi*v))*np.sin(t+k*.055*np.sin(np.pi*v))) for v in (np.linspace(0,1,7) if k>0 else np.linspace(1,0,7))]
            d.polygon([(a*q,c*q) for a,c in P],fill=255)
    out[S:,S:]=mix(o,ramp(.55+.2*st,['8a3c1c','c8702e','f4a856','ffd890']),mask(S,cloth9))
    save('parlor',out,86)
def odds(n=1024,seed=420):
    """Everything the house has to say, painted big. Top 1024 x 768: the odds. Bottom 1024 x 256: the rule over the door."""
    fp=[f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf') if Path(f).exists()][0]
    st=strokes(n,n,seed,.5,1.3);b=noise(n,n,70,90,seed+1);chip=np.clip(noise(n,n,2.2,2.2,seed+2)*.35+1.15,0,1)
    yy,xx=np.mgrid[:n,:n].astype(np.float32);bg=ramp(.4+.11*st+.08*b,['06201c','0c3a30','165846','2c7c60']);bg[768:]=ramp(.42+.11*st+.08*b,['2c0818','58102a','8a1c34','b43a40'])[768:]
    F=lambda s:ImageFont.truetype(fp,s)
    def layer(items):
        im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im)
        for t,x,y,s,an in items:d.text((x,y),t,font=F(s),fill=255,anchor=an)
        return np.asarray(im,np.float32)/255,d,im
    cream=[('THE HONEST ODDS',512,66,66,'mm'),('3 in 9',190,232,74,'mm'),('2 in 8',500,232,74,'mm'),('1 in 7',810,232,74,'mm'),('Written over each snail.',56,434,46,'lm'),('No luck in it.',56,620,46,'lm')]
    small=[('first light',190,290,28,'mm'),('second light',500,290,28,'mm'),('third light',810,290,28,'mm'),('All three: 1 in 84.  A lamp tells you the truth 2 times in 3.',56,334,27,'lm'),('A snail flies: 1 in 50.',56,484,29,'lm'),('Merry calls it right: 6 in 10.',56,670,29,'lm'),('The house keeps 2 in 100. It goes in the soup.',512,732,27,'mm')]
    gold=[('NINE LAMPS',56,158,40,'lm'),('THE SNAIL DERBY',56,392,40,'lm'),('TELL ME A LIE',56,574,40,'lm')]
    A,_,_=layer(cream);B,_,_=layer(small);C,_,_=layer(gold)
    im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im)
    for y in(112,360,544,704):
        P=[(56+i*(912/60),y+3*np.sin(i*.6)) for i in range(61)];d.line(P,fill=255,width=4)
    d.rounded_rectangle([18,18,1006,752],radius=26,outline=255,width=9);d.rounded_rectangle([18,784,1006,1008],radius=26,outline=255,width=9)
    P=[(840+70*np.cos(t)*t/8,440+70*np.sin(t)*t/8) for t in np.linspace(.5,9,40)];d.line(P,fill=255,width=11,joint='curve');d.line([(730,512),(860,514),(926,500),(944,452)],fill=255,width=16,joint='curve');d.line([(944,456),(932,424)],fill=255,width=7);d.line([(944,456),(960,426)],fill=255,width=7)
    for k,(x,an) in enumerate(((800,-14),(860,0),(920,14))):
        c=Image.new('L',(90,124),0);e=ImageDraw.Draw(c);e.rounded_rectangle([4,4,84,118],radius=10,fill=255);e.rounded_rectangle([13,13,75,109],radius=6,fill=90);e.ellipse([30,40,58,82],fill=255);c=c.rotate(-an,expand=True,resample=Image.BICUBIC);im.paste(c,(x-c.width//2,622-c.height//2),c)
    G=np.asarray(im,np.float32)/255
    D,_,_=layer([('NO REAL MONEY. EVER.',512,858,58,'mm'),('When your leaves are gone, there’s soup.',512,948,38,'mm')])
    sh=lambda m:np.roll(np.roll(m,4,0),4,1);allm=np.maximum.reduce([A,B,C,D,G]);bg=bg*(1-.6*sh(allm))[...,None]
    copper=ramp(.6+.2*st,['9a4a20','d8843a','ffb860','ffe0a0']);pale=ramp(.75+.12*st,['e0b078','fbe2b0','fff6dc'])
    for m,c in((G,copper),(C,copper),(A,pale),(B,pale),(D,pale)):bg=mix(bg,c,m*np.clip(chip,0,1))
    save('odds',bg,88)
def school(n=1024,seed=510):
    """The Late Room. Top 1024 x 512: the board with the sentence that stops (SENTENCE: the writer may change it). Below: the chalk circle on the
    floor, the line somebody added, the slate with an A, the star chart."""
    SENTENCE=['Tonight you will learn','how to hold on,','and after that']
    from PIL import ImageFont
    base='/usr/share/fonts/truetype/google-fonts/';c=[base+'ofl/gelasio/Gelasio-Italic[wght].ttf',base+'Lora-Italic-Variable.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'];fp=[f for f in c if Path(f).exists()][0]
    F=lambda z:ImageFont.truetype(fp,z);st=strokes(n,n,seed,.35,1.8);b=noise(n,n,80,140,seed+1);dust=noise(n,n,1.4,1.4,seed+2);yy,xx=np.mgrid[:n,:n].astype(np.float32)
    bg=ramp(.38+.12*st+.09*b,['0a1428','14263c','24405a','44647c']);im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im)
    for i,t in enumerate(SENTENCE):d.text((70+[0,6,2][i],98+128*i),t,font=F(88),fill=255,anchor='lm',stroke_width=2,stroke_fill=255)
    w=d.textlength(SENTENCE[-1],font=F(88));d.line([(76+w,372),(100+w,366),(118+w,372)],fill=255,width=6)               # the chalk was put down here
    d.text((536,560),'AFTER WHAT?',font=F(60),fill=255,anchor='lm')
    q=256;cx,cy=256,768                                       # the circle: a spell copied by four generations, one mark in it back to front
    for r in(.93,.86,.52,.47):d.ellipse([cx-r*q,cy-r*q,cx+r*q,cy+r*q],outline=255,width=5 if r in(.93,.52) else 3)
    P=[(cx+.86*q*np.cos(-np.pi/2+i*4*np.pi/7),cy+.86*q*np.sin(-np.pi/2+i*4*np.pi/7)) for i in range(8)];d.line(P,fill=255,width=4)
    for i in range(14):
        a=i*2*np.pi/14;x,y=cx+.69*q*np.cos(a),cy+.69*q*np.sin(a);k=i%5
        if k==0:d.ellipse([x-11,y-11,x+11,y+11],outline=255,width=4)
        if k==1:d.arc([x-14,y-14,x+14,y+14],60 if i!=6 else 240,300 if i!=6 else 480,fill=255,width=5)
        if k==2:d.line([(x-11,y+9),(x,y-12),(x+11,y+9)],fill=255,width=4)
        if k==3:d.line([(x-13,y),(x+13,y)],fill=255,width=4);d.line([(x,y-13),(x,y+13)],fill=255,width=4)
        if k==4:[d.line([(x-12,y+v),(x-4,y+v-6),(x+4,y+v),(x+12,y+v-6)],fill=255,width=3) for v in(-5,6)]
    d.ellipse([cx-46,cy-46,cx+46,cy+46],outline=255,width=5);d.arc([cx-26,cy-34,cx+42,cy+34],100,260,fill=255,width=5)
    d.text((640,870),'A',font=F(190),fill=255,anchor='mm')
    m=np.asarray(im,np.float32)/255;chalk=np.clip(m*(.95+.3*dust),0,1);smear=np.clip(np.asarray(im.filter(ImageFilter.GaussianBlur(9)),np.float32)/255*.35,0,1)
    out=mix(bg,rgb('9fb4c8')*np.ones_like(bg),smear);out=mix(out,rgb('fff4dc')*np.ones_like(bg),chalk*.93)
    # star chart, lower right: pale ink on night blue parchment
    X=(xx-896)/112;Y=(yy-870)/140;c_=ramp(.5+.14*st+.1*b,['1c1450','34287c','5c4cb0','8c80d8']);im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im);r_=np.random.default_rng(5);S=[(790+r_.uniform(10,200),740+r_.uniform(10,260)) for _ in range(15)]
    for a,b_ in zip(S[:9],S[1:9]):d.line([a,b_],fill=170,width=3)
    for i,(x,y) in enumerate(S):e=5+3*(i%3);d.polygon([(x,y-e*1.6),(x+e*.5,y-e*.5),(x+e*1.6,y),(x+e*.5,y+e*.5),(x,y+e*1.6),(x-e*.5,y+e*.5),(x-e*1.6,y),(x-e*.5,y-e*.5)],fill=255)
    c_=mix(c_,rgb('ffe8a8')*np.ones_like(c_),np.asarray(im,np.float32)/255);box_=(xx>=784)&(yy>=720);out=np.where(box_[...,None],c_,out);save('school',out,88)

if __name__=='__main__':
    import sys
    fs=dict(quilt=quilt,sun=sun,parlor=parlor,odds=odds,school=school)
    for k in (sys.argv[1:] or fs):fs[k]()
