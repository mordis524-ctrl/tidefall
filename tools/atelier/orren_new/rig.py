"""THE NEW ORREN (the owner's Meshy body, Dec 27, 2026): skeleton and skin. Meters, 6.7 m from the tips of his robes to the crest. Y up, he looks along +Z, +X is his left, floor at 0.
Raw body: branch `originals`, bosses/orren/orren_body.glb. The painted chest is cut out here, the real cage comes from parts.py. Robes, belt end: bones without clips, the game moves them live (js/looks/drape.js)."""
import json, struct, io, os
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
S, F0 = 6.7, -.49976
V = lambda *a: np.array(a, float)
M_ = lambda *a: (V(*a) - V(0, F0, 0)) * S          # a place on the raw model -> meters
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

# ---------------------------------------------------------------- joints, measured on the raw model. Left side; the right one is its mirror
MID = dict(pelvis=(None, 0, .055, .022), spine=('pelvis', 0, .082, .022), chest=('spine', 0, .106, .024), neck=('chest', 0, .335, .000), head=('neck', 0, .366, .010))
SIDE = dict(sh=('chest', .042, .300, .002), arm=('sh', .118, .288, .000), fore=('arm', .158, .150, -.012), hand=('fore', .2125, .022, .045),
            i1=('hand', .2245, -.019, .071), i2=('i1', .2165, -.040, .0725), m1=('hand', .226, -.021, .0585), m2=('m1', .218, -.045, .0595), r1=('hand', .226, -.021, .045), r2=('r1', .218, -.045, .0445), p1=('hand', .226, -.021, .032), p2=('p1', .219, -.041, .032),
            t1=('hand', .206, .010, .071), t2=('t1', .199, -.006, .083))
TIP = dict(i=(.196, -.0365, .071), m=(.193, -.040, .0595), r=(.193, -.040, .0445), p=(.200, -.040, .032), t=(.196, -.031, .080))
GRIP0 = V(.2065, -.0215, .052)               # the middle of the hole in his fist
ROBEN, ROBER = 14, 5                          # the robes: strips from the left edge of the slit in front around the back to the right one, bones in each
ROBEY = np.array([.078, -.010, -.115, -.235, -.360, -.490])
ANG0 = 7.
TH = lambda i: np.radians(ANG0 + (360 - 2 * ANG0) * i / (ROBEN - 1))     # 0 = front, then through his left
# ---------------------------------------------------------------- the cage: how wide the chest is at every height (raw units): front, back, half its width
CY = V(.098, .115, .150, .190, .225, .260, .290, .318, .335)
CF = V(.0975, .0985, .102, .1035, .1065, .1015, .0920, .0740, .0600); CB = V(-.036, -.037, -.043, -.052, -.060, -.065, -.0625, -.0545, -.046); CW = V(.0865, .0875, .0895, .0915, .0935, .0860, .0760, .0600, .0480)
from scipy.interpolate import PchipInterpolator as Pi
_f, _b, _w = Pi(CY, CF), Pi(CY, CB), Pi(CY, CW)
def cage_at(a, y, k=1.):                      # a = angle (0 front, + his left), k = how far out (1 = the bars)
    f, b, w = _f(y), _b(y), _w(y); c, d = (f + b) / 2, (f - b) / 2; s, q = np.sin(a), np.cos(a); n = 2.35; r = (np.abs(s) ** n + np.abs(q) ** n) ** (-1 / n)
    return np.stack([np.asarray(w * s * r * k), np.asarray(y, float) * np.ones_like(s * r), np.asarray(c + d * q * r * k)], -1)
BARS = 14; BA = lambda i: (i + .5) * 2 * np.pi / BARS          # bars left and right of the middle: 0 1 on the left leaf, 13 12 on the right one, 2 and 11 are the hinges
HOOPS = (.106, .152, .254, .297); BEND = .205                   # hoops, and where a bar bends most
ROBE_AT = None

def robe_line(m):                             # where the robes' cloth is, from the model itself: for every strip and row the middle of what is there
    global ROBE_AT; r = m['v'][m['part'] == 2]; a = np.arctan2(r[:, 0], r[:, 2]) % (2 * np.pi); R = np.hypot(r[:, 0], r[:, 2]); out = np.zeros((ROBEN, ROBER + 1, 3))
    for i in range(ROBEN):
        for k, y in enumerate(ROBEY):
            da = np.abs((a - TH(i) + np.pi) % (2 * np.pi) - np.pi); w = np.exp(-(da / .16) ** 2 - ((r[:, 1] - max(y, -.42)) / .035) ** 2); q = (w * R).sum() / max(w.sum(), 1e-9); out[i, k] = V(np.sin(TH(i)) * q, y, np.cos(TH(i)) * q)
    ROBE_AT = out; return out
