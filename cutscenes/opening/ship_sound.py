# sound of shot 10: python3 ship_sound.py   Flow's own waves, cut like the picture in ship.py, over a bed of water and wind made here -> 10_sound.wav
import numpy as np,subprocess
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;LEN=204/24;N=int(LEN*sr);t=np.arange(N)/sr;rng=np.random.default_rng(21)
PC=[(4,95),(148,183),(46,130)]                                  # the same pieces as in ship.py
A=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','clips/10_ship.mp4','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).reshape(-1,2)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);rms=lambda x:np.sqrt((x**2).mean());nz=lambda a,b:(lambda x:x/rms(x))(bp(rng.standard_normal(N),a,b))
O=np.zeros((N,2));s=0;h=.2
for n,(a,b) in enumerate(PC):                                   # equal loudness through every join
    d=(b-a)/24;e0=h if n else 0;e1=h if n<len(PC)-1 else 0;i0=int((s-e0)*sr);m=min(int((d+e0+e1)*sr),N-i0);x=A[int((a/24-e0)*sr):][:m].copy();m=len(x);u=np.arange(m)/sr;g=np.ones(m)
    if e0: g*=np.sin(np.pi/2*np.clip(u/(2*h),0,1))
    if e1: g*=np.cos(np.pi/2*np.clip((u-(d+e0-h))/(2*h),0,1))
    O[i0:i0+m]+=x*g[:,None];s+=d
O*=.050/rms(O)
splash=sum(np.exp(-np.clip((t-p)/w1,0,None)-np.clip((p-t)/w0,0,None))*g for p,w0,w1,g in ((2.9,.45,.55,1.),(4.75,.4,.4,.45),(6.45,.45,.6,1.),(8.3,.4,.5,.6)))   # the spray at the bow in the picture
for c in (0,1):
    O[:,c]+=nz(180,1100)*.017*(.75+.25*np.sin(2*np.pi*t/3.4+c*.7))+nz(350,900)*.007*(.6+.4*np.sin(2*np.pi*t/4.3+1+c*.5))      # sea and wind in the sails
    O[:,c]+=(nz(700,3600)*.020+nz(200,700)*.018)*splash*(1.1 if c else .9)
O*=np.sin(np.pi/2*np.clip(t/.6,0,1))[:,None]*np.interp(t,[0,LEN-.5,LEN],[1,1,0])[:,None]
O=np.tanh(O*1.1)/1.1;print('peak',np.abs(O).max(),'rms',rms(O));wavfile.write('10_sound.wav',sr,(O*32767).astype(np.int16))
