"""WHAT STANDS AND FLIES IN HIS FIGHT: two giant half-melted candles, a knife, a fork, a spoon, and one of his thirty guests in two poses. Sculpted out of soft shapes, colors sit on the corners (no picture).
   python3 table.py [out.jpg]   -> assets/models/blender/bosses/captain_table.glb. Meters, y up. Needs numpy, scikit-image, fast-simplification, numba.
Corner colors: candles = wax as the game counts light (linear; alpha 1 = wick). Silver and guests = red: how deep in a fold (light), green: eyes and mouth, blue: how far down the fading tail."""
import json, struct, sys
from pathlib import Path
import numpy as np, fast_simplification
from skimage.measure import marching_cubes
V = lambda *a: np.array(a, float); rng = np.random.default_rng(30)
OUT = Path(__file__).resolve().parents[3] / 'assets/models/blender/bosses/captain_table.glb'
ln = lambda p: np.sqrt((p * p).sum(-1))
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
smax = lambda a, b, k: -smin(-a, -b, k)
def cap(p, a, b, r0, r1=None):              # a round stick from a to b, thickness r0 -> r1
    a, b = np.asarray(a, float), np.asarray(b, float); r1 = r0 if r1 is None else r1; d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return ln(p - a - t[..., None] * d) - (r0 + (r1 - r0) * t)
def path(p, pts, rs, k=.03):
    d = None
    for i in range(len(pts) - 1): q = cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = q if d is None else smin(d, q, k)
    return d
def egg(p, c, r): r = np.asarray(r, float); q = (p - np.asarray(c)) / r; l = ln(q); return (l - 1) * r.min() * (1 + 0 * l)
def carve(f, lo, hi, step, faces):          # a soft shape -> triangles with normals from the shape itself
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / step).astype(int) + 1; g = [lo[i] + np.arange(n[i]) * step for i in range(3)]; D = np.empty(n, np.float32); yz = np.stack(np.meshgrid(g[1], g[2], indexing='ij'), -1)
    for i, x in enumerate(g[0]): D[i] = f(np.concatenate([np.full(yz.shape[:2] + (1,), x), yz], -1))
    v, t, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); v = v + lo; t = t[:, ::-1]
    if len(t) > faces: v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=faces, agg=4)
    v = v.astype(float); e = step * .6; N = np.stack([f(v + e * a) - f(v - e * a) for a in np.eye(3)], 1); N /= ln(N)[:, None] + 1e-9
    w = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t[:, ::-1] if (w * N[t].mean(1)).sum() < 0 else t; return v, N, t
def hollow(f, v, N, far):                   # 0 in the open .. 1 deep in a fold
    a = 0
    for k, w in ((.25, .5), (.6, .3), (1, .2)): a = a + w * np.clip(1 - f(v + N * far * k) / (far * k), 0, 1)
    return a

