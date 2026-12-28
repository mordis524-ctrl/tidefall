# The insides of the three caves of the new Bellwake Vale, carved as one solid piece of rock: ledges, blocks, buttresses, natural pillars behind the walking width, hanging stone, cracks to the sky, niches, thick rims round the mouths.
#   node tools/atelier/newvale/caveShape.mjs /tmp/caves  &&  python3 tools/atelier/newvale/caves.py /tmp/caves  &&  node tools/atelier/newvale/cavesPack.mjs /tmp/caves        (about 2 minutes. Again after every change of TUNNELS or MOUTHS in shape.js)
# Rule: rock may only step back from the curve the camera knows (arch() in js/land/newvale/solid.js), never in. The last lines check it.
# Corners carry: red = open space around (soft shade), green = moss, blue = daylight from the mouths (1 = outside in the sun), alpha = light that falls through the crack in the roof. No colors in here: CAVEROCK and CAVE in js/data/land/newvale/colors.js.
import numpy as np, json, sys, math
from numba import njit, prange
from skimage.measure import marching_cubes
D = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None; h = .28
INFO = json.load(open(D + '/caves.json'))
# what each cave has besides its line. crack = [x, z, long, wide, turn, foot above floor, head above floor, lean x, lean z]; niche = [x, z, y0, rx, ry, rz, deep below the floor]; slab = [x, z, y, half long, half deep, high, turn]; the first niche is the pool or the big one, a niche with deep below 0 is a hole that is closed at the bottom too; hang = how much hanging stone; back = how far walls step back in the wide parts
OWN = {
  'cave':   dict(crack=(-134.5, -30, 4.2, 2.0, .9, 13, 23, .10, .16), niche=[(-146.4, -34.2, 16, 5.2, 5.6, 4.4, 1.1), (-127.2, -17.2, 16.6, 2.9, 3.4, 2.5, 0)], hang=.62, back=3.2, frames=[(-186.8, 19.6), (-172.6, 6.4), (-125.0, -73.9), (-141.0, -78.3)]),
  'grotto': dict(crack=(85.5, -149.5, 3.4, 2.6, .4, 13, 25, .16, .10), niche=[(72.4, -163.2, 36, 8.6, 9.2, 7.6, 1.3), (68.9, -166.5, 36, 8.4, 18.0, 7.2, 0), (65.4, -171.6, 51.2, 2.3, 1.8, 3.4, -1)], hang=.52, back=2.6, frames=[]),          # the pool; the tall bay behind it where the water comes down over the giant caps (Dec 27); the hole it comes out of
  'hollow': dict(crack=None, slab=(-98.35, -125.7, 45.6, 1.35, .95, .50, .46), niche=[(-98.6, -125.6, 45.6, 3.4, 4.4, 2.9, 0)], hang=.5, back=1.5, frames=[]),
}
@njit(cache=True)
def hsh(i, j, k, s):
    n = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffffff) / 16777216.
@njit(cache=True)
def noi(x, y, z, s=0):
    i, j, k = math.floor(x), math.floor(y), math.floor(z); f, g, w = x - i, y - j, z - k; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); w = w * w * (3 - 2 * w); r = 0.
    for a in range(2):
        for b in range(2):
            for c in range(2): r += hsh(i + a, j + b, k + c, s) * (f if a else 1 - f) * (g if b else 1 - g) * (w if c else 1 - w)
    return r
@njit(cache=True)
def ss(a, b, v):
    t = (v - a) / (b - a); t = 0. if t < 0 else 1. if t > 1 else t; return t * t * (3 - 2 * t)
@njit(cache=True)
def hewn(x, y, z, s):          # blocks: every cell of the stone is one flat face with its own depth and tilt. 0 to 1
    i, j, k = math.floor(x), math.floor(y), math.floor(z); m = 9.; m2 = 9.; v = 0.
    for a in range(-1, 2):
        for b in range(-1, 2):
            for c in range(-1, 2):
                p, q, r = i + a, j + b, k + c; dx = x - p - .1 - .8 * hsh(p, q, r, s + 1); dy = y - q - .1 - .8 * hsh(p, q, r, s + 2); dz = z - r - .1 - .8 * hsh(p, q, r, s + 3); d = dx * dx + dy * dy + dz * dz
                if d < m: m2 = m; m = d; v = .5 + .55 * (hsh(p, q, r, s + 4) - .5) + .75 * (dx * (hsh(p, q, r, s + 5) - .5) + dy * (hsh(p, q, r, s + 6) - .75) + dz * (hsh(p, q, r, s + 7) - .5))
                elif d < m2: m2 = d
    e = math.sqrt(m2) - math.sqrt(m); return v + .16 * (1 - ss(0., .16, e))          # a joint between two blocks
