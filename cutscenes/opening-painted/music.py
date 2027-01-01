# the music of the painted opening: python3 music.py   -> /tmp/w/music.wav (alone), /tmp/w/mix_music.wav (everything), then the film with -c:v copy
# The song is his, made in Suno: music/the-legend-of-the-sailing-sun.mp3. Key of D, one bar = 1.69 s
import numpy as np,subprocess,os
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter
from scipy.io import wavfile
import sound as S
sr,N,t,LEN=S.sr,S.N,S.t,S.LEN
song=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','music/the-legend-of-the-sailing-sun.mp3','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
# ---- the cuts, all on the first beat of a bar: film from, film to, song from, fade in, fade out (the fades lie before the cut, so the beat itself stays whole), dB
CUT=[(0,27.66,0,.01,.03,0),            # old and quiet; the song turns dark by itself at 17.4. Off at the hit
     (30.0,46.21,35.07,.9,.03,0),      # the wave; the song opens up at 41.17, that is 36.1, the paintings turn real
     (46.21,66.36,52.97,.03,.30,0),    # one bar of D left out under the giant's step, so the sea (53) and home (61.3) fall on a bar
     (66.36,73.10,39.48,.30,.75,0),    # again the bar that leads up, then the big opening on the title, 68.05
     (73.10,LEN,84.04,.05,.01,7)]      # the song's last chord
m=np.zeros((N,2))
for a,b,s,fi,fo,g in CUT:
    pre=0 if a in (0,30.0) else fi;post=0 if b in (27.66,) else (fo if b==73.10 else 0)
    i,j=int((a-pre)*sr),min(N,int((b+post)*sr));x=song[int((s-pre)*sr):][:j-i].copy();n=len(x);T=np.arange(n)/sr
    w=np.sin(np.pi/2*np.clip(T/fi,0,1))*np.sin(np.pi/2*np.clip((n/sr-T)/fo,0,1));m[i:i+n]+=x*w[:,None]*10**(g/20)
def kw(x):      # loudness the way an ear weighs it (BS.1770)
    x=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0);return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x,axis=0)
def loud(x,a,b): y=kw(x)[int(a*sr):int(b*sr)];return -.691+10*np.log10((y**2).mean(0).sum()+1e-12)
# ---- even it out a little: every part gets its own level while nobody speaks (LUFS). Slow, so it isn't heard working
LEVEL=[(0,-29),(6.5,-28),(16.5,-27.5),(20.5,-26.5),(27.6,-24),(30,-30),(35.2,-29),(36.1,-25.5),(42.5,-25.5),(52.4,-25),(53,-24),(60.5,-25),(61.7,-28),(66.3,-26),(67.9,-20.5),(68.05,-16.5),(73,-16.5),(74.5,-19),(LEN,-19)]
p=(kw(m)**2).sum(1);k=int(3*sr);c=np.r_[0,np.cumsum(p)]
# the loudness around each moment is measured inside its own part, never across the silence or the title
E=[0,16.6,27.64,30.0,36.1,61.3,68.05,73.1,LEN];now=np.zeros(N)
for a,b in zip(E,E[1:]):
    i,j=int(a*sr),min(N,int(b*sr));q=np.arange(i,j);lo=np.maximum(i,q-k//2);hi=np.minimum(j,q+k//2);now[i:j]=-.691+10*np.log10((c[hi]-c[lo])/(hi-lo)+1e-9)
want=np.interp(t,*zip(*LEVEL))+np.interp(t,[0,66,68,LEN],[1,1,0,0]);g=np.clip(want-now,-30,6)
sm=int(.12*sr);g=np.convolve(np.pad(g,sm,'edge'),np.ones(sm)/sm,'same')[sm:-sm]
g=np.where((t>68.0)&(t<68.12),np.maximum(g,(want-now).clip(-30,6)),g)
m*=(10**(g/20))[:,None]
# ---- down while she talks. Whole phrases, not syllables: it opens only where she is quiet for more than .6 s
DUCK=6.5
ev=np.sqrt(np.convolve((S.V**2).mean(1),np.ones(1440)/1440,'same'))>.006;idx=np.flatnonzero(ev);br=np.flatnonzero(np.diff(idx)>.6*sr)
P=list(zip(idx[np.r_[0,br+1]]/sr,idx[np.r_[br,len(idx)-1]]/sr));d=np.zeros(N)
for a,b in P: d=np.maximum(d,np.interp(t,[a-.45,a-.05,b+.05,b+.85],[0,1,1,0]))
d=.5-.5*np.cos(np.pi*d)
mid=sosfiltfilt(butter(1,[900,4200],'band',fs=sr,output='sos'),m,axis=0);m=(m-mid*(.35*d)[:,None])*(10**(-DUCK*d/20))[:,None]      # a bit more room where the words live
# under the wave it sounds as if behind a door, until the paintings turn real; and the giant gets his heavy low note
dull=np.interp(t,[0,29.9,30,35.2,36.05,LEN],[0,0,.65,.65,0,0])[:,None];m=m*(1-dull)+sosfiltfilt(butter(1,1300,fs=sr,output='sos'),m,axis=0)*dull
m+=sosfiltfilt(butter(2,170,fs=sr,output='sos'),m,axis=0)*np.interp(t,[0,46.12,46.22,47.0,47.9,LEN],[0,0,1.0,.8,0,0])[:,None]
m*=np.interp(t,[0,.25,27.60,27.64,29.99,30,74.3,LEN-.1,LEN],[.3,1,1,0,0,1,1,0,0])[:,None]
M=S.lim(S.B+S.V+m)
if __name__=='__main__':
    print('she talks',[(round(a,2),round(b,2)) for a,b in P])
    print('voice alone %.1f LUFS'%np.mean([loud(S.V,a,b) for a,b in P]))
    print('her voice over the music | over everything else, dB (each phrase), and where the words live, 1 to 4 kHz')
    f=lambda x:sosfilt(butter(4,[1000,4000],'band',fs=sr,output='sos'),x,axis=0)
    FV,FB,FM,F0=f(S.V),f(S.B),f(m),f(S.B+m);rd=lambda x,a,b:20*np.log10(S.rms(x[int(a*sr):int(b*sr)])+1e-9)
    for a,b in P: print(f'  {a:5.1f}-{b:5.1f}  {loud(S.V,a,b)-loud(m,a,b):5.1f} | {loud(S.V,a,b)-loud(S.B+m,a,b):5.1f} (was {loud(S.V,a,b)-loud(S.B,a,b):5.1f})   words {rd(FV,a,b)-rd(F0,a,b):5.1f} (was {rd(FV,a,b)-rd(FB,a,b):5.1f})')
    print('music alone, each second:',' '.join(f'{i}:{loud(m,i,min(i+1,LEN)):.0f}' for i in range(0,76)))
    print('silence after the hit: %.5f'%np.abs(m[int(27.66*sr):int(29.98*sr)]).max(),'| peak',np.abs(M).max())
    for f_,x in (('/tmp/w/music.wav',m),('/tmp/w/mix_music.wav',M)): wavfile.write(f_,sr,(x.clip(-1,1)*32767).astype(np.int16))
    subprocess.run('ffmpeg -v error -y -i evershore-painted-opening.mp4 -i /tmp/w/mix_music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 224k -movflags +faststart evershore-painted-opening-music.mp4',shell=True,check=True)
