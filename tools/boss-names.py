"""The letters of the bosses' names: writes js/data/bossNameLetters.js.   python3 tools/boss-names.py
Every name is baked to outlines, so the game needs no extra fonts. style: 'swash' = as drawn, 'carved' = curves cut into flat
facets like chiseled ice, 'forged' = slab letters with their corners knocked off. Fonts: assets/fonts (all under the OFL or the
GUST license, which both allow this). One unit = 1/100 of the height of a capital letter."""
import os,json,math
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');F=os.path.join(R,'assets/fonts/')
NAMES={'vesperlock':(F+'Fraunces_700Bold.ttf','THE_SHUT_GATE VESPERLOCK','swash',8),
 'captain':(F+'samples/chorus.woff','The Drowned Captain','swash',2),
 'iceTroll':(F+'Fraunces_700Bold.ttf','THE FROST TROLL','carved',9),
 'emberTyrant':(F+'samples/bitter-800.woff','THE FORGE TYRANT','forged',9),
 'hush':(F+'Fraunces_700Bold.ttf','THE HUSH','swash',16),
 'tollkeeper':(F+'Fraunces_700Bold.ttf','THE TOLLKEEPER','swash',7)}
NAMES['unfinished']=(F+'samples/bitter-800.woff','THE UNFINISHED','forged',10)
# a letter that is drawn, not written: in the O of the Tollkeeper hangs his bell, with its lip and the clapper under it
def bell():
    k,cx,y0=.60,54,-24;R=[(50,2),(46,-8),(36,-22),(31,-40),(28,-60),(24,-74),(14,-84),(5,-87)];body=[(cx+x*k,y0+y*k) for x,y in R]+[(cx-x*k,y0+y*k) for x,y in reversed(R)]
    o=lambda cx,cy,rx,ry,n=18,back=False:[(cx+rx*math.sin(i/n*6.2832*(-1 if back else 1)),cy-ry*math.cos(i/n*6.2832)) for i in range(n)]
    return [o(cx,-49,55,56,48),o(cx,-49,42.5,45,48,True),body,o(cx,y0+7,6.5,6)]
# the O of Vesperlock is his lock: js/boss/nameArt.js puts the keyhole into it
def lock():
    o=lambda cx,cy,rx,ry,n=20,back=False:[(cx+rx*math.sin(i/n*6.2832*(-1 if back else 1)),cy-ry*math.cos(i/n*6.2832)) for i in range(n)]
    return [o(50,-50,50,53),o(50,-50,31,34,20,True)]
# the I of the Lighthouse Crab is his lighthouse: foot, tower, balcony, lamp room (open), dome. js/boss/nameArt.js lights the lamp
def tower():
    m=lambda R:[(31+x,y) for x,y in R]+[(31-x,y) for x,y in reversed(R)]
    return [m([(30,0),(30,-7),(22,-10),(16,-74),(27,-78),(27,-85),(17,-85),(17,-88)])[::1]+[],m([(17,-88),(17,-106),(20,-106),(18,-113),(10,-121),(3,-124),(2,-134)]),m([(10,-90),(10,-104)])[::-1]]
NAMES['lighthouseCrab']=(F+'Fraunces_700Bold.ttf','THE LIGHTHOUSE CRAB','swash',7)
# the O of Orren is his dial: a toothed rim. js/boss/nameArt.js puts the hands into it
def dial():
    N=16;rim=[]
    for i in range(N):
        for a,r in((-.30,50),(-.20,56),(.20,56),(.30,50)):t=(i+a)/N*6.2832;rim.append((52+r*math.sin(t),-50-r*math.cos(t)))
    return [rim,[(52+38*math.sin(-i/36*6.2832),-50-38*math.cos(i/36*6.2832)) for i in range(36)]]
