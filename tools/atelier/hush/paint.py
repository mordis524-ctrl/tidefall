"""The Hush's picture for the game's toon light (it reads colors only): the facets and feathers of the original are painted into the colors, her
black ice gets a cold violet body with pale frost on every edge, and her mask is painted anew: pale and blank, with one dark crack.
Glow map: red = how near the crack in her mask is (1 on it, falling off outward in shards, so it can open), green = veins, seams, antler tips,
blue = the frost that whitens her when she dies (feet first) and the edge of the blade."""
import sys, os, numpy as np, cv2
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent)); import rig
from rig import load, read, parts, ss, V
import importlib.util
sp = importlib.util.spec_from_file_location('tollpaint', rig.ROOT / 'tools/atelier/tollkeeper/paint.py'); T = importlib.util.module_from_spec(sp); sp.loader.exec_module(T)     # raster, bleed, tangents, ao: the same helpers

mix = lambda a, b, k: a + (b - a) * k
def ramp(L, stops):
    out = np.zeros(L.shape[:2] + (3,), np.float32); xs = [p for p, _ in stops]
    for c in range(3): out[..., c] = np.interp(L[..., 0], xs, [k[c] for _, k in stops])
    return out
def cells(p, n, seed=3):
    """distance to the nearest and the second nearest of some points in space, and which one it is: shards"""
    rs = np.random.RandomState(seed); q = rs.rand(n, 3) * (p.reshape(-1, 3).max(0) - p.reshape(-1, 3).min(0)) + p.reshape(-1, 3).min(0); d1 = np.full(p.shape[:-1], 9., np.float32); d2 = d1.copy(); who = np.zeros(p.shape[:-1], int)
    for i, a in enumerate(q): d = np.linalg.norm(p - a, axis=-1); k = d < d1; d2 = np.where(k, d1, np.minimum(d2, d)); who = np.where(k, i, who); d1 = np.where(k, d, d1)
    return d1, d2, who, q

def basis(m, path, S):
    col = m['im']; col = cv2.resize(col.astype(np.float32), (S, S), interpolation=cv2.INTER_AREA) if col.shape[0] != S else col.astype(np.float32); nm = cv2.resize(T.image(m, m['j']['materials'][0]['normalTexture']['index']).astype(np.float32), (S, S)) * 2 - 1
    TT, BB = T.tangents(m); A, hit = T.raster(m['uv'], m['t'], np.hstack([m['n'], TT, BB, m['v']]), S); n = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9); N0 = n(A[..., :3]); N = n(n(A[..., 3:6]) * nm[..., :1] * 1.2 + n(A[..., 6:9]) * -nm[..., 1:2] * 1.2 + N0 * nm[..., 2:])
    return col, N0, N, A[..., 9:], hit, cv2.resize(T.ao(path), (S, S))[..., None]

