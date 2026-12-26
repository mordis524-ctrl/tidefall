"""The four creatures of the windy flower hills once more, for the camera right behind the hero (switch nearFoes): python3 tools/atelier/bloomland/bloom_bodies_near.py [blowball twolip kite haymaker]
-> bloom_<name>_near.glb. The same bones, sizes and poses as bloom_bodies.py (js/land/foes/bloomBodies.js moves both), at most a quarter more triangles, one picture of their own (bloom_paint_near.py).
What makes them hold up from three meters: round forms with smooth light, drawing in the picture instead of flat facets, loose ends cut out by the picture's alpha, and seeds in soft layers."""
import sys
ARGS=[a for a in sys.argv[1:]];from bloom_bodies import *
from bloom_paint_near import REG as NREG
K.REG.clear();K.REG.update(NREG);TODO=[a for a in ARGS if a in MINE] or MINE
pal(brow='1a0a16 3a1a1c 5e3024 8a4c30 b87a48 e0b070',head='4a1a36 9a4430 d2822e f0ad48 ffd482 fff2c4',lipc='2a0820 6a1030 a81c3c d83a48 f47a6a ffd0b0',sour='2a0c22 5a1e2e 8c3a34 b8603e e09a60 ffdca0',straw='4a1c3c 96502e cc8a38 ecb84e fbdc82 fff4c4',bulb='3a1430 7a3a34 b4703e dca45a f4d290 fff4cc',warm='5a2440 9a5a5a d0a08c f0d8b8 fff6de ffffff',rope='4a0c2a 8c1a34 cc3038 f0603c ffa060 ffe0a0')
HGT={'blowball':1.75,'twolip':2.1,'kite':2.9,'haymaker':2.7}
def out(name,height):
    LAMPS.clear();K.finish(name,ground=True,floor=False,reach=.35,rig=True,extra=dict(rig=True,creature=True,height=height))
    p=MYOUT/f'{name}.glb';b=p.read_bytes();n=struct.unpack('<I',b[12:16])[0];J_=json.loads(b[20:20+n]);rest=b[20+n:]
    J_['images']=[dict(uri='bloom_near.webp',mimeType='image/webp')];J_['textures']=J_['textures'][:1];J_['asset']['generator']='Tidefall bloomland kit'
    for m in J_['materials']:m['pbrMetallicRoughness']['baseColorTexture']['index']=0
    j=json.dumps(J_,separators=(',',':')).encode();j+=b' '*(-len(j)%4);p.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(j)+len(rest))+struct.pack('<I4s',len(j),b'JSON')+j+rest)
    q=MYOUT/f'{name}.json';info=json.loads(q.read_text());info.pop('palettes',None);q.write_text(json.dumps(info));old=json.loads((MYOUT/f"{name.replace('_near','')}.json").read_text())
    print(name,info['triangles'],'was',old['triangles'],f"{info['triangles']/old['triangles']*100-100:+.0f}%",info['size'],old['size'])
def at(reg,u,v):return K.px(reg,min(1,max(0,u)),min(1,max(0,v)))
def grid(R,uvs,mat='paint',sm=True,flip=None,ao=1,**k):
    """Rows of (point, tint) with a picture coordinate for every corner. flip = a point inside: every face looks away from it."""
    for i in range(len(R)-1):
        for j in range(len(R[i])-1):
            q=[(i,j),(i,j+1),(i+1,j+1),(i+1,j)];P=[Vector(R[a][b][0]) for a,b in q];N=(P[2]-P[0]).cross(P[3]-P[1])
            if flip is not None:
                c=sum(P,Vector((0,0,0)))/4;f=flip(c) if callable(flip) else c-Vector(flip)
                if N.dot(f)<0:q=q[::-1];P=P[::-1]
            U=[uvs(a,b) for a,b in q];T=[R[a][b][1] for a,b in q]
            keep=[n for n in range(4) if (P[n]-P[n-1]).length>1e-5]
            if len(keep)>=3:add([P[n] for n in keep],mat,[T[n] for n in keep],uv=[U[n] for n in keep],sm=sm,ao=ao,**k)
def pipe(path,r_,pal_,v,n=6,reg='plain',caps=(False,True),sq=1,turns=1.,lo=.24,ao=1,mid=.5):
    """A round bar with the picture running along it (x of the region = along)."""
    pts=[Vector(p[:3]) for p in path];R=[];last=None;L=[0]
    for a,b in zip(pts,pts[1:]):L.append(L[-1]+(b-a).length)
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized();g=last or (Vector((0,0,1)) if abs(d.z)<.9 else UP);s=d.cross(g).normalized();u=s.cross(d);last=u;q=path[i][3] if len(path[i])>3 else r_
        if q<.004:R.append([(p,tint(pal_(i/(len(pts)-1)) if callable(pal_) else pal_,(v(i/(len(pts)-1)) if callable(v) else v)+.1))]*(n+1));continue
        R.append([(p+(s*cos(a)+u*sin(a)*sq)*q,tint(pal_(i/(len(pts)-1)) if callable(pal_) else pal_,(v(i/(len(pts)-1)) if callable(v) else v)+lo*((s*cos(a)+u*sin(a)).dot(Vector((-.3,.8,.45)))))) for a in(tau*k/n for k in range(n+1))])
    x0=rng.random()*max(0,1-turns);cen=lambda c:c-min((pts[k].lerp(pts[k+1],t) for k in range(len(pts)-1) for t in(0,.33,.66,1)),key=lambda q:(q-c).length)
    grid(R,lambda i,j:at(reg,x0+turns*L[i]/L[-1],abs(((j/n+mid)%1)*2-1)),flip=cen,ao=ao)
    for on,k,s in((caps[0],0,-1),(caps[1],-1,1)):
        if on and len(set(tuple(p) for p,_ in R[k]))>2:face([p for p,_ in R[k][:-1]],[t for _,t in R[k][:-1]],(pts[-1]-pts[-2]) if s>0 else (pts[0]-pts[1]),reg='plain')
def orb(c,r_,col,uv,n=12,m=7,lat=(-.5,.5),rot=None,arc=(0,tau),ao=1,mat='paint'):
    """A ball, or a cut out of one. col(unit vector) = its shade, uv(unit vector) = picture coordinate. rot turns the cut."""
    c=Vector(c);rr=Vector(r_ if isinstance(r_,(tuple,list)) else (r_,r_,r_));R=[];D=[]
    for i in range(m+1):
        t=(lat[0]+(lat[1]-lat[0])*i/m)*pi;row=[];dr=[]
        for j in range(n+1):
            a=arc[0]+(arc[1]-arc[0])*j/n;d=Vector((sin(a)*cos(t),sin(t),cos(a)*cos(t)));d=rot@d if rot else d;p=c+Vector((d.x*rr.x,d.y*rr.y,d.z*rr.z));row.append((p,col(d)));dr.append(d)
        R.append(row);D.append(dr)
    grid(R,lambda i,j:uv(D[i][j]),flip=c,ao=ao,mat=mat)
