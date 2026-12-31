# sound of shot 9: python3 ruin_sound.py   hollow quiet room, water drops, a shimmer when the light finds the gold, a thin ring when it reaches the swords -> 9_sound.wav
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;LEN=156/24;N=int(LEN*sr);t=np.arange(N)/sr;rng=np.random.default_rng(4)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);nz=lambda a,b,n=N:(lambda x:x/np.sqrt((x**2).mean()))(bp(rng.standard_normal(n),a,b))
D=np.zeros((N,2));O=np.zeros((N,2))                             # D goes into the echo of the hall
def put(b,x,g,pan):
    i=int(b*sr);n=min(len(x),N-i);D[i:i+n,0]+=x[:n]*g*np.sqrt(1-pan);D[i:i+n,1]+=x[:n]*g*np.sqrt(pan)
u=np.arange(int(3*sr))/sr
drop=lambda p:np.sin(2*np.pi*(p*u+p*.55*(u-(1-np.exp(-u*30))/30)*np.exp(-u*3)*.3))*np.exp(-u*30)*np.minimum(1,u/.0015)+.35*np.sin(2*np.pi*p*2.1*u)*np.exp(-u*55)
for b,p,g,pan in ((.62,1240,.10,.25),(2.62,980,.075,.7),(4.75,1390,.065,.35),(5.55,1080,.05,.6)): put(b,drop(p),g,pan)
def bell(p,d):return sum(np.sin(2*np.pi*p*m*u+k)*np.exp(-u*d*(1+.5*k))*a for k,(m,a) in enumerate(((1,1),(2.01,.38),(3.02,.16),(4.17,.07))))*np.minimum(1,u/.02)
# the light on the gold: soft open chord rolling upward, then tiny glints on the sparkles of the picture
for k,p in enumerate((392.,587.3,784.,987.8,1174.7,1568.)): put(.95+k*.085,bell(p,1.35),.040*(1-.07*k),.35+.08*k)
for b,p in ((1.72,2349),(2.05,2637),(2.35,3136),(2.75,2349),(3.2,2794),(3.45,3136),(4.4,2637),(5.0,2349),(5.35,3136)): put(b,bell(p,5.5),.013,.55+.2*rng.random())
put(4.05,sum(np.sin(2*np.pi*p*u)*np.exp(-u*d)*a for p,d,a in ((1870,2.2,1),(2914,3,.6),(4410,4.5,.35),(5630,6,.2)))*np.minimum(1,u/.01),.022,.2)      # the sword
sw=np.exp(-((t-1.35)/.42)**2)*.020+np.exp(-((t-3.9)/.9)**2)*.009;D+=(nz(900,3800)*sw)[:,None]                                              # a breath as the light opens
v=np.arange(int(2.6*sr))/sr
for c in (0,1):
    ir=bp(rng.standard_normal(len(v)),250,5200)*np.exp(-v*2.5)*np.minimum(1,v/.012);ir/=np.sqrt((ir**2).sum());O[:,c]=D[:,c]*.75+fftconvolve(D[:,c],ir)[:N]*.95
    O[:,c]+=nz(140,520)*.0105*(.8+.2*np.sin(2*np.pi*t/5.1+c))+nz(500,1500)*.0032*(.7+.3*np.sin(2*np.pi*t/3.7+c*2))                       # the empty hall
O*=np.sin(np.pi/2*np.clip(t/.6,0,1))[:,None]*np.interp(t,[0,LEN-.5,LEN],[1,1,0])[:,None]
O*=1.25;print('peak',np.abs(O).max());wavfile.write('9_sound.wav',sr,(np.clip(O,-.9,.9)*32767).astype(np.int16))