def body(m, path, S=2048):
    col, N0, N, pos, hit, a = basis(m, path, S); hi, lo = col.max(-1, keepdims=True), col.min(-1, keepdims=True); r, g, b = col[..., :1], col[..., 1:2], col[..., 2:]; q = {k: w.reshape(S, S, 1) & hit[..., None] for k, w in parts(pos.reshape(-1, 3)).items()}
    x, y, z = pos[..., :1], pos[..., 1:2], pos[..., 2:]; key = np.clip(N @ V(.33, .74, .58), 0, 1)[..., None]; sky = .5 + .5 * N[..., 1:2]; cav = np.clip((N - N0) @ V(.3, .75, .5), -.6, .6)[..., None]; shade = .42 + .58 * ss(.08, .85, a)
    vein = ss(.62, .82, g) * ss(.12, .26, g - r) * ss(.80, .92, b)                                    # her light: thin bright lines
    vein = cv2.GaussianBlur(vein.astype(np.float32), (0, 0), .8)[..., None]
    fur = (ss(.50, .62, lo) * ss(.20, .13, hi - lo) * ss(.27, .31, y)) * (1 - q['head'])
    # ---- black ice: dark violet in the shade, cold blue in the light, frost where the original is pale. Frosted tips get lighter downward, so arms, feathers and shins stand out
    v0 = np.maximum(hi, .02); L = np.clip(.10 + .52 * v0 + .24 * key + .10 * sky + .75 * cav, 0, 1)
    ice = ramp(L, [(0, V(.040, .024, .115)), (.34, V(.070, .050, .215)), (.60, V(.105, .115, .390)), (.80, V(.170, .330, .740)), (.93, V(.340, .640, .940)), (1, V(.70, .90, 1.0))])   # large dark shapes first: from the game's camera every pale speck on her melts into the ice
    down = ss(.02, -.20, y) * q['feather'] + ss(-.40, -.56, y) * ss(-.70, -.62, y) * q['leg'] * .22 + q['arm'] * ss(.20, .02, y) * .12 + ss(.72, .90, y) * q['head'] * .7
    pale = ramp(np.clip(L + .16, 0, 1), [(0, V(.08, .09, .36)), (.26, V(.16, .28, .70)), (.50, V(.22, .54, .96)), (.72, V(.42, .80, 1.0)), (1, V(.80, .97, 1.0))]); out = mix(ice, pale, np.clip(down, 0, 1) * ss(.18, .62, v0 + .25 * key))
    # rim of frost on edges that look up
    out = mix(out, V(.24, .50, .90), ss(.28, .48, cav) * .42)
    # ---- the collar: white fur, blue violet in the depth
    F = np.clip(.10 + .62 * ss(.55, .98, hi) + .30 * key + .55 * cav, 0, 1); white = ramp(F, [(0, V(.22, .24, .54)), (.32, V(.46, .55, .84)), (.62, V(.78, .86, .97)), (1, V(.96, .98, 1.0))]); out = mix(out, white, fur)
    # ---- the mask: pale and blank. A long narrow shield with a hard rim, a dark crack from the brow to the chin
    mk = q['mask'].astype(np.float32); w = .056 * np.sqrt(np.clip(1 - ((y - .598) / .108) ** 2, 0, 1)) * (1 - .30 * ss(.60, .49, y)); e = w - abs(x); face = mk * ss(.0, .004, e) * ss(.060, .070, z); rim = mk * ss(-.012, -.006, e) * (1 - ss(.001, .005, e))
    porcelain = ramp(np.clip(.30 + .50 * key + .30 * sky - .9 * abs(x) * 4 + .25 * (y - .58) * 5, 0, 1), [(0, V(.34, .40, .72)), (.32, V(.58, .68, .92)), (.65, V(.84, .91, .99)), (1, V(.97, .99, 1.0))]); out = mix(out, porcelain, face); out = mix(out, V(.040, .035, .14), rim)
    # two shallow, closed eyes: only a shadow
    eye = ss(.0125, .008, np.sqrt(((abs(x) - .024) / 1.5) ** 2 + ((y - .602 - .18 * (abs(x) - .024)) / .55) ** 2)); out = mix(out, V(.20, .23, .50), eye * face * .8)
    # the crack: a crooked line with side cracks; the shards around it are cut out of cells, so it opens in pieces
    line = .0065 * np.sin(y * 95 + 1) + .0045 * np.sin(y * 210) + .004; d = abs(x - line); d1, d2, who, pts = cells(np.where(hit[..., None], pos, 0) * V(1, 1, .2), 1, 3); rs = np.random.RandomState(5); P2 = np.stack([rs.uniform(-.062, .062, 58), rs.uniform(.485, .705, 58)], 1)
    dd = np.full(hit.shape, 9., np.float32); de = dd.copy(); wi = np.zeros(hit.shape, int)
    for i, p in enumerate(P2): t_ = np.hypot(x[..., 0] - p[0], y[..., 0] - p[1]); k = t_ < dd; de = np.where(k, dd, np.minimum(de, t_)); wi = np.where(k, i, wi); dd = np.where(k, t_, dd)
    lineP = .0065 * np.sin(P2[:, 1] * 95 + 1) + .0045 * np.sin(P2[:, 1] * 210) + .004; order = np.abs(P2[:, 0] - lineP) + .010 * rs.rand(58) + .30 * np.clip(abs(P2[:, 1] - .60) - .07, 0, 1); near = np.clip(1 - order / .060, .02, .80)[wi][..., None]      # each shard has its own moment
    seam = ss(.0030, .0012, (de - dd)[..., None])                                                  # the lines between shards
    thin = ss(.0046, .0022, d) * ss(.488, .500, y) * ss(.706, .694, y); crack = np.maximum(thin, near * ss(.055, .0, d) * .0 + near); red = face * np.maximum(near * .86 * (1 - .35 * seam), thin)
    out = mix(out, V(.050, .045, .20), thin * face); out = mix(out, V(.26, .30, .56), seam * face * ss(.45, .80, near) * .55)
    lit = out * mix(shade, 1, face * .8 + fur * .55); half = V(.30, .84, .46); sp_ = np.clip(N @ half, 0, 1)[..., None] ** 30; lit += sp_ * V(.40, .55, .75) * (1 - fur) * (1 - face) * .40; lit = mix(lit, V(.16, .42, .62), vein * (1 - fur) * (1 - face) * .8)
    tips = ss(.80, .94, y) * q['head'] * .5 + ss(-.185, -.25, y) * q['feather'] * .6; green = np.clip(vein * 1.2 * (1 - face) + tips * ss(.3, .8, v0), 0, 1)
    snow = np.clip(.52 - .52 * y + .30 * (1 - a) - .12 * key, 0, 1)
    # what runs into the unused corner of the picture is the light behind the mask (rig.LENS)
    P = T.bleed(np.clip(lit, 0, .985), hit); G = T.bleed(np.concatenate([red, green, snow], -1), hit); k = S // 128; P[:k, :k] = (.95, 1, 1); G[:k, :k] = (1, 0, 0); return P, G, dict(face=face, hit=hit)

