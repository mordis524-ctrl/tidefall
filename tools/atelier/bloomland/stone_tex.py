# The skin of the Dandledown's cliffs, a square that repeats: chunky hewn stone with cracks. python3 stone_tex.py assets/models/blender/bloomland/stone.webp
# red, green = which way the surface leans (.5 = straight), blue = light and dark painted into it (edges bright, cracks dark). Used from three sides by rockPaint (cut) in js/land/bloom/rocks.js.
import numpy as np, cv2, sys
N = 512; r = np.random.default_rng(7); Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / N
def noise(f, seed):          # smooth noise that repeats
    g = np.random.default_rng(seed).random((f, f), np.float32); g = np.pad(g, 2, mode='wrap'); s = N // f; return cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)[2*s:2*s+N, 2*s:2*s+N]
def cells(n, seed, sy=1.0, warp=.0):          # stones: distance to the nearest edge, a number and a tilt for each
    q = np.random.default_rng(seed); P = q.random((n, 2)).astype(np.float32); T = (q.random((n, 3)) - .5).astype(np.float32); x = X + warp * (noise(8, seed + 1) - .5); y = Y + warp * (noise(8, seed + 2) - .5)
    d1 = np.full((N, N), 9., np.float32); d2 = d1.copy(); I = np.zeros((N, N), int); DX = np.zeros_like(d1); DY = np.zeros_like(d1)
    for i, (a, b) in enumerate(P):
        dx = (x - a + .5) % 1 - .5; dy = (y - b + .5) % 1 - .5; d = np.sqrt(dx * dx + (dy * sy) ** 2); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); DX = np.where(m, dx, DX); DY = np.where(m, dy, DY); I = np.where(m, i, I); d1 = np.where(m, d, d1)
    return d2 - d1, T[I], DX, DY
s = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
e1, t1, x1, y1 = cells(11, 3, 1.7, .025); e2, t2, x2, y2 = cells(46, 5, 1.5, .02)
h = .60 * s(0, .055, e1) + .30 * t1[..., 2] + 2.1 * (t1[..., 0] * x1 + t1[..., 1] * y1) + .09 * s(0, .022, e2) + .10 * t2[..., 2] + 1.7 * (t2[..., 0] * x2 + t2[..., 1] * y2) + .10 * noise(16, 9) + .05 * noise(64, 10)
h = cv2.GaussianBlur(np.pad(h.astype(np.float32), 16, mode='wrap'), (0, 0), 1.0)[16:-16, 16:-16]
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 9; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 9; l = np.sqrt(gx * gx + gy * gy + 1)
blur = lambda v, k: cv2.GaussianBlur(np.pad(v.astype(np.float32), 64, mode='wrap'), (0, 0), k)[64:-64, 64:-64]
cav = h - blur(h, 9); tone = .56 + .55 * np.clip(cav, -.5, .25) + .15 * t1[..., 2] + .09 * t2[..., 2] - .20 * (1 - s(0, .018, e1)) + .10 * (noise(16, 21) - .5) + .08 * (noise(128, 22) - .5)
out = np.dstack([np.clip(tone, 0, 1), .5 + .5 * gy / l, .5 - .5 * gx / l]); cv2.imwrite(sys.argv[1], (out * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
