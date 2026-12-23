# cut.py: splits each person's recording into lines at the longest quiet gaps, checks the lengths against the text, writes mp3 + json
import json,re,subprocess,sys,os
L=json.load(open('/home/claude/work/voicelines.json'));out='/home/claude/tidefall/assets/audio/voices/redmoon';os.makedirs(out,exist_ok=True);res={}
for who in sys.argv[1:]:
    lines=L[who];src=f'{who}.mp3';t=subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=noise=-36dB:d=0.35','-f','null','-'],capture_output=True,text=True).stderr
    h,m,s=re.search(r'Duration: (\d+):(\d+):([\d.]+)',t).groups();D=int(h)*3600+int(m)*60+float(s)
    a=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',t)];b=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',t)]
    gaps=[(e-s,s,e) for s,e in zip(a,b) if s>.3 and e<D-.2];n=len(lines);w=[len(l['text']) +8 for l in lines];tot=sum(w)
    # best set of n-1 gaps: long ones, at about the places the text says (dynamic programme)
    cum=[sum(w[:i+1])/tot*D for i in range(n-1)];gaps.sort(key=lambda g:g[1]);import functools
    @functools.lru_cache(None)
    def best(i,j):
        if i==n-1: return (0,())
        r=(-1e9,())
        for k in range(j,len(gaps)):
            v,p=best(i+1,k+1);v+=min(gaps[k][0],1.3)*3-abs(gaps[k][1]-cum[i])*.25
            if v>r[0]: r=(v,(k,)+p)
        return r
    ks=best(0,0)[1];cuts=[gaps[k] for k in ks];st=[0]+[c[2]-.06 for c in cuts];en=[c[1]+.14 for c in cuts]+[D]
    for l,s0,e0 in zip(lines,st,en):
        f=f"{l['id']}.mp3";subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(max(0,s0)),'-to',str(e0),'-i',src,'-af','silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-17:TP=-1.5,afade=t=in:d=0.02','-ac','1','-ar','44100','-b:a','80k',f'{out}/{f}'],check=True)
        d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{out}/{f}'],capture_output=True,text=True).stdout);cps=len(l['text'])/d
        for i in [l['id']]+l.get('also',[]): res[i]=[f,round(d,2)]
        print(who,l['id'],round(d,1),'s',round(cps,1),'ch/s','<<<' if cps>24 or cps<7 else '')
p=out+'/lines.json';old=json.load(open(p)) if os.path.exists(p) else {};old.update(res);json.dump(old,open(p,'w'),indent=0,sort_keys=True)
