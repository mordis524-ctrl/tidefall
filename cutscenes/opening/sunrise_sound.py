# sound of shot 7: python3 sunrise_sound.py   the calm water of shot 6 goes on -> 7_sound.wav. It starts half a second before shot 7, under the fade at the end of 5_6_sound.wav
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
P='parts/5_6_sound.wav';sr,A=wavfile.read(P);A=A/32768;LEN=240/24;V0=226/24-.5;N=int((LEN+.5)*sr);v=V0+np.arange(N)/sr;rng=np.random.default_rng(12)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);O=np.zeros((N,2))
rms=lambda x:np.sqrt((x**2).mean())
sw=lambda v,c:(.72+.28*np.sin(2*np.pi*v/3.1+c*.7-1.2))*(.85+.15*np.sin(2*np.pi*v/.9+c))        # the same waves as in flood_sound.py
T0=6.;a=A[int((T0+7)*sr):int((T0+8.9)*sr)];va=7+np.arange(len(a))/sr
for c in (0,1):
    w=bp(rng.standard_normal(N),180,1100);w/=rms(w);O[:,c]=w*sw(v,c)*rms(a[:,c])/rms(sw(va,c))
    k=bp(rng.standard_normal(N),900,4200);k/=rms(k);O[:,c]+=k*.10*rms(a[:,c])*np.clip(np.sin(2*np.pi*v/3.1+c*.7-2.2),0,1)**2*np.interp(v-V0,[0,3,7],[0,0,1])   # a little brighter, as the light comes
g=np.interp(v-V0,[0,.5],[1,0]);O*=np.sqrt(1-g**2)[:,None];O*=np.interp(v-V0,[0,LEN,LEN+.5],[1,1,0])[:,None]
wavfile.write('7_sound.wav',sr,(O.clip(-1,1)*32767).astype(np.int16));print(len(O)/sr,rms(a),rms(O[sr:-sr]))
