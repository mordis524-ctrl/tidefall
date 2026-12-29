"""THE DROWNED CAPTAIN (the owner's Meshy body, Dec 29, 2026): skeleton and skin. Meters, he is 4.1 m tall with his candles. Y up, he looks along +Z, +X is his left, floor at 0.
Raw body: branch `originals`, bosses/captain/captain_body.glb. The cape, the coat's tails and his hair have bones without clips: the game moves them live (js/looks/drape.js)."""
import json, struct, io, os
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
S, F0 = 4.1, -.49976                      # raw model: 1 tall, feet at F0
V = lambda *a: np.array(a, float)
M_ = lambda *a: (V(*a) - V(0, F0, 0)) * S   # a place on the raw model -> meters
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

# ---------------------------------------------------------------- joints, measured on the raw model. Left side; the right one is mirrored, its arm sits a little farther forward
MID = dict(pelvis=(None, 0, .045, -.004), spine=('pelvis', 0, .105, -.004), chest=('spine', 0, .185, -.008), neck=('chest', 0, .292, -.002), head=('neck', 0, .325, .006))
SIDE = dict(sh=('chest', .030, .270, -.004), arm=('sh', .098, .268, -.008), fore=('arm', .153, .136, -.017), hand=('fore', .232, .016, .044),
            i1=('hand', .263, -.024, .079), i2=('i1', .267, -.047, .088), m1=('hand', .267, -.029, .066), m2=('m1', .271, -.054, .072), r1=('hand', .268, -.030, .052), r2=('r1', .270, -.053, .057), p1=('hand', .264, -.028, .038), p2=('p1', .266, -.046, .042),
            t1=('hand', .226, -.004, .066), t2=('t1', .220, -.028, .078), leg=('pelvis', .046, .010, .000), shin=('leg', .066, -.235, .002), foot=('shin', .092, -.445, -.036), toe=('foot', .110, -.486, .030))
TIP = dict(i=(.255, -.073, .0975), m=(.253, -.0815, .079), r=(.254, -.079, .064), p=(.257, -.065, .047), t=(.2185, -.048, .083))
ARMDZ = dict(fore=.006, hand=.013, i1=.014, i2=.014, m1=.014, m2=.014, r1=.014, r2=.014, p1=.014, p2=.014, t1=.013, t2=.013)
GRIP0 = V(.2415, -.0405, .066)               # the middle of the shaft in his closed fist
COATN, COATR = 9, 3                           # the coat's tails: strips from his left front edge around the back to his right one, bones in each
CAPEN, CAPER = 7, 7                           # the tablecloth
TH = lambda i: np.radians(24 + (360 - 48) * i / (COATN - 1))     # angle of a strip, 0 = front, through his left
COATY = np.array([.035, -.065, -.165, -.285])
def coat_at(i, y):                            # where the coat's cloth is at that angle and height (raw units)
    k = np.clip((.035 - y) / .32, 0, 1); a = TH(i); return V(np.sin(a) * (.094 + .068 * k), y, -.006 + np.cos(a) * (.098 + .012 * k))
def cape_at(c, r):                            # rest place of the cape's bones, meters: c 0..1 from his left to his right, r 0..1 from the shoulders to the hem
    a = (c - .5) * 2; top = V(-a * .122, .301 - .032 * abs(a) ** 2.2, -.083 + .012 * abs(a) ** 2); low = V(-a * .200, -.478, -.190 + .05 * abs(a) ** 2)
    out = V(-a * .150, .205 - .02 * abs(a), -.122 + .022 * abs(a) ** 2); return (M_(*((1 - r) ** 2 * top + 2 * r * (1 - r) * (.25 * out + .75 * (top + low) / 2) + r * r * low)))

def bones():
    P, par = {}, {}
    for n, (p, *at) in MID.items(): P[n] = M_(*at); par[n] = p
    for s, k in (('L', 1), ('R', -1)):
        for n, (p, x, y, z) in SIDE.items(): P[n + s] = M_(k * x, y, z + (ARMDZ.get(n, 0) if k < 0 else 0)); par[n + s] = p if p in MID else p + s
        P['twist' + s] = P['fore' + s] * .45 + P['hand' + s] * .55; par['twist' + s] = 'fore' + s
    P['weapon'] = M_(-GRIP0[0], GRIP0[1], GRIP0[2] + .014); par['weapon'] = 'handR'
    for n, x, y, z in (('hairL', .047, .335, .012), ('hairR', -.047, .335, .012), ('hairB', 0, .335, -.046)): P[n] = M_(x, y, z); par[n] = 'head'
    for i in range(COATN):
        for r in range(COATR): P[f'coat{i}_{r}'] = M_(*coat_at(i, COATY[r])); par[f'coat{i}_{r}'] = 'pelvis' if r == 0 else f'coat{i}_{r - 1}'
    for i in range(CAPEN):
        for r in range(CAPER): P[f'cape{i}_{r}'] = cape_at(i / (CAPEN - 1), r / CAPER); par[f'cape{i}_{r}'] = 'chest' if r == 0 else f'cape{i}_{r - 1}'
    return P, par