# ---------------------------------------------------------------- the giant candles
def candle(seed, tall, r, low, lean):
    R = np.random.default_rng(seed); drips = []; side = R.uniform(0, 6.28); rim = lambda a: tall - low * (.5 + .5 * np.cos(a - side)) ** 1.6 - .10 * np.sin(3 * a + seed) - .05 * np.sin(7 * a + 2 * seed)          # one side has run down
    wide = lambda y: r * (1.10 - .16 * np.clip(y / tall, 0, 1)); n = 19
    for i in range(n):
        a = 6.283 * i / n + R.uniform(-.13, .13); near = np.cos(a - side); top = rim(a) - R.uniform(0, .10); long = R.uniform(.35, 1.2) + max(0, near) * 1.5; end = max(.10, top - long); fat = R.uniform(.075, .125) + .035 * max(0, near); ys = np.linspace(top, end, 6); wob = R.uniform(-.05, .05, 6)
        drips.append((np.stack([np.sin(a + wob) * (wide(ys) + .015), ys, np.cos(a + wob) * (wide(ys) + .015)], 1), np.r_[np.linspace(fat * .75, fat * .85, 5), fat * 1.35]))
    lobes = [(R.uniform(0, 6.28), R.uniform(.55, .95), R.uniform(.26, .42)) for _ in range(9)]
    def f(p):
        q = p.copy(); q[..., 0] = q[..., 0] - lean * np.clip(p[..., 1] / tall, 0, 1.2) ** 2; a = np.arctan2(q[..., 0], q[..., 2]); y = q[..., 1]; rr = np.hypot(q[..., 0], q[..., 2]); w = wide(y) + .022 * np.sin(2 * a + 1.7 * y + seed) + .016 * np.sin(y * 5.1 + 2 * np.sin(a))
        d = smax(rr - w, y - rim(a), .13); bowl = ln(np.stack([rr / 1.0, (y - (tall - low * .42 + .16)) / .62], -1)) - r * .74; d = smax(d, -bowl * .8, .10)          # hollow at the top, molten
        for pts, rs in drips: d = smin(d, path(q, pts, rs, .02), .06)
        foot = np.stack([rr, np.maximum(y - .02, 0) * 3.6 + np.minimum(y, 0)], -1); d = smin(d, ln(foot) - r * 1.30, .16)          # the puddle he stands in
        for b, o, s in lobes: c = np.stack([q[..., 0] - np.sin(b) * r * (1 + o * .42), np.maximum(y, 0) * 3.4 + np.minimum(y, 0), q[..., 2] - np.cos(b) * r * (1 + o * .42)], -1); d = smin(d, ln(c) - s, .13)
        return np.maximum(d, -y - .12)
    v, N, t = carve(f, (-2.0, -.13, -2.0), (2.0, tall + .30, 2.0), .040, 5200); h = hollow(f, v, N, .22); y = np.clip(v[:, 1] / tall, 0, 1); rr = np.hypot(v[:, 0] - lean * y * y, v[:, 2])
    wax, warm, dim = V(.93, .83, .66), V(.95, .68, .36), V(.60, .47, .58); c = wax * (1 - .10 * (1 - y)[:, None]); c = c + (dim - c) * (h * .85)[:, None]; k = np.clip((y - .66) / .34, 0, 1) ** 1.5 * .60; c = c + (warm - c) * k[:, None]; inn = np.clip((r * .72 - rr) / .2, 0, 1) * (y > .6) * .6; c = c + (V(.86, .60, .30) - c) * inn[:, None]
    c = c * (1 - .22 * np.clip(1 - v[:, 1] / .5, 0, 1))[:, None]          # darker where it meets the floor
    top = tall - low * .42 - .30; wick = [V(lean, top, 0), V(lean + .02, top + .30, .02), V(lean + .10, top + .52, .05)]; g = lambda p: path(p, wick, [.060, .052, .045], .02); vw, Nw, tw = carve(g, (lean - .2, top - .1, -.2), (lean + .3, top + .7, .25), .025, 160)
    return np.vstack([v, vw]), np.vstack([N, Nw]), np.vstack([t, tw + len(v)]), np.vstack([np.c_[np.clip(c, 0, 1) ** 2.2, np.zeros(len(c))], np.tile([.016, .010, .018, 1], (len(vw), 1))]), (wick[-1] + V(0, .02, 0)).tolist()

# ---------------------------------------------------------------- the silver, along +z (it flies that way), about 2 m long
def fork():
    T = [path_ for path_ in ([V(x * .35, .0, .30), V(x, .035, .46), V(x, .03, .74), V(x * .96, -.02, .98)] for x in (-.135, -.045, .045, .135))]
    def f(p):
        d = path(p, [V(0, 0, -1.0), V(0, .03, -.55), V(0, .05, -.1), V(0, 0, .30)], [.052, .034, .026, .050]); d = smin(d, egg(p, (0, 0, -.92), (.082, .040, .15)), .04); b = np.maximum(ln((p - V(0, .015, .37)) / V(.175, .055, .14)) - 1, -9) * .055; d = smin(d, b, .05)
        for q in T: d = smin(d, path(p, q, [.032, .030, .026, .010], .01), .012)
        return d
    return f, (-.25, -.12, -1.12), (.25, .16, 1.05)