@njit(cache=True)
def grid(A, u, v, ni, nj, out):
    if u < 0 or v < 0 or u >= ni - 1 or v >= nj - 1: return False
    i, j = int(u), int(v); f, g = u - i, v - j
    if min(A[0, j, i], A[0, j, i + 1], A[0, j + 1, i], A[0, j + 1, i + 1]) < -90: return False
    for q in range(5): out[q] = (A[q, j, i] * (1 - f) + A[q, j, i + 1] * f) * (1 - g) + (A[q, j + 1, i] * (1 - f) + A[q, j + 1, i + 1] * f) * g
    return True
@njit(cache=True)
def tunnel(room, y, fl, ro, ha):          # meters inside the curve the camera knows (below 0 = in the rock)
    H = ro - fl; o = max(0., 1 - room / ha); v = max(0., y - fl) / H; g = math.sqrt((v / 1.08) ** 2 + o ** 2.7778)
    if g < .25: return 3.
    a = v / 1.1664 / g / H; b = 1.3889 * o ** 1.7778 / g / ha; l = math.sqrt(a * a + b * b); return min(4., (1 - g) / max(l, .06))
@njit(cache=True, parallel=True)
def carve(vol, kind, A, x0, z0, st, ni, nj, ox, oy, oz, h, M, crack, niche, pil, sta, bou, slab, fr, hang, back, seed):
    nx, ny, nz = vol.shape
    for i in prange(nx):
        q = np.zeros(5)
        for k in range(nz):
            x, z = ox + i * h, oz + k * h; ok = grid(A, (x - x0) / st, (z - z0) / st, ni, nj, q); room, fl, ro, ha, hill = q[0], q[1], q[2], q[3], q[4]
            # which mouth is near, and how far in from it
            s, lat, mf = 99., 99., 0.
            for m in range(M.shape[0]):
                dx, dz = x - M[m, 0], z - M[m, 1]; a = dx * M[m, 2] + dz * M[m, 3]; b = abs(-dx * M[m, 3] + dz * M[m, 2])
                if abs(a) < 12 and b < M[m, 4] + 7: s, lat, mf = a, b, M[m, 5]
            wide = ss(5., 10., ha); near = ss(2.2, 6.5, s); n1 = noi(x / 5.2, 0., z / 5.2, seed) if ok else 0.; n2 = noi(x / 2.3 + 9, 0., z / 2.3, seed) if ok else 0.
            for j in range(ny):
                y = oy + j * h; air = -3.
                if ok:
                    d = tunnel(room, y, fl, ro, ha); up = max(0., y - fl); H = ro - fl
                    if d > 3.4: air = 3.4
                    elif d > -5.5:
                        # ledges by true height, a little wavy
                        T = 2.0 + 1.0 * wide; L = (y + 1.5 * noi(x / 9, y / 14, z / 9, seed + 3) + .5 * noi(x / 2.6, y / 5, z / 2.6, seed + 4)) / T; id = math.floor(L); f = L - id; led = (.35 + .65 * hsh(id, 3, 1, seed)) * (f ** 1.6) * (1 - ss(.90, 1., f))
                        blk = hewn(x / 2.5, y / 1.9 + .3 * n2, z / 2.5, seed); sml = hewn(x / 1.05 + 5, y / .8, z / 1.05, seed + 20)
                        ribs = ss(.30, .72, .7 * n1 + .3 * n2 + .12 * (noi(x / 3, y / 6, z / 3, seed + 6) - .5)); high = ss(.45, .95, up / H); low = 1 - ss(.0, .16, up / H)
                        disp = .16 + (.62 + .3 * wide) * led + (.55 + .45 * wide) * blk + .22 * sml + ribs * ((.95 + (back - .95) * wide) * (1 - .35 * high) + .5 * high) + .10 * noi(x * 1.9, y * 1.9, z * 1.9, seed + 8)
                        disp += .35 * low * (1 - wide)
                        disp = .16 + (disp - .16) * near + (1 - near) * .22 * blk; disp *= .12 / .16 * .25 + .8125 * ss(.6, 3., hill - y) if s > 90 else 1.
                        air = d + min(disp, 3.9)
                # a niche in the wall
                for m in range(niche.shape[0]):
                    a, b, y0, rx, ry, rz, deep = niche[m]; e = math.sqrt(((x - a) / rx) ** 2 + ((z - b) / rz) ** 2 + ((y - y0 if deep < 0 else max(0., y - y0)) / ry) ** 2); v = (1 - e) * min(rx, rz) * .8 + .55 * hewn(x / 2.1, y / 1.5, z / 2.1, seed + 40) + .5 * noi(x / 2.4, y / 2.4, z / 2.4, seed + 41)
                    if v > air: air = v
                # the crack in the roof
                if crack[2] > 0:
                    fy = crack[9]; t = y - fy; cx, cz = crack[0] + crack[7] * (t - crack[5]), crack[1] + crack[8] * (t - crack[5]); c, w = math.cos(crack[4]), math.sin(crack[4]); u, v = (x - cx) * c + (z - cz) * w, -(x - cx) * w + (z - cz) * c; e = math.sqrt((u / crack[2]) ** 2 + (v / crack[3]) ** 2); flare = 1 + .9 * ss(crack[5] + 4, crack[5] - 1, t)
                    if t > crack[5] - 4 and t < crack[6] + 1: 
                        v = (flare - e) * crack[3] * .9 + .7 * hewn(x / 1.9, y / 1.6, z / 1.9, seed + 50) - .35
                        if v > air: air = v
                # frames of old beams stand in a square cut
                for m in range(fr.shape[0]):
                    dx, dz = x - fr[m, 0], z - fr[m, 1]; a = abs(dx * fr[m, 2] + dz * fr[m, 3]); b = abs(-dx * fr[m, 3] + dz * fr[m, 2]); t = y - fr[m, 4]
                    if a < 2 and b < 7 and t > -2: 
                        v = min(min(.75 - a, fr[m, 5] + .52 - b), fr[m, 6] + .62 - t)
                        if v > air: air = v
                if air > -1.2 and ok:
                    for m in range(pil.shape[0]):          # natural pillars, wider at foot and head
                        dx, dz = x - pil[m, 0], z - pil[m, 1]; e = dx * dx + dz * dz
                        if e < 9:
                            t = (y - pil[m, 2]) / pil[m, 3]; R = pil[m, 4] * (.60 + 1.1 * (t - .45) ** 2 + .62 * ss(.32, -.02, t) + 1.0 * ss(.55, 1., t)) + .22 * (hewn(x / 1.3, y / 1.0, z / 1.3, seed + 60) - .5) + .16 * noi(x, y * .6, z, seed + 61); v = math.sqrt(e) - R
                            if v < air: air = v
                    for m in range(sta.shape[0]):          # hanging stone
                        dx, dz = x - sta[m, 0], z - sta[m, 1]; e = dx * dx + dz * dz
                        if e < 12 and y > sta[m, 2] - 1: 
                            t = y - sta[m, 2]; R = (sta[m, 3] * max(0., t) ** .8 + .10 * noi(x * 1.6, y * 1.2, z * 1.6, seed + 70) + .12 * math.sin(y * 3.1 + m) * min(1., max(0., t))); v = (math.sqrt(e) - R) * .92 if t > 0 else math.sqrt(e + t * t)
                            if v < air: air = v
                    for m in range(bou.shape[0]):          # boulders at the foot of the walls
                        dx, dz = x - bou[m, 0], z - bou[m, 1]; dy = (y - bou[m, 2]) / bou[m, 4]; e = dx * dx + dz * dz
                        if e < 9 and abs(dy) < 3:
                            v = math.sqrt(e + dy * dy) - bou[m, 3] * (.80 + .42 * hewn(x / 1.15 + m, y / .9, z / 1.15, seed + 90))
                            if v < air: air = v
                    if slab[3] > 0:          # one broad flat stone, for later
                        c, w = math.cos(slab[6]), math.sin(slab[6]); dx, dz = x - slab[0], z - slab[1]; u, v = dx * c - dz * w, dx * w + dz * c; b = .16 * (noi(x * 1.3, 0., z * 1.3, seed + 95) - .5)
                        v = max(max(abs(u) - slab[3] - b, abs(v) - slab[4] - b), y - slab[2] - slab[5]); 
                        if v < air: air = v
                if ok and s > 0 and room > .36 and y < fl + 8.3 and d > 0: air = max(air, min(room - .36, d))          # nothing reaches into the way
                # outside: a thick rim round the mouth, open air before it, and no surface where the hill covers it
                kd = 1 if air > 0 else 0
                if s < 12:
                    if ok or lat < 12:
                        w = -tunnel(M[0, 4] - lat if False else (room if ok else -6.), y, fl, ro, ha) if ok else 6.; bl = hewn(x / 1.8, y / 1.5, z / 1.8, seed + 80); t = w / 2.7; front = -1.25 + 1.9 * t * t - 1.1 * (bl - .5) - .5 * noi(x / 1.7, y / 1.7, z / 1.7, seed + 81); front = max(front, -.25 - 1.65 * min(1., max(0., y - mf - .3) / 2.2))
                        shell = min(2.75 + .9 * (n2 - .5) - w, s - front) if s < 2.6 else 9.
                        if -shell > air: air = -shell
                        if air > 0 and s < 0: kd = 2
                if ok and y < fl and s > -1 and air > 0: kd = 0
                if crack[2] > 0 and air > 0 and y > crack[9] + crack[6] and abs(x - crack[0]) < 14 and abs(z - crack[1]) < 14: kd = 3
                vol[i, j, k] = air; kind[i, j, k] = kd