# ---------------------------------------------------------------- the raw model
def load(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        return np.frombuffer(B, t, a['count'] * c, o).reshape(-1, c)
    q = j['meshes'][0]['primitives'][0]; at = q['attributes']; v, uv, nn = (acc(at[k]).astype(float) for k in ('POSITION', 'TEXCOORD_0', 'NORMAL')); t = acc(q['indices']).reshape(-1, 3).astype(int)
    im = j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; w = j['bufferViews'][im['bufferView']]; tex = Image.open(io.BytesIO(B[w.get('byteOffset', 0):w.get('byteOffset', 0) + w['byteLength']])).convert('RGB')
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); T = inv[t]; e = np.vstack([T[:, [0, 1]], T[:, [1, 2]]]); _, c = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(u), len(u))), directed=False)
    return dict(v=v, uv=uv, n=nn, t=t, tex=tex, part=c[inv], inv=inv, nu=len(u))

PARTS = dict(coat=2, legs=3, crown=19, handR=0, handL=56, belt=12, cuffR=1, cuffL=55, vest=6)
CANDLES = (20, 31, 26, 30, 5, 42, 22, 9, 27, 21, 38, 28); MEDALS = (36, 48, 41, 44, 47)

def crown(m):
    """the tallest candle stands at the front center, as in his picture: everything outside the crown's band turns a little"""
    v = m['v']; x, y, z = v.T; r = np.hypot(x, z - .012); who = (y > .386) & np.isin(m['part'], (2, 19) + CANDLES); k = np.where(np.isin(m['part'], CANDLES), 1, ss(.058, .066, r)) * who
    t = v[(m['part'] == 26)]; a = np.arctan2(t[:, 0].mean(), t[:, 2].mean() - .012) * k; c, s = np.cos(a), np.sin(a); zz = z - .012
    m['v'] = np.stack([x * c - zz * s, y, .012 + x * s + zz * c], 1); n = m['n']; m['n'] = np.stack([n[:, 0] * c - n[:, 2] * s, n[:, 1], n[:, 0] * s + n[:, 2] * c], 1)