def knife():
    def f(p):
        d = path(p, [V(0, 0, -1.0), V(0, 0, -.60), V(0, 0, -.14)], [.050, .062, .044]); d = smin(d, egg(p, (0, 0, -.96), (.066, .052, .10)), .03); z = p[..., 2]; k = np.clip((z + .12) / 1.14, 0, 1); hi = .085 + .015 * np.sin(k * 3.1); lo = -.105 * np.sqrt(np.clip(1 - k ** 3.2, 0, 1)) * (.75 + .3 * k)
        up = np.where(k > .8, hi - (k - .8) * .85, hi); q = np.maximum(np.maximum(p[..., 1] - up, lo - p[..., 1]), np.maximum(-.14 - z, z - 1.04)); th = .026 * np.clip((p[..., 1] - lo) / (up - lo + 1e-6), .10, 1) + .002; b = smax(q, np.abs(p[..., 0]) - th, .008); return smin(d, b, .02)
    return f, (-.14, -.2, -1.12), (.14, .2, 1.1)
def spoon():
    def f(p):
        d = path(p, [V(0, 0, -1.0), V(0, .03, -.5), V(0, .05, 0), V(0, 0, .42)], [.050, .034, .028, .044]); d = smin(d, egg(p, (0, 0, -.92), (.080, .040, .15)), .04); b = ln((p - V(0, 0, .72)) / V(.225, .10, .33)) - 1; i = ln((p - V(0, .055, .72)) / V(.20, .095, .30)) - 1; return smin(d, smax(b * .10, -i * .095, .012), .03)
    return f, (-.3, -.16, -1.12), (.3, .16, 1.12)

# ---------------------------------------------------------------- one of the thirty: a drowned guest with his hat on, thin air from the belt down
def guest(cheers):
    if cheers: aL = [V(.27, 1.40, .0), V(.40, 1.12, .06), V(.30, .98, .26)]; aR = [V(-.27, 1.41, .02), V(-.47, 1.56, .16), V(-.40, 1.90, .26)]
    else: aL = [V(.27, 1.40, .02), V(.40, 1.24, .30), V(.27, 1.36, .66)]; aR = [V(-.27, 1.40, .02), V(-.42, 1.30, .34), V(-.24, 1.46, .74)]
    hd = V(0, 1.70, .05 if cheers else .13)
    def hand(p, w, d_, up):
        o = None
        for x in (-.060, -.020, .022, .062): a = w + V(x, 0, 0) * 1.0; m = a + d_ * .10 + V(x * .5, .025, 0) * up; e = m + d_ * .07 + V(0, -.055, 0) * up; q = path(p, [a, m, e], [.026, .023, .013], .01); o = q if o is None else np.minimum(o, q)
        return o
    def f(p):
        a = np.arctan2(p[..., 0], p[..., 2]); y = p[..., 1]; r = np.hypot(p[..., 0] / 1.22, p[..., 2] / .92)
        t = np.clip((y - .05) / 1.0, 0, 1); body = r - (.045 + .215 * t ** .75 + .030 * np.sin(5 * a + y * 7) * (1 - t) * t * 3 - .02 * np.exp(-((y - 1.0) / .10) ** 2)); d = smax(body, y - 1.43, .16); d = smax(d, .02 - y, .05) * .82
        d = smin(d, egg(p, (0, 1.36, .0), (.30, .13, .17)), .10); d = smin(d, cap(p, V(0, 1.42, 0), hd, .075, .08), .05)
        skirt = np.abs(np.hypot(p[..., 0] / 1.22, (p[..., 2] + .02) / .95) - (.25 + .10 * np.clip((1.02 - y) / .45, 0, 1) + .018 * np.sin(7 * a))) - .018; skirt = smax(smax(skirt, y - 1.05, .03), .56 + .05 * np.sin(6 * a) - y, .03); skirt = smax(skirt, .13 - np.hypot(p[..., 0], np.minimum(p[..., 2], 0) if False else p[..., 2] - .32), .03); d = smin(d, skirt * .8, .03)          # the coat, open in front
        for s in (1, -1): d = smin(d, path(p, [V(s * .20, 1.44, .02), V(s * .16, 1.33, .17), V(s * .09, 1.14, .21)], [.030, .040, .022]), .02)          # collar
        for q in (aL, aR): d = smin(d, path(p, q, [.088, .072, .060], .03), .05); u = q[2] - q[1]; u = u / np.linalg.norm(u); d = smin(d, cap(p, q[2] - u * .11, q[2] - u * .02, .078, .098), .015)          # sleeve and cuff
        for q in (aL, aR):
            u = q[2] - q[1]; u = u / np.linalg.norm(u)
            if cheers and q is aR: d = smin(d, egg(p, q[2] + u * .07, (.062, .075, .062)), .02); continue
            d = smin(d, egg(p, q[2] + u * .05, (.075, .045, .070)), .02); d = np.minimum(d, hand(p, q[2] + u * .09, u, 1.))
        h = egg(p, hd, (.135, .170, .150)); h = smin(h, egg(p, hd + V(0, -.125, .055), (.082, .075, .085)), .05); h = smin(h, egg(p, hd + V(0, -.02, .150), (.026, .050, .040)), .03)
        for s in (1, -1): h = smax(h, -egg(p, hd + V(s * .055, .015, .135), (.036, .040, .050)), .012)
        h = smax(h, -egg(p, hd + V(0, -.125, .135), (.036, .052 if not cheers else .022, .06)), .012); d = smin(d, h, .03)
        beard = path(p, [hd + V(0, -.19, .09), hd + V(0, -.30, .10), hd + V(.01, -.40, .06)], [.066, .048, .012]); d = smin(d, beard, .03)
        # the hat: a crown, and a brim folded up on three sides
        c = hd + V(0, .125, -.01); q = p - c; ha = np.arctan2(q[..., 0], q[..., 2]); hr = np.hypot(q[..., 0], q[..., 2]); d = np.minimum(d, smax(egg(p, c, (.150, .150, .165)), -q[..., 1] - .01, .02)); fold = .5 + .5 * np.cos(3 * ha); edge = .335 - .075 * (1 - fold); lift = np.clip((hr - .14) / .2, 0, 1) ** 1.4 * (.05 + .20 * (1 - fold)); br = np.maximum(np.abs(q[..., 1] - lift) - .017, hr - edge) * .72; d = np.minimum(d, br)
        if cheers:          # his cup
            u = aR[2] + V(0, .10, .02); cup = np.abs(np.hypot(p[..., 0] - u[0], p[..., 2] - u[2]) - (.045 + .035 * np.clip((p[..., 1] - u[1]) / .18, 0, 1) ** .5)) - .012; cup = smax(cup, np.abs(p[..., 1] - u[1] - .10) - .09, .01); d = np.minimum(d, cup)
        return d
    v, N, t = carve(f, (-.72, -.02, -.50), (.72, 2.25, 1.05), .020, 2600); h = hollow(f, v, N, .10); eye = np.zeros(len(v))
    for s in (1, -1): eye = np.maximum(eye, np.clip(1.45 - ln((v - hd - V(s * .055, .015, .115)) / V(.040, .044, .055)), 0, 1))
    eye = np.maximum(eye, .55 * np.clip(1.4 - ln((v - hd - V(0, -.125, .11)) / V(.042, .056, .06)), 0, 1)); return v, N, t, np.c_[h, np.clip(eye * 1.6, 0, 1), np.clip(1 - v[:, 1] / 1.0, 0, 1), np.ones(len(v))], None

