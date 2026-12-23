# align.py names... : finds the time of every word (pocketsphinx, forced alignment) and cuts each line exactly. OUT = folder
import json,re,subprocess,sys,os
import numpy as np
from pocketsphinx import Decoder,get_model_path
out=os.environ.get('OUT','t');os.makedirs(out,exist_ok=True);res={}
dic={l.split()[0].split('(')[0] for l in open(get_model_path('en-us/cmudict-en-us.dict'))}
G=[('sch','S K'),('ch','CH'),('sh','SH'),('th','TH'),('ph','F'),('ck','K'),('qu','K W'),('ee','IY'),('ea','IY'),('oo','UW'),('ou','AW'),('ow','OW'),('ai','EY'),('ay','EY'),('oa','OW'),('er','ER'),('ar','AA R'),('or','AO R'),('ir','ER'),('ur','ER'),('a','AE'),('b','B'),('c','K'),('d','D'),('e','EH'),('f','F'),('g','G'),('h','HH'),('i','IH'),('j','JH'),('k','K'),('l','L'),('m','M'),('n','N'),('o','AA'),('p','P'),('r','R'),('s','S'),('t','T'),('u','AH'),('v','V'),('w','W'),('x','K S'),('y','IY'),('z','Z')]
def spell(w):
    w=re.sub(r"[^a-z]",'',w);w=re.sub(r'(.)\1',r'\1',w) if len(w)>3 else w;o=[];i=0
    while i<len(w):
        for g,p in G:
            if w.startswith(g,i): o.append(p);i+=len(g);break
        else: i+=1
    return ' '.join(o) or 'AH'
def words(t): 
    t=re.sub(r',? ?\{name\}','',t).replace('’',"'").lower().replace('—',' ').replace('…',' ').replace('-',' ');return [w.strip("'") if w.strip("'") in dic or w not in dic else w for w in re.findall(r"[a-z']+",t) if w.strip("'")]
for who in sys.argv[1:]:
    lines=json.load(open(who+'.json'));src=who+'.mp3';pcm=subprocess.run(['ffmpeg','-loglevel','error','-i',src,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout;D=len(pcm)/32000
    d=Decoder(lm=None,loglevel='FATAL',beam=1e-60,wbeam=1e-50,pbeam=1e-60);seq=[];own=[]
    for k,l in enumerate(lines):
        for w in words(l['text']):
            if d.lookup_word(w) is None: d.add_word(w,spell(w),True)
            seq.append(w);own.append(k)
    d.set_align_text(' '.join(seq));d.start_utt();d.process_raw(pcm,full_utt=True);d.end_utt()
    seg=[s for s in (d.seg() or []) if not s.word.startswith('<') and s.word not in('(NULL)','[NOISE]')]
    if len(seg)!=len(seq): print(who,'could not match',len(seg),'of',len(seq));continue
    a=[1e9]*len(lines);b=[0]*len(lines)
    for s,k in zip(seg,own): a[k]=min(a[k],s.start_frame/100);b[k]=max(b[k],s.end_frame/100)
    # where the aligner left no pause between two lines, take the real silence nearest to that spot
    x=np.frombuffer(pcm,np.int16)/32768;q=np.array([np.sqrt((x[i:i+800]**2).mean()) for i in range(0,len(x)-800,800)])<.001;runs=[];i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]: j+=1
        if j-i>=10: runs.append((i*.05,j*.05))
        i=j+1
    for k in range(len(lines)-1):
        if a[k+1]-b[k]<.25 and runs:
            r=min(runs,key=lambda r:abs((r[0]+r[1])/2-b[k]))
            if abs((r[0]+r[1])/2-b[k])<2.5: b[k],a[k+1]=r
    for k,l in enumerate(lines):
        s0=max(0,a[k]-.14,(b[k-1]+.06 if k else 0));e0=min(D,b[k]+.35,(a[k+1]-.08 if k+1<len(lines) else D));f=l['id']+'.mp3'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{s0:.3f}','-to',f'{e0:.3f}','-i',src,'-af','silenceremove=start_periods=1:start_threshold=-48dB,loudnorm=I=-17:TP=-1.5,afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse','-ac','1','-ar','44100','-b:a','80k',f'{out}/{f}'],check=True)
        q=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{out}/{f}'],capture_output=True,text=True).stdout);cps=len(l['text'])/q
        for i in [l['id']]+l.get('also',[]): res[i]=[f,round(q,2)]
        gap=(a[k+1]-b[k]) if k+1<len(lines) else 9;print(f"{who:9}{l['id']:26}{q:5.1f} s {cps:5.1f} ch/s  pause after {gap:4.2f}",'<<<' if cps>26 or cps<6 or gap<.25 else '')
json.dump(res,open(out+'/part.json','w')) if not os.path.exists(out+'/part.json') else (lambda o:(o.update(res),json.dump(o,open(out+'/part.json','w'))))(json.load(open(out+'/part.json')))
