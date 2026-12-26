# The skin of the Dandledown's rock for a camera right behind the hero (switch nearBloom), a square that repeats: a few big calm faces that meet in crisp edges, small chips along them,
# no net of cracks.  python3 stone_near.py assets/models/blender/bloomland/stone_near.webp      The same channels as stone_tex.py: red, green = lean, blue = light and dark. Used by js/land/bloom/rock.js.
import numpy as np, cv2, sys
N = 1024; Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / N; s = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def noise(f, seed, f2=None): g = np.random.default_rng(seed).random((f2 or f, f), np.float32); g = np.pad(g, 2, mode='wrap'); return cv2.resize(g, ((f + 4) * (N // f), ((f2 or f) + 4) * (N // (f2 or f))), interpolation=cv2.INTER_CUBIC)[2 * (N // (f2 or f)):, 2 * (N // f):][:N, :N]
blur = lambda v, k: cv2.GaussianBlur(np.pad(v.astype(np.float32), 96, mode='wrap'), (0, 0), k)[96:-96, 96:-96]
def hewn(n, seed, sy, tilt, round_, warp):          # planes laid against each other, the lowest one counts: they meet in edges that stick out, like a stone somebody hit with a chisel
    q = np.random.default_rng(seed); P = q.random((n, 2)); T = q.normal(0, tilt, (n, 2)); C = q.random(n) * .10; V = q.random(n); x = X + warp * (noise(4, seed + 1) - .5); y = Y + warp * (noise(4, seed + 2) - .5); H = np.full((N, N), 9., np.float32); H2 = H.copy(); I = np.zeros((N, N), int)
    for i, ox, oy in [(i, a, b) for i in range(n) for a in (-1, 0, 1) for b in (-1, 0, 1)]:          # with its eight neighbors, so the square repeats without a seam
        dx = x - P[i, 0] - ox; dy = y - P[i, 1] - oy;
        if max(abs(.5 - P[i, 0] - ox), abs(.5 - P[i, 1] - oy)) > 1.1: continue
        h = C[i] + T[i, 0] * dx + T[i, 1] * dy + round_ * (dx * dx + (dy * sy) ** 2); m = h < H; H2 = np.where(m, H, np.minimum(H2, h)); I = np.where(m, i, I); H = np.where(m, h, H)
    return H.astype(np.float32), (H2 - H).astype(np.float32), V[I].astype(np.float32)
A, ea, va = hewn(11, 21, 1.9, .34, .85, .08); B, eb, vb = hewn(34, 8, 1.6, .22, 1.7, .05); C, ec, vc = hewn(150, 5, 1.4, .12, 5., .03)
chips = s(.35, .75, noise(8, 40) + .8 * (1 - s(0, .05, ea)))          # the small cuts only here and there, most of them along the big edges
seam = np.abs(((Y + .035 * (noise(4, 60) - .5) + .012 * (noise(16, 61) - .5)) * 3) % 1 - .5) * 2; seam = (1 - s(0, .022, 1 - seam)) * s(.42, .60, noise(8, 62, 4))          # three layers of the stone show as thin gaps that come and go
h = 1.0 * A + .34 * B + .20 * C * chips + .004 * noise(16, 9) + .0010 * noise(64, 10) - .016 * blur(seam, 2.2)
h = blur(h, 1.1); K = 30; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2 * .78; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2 * .78; l = np.sqrt(gx * gx + gy * gy + 1)
cav = h - blur(h, 14); fine = h - blur(h, 3)
tone = .55 +   .27 * (va - .5) + .18 * (vb - .5) + .05 * (vc - .5) * chips - .16 * gy / l * -1 * .8 + np.clip(cav * 5.5, -.16, .13) + np.clip(fine * 44, -.13, .24) - .20 * blur(seam, 1.4) + .09 * (noise(8, 21) - .5) + .05 * (noise(64, 22, 16) - .5) + .03 * (noise(256, 23, 64) - .5)
out = np.dstack([np.clip(tone, 0, 1), np.clip(.5 + .5 * gy / l, 0, 1), np.clip(.5 - .5 * gx / l, 0, 1)]); cv2.imwrite(sys.argv[1], (out * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); t = np.clip(tone, 0, 1); print(t.mean(), t.std())
if len(sys.argv) > 2: cv2.imwrite(sys.argv[2], cv2.resize(np.hstack([np.dstack([t] * 3) * 255, out * 255]), (1400, 700), interpolation=cv2.INTER_AREA))