def skin(m):
    P, par = bones(); names = list(P); ix = {n: i for i, n in enumerate(names)}; v, part = m['v'], m['part']; x, y, z = v.T; W = np.zeros((len(v), len(names)))
    h, w = m['tex'].size[::-1]; im = np.asarray(m['tex'].resize((1024, 1024), Image.BOX)) / 255.; col = im[np.clip((m['uv'][:, 1] % 1 * 1024).astype(int), 0, 1023), np.clip((m['uv'][:, 0] % 1 * 1024).astype(int), 0, 1023)]; R, G, B = col.T; lum = col.mean(1)
    def put(who, n, w_): W[who, ix[n]] += w_[who] if np.ndim(w_) else w_
    J = lambda n, k: V(k, 1, 1) * V(*SIDE[n][1:]) + V(0, 0, ARMDZ.get(n, 0) if k < 0 else 0)
    body = part == PARTS['coat']
    # ---- head: skin, hair and beard above the scarf; the collar stays with the chest
    scarf = (R - B > .10) & (R > .6); blue = (B > R + .03) & (G < B + .02) & (lum < .45); gold = (R - B > .22); grayhair = (abs(R - B) < .10) & (lum > .38) & ~blue; green = (G > R + .03) & (G >= B - .03) & (lum > .25)
    rad = np.hypot(x, (z - .006) * .9); hd = body & (y > .262) & ((y > .347) | ((grayhair | green) & ~scarf & ~gold & (rad < .078)))
    # smooth the answer over neighbors, so no single corner tears out
    T = m['inv'][m['t']]; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.vstack([E, E[:, ::-1]]); deg = np.maximum(np.bincount(E[:, 0], minlength=m['nu']), 1); lab = np.zeros(m['nu']); np.maximum.at(lab, m['inv'], hd * 1.)
    for _ in range(4): lab = .5 * lab + .5 * np.bincount(E[:, 0], lab[E[:, 1]], minlength=m['nu']) / deg; lab = np.where(lab > .62, 1, np.where(lab < .38, 0, lab))
    H = lab[m['inv']] * body; H = np.where(body & (y > .35), 1, H)
    # ---- arms
    done = np.zeros(len(v), bool)
    for s, k in (('L', 1), ('R', -1)):
        q = v * V(k, 1, 1); Jk = {n: J(n, k) * V(k, 1, 1) for n in ('arm', 'fore', 'hand')}; line = np.where(y < .2, .104 + (.2 - y) * .22, .100 - (y - .2) * .55)
        a = body & (q[:, 0] > line) & (y > .0) & (H < .3); d1 = Jk['fore'] - Jk['arm']; u1 = (q - Jk['arm']) @ d1 / (d1 @ d1); d2 = Jk['hand'] - Jk['fore']; u2 = (q - Jk['fore']) @ d2 / (d2 @ d2)
        ke = ss(-.20, .22, u2 + (u1 - 1) * .3); inn = 1 - ss(-.12, .42, u1); low = ss(.20, .13, y) * ss(.17, .10, q[:, 0])      # low = the seam under the arm
        inn = np.clip(inn + low * .35, 0, 1); put(a, 'chest', inn * .55); put(a, 'sh' + s, inn * .45); up = 1 - inn; tw = ss(.25, .75, u2)
        put(a, 'arm' + s, up * (1 - ke)); put(a, 'fore' + s, up * ke * (1 - tw)); put(a, 'twist' + s, up * ke * tw); done |= a
        c = part == PARTS['cuff' + s]; tw = ss(.25, .75, u2) * .6 + .4; put(c, 'fore' + s, 1 - tw); put(c, 'twist' + s, tw); done |= c
        # hands: the nearest of the finger bones
        c = part == PARTS['hand' + s]; q = v - V(0, 0, .014 if k < 0 else 0); q = q * V(k, 1, 1); D = []; N = []
        for f in 'imrpt':
            a0, a1, a2 = V(*SIDE[f + '1'][1:]), V(*SIDE[f + '2'][1:]), V(*TIP[f])
            for n, p0, p1 in ((f + '1', a0, a1), (f + '2', a1, a2)): d = p1 - p0; t = np.clip((q - p0) @ d / (d @ d), 0, 1); D.append(np.linalg.norm(q - p0 - t[:, None] * d, axis=1)); N.append(n)
        D = np.stack(D, 1); f = np.stack([np.minimum(D[:, 2 * i], D[:, 2 * i + 1]) for i in range(5)], 1).argmin(1); hw = np.zeros((len(v), 1)); 
        for i, n in enumerate('imrpt'):
            a0, a1, a2 = V(*SIDE[n + '1'][1:]), V(*SIDE[n + '2'][1:]), V(*TIP[n]); d = a1 - a0; L = np.linalg.norm(d); u = (q - a0) @ d / L; d_ = a2 - a1; L_ = np.linalg.norm(d_); u_ = (q - a1) @ d_ / L_; w1 = ss(-.007, .006, u); w2 = ss(-.005, .005, u_); me = c & (f == i)
            put(me, 'hand' + s, 1 - w1); put(me, n + '1' + s, w1 * (1 - w2)); put(me, n + '2' + s, w1 * w2)
        done |= c
        # legs: trousers and boots are one piece
        c = (part == PARTS['legs']) & (x * k >= 0); q = v * V(k, 1, 1); hip = ss(-.075, .035, y); kn = ss(-.205, -.270, y); an = ss(-.425, -.458, y + .25 * np.clip(z, 0, .03)); to = ss(.018, .040, z) * (y < -.43); mid = ss(.018, 0, abs(x)) * .5 * (y > -.12)
        o = 'R' if k > 0 else 'L'; l = 1 - hip; put(c, 'pelvis', hip); put(c, 'leg' + s, l * (1 - kn) * (1 - mid)); put(c, 'leg' + o, l * (1 - kn) * mid); put(c, 'shin' + s, l * kn * (1 - an)); put(c, 'foot' + s, l * kn * an * (1 - to)); put(c, 'toe' + s, l * kn * an * to); done |= c
    hb = body & ~done; hang = hb & (H > .5) & (y < .345) & grayhair & ~((z > .040) & (abs(x) < .040)); fall = ss(.345, .292, y) * hang; sd = np.where(z < -.026, 1, 0) * (abs(x) < .034)
    ne = hb & (H > 0); face = ss(.283, .312, y); put(ne, 'neck', H * (1 - face) * (1 - fall)); put(ne, 'head', H * face * (1 - fall)); put(ne & (sd > 0), 'hairB', H * fall); put(ne & (sd == 0) & (x > 0), 'hairL', H * fall); put(ne & (sd == 0) & (x <= 0), 'hairR', H * fall)
    # ---- trunk and the coat's tails
    kc = ss(.115, .195, y); ks = ss(.035, .095, y); tr = hb.astype(float) * (1 - H); skirt = ss(.040, -.010, y) * hb
    nk = ss(.275, .30, y) * (np.hypot(x, z) < .055) * .5; put(hb, 'neck', tr * nk); tr = tr * (1 - nk); put(hb, 'chest', tr * kc); put(hb, 'spine', tr * (1 - kc) * ks); put(hb, 'pelvis', tr * (1 - kc) * (1 - ks) * (1 - skirt))
    th = np.arctan2(x, z) % (2 * np.pi); fi = np.clip((np.degrees(th) - 24) / (360 - 48) * (COATN - 1), 0, COATN - 1); ry = np.clip(np.interp(-y, -COATY, np.arange(4)) - .5, 0, COATR - 1)
    for i in range(COATN):
        for r in range(COATR): put(hb, f'coat{i}_{r}', tr * (1 - kc) * (1 - ks) * skirt * np.clip(1 - abs(fi - i), 0, 1) * np.clip(1 - abs(ry - r), 0, 1))
    done |= hb
    b = (part == PARTS['belt']) | (part == PARTS['vest']); k_ = ss(.03, .10, y) * .8; put(b, 'spine', k_); put(b, 'pelvis', 1 - k_); done |= b
    c = np.isin(part, CANDLES + (PARTS['crown'],)); put(c, 'head', 1.); done |= c
    # ---- small things (buttons, barnacles) go with the cloth right behind them, each as one stiff piece
    from scipy.spatial import cKDTree
    base = np.nonzero(body)[0]; tree = cKDTree(v[base])
    for p in np.unique(part[~done]): me = part == p; W[me] = W[base[tree.query(v[me])[1]]].mean(0)
    W[W < .004] = 0; W /= W.sum(1, keepdims=True)
    return dict(W=W, names=names, par=par, P=P)

