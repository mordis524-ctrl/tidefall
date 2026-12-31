# sound of shot 6: python3 flood_sound.py   Flow's own water sound, plus a boom, a rumble and calm water made here -> 6_flood.wav
import numpy as np,subprocess,os
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;T=202/24;N=int(T*sr);t=np.arange(N)/sr;rng=np.random.default_rng(2);SRC=next(p for p in ('clips/6_flood.mp4','6.mp4') if os.path.exists(p))
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',SRC,'-af','atrim=0.2:4.7,asetpts=PTS-STARTPTS,atempo=1.25','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).reshape(-1,2)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);lp=lambda x,a:sosfilt(butter(3,a,fs=sr,output='sos'),x)
env=lambda p:np.interp(t,*zip(*p));O=np.zeros((N,2));k=min(N,len(raw));O[:k]+=raw[:k]*1.5
O*=env([(0,.0),(.25,1),(2.9,1.05),(3.6,.0),(9,0)])[:,None]
for c in (0,1):
    r=lp(rng.standard_normal(N),110);r/=np.abs(r).max();O[:,c]+=r*.42*env([(0,1),(1.2,.7),(2.1,1),(3.0,.7),(4.2,.12),(5,0),(9,0)])
    s=bp(rng.standard_normal(N),500,5200);s/=np.abs(s).max();O[:,c]+=s*.30*env([(0,0),(1.3,0),(2.2,.6),(3.1,.9),(4.3,.30),(5.4,0),(9,0)])          # steam and mist
    w=bp(rng.standard_normal(N),180,1100);w/=np.abs(w).max();sw=(.55+.45*np.sin(2*np.pi*t/3.1+c*.7-1.2))*(.85+.15*np.sin(2*np.pi*t/.9+c));O[:,c]+=w*.24*sw*env([(0,0),(3.4,0),(5,1),(T-.5,1),(T,.0)])   # calm water
def boom(at,g,f0,f1,d):
    n=int(2.2*sr);u=np.arange(n)/sr;x=np.tanh(1.9*np.sin(2*np.pi*(f1*u+(f0-f1)*(1-np.exp(-u*9))/9))*np.exp(-u*d))*np.minimum(1,u/.004);i=int(at*sr);x=x[:N-i];O[i:i+len(x)]+=x[:,None]*g
boom(0,.75,80,34,2.0);boom(1.95,.50,66,31,2.4)
m=np.abs(O).max();O=O/m*.86;wavfile.write('6_flood.wav',sr,(O*32767).astype(np.int16))
for a in np.arange(0,8,1): x=O[int(a*sr):int((a+1)*sr)];print(a,round(20*np.log10(np.sqrt((x**2).mean())),1),end='  ')
