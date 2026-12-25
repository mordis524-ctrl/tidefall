# The paint of the rock in the pass, a square that repeats: python3 stone_paint.py assets/models/blender/bloomland/pass_stone.webp
# red, green = which way the surface leans (.5 = straight), blue = light and dark. Broad cuts of a chisel, brush strokes that follow them, thin dark cracks with a bright lip,
# small chips. Laid on from three sides by js/land/bloom/crag.js, twice: once large, once small for whatever stands right in front of the camera.
import numpy as np, cv2, sys
N = 1024; r = np.random.default_rng(11); Y, X = np.mgrid[0:N, 0:N].astype(np.float32)/N; sm = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
def noise(f, seed): g = np.random.default_rng(seed).random((f, f), np.float32); g = np.pad(g, 2, mode='wrap'); s = N//f; return cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)[2*s:2*s+N, 2*s:2*s+N]
def cells(n, seed, sy, warp):
    q = np.random.default_rng(seed); P = q.random((n, 2)).astype(np.float32); T = (q.random((n, 3))-.5).astype(np.float32); x = X+warp*(noise(8, seed+1)-.5); y = Y+warp*(noise(8, seed+2)-.5); d1 = np.full((N, N), 9., np.float32); d2 = d1.copy(); I = np.zeros((N, N), int); DX = np.zeros_like(d1); DY = np.zeros_like(d1)
    for i, (a, b) in enumerate(P): dx = (x-a+.5) % 1-.5; dy = (y-b+.5) % 1-.5; d = np.abs(dx)*.55+np.sqrt(dx*dx+(dy*sy)**2)*.6; m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); DX = np.where(m, dx, DX); DY = np.where(m, dy, DY); I = np.where(m, i, I); d1 = np.where(m, d, d1)
    return d2-d1, T[I], DX, DY, I
e1, t1, x1, y1, i1 = cells(9, 4, .8, .05); e2, t2, x2, y2, i2 = cells(34, 6, .9, .03)
h = 1.9*(t1[..., 0]*x1+t1[..., 1]*y1)+.10*t1[..., 2]+1.5*(t2[..., 0]*x2+t2[..., 1]*y2)+.035*t2[..., 2]+.02*noise(32, 9); h = h.astype(np.float32)
def wrapped(draw):                                      # everything that crosses the rim comes back in on the other side
    M = 128; c = np.zeros((N+2*M, N+2*M), np.float32); draw(c, M); o = c[M:-M, M:-M].copy(); o[-M:] += c[:M, M:-M]; o[:M] += c[-M:, M:-M]; o[:, -M:] += c[M:-M, :M]; o[:, :M] += c[M:-M, -M:]; return o
def strokes(n, lo, hi, w, seed):                        # brush strokes, each cut in the direction its facet falls
    q = np.random.default_rng(seed)
    def d(c, M):
        for _ in range(n):
            x, y = q.integers(0, N, 2); T = t2[y, x]; a = np.arctan2(T[1], T[0])+q.normal(0, .35)+1.2; l = q.uniform(lo, hi); p = np.array([x+M, y+M]); v = np.array([np.cos(a), np.sin(a)])*l/2; one = np.zeros((1,), np.float32); k = float(q.choice([-1, 1])*q.uniform(.3, 1)); cv2.line(c, tuple(int(f*16) for f in np.clip(p-v, 2, N+2*M-3)), tuple(int(f*16) for f in np.clip(p+v, 2, N+2*M-3)), k, int(q.integers(*w)), cv2.LINE_AA, 4)
    return wrapped(d)
