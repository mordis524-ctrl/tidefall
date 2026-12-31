"""The ability marbles of the souls: takes a picture without its glass from the marble library and puts it into glass of any soul color.
Library: branch `originals`, folder ui/marbles/ (icons/, fixed/ = Claude's better versions, they win; glass/ = the empty glass in five colors).
  git fetch --depth 1 origin originals && git worktree add ../orig FETCH_HEAD      (a big branch: use a sparse checkout of /ui/marbles/)
  python3 tools/soulBoard/marbles.py ../orig/ui/marbles                 every marble in SOULS below
  python3 tools/soulBoard/marbles.py ../orig/ui/marbles 121:green       only these, number:color
Result: assets/icons/soul/splash_blue.webp = `icon: 'soul/splash_blue'` in js/data/soulBoard.js.
Colors: blue, red, green, white, gold (the roles in FLAMES, js/data/soulBoard.js). Needs numpy, scipy, pillow. The way of mixing is ChatGPT's (studio.py, compose).
"""
import re, sys, random
from math import cos, sin, radians, hypot
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur

ROOT = Path(__file__).resolve().parents[2]
OUT, SIZE = ROOT / 'assets/icons/soul', 256
lib = Path(sys.argv[1])

# Which marble for which power: soul: (color, {power or key of the upgrade: number}). Nell's nine were made for her, the others are Claude's picks for powers that are still examples
SOULS = {
    'nell': ('blue', dict(passive=1, ability=4, ultimate=7, wide=2, heavy=3, warm=5, rough=6, wet=8, tide=9, quick=109, fall=47, calm=10, crash=145, flood=102, high=72, drag=143)),
    'tollkeeper': ('red', dict(passive=138, ability=99, ultimate=137, often=136, loud=140, three=32, slam=103, twice=109, big=43, steady=135, shatter=30, lock=120, weight=41, thrice=36, crack=106)),
    'mistralune': ('blue', dict(passive=73, ability=74, ultimate=149, day=71, full=72, back=77, fan=126, shards=78, roll=79, bright=75, veil=111, third=55, storm=24, dust=47, boulder=42, twin=82)),
    'orren': ('white', dict(passive=115, ability=102, ultimate=29, again=135, thorn=116, four=100, guard=117, long=101, safe=113, fresh=118, teeth=65, blades=108, counter=105, deep=84, dawn=121)),
}
read = lambda p: np.asarray(Image.open(p).convert('RGBA'), dtype='f')

def over(bg, fg):
    a = fg[..., 3:] / 255; b = bg[..., 3:] / 255 * (1 - a)
    return np.concatenate([(fg[..., :3] * a + bg[..., :3] * b) / np.maximum(1e-6, a + b), 255 * (a + b)], 2)

def find(n):
    for folder in ('fixed', 'icons'):
        for f in (lib / folder).glob('*_symbol.webp'):
            if re.search(r'_0?%d_' % n, f.name): return f
    raise SystemExit(f'No marble {n}')

def marble(n, color):
    f = find(n); obj = read(f); bg = read(lib / f'glass/{color}.png'); alpha = obj[..., 3]
    glow = np.maximum(0, (obj[..., :3] - 145) * alpha[..., None] / 110)
    for r, k in ((10, .37), (27, .33)): bg[..., :3] += blur(glow, (r, r, 0)) * k
    bg[..., :3] *= 1 - .56 * np.roll(blur(alpha, 6), 5, 0)[..., None] / 255
    out = over(np.clip(bg, 0, 255), obj); out[..., :3] += blur(glow, (7, 7, 0)) * .113
    rng = random.Random(n * 729); Y, X = np.mgrid[:512, :512]; used = []
    for a in rng.sample(range(360), 360):                     # two to four tiny specks near the edge, never on the picture
        x, y = 256 + 207 * cos(radians(a)), 256 + 207 * sin(radians(a))
        if x < 220 and y < 254 or alpha[int(y) - 22:int(y) + 22, int(x) - 22:int(x) + 22].max() > 0: continue
        if any(hypot(x - p, y - q) < 69 for p, q in used): continue
        used.append((x, y)); r = rng.uniform(6, 12); u, v = (X - x) / r, (Y - y) / r
        d = np.clip((1 - np.abs(.83 * u + .56 * v) * 2.8 - np.abs(.83 * v - .56 * u)) * 4, 0, 1)
        t = np.clip(.96 * d + .18 * np.exp(-(np.hypot(u, v) / 1.24) ** 2), 0, 1)[..., None]
        out[..., :3] += (np.array([255, 253, 233]) - out[..., :3]) * t
        if len(used) >= 2 + n % 3: break
    out = over(np.clip(out, 0, 255), blur(read(lib / 'glass/shine.png'), (.92, .92, 0)))
    name = re.search(r'_0?%d_(.+)_symbol' % n, f.name).group(1)
    OUT.mkdir(parents=True, exist_ok=True)
    im = Image.fromarray(np.clip(out + .5, 0, 255).astype('uint8')).resize((SIZE, SIZE), Image.LANCZOS)
    im.save(OUT / f'{name}_{color}.webp', quality=88, method=6)
    return name

if len(sys.argv) > 2: jobs = [(int(a), c) for a, c in (x.split(':') for x in sys.argv[2:])]
else: jobs = sorted({(n, c) for c, powers in SOULS.values() for n in powers.values()})
for n, c in jobs: print(n, c, marble(n, c))