def silver(s): f, lo, hi = s(); v, N, t = carve(f, lo, hi, .0125, 900); h = hollow(f, v, N, .06); return v, N, t, np.c_[h, 0 * h, 0 * h, 0 * h + 1], None
PARTS = dict(candle_a=lambda: candle(3, 3.7, .80, .95, .10), candle_b=lambda: candle(8, 3.1, .88, .75, -.12), fork=lambda: silver(fork), knife=lambda: silver(knife), spoon=lambda: silver(spoon), guest=lambda: guest(False), guest_cheers=lambda: guest(True))
def write(M):
    data, doc = bytearray(), dict(asset=dict(version='2.0', generator='Tidefall tools/atelier/captain/table.py'), bufferViews=[], accessors=[], meshes=[], materials=[dict(name='table', pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=.8))], nodes=[], scenes=[dict(nodes=[])], scene=0, extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'])
    def acc(a, kind, dt, ct, norm=False, bounds=False):
        data.extend(bytes(-len(data) % 4)); a = np.ascontiguousarray(a.astype(dt)); doc['bufferViews'].append(dict(buffer=0, byteOffset=len(data), byteLength=a.nbytes)); data.extend(a.tobytes()); d = dict(bufferView=len(doc['bufferViews']) - 1, count=len(a), type=kind, componentType=ct)
        if norm: d['normalized'] = True
        if bounds: d.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        doc['accessors'].append(d); return len(doc['accessors']) - 1
    for n, (v, N, t, c, tip) in M.items():
        N = N / (ln(N)[:, None] + 1e-9); Q = np.c_[np.round(N * 127), np.zeros(len(N))]; doc['meshes'].append(dict(name=n, primitives=[dict(attributes=dict(POSITION=acc(v, 'VEC3', '<f4', 5126, bounds=True), NORMAL=None, COLOR_0=acc(np.round(np.clip(c, 0, 1) * 255), 'VEC4', 'u1', 5121, True)), indices=acc(t.reshape(-1, 1), 'SCALAR', '<u2', 5123), material=0)]))
        doc['bufferViews'].append(None); data.extend(bytes(-len(data) % 4)); b = Q.astype('i1').tobytes(); doc['bufferViews'][-1] = dict(buffer=0, byteOffset=len(data), byteLength=len(b), byteStride=4); data.extend(b); doc['accessors'].append(dict(bufferView=len(doc['bufferViews']) - 1, count=len(Q), type='VEC3', componentType=5120, normalized=True)); doc['meshes'][-1]['primitives'][0]['attributes']['NORMAL'] = len(doc['accessors']) - 1
        doc['nodes'].append(dict(name=n, mesh=len(doc['meshes']) - 1, **(dict(extras=dict(tip=tip)) if tip else {}))); doc['scenes'][0]['nodes'].append(len(doc['nodes']) - 1); print(n, len(t), 'triangles', len(v), 'corners', np.round(v.min(0), 2), np.round(v.max(0), 2), tip)
    data.extend(bytes(-len(data) % 4)); doc['buffers'] = [dict(byteLength=len(data))]; js = json.dumps(doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); OUT.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(data), len(js), b'JSON') + js + struct.pack('<I4s', len(data), b'BIN\0') + data); print(OUT.name, OUT.stat().st_size // 1024, 'KB')
def look(M, out):                           # one picture of everything
    import numba as nb
    @nb.njit
    def ras(P, F, C, W, H):
        z = np.full((H, W), -1e9); I = np.full((H, W, 3), .30)
        for i in range(len(F)):
            a, b, c = F[i]; x0, y0, x1, y1, x2, y2 = P[a, 0], P[a, 1], P[b, 0], P[b, 1], P[c, 0], P[c, 1]; d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
            if abs(d) < 1e-9: continue
            for y in range(max(int(min(y0, y1, y2)), 0), min(int(max(y0, y1, y2)) + 2, H)):
                for x in range(max(int(min(x0, x1, x2)), 0), min(int(max(x0, x1, x2)) + 2, W)):
                    p = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d; q = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d; r = 1 - p - q
                    if p < -1e-5 or q < -1e-5 or r < -1e-5: continue
                    w = p * P[a, 2] + q * P[b, 2] + r * P[c, 2]
                    if w > z[y, x]: z[y, x] = w; I[y, x] = p * C[a] + q * C[b] + r * C[c]
        return I
    rows = []
    for yaw in (.5, 2.2):
        r = []
        for n, (v, N, t, c, tip) in M.items():
            S, mid = (105, 1.75) if 'candle' in n else (200, 1.1) if 'guest' in n else (190, 0); yw = yaw if ('candle' in n or 'guest' in n) else yaw + .9; a, b = np.cos(yw), np.sin(yw); R = np.array([[a, 0, b], [0, 1, 0], [-b, 0, a]]); e = .25; R = np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]]) @ R; p = (v - V(0, mid, 0)) @ R.T; m = N @ R.T
            l = .45 + .6 * np.clip(m @ V(-.4, .6, .69), 0, 1); col = c[:, :3] ** .45 if 'candle' in n else (V(.35, .80, .80) * (1 - .6 * c[:, :1]) + V(.6, .5, .1) * c[:, 1:2]) if 'guest' in n else V(.75, .82, .9) * (1 - .6 * c[:, :1]); r.append(ras(np.c_[200 + p[:, 0] * S, 250 - p[:, 1] * S, p[:, 2]], t.astype(np.int64), np.clip(col * l[:, None], 0, 1), 400, 500))
        rows.append(np.hstack(r))
    from PIL import Image; Image.fromarray((np.vstack(rows) * 255).astype(np.uint8)).save(out, quality=88)
if __name__ == '__main__':
    M = {n: f() for n, f in PARTS.items()}; write(M)
    if len(sys.argv) > 1: look(M, sys.argv[1])