def leafy(path,w,pal_,v,upv=(0,1,0),fold=.25,dv=.3,reg='leaf',both=0,u0=0,u1=1):
    """A long leaf along a path: two halves with a fold, the veins run through."""
    pts=[Vector(p) for p in path];n=len(pts);R=[]
    for i in range(n):
        d=(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized();s=d.cross(Vector(upv)).normalized();u=s.cross(d);q=v+dv*i/(n-1);R.append([(pts[i]-s*w[i]+u*w[i]*fold,tint(pal_,q+.10)),(pts[i],tint(pal_,q-.12)),(pts[i]+s*w[i]+u*w[i]*fold,tint(pal_,q+.16))]);R[-1].append(u)
    ups=[r_.pop() for r_ in R]
    grid(R,lambda i,j:at(reg,u0+(u1-u0)*i/(n-1),j/2),flip=lambda c:ups[min(range(n),key=lambda k:(pts[k]-c).length)],ao=.5)

# ================================================================ BLOWBALL
if 'blowball' in TODO:
    fresh();seed(51);BC=Vector((0,1.03,0));LEG=[(1,.62),(1,2.45),(-1,.62),(-1,2.45)]
    B={'root':((0,0,0),None),'ball':((0,.58,0),'root'),'fluff':(tuple(BC),'ball'),'cheekL':((.17,.90,.33),'ball'),'cheekR':((-.17,.90,.33),'ball'),'brow':((0,1.16,.36),'ball'),'lip':((0,.86,.42),'ball')}
    for i,(sd,a) in enumerate(LEG):B[f'leg{i}']=((sd*sin(a)*.10,.40,cos(a)*.10),'root')
    bones(B)
    for i,(sd,a) in enumerate(LEG):                                    # roots: a thick thigh, a knobby knee, three toes that hold on
        s,c=sd*sin(a),cos(a);g=J(.02)
        with node(f'leg{i}'):
            pipe([(s*.04,.46,c*.04,.085),(s*.17,.445,c*.17,.098),(s*.30,.34+g,c*.30,.078),(s*.375,.20,c*.375,.088),(s*.41,.10,c*.41,.062),(s*.45,.052,c*.45,.066)],.05,'tang',lambda t:.50-.20*t,n=8,reg='root',caps=(False,True),turns=.9)
            for q,l in((-.62,.92),(0,1.12),(.62,.92)):x=lambda f,h,w_:(s*(.43+f*.24*l*cos(q))+c*sd*f*.22*l*sin(q),h,c*(.43+f*.24*l*cos(q))-s*sd*f*.22*l*sin(q),w_);pipe([x(-.05,.07,.040),x(.42,.058,.044),x(.80,.036,.028),x(1.08,.022,.003)],.03,'tang',lambda t:.36-.12*t,n=5,reg='root',caps=(False,False),turns=.5)
    with node('root'):turn([(.24,.05,.12),(.30,.17,.30),(.42,.16,.42),(.56,.10,.50),(.70,.11,.52)],pal='stem',n=9,reg='plain',caps=(True,False))
    with node('ball'):
        for i in range(9):                                              # the green collar, folded down and curled at the ends
            a=tau*i/9+.2;o=Vector((sin(a),0,cos(a)));k=.8+.28*(i%2);leafy([Vector((0,.72,0))+o*.10,Vector((0,.70,0))+o*.27*k,Vector((0,.57,0))+o*.385*k,Vector((0,.43,0))+o*.40*k,Vector((0,.385,0))+o*.47*k],[.07,.105,.09,.05,.004],'stem',.34,fold=.22,dv=.34)
        def hc(d):return tint('head',.58+.26*d.y+.10*d.dot(Vector((-.45,.3,.4)))-.14*max(0,-d.y))
        def hp(d):return Vector((d.x*(.37+.03*(d.y<0)),d.y*.36,d.z*.36))
        n,m=20,12;c0=BC+Vector((0,-.06,.07))
        for back in(0,1):                                               # his face is painted once: the back of the head only gets the pits
            R=[]
            for i in range(m+1):
                t=(i/m-.5)*pi;R.append([(c0+hp(Vector((sin(a)*cos(t),sin(t),cos(a)*cos(t)))),hc(Vector((sin(a)*cos(t),sin(t),cos(a)*cos(t))))) for a in(pi*back-pi/2+pi*j/(n/2) for j in range(n//2+1))])
            hy=lambda y:.5-(y-c0.y)/.76;grid(R,lambda i,j:at('heart',.5+(R[i][j][0].x)/.80,(.02+.32*abs(2*hy(R[i][j][0].y)-1)) if back else hy(R[i][j][0].y)),flip=c0)
        from mathutils import Matrix
        for sd in(-1,1):                                                # eyes that have not slept: yellow, a small pupil, a heavy lid pulled down over each
            e=Vector((sd*.148,1.035,.350));look=Matrix.Rotation(sd*.10,3,'Y')@Matrix.Rotation(.03,3,'X')
            orb(e,(.092,.092,.080),lambda d:tint('warm',.80+.18*d.y),lambda d:(lambda q:at('eye',.5+q.x*.62,.5-q.y*.62))(look.inverted()@d),n=9,m=6,arc=(-pi/2-.1,pi/2+.1),ao=.25)
            lid=Matrix.Rotation(-sd*.42,3,'Z')@Matrix.Rotation(-.10,3,'X');orb(e+Vector((0,.004,.002)),(.106,.106,.096),lambda d:tint('head',.40+.30*d.y),lambda d:at('plain',.5+d.x*.3,.5-d.y*.3),n=8,m=3,lat=(.10,.5),rot=lid,arc=(-pi/2-.25,pi/2+.25),ao=.3)
            low=Matrix.Rotation(sd*.16,3,'Z');orb(e+Vector((0,-.002,0)),(.103,.103,.090),lambda d:tint('head',.34+.2*d.y),lambda d:at('plain',.5+d.x*.3,.5-d.y*.3),n=7,m=2,lat=(-.5,-.24),rot=low,arc=(-pi/2,pi/2),ao=.3)
        orb((0,.982,.432),(.046,.052,.050),lambda d:tint('head',.50+.26*d.y),lambda d:at('plain',.5+d.x*.3,.5-d.y*.3),n=8,m=5,arc=(-pi/2,pi/2),ao=.4)          # a small lump of a nose
    with node('brow'):                                                  # brows of dark bristle, thick at the nose
        for sd in(-1,1):
            pipe([(sd*.022,1.085,.448,.024),(sd*.07,1.110,.460,.046),(sd*.16,1.175,.432,.044),(sd*.235,1.222,.372,.030),(sd*.305,1.250,.30,.003)],.03,'brow',.20,n=6,reg='root',caps=(True,False),lo=.34,turns=.6)
            for x,y,z,dx,dy in((.05,1.12,.47,-.030,.040),(.11,1.16,.46,-.005,.048),(.17,1.205,.43,.02,.050),(.23,1.235,.38,.045,.044)):add([(sd*(x-.022),y,z),(sd*(x+.026),y+.012,z-.008),(sd*(x+dx),y+dy,z-.01)][::sd],'paint',[tint('brow',.24)]*2+[tint('brow',.60)],reg='plain',ao=0)
    with node('lip'):                                                   # a sour mouth: two lips, dark between them, one tooth that never fit
        U=[(-.105,.825,.412,.010),(-.062,.868,.444,.019),(-.018,.882,.456,.023),(.018,.882,.456,.023),(.062,.868,.444,.019),(.105,.825,.412,.010)];Lw=[(-.092,.822,.418,.010),(-.05,.838,.446,.022),(0,.846,.458,.027),(.05,.838,.446,.022),(.092,.822,.418,.010)]
        pipe(U,.02,'sour',.40,n=6,reg='plain',caps=(False,False),lo=.34);pipe(Lw,.02,'sour',.52,n=6,reg='plain',caps=(False,False),lo=.34)
        face([(-.10,.826,.414),(-.05,.866,.440),(0,.876,.446),(.05,.866,.440),(.10,.826,.414),(0,.838,.442)],tint('dark',.02),(0,0,1),reg='plain',ao=0)
        for x,h in((.036,.050),(-.045,.026)):c=Vector((x,.852,.470));b=[c+Vector((-.017,0,0)),c+Vector((0,0,.010)),c+Vector((.017,0,0))];tp=c+Vector((.004,h,.002));[face([b[i],b[i+1],tp],[tint('cream2',.66)]*2+[tint('cream2',.95)],(0,0,1),reg='plain',ao=0) for i in range(2)]
    for nm,sd in(('L',1),('R',-1)):                                      # cheeks grow out of the head: red where the breath presses, his own gold at the edge
        ax=Vector((sd*.42,-.10,.90)).normalized()
        with node('cheek'+nm):orb((sd*.185,.895,.325),(.125,.108,.10),lambda d,ax=ax:tint('head',.60+.2*d.y)*(1-ease(.10,.92,d.dot(ax)))+tint('poppy',.62+.16*d.y)*ease(.10,.92,d.dot(ax)),lambda d:at('plain',.5+d.x*.4,.5-d.y*.4),n=12,m=7,ao=.25)
    with node('fluff'):                                                 # the clock: a deep warm layer, then two layers of umbrellas, each seen from above and from the side
        F=Vector((0,-.05,1)).normalized();k0=len(faces);S_=[]
        for N,R_,q,ph,side in((40,.52,.225,0,0),(100,.700,.190,1.7,1)):
            for i in range(N):
                y=1-2*(i+.5)/N;a=i*2.39996+ph;o=Vector((cos(a)*sqrt(1-y*y),y,sin(a)*sqrt(1-y*y)))
                if o.dot(F)>(.66 if side else .52) or y<(-.80 if side else -.72):continue
                S_.append((o,R_+J(.045 if side else .03),q+J(.025),side))
        for o,R,q,side in S_:
            T=BC+o*R;s=o.orthogonal().normalized();u=o.cross(s);tw=J(3)
            if side:
                e=s*cos(tw*2)+u*sin(tw*2);b=BC+o*(R-.34);w=q*.86;t=T+o*.075;add([b-e*w,b+e*w,t+e*w,t-e*w],'paint',[1,1,1],uv=[at('seedside',0,.86),at('seedside',1,.86),at('seedside',1,.04),at('seedside',0,.04)],ao=0)
            C4=[T+(s*cos(tau*j/4+tw)+u*sin(tau*j/4+tw))*q*1.32+o*.060 for j in range(4)];cu=[(0,0),(1,0),(1,1),(0,1)]
            if side:[add([T,C4[j],C4[(j+1)%4]],'paint',[1,1,1],uv=[at('seed',.5,.5),at('seed',*cu[j]),at('seed',*cu[(j+1)%4])],ao=0) for j in range(4)]
            else:add(C4,'paint',[1,1,1],uv=[at('seed',*c) for c in cu],ao=0)
        def col(p):
            d=p-BC;l=d.length;h=d.normalized();sky=.5+.5*h.y;c=C('cc9ad8')*(1-ease(.04,.52,sky))+C('fff4da')*ease(.04,.52,sky);c=c*(.88+.16*max(0,h.dot(Vector((-.4,.75,.5)))));g=1-ease(.44,.80,l);return c*(1-g)+C('e88a3a')*g*(.60+.40*sky)
        shine(k0,'ember',lambda p:col(p)*.90)
        for f in faces[k0:]:f['w']=[1]*len(f['P'])                    # the vertex color's alpha: how much of a seed is there
    out('bloom_blowball_near',HGT['blowball'])

# ================================================================ TWO-LIPS
if 'twolip' in TODO:
    fresh();seed(52);HY=1.20;bones({'root':((0,0,0),None),'coil':((0,.24,0),'root'),'head':((0,HY,0),'root'),'up':((0,HY+.02,.02),'head'),'low':((0,HY+.02,.02),'head'),'tongue':((0,HY,.08),'head'),'leafL':((.10,.26,0),'root'),'leafR':((-.10,.26,0),'root')})
    with node('root'):                                                  # a bulb that pulled itself out, its brown paper coming off
        n=12;PR=[(.0,.09,.20),(.055,.245,.36),(.14,.305,.52),(.235,.235,.62),(.32,.115,.66),(.375,.07,.80)];R=[[(Vector((sin(tau*j/n)*r_*(1+.05*sin(3*tau*j/n)),y,cos(tau*j/n)*r_*(1+.05*sin(3*tau*j/n)))),tint('bulb',v+.12*sin(-tau*j/n)+.05*(j%2))) for j in range(n+1)] for y,r_,v in PR];grid(R,lambda i,j:at('skin',i/5,abs((j/n*2)%2-1)),flip=(0,.15,0))
        for a in(.5,2.7,4.6):o=Vector((sin(a),0,cos(a)));leafy([o*.25+UP*.06,o*.335+UP*.15,o*.31+UP*.25,o*.36+UP*.33],[.10,.115,.075,.004],'bulb',.34,upv=o,fold=-.25,dv=.3,reg='skin')
        for i in range(8):a=tau*i/8+.3;s,c=sin(a),cos(a);k=.8+.35*(i%3)/2;pipe([(s*.15,.06,c*.15,.034),(s*.29*k,.052,c*.29*k,.026),(s*.42*k+J(.05),.012,c*.42*k+J(.05),.003)],.03,'cream2',.46,n=4,reg='root',caps=(False,False),turns=.5)
    with node('coil'):n=27;pipe([(sin(t*tau*3.6)*(.19-.06*t),.25+t*.94,cos(t*tau*3.6)*(.19-.06*t),.066-.012*t) for t in np.linspace(0,1,n)],.06,'stem',lambda t:.44+.12*t,n=8,reg='leaf',caps=(False,False),turns=1,lo=.30,mid=0)
    for nm,sd in(('L',1),('R',-1)):
        with node('leaf'+nm):leafy([(sd*.09,.26,0),(sd*.20,.50,.01),(sd*.38,.74,.05),(sd*.60,.885,.10),(sd*.82,.885,.15),(sd*1.0,.765,.19),(sd*1.12,.60,.22)],[.07,.14,.185,.20,.17,.10,.004],'stem',.34,upv=(-sd*.4,.9,0),fold=.34,dv=.36)
    LEN=1.10;prof=lambda t:.085+.325*sin(pi*min(1,t*1.12))**.70*(1-.26*ease(.62,1,t))
    seam=lambda t:.30*ease(.62,.10,t)-.16*ease(.55,1,t)                  # the line between the lips is no straight cut: it climbs toward the corner of the mouth, so even shut he smirks
    def petalp(a,t,o=0):return Vector((cos(a)*(prof(t)+o)*1.04,HY+sin(a)*(prof(t)+o)*.96,LEN*t+.02))
    W=lambda t:min(1,.62+1.6*t)*(1 if t<.55 else max(0,1-((t-.55)/.45)**2.3)**.62)   # how much of its width a petal has
    def pet(side,k,lift,tipz):
        """k = -1, 0, 1: left, middle, right petal of a lip. Outside in color, inside dark, both meet in one thin edge."""
        base=pi/2*side;T_=[0,.07,.16,.28,.42,.56,.70,.82,.92,1.0];J5=[-1,-.55,0,.55,1];O=[];I=[]
        for t in T_:
            lo_,hi_=(seam(t),pi-seam(t)) if side>0 else (pi+(-seam(t)),tau+seam(t));wd=hi_-lo_;c_=lo_+wd*(.5+k*.335);hw=wd*(.5 if not k else .36)*.44/.44*(.42 if not k else .46)*W(t)*1.0
            ro=[];ri=[]
            for q in J5:
                a=c_+q*hw
                if k:a=min(max(a,lo_+.015),hi_-.015)
                bow_=(1-q*q);o=lift+.030*bow_*sin(pi*min(1,t+.1))+.05*ease(.80,1,t)*(1 if tipz else .3);z=t*tipz_(k,side)
                p=petalp(a,z,o);v=.20+.42*ease(0,.5,t)+.13*sin(a)+.20*ease(.7,1,t)-.14*(1-bow_)*(1-ease(.8,1,t));cc=tint('poppy',v);f=.80*(1-ease(.02,.22,t));cc=cc*(1-f)+tint('stem',.62+.12*sin(a))*f*.55+tint('gold',.62)*f*.45
                ro.append((p,cc));ri.append((petalp(a,z,o-(.040*bow_)),tint('dark',.20+.36*t*t)*.6+tint('lipc',.16+.36*t)*.4))
            O.append(ro);I.append(ri)
        ax=lambda c:Vector((c.x,c.y-HY,0));grid(O,lambda i,j:at('petal',.5+J5[j]*.5,1-T_[i]),flip=ax,ao=.6);I=[r_[::2] for r_ in I];grid(I,lambda i,j:at('gum',T_[i],.5+J5[j*2]*.5),flip=lambda c:-ax(c),ao=.2);return O
    tipz_=lambda k,side:1.0 if k==0 else .93
    for nm,side in(('up',1),('low',-1)):
        with node(nm):
            pet(side,-1,0,1);pet(side,1,0,1);pet(side,0,.018,1)
            for s_ in(0,1):                                              # the lip itself, fat and wet, from the corner of the mouth to the front, and the teeth in it
                sm_=lambda t:(seam(t) if side>0 else -seam(t));A_=lambda t,s_=s_:(sm_(t) if side>0 else tau-sm_(t)) if s_ else (pi-sm_(t) if side>0 else pi+sm_(t))
                sg=1 if side>0 else -1;E=[]
                for t in np.linspace(.13,.915,8):p=petalp(A_(t),t,.004);E.append((*(p+Vector((0,sg*.016,0))),.012+.030*sin(pi*min(1,(t-.08)/.80))**.7))
                pipe(E,.03,'lipc',.38,n=5,reg='plain',caps=(False,True),lo=.42,ao=.3)
                TE=(.34,.50,.66,.82) if side>0 else (.42,.58,.74,.88)
                for n_,t in enumerate(TE):
                    c=petalp(A_(t),t,.012);ix=-1 if c.x>0 else 1;l=(.115+.10*t)*(1.25 if n_==2 and side>0 and s_ else 1)*(1+J(.12));w=.036;d=-sg;b=[c+Vector((ix*.03,0,-w)),c+Vector((-ix*.018,0,0)),c+Vector((ix*.03,0,w))]
                    m_=[p+Vector((-ix*.012,d*l*.55,.0)) for p in(b[0].lerp(b[2],.18),b[1],b[2].lerp(b[0],.18))];tp=c+Vector((ix*.030,d*l,.02))
                    for i in range(3):j=(i+1)%3;o=(b[i]+b[j])/2-(b[0]+b[1]+b[2])/3;face([b[i],b[j],m_[j],m_[i]],[tint('warm',.42)]*2+[tint('warm',.84)]*2,o,reg='plain',ao=0,sm=True);face([m_[i],m_[j],tp],[tint('warm',.84)]*2+[tint('warm',1)],o,reg='plain',ao=0,sm=True)
            for a in(pi/2*side-.55,pi/2*side,pi/2*side+.55):              # and one behind every tip, hooked inward
                c=petalp(a,.90,-.03);ii=Vector((-cos(a),-sin(a),0));l=.15;s_=Vector((-sin(a),cos(a),0))*.040;b=[c-s_,c+Vector((0,0,.035)),c+s_];tp=c+ii*l+Vector((0,0,.03))
                for i in range(3):p,q=b[i],b[(i+1)%3];face([p,q,tp],[tint('warm',.5)]*2+[tint('warm',.98)],(p+q)/2-(b[0]+b[1]+b[2])/3,reg='plain',ao=0)
    with node('head'):
        for i in range(6):a=tau*i/6+.26;o=Vector((cos(a),sin(a),0));leafy([Vector((0,HY,-.03))+o*.06,Vector((0,HY,.07))+o*.245,Vector((0,HY,.22))+o*.395,Vector((0,HY,.33))+o*.435,Vector((0,HY,.38))+o*.50],[.06,.085,.066,.032,.003],'stem',.36,upv=o,fold=-.2,dv=.36)
        orb((0,HY,-.02),(.11,.11,.10),lambda d:tint('stem',.44+.2*d.y),lambda d:at('leaf',.5+d.x*.2,.5+d.y*.3),n=8,m=5)
        k0=len(faces);orb((0,HY,.20),(.22,.20,.10),lambda d:C('ffffff'),lambda d:at('white',.5,.5),n=9,m=4);shine(k0,'ember',lambda p:C('ffb03a')*.8 if p.z>.26 else C('a0202a')*.7)
    with node('tongue'):
        for x,y,l in((0,-.05,.44),(-.09,.02,.34),(.09,.02,.34)):
            k0=len(faces);tube([(x*.4,HY+y*.4,.20,.020),(x,HY+y,.20+l*.6,.020),(x*1.4,HY+y*1.5,.20+l,.022)],.02,pal='gold',v=.8,n=4,reg='white');ball((x*1.4,HY+y*1.5,.22+l),.050,pal='gold',v=.9,n=6,m=4,reg='white');shine(k0,'ember',lambda p:C('ffe27a') if p.z>.45 else C('ff8a2a')*.8)
    out('bloom_twolip_near',HGT['twolip'])

# ================================================================ LOOSE KITE
if 'kite' in TODO:
    fresh();seed(53);KY=1.95;S_=1.12;N_=8
    B={'root':((0,0,0),None),'kite':((0,KY,0),'root'),'jaw':((0,KY-.20,.12),'kite'),'line':((0,KY-.05,-.10),'kite')};TY=KY-1.02*S_
    for i in range(N_):B[f'tail{i}']=((0,TY-.30*i,-.02),f'tail{i-1}' if i else 'kite')
    bones(B);top,bot,lf,rt=(0,.86),(0,-1.02),(.74,.22),(-.74,.22)
    def sail(x,y,z=0):
        u=abs(x)/.74;w=(y-.22)/(.64 if y>.22 else 1.24);return Vector((x*S_,KY+y*S_,.15*(u**1.5)+.12*w*w-.10*(1-u)*(1-abs(w))+.018*sin(x*19+y*4)*(1-u)*max(0,1-abs(w))**.5+z))
    kuv=lambda x,y:at('kite',x/.80*.5+.5,(.90-y)/1.96);sh=lambda x,y,b=0:(C('ffffff')*(.80+.20*ease(-.9,.7,y)-.13*(1-ease(0,.12,abs(x)))-.10*(1-ease(0,.10,abs(y-.22)))))*(np.array([.60,.50,.62]) if b else 1)
    with node('kite'):
        n=5
        for a in(top,bot):
            for b in(lf,rt):
                pt=lambda i,j:(b[0]*i/n,.22+(a[1]-.22)*j/n)
                for i in range(n):
                    for j in range(n-i):
                        for tri in([(i,j),(i+1,j),(i,j+1)],[(i+1,j),(i+1,j+1),(i,j+1)]):
                            if tri[1][0]+tri[1][1]>n or tri[2][0]+tri[2][1]>n:continue
                            q=[pt(*z) for z in tri];P=[sail(*z) for z in q];Q=[p-Vector((0,0,.028)) for p in P];f=1 if (P[1]-P[0]).cross(P[2]-P[0]).z>0 else -1
                            add(P[::f],'paint',[sh(*z) for z in q][::f],uv=[kuv(*z) for z in q][::f],sm=True,ao=.4);add(Q[::-f],'paint',[sh(*z,1) for z in q][::-f],uv=[kuv(*z) for z in q][::-f],sm=True,ao=.4)
        zz=lambda p,d:p+Vector((0,0,d))                                   # spars of split cane, lashed where they cross, and worn knobs
        pipe([(*zz(sail(0,.95),-.05),.030),(*zz(sail(0,.5),-.055),.036),(*zz(sail(0,.0),-.06),.036),(*zz(sail(0,-.6),-.055),.034),(*zz(sail(0,-1.06),-.05),.026)],.034,'gold',.30,n=6,reg='wood',caps=(True,True),lo=.3)
        pipe([(*zz(sail(x,.22),-.045),.034) for x in(.84,.42,0,-.42,-.84)],.034,'gold',.34,n=6,reg='wood',caps=(True,True),lo=.3)
        for p,r_ in((sail(0,.955),.064),(sail(.845,.22),.060),(sail(-.845,.22),.060)):orb(zz(p,-.045),(r_,r_,r_),lambda d:tint('gold',.52+.34*d.y),lambda d:at('wood',.3+d.x*.12,.5-d.y*.3),n=7,m=5)
        c=sail(0,.22)
        for t in(.9,-.9):pipe([(*(c+Vector((sin(t+sg*.0)*.0+k*.055*(1 if t>0 else -1),k*.062,.004 if abs(k)<1.2 else -.05))),.017) for k in(-.9,0,.9)],.017,'cream2',.62,n=4,reg='weave',caps=(False,False),turns=.25)
        for sd in(-1,1):                                                # two buttons that don't match. The bigger one hangs a little
            c=sail(sd*.23,.10 if sd>0 else .12)+Vector((0,0,.028));r_=.142 if sd>0 else .112;n_=12;rm=lambda q,z,v:[(c+Vector((sin(tau*i/n_)*r_*q,cos(tau*i/n_)*r_*q,z)),tint('gold',v+.18*cos(tau*i/n_-.6))) for i in range(n_+1)]
            grid([rm(1.22,-.045,.02),rm(1.04,.030,.20)],lambda i,j:at('dark',.5,.5),flip=(c.x,c.y,c.z-.5),ao=0);k0=len(faces)
            face_=[rm(1.04,.030,1),rm(.80,.046,1),rm(.62,.026,1)];buv=lambda q,i:at('button',.5+sin(tau*i/n_)*.5*q,.5-cos(tau*i/n_)*.5*q)
            grid(face_,lambda i,j:buv((1,.80,.62)[i],j),flip=(c.x,c.y,c.z-1),ao=0)
            for i in range(n_//2):a,b,e=2*i,2*i+1,2*i+2;P=[c+Vector((0,0,.030))]+[c+Vector((sin(tau*k/n_)*r_*.62,cos(tau*k/n_)*r_*.62,.026)) for k in(e,b,a)];add(P,'paint',[1]*4,uv=[at('button',.5,.5)]+[buv(.62,k) for k in(e,b,a)],ao=0)
            shine(k0,'ember',C('ffffff')*.88)
            pipe([(*zz(sail(sd*.03,.205),.075),.022),(*zz(sail(sd*.09,.245),.085),.044),(*zz(sail(sd*.24,.345),.075),.038),(*zz(sail(sd*.36,.375),.055),.024),(*zz(sail(sd*.45,.365),.035),.004)],.03,'dark',.30,n=5,reg='cloth',caps=(True,False),lo=.40,turns=.6)     # brows: strips of black felt
    with node('jaw'):                                                   # the mouth is a rip. Somebody tried to sew it shut, and he laughs through the stitches
        up_=[(-.37,-.115),(-.27,-.215),(-.15,-.245),(0,-.255),(.15,-.245),(.28,-.205),(.40,-.075)];lo_=[(-.37,-.115),(-.25,-.275),(-.13,-.345),(0,-.370),(.14,-.350),(.27,-.275),(.40,-.075)]
        for a,b in zip(range(6),range(1,7)):face([zz(sail(*up_[a]),.030),zz(sail(*up_[b]),.030),zz(sail(*lo_[b]),.030),zz(sail(*lo_[a]),.030)],tint('dark',.0),(0,0,1),reg='dark',ao=0)
        for L,s_ in((up_,1),(lo_,-1)):pipe([(*zz(sail(x,y),.036),.006 if k in(0,6) else .017) for k,(x,y) in enumerate(L)],.015,'lipc',.34,n=3,reg='plain',caps=(False,False),lo=.4)
        for k in range(1,6):                                             # rag teeth
            for L,d in((up_,-1),(lo_,1)):
                x,y=L[k];x+=.05*(1 if d>0 else -.4);h=.062;face([zz(sail(x-.045,y+.008*d),.040),zz(sail(x+.045,y+.008*d),.040),zz(sail(x+.008,y+d*h),.050)],[tint('warm',.62)]*2+[tint('warm',.95)],(0,0,1),reg='plain',ao=0)
        for k,t in((0,.45),(1,.35),(2,.3),(3,.4),(4,.45),(5,.35)):
            a=Vector(up_[k]).lerp(Vector(up_[k+1]),t);b=Vector(lo_[k]).lerp(Vector(lo_[k+1]),t);e=(a-b).normalized()*.05;pipe([(*zz(sail(*(a+e)),.028),.012),(*zz(sail(*((a+b)/2+Vector((.012,0)))),.066),.015),(*zz(sail(*(b-e)),.028),.012)],.014,'rope',.30,n=4,reg='weave',caps=(False,False),turns=.3)
    with node('line'):
        pipe([(0,KY-.02,-.155,.016),(.03,KY-.14,-.30,.014),(.02,KY-.30,-.40,.014),(.10,KY-.55,-.46,.013),(.05,KY-.82,-.62,.013),(.16,KY-.98,-.80,.012)],.014,'cream2',.62,n=4,reg='weave',caps=(False,False));orb((.0,KY-.02,-.150),.040,lambda d:tint('cream2',.6+.3*d.y),lambda d:at('weave',.2+d.x*.1,.5-d.y*.4),n=6,m=4)
        for x,z in((.10,-.90),(.24,-.86),(.20,-.94)):tube([(.16,KY-.98,-.80,.009),(x,KY-1.10,z,.002)],.008,pal='cream2',v=.8,n=3,caps=False)
    BOW=[('mag',.54),('corn',.52),('butter',.62),('poppy',.54)]
    for i in range(N_):
        y=TY-.30*i;w=.075-.004*i
        with node(f'tail{i}'):
            pl,v=('cream2',.66) if i%2 else ('poppy',.60);R=[[(Vector((sx*w*(1-.05*k),y+.012-.107*k,-.02+.016*sin(k*2.1+i)+.010*sx)),tint(pl,v+.12*sin(k*2.1+i)-.05*sx)) for sx in(-1,1)] for k in range(4)]
            grid(R,lambda a,b:at('cloth',a/3*.5,.2+.6*b),flip=(0,y,-5),ao=.15);R2=[[(p-Vector((0,0,.008)),t*.75) for p,t in q] for q in R];grid(R2,lambda a,b:at('cloth',a/3*.5,.2+.6*b),flip=(0,y,5),ao=.15)
            if i%2==1:                                                   # real bows: two loops with a fold, two ends
                pl,v=BOW[(i//2)%4];k=1.15-.05*i;c=Vector((0,y-.04,.02));orb(c,(.050*k,.058*k,.048*k),lambda d:tint(pl,v+.05+.26*d.y),lambda d:at('bow',.3+d.x*.2,.5-d.y*.4),n=6,m=4)
                for sd in(-1,1):
                    R=[[(c+Vector((sd*k*x,k*(h*q+.012*x*9),z+.035*q*q*(x>.1))),tint(pl,v+.20*q*.7+sh_)) for q in(-1,0,1)] for x,h,z,sh_ in((.02,.030,.015,-.26),(.12,.085,.075,-.04),(.23,.135,.060,.10),(.305,.150,.0,.02))]
                    grid(R,lambda a,b:at('bow',a/3*.86,b/2),flip=(c.x,c.y,-5),ao=0);grid([[(p-Vector((0,0,.03*(1 if a else 0)+.008)),t*.66) for p,t in q] for a,q in enumerate(R)],lambda a,b:at('bow',a/3*.86,b/2),flip=(c.x,c.y,5),ao=0)
            if i==N_-1:
                for sd in(-1,1):face([(0,y-.28,-.02),(sd*w,y-.30,-.02),(sd*w*1.8,y-.50,-.02)],[tint('cream2',.6)]*2+[tint('cream2',.9)],(0,0,1),reg='cloth',ao=0)
    out('bloom_kite_near',HGT['kite'])

# ================================================================ HAYMAKER
def skirt(y,R,l,n,v,at_=(0,0),flare=.35,sq=1,skip=None,ph=0,rows=2,up=.03,ring=None,lift=0,sp=.30):
    """A skirt of loose hay: one strip of the picture's fringe all around, uneven, bent outward. ring(a) = its own center line (point, outward)."""
    u=rng.randrange(4)*.25;L=[l*rng.uniform(1-sp,1+sp*.7) for _ in range(n)];ja=[J(.10) for _ in range(n)];dv=[J(.05) for _ in range(n)]
    def pt(i,t):
        i_=i%n;a=tau*(i+ja[i_]*(t>0))/n+ph;o=Vector((sin(a),0,cos(a)*sq));c=Vector((at_[0],y,at_[1]));b=o*(R*.93+L[i_]*flare*(t**.7))+UP*(up-(L[i_]+up)*t+lift*sin(a*2+ph)) if not ring else None
        return c+b,a
    for i in range(n):
        a=tau*(i+.5)/n+ph
        if skip and skip(a):continue
        T=[k/rows for k in range(rows+1)];uu=lambda j:abs(((u+j*.25)%2)-1)
        G=[[(pt(j,t)[0],tint('straw',v+dv[j%n]+.10*sin(-tau*j/n-ph)-.10*(1-t)*(t<.1)+.10*t)) for j in(i,i+1)] for t in T]
        grid(G,lambda a_,b_:at('fringe',uu(i+b_),.02+.96*T[a_]),flip=(at_[0],y-l*.5,at_[1]),ao=.55)
def spray(p,d,l=.4,w=.3,v=.6,n=3,bend_=.2,turn_=0):
    """A tuft that sticks out: the fringe on n crossed cards."""
    d=Vector(d).normalized();s=d.orthogonal().normalized();u=d.cross(s);p=Vector(p)
    for i in range(n):
        a=pi*i/n+turn_+J(.2);e=s*cos(a)+u*sin(a);f=d.cross(e);ll=l*rng.uniform(.8,1.15);x=rng.random()*.6
        G=[[(p+d*ll*t+f*bend_*ll*t*t*(1 if i%2 else -1)+e*sd*w*(.32+.5*t),tint('straw',v-.16+.30*t)) for sd in(-1,1)] for t in(0,.5,1)];grid(G,lambda a_,b_:at('fringe',x+.36*b_,.10+.88*a_/2),flip=lambda c,f=f:f,ao=.15)
if 'haymaker' in TODO:
    fresh();seed(54);SH=1.72;FX,FY,FZ=1.30,.52,.34
    B={'root':((0,0,0),None),'body':((0,.55,0),'root'),'chest':((0,1.25,0),'body'),'head':((0,1.90,.14),'chest'),'fork':((.12,1.72,-.60),'chest'),'legL':((.38,.55,0),'root'),'legR':((-.38,.55,0),'root')}
    for nm,sd in(('L',1),('R',-1)):B['arm'+nm]=((sd*.70,SH,.06),'chest');B['fore'+nm]=((sd*1.18,1.26,.16),'arm'+nm);B['fist'+nm]=((sd*FX,.80,FZ),'fore'+nm);B['hot'+nm]=((sd*FX,FY,FZ),'fist'+nm)
    bones(B)
    def hay(R,at_=(0,0),n=14,wob=.035,rep=2,cap=(False,False)):
        """A stack from rings (height, half width, half depth, middle z, shade): the stalks hang down it."""
        G=[];ww=[[J(wob) for _ in range(n)] for _ in R]
        for i,(y,rx,rz,z,v) in enumerate(R):G.append([(Vector((at_[0]+sin(tau*k/n)*rx*(1+ww[i][k%n]),y,at_[1]+z+cos(tau*k/n)*rz*(1+ww[i][k%n]))),tint('straw',v+.12*sin(-tau*k/n)+.05*cos(tau*k/n)+.8*ww[i][k%n])) for k in range(n+1)])
        y0,y1=R[0][0],R[-1][0];cy=lambda c:Vector((c.x-at_[0],(c.y-(y0+y1)/2)*.6,c.z-at_[1]));grid(G,lambda i,j:at('straw',(R[i][0]-y0)/(y1-y0),abs((j/n*rep*2+.5)%2-1)),flip=cy)
        for on,k,s in((cap[0],0,-1),(cap[1],-1,1)):
            if on:face([p for p,_ in G[k][:-1]],[t for _,t in G[k][:-1]],(0,s,0),reg='straw')
    away=lambda a:abs(((a+pi)%tau)-pi)
    for nm,sd in(('L',1),('R',-1)):
        with node('leg'+nm):
            hay([(.02,.31,.31,.02,.22),(.14,.28,.28,.02,.36),(.32,.215,.215,.02,.38),(.46,.27,.27,.02,.34),(.72,.34,.34,.02,.26)],(sd*.38,0),n=10,rep=1);pipe([(sd*.38+sin(a)*.232,.335+.012*sin(a*2),.02+cos(a)*.232,.036) for a in np.linspace(0,tau,9)],.036,'rope',.40,n=4,caps=(False,False),reg='weave',turns=.8)
            skirt(.27,.235,.27,10,.44,(sd*.38,.02),flare=.62,rows=2,sp=.12)
    with node('body'):
        hay([(.44,.52,.47,0,.12),(.60,.84,.74,0,.22),(.80,.93,.83,.0,.30),(1.00,.93,.83,.0,.38),(1.22,.89,.79,.02,.40),(1.42,.62,.56,.02,.30)],n=16,rep=2,cap=(True,False))
        skirt(.66,.80,.40,14,.30,sq=.88,flare=.10,ph=.2,sp=.35);skirt(.92,.905,.46,15,.42,sq=.89,flare=.22,ph=.1,sp=.35)
        pipe([(sin(a)*.985,1.00+.028*sin(3*a),cos(a)*.885,.048) for a in np.linspace(0,tau,17)],.048,'rope',.42,n=5,caps=(False,False),reg='weave',turns=1)
        kn=Vector((.30,1.00,.89));orb(kn,(.085,.070,.065),lambda d:tint('rope',.44+.3*d.y),lambda d:at('weave',.3+d.x*.12,.5-d.y*.4),n=7,m=4)   # the knot he was tied with, two ends
        for q in(((.06,-.10,.04),(.10,-.26,.05)),((-.05,-.10,.045),(-.03,-.30,.03))):pipe([(*kn,.036),(*(kn+Vector(q[0])),.034),(*(kn+Vector(q[1])),.030)],.03,'rope',.44,n=4,reg='weave',caps=(False,True),turns=.3)
    with node('chest'):
        hay([(1.10,.45,.40,.03,.20),(1.18,.84,.72,.03,.38),(1.45,.90,.74,.05,.46),(1.70,.84,.70,.08,.56),(1.92,.66,.57,.10,.64),(2.12,.36,.34,.10,.62)],n=16,rep=2)
        skirt(1.44,.885,.40,15,.50,(0,.05),sq=.84,flare=.22,ph=.15,sp=.35);skirt(1.74,.80,.42,14,.60,(0,.08),sq=.86,flare=.26,ph=.0,sp=.35);skirt(1.98,.55,.36,12,.70,(0,.10),sq=.90,flare=.52,ph=.2,skip=lambda a:away(a)<.55)
        for sd in(-1,1):spray((sd*.58,1.86,.04),(sd*.8,.95,.05),.46,.30,.62,n=3,bend_=.25)
        k0=[((.55,1.97,.36),(.35,.85,.5),.17,'poppy',.60),((.73,1.80,.47),(.6,.6,.6),.13,'corn',.62),((-.66,1.94,.22),(-.5,.9,.3),.14,'corn',.60)]
        for c,d,r_,pl,v in k0:                                            # poppy and cornflower that came along with the hay
            c,d=Vector(c),Vector(d).normalized();s=d.orthogonal().normalized();u=d.cross(s);P=[c+(s*cos(tau*i/6)+u*sin(tau*i/6))*r_*1.15+d*r_*.32 for i in range(6)]
            for i in range(6):j=(i+1)%6;g=lambda i:at('flower',.5+.5*cos(tau*i/6),.5+.5*sin(tau*i/6));q=[(c,at('flower',.5,.5)),(P[i],g(i)),(P[j],g(j))];q=q if (P[i]-c).cross(P[j]-c).dot(d)>0 else [q[0],q[2],q[1]];add([a for a,_ in q],'paint',[tint(pl,v+.12)]+[tint(pl,v+.10*(k%2)) for k in(i,j)],uv=[b for _,b in q],ao=0)
    with node('head'):                                                  # no neck, no face: a hole in the hay, and something in there is awake
        hay([(1.76,.40,.38,.28,.34),(1.96,.50,.42,.22,.48),(2.18,.485,.42,.19,.58),(2.36,.38,.36,.18,.64),(2.49,.22,.23,.17,.70),(2.56,.05,.05,.16,.78)],n=14,rep=2)
        ci=Vector((0,2.055,.640));n=14;hole_=[(sin(tau*i/n)*.355,cos(tau*i/n)*.235-.03*abs(sin(tau*i/n))) for i in range(n+1)];zed=lambda x:.085-.40*abs(x)
        ring_=lambda q,dz,v:[(ci+Vector((x*q,y*q,zed(x*q)+dz)),tint('dark',v)) for x,y in hole_]
        grid([ring_(1.06,.015,.34),ring_(.86,.005,.10)],lambda i,j:at('dark',.5,.5),flip=(0,2.05,-9),ao=0)
        for i in range(n):face([ring_(.86,.005,.06)[i][0],ring_(.86,.005,.06)[i+1][0],ci+Vector((0,0,.07))],tint('dark',.0),(0,0,1),reg='dark',ao=0)
        def rim(a0,a1,m_,q0,q1,l0,l1,v,inn,dz=.05):                       # hay pulled together around the hole: it hangs over the eyes like a brow and stands up from below like bad teeth
            G=[]
            u=rng.random()*.4
            for t in(0,.5,1):
                row=[]
                for j in range(m_+1):
                    a=a0+(a1-a0)*j/m_;x,y=sin(a),cos(a);l=l0+(l1-l0)*abs(2*j/m_-1);k=(q0*(1-t)+q1*t);px_,py_=x*.355*k,(y*.235-.03*abs(x))*k;p=ci+Vector((px_,py_,zed(px_)+dz*sin(pi*(t*.8+.1))+.05));p-=Vector((x*.2,y,0)).normalized()*(l*t if inn else 0);row.append((p,tint('straw',v+.14*y+.16*t*(1 if y>0 else .4)-.12*(t==1)+J(.03))))
                G.append(row)
            grid(G,lambda i,j:at('fringe',u+.6*j/m_*(1 if a1-a0>2 else .6),.06+.92*i/2),flip=(0,2.05,-9),ao=.2)
        def mane(a0,a1,m_,l,v,dz,q0=.98,back=.20):                        # hay combed outward from the hole, loose ends all around
            u=rng.randrange(5)*.2;LL=[l*rng.uniform(.80,1.22) for _ in range(m_+1)];G=[]
            for t in(0,.45,1):
                row=[]
                for j in range(m_+1):
                    a=a0+(a1-a0)*j/m_;x,y=sin(a),cos(a);px_,py_=x*.355*q0,(y*.235-.03*abs(x))*q0;o=Vector((x*1.0,y*.92,0));p=ci+Vector((px_,py_,zed(px_)+dz))+o*LL[j]*t-Vector((0,0,1))*(back*t*t+abs(x)*.16*t)+Vector((0,0,.05*sin(pi*t)));row.append((p,tint('straw',v+.18*y+.12*t+J(.03)-.10*(t==0))))
                G.append(row)
            grid(G,lambda i,j:at('fringe',abs((u+j*.2)%2-1),.05+.93*i/2),flip=(0,2.05,-9),ao=.2)
        mane(0,tau,16,.33,.50,.030);mane(.2,tau+.2,16,.21,.62,.075,q0=1.02,back=.10)
        rim(-1.30,.0,5,1.30,.98,.150,.02,.72,1,.13);rim(.0,1.30,5,1.30,.98,.150,.02,.72,1,.13);rim(1.9,tau-1.9,6,1.25,1.0,.070,.02,.50,1,.09)      # the brow, lowest over the nose, and a ragged lower lip
        skirt(2.46,.20,.46,11,.70,(0,.17),flare=.62,ph=.1,skip=lambda a:away(a)<.62,sp=.3);skirt(2.22,.46,.40,13,.58,(0,.22),sq=.92,flare=.30,ph=.3,skip=lambda a:away(a)<1.15,sp=.3)
        spray((0,2.44,.13),(.12,1,-.25),.46,.24,.66,n=3,bend_=.3)
        for sd in(-1,1):                                                # ember eyes, slanted, with a slit
            k0=len(faces);c=ci+Vector((sd*.155,-.045,.150));O=[Vector(z)*1.22 for z in((-sd*.120,-.052,0),(-sd*.045,-.090,.004),(sd*.055,-.066,-.012),(sd*.130,.020,-.03),(sd*.135,.082,-.034),(sd*.02,.040,.0))];m=Vector((sd*.012,-.018,.012))
            for i in range(6):a,b=O[i],O[(i+1)%6];face([c+a,c+b,c+b*.55+m*.45,c+a*.55+m*.45],tint('gold',.8),(0,0,1),reg='white',ao=0);face([c+a*.55+m*.45,c+b*.55+m*.45,c+m],tint('gold',.8),(0,0,1),reg='white',ao=0)
            shine(k0,'ember',lambda p,q=c+m:C('fff0a0') if (p-q).length<.02 else C('ffb02e') if (p-q).length<.095 else C('e8340c'))
            k0=len(faces);q=c+m+Vector((0,0,.012));face([q+Vector((-.002,-.050,0)),q+Vector((.013,-.010,0)),q+Vector((.008,.046,-.004)),q+Vector((-.011,.006,-.002))],tint('dark',.05),(0,0,1),reg='white',ao=0)
            k0=len(faces)
            for i in range(9):a,b=tau*i/9,tau*(i+1)/9;q=c+Vector((0,0,.03));add([q,q+Vector((cos(a)*.27,sin(a)*.20,0)),q+Vector((cos(b)*.27,sin(b)*.20,0))],'ray',[C('ff6a1e')*.55,C('000000'),C('000000')],reg='white',ao=0)
    with node('fork'):
        d=Vector((.30,.86,-.62)).normalized();o=Vector((.12,1.72,-.60));pipe([(*(o-d*.10),.040),(*(o+d*.30),.036),(*(o+d*.70+Vector((.012,0,.01))),.038),(*(o+d*1.12),.042)],.04,'bulb',.42,n=6,reg='wood',caps=(False,True),lo=.3);pipe([(*(o+d*1.02),.052),(*(o+d*1.18),.056)],.054,'rope',.44,n=6,reg='weave',caps=(True,True),turns=.2)
        s=d.cross(Vector((0,0,1))).normalized();tube([o+d*.06-s*.26,o+d*.09,o+d*.06+s*.26],.030,pal='iron',v=.42,n=5)
        for k in(-.26,-.09,.09,.26):tube([(*(o+d*.07+s*k),.024),(*(o-d*.14+s*k*1.05),.022),(*(o-d*.40+s*k*.95),.008)],.022,pal='iron',v=.56,n=4)
    def limb(P,v,n=9,rep=.8):pipe(P,.2,'straw',v,n=n,reg='straw',caps=(True,True),lo=.26,turns=rep)
    def cuff(p,ax,R,l,n,v,flare=.4):                                     # a fringe around an arm
        ax=Vector(ax).normalized();s=ax.orthogonal().normalized();u=ax.cross(s);p=Vector(p);LL=[l*rng.uniform(.7,1.15) for _ in range(n)];u0=rng.randrange(5)*.2;G=[[(p+(s*cos(tau*j/n)+u*sin(tau*j/n))*(R+LL[j%n]*flare*t)+ax*LL[j%n]*t,tint('straw',v+.2*(s*cos(tau*j/n)+u*sin(tau*j/n)).dot(Vector((-.3,.8,.4)))+.1*t)) for j in range(n+1)] for t in(0,1)]
        grid(G,lambda i,j:at('fringe',abs((u0+j*.2)%2-1),.05+.92*i),flip=p+ax*l*.4,ao=.3)
    for nm,sd in(('L',1),('R',-1)):
        with node('arm'+nm):
            limb([(sd*.58,1.76,.04,.22),(sd*.76,1.72,.06,.255),(sd*.95,1.58,.10,.225),(sd*1.09,1.40,.135,.20),(sd*1.18,1.24,.16,.185)],.44)
            p=Vector((sd*1.00,1.525,.108));ax=Vector((sd*.55,-.62,.12)).normalized();s=ax.orthogonal().normalized();u=ax.cross(s);pipe([(*(p+(s*cos(a)+u*sin(a))*.222),.028) for a in np.linspace(0,tau,9)],.028,'rope',.36,n=4,caps=(False,False),reg='weave',turns=.7)
            cuff((sd*.70,1.76,.05),(sd*.8,-.45,.1),.225,.34,9,.60,.42);cuff(p,ax,.205,.26,9,.52,.42)
        with node('fore'+nm):limb([(sd*1.17,1.30,.15,.185),(sd*1.25,1.08,.22,.180),(sd*FX,.80,FZ,.165)],.42,n=8,rep=.5);cuff((sd*1.265,1.02,.245),(sd*.12,-.9,.30),.178,.26,9,.50,.55)
        with node('fist'+nm):                                           # a round bale for each fist: rolled up, you can count the turns
            R,W=.47,.62;n=16;c=Vector((sd*FX,FY,FZ));rm=lambda x,r_,v:[(c+Vector((x,cos(tau*k/n)*r_*(1+.022*sin(k*5+x*9)),sin(tau*k/n)*r_*(1+.022*sin(k*5+x*9)))),tint('straw',v+.18*cos(tau*k/n))) for k in range(n+1)]
            G=[rm(-W/2,R*.86,.40),rm(-W/2+.05,R*.98,.52),rm(-.09,R*1.03,.54),rm(.09,R*1.03,.54),rm(W/2-.05,R*.98,.52),rm(W/2,R*.86,.40)];grid(G,lambda i,j:at('straw',abs((j/n*3)%2-1),(0,.10,.36,.64,.90,1)[i]),flip=lambda p,c=c:Vector((0,p.y-c.y,p.z-c.z)))
            for e in(-1,1):                                               # the two ends, a little domed, with a ragged rim
                E=[[(c+Vector((e*(W/2+dx),cos(tau*k/n)*R*q,sin(tau*k/n)*R*q)),tint('straw',v+.16*cos(tau*k/n))) for k in range(n+1)] for q,dx,v in((.86,0,.60),(.46,.030,.70))];suv=lambda q,k:at('spiral',.5+sin(tau*k/n)*.5*q,.5-cos(tau*k/n)*.5*q);grid(E,lambda i,j:suv((1,.53)[i],j),flip=lambda p,e=e:Vector((e,0,0)),ao=.2)
                for k in range(0,n,2):P=[c+Vector((e*(W/2+.036),0,0))]+[E[1][q][0] for q in(k,k+1,k+2)];U=[at('spiral',.5,.5)]+[suv(.53,q) for q in(k,k+1,k+2)];f=1 if (P[1]-P[0]).cross(P[3]-P[0]).x*e>0 else -1;add(P[::f],'paint',[tint('straw',.74)]*4,uv=U[::f],ao=.2,sm=True)
                u0=rng.randrange(5)*.2;LL=[rng.uniform(.10,.19) for _ in range(n)];F=[[(c+Vector((e*(W/2-.05+t*LL[k%n]*.9),cos(tau*k/n)*(R*.955+t*LL[k%n]*.42),sin(tau*k/n)*(R*.955+t*LL[k%n]*.42))),tint('straw',.56+.14*cos(tau*k/n)+.16*t)) for k in range(n+1)] for t in(0,1)];grid(F,lambda i,j:at('fringe',abs((u0+j*.2)%2-1),.42+.56*i),flip=lambda p,c=c:Vector((0,p.y-c.y,p.z-c.z)),ao=0)
            for x in(-.15,.15):pipe([(sd*FX+x,FY+cos(a)*R*1.03,FZ+sin(a)*R*1.03,.028) for a in np.linspace(0,tau,n+1)],.028,'rope',.42,n=3,caps=(False,False),reg='weave',turns=1)
        with node('hot'+nm):                                            # when he burns: flames out of the bale (scaled to nothing until then)
            k0=len(faces)
            for i in range(5):
                a=tau*i/5;x=(-.2,.02,.22)[i%3];c=Vector((sd*FX+x,FY+cos(a)*R*.86,FZ+sin(a)*R*.86));o=Vector((0,cos(a),sin(a)));l=.34+.16*(i%2)+.18*max(0,cos(a));t=Vector((0,-sin(a),cos(a)));T=c+(o*.7+UP*.6).normalized()*l;s=Vector((1,0,0))*.13;b=[c-s,c+t*.13,c+s,c-t*.13]
                for j in range(4):p,q=b[j],b[(j+1)%4];m_=(p+q)/2+(T-c)*.45+((p+q)/2-c)*.7;face([p,q,m_],[C('ffd84a')]*3,(p+q)/2-c,reg='white',ao=0);face([p,m_,T],[C('ffd84a')]*3,(p+q)/2-c,reg='white',ao=0);face([m_,q,T],[C('ffd84a')]*3,(p+q)/2-c,reg='white',ao=0)
            cc=Vector((sd*FX,FY,FZ));shine(k0,'ember',lambda p,cc=cc:C('ffc23a') if (p-cc).length<.53 else C('ff7a1c') if (p-cc).length<.70 else C('dc220e'))
    out('bloom_haymaker_near',HGT['haymaker'])