soft = strokes(2600, 40, 110, (7, 16), 1); fine = strokes(5200, 14, 46, (2, 6), 2)
def crack(c, M, q, off, val, grow):                     # a line that wanders, forks, and gets thin
    for _ in range(3):
        p = q.uniform(0, N, 2)+M; a = q.uniform(0, 6.28); w = q.uniform(3.4, 5.4); todo = [(p, a, w, q.integers(9, 17))]
        while todo:
            p, a, w, n = todo.pop()
            for k in range(n):
                a += q.normal(0, .24); b = p+np.array([np.cos(a), np.sin(a)])*q.uniform(12, 30); 
                if not ((b > 4) & (b < N+2*M-5)).all(): break
                cv2.line(c, tuple(int(f*16) for f in p+off), tuple(int(f*16) for f in b+off), val, max(1, int(round(w*(1-k/n)+grow))), cv2.LINE_AA, 4); p = b
                if q.random() < .09 and w > 2.5: todo.append((p, a+q.choice([-1, 1])*q.uniform(.6, 1.1), w*.6, q.integers(4, 9)))
dark = np.clip(wrapped(lambda c, M: crack(c, M, np.random.default_rng(5), np.array([0., 0.]), 1., 0)), 0, 1); lip = np.clip(wrapped(lambda c, M: crack(c, M, np.random.default_rng(5), np.array([1.5, 4.]), 1., 0)), 0, 1)*(1-dark)
def flakes(c, M):                                       # where flakes have come off: small angular spots, lit at the lower rim, dark at the upper one
    q = np.random.default_rng(8)
    for _ in range(70):
        x, y = q.uniform(0, N, 2)+M; k = q.uniform(8, 34); n = int(q.integers(4, 7)); a = np.sort(q.uniform(0, 6.28, n)); P = np.stack([x+np.cos(a)*k*q.uniform(.7, 1.3, n), y+np.sin(a)*k*.7*q.uniform(.7, 1.3, n)], 1); P = np.clip(P, 3, N+2*M-4); f = lambda o: ((P+o)*16).astype(np.int32); cv2.fillPoly(c, [f([0, 2.5])], 1.1, cv2.LINE_AA, 4); cv2.fillPoly(c, [f([0, -2.])], -1.3, cv2.LINE_AA, 4); cv2.fillPoly(c, [f([0, 0])], float(q.uniform(-.7, .1)), cv2.LINE_AA, 4)
chips = wrapped(flakes)
blur = lambda v, k: cv2.GaussianBlur(np.pad(v.astype(np.float32), 64, mode='wrap'), (0, 0), k)[64:-64, 64:-64]
big, sml = 1-sm(0, .010, e1), 1-sm(0, .006, e2); up1 = np.roll(big, 5, 0)*(1-big); up2 = np.roll(sml, 3, 0)*(1-sml)
h2 = .018*noise(32, 9); gx = 2.0*t1[..., 0]*.55+1.7*t2[..., 0]*.55; gy = 2.0*t1[..., 1]*.55+1.7*t2[..., 1]*.55      # every cut has one direction: no line where two meet, only a change of light
gx = blur(gx, .8)+(np.roll(h2, -1, 1)-np.roll(h2, 1, 1))*N*.5; gy = blur(gy, .8)+(np.roll(h2, -1, 0)-np.roll(h2, 1, 0))*N*.5; l = np.sqrt(gx*gx+gy*gy+1)
light = np.clip(.5-.42*gy/l-.20*gx/l, 0, 1)            # painted light from above
tone = .50+.55*(light-.5)+.17*t1[..., 2]+.15*t2[..., 2]+.050*np.clip(soft, -1.6, 1.6)+.040*np.clip(fine, -1.6, 1.6)+.10*chips+.05*(noise(256, 22)-.5)+.08*(noise(8, 23)-.5)
tone = .5+(tone-tone.mean())*1.05; print('tone', tone.min(), tone.max(), tone.std()); out = np.dstack([np.clip(tone, 0, 1), .5+.5*gy/l, .5-.5*gx/l]); cv2.imwrite(sys.argv[1], (out*255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); cv2.imwrite('/tmp/pass/tone.png', (np.clip(tone, 0, 1)*255).astype(np.uint8))
