import numpy as np, subprocess
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=44100; T=277/24; N=int(T*sr); t=np.arange(N)/sr; rng=np.random.default_rng(1); S='/home/claude/tidefall/assets/audio/sfx/'
def load(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',S+n+'.mp3','-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).copy()
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x); lp=lambda x,a:sosfilt(butter(3,a,fs=sr,output='sos'),x)
env=lambda pts:np.interp(t,*zip(*pts)); L=np.zeros(N); R=np.zeros(N)
def add(x,at,g=1,pan=0):
    i=int(at*sr); x=x[:N-i]; L[i:i+len(x)]+=x*g*np.sqrt((1-pan)/2)*1.41; R[i:i+len(x)]+=x*g*np.sqrt((1+pan)/2)*1.41
for ch,s in ((L,0),(R,1)):
    w=bp(rng.standard_normal(N),220,900); w/=np.abs(w).max(); ch+=w*.30*env([(0,0),(.4,1),(1.2,.8),(2.9,.35),(4.2,.16),(11,.10)])*(.75+.25*np.sin(t*1.7+s))
    q=lp(rng.standard_normal(N),380); q/=np.abs(q).max(); ch+=q*.34*env([(0,0),(4,.0),(4.5,.55),(5.5,.6),(6.4,1),(9,.8),(10.9,.5),(10.97,0),(11.5,0)])*(.7+.3*np.sin(t*.9+s*1.3))          # the sea
    d=lp(rng.standard_normal(N),4200)-lp(rng.standard_normal(N),900); d/=np.abs(d).max(); ch+=d*.20*env([(0,0),(5.5,0),(6.3,.9),(7.6,1),(9.2,.35),(10.4,.08),(10.97,0),(11.5,0)])          # water running off him
f=38+env([(0,0),(5,0),(9.5,7),(11.5,7)]); ph=2*np.pi*np.cumsum(f)/sr; dr=(np.sin(ph)+.5*np.sin(1.503*ph)+.35*np.sin(2.01*ph)+.18*np.sin(3.02*ph))*.17*env([(0,0),(1.3,0),(4.2,.35),(5.5,.55),(9.3,1),(10.93,1.1),(10.97,0),(11.5,0)]); L+=dr; R+=dr
lamp=load('lamp_out')
for at,g,p in ((1.35,.55,-.55),(2.15,.62,-.3),(2.95,.7,.4)): add(lamp,at,g,p)
add(load('sea_pull'),4.3,.30); add(load('sea_take'),5.5,.50)
b=int(.9*sr); u=np.arange(b)/sr; add(np.sin(2*np.pi*(34*u+22*(1-np.exp(-u*9))/9))*np.exp(-u*4.5),10.96-1.55,.0)
u=np.arange(int(.58*sr))/sr; hit=np.tanh(2.2*np.sin(2*np.pi*(36*u+60*(1-np.exp(-u*14))/14))*np.exp(-u*3.2)); add(hit,10.96,.85); add(load('far_cannon'),10.96,.45)
for ch in (L,R): ch[-int(.10*sr):]*=np.linspace(1,0,int(.10*sr))
m=max(np.abs(L).max(),np.abs(R).max()); x=np.stack([L,R],1)/m*.89; wavfile.write('mix.wav',sr,(x*32767).astype(np.int16)); print(m)