def glaive(m, path, S=1024):
    col, N0, N, pos, hit, a = basis(m, path, S); hi = col.max(-1, keepdims=True); y = pos[..., 1:2]; x = pos[..., :1]; g, r = col[..., 1:2], col[..., :1]; key = np.clip(N @ V(.33, .74, .58), 0, 1)[..., None]; cav = np.clip((N - N0) @ V(.3, .75, .5), -.6, .6)[..., None]
    bl = ss(.225, .25, y); wrap = ss(-.115, -.108, y) * ss(-.004, -.011, y); L = np.clip(.12 + .62 * hi + .18 * key + .6 * cav, 0, 1)
    shaft = ramp(L, [(0, V(.035, .022, .10)), (.35, V(.07, .055, .20)), (.6, V(.12, .15, .40)), (.85, V(.30, .48, .74)), (1, V(.62, .80, .92))]); blade = ramp(np.clip(-.10 + .98 * hi + .08 * key + .3 * cav, 0, 1), [(0, V(.06, .05, .26)), (.32, V(.11, .18, .60)), (.56, V(.22, .50, .90)), (.74, V(.62, .88, .99)), (1, V(.97, .99, 1.0))])
    silver = ramp(np.clip(.2 + .8 * hi + .2 * key + .5 * cav, 0, 1), [(0, V(.20, .22, .42)), (.5, V(.46, .53, .68)), (1, V(.78, .84, .90))]); out = mix(mix(shaft, blade, bl), silver, wrap); white = ss(.80, .93, col.min(-1, keepdims=True)) * bl
    out *= .55 + .45 * ss(.05, .8, a); return T.bleed(np.clip(out, 0, .985), hit), T.bleed(np.concatenate([white, ss(.62, .82, g) * ss(.10, .25, g - r) * (1 - bl) * (1 - wrap), ss(.72, .95, hi) * bl], -1), hit)

if __name__ == '__main__':
    raw = os.environ['BOSS_RAW']; save = lambda im, f: Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(f'{raw}/{f}')
    b, w = rig.RAW; what = sys.argv[1:] or ['body', 'glaive']
    if 'body' in what: P, G, _ = body(load(f'{raw}/{b}.glb'), f'{raw}/{b}.glb'); save(P, b + '.paint.png'); save(G, b + '.glow.png')
    if 'glaive' in what: P, G = glaive(load(f'{raw}/{w}.glb'), f'{raw}/{w}.glb'); save(P, w + '.paint.png'); save(G, w + '.glow.png')
