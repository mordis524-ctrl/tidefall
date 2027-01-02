"""The recorded voices of the days on Nolan's island, out of the branch `originals` into the game.
  python3 tools/evershore/voices.py <voices/three-days of the branch originals>        needs numpy, ffmpeg, node
Which recording belongs to which line: `v` in js/data/dayOne/story.js. Two parts of one speech become one file with .45 s between them, as the owner heard them.
Out: assets/audio/voices/homeIsland/*.mp3, lines.json (js/quests/recorded.js) and mouth.json (js/evershore/dayOne/mouth.js): 25 times a second how far the mouth is open (0 to 9, from the loudness of the recording itself,
and shut between two words) and its shape (0 round as in "oh", 5 plain, 9 wide as in "see", from the words)."""
import json, os, subprocess, sys
from pathlib import Path
import numpy as np
SRC, REPO = Path(sys.argv[1]), Path(__file__).resolve().parents[2]; OUT = REPO / 'assets/audio/voices/homeIsland'; OUT.mkdir(parents=True, exist_ok=True); SR, FPS, GAP = 44100, 25, .45
W = json.load(open(SRC / 'words.json')); SPLIT = {'s2_nolan_4a': ('s2_nolan_4', 0, 3), 's2_nolan_4b': ('s2_nolan_4', 3, None), 's3_nolan_2': ('s3_nolan_2and3', 0, 2), 's3_nolan_3': ('s3_nolan_2and3', 2, None), 's5_nolan_1': ('s5_nolan_1and2a', 0, 3), 's5_nolan_2a': ('s5_nolan_1and2a', 3, None), 's4_nolan_6': ('s4_nolan_6and7', 0, 4), 's4_nolan_7': ('s4_nolan_6and7', 4, None), 's5_nolan_3_promise': ('s5_nolan_3_promise', 8, None), 's5_nolan_3_try': ('s5_nolan_3_try', 9, None)}          # as in reel.py there
def read(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def shape(word):
    v = [c for c in word.lower() if c in 'aeiouwy']; wide = {'o': 0, 'u': 1, 'w': 0, 'a': 5, 'e': 8, 'i': 8, 'y': 8}; return [wide[c] for c in v] or [5]
def part(name):
    """the sound, and its words in seconds of this sound: the first loud moment of the file is the first word's"""
    x = read(SRC / 'game' / f'{name}.mp3'); src, a, b = SPLIT.get(name, (name, 0, None)); loud = np.flatnonzero(np.abs(x) > .012)[0] / SR
    if src not in W:          # nobody wrote down when its words come: spread by their letters over the loud stretches
        words = TEXT[name].split(); k = SR // 50; on = np.array([np.sqrt(np.mean(x[i:i + k] ** 2)) > .02 for i in range(0, len(x), k)]); at = np.cumsum(on) / on.sum(); n = np.cumsum([0] + [len(q) + 1 for q in words]) / sum(len(q) + 1 for q in words); g = [np.searchsorted(at, v) / 50 for v in n]; return x, [(q, g[i], g[i + 1] - .02) for i, q in enumerate(words)]
    w = [q for q in W[src]['words'][a:b] if not q[0].startswith('[')]; t0 = w[0][1]; return x, [(t, s - t0 + loud, e - t0 + loud) for t, s, e in w]
lines = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{SCENES}} from '{REPO}/js/data/dayOne/story.js';console.log(JSON.stringify(SCENES.map(s=>[s.id,s.lines.map(l=>[l.text,l.v])])))"], capture_output=True, text=True, check=True).stdout)
plain = lambda s: ''.join(c for c in s.lower() if c.isalnum()); table, mouth = {}, {}; TEXT = {v[0]: text for _, L in lines for text, v in L if len(v) == 1}; bad = 0
for sid, L in lines:
    for n, (text, v) in enumerate(L):
        xs, ws, t = [], [], 0
        for i, name in enumerate(v):
            x, w = part(name); ws += [(a, s + t, e + t) for a, s, e in w]; xs.append(x); t += len(x) / SR
            if i < len(v) - 1: xs.append(np.zeros(int(GAP * SR), np.float32)); t += GAP
        said = ' '.join(w[0] for w in ws)
        if plain(said) != plain(text): bad += 1; print('NOT THE SAME WORDS', sid, n, '|', text, '|', said)
        x = np.concatenate(xs); own = len(v) > 1 or not (OUT.parent / f'threeDays/{v[0]}.mp3').exists(); f = OUT / f'{v[0].rstrip("ab") if len(v) > 1 else v[0]}.mp3'
        if not own: pass          # it lies in assets/audio/voices/threeDays already
        elif len(v) == 1: f.write_bytes((SRC / 'game' / f'{v[0]}.mp3').read_bytes())
        else: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', str(f)], input=x.tobytes(), check=True)
        k = SR // FPS; r = np.array([np.sqrt(np.mean(x[i:i + k] ** 2)) for i in range(0, len(x), k)]); top = np.quantile(r[r > .01], .93); o = np.clip(r / top, 0, 1) ** .7; form = np.full(len(o), 5.)
        for i in range(len(o)):
            s = (i + .5) / FPS; w = next((w for w in ws if w[1] - .05 <= s <= w[2] + .07), None)
            if not w: o[i] *= .25; continue
            sh = shape(w[0]); form[i] = sh[min(len(sh) - 1, int(max(0, (s - w[1]) / max(.05, w[2] - w[1])) * len(sh)))]
            if w[0][0].lower() in 'mbp' and s - w[1] < .05: o[i] *= .15          # lips meet
        mouth[f'{sid}.{n}'] = [''.join(str(int(round(a * 9))) for a in o), ''.join(str(int(a)) for a in form)]; table[f'{sid}.{n}'] = [f.name if own else f'../threeDays/{f.name}', round(len(x) / SR, 2)]
json.dump(table, open(OUT / 'lines.json', 'w'), separators=(',', ':')); json.dump(mouth, open(OUT / 'mouth.json', 'w'), separators=(',', ':')); keep = {a for a, _ in table.values()}; [os.remove(p) for p in OUT.glob('*.mp3') if p.name not in keep]
print(len(table), 'lines,', round(sum(s for _, s in table.values())), 'seconds,', bad, 'with other words')
