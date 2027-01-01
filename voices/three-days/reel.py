import json,subprocess,re,numpy as np,os
W=json.load(open('words.json')); SR=44100
def load(n):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).copy()
def trim(x):
    e=np.abs(x)>.006; i=np.flatnonzero(e); a=max(0,i[0]-int(.04*SR)); b=min(len(x),i[-1]+int(.12*SR)); y=x[a:b].copy(); f=int(.015*SR); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); return y
def level(x):
    n=int(.1*SR); r=np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0,len(x)-n,n//2)]); r=r[r>.01]; g=.11/np.sqrt(np.mean(r**2)); g=min(g,.9/np.max(np.abs(x))); return x*g
def cut(n,k):  # split after word k (count), in the quiet middle
    x=load(n); w=W[n]['words']; m=int((w[k-1][2]+w[k][1])/2*SR); return trim(x[:m]),trim(x[m:])
C={}
a,b=cut('s3_nolan_2and3',2); C['s3_nolan_2']=a; C['s3_nolan_3']=b
a,b=cut('s5_nolan_1and2a',3); C['s5_nolan_1']=a; C['s5_nolan_2a']=b
for f in os.listdir('raw'):
    n=f[:-4]
    if n not in('s3_nolan_2and3','s5_nolan_1and2a'): C[n]=trim(load(n))
os.makedirs('game',exist_ok=True)
def save(n,x): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','128k',n],input=x.astype(np.float32).tobytes(),check=True)
for n in C: C[n]=level(C[n]); save(f'game/{n}.mp3',C[n])
def reel(out,seq):
    o=[np.zeros(int(.3*SR))]; t=.3
    for n,p in seq: o+=[C[n],np.zeros(int(p*SR))]
    x=np.concatenate(o); save(out,x); print(out,round(len(x)/SR,1),'peak',round(float(np.abs(x).max()),2))
S,P=.45,.8; N=1.8
reel('Day one voices.mp3',[('s2_nolan_1',N),('s2_nolan_2',N),('s2_nolan_3',N+.7),
 ('s3_minnow_1',P),('s3_nolan_2',P),('s3_minnow_2',P),('s3_nolan_3',1.0),('s3_minnow_3',P),('s3_nolan_4a',S),('s3_nolan_4b',N),('s3_minnow_5',P),('s3_nolan_7',1.5),('s3_minnow_6',N+.7),
 ('s4_nolan_1a',S),('s4_nolan_1b',P),('s4_minnow_1',N),('s4_minnow_2',P),('s4_nolan_2',P),('s4_minnow_3',P),('s4_nolan_3a',.7),('s4_nolan_3b',P),('s4_minnow_4',N),('s4_nolan_4',1.5),('s4_minnow_5',N+.7),
 ('s5_nolan_1',P),('s5_minnow_1a',S),('s5_minnow_1b',P),('s5_nolan_2a',.5),('s5_nolan_2b',N),('s5_minnow_3_promise',N),('s5_minnow_3_try',.5)])
reel('Day three voices.mp3',[('s7_nolan_1a',S),('s7_nolan_1b',1.5),('s7_minnow_1',N),('s7_minnow_2a',.9),('s7_minnow_2b',N+.7),('s7_wendell_1',1.3),('s7_wendell_2',P),('s7_nolan_4',P),('s7_wendell_3',.5)])
print(len(C))