@njit(cache=True)
def march(kind, p, d, ox, oy, oz, h, reach, own):          # 0 = hits rock, else what it sees first: 2 the open, 3 the light over the crack, 1 = nothing in reach
    nx, ny, nz = kind.shape; t = .45
    while t < reach:
        i, j, k = int((p[0] + d[0] * t - ox) / h + .5), int((p[1] + d[1] * t - oy) / h + .5), int((p[2] + d[2] * t - oz) / h + .5)
        if i < 0 or j < 0 or k < 0 or i >= nx or j >= ny or k >= nz: return 2, t
        v = kind[i, j, k]
        if v != 1: return v, t
        t += h * .9 if t < 6 else .5
    return 1, t
@njit(cache=True, parallel=True)
def light(P, N, kind, ox, oy, oz, h, beam, spots, spotN):
    n = len(P); O = np.zeros((n, 3), np.float32); R = 260
    for a in prange(n):
        p = P[a] + N[a] * .22; ao = tot = day = 0.; d = np.zeros(3)
        for r in range(R):
            y = 1 - (r + .5) / R * 2; u = math.sqrt(1 - y * y); g = r * 2.399963 + a % 7; d[0], d[1], d[2] = math.cos(g) * u, y, math.sin(g) * u; w = d[0] * N[a, 0] + d[1] * N[a, 1] + d[2] * N[a, 2]
            if w < .05: continue
            tot += w; hit, t = march(kind, p, d, ox, oy, oz, h, 48., 0)
            if hit == 2: day += w; ao += w
            elif hit: ao += w
            else: ao += w * min(1., t / 4.2) ** 1.2 * .92
        O[a, 0] = ao / max(tot, 1e-6); O[a, 1] = day / max(tot, 1e-6)
        if beam[1] != 0:
            b = 0.
            for r in range(24):          # straight down the beam
                q = r / 24; g = r * 2.399963; e = math.sqrt(q) * .055; d[0], d[1], d[2] = beam[0] + math.cos(g) * e, beam[1], beam[2] + math.sin(g) * e; w = d[0] * N[a, 0] + d[1] * N[a, 1] + d[2] * N[a, 2]
                if w > 0 and march(kind, p, d, ox, oy, oz, h, 60., 0)[0] == 3: b += min(1., w * 1.15) / 24
            c = 0.
            for r in range(len(spots)):          # and what the lit place throws back
                for q in range(3): d[q] = spots[r, q] - p[q]
                l = math.sqrt((d * d).sum()); d /= l; w = max(0., .25 + .75 * (d * N[a]).sum()) * max(.1, -(d * spotN[r]).sum())
                hit, t = march(kind, p, d, ox, oy, oz, h, max(.5, l - .8), 0)
                if hit != 0: c += w * 60 / (30 + l * l) / len(spots)
            O[a, 2] = min(1., .85 * b + .62 * min(1., c))
    return O
