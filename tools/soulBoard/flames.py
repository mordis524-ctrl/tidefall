# The owner's soul flames (Look A, branch originals, ui/soulflames/LookA) for the soul board: brightness and shape as one grey picture, the color comes from data.
#   python3 tools/soulBoard/flames.py <folder with the PNGs>      -> assets/ui/soulBoard/flame.webp (1024: full, full alpha / ready, ready alpha) and prints the color ramps for js/data/soulBoard.js
import sys, numpy as np
from PIL import Image
D = sys.argv[1]; O = 'assets/ui/soulBoard/'; im = lambda n: np.asarray(Image.open(f'{D}/LookA_{n}.png').convert('RGBA')).astype(float) / 255
lum = lambda p: p[..., :3] @ [.30, .52, .18]
blue = im('Big_Full_Blue'); L = lum(blue); solid = blue[..., 3] > .85
lo, hi = np.percentile(L[solid], [.5, 99.7]); val = lambda p: np.clip((lum(p) - lo) / (hi - lo), 0, 1); V = val(blue)
STOPS = [0, .12, .25, .4, .55, .7, .85, 1]
for c in ('Blue', 'Gold', 'White', 'Green', 'Violet'):
    p = im(f'Big_Full_{c}'); out = []
    for s in STOPS:
        m = solid & (abs(V - s) < .04); out.append(np.median(p[..., :3][m], axis=0) if m.any() else np.zeros(3))
    r = np.array(out); back = np.stack([np.interp(V, STOPS, r[:, k]) for k in range(3)], -1)
    print(c.lower() + ':', [('#%02x%02x%02x' % tuple(int(round(x * 255)) for x in q)) for q in out], 'off by', round(float(abs(back - p[..., :3])[solid].mean()), 3))
def grey(p): a = p[..., 3]; v = val(p); return v, a
def bleed(v, a):          # carry the brightness out past the edge, so no dark seam shows when it is filtered
    from PIL import ImageFilter
    w = v * a; W = Image.fromarray((w * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)); A = Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))
    b = np.asarray(W).astype(float) / np.maximum(np.asarray(A).astype(float), 1); return np.where(a > .05, v, np.clip(b, 0, 1))
q = []
for n in ('Big_Full_Blue', 'Big_Ready_Blue'):
    v, a = grey(im(n)); q.append(np.hstack([bleed(v, a), a]))
Image.fromarray((np.vstack(q) * 255).astype('uint8')).convert('RGB').save(O + 'flame.webp', quality=92, method=6)
