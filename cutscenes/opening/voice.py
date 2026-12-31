# the voice (Imogen) on the whole opening: python3 voice.py evershore-opening-so-far.mp4 out.mp4
# Put her ten recorded lines into voice/ as 1 to 10 (mp3 or wav), in the order of "The words" in JOB.md. Each line starts at its time below; the sea and wind step back while she talks. All lines get the same loudness.
import numpy as np,subprocess,sys,glob,os
sr=48000
AT={'1':1.0,'2':7.0,'3':11.7,'4':17.0,'5':21.5,'6':32.8,'7':37.7,'8a':46.6,'8b':49.85,'8c':54.6,'9':61.0,'10a':69.0,'10b':72.0}      # seconds in the whole film. 8 holds three thoughts for two pictures (map / creatures / treasures), it is cut in her own pauses. 5: she is done with "shattered the land" when the meteor hits (25.63), "into a million islands" comes over the last of the boom. 10: the second half goes through the ring and ends at the lighthouse
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
env=lambda x,s=.03:np.sqrt(np.convolve((x**2).mean(1),np.ones(int(s*sr))/int(s*sr),'same')+1e-12)
def trim(x):
    e=env(x);k=np.where(e>e.max()*.02)[0];a=max(0,k[0]-int(.03*sr));b=min(len(x),k[-1]+int(.12*sr));y=x[a:b].copy();n=int(.012*sr);y[:n]*=np.linspace(0,1,n)[:,None];y[-n*4:]*=np.linspace(1,0,n*4)[:,None];return y
def level(x):                                                   # loudness of the spoken parts only
    e=env(x);v=e[e>e.max()*.12];return x*(.122/np.sqrt((v**2).mean()))
def even(x,much):                                               # a slow hand on the volume: lifts the parts of a line that sink, much = 0 to 1
    e=env(x,.45);t=np.sqrt((e[e>e.max()*.2]**2).mean());g=np.clip((t/np.maximum(e,t*.25))**much,.8,1.9);n=int(.2*sr);g=np.convolve(np.pad(g,n,'edge'),np.ones(2*n+1)/(2*n+1),'valid');return x*g[:len(x),None]
def pauses(x,where):                                            # her longest pause near each expected place (part of the line)
    e=env(x);q=e<e.max()*.06;runs=[];i=0;L=len(x)
    while i<L:
        if q[i]:
            j=i
            while j<L and q[j]: j+=1
            runs.append(((i+j)//2,(j-i)/sr));i=j
        else: i+=1
    return [max((r for r in runs if abs(r[0]/L-w)<.17),key=lambda r:r[1]-abs(r[0]/L-w))[0] for w in where]
film,out=sys.argv[1:3];M=rd(film);V=np.zeros_like(M);last=0
for n in range(1,11):
    f=glob.glob(f'voice/{n}.*')
    if not f: print('missing line',n);continue
    x=level(even(trim(rd(f[0])),.7 if n in (3,6) else .35));P=[(str(n),x)]
    if n==8: a,b=pauses(x,(.31,.63));P=[('8a',trim(x[:a])),('8b',trim(x[a:b])),('8c',trim(x[b:]))]
    if n==10: a,=pauses(x,(.5,));P=[('10a',trim(x[:a])),('10b',trim(x[a:]))]
    for k,y in P:
        s=max(AT[k],last+.25);i=int(s*sr);y=y[:len(V)-i];V[i:i+len(y)]+=y;last=s+len(y)/sr;print(f'{k:>3} {s:6.2f} to {last:6.2f}'+('   LATE by %.2f'%(s-AT[k]) if s>AT[k]+.01 else ''))
talk=np.convolve(env(V)>.004,np.ones(int(.35*sr))/int(.35*sr),'same').clip(0,1);B=M*((1-.55*talk)*np.interp(np.arange(len(M))/sr,[25.55,25.62,25.86,26.05,27.3,28.0],[1,1/(1-.55),1/(1-.55),.62,.62,1]))[:,None];O=B+V;on=env(V)>.02;D=lambda i:round(float(10*np.log10((V[i*sr:i*sr+sr][on[i*sr:i*sr+sr]]**2).mean()/((B[i*sr:i*sr+sr][on[i*sr:i*sr+sr]]**2).mean()+1e-9))))
print('voice over everything else in dB, second by second:',*[f'{i}:{D(i)}' for i in range(20,len(V)//sr) if on[i*sr:i*sr+sr].mean()>.3]);O=np.tanh(O*1.02)/1.02;O.astype(np.float32).tofile('/tmp/voice_mix.raw')
subprocess.run(['ffmpeg','-v','error','-y','-i',film,'-f','f32le','-ac','2','-ar',str(sr),'-i','/tmp/voice_mix.raw','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
