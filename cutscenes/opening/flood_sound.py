# sound of shots 5 and 6: python3 flood_sound.py   Flow's own sound, plus the hit, a rumble and calm water made here -> 5_6_sound.wav
import numpy as np,subprocess,os
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SRC=next(p for p in ('clips/6_flood.mp4','6.mp4') if os.path.exists(p))
sr=48000;T0=144/24;HIT=95/24;T=T0+202/24;N=int(T*sr);t=np.arange(N)/sr;rng=np.random.default_rng(2)      # shot 5 (6 s, the meteor hits at 95/24) and shot 6 in one piece
def flow(clip,a,b,sp): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',clip,'-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={sp}','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).reshape(-1,2)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);lp=lambda x,a:sosfilt(butter(3,a,fs=sr,output='sos'),x);nrm=lambda x:x/np.abs(x).max()
env=lambda p:np.interp(t,*zip(*p));O=np.zeros((N,2));q=lambda p:[(T0+a,b) for a,b in p]
def put(x,at,e): b=np.zeros((N,2));i=int(at*sr);x=x[:N-i];b[i:i+len(x)]=x;return b*env(e)[:,None]
# the fall: Flow's fire, louder and louder, nearly silent for a blink, then the hit exactly on the flash
fall=flow('clips/5_meteor.mp4',0,5.0,5.0/HIT);O+=put(fall,0,[(0,0),(.35,.7),(2.5,1.3),(HIT-.10,2.6),(HIT-.03,.15),(HIT,.0),(T,0)])
hit=flow('clips/5_meteor.mp4',5.16,8.0,1);O+=put(hit,HIT,[(0,1.7),(HIT+.6,1.6),(T0,1.15),(T0+.8,0),(T,0)])
O+=put(flow(SRC,.2,4.7,1.25),T0,[(0,0)]+q([(0,0),(.4,1.5),(2.9,1.55),(3.6,0),(8.4,0)]))
for c in (0,1):
    w=nrm(bp(rng.standard_normal(N),120,900));O[:,c]+=w*.34*env([(0,0),(1,.10),(3,.45),(HIT-.10,1),(HIT-.03,0),(T,0)])                         # air in front of the meteor
    r=nrm(lp(rng.standard_normal(N),110));O[:,c]+=r*.50*env([(0,.05),(HIT-.1,.5),(HIT-.03,0),(HIT,.8),(T0,.7)]+q([(1.2,.6),(2.1,.9),(3,.6),(4.2,.12),(5,0),(8.4,0)]))
    k=nrm(bp(rng.standard_normal(N),180,2600));u=np.clip(t-HIT,0,None);O[:,c]+=k*.75*(t>=HIT)*(np.exp(-u*7)+.28*np.exp(-u*1.3))              # the crack of the hit, so a phone plays it too
    s=nrm(bp(rng.standard_normal(N),500,5200));O[:,c]+=s*.30*env([(0,0)]+q([(1.3,0),(2.2,.6),(3.1,.9),(4.3,.30),(5.4,0),(8.4,0)]))            # steam and mist
    v=t-T0;w=nrm(bp(rng.standard_normal(N),180,1100));sw=(.72+.28*np.sin(2*np.pi*v/3.1+c*.7-1.2))*(.85+.15*np.sin(2*np.pi*v/.9+c));O[:,c]+=w*.46*sw*env([(0,0)]+q([(3.4,0),(5,1),(7.9,1),(8.4,0)]))   # calm water
def boom(at,g,f0,f1,d):
    n=int(2.6*sr);u=np.arange(n)/sr;x=np.tanh(1.5*np.sin(2*np.pi*(f1*u+(f0-f1)*(1-np.exp(-u*9))/9))*np.exp(-u*d))*np.minimum(1,u/.002);i=int(round(at*sr));x=x[:N-i];O[i:i+len(x)]+=x[:,None]*g
boom(HIT,.85,120,38,1.5);boom(T0+1.95,.42,80,34,2.4)
O=np.tanh(O*.62);O=O/np.abs(O).max()*.72;wavfile.write('5_6_sound.wav',sr,(O*32767).astype(np.int16))
