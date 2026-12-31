# sound of shot 8: python3 giant_sound.py   the calm water of shot 7 goes on, wind, three heavy steps, leaves -> 8_sound.wav (starts with shot 8, under its fade)
import numpy as np,os
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;LEN=205/24;N=int(LEN*sr);t=np.arange(N)/sr;rng=np.random.default_rng(21);STEP=((76/24,1.),(167/24,.50),(180/24,.85))
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);rms=lambda x:np.sqrt((x**2).mean());nz=lambda a,b:(lambda x:x/rms(x))(bp(rng.standard_normal(N),a,b))
P=next(p for p in ('parts/7_sound.wav','7_sound.wav') if os.path.exists(p));_,A=wavfile.read(P);A=A/32768;ref=rms(A[int(5*sr):int(9*sr)]);O=np.zeros((N,2))
for c in (0,1):
    v=t+9.4;sw=(.72+.28*np.sin(2*np.pi*v/3.1+c*.7-1.2))*(.85+.15*np.sin(2*np.pi*v/.9+c))
    O[:,c]+=nz(180,1100)*sw*ref*1.05+nz(900,4200)*ref*.13*np.clip(np.sin(2*np.pi*v/3.1+c*.7-2.2),0,1)**2
    O[:,c]+=nz(220,620)*ref*.40*(.6+.4*np.sin(2*np.pi*t/4.7+c*1.1))*np.interp(t,[0,1.5,LEN],[0,1,1])                                      # wind
    for b,g in STEP:
        u=np.clip(t-b,0,None);on=t>=b
        O[:,c]+=on*g*nz(130,620)*.105*(1-np.exp(-u*160))*(np.exp(-u*6.5)+.22*np.exp(-u*1.7))                                               # the weight of it, in tones a phone can play
        O[:,c]+=on*g*nz(600,2200)*.026*np.exp(-u*13)
        w=np.clip(t-b-.10-.03*c,0,None);O[:,c]+=g*nz(350,1500)*.026*(1-np.exp(-w*5))*np.exp(-w*1.5)                                         # mist and air rushing out
        q=np.clip(t-b-.22,0,None);O[:,c]+=g*nz(2200,6800)*.0135*(1-np.exp(-q*7))*np.exp(-q*1.35)*(.65+.35*np.sin(2*np.pi*5.3*q+c))          # leaves shaking
for b,g in STEP:
    i=int(b*sr);u=np.arange(N-i)/sr;f=lambda a,d,k:np.sin(2*np.pi*(d*u+(a-d)*(1-np.exp(-u*k))/k))
    O[i:]+=(g*(np.tanh(1.8*f(96,36,8)*np.exp(-u*1.9))*.34+np.tanh(1.6*f(230,112,11))*np.exp(-u*6)*.13)*np.minimum(1,u/.004))[:,None]
O*=np.sin(np.pi/2*np.clip(t/.6,0,1))[:,None]*np.interp(t,[0,LEN-.5,LEN],[1,1,0])[:,None]
O=np.where(np.abs(O)>.5,np.sign(O)*(.5+.3*np.tanh((np.abs(O)-.5)/.3)),O);wavfile.write('8_sound.wav',sr,(O*32767).astype(np.int16));print('water',ref,'peak',np.abs(O).max())
