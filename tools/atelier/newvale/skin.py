# The skin of every building in the new Bellwake Vale: one picture, four squares that repeat without a seam. Red and green = how the surface leans, blue = light and dark (128 = as it is).
#   python3 tools/atelier/newvale/skin.py assets/models/blender/newvale/masonry.webp
# Squares (2 x 2, 1024 each): 0 cut stone blocks (4 m), 1 round roof tiles (3 m), 2 wooden planks (2 m, boards run along v), 3 old rubble wall (4 m). No colors in here: those are data (js/data/land/newvale/buildings.js).
import numpy as np, cv2, sys
N = 1024; rng = np.random.default_rng(7); Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / N
def blur(a, s): p = int(s * 4) + 1; b = np.pad(a, p, 'wrap'); return cv2.GaussianBlur(b, (0, 0), s)[p:-p, p:-p]
def noise(k, seed, oct=4):
    r = np.random.default_rng(seed); out = np.zeros((N, N), np.float32); amp = 1
    for o in range(oct):
        n = k * 2 ** o; g = r.random((n, n)).astype(np.float32); g = np.pad(g, 2, 'wrap'); s = N // n if n <= N else 1
        big = cv2.resize(g, None, fx=N / n, fy=N / n, interpolation=cv2.INTER_CUBIC); q = int(2 * N / n); out += amp * (big[q:q + N, q:q + N] - .5); amp *= .5
    return out
def pack(h, tone, depth, ao=14):          # h in meters-ish, tone multiplies
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * depth; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * depth; l = np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx / l, gy / l
    cav = np.clip((h - blur(h, ao)) * 2.2, -.5, .35); light = np.clip(.5 * tone * (1 + cav) * (1 + .30 * (ny * .8 + nx * -.35)), 0, 1)
    return np.dstack([light, ny * .5 + .5, nx * .5 + .5])          # BGR for cv2
def ashlar():
    rows, h, tone = 8, np.zeros((N, N), np.float32), np.ones((N, N), np.float32); wx = X + .004 * noise(6, 1); wy = Y + .004 * noise(6, 2)
    for j in range(rows):
        n = [5, 4, 6, 5, 4, 5, 6, 4][j]; cuts = np.sort((np.arange(n) + .5 * rng.random(n) + .13 * j) / n % 1); y0 = j / rows; dy = np.abs(((wy - y0 - .5 / rows + .5) % 1) - .5); inrow = dy <= .5 / rows + 1e-6
        for i in range(n):
            a = cuts[i]; w = (cuts[(i + 1) % n] - a) % 1 or 1; dx = np.abs(((wx - a - w / 2 + .5) % 1) - .5); m = inrow & (dx <= w / 2)
            e = np.minimum((w / 2 - dx) * 4, (.5 / rows - dy) * 4); round_ = np.clip(e / .055, 0, 1); round_ = 1 - (1 - round_) ** 2.4; tilt = (rng.random() - .5) * .5 * (dy / .06) + (rng.random() - .5) * .35 * dx / w
            v = round_ * (.55 + .22 * rng.random()) + .05 * tilt; h[m] = v[m]; tone[m] = (.90 + .20 * rng.random())
    chips = noise(24, 5, 4); h += .10 * noise(10, 3, 5) + .16 * np.minimum(0, chips + .22) * (h > .3); return pack(blur(h, 1.1), tone * (1 + .18 * noise(5, 8, 5)), 9)
