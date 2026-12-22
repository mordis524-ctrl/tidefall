# python3 film.py <name> <height> <zone> <title> <oldkey|-> <speed m\/s> [oldclip] [ranged]
import sys,subprocess
from gv import *
n,h,z,title,old,spd=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4],sys.argv[5],float(sys.argv[6]);oldclip=sys.argv[7] if len(sys.argv)>7 else 'run';ranged=len(sys.argv)>8
OLD=dict(archer=('sailor',dict(tint={'recolor':[{'from':'#635b5c','to':'#7c6cc8','range':.24}]})),guard=('sailor',dict(tint='#64fff9')),rattler=('skeleton',dict(tint='#ffde79')),rose=('sailor',dict(tint='#ff9c85'))).get(old,(old,{}))
FPS=30;W,H=1280,720;k=h/1.75
def rec(path): return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','23','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path],stdin=subprocess.PIPE)
with GV(z,W,H) as g:
    if old!='-': g.wait(OLD[0])
    g.load(n,f'/out/{n}.glb',h);v=rec(f'out/{n}.mp4');dur=lambda c:g.js(f"()=>G.MODELS['{n}'].clips['{c}'].duration")
    # part 1: close, one clip after another, turning
    g.add(n,yaw=.5,clip='idle');g.cam([0,2.5*k,4.3*k],[0,.86*k,0],36);f=0
    for c,sec in(('idle',2.),('walking',dur('walking')*2),('running',dur('running')*3 if dur('running')<.8 else dur('running')*2),('attack',dur('attack')*(1 if ranged else 2)+.35),('attack',dur('attack')+.35),('idle',.5)):
        if c!='attack': g.js(f"()=>G.play(0,'{c}',.15)")
        N=int(sec*FPS);d=dur('attack')
        for i in range(N):
            if c=='attack' and i%max(1,int(d*FPS))==0 and i/FPS<sec-.36: g.js("()=>{G.play(0,'attack',i=0);const a=G.act[0].cur;a.setLoop(G.T.LoopOnce);a.clampWhenFinished=true;}".replace('i=0','0.08'))
            f+=1;g.js("a=>{G.act[0].w.rotation.y=a[0];G.step(a[1]);}",[.55*np.cos(f/FPS*.8)*1.0,1/FPS]);v.stdin.write(label(label(g.shot(),title,24,48,1.1),c,24,88,.8).tobytes())
    if 'flipped' in g.js(f"()=>Object.keys(G.MODELS['{n}'].clips)"):   # crab on his back, the way the game turns him over
        L=.86*h;g.cam([0,5.2*k,3.9*k],[0,.55*k,0],36)
        for i in range(int(3.2*FPS)):
            t=i/FPS;kk=min(1,max(0,(t-.15)/.3));kk=kk*kk*(3-2*kk);b=min(1,max(0,(t-2.7)/.3));b=b*b*(3-2*b);a=kk*(1-b)
            if i==4: g.js("()=>G.play(0,'flipped',.1)")
            if i==int(2.75*FPS): g.js("()=>G.play(0,'idle',.2)")
            g.js("a=>{const A=G.act[0];A.w.rotation.y=.25;A.c.rotation.z=Math.PI*a[0];A.c.position.y=a[1];G.step(a[2]);}",[a,L*a+.55*np.sin(np.pi*kk)*(kk<1)+.5*np.sin(np.pi*b)*(b<1),1/FPS]);v.stdin.write(label(label(g.shot(),title,24,48,1.1),'flipped (extra clip): knocked on his back',24,88,.8).tobytes())
    # part 2: the real game camera, ten together, some fighting; two of the old ones stand behind
    g.js('()=>G.clear()');r=np.random.default_rng(4);P=[]
    for i in range(10):
        a=i/10*2*np.pi+.3;R=(6.8 if h<2.5 else 7.6)+r.uniform(-1.2,1.2);x,y=R*np.cos(a)*1.15,R*np.sin(a)*.8;P.append([x,y,0,(r.uniform(1.7,2.5) if h<2.5 else r.uniform(4.0,5.0)) if not ranged else r.uniform(3.6,4.6)]);j=g.add(n,x=x,z=y,yaw=float(np.arctan2(-x,-y)),clip='running');g.js(f"()=>{{G.act[{j}].cur.time={r.uniform(0,.5)}}}")
    if old!='-':
        for i,x in enumerate((-5.6,5.6)): g.add(OLD[0],x=x,z=3.4,yaw=.0,clip=oldclip,**OLD[1])
    g.js('()=>G.game(1)')
    for i in range(int(4.6*FPS)):
        cmd=[]
        for j,p in enumerate(P):
            d=np.hypot(p[0],p[1])
            if d>p[3]:
                s=spd/FPS;p[0]-=p[0]/d*s;p[1]-=p[1]/d*s
            elif p[2]==0: p[2]=1;cmd.append(f"G.play({j},'attack',.12)")
        g.js("a=>{a[0].forEach((p,i)=>G.act[i].w.position.set(p[0],0,p[1]));eval(a[1]);G.step(a[2]);}",[[[float(p[0]),float(p[1])] for p in P],';'.join(cmd),1/FPS]);im=g.shot();label(im,'Ten of them, real game distance',24,48,1.);old!='-' and label(im,'Left and right front: the one it replaces',24,84,.7);v.stdin.write(im.tobytes())
        if i==40: cv2.imwrite(f'shots/{n}_ten.jpg',im,[1,90])
        if i==100: cv2.imwrite(f'shots/{n}_ten2.jpg',im,[1,90])
    v.stdin.close();v.wait();print(g.err[:3])
