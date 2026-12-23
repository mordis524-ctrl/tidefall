# cut.py: the 20 boss sounds from raw takes -> assets/audio/sfx. mode: hit = start just before the loudest onset; first = before the first onset;
# best = loudest window; upto = ends at the peak; none may clip.
import numpy as np, subprocess, sys
R='/home/claude/work/sfx/boss/'; OUT=sys.argv[1]+'/assets/audio/sfx/'; SR=44100
L=[('door_ready','ueonthsI1euy0IREWhOD',1.2,'first'),('door_hands','RkoB6O2qzucpMHU1hQEE',.7,'first'),('door_open','UPfihJNqsdZ0j9TdJ5Wr',2.2,'best'),('boss_name','fBrrib8XOXH2hBNPSEBb',2.8,'hit'),
('boss_fall','X2PC9XawdCgSdUMXMM5v',2.6,'hit'),('sea_pull','udpOINnhx4VzBmiDHYSy',1.6,'best'),('hand_slam','GQEjXwN7F6KH8LTbhSch',1.1,'hit'),('climb','Sa0koxsIDHj5za6Mpqik',1.3,'best'),
('far_cannon','fSCAxkenYx3ka0iYIunW',2.8,'hit'),('sea_take','mUOpsAaeCpH1A0CCSvDj',2.4,'best'),('lamp_out','LeuLfdvvPigwHYmqx7gd',.9,'first'),('ice_thud','JogbudQDmuZ2eq3AB5pR',1,'hit'),
('ice_burst','HPtxbrp3f5ogyo0h5tOm',2.4,'hit'),('freeze_up','uBjzYGhckC3xRJDk477b',2.1,'best'),('anvil','MBSrihlPKz7CnaHFwNwn',1.4,'hit'),('heat_up','5vZZVQdvIqYmUIZusQgD',1.1,'upto'),
('forge_wave','XWvAf8O618hX7rs4ZCIV',1.7,'best'),('fire_out','3dWLwaM1ixRfO6xSEM01',2.6,'hit'),('cool_iron','WBznuXgntg8mOTQuIapH',1.1,'best'),('edge_warn','9pexq4mVqI37Xq0aAjH9',.45,'first')]
for name,g,sec,mode in L:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+g+'.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).copy()
    h=SR//100; e=np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1)); n=int(sec*100); pk=int(e.argmax())
    if mode=='hit':
        s=pk
        while s>0 and e[s-1]>e[pk]*.18 and pk-s<25: s-=1
    elif mode=='first': s=int(np.argmax(e>e.max()*.22))
    elif mode=='upto': s=max(0,pk-n+4)
    else: c=np.cumsum(np.r_[0,e**2]); w=c[n:]-c[:-n] if len(e)>n else np.array([0]); s=int(w.argmax())
    s0=max(0,int(s*h-.012*SR)); b=a[s0:s0+int(sec*SR)].copy()
    S=np.fft.rfft(b); F=np.fft.rfftfreq(len(b),1/SR); P=abs(S)**2; low=P[F<200].sum()/P.sum()
    if low>.8: b=np.fft.irfft(S*(.34+.66/(1+np.exp(-(F-230)/45))),len(b))   # small speakers must hear it too
    if name in('fire_out','far_cannon','ice_thud'): w=int(.05*SR); en=np.sqrt(np.convolve(b**2,np.ones(w)/w,'same'))+1e-4; b=b*(en/en.max())**-.45*np.minimum(1,en/en.max()*60)
    fi=int((.01 if mode in('hit','first') else .12)*SR); fo=int((.09 if mode=='upto' else min(.6*sec,1.2 if mode=='hit' else .5*sec))*SR)
    b[:fi]*=np.linspace(0,1,fi); b[-fo:]*=np.cos(np.linspace(0,np.pi/2,fo))**1.4
    rms=np.sqrt((b**2).mean()); b*=min(.89/np.abs(b).max(),.16/rms)          # same body for all, never clipping
    if np.sqrt((b**2).mean())<.11: k=.11/np.sqrt((b**2).mean()); b=np.tanh(b*k)*.89/max(.89,np.abs(np.tanh(b*k)).max())
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','112k',OUT+name+'.mp3'],input=b.astype(np.float32).tobytes(),check=True)
    spec=np.abs(np.fft.rfft(b)); fr=np.fft.rfftfreq(len(b),1/SR); lo=(spec[fr<200]**2).sum()/(spec**2).sum(); hi=(spec[fr>4000]**2).sum()/(spec**2).sum()
    q=np.sqrt((b[:len(b)//10*10].reshape(10,-1)**2).mean(1)); print(f'{name:11} raw {len(a)/SR:4.1f}s start {s0/SR:5.2f} len {sec} peak {np.abs(b).max():.2f} rms {np.sqrt((b**2).mean()):.3f} low {lo:.2f} high {hi:.2f} shape',(q/q.max()*9).astype(int))