def bones():
    P, par = {}, {}
    for n, (p, *at) in MID.items(): P[n] = M_(*at); par[n] = p
    for s, k in (('L', 1), ('R', -1)):
        for n, (p, x, y, z) in SIDE.items(): P[n + s] = M_(k * x, y, z); par[n + s] = p if p in MID else p + s
        P['twist' + s] = P['fore' + s] * .45 + P['hand' + s] * .55; par['twist' + s] = 'fore' + s
        P['weapon' + s] = M_(k * GRIP0[0], GRIP0[1], GRIP0[2]); par['weapon' + s] = 'hand' + s
        a = BA(2 if k > 0 else 11); P['door' + s] = M_(*cage_at(a, .2, 1.)); par['door' + s] = 'chest'
    for i in range(BARS): P[f'bar{i}'] = M_(*cage_at(BA(i), BEND)); par[f'bar{i}'] = 'doorL' if i in (0, 1) else 'doorR' if i in (12, 13) else 'chest'
    P['sun'] = M_(0, .205, .020); par['sun'] = 'chest'; P['swing'] = M_(0, .312, .016); par['swing'] = 'chest'
    P['belt'] = M_(.028, .085, .100); par['belt'] = 'pelvis'
    for i in range(ROBEN):
        for r in range(ROBER): P[f'robe{i}_{r}'] = M_(*ROBE_AT[i, r]); par[f'robe{i}_{r}'] = 'pelvis' if r == 0 else f'robe{i}_{r - 1}'
    return P, par
LIVE = ('robe', 'belt', 'bar', 'door', 'sun', 'swing')

# ---------------------------------------------------------------- the raw model
def load(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        return np.frombuffer(B, t, a['count'] * c, o).reshape(-1, c)
    q = j['meshes'][0]['primitives'][0]; at = q['attributes']; v, uv, nn = (acc(at[k]).astype(float) for k in ('POSITION', 'TEXCOORD_0', 'NORMAL')); t = acc(q['indices']).reshape(-1, 3).astype(int)
    w = j['bufferViews'][j['images'][0]['bufferView']]; tex = Image.open(io.BytesIO(B[w.get('byteOffset', 0):w.get('byteOffset', 0) + w['byteLength']])).convert('RGB')
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); T = inv[t]; e = np.vstack([T[:, [0, 1]], T[:, [1, 2]]]); _, c = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(u), len(u))), directed=False)
    m = dict(v=v, uv=uv, n=nn, t=t, tex=tex, part=c[inv], inv=inv, nu=len(u)); robe_line(m); cut(m); return m

def cut(m):
    """the painted chest goes: every triangle of the trunk that lies between the belt and the collar and inside the arms"""
    v, t = m['v'], m['t']; c = v[t].mean(1); x, y, z = np.abs(c[:, 0]), c[:, 1], c[:, 2]; body = m['part'][t[:, 0]] == 1
    side = np.interp(y, [.09, .19, .23, .27, .305, .33], [.100, .100, .0935, .076, .060, .052]); collar = np.interp(z, [-.06, 0, .08], [.300, .318, .314])
    # how far inside or on the shape of the chest it is
    a = np.arctan2(c[:, 0], c[:, 2] - .022); on = cage_at(a, np.clip(y, CY[0], CY[-1])); r = np.hypot(on[:, 0], on[:, 2] - .022); d = np.hypot(c[:, 0], z - .022)
    m['gone'] = body & (x < side) & (y < collar) & (d < r * 1.07 + .002); m['t'] = t[~m['gone']]