if __name__ == '__main__':
    import sys, colorsys; sys.path.insert(0, os.environ.get('RAS', '.')); from ras import view
    m = load(os.environ['RAW']); crown(m); k = skin(m); r = np.random.default_rng(4); C = np.array([colorsys.hsv_to_rgb((i * .381) % 1, .75, .55 + .4 * ((i * 7) % 3) / 2) for i in range(len(k['names']))]); col = k['W'] @ C
    # a picture with one color per bone: every corner gets its own texel
    n = int(np.ceil(np.sqrt(len(col)))); T = np.zeros((n, n, 3)); T.reshape(-1, 3)[:len(col)] = col; uv = np.stack([(np.arange(len(col)) % n + .5) / n, (np.arange(len(col)) // n + .5) / n], 1)
    t = m['t']; vv = m['v'][t].reshape(-1, 3); nn = m['n'][t].reshape(-1, 3); fc = np.arange(len(vv)).reshape(-1, 3); cc = col[t].mean(1); nf = len(cc); n = int(np.ceil(np.sqrt(nf))); T = np.zeros((n, n, 3)); T.reshape(-1, 3)[:nf] = cc; uv = np.repeat(np.stack([(np.arange(nf) % n + .5) / n, (np.arange(nf) // n + .5) / n], 1), 3, 0)
    a = [view(vv, nn, uv, fc, T, yaw, 0, 860, 520, 900) for yaw in (0, 1.57, 3.14)] + [view(vv, nn, uv, fc, T, 0, 0, 2800, 520, 900, (0, .33, 0)), view(vv, nn, uv, fc, T, 0, 0, 6500, 520, 900, (.24, -.03, 0))]
    Image.fromarray(np.hstack(a)).save(sys.argv[1]); print(len(k['names']), 'bones')