def dress(c, A, rng):          # where pillars, hanging stone and frames stand
    own, L = OWN[c['id']], np.array(c['line']); q = np.zeros(5); at = lambda x, z: q.copy() if grid(A, (x - c['x0']) / c['step'], (z - c['z0']) / c['step'], c['ni'], c['nj'], q) else None; M = c['mouths']
    far = lambda x, z: min(abs((x - m['at'][0]) * m['way'][0] + (z - m['at'][1]) * m['way'][1]) + abs(math.hypot(x - m['at'][0], z - m['at'][1]) - abs((x - m['at'][0]) * m['way'][0] + (z - m['at'][1]) * m['way'][1])) * 9 for m in M)
    free = lambda x, z, r: all(math.hypot((x - n[0]) / (n[3] + r), (z - n[1]) / (n[5] + r)) > 1 for n in own['niche'][:1]) and all(math.hypot(x - f[0], z - f[1]) > 5.6 for f in own['frames'])
    pil, sta = [], []
    x1, z1 = c['x0'] + c['ni'] * c['step'], c['z0'] + c['nj'] * c['step']
    for _ in range(60000):
        x, z = rng.uniform(c['x0'], x1), rng.uniform(c['z0'], z1); a = at(x, z)
        if a is None or far(x, z) < 7: continue
        wide = a[3] > 6.2
        if -2.1 < a[0] < -.45 and free(x, z, .8):
            R = rng.uniform(.75, 1.35) if wide else rng.uniform(.4, .62)
            if a[0] + R * 1.12 < .30 and all(math.hypot(x - p[0], z - p[1]) > (5.6 if wide else 7.5) * rng.uniform(.8, 1.5) for p in pil) and (wide or rng.random() < .3): pil.append((x, z, a[1] - .3, (a[2] - a[1]) * (.80 if wide else .74), R))
        elif a[0] > .3 and wide:
            o = max(0, 1 - a[0] / a[3]); top = a[1] + (a[2] - a[1]) * min(1, 1.08 * math.sqrt(1 - o ** 2.7778)); tip = max(a[1] + 8.6, top - rng.uniform(.4, 4.2) * own['hang'] * 1.4)
            if c['id'] == 'hollow': tip = top - .05
            ck = own['crack']; clear = ck is None or math.hypot(x - ck[0], z - ck[1]) > 5.4
            if tip < top + .8 and clear and noi(x / 4.5, 0, z / 4.5, 77) > .53 and all(math.hypot(x - p[0], z - p[1]) > .95 + .5 * abs(p[2] - tip) for p in sta): sta.append((x, z, tip, rng.uniform(.20, .46)))
    bou = []
    for _ in range(9000):
        x, z = rng.uniform(c['x0'], x1), rng.uniform(c['z0'], z1); a = at(x, z)
        if a is None or far(x, z) < 6 or not free(x, z, .4): continue
        R = rng.uniform(.3, .75) if rng.random() < .7 else rng.uniform(.8, 1.35)
        if a[0] + R * 1.02 < .36 and a[0] > -2.2 and noi(x / 6, 0, z / 6, 55) > .42 and all(math.hypot(x - p[0], z - p[1]) > (p[3] + R) * .85 for p in bou): bou.append((x, z, a[1] + R * .1, R, rng.uniform(.7, 1.05)))
    fr = []
    for x, z in own['frames']:
        i = int(np.argmin(np.hypot(L[:, 0] - x, L[:, 1] - z))); d = L[min(i + 1, len(L) - 1), :2] - L[i - 1, :2]; d /= np.linalg.norm(d); fr.append((L[i, 0], L[i, 1], d[0], d[1], L[i, 2], L[i, 3], L[i, 4]))
    for n in own['niche'][1:]: pil, sta, bou = [[p for p in L_ if math.hypot((p[0] - n[0]) / (n[3] + .9), (p[1] - n[1]) / (n[5] + .9)) > 1] for L_ in (pil, sta, bou)]          # nothing stands in the later ones, and the dice for everything else fall as before
    print(len(bou), 'boulders'); return np.array(bou or [(1e6, 1e6, 0, 1, 1)], 'f8'), np.array(pil or [(1e6, 1e6, 0, 1, 1)], 'f8'), np.array(sta or [(1e6, 1e6, 0, 1)], 'f8'), np.array(fr or [(1e6, 1e6, 1, 0, 0, 1, 1)], 'f8')