NAMES['orren']=(F+'Fraunces_700Bold.ttf','KEEPER_OF_DUSK ORREN','swash',14)
DRAWN={('tollkeeper','O'):(bell,108),('vesperlock','O'):(lock,100),('orren','O'):(dial,106)}
DRAWN['lighthouseCrab','I']=(tower,62)
def flat(font,ch,steps):
    gs=font.getGlyphSet();n=font.getBestCmap()[ord(ch)];p=DecomposingRecordingPen(gs);gs[n].draw(p);out=[];cur=[]
    q=lambda a,b,c,t:tuple((1-t)**2*a[i]+2*t*(1-t)*b[i]+t*t*c[i] for i in (0,1))
    k=lambda a,b,c,d,t:tuple((1-t)**3*a[i]+3*t*(1-t)**2*b[i]+3*t*t*(1-t)*c[i]+t**3*d[i] for i in (0,1))
    for op,a in p.value:
        if op=='moveTo':cur=[a[0]]
        elif op=='lineTo':cur.append(a[0])
        elif op=='qCurveTo':
            pts=list(a)
            if pts[-1] is None:pts=pts[:-1];s=tuple((pts[-1][i]+pts[0][i])/2 for i in(0,1));cur=[s];pts.append(s)
            for i in range(len(pts)-1):
                c=pts[i];e=pts[i+1] if i==len(pts)-2 else tuple((pts[i][j]+pts[i+1][j])/2 for j in(0,1));s=cur[-1]
                cur+=[q(s,c,e,(t+1)/steps) for t in range(steps)]
        elif op=='curveTo':s=cur[-1];cur+=[k(s,*a,(t+1)/steps) for t in range(steps)]
        elif op in('closePath','endPath'):
            if cur and math.dist(cur[0],cur[-1])<1:cur.pop()
            out.append(cur);cur=[]
    return out,font['hmtx'][n][0]
def simple(P,eps):   # keep only the corners that matter (Ramer-Douglas-Peucker on a closed loop)
    def rdp(p):
        if len(p)<3:return p
        a,b=p[0],p[-1];L=math.dist(a,b) or 1
        d=[abs((b[0]-a[0])*(a[1]-c[1])-(a[0]-c[0])*(b[1]-a[1]))/L for c in p[1:-1]];m=max(d);i=d.index(m)+1
        return rdp(p[:i+1])[:-1]+rdp(p[i:]) if m>eps else [a,b]
    i=max(range(len(P)),key=lambda j:math.dist(P[0],P[j]));return rdp(P[:i+1])[:-1]+rdp(P[i:]+[P[0]])[:-1]
def knock(P,c):   # cut every sharp outer corner
    out=[]
    for i,p in enumerate(P):
        a,b=P[i-1],P[(i+1)%len(P)];la,lb=math.dist(a,p),math.dist(p,b)
        if la<c*2.4 or lb<c*2.4:out.append(p);continue
        u=((a[0]-p[0])/la,(a[1]-p[1])/la);v=((b[0]-p[0])/lb,(b[1]-p[1])/lb)
        if u[0]*v[0]+u[1]*v[1]<-.75:out.append(p);continue
        out+=[(p[0]+u[0]*c,p[1]+u[1]*c),(p[0]+v[0]*c,p[1]+v[1]*c)]
    return out
res={}
for id,(file,text,style,track) in NAMES.items():
    f=TTFont(file);H,_=flat(f,'H',4);cap=max(y for c in H for x,y in c);s=100/cap;words=[]
    for word in text.split(' '):
        x=0;let=[]
        for ch in word:
            if ch=='_':x+=34;continue   # a space inside the small first line
            cs,adv=flat(f,ch,8);cs=[[(px*s,-py*s) for px,py in c] for c in cs]
            if style=='carved':cs=[simple(c,2.1) for c in cs]
            elif style=='forged':cs=[knock(simple(c,1.1),5) for c in cs]
            else:cs=[simple(c,.25) for c in cs]
            if (id,ch) in DRAWN and not(id=='orren' and '_' in word):cs,wide=DRAWN[id,ch][0](),DRAWN[id,ch][1];adv=wide/s
            let.append({'x':round(x,1),'w':round(adv*s,1),'d':''.join('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in c)+'Z' for c in cs if len(c)>2)});x+=adv*s+track
        words.append({'w':round(x-track,1),'letters':let})
    res[id]={'style':style,'words':words}
with open(os.path.join(R,'js/data/bossNameLetters.js'),'w') as o:
    o.write("// Made by tools/boss-names.py. Don't edit: change the names there and run it again. Outlines, 100 = the height of a capital letter.\nexport const NAME_LETTERS = {\n")
    for k,v in res.items():o.write(f"  {k}: {json.dumps(v,separators=(',',':'))},\n")
    o.write('};\n')
print({k:[w['w'] for w in v['words']] for k,v in res.items()})
