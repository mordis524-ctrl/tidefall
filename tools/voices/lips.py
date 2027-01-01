"""MOUTHS THAT FOLLOW A RECORDED LINE: python3 tools/voices/lips.py <folder with game/, raw/, words.json> > writes js/data/lips.js
The folder is voices/<name>/ on the branch originals. How far the mouth opens comes from the sound itself (game/, the files the game plays), 25 times a second; wide or round, and lips closed on m, b and p, come from words.json
(its seconds are those of raw/, so every game file is found again inside its raw one). Lines of another folder are added, the ones already there stay. Needs ffmpeg and numpy."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
SR = 16000; FPS = 25; OUT = Path(__file__).resolve().parents[2] / 'js/data/lips.js'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def loud(x, step=SR // 100, wide=SR // 50): k = np.pad(x, (wide // 2, wide)); return np.array([np.sqrt((k[i:i + wide] ** 2).mean()) for i in range(0, len(x), step)])          # 100 a second


def shapes(word, t0, t1):
    """-> (from, to, wide 0..9, how open 0..1.1) for the letters of a word, laid evenly over its time"""
    w = re.sub(r"[^a-z]", '', word.lower()); out = []; i = 0
    while i < len(w):
        for s, v in (('ough', (2, .8)), ('igh', (7, 1)), ('oo', (0, .55)), ('ou', (2, .9)), ('ow', (2, .9)), ('oa', (1, .8)), ('ee', (9, .6)), ('ea', (9, .6)), ('ay', (7, .8)), ('ai', (7, .8)), ('wh', (0, .4)), ('th', (5, .4)), ('sh', (2, .35)), ('ch', (2, .35)), ('a', (6, 1.1)), ('e', (7, .8)), ('i', (8, .7)), ('o', (2, 1)), ('u', (2, .7)), ('y', (8, .6)), ('w', (0, .4)), ('m', (5, 0)), ('b', (5, 0)), ('p', (5, 0)), ('f', (6, .18)), ('v', (6, .18))):
            if w.startswith(s, i): out.append((len(s), *v)); i += len(s); break
        else: out.append((1, 5, .6)); i += 1
    n = sum(1.6 if o[2] > .5 else 1. for o in out) or 1; t = t0; res = []
    for _, a, b in out: d = (t1 - t0) * (1.6 if b > .5 else 1.) / n; res.append((t, t + d, a, b)); t += d
    return res


def line(game, raw, words):
    g, r = loud(load(game)), loud(load(raw)); a = g / (np.linalg.norm(g) + 1e-9); best = max(range(0, max(1, len(r) - len(g) + 15)), key=lambda k: (lambda q: q @ a[:len(q)] / (np.linalg.norm(q) + 1e-9))(r[k:k + len(g)])); off = best / 100
    top = np.percentile(g[g > .012], 88); o = np.clip((g / top - .10) / .90, 0, 1.05) ** .75; T = np.arange(0, len(g) / 100, 1 / FPS); op = np.array([o[max(0, int(t * 100) - 2):int(t * 100) + 3].mean() if int(t * 100) < len(o) else 0 for t in T]); wd = np.full(len(T), 5.); k = np.ones(len(T))
    for w, t0, t1 in words:
        if w.startswith('['): continue
        for s0, s1, a_, b in shapes(w, t0 - off, t1 - off):
            i = (T >= s0 - .01) & (T < s1 + .01); i[np.clip(int(round((s0 + s1) / 2 * FPS)), 0, len(T) - 1)] |= (-.1 < s0 < T[-1]); wd[i] = a_; k[i] = b if b < .05 else np.maximum(k[i] * 0 + .45 + .55 * b, 0)
    op = np.clip(op * k, 0, 1); op[-1] = 0; wd = np.convolve(np.pad(wd, 1, 'edge'), [.25, .5, .25], 'valid'); dig = lambda x: ''.join(str(int(np.clip(round(v), 0, 9))) for v in x); return dig(op * 9), dig(wd), off


if __name__ == '__main__':
    F = Path(sys.argv[1]); W = json.loads((F / 'words.json').read_text()); old = dict(re.findall(r"^  (\w+): (\[.*\]),$", OUT.read_text(), re.M)) if OUT.exists() else {}; both = {}
    for n in W:
        m = re.match(r'(.+_)(\d+[ab]?)and(\d+[ab]?)$', n)
        if m: both[m[1] + m[2]] = both[m[1] + m[3]] = n
    for p in sorted((F / 'game').glob('*.mp3')):
        n = p.stem; src = both.get(n, n)
        if src not in W: print('no words for', n, '(the sound alone)')
        o, w, off = line(p, F / 'raw' / (src + '.mp3'), W[src]['words']) if src in W else line(p, p, []); old[n] = f"['{o}', '{w}']"; print(n, len(o) / FPS, 's, begins at', round(off, 2))
    OUT.write_text("// HOW THE MOUTH MOVES IN EVERY RECORDED LINE, made by tools/voices/lips.py, don't write in here by hand. 25 a second: [how far open 0..9, its shape 0 = round .. 9 = wide]. Used by `say` in js/looks/face.js.\nexport const LIPS_FPS = 25;\nexport const LIPS = {\n" + ''.join(f'  {k}: {v},\n' for k, v in sorted(old.items())) + '};\n'); print(len(old), 'lines', OUT.stat().st_size, 'bytes')