def skin(m):
    P, par = bones(); names = list(P); ix = {n: i for i, n in enumerate(names)}; v, part = m['v'], m['part']; x, y, z = v.T; W = np.zeros((len(v), len(names)))
    def put(who, n, w_): W[who, ix[n]] += w_[who] if np.ndim(w_) else w_
    done = np.zeros(len(v), bool); body = part == 1
    for s, k in (('L', 1), ('R', -1)):
        q = v * V(k, 1, 1); J = {n: V(*SIDE[n][1:]) for n in ('arm', 'fore', 'hand')}; near = q[:, 0] > 0
        d1 = J['fore'] - J['arm']; u1 = (q - J['arm']) @ d1 / (d1 @ d1); d2 = J['hand'] - J['fore']; u2 = (q - J['fore']) @ d2 / (d2 @ d2)
        hand = (part == 0) if k < 0 else (body & near & (y < .034) & (u2 > .93)); hand &= near
        a = body & near & ~hand & (q[:, 0] > np.interp(y, [.0, .2, .30, .32, .34], [.09, .085, .058, .062, .08])) & (y < .345)
        ke = ss(-.16, .16, u2 + (u1 - 1) * .3); inn = 1 - ss(-.35, .22, u1); tw = ss(.25, .8, u2); up = 1 - inn
        put(a, 'sh' + s, inn); put(a, 'arm' + s, up * (1 - ke)); put(a, 'fore' + s, up * ke * (1 - tw)); put(a, 'twist' + s, up * ke * tw); done |= a
        c = part == (17 if k > 0 else 4); wa = .45 * ss(.30, .235, y); put(c, 'arm' + s, wa); put(c, 'sh' + s, 1 - wa); done |= c           # pauldron: the lower lames go with the arm
        c = part == (19 if k > 0 else 3); put(c, 'arm' + s, 1.); done |= c
        D = []
        for f in 'imrpt':
            a0, a1, a2 = V(*SIDE[f + '1'][1:]), V(*SIDE[f + '2'][1:]), V(*TIP[f])
            for p0, p1 in ((a0, a1), (a1, a2)): d = p1 - p0; t = np.clip((q - p0) @ d / (d @ d), 0, 1); D.append(np.linalg.norm(q - p0 - t[:, None] * d, axis=1))
        D = np.stack(D, 1); f = np.stack([np.minimum(D[:, 2 * i], D[:, 2 * i + 1]) for i in range(5)], 1).argmin(1)
        for i, n in enumerate('imrpt'):
            a0, a1, a2 = V(*SIDE[n + '1'][1:]), V(*SIDE[n + '2'][1:]), V(*TIP[n]); d = a1 - a0; L = np.linalg.norm(d); u = (q - a0) @ d / L; d_ = a2 - a1; L_ = np.linalg.norm(d_); u_ = (q - a1) @ d_ / L_; w1 = ss(-.006, .005, u); w2 = ss(-.005, .005, u_); me = hand & (f == i)
            put(me, 'hand' + s, 1 - w1); put(me, n + '1' + s, w1 * (1 - w2)); put(me, n + '2' + s, w1 * w2)
        done |= hand
    # helmet, neck, collar
    c = np.isin(part, (10, 11, 15)); put(c, 'head', 1.); done |= c
    c = part == 12; h = ss(.350, .372, y); put(c, 'head', h); put(c, 'neck', 1 - h); done |= c
    c = body & ~done; h = ss(.338, .362, y) * .8; put(c, 'neck', h); put(c, 'chest', 1 - h); done |= c
    # robes: between the two nearest strips and the two nearest rows
    r = part == 2; th = np.arctan2(x, z) % (2 * np.pi); fi = np.clip((np.degrees(th) - ANG0) / (360 - 2 * ANG0) * (ROBEN - 1), 0, ROBEN - 1); ry = np.clip(np.interp(-y, -ROBEY, np.arange(ROBER + 1)) - .5, 0, ROBER - 1); pin = ss(.045, .075, y)
    put(r, 'pelvis', pin)
    for i in range(ROBEN):
        for k in range(ROBER): put(r, f'robe{i}_{k}', (1 - pin) * np.clip(1 - abs(fi - i), 0, 1) * np.clip(1 - abs(ry - k), 0, 1))
    done |= r
    c = part == 14; put(c, 'belt', ss(.085, .05, y)); put(c, 'pelvis', 1 - ss(.085, .05, y)); done |= c
    c = np.isin(part, (5, 6, 7, 16, 18)); put(c, 'pelvis', 1.); done |= c
    c = ~done; put(c, 'spine', 1.)
    W[W < .004] = 0; W /= W.sum(1, keepdims=True) + 1e-12
    return dict(W=W, names=names, par=par, P=P)

if __name__ == '__main__':
    import sys, colorsys; from ras import view
    m = load(os.environ['RAW']); k = skin(m); print(len(k['names']), 'bones', len(m['t']), 'triangles', 'cut', m['gone'].sum())
    q = np.abs(m['v'][m['part'] == 0] * V(-1, 1, 1)); from scipy.spatial import cKDTree; d, _ = cKDTree(m['v'][m['part'] == 1]).query(m['v'][m['part'] == 0] * V(-1, 1, 1)); print('left hand against the mirrored right one: median', np.median(d) * S, 'm, worst', d.max() * S)
    C = np.array([colorsys.hsv_to_rgb((i * .381) % 1, .75, .55 + .4 * ((i * 7) % 3) / 2) for i in range(len(k['names']))]); col = k['W'] @ C; t = m['t']; vv = m['v'][t].reshape(-1, 3); nn = m['n'][t].reshape(-1, 3); fc = np.arange(len(vv)).reshape(-1, 3); cc = col[t].mean(1); nf = len(cc); n = int(np.ceil(np.sqrt(nf))); T = np.zeros((n, n, 3)); T.reshape(-1, 3)[:nf] = cc
    uv = np.repeat(np.stack([(np.arange(nf) % n + .5) / n, (np.arange(nf) // n + .5) / n], 1), 3, 0); a = [view(vv, nn, uv, fc, T, yaw, 0, 860, 520, 900) for yaw in (0, 1.57, 3.14)] + [view(vv, nn, uv, fc, T, 0, 0, 2600, 520, 900, (0, .25, 0)), view(vv, nn, uv, fc, T, 0, 0, 7500, 520, 900, (.21, -.01, 0))]
    Image.fromarray(np.hstack(a)).save(sys.argv[1])
