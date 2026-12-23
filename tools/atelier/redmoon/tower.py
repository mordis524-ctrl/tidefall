"""tower_unfinished: The Tower Nobody Finished, from outside, on its own little island in the bay. About 46 m to the tip of the flagpole. y 0 = the ground of the island, the water is at y -1.1.
Every stone has a name scratched into it. From far away it has a fine pointed roof with a flag. From close up the roof is painted canvas on poles, and there is no top.
Every floor was built by other people, so every floor looks different. One stair goes around it.
underhill_hut: Mrs. Underhill's hut, with her ledger, her kettle and the pile of stones."""
from room import *
ONLY=sys.argv[1:]
FL=3.0;N=12;TOP=FL*N
def R(y):return 8.95-1.55*(y/TOP)**.9+.55*max(0,1-y/2.2)**2
def ctr(y):return .55*sin(y*.055)+.012*y,.25*sin(y*.08+1)              # it isn't quite straight
def P(a,y,r=0):
    b=abs(((a+pi)%tau)-pi);x,z=ctr(y);q=R(y)+r-.55*max(0,1-y/2.2)**2*(1-smooth(.22,.42,b));return Vector((x+sin(a)*q,y,z+cos(a)*q))
HON=np.array([.972,.812,.580])
def st(v,w=(1,1,1)):return tint('stone',v)*np.array(w)
STAIR0=.62;TURN=13.6                                                  # the stair starts right of the door and climbs once around every 13.6 m
def stair_y(a):return ((a-STAIR0)/tau)*TURN
def clear(a,y,up=1.9,down=.6):
    """Is the wall free of stairs at this place?"""
    for k in range(-1,5):
        s=stair_y(a+k*tau)
        if -.5<s<TOP and -up<s-y<down+2.4:return False
    return True
