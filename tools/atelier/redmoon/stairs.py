"""The Lantern Steps: stair_run (9 m wide), stair_run_b (same, other stones) and stair_side (3 m).
Each is 6 m long and rises 1.5 m in six wide steps. Low end at z +3 (y 0), high end at z -3 (y 1.5). Copies meet edge to edge.
Every tread leans a little, so a walker on a plain slope (0.25 m up per meter) is never more than 6 cm off the stone."""
from stone import *
def run(name,width,sd,n=6,rise=1.5,length=6.0,tiles=True,dip=.09):
    fresh();seed(sd);H=width/2;R=rise/n;T=length/n;LIP=.13
    bow=lambda x:-dip*max(0,1-(x/(H*.8))**2)**1.5
    for i in range(n):
        z1=length/2-i*T;z0=z1-T;y=i*R                      # z1 = the front edge of this step
        surf=lambda x,z,y=y,z1=z1:y+LIP-.055+bow(x)+(R-LIP)*(z1-z)/T
        # the worn edge stones: long, thick, rounded, lighter where feet have passed
        x=-H;k=0
        while x<H-1e-4:
            q=x+rng.uniform(.6,1.35);q=H if H-q<.6 else q;g=.014;m=(x+q)/2
            worn=.13*max(0,1-(m/(H*.75))**2);vv=.78+worn+rng.choice([-.16,-.07,0,.05,.09]);w=np.array(rng.choice([(1,1,.97),(1,.96,.9),(.96,.95,1),(1,.98,.92),(1,.93,.9)]))*1.12
            cuts=[x+g]+[x+(q-x)*c for c in(.33,.67)]+[q-g];zf=z1+.035+J(.015);zb=z1-.34+J(.02)
            pr=lambda X,j:[(X,surf(X,z1)-.17,zf-.03),(X,surf(X,z1)-.035,zf),(X,surf(X,z1)+.012+J(.004),zf-.05),(X,surf(X,zb)+.016,zb+.03),(X,surf(X,zb)-.03,zb)]
            rows=[pr(X,j) for j,X in enumerate(cuts)];sh=[-.62,-.22,.30,.06,-.2]
            for a,b in zip(rows,rows[1:]):
                for c in range(4):add([a[c],b[c],b[c+1],a[c+1]],'wet',[tint('pave',vv+sh[c])*w,tint('pave',vv+sh[c])*w,tint('pave',vv+sh[c+1])*w,tint('pave',vv+sh[c+1])*w],reg='pave',along=(1,0,0),sm=c in(1,2))
            for r in(rows[0][::-1],rows[-1]):add(r,'wet',tint('stone',.12),reg='pave')
            x=q
        # flagstones behind them, a band of painted tiles near both sides
        e=H-.62 if tiles else H
        shade=lambda X,z:.07*max(0,1-(X/(H*.6))**2)-.05
        flags(-e,e,z0+.03,z1-.35,surf,v=.56,shade=shade)
        if tiles:
            for s in(-1,1):
                a,b=sorted((s*e,s*(e+.30)));paving(*sorted((s*(e+.31),s*H)),z0+.03,z1-.35,surf,w=(.31,.31),d=.33,v=.46)
                for j in range(2):
                    c0=z0+.03+j*.31;t=(i*2+j*3+(s>0)*2)%8;X,Y,W,Hh=REG['glaze'];cx,cy=X+(t%4)*W/4,Y+(t//4)*Hh/2
                    p=[(a+.015,c0+.295),(b-.015,c0+.295),(b-.015,c0+.015),(a+.015,c0+.015)]
                    add([(u,surf(u,w)+.012,w) for u,w in p],'paint',tint('glaze',.8+J(.1)),uv=[(cx+3,cy+Hh/2-3),(cx+W/4-3,cy+Hh/2-3),(cx+W/4-3,cy+3),(cx+3,cy+3)])
        # dark bed, a bit of green in the joints, drifted petals
        for a in range(4):
            u0,u1=-H+width*a/4,-H+width*(a+1)/4;add([(u0,surf(u0,z1)-.05,z1),(u1,surf(u1,z1)-.05,z1),(u1,surf(u1,z0)-.05,z0),(u0,surf(u0,z0)-.05,z0)],'paint',tint('soil',.2),reg='plain');add([(u0,surf(u0,z1)-.22,z1-.04),(u1,surf(u1,z1)-.22,z1-.04),(u1,surf(u1,z1)-.03,z1-.04),(u0,surf(u0,z1)-.03,z1-.04)],'paint',tint('soil',.12),reg='plain')
        for s in(-1,1):
            if rng.random()<.6:card((s*(H-.12-rng.random()*.3),surf(s*H,z1)+.05,z1-.2-rng.random()*.6),rng.uniform(.3,.42),'leaf',.45+J(.1),spread=.4)
        if rng.random()<.8:
            u=rng.choice([-1,1])*rng.uniform(.45,.95)*H*.9;zz=z1-rng.uniform(.35,.6);card((u,surf(u,zz)+.03,zz),rng.uniform(.45,.65),'petal',.62+J(.1),face=(0,1,.14),spread=.0)
    finish(name,extra=dict(run=length,rise=rise,width=width),reach=.5,ground=False,floor=False)
run('stair_run',9.0,31);run('stair_run_b',9.0,77);run('stair_side',3.0,12,tiles=False,dip=.05)
