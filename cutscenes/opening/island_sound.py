# sound of shot 11: python3 island_sound.py   low over the sea with the wind, through the broken ring, then only a soft breeze and the beach -> 11_sound.wav   All made here, no recordings
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;LEN=222/24;N=int(LEN*sr);t=np.arange(N)/sr;rng=np.random.default_rng(31)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);rms=lambda x:np.sqrt((x**2).mean());nz=lambda a,b:(lambda x:x/rms(x))(bp(rng.standard_normal(N),a,b));P=lambda *k:np.interp(t,*zip(*k))
RING=5.60;sea=P((0,1),(3.2,1),(4.4,.35),(6,.22),(LEN,.20));fly=P((0,.35),(1.5,.8),(4.6,1),(5.6,1),(7.2,.35),(LEN,.16));land=P((0,0),(4,0),(6.2,1),(LEN,1))
O=np.zeros((N,2))
for c in (0,1):
    lap=.65+.35*np.sin(2*np.pi*t/1.9+c*.8)*np.sin(2*np.pi*t/3.1+.4)
    O[:,c]+=nz(220,1300)*.026*sea*lap+nz(1200,4200)*.010*sea*lap**2                                                              # water running by underneath
    gust=.75+.25*np.sin(2*np.pi*t/2.7+c*.6)
    O[:,c]+=nz(260,800)*.020*fly*gust+nz(800,2200)*.0055*fly*gust                                                                # wind of the flight
    O[:,c]+=nz(300,1500)*.010*land*(.5+.5*np.sin(2*np.pi*(t-6)/3.6+c*.4))**2+nz(1800,5200)*.0045*land*(.6+.4*np.sin(2*np.pi*t/2.3+c))   # waves on the beach, leaves
    # through the ring: first one side, then the other, close and hollow, middle tones for the phone
    d=t-RING-(.035 if c else -.035);w=np.exp(-np.clip(-d/.34,0,None))*np.exp(-np.clip(d/.26,0,None));O[:,c]+=w*(nz(180,520)*.050+nz(500,1500)*.030+nz(1500,3800)*.009)
O*=np.sin(np.pi/2*np.clip(t/.8,0,1))[:,None]*np.interp(t,[0,LEN-.6,LEN],[1,1,0])[:,None]
O*=2.4;O=np.tanh(O*1.1)/1.1;print('peak',np.abs(O).max(),'rms',rms(O),'start',rms(O[sr:3*sr]),'ring',rms(O[int(5.4*sr):int(5.8*sr)]),'end',rms(O[7*sr:]));wavfile.write('11_sound.wav',sr,(O*32767).astype(np.int16))
