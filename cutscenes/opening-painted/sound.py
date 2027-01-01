# all sound of the painted opening and her voice: python3 sound.py   -> /tmp/w/sound.wav (effects), /tmp/w/mix.wav (with voice)
import numpy as np,subprocess,re
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
from times import *
from end import MAP
sr=48000;N=int(LEN*sr);t=np.arange(N)/sr;rng=np.random.default_rng(12);O=np.zeros((N,2));HALL=np.zeros((N,2));OLD='../opening/'
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);lp=lambda x,a:sosfilt(butter(3,a,fs=sr,output='sos'),x);rms=lambda x:np.sqrt((x**2).mean())
def nz(a,b,n=N): x=bp(rng.standard_normal(n),a,b);return x/rms(x)
env=lambda *p:np.interp(t,*zip(*p))
envw=lambda *p:np.interp(t,[nw(a) if a<37 else a for a,b in p],[b for a,b in p])      # times of the wall's clock
def put(at,x,g,pan=.5,to=None):
    b=HALL if to is None else to;i=int(at*sr);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.sqrt(1-pan);b[i:i+len(x),1]+=x*g*np.sqrt(pan)
u=np.arange(int(3.5*sr))/sr
bell=lambda p,d:sum(np.sin(2*np.pi*p*m*u+k)*np.exp(-u*d*(1+.5*k))*a for k,(m,a) in enumerate(((1,1),(2.01,.38),(3.02,.16),(4.17,.07))))*np.minimum(1,u/.02)
# ---- the torch: a soft fire with crackles, on until the hit has blown it out, and again in front of the wave
ton=envw((0,0),(.35,0),(.55,1),(WHIT,1),(WHIT+.3,.8),(WDARK-.5,.55),(WDARK-.05,0),(WAGAIN,0),(WAGAIN+.15,1),(30.6,.9),(32.2,0),(LEN,0))
fl=.75+.25*np.sin(2*np.pi*2.3*t)*np.sin(2*np.pi*.71*t+1)
for c in (0,1): O[:,c]+=nz(140,700)*.0125*ton*fl+nz(900,3800)*.0032*ton*(.7+.3*np.sin(2*np.pi*3.1*t+c))
for a in np.cumsum(rng.exponential(.125,600)):
    if a<38:
        n=int(rng.uniform(.004,.016)*sr);x=bp(rng.standard_normal(n+200),1200,6500)[200:]*np.exp(-np.arange(n)/n*4);put(a,x/np.abs(x).max(),rng.uniform(.01,.055)*np.interp(a,t[::4800],ton[::4800]),rng.uniform(.3,.7),O)
def whoosh(at,d,g,a=250,b=1700,pk=.45):
    n=int(d*sr);v=np.arange(n)/n;x=nz(a,b,n)*np.where(v<pk,(v/pk)**2,((1-v)/(1-pk))**1.5);return put(at,x,g)
whoosh(.30,.9,.060,pk=.25);whoosh(AGAIN-.05,.9,.060,pk=.2)                                        # it catches fire
for a in (6.75,10.15,13.15,17.15,28.15): whoosh(nw(a),1.25,.030,200,1100,.5)                            # she walks on with it
# ---- the paintings
SC=[196,220,246.9,293.7,329.6,392,440,493.9,587.3,659.3]
for i,p in enumerate(SC): put(nw(4.65+i*.165),bell(p*2,1.5),.020,.15+.07*i)                     # the ten gold circles
for c in (0,1): O[:,c]+=nz(300,1500)*.006*envw((0,0),(1,.6),(2.6,1),(6.6,.8),(7.3,0),(7.6,.9),(10.2,.9),(10.9,0),(11.2,.9),(13.2,.8),(13.9,0),(LEN,0))*(.7+.3*np.sin(2*np.pi*t/2.1+c))   # water
for k,p in enumerate((2637,2349,2093,1760,1568,1318)): put(nw(11.78+k*.13),bell(p,3.2),.017,.25+.05*k)   # the star
dr=envw((0,0),(13.7,0),(14.6,1),(16.8,1),(18,.75),(21,.9),(WHIT-.08,1.25),(WHIT-.03,0),(LEN,0))
low=sum(np.sin(2*np.pi*f*t+p+1.2*np.sin(2*np.pi*.31*t))*a for f,p,a in ((55,0,1),(82.5,1,.55),(110.7,2,.45),(165,1,.30),(219,0,.16)));O+=(np.tanh(low*.9)*.040*dr)[:,None]    # the Demon King
for c in (0,1): O[:,c]+=nz(70,260)*.020*dr*(.7+.3*np.sin(2*np.pi*t/1.3+c))
for a in (14.25,15.45,16.65): v=u[:int(.9*sr)];put(nw(a),np.tanh(2*np.sin(2*np.pi*(62*v+1.6*(1-np.exp(-v*24))))*np.exp(-v*6.5)),.10)                                            # his steps, or a heart
def flow(clip,a,b,sp): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',OLD+clip,'-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={sp}','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def add(x,at,e):
    b=np.zeros((N,2));i=int(at*sr);x=x[:N-i];b[i:i+len(x)]=x;O[:]+=b*e[:,None]
