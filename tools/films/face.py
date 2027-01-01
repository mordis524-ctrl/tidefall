"""THE FILM FACE: Nolan's eyes are painted on his skin. This takes them off it: a clean eye, the iris as a picture of its own, the line of each lid and of his mouth.
   python3 tools/films/face.py <folder of body.mjs>   ->  assets/films/nolan_face.webp + js/data/films/nolanFace.js      Read by js/films/filmFace.js"""
import json, sys, base64, io, struct, numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, label
D = Path(sys.argv[1]); REPO = Path(__file__).resolve().parents[2]; d = json.loads((D / 'body.json').read_text()); f = lambda k, n, t=np.float32: np.frombuffer(base64.b64decode(d[k]), t).reshape(-1, n)
P, U, I = f('pos', 3), f('uv', 2), f('index', 3, np.uint32)
b = (REPO / 'assets/models/hero_nolan.glb').read_bytes(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); v = j['bufferViews'][j['images'][0]['bufferView']]; o = 28 + n + v.get('byteOffset', 0)
MAP = np.asarray(Image.open(io.BytesIO(b[o:o + v['byteLength']])).convert('RGB')).astype(float); SIZE = len(MAP)
# hair is not skin: what the hair map marks, and what hangs on a hair bone
H = np.asarray(Image.open(REPO / 'assets/models/hero_nolan.hair.png').convert('RGB')).astype(int); h = len(H); mid = U[I].mean(1); at = [mid] + [U[I[:, k]] * .6 + mid * .4 for k in range(3)]
hair = np.mean([H[(p[:, 1] * h).astype(int).clip(0, h - 1), (p[:, 0] * h).astype(int).clip(0, h - 1)][:, :2].max(1) for p in at], 0) > 60
W, S = f('sw', 4), f('si', 4).astype(int); hang = (W * np.isin(S, [i for i, x in enumerate(d['names']) if x.startswith('x_hair')])).sum(1); hair |= hang[I].max(1) > .05; SKIN = I[~hair]

def front(x0, x1, y0, y1, w, hh):
    """his skin seen from straight ahead"""
    px, py = (x1 - x0) / w, (y1 - y0) / hh; C = np.zeros((hh, w, 3)); Z = np.full((hh, w), -9.); T = P[SKIN]; k = np.where((T[..., 0].max(1) > x0) & (T[..., 0].min(1) < x1) & (T[..., 1].max(1) > y0) & (T[..., 1].min(1) < y1) & (T[..., 2].mean(1) > .02))[0]
    for t in k:
        a, b, c = T[t]; uv = U[SKIN[t]]; D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if D <= 1e-12: continue
        q = T[t]; xs = slice(max(0, int((q[:, 0].min() - x0) / px) - 1), min(w, int((q[:, 0].max() - x0) / px) + 2)); ys = slice(max(0, int((y1 - q[:, 1].max()) / py) - 1), min(hh, int((y1 - q[:, 1].min()) / py) + 2)); gy, gx = np.mgrid[ys, xs]; X = x0 + (gx + .5) * px; Y = y1 - (gy + .5) * py
        v = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / D; r = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / D; u = 1 - v - r; z = u * a[2] + v * b[2] + r * c[2]; ok = (u >= -1e-4) & (v >= -1e-4) & (r >= -1e-4) & (z > Z[ys, xs])
        if not ok.any(): continue
        s = np.clip((u[..., None] * uv[0] + v[..., None] * uv[1] + r[..., None] * uv[2]) * SIZE - .5, 0, SIZE - 1.01); i = s.astype(int); e = s - i
        C[ys, xs][ok] = ((MAP[i[..., 1], i[..., 0]] * (1 - e[..., :1]) + MAP[i[..., 1], i[..., 0] + 1] * e[..., :1]) * (1 - e[..., 1:]) + (MAP[i[..., 1] + 1, i[..., 0]] * (1 - e[..., :1]) + MAP[i[..., 1] + 1, i[..., 0] + 1] * e[..., :1]) * e[..., 1:])[ok]; Z[ys, xs][ok] = z[ok]
    return C

EYES = [-.060, .060, 1.594, 1.626]; MOUTH = [-.035, .035, 1.512, 1.557]; AT = np.zeros((512, 1024, 4)); AT[..., 3] = 255
E = front(*EYES, 1024, 272); M = front(*MOUTH, 640, 240); px, py = (EYES[1] - EYES[0]) / 1024, (EYES[3] - EYES[2]) / 272
lum = E.mean(2); sat = E.max(2) - E.min(2); white = (lum > 165) & (sat < 38); X = EYES[0] + (np.arange(1024) + .5) * px; Y = EYES[3] - (np.arange(272) + .5) * py
# read off the picture by hand (was.png): the edge under the upper lid, the edge on the lower one, the iris [x, y, radius]
HAND = [([(95, 110), (130, 102), (180, 97), (240, 97), (290, 106), (330, 125), (360, 142), (375, 150)], [(95, 112), (130, 138), (165, 164), (200, 175), (240, 178), (290, 170), (330, 158), (375, 151)], (241, 111, 64.5)),
        ([(640, 150), (670, 133), (710, 106), (770, 96), (830, 96), (880, 103), (925, 113)], [(640, 152), (680, 166), (720, 174), (770, 178), (820, 176), (870, 156), (900, 135), (925, 115)], (771, 111, 64.5))]
