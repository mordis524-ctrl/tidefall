# usage: mkloop.py in.mp3 out.mp3  -> finds loop points, bakes a crossfade, levels, encodes. Prints JSON.
import sys, subprocess, json, numpy as np
src, dst = sys.argv[1], sys.argv[2]
SR = 44100
def pcm(path, sr, ch):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-vn','-ac',str(ch),'-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    return a.reshape(-1, ch) if ch > 1 else a
st = pcm(src, SR, 2)             # full quality stereo
mono = pcm(src, 22050, 1)        # analysis
total = len(mono) / 22050
# features: 24 log-band spectrum per 0.1 s hop, plus onset envelope at fine hop
N, H = 2048, 512
win = np.hanning(N)
nfr = (len(mono) - N) // H
frames = np.stack([np.abs(np.fft.rfft(mono[i*H:i*H+N]*win)) for i in range(nfr)])
freqs = np.fft.rfftfreq(N, 1/22050)
edges = np.geomspace(60, 9000, 25)
bands = np.stack([np.log1p(30*frames[:, (freqs>=edges[b])&(freqs<edges[b+1])].sum(1)) for b in range(24)], 1)
flux = np.maximum(0, np.diff(frames.sum(1)/ (frames.sum(1).mean()+1e-9), prepend=0))
fps = 22050 / H                    # frames per second (~43)
# loudness per second to find where a fade-out begins
rms = np.array([np.sqrt(np.mean(mono[int(i*22050):int((i+1)*22050)]**2)) for i in range(int(total))])
db = 20*np.log10(rms+1e-9)
body = np.median(db[int(total*.25):int(total*.75)])
fade_start = total
for i in range(int(total)-1, 0, -1):
    if db[i] > body - 4: fade_start = i + 1; break
X = 3.0                           # crossfade seconds
def feat(t0, t1):                 # band features of the window [t0, t1) seconds, resampled to 10 frames/s
    idx = (np.arange(t0, t1, .1) * fps).astype(int)
    f = bands[idx]; return (f - f.mean()) / (f.std() + 1e-6)
Ss = np.arange(max(X+1, 6), 30, .2)
Es = np.arange(total*.55, min(fade_start - 1, total - 6), .2)
best = []
for S in Ss:
    a = feat(S - X, S).ravel()
    for E in Es:
        if E - S < 100: continue
        b = feat(E - X, E).ravel()
        best.append((float(np.mean((a-b)**2)), S, E))
best.sort()
# refine beat phase: slide E by +-0.35 s to best match the onset envelope before S
def onset(t0, t1):
    i0, i1 = int(t0*fps), int(t1*fps); return flux[i0:i1]
cands = []
for d0, S, E in best[:40]:
    ref = onset(S - 4, S)
    for sh in np.arange(-.35, .351, 1/fps):
        e = E + sh
        if e + .1 > fade_start or e - 4 < 0: continue
        o = onset(e - 4, e); m = min(len(o), len(ref))
        c = np.corrcoef(o[:m], ref[:m])[0, 1]
        cands.append((c - .08*d0, S, e, c, d0))
cands.sort(reverse=True)
_, S, E, corr, dist = cands[0]
# bake: file = audio[0:E]; last X seconds blend into the X seconds before S
n = lambda t: int(round(t * SR))
out = st[:n(E)].copy()
L = n(X)
t = np.linspace(0, 1, L)[:, None]
fo, fi = np.cos(t*np.pi/2), np.sin(t*np.pi/2)
out[-L:] = out[-L:]*fo + st[n(S)-L:n(S)]*fi
# level: loudness of the loop region -> -24 LUFS; keep peaks under -1 dBFS
tmp = '/tmp/_lv.wav'
import wave
def ebur(arr):
    p = subprocess.run(['ffmpeg','-v','info','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=arr.astype(np.float32).tobytes(),capture_output=True)
    for line in reversed(p.stderr.decode().splitlines()):
        if line.strip().startswith('I:'): return float(line.split()[1])
cur = ebur(out[n(S):])
gain = 10**((-24 - cur)/20)
peak = np.abs(out).max() * gain
if peak > .89: gain *= .89/peak
out *= gain
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','128k','-map_metadata','-1',dst],input=out.astype(np.float32).tobytes(),check=True)
print(json.dumps({'file':dst,'total':round(total,1),'fadeStart':round(fade_start,1),'loopStart':round(S,3),'loopEnd':round(E,3),'loopLen':round(E-S,1),'beatCorr':round(float(corr),3),'bandDist':round(dist,3),'was_LUFS':round(cur,1),'gainDb':round(20*np.log10(gain),1)}))