Z=nw(17.6);d=HIT-Z;add(flow('clips/5_meteor.mp4',0,5.0,5.0/d),Z,envw((0,0),(17.6,0),(18.3,.14),(21,.24),(WHIT-.5,.48),(WHIT-.10,.80),(WHIT-.03,0),(LEN,0)))
for c in (0,1): O[:,c]+=nz(140,1100)*.060*envw((0,0),(18,0),(20.5,.18),(WHIT-.5,.75),(WHIT-.10,1.2),(WHIT-.03,0),(LEN,0))
# ---- the hit: silence for a blink, then everything. Middle tones too, he listens on his phone
add(flow('clips/5_meteor.mp4',5.16,8.0,1),HIT,env((0,0),(HIT-.01,0),(HIT,.52),(HIT+.7,.38),(HIT+1.5,0),(LEN,0)))
def boom(at,g,f0,f1,k): n=int(2.6*sr);v=np.arange(n)/sr;put(at,np.tanh(1.7*np.sin(2*np.pi*(f1*v+(f0-f1)*(1-np.exp(-v*9))/9))*np.exp(-v*k))*np.minimum(1,v/.002),g,to=O)
boom(HIT,.66,128,38,1.7);boom(HIT,.24,270,120,5)
w=np.clip(t-HIT,0,None);on=t>=HIT
for c in (0,1): O[:,c]+=on*nz(180,2600)*.16*(np.exp(-w*8)+.20*np.exp(-w*1.9))+on*nz(60,220)*.07*np.exp(-w*1.25)
for k in range(46):                                                                                # stone cracking, then crumbs of plaster
    a=HIT+.04+rng.exponential(.34);n=int(rng.uniform(.02,.075)*sr);x=bp(rng.standard_normal(n+400),400,3600)[400:]*np.exp(-np.arange(n)/n*5)
    if a<HIT+1.5: put(a,x/np.abs(x).max(),rng.uniform(.05,.24)*np.exp(-(a-HIT)*1.2),rng.uniform(.1,.9))
for k in range(80): a=HIT+.35+rng.exponential(.45);n=int(.006*sr);x=rng.standard_normal(n)*np.exp(-np.arange(n)/n*5);put(min(a,HIT+1.9),bp(x,1500,7000),rng.uniform(.02,.07)*np.exp(-(a-HIT)*.9),rng.uniform(.1,.9))
# ---- the wave
we=envw((0,0),(WAGAIN-.5,0),(WAGAIN+.3,.45),(27,.8),(28.1,1),(28.8,.45),(29.6,.35),(30.8,.3),(31.8,0),(LEN,0))
for c in (0,1): O[:,c]+=we*(nz(90,420)*.030+nz(300,1700)*.026*(.8+.2*np.sin(2*np.pi*t/1.7+c)))
for a in map(nw,(27.25,27.53,27.77,28.05)): n=int(.16*sr);put(a,nz(500,2400,n)*np.exp(-np.arange(n)/n*5),.018,.3)   # a window goes dark
# ---- paint turns into the world: everything opens up
for k,p in enumerate((293.7,392,440,587.3,784,880,1174.7)): put(REAL+.15+k*.14,bell(p,.9),.026*(1-.06*k),.3+.06*k)
n=int(3.2*sr);v=np.arange(n)/n;x=nz(250,2600,n)*(v**1.5)*(1-v)**.8*3;put(REAL-.5,x,.022,to=O)
def wav(f,cut=0): r,x=wavfile.read(f);return x[int(cut*sr):].astype(float)/32768
add(wav(OLD+'parts/7_sound.wav',2.15),REAL,env((0,0),(REAL-.01,0),(REAL+1.6,1),(SUN-.55,1),(SUN,0),(LEN,0)))
S8=T8+.70;add(wav(OLD+'parts/8_sound.wav'),S8,env((0,0),(S8-.01,0),(S8,.9),(S8+3.1,.9),(S8+3.3,.62),(T9,.7),(T9+.5,0),(LEN,0)))
# shot 9 and 11: the scripts of the first opening, with their clock bent like the picture
def again(f,s,L,out,fix):
    src=open(OLD+f).read();l=np.arange(0,12,.001);inv=lambda b:float(np.interp(b,MAP[s](l),l));src=fix(src);g={'inv':inv,'MAPT':MAP[s]};src=re.sub(r"LEN=[\d/]+;",f"LEN={L};",src,count=1);exec(src.replace("'"+out+"'","'/tmp/w/"+out+"'"),g);return wav('/tmp/w/'+out)