def tiles():          # drawn from the top row down, later rows lie under the ones above: a row covers the head of the next
    rows, cols = 10, 9; h = np.zeros((N, N), np.float32); tone = np.ones((N, N), np.float32)
    for j in range(rows, -2, -1):
        for i in range(cols):
            r = np.random.default_rng((j % rows) * 97 + i * 13); cx = (i + (.5 if j % 2 else 0) + .05 * (r.random() - .5)) / cols; y0 = (j + .05 * (r.random() - .5)) / rows
            dx = (((X - cx + .5) % 1) - .5) * cols; dy = (Y - y0) * rows; tip = 1.45 - .62 * np.clip(np.abs(dx) * 1.9, 0, 1) ** 2.4; m = (np.abs(dx) < .52) & (dy > 0) & (dy < tip)
            v = .10 + .55 * dy / 1.45 + .15 * np.sqrt(np.clip(1 - (dx * 1.9) ** 2, 0, 1)) - .12 * np.clip(1 - (tip - dy) / .09, 0, 1) + .05 * r.random(); h[m] = v[m]; tone[m] = .80 + .38 * r.random()
    return pack(blur(h + .04 * noise(20, 4, 4), 1.0), tone * (1 + .2 * noise(4, 6, 5)), 8, 10)
def planks():
    n = 8; h = np.zeros((N, N), np.float32); tone = np.ones((N, N), np.float32); grain = np.zeros((N, N), np.float32); warp = X + .010 * noise(4, 11, 3)
    for i in range(n):
        r = np.random.default_rng(i + 50); m = (X >= i / n) & (X < (i + 1) / n); u = (X * n) % 1; e = np.minimum(u, 1 - u); cut = r.random(); dv = np.abs(((Y - cut + .5) % 1) - .5); edge = np.clip(np.minimum(e / .09, dv / .010), 0, 1); v = .62 * (1 - (1 - edge) ** 2.2) + .10 * r.random() + .05 * (r.random() - .5) * u; h[m] = v[m]; tone[m] = .84 + .30 * r.random()
        g = np.sin((warp * n * 9 + 2.2 * r.random() + .9 * noise(3, 60 + i, 3)) * 6.283); grain[m] = g[m]
    streak = cv2.resize(rng.random((16, 512)).astype(np.float32), (N, N), interpolation=cv2.INTER_CUBIC) - .5
    return pack(blur(h + .035 * grain + .10 * blur(streak, .7), .8), tone * (1 + .10 * grain + .30 * blur(streak, .8)), 7, 9)
def rubble():
    k = 9; pts = [((i + .15 + .7 * rng.random()) / k, (j + .15 + .7 * rng.random()) / (k + 3)) for j in range(k + 3) for i in range(k)]; wx, wy = X + .012 * noise(8, 21, 3), Y + .012 * noise(8, 22, 3); d1 = np.full((N, N), 9, np.float32); d2 = d1.copy(); tone = np.ones((N, N), np.float32); lift = np.zeros((N, N), np.float32)
    for i, (a, b) in enumerate(pts):
        dx = ((wx - a + .5) % 1) - .5; dy = (((wy - b + .5) % 1) - .5) * 1.35; d = np.maximum(np.abs(dx) * .86 + np.abs(dy) * .30, np.abs(dy) * .94 + np.abs(dx) * .22) * .5 + .5 * np.sqrt(dx * dx + dy * dy); c = d < d1; d2 = np.where(c, d1, np.minimum(d2, d)); d1 = np.where(c, d, d1); tone[c] = .80 + .36 * rng.random(); lift[c] = rng.random()
    e = np.clip((d2 - d1) / .020, 0, 1); h = (1 - (1 - e) ** 2.2) * (.5 + .25 * lift) + .13 * noise(14, 23, 5); return pack(blur(h, 1.2), tone * (1 + .22 * noise(5, 28, 5)), 9)
A = np.vstack([np.hstack([ashlar(), tiles()]), np.hstack([planks(), rubble()])]); A = np.clip(A * 255, 0, 255).astype('u1'); cv2.imwrite(sys.argv[1], A, [cv2.IMWRITE_WEBP_QUALITY, 88])
if len(sys.argv) > 2: cv2.imwrite(sys.argv[2], cv2.resize(np.dstack([A[..., 0]] * 3), (1200, 1200), interpolation=cv2.INTER_AREA))