def normals(vol, P, o, h):
    from scipy.ndimage import map_coordinates
    u = ((P - o) / h).T; e = .8; G = np.stack([map_coordinates(vol, u + np.eye(3)[a][:, None] * e, order=1, mode='nearest') - map_coordinates(vol, u - np.eye(3)[a][:, None] * e, order=1, mode='nearest') for a in range(3)], 1); return G / np.maximum(np.linalg.norm(G, axis=1, keepdims=True), 1e-9)          # toward the air
for c in INFO:
    if ONLY and c['id'] not in ONLY: continue
    rng = np.random.default_rng(5); own = OWN[c['id']]; A = np.fromfile(f"{D}/{c['id']}.f32", 'f4').reshape(5, c['nj'], c['ni']).astype('f4'); L = np.array(c['line']); bou, pil, sta, fr = dress(c, A, rng); seed = {'cave': 1, 'grotto': 2, 'hollow': 3}[c['id']]
    ck = list(own['crack']) + [0.] if own['crack'] else [0.] * 10
    if own['crack']: q = np.zeros(5); grid(A, (ck[0] - c['x0']) / c['step'], (ck[1] - c['z0']) / c['step'], c['ni'], c['nj'], q); ck[9] = q[1]
    M = np.array([(*m['at'], *m['way'], m['half'], m['floor']) for m in c['mouths']], 'f8'); ox, oz = c['x0'] - 7, c['z0'] - 7; oy = L[:, 2].min() - 2.2; top = max((L[:, 2] + L[:, 4]).max() + 5, ck[9] + ck[6] + 1.5 if own['crack'] else 0); n = [int((c['ni'] * c['step'] + 14) / h), int((top - oy) / h), int((c['nj'] * c['step'] + 14) / h)]; o = np.array([ox, oy, oz])
    if c['id'] == 'grotto': pass
    vol, kind = np.zeros(n, 'f4'), np.zeros(n, 'u1'); carve(vol, kind, A, c['x0'], c['z0'], c['step'], c['ni'], c['nj'], ox, oy, oz, h, M, np.array(ck, 'f8'), np.array(own['niche'], 'f8'), pil, sta, bou, np.array(own.get('slab') or [0.] * 7, 'f8'), fr, own['hang'], own['back'], seed)
    P, F, _, _ = marching_cubes(vol, 0, spacing=(h, h, h)); P = P + o; N = normals(vol, P, o, h); print(c['id'], n, len(F), 'raw triangles', len(pil), 'pillars', len(sta), 'hanging', flush=True)
    G = np.zeros((len(P), 5)); inside = np.zeros(len(P), bool); q = np.zeros(5)
    for i, p in enumerate(P):
        if grid(A, (p[0] - c['x0']) / c['step'], (p[2] - c['z0']) / c['step'], c['ni'], c['nj'], q): G[i] = q; inside[i] = True
    S = np.full(len(P), 99.)
    for m in c['mouths']: d = (P[:, 0] - m['at'][0]) * m['way'][0] + (P[:, 2] - m['at'][1]) * m['way'][1]; b = np.abs(-(P[:, 0] - m['at'][0]) * m['way'][1] + (P[:, 2] - m['at'][1]) * m['way'][0]); k = (d > -30) & (d < 12.5) & (b < m['half'] + 7.6); S[k] = d[k]
    deep = {False: .55, True: 1.6}; nz = own['niche'][0]; pool = nz[6] > 0; floor = np.where(inside, G[:, 1], nz[2])
    inn = np.hypot((P[:, 0] - nz[0]) / nz[3], (P[:, 2] - nz[1]) / nz[5]) < 1.35
    drop = P[:, 1] < floor - np.where(inn & pool, nz[6] + .5, .5); drop[S < 1] = P[S < 1, 1] < np.where(S[S < 1] < 1, floor[S < 1], 0) - 1.6          # under the floor
    near_ = np.where((S < 3) & inside)[0]; far_ = np.array([-tunnel(G[i, 0], P[i, 1], G[i, 1], G[i, 2], max(G[i, 3], .1)) for i in near_]); hid = (S < 12.6) & ~inside; hid[near_] = (far_ > 2.5) | (far_ > .9) & (G[near_, 4] - P[near_, 1] > 1.2) & (S[near_] > .9); drop |= hid | (S < -3.6)
    ckd = own['crack'] is not None; 
    if ckd: drop |= (P[:, 1] > ck[9] + ck[6] + .3) & (np.hypot(P[:, 0] - ck[0], P[:, 2] - ck[1]) < 14)
    F = F[~drop[F].any(1)]
    # rock faces the air
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); 
    if ((fn * N[F].mean(1)).sum(1) < 0).mean() > .5: F = F[:, ::-1]
    # loose crumbs go
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P), len(P)))); cnt = np.bincount(lab[F[:, 0]], minlength=lab.max() + 1); low = np.full(lab.max() + 1, 99.); np.minimum.at(low, lab[F[:, 0]], P[F[:, 0], 1] - floor[F[:, 0]]); F = F[(cnt[lab[F[:, 0]]] > 900) | (low[lab[F[:, 0]]] < .05) & (cnt[lab[F[:, 0]]] > 40)]          # but what stands on the floor stays
    # ---- the floor: exactly the height one walks on; behind the walking width it rises to the rock in soft heaps, and sinks where the pool lies
    g = .8; X, Z = np.arange(ox, ox + n[0] * h, g), np.arange(oz, oz + n[2] * h, g); FP = np.zeros((len(X), len(Z), 3)); keep = np.zeros((len(X), len(Z)), bool); FR = np.full((len(X), len(Z)), -9.)
    for i, x in enumerate(X):
        for j, z in enumerate(Z):
            ok = grid(A, (x - c['x0']) / c['step'], (z - c['z0']) / c['step'], c['ni'], c['nj'], q); room = q[0] if ok else -9; y = q[1] if ok else nz[2]; e = math.hypot((x - nz[0]) / nz[3], (z - nz[1]) / nz[5]); s = min([(x - m['at'][0]) * m['way'][0] + (z - m['at'][1]) * m['way'][1] for m in c['mouths'] if math.hypot(x - m['at'][0], z - m['at'][1]) < (12 if (x - m['at'][0]) * m['way'][0] + (z - m['at'][1]) * m['way'][1] > 0 else 26)] or [99])
            a = 0 if s > 3.5 or s < -3.5 else 1; dip = ss(1.12, .55, e) * nz[6] * ss(.40, -.35, room) if pool else 0; rise = ss(.45, -1.6, room) * (.10 + .55 * noi(x / 1.7, 0, z / 1.7, 31)) * (1 - ss(0, .3, dip)) * (1 - a); y2 = y + rise - dip - (.06 if s < .3 else 0)
            FP[i, j] = x, y2, z; FR[i, j] = room; ii, jj, kk = [int(round(v)) for v in ((x - ox) / h, (y + .3 - oy) / h, (z - oz) / h)]; lo = [max(0, v - 4) for v in (ii, kk)]
            keep[i, j] = s > -1.4 and (room > -1.0 or e < 1.2 or vol[lo[0]:ii + 5, min(jj, n[1] - 1), lo[1]:kk + 5].max() > 0) and (ok or e < 1.35) and not (s < 1.5 and room < -1.2)
    idx = -np.ones(keep.shape, int); idx[keep] = np.arange(keep.sum()); P2 = FP[keep]; Q = [];
    for i in range(len(X) - 1):
        for j in range(len(Z) - 1):
            a, b, d, e = idx[i, j], idx[i + 1, j], idx[i, j + 1], idx[i + 1, j + 1]
            if min(a, b, d, e) >= 0: Q += [(a, d, b), (b, d, e)]
    F2 = np.array(Q); N2 = np.zeros_like(P2); fn = np.cross(P2[F2[:, 1]] - P2[F2[:, 0]], P2[F2[:, 2]] - P2[F2[:, 0]])
    for k in range(3): np.add.at(N2, F2[:, k], fn)
    N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-9); print('floor up', N2[:, 1].min(), len(F2))
    # ---- light: soft shade, day from the mouths, the beam through the crack
    beam = np.zeros(3); spots = np.zeros((1, 3)); sn = np.array([[0., 1, 0]])
    if ckd: b = np.array([ck[7], 1., ck[8]]); beam = b / np.linalg.norm(b); k = ck[5]; foot = np.array([ck[0] - ck[7] * k, ck[9] + .3, ck[1] - ck[8] * k]); r = rng.uniform(-1, 1, (14, 2)) * 2.2; spots = np.array([foot + [a, 0, b] for a, b in r]); sn = np.tile([[0., 1, 0]], (14, 1)); print('beam lands at', foot.round(1))
    used = np.unique(F); La = np.zeros((len(P), 3), 'f4'); La[used] = light(P[used].astype('f8'), N[used], kind, ox, oy, oz, h, beam, spots, sn); Lb = light(P2 + [0, .12, 0], N2, kind, ox, oy, oz, h, beam, spots, sn)
    def tone(P, N, La, S):
        out = S < -.2; dist = np.full(len(P), 99.); 
        for m in c['mouths']: dist = np.minimum(dist, np.hypot(P[:, 0] - m['at'][0], P[:, 2] - m['at'][1]))
        day = np.clip(La[:, 1] * 1.7, 0, 1) ** .6 * .86 + .16 * np.exp(-dist / 9); day = np.clip(day, 0, .90); w = np.clip((.6 - S) / 1.6, 0, 1); near = S < 12; day = np.where(near, day * (1 - w) + w, day)
        nn = np.array([noi(p[0] / 2.6, p[1] / 2.6, p[2] / 2.6, 90) * .6 + noi(p[0] / .9, p[1] / .9, p[2] / .9, 91) * .4 for p in P]); green = {'cave': 0., 'grotto': .55, 'hollow': .42}[c['id']]; lit = np.clip(day * 1.5 + La[:, 2] * 1.6, 0, 1)
        moss = np.clip((np.clip((N[:, 1] - .15) / .6, 0, 1) * (green + lit * (.72 if c['id'] == 'cave' else .5)) * 1.1 + green * .25 - (1 - nn) * .75) * 2.2, 0, 1); return np.clip(np.stack([np.clip(La[:, 0], .04, 1), moss, day, La[:, 2]], 1), 0, 1)
    S2 = np.full(len(P2), 99.)
    for m in c['mouths']: d = (P2[:, 0] - m['at'][0]) * m['way'][0] + (P2[:, 2] - m['at'][1]) * m['way'][1]; k = np.hypot(P2[:, 0] - m['at'][0], P2[:, 2] - m['at'][1]) < 12; S2[k] = d[k]
    K, K2 = tone(P, N, La, S), tone(P2, N2, Lb, S2)
    if own.get('slab'): k = np.hypot(P[:, 0] - own['slab'][0], P[:, 2] - own['slab'][1]) < 1.75; K[k, 1] *= .12; K[k, 0] = np.clip(K[k, 0] * 1.35, 0, 1); K[k, 2] = np.clip(K[k, 2] + .16, 0, .85)          # the flat stone stays bare
    # ---- the rule of the camera: does rock stand where it may be?
    bad = 0; worst = 0
    for i in used[::3]:
        r, fl, ro, ha, _ = G[i]
        if inside[i] and r > .45 and S[i] > -1:
            y = P[i, 1]; oo = max(0, 1 - (r - .25) / ha); lim = fl + (ro - fl) * min(1, 1.08 * math.sqrt(max(0, 1 - min(1, oo) ** 2.7778))) - .3
            if y < lim and y > fl + .1 and y < fl + 8.3: bad += 1; worst = max(worst, lim - y)
    print(c['id'], 'corners inside the room of the camera:', bad, 'worst', round(worst, 2), 'm', flush=True)
    run = np.array(L)[:, [0, 2, 1]]; from scipy.spatial import cKDTree; tr = cKDTree(np.array(L)[:, :2]); al, al2 = tr.query(P[:, [0, 2]])[1], tr.query(P2[:, [0, 2]])[1]
    np.savez(f"{D}/{c['id']}.npz", P=P, N=N, K=K, F=F, al=al, P2=P2, N2=N2, K2=K2, F2=F2, al2=al2, G=G, inside=inside, S=S, R2=FR[keep], S2=S2, used=used, pil=pil, fr=fr, crack=np.array(ck), kind=kind, o=o, h=h)
    for nme, a in [('P', P.astype('f4')), ('N', N.astype('f4')), ('K', K.astype('f4')), ('F', F.astype('u4')), ('al', al.astype('u4')), ('P2', P2.astype('f4')), ('N2', N2.astype('f4')), ('K2', K2.astype('f4')), ('F2', F2.astype('u4')), ('al2', al2.astype('u4')), ('R2', FR[keep].astype('f4'))]: a.tofile(f"{D}/{c['id']}.{nme}")