out = []; clean = E.copy(); sprites = []
for top, bot, (ix, iy, ir) in HAND:
    top, bot = (np.array([(EYES[0] + a * px, EYES[3] - b * py) for a, b in L]) for L in (top, bot)); cx, cy, R = EYES[0] + ix * px, EYES[3] - iy * py, ir * px; lo, hi_ = top[0, 0], top[-1, 0]; mid_, half = (lo + hi_) / 2, (hi_ - lo) / 2
    pt, pb = (np.polyfit((L[:, 0] - mid_) / half, L[:, 1], 4) for L in (top, bot))
    ex = dict(mid=round(mid_, 5), half=round(half, 5), top=[round(float(t), 6) for t in pt], bot=[round(float(t), 6) for t in pb], iris=[round(cx, 5), round(cy, 5)], r=round(R, 5)); out.append(ex)
    # the clean eye: the white, without the iris
    uu = (X - ex['mid']) / ex['half']; ins = np.abs(uu) < 1.0; T_, B_ = np.polyval(pt, np.clip(uu, -1, 1)), np.polyval(pb, np.clip(uu, -1, 1)); yy = Y[:, None]; inside = (yy < T_ + .0001) & (yy > B_ - .0003) & ins; d2 = np.hypot(X[None] - cx, yy - cy)
    tone = np.median(E[white & inside & (d2 > R * 1.08)], 0) * 1.04; shade = (1 - .20 * np.clip(1 - (T_ - yy) / .0026, 0, 1)) * (1 - .16 * np.abs(np.clip(uu, -1, 1))[None] ** 3); soft = gaussian_filter(inside.astype(float), 1.2)[..., None] * gaussian_filter((inside | (yy < T_)).astype(float), .8)[..., None]
    clean = clean * (1 - soft) + tone * shade[..., None] * soft; clean = np.where(inside[..., None], tone * shade[..., None], clean)
    # the iris: its colors by how far they lie from the middle, so the part under the lid is there too
    sp = np.zeros((160, 160, 4)); gy, gx = np.mgrid[:160, :160]; rr = np.hypot(gx - 79.5, gy - 79.5) / 72; ang = np.arctan2(-(gy - 79.5), gx - 79.5); see = inside & (yy < T_ - .0007); hi = lum > 205; prof = []
    for q in np.linspace(0, 1, 41): s = see & ~hi & (np.abs(d2 / R - q) < .03) & ((yy - cy) < R * .15); prof.append(np.median(E[s], 0) if s.sum() > 3 else np.array([8, 18, 20.]))
    prof = gaussian_filter(np.array(prof), (1, 0)); sp[..., :3] = np.stack([np.interp(rr, np.linspace(0, 1, 41), prof[:, k]) for k in range(3)], 2); sp[..., :3] *= (1 + .035 * np.sin(ang * 23 + 1.3) * np.clip((rr - .42) * 6, 0, 1) * np.clip((.95 - rr) * 6, 0, 1))[..., None]; sp[..., :3] *= (1 - .30 * np.clip(-(gy - 79.5) * -1 / 72, 0, 1) * (gy < 79.5))[..., None]
    sp[..., 3] = 255 * np.clip((1.0 - rr) / .05, 0, 1); hl = see & hi & (d2 < R * .6); hx, hy = (X[None].repeat(272, 0)[hl].mean() - cx) / R, (np.repeat(yy, 1024, 1)[hl].mean() - cy) / R; hr = np.sqrt(hl.sum() * px * py / np.pi) / R; a = np.clip((hr - np.hypot((gx - 79.5) / 72 - hx, -(gy - 79.5) / 72 - hy)) / .05 + .5, 0, 1)[..., None]; sp[..., :3] = sp[..., :3] * (1 - a) + np.array([246, 250, 250]) * a; sprites.append(sp)
AT[:272, :, :3] = clean; seen = E.copy()
for ex in out:
    for k in ('top', 'bot'):
        for c in np.where(np.abs(X - ex['mid']) < ex['half'])[0]: seen[int((EYES[3] - np.polyval(ex[k], (X[c] - ex['mid']) / ex['half'])) / py), c] = [255, 0, 0]
AT[272:, :640, :3] = M; AT[272:432, 640:800] = sprites[0]; AT[272:432, 800:960] = sprites[1]
im = Image.fromarray(AT.clip(0, 255).astype('uint8'), 'RGBA'); (REPO / 'assets/films').mkdir(exist_ok=True); im.save(REPO / 'assets/films/nolan_face.webp', quality=92, exact=True); im.convert('RGB').save(D / 'atlas.png'); Image.fromarray(seen.clip(0, 255).astype('uint8')).save(D / 'was.png')
# the line between his lips: the darkest place of each column
ym = MOUTH[3] - (np.arange(240) + .5) * (MOUTH[3] - MOUTH[2]) / 240; xm = MOUTH[0] + (np.arange(640) + .5) * (MOUTH[1] - MOUTH[0]) / 640; l = gaussian_filter(M.mean(2), 1.5); r = (ym > 1.5445) & (ym < 1.5505); c = np.abs(xm) < .023; line = ym[r][np.argmin(l[r][:, c], 0)]; pm = np.polyfit(xm[c] / .024, line, 4); print('mouth', pm)
bits = np.zeros(len(P), np.uint8); bits[SKIN.ravel()] = 1; edge = np.zeros(len(P), bool); edge[I[hair].ravel()] = True; bits[edge] = 0
(REPO / 'js/data/films').mkdir(parents=True, exist_ok=True)
(REPO / 'js/data/films/nolanFace.js').write_text('// Written by tools/films/face.py, never by hand: where the lids and the line of his mouth run (meters on the body at rest, curves from the highest power down), and which corners of his model are skin.\n'
  f'export const FACE = {{ picture: "assets/films/nolan_face.webp", eyes: {EYES}, mouth: {MOUTH}, lids: {json.dumps(out)}, lips: {{ half: .024, line: {[round(float(x), 6) for x in pm]} }},\n  skin: "{base64.b64encode(np.packbits(bits)).decode()}" }};\n')