x9=again('ruin_sound.py',9,T10+.55-T9,'9_sound.wav',lambda q:q.replace("i=int(b*sr)","i=int(inv(b)*sr)").replace("sw=np.exp(-((t-1.35)","tt=MAPT(t);sw=np.exp(-((tt-1.35)").replace("((t-3.9)/.9)","((tt-3.9)/.9)"));add(x9,T9,np.ones(N))
add(wav(OLD+'parts/10_sound.wav'),T10,env((0,0),(T10-.01,0),(T10+.5,1),(T11,1),(T11+.7,0),(LEN,0)))
x11=again('island_sound.py',11,LEN-T11,'11_sound.wav',lambda q:re.sub(r"t=np\.arange\(N\)/sr;","t=MAPT(np.arange(N)/sr);",q,count=1).replace("[0,LEN-.6,LEN]","[0,8.7,9.3]"));add(x11,T11,np.ones(N))
# the room the wall stands in
v=np.arange(int(2.2*sr))/sr;E=np.zeros((N,2))
for c in (0,1): ir=bp(rng.standard_normal(len(v)),220,5000)*np.exp(-v*2.9)*np.minimum(1,v/.01);ir/=np.sqrt((ir**2).sum());E[:,c]=fftconvolve(HALL[:,c],ir)[:N]
O+=HALL*.8+E*.75
O*=np.interp(t,[0,.05,LEN-.45,LEN],[0,1,1,0])[:,None]
# ---- her voice (the same handling as ../opening/voice.py)
src=open(OLD+'voice.py').read();g={};exec('import numpy as np,subprocess\nsr=48000\n'+'\n'.join(l for l in src.split('\n') if l.startswith(('rd=','env=')))+'\n'+src[src.index('def trim'):src.index('def pauses')],g)
def slower(x,k): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','2','-ar',str(sr),'-i','-','-af',f'rubberband=tempo={1/k}:pitchq=quality:formant=preserved','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
V=np.zeros((N,2));A=[]
for n_,at in SPEAK.items():
    raw=g['rd'](OLD+f'voice/{n_}.mp3');e=g['env'](raw);k0=np.where(e>e.max()*.02)[0][0]/sr-.03;x=g['level'](g['even'](g['trim'](raw),.7 if n_ in (3,6) else .35))
    cut=[0]+[int((c-max(k0,0))*sr) for c,_ in BREATH.get(n_,[])]+[len(x)];P=[]
    for j in range(len(cut)-1):
        y=x[cut[j]:cut[j+1]].copy();m=int(.02*sr)
        if j: y[:m]*=np.linspace(0,1,m)[:,None]
        if j<len(cut)-2: y[-m:]*=np.linspace(1,0,m)[:,None]
        P.append(slower(y,SLOW))
        if j<len(cut)-2: P.append(np.zeros((int(BREATH[n_][j][1]*sr),2)))
    x=np.concatenate(P);i=int((at-.03)*sr);V[i:i+len(x)]+=x[:N-i];A.append((n_,round(at,2),round(at-.03+len(x)/sr,2)))
print('lines',A);print('quiet between',[round(A[k+1][1]-A[k][2],2) for k in range(9)])
ev=np.sqrt(np.convolve((V**2).mean(1),np.ones(1440)/1440,'same'));talk=np.convolve(ev>.004,np.ones(int(.35*sr))/int(.35*sr),'same').clip(0,1);B=O*(1-.50*talk)[:,None];lim=lambda x:np.where(np.abs(x)>.6,np.sign(x)*(.6+.33*np.tanh((np.abs(x)-.6)/.33)),x)
M=lim(B+V);sec=lambda a,i:20*np.log10(rms(a[i*sr:i*sr+sr])+1e-6)
print('voice over the rest, dB:',*[f'{i}:{sec(V,i)-sec(B,i):.0f}' for i in range(int(LEN)) if sec(V,i)>-26]);print('peak',np.abs(M).max())
for f,x in (('/tmp/w/sound.wav',lim(O)),('/tmp/w/mix.wav',M)): wavfile.write(f,sr,(x.clip(-1,1)*32767).astype(np.int16))