if not ONLY or 'tower_unfinished' in ONLY:
    fresh();seed(4545)
    # ---------------------------------------------------------------- twelve floors, twelve builders
    #        courses, stones around, shade, color, kind
    LOOK=[(4,34,.70,(1,1,1),'n'),(4,34,.74,(1,.94,.86),'n'),(5,44,.66,(1,.80,.70),'n'),(3,26,.80,(1,1,.96),'n'),(4,34,.72,(.88,.84,1.02),'n'),(4,30,.90,(1,1,1),'plaster'),(5,46,.70,(1,.88,.74),'n'),(3,28,.76,(.92,.98,.94),'n'),(6,52,.62,(1,.76,.66),'n'),(4,32,.80,(1,.97,.9),'n'),(4,36,.70,(.94,.86,1),'n'),(4,30,.78,(1,1,.92),'n')]
    cover=[]                                                          # places a window covers: (angle, half angle, y0, y1)
    WIN=[]
    seedA=[.0,-.55,.75,-.9,.35,-.15,1.0,-.65,.55,-.35,.85,.1]
    for f in range(1,N):
        y=f*FL+1.0
        for t in range(40):
            a=seedA[f]+(t//2)*.13*(1 if t%2 else -1)
            if clear(a,y):break
        WIN.append((f,a,y))
        for b in(a+2.2,a-2.3):
            if clear(b,y):WIN.append((f,b,y))
    for f in range(N):
        nc,ns,v,w_,kind=LOOK[f];h=FL/nc;near=f<2
        for c in range(nc):
            y0,y1=f*FL+h*c,f*FL+h*(c+1);off=(c%2)*.5+J(.12);y1=min(y1,(f+1)*FL-.0)
            if kind=='plaster' and 0<c<nc:
                n=30
                for i in range(n):a0,a1=tau*i/n,tau*(i+1)/n;q=[P(a0,y0),P(a1,y0),P(a1,y1),P(a0,y1)];add(q,'stone',[tint('stone',.84),tint('stone',.84),tint('stone',.92),tint('stone',.92)],reg='plaster')
                continue
            for i in range(ns):
                a0,a1=tau*(i+off)/ns,tau*(i+1+off)/ns;m=(a0+a1)/2;back_=cos(m)<-.2
                if near and c<3 and f==0 and abs(((m+pi)%tau)-pi)<.13:continue          # the door
                s=v+rng.choice([-.13,-.06,-.02,0,.04,.09,.13])+.10*(y0/TOP);k=np.array(w_)*np.array(rng.choice([(1,1,1),(1,1,1),(1,.95,.9),(.95,.95,1.03),(1,.9,.86)]))
                uv=nameuv(rng.randrange(32));q=[P(a0,y0),P(a1,y0),P(a1,y1),P(a0,y1)]
                if near and not back_:                                               # close to the eye: real edges
                    d=.07+J(.05);e=.05;u=e/(R(y0)*(a1-a0));I=[P(a0+(a1-a0)*u,y0+e,d),P(a1-(a1-a0)*u,y0+e,d),P(a1-(a1-a0)*u,y1-e,d),P(a0+(a1-a0)*u,y1-e,d)]
                    for j,dv in enumerate((-.40,-.12,.14,-.16)):l=(j+1)%4;add([q[j],q[l],I[l],I[j]],'stone',[st(s+dv-.1,k)]*2+[st(s+dv,k)]*2,reg='stone')
                    x0,y_,x1,y2=uv[0][0]+9,uv[0][1]-8,uv[2][0]-9,uv[2][1]+8;add(I,'names',[st(s-.04,k)]*2+[st(s+.10,k)]*2,uv=[(x0,y_),(x1,y_),(x1,y2),(x0,y2)])
                else:add(q,'names',[st(s-.08,k)]*2+[st(s+.08,k)]*2,uv=uv)
        # a ledge between two builders who didn't talk to each other
        y=(f+1)*FL;n=36;m_,p_,vv=[('stone','stone',.86),('paint','clay',.62),('stone','stone',.9),('paint','wood',.55),('stone','stone',.82),('paint','wood',.6),('stone','stone',.88),('paint','mint',.62),('stone','stone',.86),('stone','stone',.9),('paint','clay',.6),('stone','stone',.86)][f]
        o=.20 if f%3 else .28
        for i in range(n):
            a0,a1=tau*i/n,tau*(i+1)/n;s=vv+J(.05);g=.004;A=[P(a0+g,y-.13,.0),P(a1-g,y-.13,0),P(a1-g,y-.10,o),P(a0+g,y-.10,o)];Bb=[P(a0+g,y+.12,o),P(a1-g,y+.12,o)];C=[P(a0+g,y+.17,0),P(a1-g,y+.17,0)]
            add([A[0],A[1],A[2],A[3]][::-1] if False else [A[3],A[2],A[1],A[0]][::-1],m_,tint(p_,s-.42),reg='plain');add([A[3],A[2],Bb[1],Bb[0]],m_,[tint(p_,s-.12)]*2+[tint(p_,s+.04)]*2,reg='plaster');add([Bb[0],Bb[1],C[1],C[0]],m_,tint(p_,s+.16),reg='plaster')
    # timber on the plaster floor
    for i in range(15):
        a=tau*i/15;y=5*FL+FL/4
        for b,c in(((a,y),(a,6*FL)),((a,y),(a+tau/15,6*FL-.1)) if i%2 else ((a+tau/15,y),(a,6*FL-.1))):q0,q1=P(b[0],b[1],.05),P(c[0],c[1],.05);bar(q0,q1,.24,.12,v=.5,ends=False,upv=(sin(a),0,cos(a)))
    # painted tiles, one row, all the way around the eighth floor
    n=72
    for i in range(n):
        a0,a1=tau*i/n+.004,tau*(i+1)/n-.004
        if not clear((a0+a1)/2,7*FL+.6,1,0):continue
        t=(i*3)%8;X,Y,W_,H_=REG['glaze'];cx,cy=X+(t%4)*W_/4,Y+(t//4)*H_/2;add([P(a0,7*FL+.30,.03),P(a1,7*FL+.30,.03),P(a1,7*FL+.95,.03),P(a0,7*FL+.95,.03)],'paint',tint('glaze',.8+J(.08)),uv=[(cx+3,cy+H_/2-3),(cx+W_/4-3,cy+H_/2-3),(cx+W_/4-3,cy+3),(cx+3,cy+3)],ao=.5)
    print('walls',sum(len(f['P'])-2 for f in faces))
    # ---------------------------------------------------------------- windows, a different one on every floor
    def patch(a,y,ww):
        """A flat Wall set just in front of the curve. Its u=ww/2 is the middle."""
        c=P(a,y,-.02);return Wall((c.x-cos(a)*ww/2,0,c.z+sin(a)*ww/2),ww,TOP+9,math.degrees(a))
    STUFF=['box','line','bell','box','flag','kite','bird','box','lamp','line','box','lamp'];j=0
    for f,a,y in WIN:
        main_=any(abs(a-w[1])<1e-9 and w[0]==f for w in WIN if True) and WIN[[w[0] for w in WIN].index(f)][1]==a
        ww,hh=((1.25,1.75),(1.5,1.6),(.95,1.5),(1.35,1.9),(1.6,1.5),(1.2,1.7))[f%6];w=patch(a,y,3.2)
        if f%5==4:
            r=.72;yy=y+.75;pts=[w.at(1.6+cos(tau*i/14)*r,yy+sin(tau*i/14)*r,.16) for i in range(14)];add(pts,'glow',(1,1,1),uv=[px('round',.5+.48*cos(tau*i/14),.5-.48*sin(tau*i/14),GLOW) for i in range(14)],ao=0)
            tube([w.at(1.6+cos(tau*i/14)*(r+.12),yy+sin(tau*i/14)*(r+.12),.17) for i in range(15)],.17,'stone','stone',.84,5,'stone',caps=False)
            for q in(0,pi/2):tube([w.at(1.6-cos(q)*r,yy-sin(q)*r,.2),w.at(1.6+cos(q)*r,yy+sin(q)*r,.2)],.04,pal='wood',v=.5,n=4,caps=False)
            lamps(w.at(1.6,yy,.7),2.6,1)
        else:
            w.arch(1.6,y,ww,hh,ring=.26,deep=.30,n=5 if main_ else 4,key=main_,jamb=2 if main_ else 1,plain=not main_,sill=True,flat=f%6==4);w.glass(1.6,y,ww,hh,d=.14,lead=(1,2) if main_ else (1,1),r=2.8,flat=f%6==4,n=6)
            if main_ and f%2:w.shutters(1.6,y+.02,ww,hh-.35,slats=4)
        if not main_:continue
        kind=STUFF[f];c=w.at(1.6,y,.42)
        if kind=='box':flowerbox(w,1.6,y-.26,wide=ww+.25,d=.46,n=14)
        if kind=='line':                                                     # somebody's washing
            A,Bb=w.at(1.6-ww/2-.5,y-.35,.55),w.at(1.6+ww/2+.9,y-.55,.62);tube([A,A.lerp(Bb,.5)-UP*.12,Bb],.014,pal='cream',v=.8,n=3)
            for k,(m,p,v) in enumerate((('cloth','cloth',.62),('paint','cream',.86),('paint','mint',.62),('paint','brass',.7))):t=.12+.24*k;q0,q1=A.lerp(Bb,t)-UP*.06,A.lerp(Bb,t+.17)-UP*.08;l=.62+.18*(k%2);add([q0-UP*l,q1-UP*l*.95,q1,q0],m,[tint(p,v-.14)]*2+[tint(p,v+.04)]*2,reg='cloth')
        if kind=='bell':q=w.at(1.6+ww/2+.7,y+1.5,.5);bar(w.at(1.6+ww/2+.7,y+1.9,.05),w.at(1.6+ww/2+.7,y+1.9,.8),.09,v=.6);turn([(-.32,.24,.7),(-.28,.2,.5),(0,.14,.62),(.12,.05,.8)],pal='brass',n=10,at=tuple(q))
        if kind in('flag',):
            q=w.at(1.6-ww/2-.55,y+.2,.2);e=w.at(1.6-ww/2-1.0,y+1.7,1.3);tube([q,e],.045,pal='wood',v=.6,n=5);[add([e-(e-q)*.02-UP*0+(e-q)*(-.12*k)+w.ax*-0,e+(e-q)*(-.12*(k+1)),e+(e-q)*(-.12*(k+1))-UP*(.75+.05*k)-w.ax*.1,e+(e-q)*(-.12*k)-UP*(.8+.05*k)-w.ax*.1][::-1],*(('cloth',tint('cloth',.6)) if k%2 else ('paint',tint('cream',.84))),reg='cloth') for k in range(5)]
        if kind=='lamp':bracket(w,1.6-ww/2-.75,y+1.5,out=.7,s=1.2,r=3.6)
        if kind=='bird':
            q=w.at(1.6+ww/2+.8,y+.6,.3);rock((q.x,q.y,q.z),(.5,.55,.45),'paint','clay',.62,.03,rot=(0,a,0),reg='wood',jit=.01);q2=w.at(1.6+ww/2+.8,y+.92,.54);disc_=[q2+w.ax*cos(tau*i/8)*.09+UP*sin(tau*i/8)*.09 for i in range(8)];add(disc_,'paint',tint('soil',.08),reg='plain');add([w.at(1.6+ww/2+.4,y+1.12,.65),w.at(1.6+ww/2+1.2,y+1.12,.65),w.at(1.6+ww/2+1.2,y+1.38,.3),w.at(1.6+ww/2+.4,y+1.38,.3)],'paint',tint('mint',.7),reg='wood')
        if kind=='kite':
            c=w.at(1.6+ww/2+1.1,y-.3,.35);T=[(0,.7),(.5,.1),(0,-.9),(-.5,.1)];[add([c+w.ax*T[i][0]+UP*T[i][1],c+w.n*.12+UP*.1,c+w.ax*T[(i+1)%4][0]+UP*T[(i+1)%4][1]],*((('cloth',tint('cloth',.64)) if i%2 else ('paint',tint('brass',.7)))),reg='cloth') for i in range(4)]
    print('windows',sum(len(f['P'])-2 for f in faces))
    # ---------------------------------------------------------------- the door, its doormat, a very low knocker
    for i in range(6):a0,a1=-.27+.09*i,-.27+.09*(i+1);add([P(a0,0,-.05),P(a1,0,-.05),P(a1,FL,-.05),P(a0,FL,-.05)],'stone',tint('stone',.62),reg='plaster')
    d=patch(0,1,4.0);d.arch(2.0,0,1.7,2.75,ring=.42,deep=.36,n=9);d.door(2.0,0,1.7,2.75,d=.16,mat='shutter',pal='shutter',v=.66,planks=6);tube([d.at(2.0+cos(tau*i/9)*.09,.55+sin(tau*i/9)*.09,.24) for i in range(10)],.022,pal='brass',v=.75,n=4,caps=False);ball(d.at(2,.64,.23),.04,pal='brass',v=.8,n=6,m=4)
    fz=P(0,0).z
    rock((0,-.1,fz+.75),(3.0,.24,1.3),v=.82,bevel=.06,jit=.03);flat([(-.85,-.42),(.85,-.42),(.85,.42),(-.85,.42)],.16,'paint','clay',.44,c=(0,fz+.85));flat([(-.75,-.32),(.75,-.32),(.75,.32),(-.75,.32)],.168,'paint','brass',.62,c=(0,fz+.85))
    for sx in(-.24,.24):flat([(cos(q)*.10,sin(q)*.17-.07) for q in(tau*k/9 for k in range(9))],.176,'paint','wood',.3,c=(sx,fz+.85));flat([(cos(q)*.075,sin(q)*.075+.2) for q in(tau*k/8 for k in range(8))],.176,'paint','wood',.3,c=(sx,fz+.85))
    bracket(d,.62,2.45,out=.6,s=1.25,r=4.6);bracket(d,3.38,2.45,out=.6,s=1.25,r=4.6);light((0,1.8,fz+1.4),r=8)
    # ---------------------------------------------------------------- the stair
    ns=int(TOP/.36);dA=tau*TOP/TURN/ns
    for i in range(ns):
        a=STAIR0+dA*(i+.5);y=stair_y(a);w_=.62*dA*1.0;q=[P(a-dA*.56,y,-.05),P(a+dA*.56,y,-.05),P(a+dA*.56,y,1.45+J(.05)),P(a-dA*.56,y,1.45+J(.05))];s=.80+J(.10);k=np.array(rng.choice([(1,1,1),(1,.93,.86),(.95,.93,1),(1,.98,.9)]))
        dn=.24;L_=[p-UP*dn for p in q];L_[2]=L_[2].lerp(L_[1],.18);L_[3]=L_[3].lerp(L_[0],.18)
        add([q[3],q[2],q[1],q[0]],'stone',st(s+.1,k),reg='pave');add([L_[3],L_[2],q[2],q[3]],'stone',[st(s-.3,k)]*2+[st(s,k)]*2,reg='stone');add([L_[0],L_[3],q[3],q[0]],'stone',[st(s-.34,k)]*2+[st(s-.05,k)]*2,reg='stone')
        if cos(a)>-.5:add([L_[0],L_[1],L_[2],L_[3]],'stone',st(.14),reg='plain')
        if i%5==2:p=P(a,y,1.34);bar(p,p+UP*1.0,.075,v=.55+J(.06),ends=False);PR=globals().setdefault('_pr',[]);PR.append(p+UP*.9)
    for A,Bb in zip(_pr,_pr[1:]):tube([A,A.lerp(Bb,.5)-UP*.14,Bb],.026,pal='cream',v=.66,n=3,caps=False)
    for i in range(3,len(_pr),7):p=_pr[i];lantern((p.x,p.y+.42,p.z),.75,hang=False,lamp=1.3,r=3.2) if cos(math.atan2(p.x,p.z))>-.3 else None
    print('stair',sum(len(f['P'])-2 for f in faces))
    # ---------------------------------------------------------------- the top: a wall that stops, poles, and a roof that is only a picture of a roof
    n=30;edge=[]
    for i in range(n):
        a0,a1=tau*i/n,tau*(i+1)/n;m=(a0+a1)/2;hgt=max(0,round(2.2+1.9*sin(m*1.0+2.2)+.9*sin(m*3.1)))
        for c in range(int(hgt)):
            if c==hgt-1 and rng.random()<.25:continue
            y0,y1=TOP+.17+.78*c,TOP+.17+.78*(c+1);s=.82+J(.12);o=(c%2)*.5*tau/n;q=[P(a0+o,y0),P(a1+o,y0),P(a1+o,y1),P(a0+o,y1)];I=[p-Vector((sin(m),0,cos(m)))*.8 for p in q];add(q,'names',[st(s-.08)]*2+[st(s+.08)]*2,uv=nameuv(rng.randrange(32)));add([q[3],q[2],I[2],I[3]],'stone',st(s+.12),reg='stone');add([I[1],I[0],I[3],I[2]],'stone',st(s-.3),reg='stone');add([I[0],q[0],q[3],I[3]],'stone',st(s-.2),reg='stone');add([q[1],I[1],I[2],q[2]],'stone',st(s-.2),reg='stone')
    cx,cz=ctr(TOP);flatd=[P(tau*i/20,TOP+.1,-.3) for i in range(20)]
    add(flatd,'stone',tint('stone',.6),reg='pave')
    ap=Vector((cx+.3,TOP+11.4,cz));PO=10;ry=TOP+3.9
    for i in range(PO):                                                     # scaffolding
        a=tau*(i+.5)/PO;b=P(a,TOP,.75);b.y=TOP-1.6;t=P(a,TOP,.55);t.y=ry-.25;bar(b,t,.15,v=.6+J(.06),ends=False);bar(t,t.lerp(ap-UP*.5,.97),.12,v=.55,ends=False)
        a2=tau*(i+1.5)/PO;b2=P(a2,TOP,.75);t2=P(a2,TOP,.55);t2.y=ry-.25
        for yy in(TOP+1.7,ry):p,q=b.copy(),b2.copy();p.y=q.y=yy;bar(p,q,.11,v=.62+J(.05),ends=False)
        if i%2:p,q=b.copy(),b2.copy();p.y=TOP-.9;q.y=TOP+1.7;bar(p,q,.08,v=.6,ends=False)
        o=Vector((sin((a+a2)/2),0,cos((a+a2)/2)));p,q=b.copy(),b2.copy();p.y=q.y=TOP+1.78
        if i not in(3,):add([p+o*.28,q+o*.28,q-o*.62,p-o*.62],'paint',tint('wood',.7+J(.06)),reg='wood');add([p-o*.62,q-o*.62,q+o*.28,p+o*.28],'paint',tint('wood',.3),reg='wood')
    # the canvas. It has tiles painted on it, by somebody in a hurry. One strip has come loose.
    SEG=20;RW=7;loose=(2,3)
    def cv(i,t):a=tau*i/SEG;b=P(a,TOP,.80+.10*sin(i*2.1));b.y=ry-.15+.12*(i%2);p=b.lerp(ap,t);sag=.30*sin(pi*t)*(i%2);c=Vector((ap.x,p.y,ap.z));return c+(p-c)*(1-.10*sin(pi*t)+.06*(1-t))-UP*sag
    for i in range(SEG):
        if i in loose:continue
        for j in range(RW):
            t0,t1=j/RW,(j+1)/RW;q=[cv(i,t0),cv(i+1,t0),cv(i+1,t1),cv(i,t1)]
            if j==RW-1:q=q[:3]
            alt=(i+j)%2;s=.60+.10*alt+.10*(j/RW)+J(.03);add(q,'roof',[tint('roof',s-.14)]*2+[tint('roof',s+.05)]*(len(q)-2),reg='cloth')
            if cos(tau*(i+.5)/SEG)>-.4 and j<5:                                    # a painted tile: one light arc
                m=(q[0]+q[1])/2;w_=(q[1]-q[0]);u=(q[-1]-q[0]);nn=w_.cross(u).normalized()*.03;add([q[0].lerp(q[1],.08)+u*.34+nn,q[0].lerp(q[1],.3)+u*.12+nn,q[0].lerp(q[1],.7)+u*.12+nn,q[0].lerp(q[1],.92)+u*.34+nn,q[0].lerp(q[1],.7)+u*.22+nn,q[0].lerp(q[1],.3)+u*.22+nn],'paint',tint('clay',.82),reg='cloth',ao=.4)
            c_=Vector((ap.x,ry-3,ap.z));add([p+(c_-p).normalized()*.09 for p in q[::-1]],'paint',tint('cream',.46),reg='cloth')   # the back of it: plain canvas
    for (i,j) in((6,2),(18,1),(1,3)):q=[cv(i+.15,j/RW),cv(i+.85,(j+.05)/RW),cv(i+.8,(j+.8)/RW),cv(i+.2,(j+.75)/RW)];nn=(q[1]-q[0]).cross(q[2]-q[0]).normalized()*.06;add([p+nn for p in q],'paint',tint('mint' if i!=1 else 'brass',.66),reg='cloth')
    A=cv(2,.45)
    with node('flap',tuple(A)):                                              # the loose strip hangs down over the edge
        for i in(2,3):
            for j in range(5):
                f_=lambda ii,t:cv(ii,.45).lerp(cv(ii,.0),min(1,t*1.5))+Vector((sin(tau*2.9/SEG),0,cos(tau*2.9/SEG)))*(1.5*t)+UP*(.3*sin(t*3)-2.6*max(0,t-.6)*1.6)
                q=[f_(i,(j+1)/5),f_(i+1,(j+1)/5),f_(i+1,j/5),f_(i,j/5)];add(q,'roof',tint('roof',.64+.08*((i+j)%2)),reg='cloth');o_=Vector((sin(tau*2.9/SEG),0,cos(tau*2.9/SEG)))*.07;add([p-o_ for p in q[::-1]],'paint',tint('cream',.62),reg='cloth')
    turn([(0,.34,.4),(.25,.26,.6),(.6,.1,.6)],pal='wood',n=8,at=tuple(ap-UP*.5),reg='wood');tube([ap-UP*.2,ap+UP*2.4],.055,pal='wood',v=.6,n=5);ball(ap+UP*2.45,.13,pal='brass',v=.8,n=8,m=5)
    with node('flag',tuple(ap+UP*1.9)):
        for k in range(5):
            f_=lambda t:ap+UP*(2.2-.10*t)+Vector((.05+1.9*t,0,.16*sin(t*5)));g_=lambda t:ap+UP*(1.35+.28*t)+Vector((.05+1.9*t,0,.16*sin(t*5+.3)));q=[g_(k/5),g_((k+1)/5),f_((k+1)/5),f_(k/5)];add(q,'cloth',[tint('cloth',.56+.1*sin(k*2))]*2+[tint('cloth',.68+.1*sin(k*2))]*2,reg='cloth');
        q=[ap+UP*1.62+Vector((.7,0,.02)),ap+UP*1.62+Vector((1.1,0,.0)),ap+UP*1.95+Vector((1.1,0,.0)),ap+UP*1.95+Vector((.7,0,.02))];add([p+Vector((0,0,.12)) for p in q],'paint',tint('cream',.88),reg='cloth')
    # a crane with the next stone on its hook
    ca=.95;b=P(ca,TOP,-.9);b.y=TOP+.1;t=b+UP*4.6;arm=t+Vector((sin(ca),.05,cos(ca)))*4.4;bar(b,t+UP*.5,.26,v=.6);bar(t-Vector((sin(ca),0,cos(ca)))*1.6,arm,.2,v=.64);bar(b+UP*2.2,t.lerp(arm,.5),.13,v=.56);tube([t+UP*.5,arm],.02,pal='cream',v=.7,n=3);hk=arm-Vector((sin(ca),0,cos(ca)))*.2
    with node('load',tuple(hk)):
        k0=len(faces);L=hk-UP*3.4;tube([hk,L+UP*.75],.025,pal='cream',v=.72,n=3);[tube([L+UP*.75,L+Vector((sx*.62,.0,0)),L+Vector((sx*.55,-.6,0))],.02,pal='cream',v=.72,n=3) for sx in(-1,1)];rock((L.x,L.y-.62,L.z),(1.3,.64,.8),v=.86,bevel=.07,jit=.02);add([(L.x-.55,L.y-.54,L.z+.42),(L.x+.55,L.y-.54,L.z+.42),(L.x+.55,L.y-.08,L.z+.42),(L.x-.55,L.y-.08,L.z+.42)],'names',st(.86),uv=nameuv(2))
        for f_ in faces[k0:]:f_['ao']=.3
    for a in(-.7,2.6):p=P(a,TOP,-1.6);p.y=TOP+.1;lantern(tuple(p+UP*2.6),1.3,hang=False,lamp=1.6,r=5)
    print('top',sum(len(f['P'])-2 for f in faces))
    # ---------------------------------------------------------------- the island
    IR=lambda a:15.2+1.5*sin(a*2+.6)+1.0*sin(a*3+2)+.5*sin(a*7)+2.2*max(0,cos(a))**2
    n=36
    def gh(x,z):return .10*sin(x*.6)*cos(z*.5)
    for i in range(n):
        a0,a1=tau*i/n,tau*(i+1)/n;q=lambda a,k,y:Vector((sin(a)*IR(a)*k,y,cos(a)*IR(a)*k))
        for k0,k1,p0,p1 in((.42,.72,.50,.54),(.72,.90,.54,.44),(.90,1.0,.44,.30)):
            pal='leaf' if k1<.95 else 'stone';A=[q(a0,k0,0),q(a0,k1,0),q(a1,k1,0),q(a1,k0,0)]
            for p in A:p.y=gh(p.x,p.z)-(.22 if math.hypot(p.x,p.z)>.93*IR(math.atan2(p.x,p.z)) else 0)-.02
            add(A,'paint',[tint(pal if pal=='leaf' else 'pave',w+J(.03)+(.22 if pal!='leaf' else 0)) for w in(p0,p1,p1,p0)],reg='pave',sm=True,ao=.7)
        g0,g1=[q(a0,1.0,-.24),q(a1,1.0,-.24)];
        for p in(g0,g1):p.y=gh(p.x,p.z)-.24
        b0,b1=[q(a0,1.10,-1.0),q(a1,1.10,-1.0)];d0,d1=[q(a0,1.16,-2.2),q(a1,1.16,-2.2)];w_=J(.1)
        add([b0,b1,g1,g0],'paint',[tint('pave',.24+w_)]*2+[tint('pave',.60+w_)]*2,reg='stone');add([d0,d1,b1,b0],'paint',[tint('deep',.10)]*2+[tint('deep',.24)]*2,reg='stone')
        if i%2==0 or rng.random()<.4:
            a=(a0+a1)/2+J(.05);r=IR(a)*(1.05+J(.05));q_=rng.uniform(.75,1.35);turn([(0,q_*.95,.26),(q_*.42,q_,.46),(q_*.8,q_*.78,.62),(q_*1.02,q_*.36,.78)],mat='paint',pal='pave',n=7,at=(sin(a)*r,-1.55,cos(a)*r),reg='stone',wob=.16,sm=False,phase=rng.random()*3,squash=rng.uniform(.75,1))
    # path of flat stones from the water to the mat, a small landing with rope posts
    for i in range(11):
        t=i/10;x=.5*sin(t*4)*(1-t)*1.4+J(.12);z=fz+2.0+t*(IR(0)-fz-2.3);k=8;s=.74+J(.1);c=(x,z);[slab([(c[0]+cx_+cos(-tau*u/k)*rr,.07,c[1]+sin(-tau*u/k)*rr*.72) for u in range(k)],s,'stone',.12,.05,pal='stone') for cx_,rr in(((-.62,.62),(.66,.60)) if i%2 else ((0,.82),))]
    LZ=IR(0)
    for i in range(6):bar((-1.7,-.22,LZ+.1+.5*i),(1.7,-.22+J(.01),LZ+.1+.5*i),.46,.12,v=.62+J(.07))
    for x,z in((-1.6,LZ+2.7),(1.6,LZ+2.7),(-1.6,LZ+.4),(1.6,LZ+.4)):bar((x,-2.2,z),(x,.75,z),.2,v=.5);ball((x,.8,z),.12,pal='brass',v=.7,n=7,m=4)
    lantern((1.6,1.35,LZ+2.7),1.0,hang=False,lamp=1.5,r=4);light((1.6,1.2,LZ+2.7),r=6)
    for a,r,q,k in((-.95,12.2,.9,16),(1.35,12.6,.8,14),(-2.0,12.5,1.0,12),(2.4,12.2,1.0,12),(.55,14.4,.6,9),(-1.5,10.6,.7,10),(-.72,13.6,.55,8),(.95,13.6,.6,8),(-1.15,13.2,.5,7)):clump((sin(a)*r,.35,cos(a)*r),(q,.4,q*.8),k,.95,trail=0)
    for i in range(70):a=rng.random()*tau;r=rng.uniform(.66,.92)*IR(a);(grass((sin(a)*r,.02,cos(a)*r),.55,3) if abs(sin(a)*r)>1.8 or cos(a)<0 else None)
    vine([(*P(-.30,y,.1),.3+.1*sin(y)) for y in(.1,1.4,2.8,4.4,6.0)],n=54,size=.95,out=(-.3,.25,1));vine([(*P(1.25,y,.1),.35) for y in(.1,1.6,3.2)],n=26,size=.95,out=(1,.25,.4))
    # stones that people put down on the way and never picked up again
    for a,r,t in((.95,10.8,.3),(1.08,11.6,1.2),(-.62,11.2,-.4),(-1.2,11.6,.7),(.72,12.8,2)):
        x,z=sin(a)*r,cos(a)*r
        with place((x,0,z),turn=t):rock((0,0,0),(1.2,.6,.75),v=.74+J(.08),bevel=.07,jit=.02);add([(-.52,.07,.40),(.52,.07,.40),(.52,.53,.40),(-.52,.53,.40)],'names',st(.76),uv=nameuv(rng.randrange(32)))
    print('island',sum(len(f['P'])-2 for f in faces))
    sw=lambda f,a,ax=2,ph=0:key(lambda t:(None,quat(*[a*sin(tau*(f*t+ph)) if i==ax else 0 for i in range(3)]),None),32)
    dr=a_=tau*2.9/SEG;K=key(lambda t:(None,quat((.05*sin(tau*2*t)+.02*sin(tau*5*t))*cos(a_),0,-(.05*sin(tau*2*t)+.02*sin(tau*5*t))*sin(a_)),None),48)
    finish('tower_unfinished',blocks=[],ground=False,floor=False,reach=1.2,anim={'live':(12.0,{'load':key(lambda t:(None,quat(.05*sin(tau*2*t),.25*sin(tau*t),.06*sin(tau*2*t+1)),None),48),'flap':K,'flag':key(lambda t:(None,quat(0,.35*sin(tau*2*t)+.12*sin(tau*7*t),.05*sin(tau*3*t)),None),64)})},
     stand=[0,round(fz+2.4,2)],extra=dict(round=[[0,0,9.6]],waterline=-1.1,islandRadius=15,spots={'door':[0,round(fz+1.0,2),3.14],'landing':[0,round(LZ+1.4,2),0],'hut':[-6.2,11.4,.35],'underhill':[-3.9,12.2,.6],'stairFoot':[round(sin(STAIR0)*10.3,2),round(cos(STAIR0)*10.3,2),0]},floors=N,floorHeight=FL))
if not ONLY or 'underhill_hut' in ONLY:
    # ---------------------------------------------------------------- Mrs. Underhill: "You carry it the whole way, dear."
    fresh();seed(66)
    W,D,H=1.9,1.45,2.05
    s=Wall((-W,0,D-1.1),2*W,H);s.back(v=.84);s.arch(1.1,0,.95,1.75,ring=.2,n=5);s.door(1.1,0,.95,1.75,mat='cloth',pal='cloth',v=.62,planks=4)
    s.arch(2.75,.85,1.15,.85,ring=.18,flat=True,sill=True);s.glass(2.75,.85,1.15,.85,flat=True,pic='pane',lead=(2,1),lamp=1.3)
    def nameblocks(w,u0,u1,v0,v1,skip):                                     # built from stones people brought back down
        y=v0;c=0
        while y<v1-.1:
            h=min(.36+J(.03),v1-y);u=u0-(c%2)*.3
            while u<u1-.05:
                l=rng.uniform(.6,.95);a,b=max(u,u0),min(u+l,u1);u+=l
                if b-a<.18 or any(a<k[1]-.02 and b>k[0]+.02 and y<k[3]-.02 and y+h>k[2]+.02 for k in skip):continue
                d=.09+J(.025);e=.035;q=[(a+.012,y+.012),(b-.012,y+.012),(b-.012,y+h-.012),(a+.012,y+h-.012)];I=[(a+e,y+e),(b-e,y+e),(b-e,y+h-e),(a+e,y+h-e)];v=.76+J(.11);k=np.array(rng.choice([(1,1,1),(1,.92,.84),(.93,.92,1.02),(1,.86,.78)]))
                for j,dv in enumerate((-.34,-.1,.14,-.12)):m=(j+1)%4;w_=[w.at(*q[j]),w.at(*q[m]),w.at(*I[m],d),w.at(*I[j],d)];add(w_,'stone',[st(v+dv-.1,k)]*2+[st(v+dv,k)]*2,reg='stone')
                x0,y_,x1,y2=(lambda uv:(uv[0][0]+9,uv[0][1]-8,uv[2][0]-9,uv[2][1]+8))(nameuv(rng.randrange(32)));add([w.at(*p,d) for p in I],'names',[st(v-.03,k)]*2+[st(v+.09,k)]*2,uv=[(x0,y_),(x1,y_),(x1,y2),(x0,y2)])
            y+=h;c+=1
    nameblocks(s,0,2*W,0,H,s.holes)
    for t,o,l in((90,(W,0,D-1.1),D+.6),(270,(-W,0,-D-.25),D+.6)):w=Wall(o,l,H+.7,t,top=lambda u,t=t:H+.62*(u/(D+.6) if t==90 else 1-u/(D+.6)));w.back(v=.8);nameblocks(w,0,l,0,H-.05,[])
    n_=Wall((W,0,-D-.25),2*W,H+.6,180);n_.back(v=.7)
    pt=.34;q_=sqrt(1+pt*pt);E=Vector((-W-.4,H-.02,D-1.1+.55));L=(E.z+D+.6)*q_;roof(E,(1,0,0),(0,pt/q_,-1/q_),2*W+.8,L,tw=.42,tl=.44,v=.58,broken=.08,loose=.1);by=E.y+L*pt/q_;ridge((-W-.42,by,-D-.55),(W+.42,by,-D-.55),r=.18,step=.45);add([(W+.4,by,-D-.62),(-W-.4,by,-D-.62),(-W-.4,by-.6,-D-.3),(W+.4,by-.6,-D-.3)],'paint',tint('wood',.3),reg='wood')
    for x in(-W-.4,W+.4):bar((x,E.y-.08,E.z),(x,by-.08,-D-.5),.1,.16,v=.55)
    with place((1.2,H+.35,-.9),tilt=(0,.08)):
        for i in range(2):rock((0,.34*i,0),(.56,.33,.52),v=.74+J(.08),bevel=.05)
        turn([(.68,.17,.4),(1.0,.14,.6),(1.04,.19,.75),(1.1,.17,.6)],pal='clay',n=8,reg='roof')
    grass((-1.2,by-.35,-1.2),.5,4);clump((-1.7,H+.12,.55),(.5,.2,.32),12,.62,trail=2)
    # her table: the ledger, a pen, a cup, and three spectacles, all hers
    TX,TZ=.95,1.55
    for x in(-.62,.62):
        for z in(-.26,.26):bar((TX+x,0,TZ+z),(TX+x,.72,TZ+z),.08,v=.56)
    for i in range(3):bar((TX-.8,.76,TZ-.24+.24*i),(TX+.8,.76,TZ-.24+.24*i),.23,.07,v=.66+J(.05))
    K=len(faces)
    for sd in(-1,1):
        add([(TX-.12,.82,TZ+.22),(TX-.12+sd*.42,.87,TZ+.22),(TX-.12+sd*.42,.87,TZ-.22),(TX-.12,.82,TZ-.22)][::sd],'paint',[tint('cream',.74),tint('cream',.94),tint('cream',.94),tint('cream',.74)],reg='plain')
        for r in range(6):y=TZ-.17+.066*r;x=TX-.12+sd*.21;add([(x-.15,.858,y+.008),(x+.13+J(.04),.858,y+.008),(x+.13,.858,y-.008),(x-.15,.858,y-.008)],'paint',tint('iron',.34),reg='plain')
    add([(TX-.56,.80,TZ+.25),(TX+.32,.80,TZ+.25),(TX+.32,.80,TZ-.25),(TX-.56,.80,TZ-.25)],'cloth',tint('cloth',.5),reg='cloth');lift(K,.3)
    mug((TX+.52,.80,TZ+.08),.9,'cream',.86,t=.4);tube([(TX+.4,.86,TZ-.2),(TX+.52,1.12,TZ-.26)],.012,pal='cream',v=.9,n=3);turn([(0,.05,.4),(.08,.055,.6),(.1,.03,.7)],pal='iron',n=7,at=(TX+.4,.79,TZ-.2));lantern((TX+.66,1.03,TZ-.16),.62,hang=False,lamp=1.3,r=3)
    with place((TX-.1,0,TZ-.72)):                                          # her chair: high back, one cushion for her, one for whoever comes
        for x in(-.24,.24):bar((x,0,.2),(x,.46,.18),.06,v=.62);bar((x,0,-.2),(x,1.05,-.28),.06,v=.62)
        rock((0,.44,0),(.56,.06,.5),'paint','wood',.62,.02,reg='wood',jit=.004);soft((0,.5,.02),(.5,.1,.42),'paint','mint',.62);[bar((-.24,y,-.24-.03*k),(.24,y,-.24-.03*k),.03,.1,v=.68) for k,y in enumerate((.7,.86,1.0))]
    # the kettle on its fire
    KX,KZ=-1.0,1.75
    for i in range(7):a=tau*i/7;rock((KX+sin(a)*.42,0,KZ+cos(a)*.42),(.3,.2+J(.04),.24),v=.5+J(.1),bevel=.06,jit=.03,rot=(0,a,0))
    for a in(.3,1.4,2.5):tube([(KX-cos(a)*.3,.08,KZ-sin(a)*.3),(KX+cos(a)*.3,.16,KZ+sin(a)*.3)],.05,pal='wood',v=.35,n=5,reg='wood')
    with node('fire',(KX,.1,KZ)):[flame((KX+x,.14,KZ+z),s_) for x,z,s_ in((0,0,2.6),(-.12,.05,1.9),(.12,-.04,2.1),(.02,.12,1.6))]
    for a in(.5,2.6,4.7):bar((KX+sin(a)*.62,0,KZ+cos(a)*.62),(KX,1.75,KZ),.05,v=.55,ends=False)
    tube([(KX,1.7,KZ),(KX,1.12,KZ)],.012,pal='iron',v=.5,n=3)
    with node('kettle',(KX,1.12,KZ)):
        turn([(.55,.16,.25),(.6,.23,.45),(.78,.23,.58),(.9,.13,.72),(.93,.05,.8),(.98,.03,.9)],pal='copper',n=12,at=(KX,0,KZ));tube([(KX+.2,.7,KZ),(KX+.33,.78,KZ),(KX+.38,.92,KZ)],.034,pal='copper',v=.6,n=5);tube([(KX-.19,.84,KZ),(KX-.14,1.08,KZ),(KX,1.13,KZ),(KX+.14,1.08,KZ),(KX+.19,.84,KZ)],.02,pal='brass',v=.7,n=4)
    lamps((KX,.45,KZ+.1),3.2,1.8);light((KX,.5,KZ),'#ff9a45',5)
    # the pile of stones, one for everybody, and the cart they come in
    PX,PZ=-3.0,.35;k=0
    for lay,(m,z0) in enumerate((((3,2),0),((2,2),1),((2,1),2),((1,1),3))):
        for i in range(m[0]):
            for j in range(m[1]):
                x=PX+(i-(m[0]-1)/2)*.80+J(.05);z=PZ+(j-(m[1]-1)/2)*.58+J(.05);t=J(.10)
                with place((x,.40*lay,z),turn=t):
                    v=.76+J(.09);rock((0,0,0),(.74,.385,.5),v=v,bevel=.05,jit=.014);add([(-.32,.04,.262),(.32,.04,.262),(.32,.35,.262),(-.32,.35,.262)],'names',[st(v-.06)]*2+[st(v+.06)]*2,uv=nameuv(k*7+3));k+=1
    with place((3.15,0,.9),turn=-.5):
        for i in range(4):bar((-.6,.52,-.42+.28*i),(.6,.52,-.42+.28*i),.26,.07,v=.62+J(.06))
        for z in(-.6,.6):
            tube([(cos(tau*q/12)*.36,.38+sin(tau*q/12)*.36,z) for q in range(13)],.045,pal='wood',v=.55,n=5,caps=False,reg='wood');[tube([(0,.38,z),(cos(b)*.36,.38+sin(b)*.36,z)],.025,pal='wood',v=.6,n=4) for b in(tau*q/6 for q in range(6))]
        for z in(-.36,.36):bar((.6,.5,z),(1.6,.36,z),.06,v=.6)
        rock((-.15,.56,0),(.72,.38,.5),v=.8,bevel=.05,rot=(0,.3,0))
    # a sign: a picture of a stone, and an arrow up
    bar((2.35,0,1.95),(2.3,1.5,1.95),.09,v=.55);f=Wall((1.85,0,2.0),1.0,3);add([f.at(0,.95),f.at(1,1.0),f.at(.98,1.62),f.at(.02,1.6)],'paint',[tint('wood',.62)]*2+[tint('wood',.76)]*2,reg='wood');note(f,.32,1.28,(.4,.24),'stone',.9,0,.02,pic=[([(-.3,-.1),(.1,-.12),(.1,-.02),(-.3,.0)],'iron',.3)]);add([f.at(*p,.03) for p in((.72,1.08),(.80,1.08),(.80,1.32),(.72,1.32))],'paint',tint('cloth',.6),reg='plain');add([f.at(*p,.03) for p in((.62,1.32),(.90,1.32),(.76,1.52))],'paint',tint('cloth',.6),reg='plain')
    pot((-1.75,0,D-.65),.8,n=12);pot((1.95,0,D-.6),.7,kind='leaf',n=9);petals((.2,2.6),(1.3,.3),5);[grass(p,.42,3) for p in((-3.9,0,.9),(2.6,0,1.6),(-.4,0,.75),(3.7,0,.2))]
    finish('underhill_hut',blocks=[[0,-.6,4.0,2.2],[.95,1.55,1.7,.7],[-1.0,1.75,1.0,1.0],[-3.0,.35,2.5,1.3],[3.15,.9,1.5,1.4]],stand=[.85,2.5],ground=True,reach=.8,anim={'live':(4.0,{'fire':flame_keys(),'kettle':key(lambda t:(None,quat(.03*sin(tau*2*t),0,.04*sin(tau*2*t+1)),None),24)})},
     extra=dict(spots={'underhill':[.85,.95,0],'ledger':[.95,2.3,3.14],'pile':[-2.9,1.6,3.14],'cushion':[-.1,2.3,-1.9]}))
