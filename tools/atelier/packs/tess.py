"""TESS, the smith's daughter. The owner's Meshy model (Jan 1, 2027). Original: branch `originals`, people/tess/tess_meshy.glb.
   python3 tools/atelier/packs/tess.py <tess_meshy.glb> <raw folder>      needs numpy, scipy, Pillow, opencv, trimesh, embreex, matplotlib
   then: node tools/atelier/packs/townsman2.mjs <raw folder> <folder that holds node_modules> tess
What it does: 1.78 m with her bun, gives her the face kit (tools/blender-heroes/facekit/: her own face, living), and the bones of all background people with fingers, so every move and pose of a town fits. Four pairs of bones for her apron (x_skirt_*, js/packs/people.js).
All pieces lie in ONE mesh; which corners belong to which piece stands in the node's extras `wear`. Every part can take another color: tess_parts.png says what a dot of her picture belongs to."""
import sys, json, struct, io
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra; from scipy.spatial import cKDTree; from scipy.spatial.transform import Rotation as Ro
SRC, RAW = sys.argv[1], Path(sys.argv[2]); HERE = Path(__file__).resolve().parent; RAW.mkdir(exist_ok=True, parents=True); sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'blender-heroes/facekit')]
import plain, kit
from mesh import Raw
TALL = 1.78; REF = json.loads((HERE / 'people_rest.json').read_text()); unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
up = lambda x, y, z=0: np.array([x * TALL, (y + .5) * TALL, z * TALL])

# ---------------------------------------------------------------- her face first, then everything is read back
plain.main(SRC, RAW / 'plain.glb', TALL); kit.main('tess', SRC, RAW / 'plain.glb', RAW / 'face.glb')
J, views, get = kit.read(RAW / 'face.glb'); pr = J['meshes'][0]['primitives'][0]; at_ = pr['attributes']; P = get(at_['POSITION']).astype(float); N = get(at_['NORMAL']).astype(float); U = get(at_['TEXCOORD_0']).astype(float); F = get(pr['indices']).astype(int).reshape(-1, 3); BJ = get(at_['JOINTS_0']).astype(int); BW = get(at_['WEIGHTS_0']).astype(float)
NB = [J['nodes'][i]['name'] for i in J['skins'][0]['joints']]; IB = get(J['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); FACE = {n: np.linalg.inv(IB[i])[:3, 3] for i, n in enumerate(NB) if n != 'Head'}; own = np.zeros((len(P), len(NB))); np.add.at(own, (np.repeat(np.arange(len(P)), 4), BJ.ravel()), BW.ravel())
PIC = np.asarray(Image.open(io.BytesIO(views[J['images'][0]['bufferView']])).convert('RGB')); H, S = PIC.shape[:2]

# ---------------------------------------------------------------- which piece a triangle belongs to: as in the model he gave us
raw = Raw(SRC); k = np.ptp(raw.v[:, 1]); rv = (raw.v - [0, raw.v[:, 1].min(), 0]) / k * TALL; near = cKDTree(rv[raw.f].mean(1)).query(P[F].mean(1))[1]; shell = raw.shell[near]
PIECE = {**{i: 'body' for i in (6, 16, 19, 24, 14, 12, 22)}, **{i: 'hair' for i in (11, 4, 8, 28, 10, 23, 15, 21)}, 5: 'nail', 13: 'brows', 20: 'brows', 1: 'top', 7: 'strap', 27: 'strap', 30: 'strap', 9: 'strap', 3: 'trousers', 2: 'boots', 29: 'boots', 0: 'arms', 31: 'arms', 32: 'glove', 17: 'buckle', 18: 'buckle', 25: 'top', 26: 'top'}
tag = np.array([PIECE[s] for s in shell]); w = own[F].mean(1); c = P[F].mean(1); new_ = U[F][:, :, 1].mean(1) > S / H; tag[new_] = 'body'; eye = (w[:, [NB.index('x_eyeL'), NB.index('x_eyeR')]].sum(1) > .9) & new_; tag[eye] = 'eyes'; print({t: int((tag == t).sum()) for t in np.unique(tag)})

# ---------------------------------------------------------------- colors: what belongs to what, and light and dark alone (HALF in js/packs/people.js)
PARTS = ['skin', 'eyes', 'hair', 'shirt', 'vest', 'trousers', 'leather', 'dark', 'metal', 'cap', 'skirt', 'apron', 'brow', 'sleeves', 'rope', 'band', 'scarf', 'iris']; PI = {p: i for i, p in enumerate(PARTS)}; lab = np.full((H, S), 255, np.uint8)
MAIN = dict(body='skin', eyes='eyes', hair='hair', nail='metal', brows='brow', top='apron', strap='apron', trousers='trousers', boots='leather', arms='skin', glove='band', buckle='metal')
for t in ('body', 'arms', 'top', 'strap', 'trousers', 'boots', 'glove', 'buckle', 'hair', 'nail', 'brows', 'eyes'):
    m = np.zeros((H, S), np.uint8)
    for tri in U[F[tag == t]] * [S, H]: cv2.fillPoly(m, [np.round(tri * 16).astype(np.int32)], 1, cv2.LINE_8, 4)
    lab[m > 0] = PI[MAIN[t]]
# dark crumbs of the strap's shadow on her shirt and her neck: painted over with what lies around them
def spots(mask, most):
    n_, l_, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8); small_ = np.zeros(n_, bool); small_[1:] = st[1:, 4] < most; return small_[l_]
def drawn(f): m = np.zeros((H, S), np.uint8); [cv2.fillPoly(m, [np.round(t * 16).astype(np.int32)], 1, cv2.LINE_8, 4) for t in U[f] * [S, H]]; return m > 0
bm = cv2.GaussianBlur(PIC, (0, 0), 1.2).min(-1); upper = drawn(F[(tag == 'top') & (c[:, 1] > .640 * TALL)]); crumbs = spots((lab == PI['apron']) & upper & (bm <= 118), 2600) | spots((lab == PI['apron']) & upper & (bm <= 150), 500); chest = drawn(F[(tag == 'body') & (c[:, 1] < 1.415)]); shade = PIC[..., 1] < 142; crumbs |= chest & shade
PIC = cv2.inpaint(PIC, cv2.dilate(crumbs.astype(np.uint8), np.ones((7, 7), np.uint8)), 6, cv2.INPAINT_TELEA); print('crumbs painted over', int(crumbs.sum()))
srgb2 = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4); lin = srgb2(PIC / 255.); back = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - .055)
light = cv2.GaussianBlur(PIC, (0, 0), 1.2).min(-1) > 118; top_ = lab == PI['apron']; cream = cv2.morphologyEx((top_ & light).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0; lab[top_ & cream] = PI['shirt']          # shirt and apron are one piece of hers
sk = lab == PI['skin']; shirtish = sk & (PIC.min(-1) > 150) & (PIC[..., 0].astype(int) - PIC[..., 2] < 45) & False; lab[shirtish] = PI['shirt']
r0 = S + 2; e = [v for v in U[F[tag == 'eyes']].reshape(-1, 2) * [S, H]]; e = np.array(e); cx, cy = (e.min(0) + e.max(0)) / 2; rad = np.ptp(e[:, 0]) / 2; yy, xx = np.mgrid[:H, :S]; rr = np.hypot(xx + .5 - cx, yy + .5 - cy); ir = .0063 * .9906 / .0160 * rad / 1.0; ring = (rr < ir * 1.0) & (rr > ir * .52) & (lab == PI['eyes']) & ~(PIC.min(-1) > 190); lab[ring] = PI['iris']
on = lab != 255; ix = cv2.distanceTransformWithLabels((~on).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]; yx = np.argwhere(on); lut = np.zeros((ix.max() + 1, 2), int); lut[ix[on]] = yx; src = lut[ix]; out = np.zeros_like(lin); hexs = {}
for p in PARTS:
    m = lab == PI[p]
    if not m.any(): continue
    if p == 'eyes': out[m] = lin[m]; continue
    q = lin[m]; l = q @ [.21, .72, .07]; mean = np.median(q[l >= np.median(l)], 0); hexs[p] = '#%02x%02x%02x' % tuple((back(mean) * 255 + .5).astype(int)); rt = q / mean; out[m] = np.clip(rt * .62, 0, 1); print('  ', p, hexs[p], 'too bright %.1f%%' % (100 * (rt.max(1) * .62 > 1.05).mean()))
out = out[src[..., 0], src[..., 1]]; lab = lab[src[..., 0], src[..., 1]]
Image.fromarray((np.clip(back(out), 0, 1) * 255 + .5).astype(np.uint8)).save(RAW / 'tess.png'); Image.fromarray(lab).save(RAW / 'tess_parts.png'); (RAW / 'colors.json').write_text(json.dumps(hexs)); print('her own colors', hexs)

# ---------------------------------------------------------------- bones: the same as all background people have, set into this body
def depth(x, y, r=.03, t=None): q = P[np.unique(F[np.isin(tag, t or ['top', 'arms', 'glove', 'trousers', 'boots', 'body'])])]; c = up(x, y); m = (np.hypot(q[:, 0] - c[0], q[:, 1] - c[1]) < r); return (q[m, 2].min() + q[m, 2].max()) / 2 / TALL if m.any() else 0
L_ = lambda x, y, r=.03, t=None: tuple(up(x, y, depth(x, y, r, t)))
at = {'spine_01': tuple(up(0, .075, -.012)), 'spine_02': tuple(up(0, .135, -.012)), 'spine_03': tuple(up(0, .205, -.018)), 'neck_01': tuple(up(0, .296, -.022)), 'Head': tuple(up(0, .334, -.008)), 'clavicle_l': tuple(up(.014, .272, -.006)), 'upperarm_l': L_(.100, .247, .05, ['top']), 'lowerarm_l': L_(.146, .117, .05, ['arms']), 'hand_l': L_(.216, .000, .03, ['glove']),
      'thigh_l': tuple(up(.056, .018, -.010)), 'calf_l': L_(.097, -.262, .04, ['trousers']), 'foot_l': tuple(up(.106, -.448, -.030)), 'ball_l': tuple(up(.116, -.484, .040))}
MID = dict(x_skirt_f=(0, .005, .020), x_skirt_b=(0, .005, -.008), x_skirt_l=(.040, .005, .006), x_skirt_r=(-.040, .005, .006)); at.update({k: tuple(up(*v)) for k, v in MID.items()}); at.update({k + '2': tuple(up(v[0], -.205, v[2])) for k, v in MID.items()}); at.update({k: tuple(v) for k, v in FACE.items()}); at['x_mouth'] = tuple(up(0, .318, .060))
END = {'Head': tuple(up(0, .46, -.01)), 'ball_l': tuple(up(.120, -.494, .085))}
for k in [k for k in at if k.endswith('_l') and not k.startswith('x_')]: v = at[k]; at[k[:-1] + 'r'] = (-v[0], v[1], v[2])
END['ball_r'] = (-END['ball_l'][0], *END['ball_l'][1:]); at['hand_r'] = L_(-.216, .000, .03, ['arms']); at['lowerarm_r'] = L_(-.146, .117, .05, ['arms'])
# fingers, each hand for itself: the glove is thicker. The tips are the places farthest from the wrist along the skin, and the joints lie so far back from them
LONG = {'thumb': (.025, .052, .084), 'pinky': (.020, .040, .068), 'ring': (.024, .048, .080), 'middle': (.025, .051, .086), 'index': (.024, .048, .082)}; HAND = {}
for s, sg, t in (('l', 1, 'glove'), ('r', -1, 'arms')):
    T = F[(tag == t) & (c[:, 0] * sg > 0)]; uq, inv = np.unique(np.round(P[np.unique(T)], 5), axis=0, return_inverse=True); ix_ = np.zeros(len(P), int); ix_[np.unique(T)] = inv.ravel(); T = ix_[T]; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); g = coo_matrix((np.linalg.norm(uq[E[:, 0]] - uq[E[:, 1]], axis=1) + 1e-7, (E[:, 0], E[:, 1])), (len(uq),) * 2).tocsr()
    hand = np.array(at['hand_' + s]); ringv = np.where(np.linalg.norm(uq - hand, axis=1) < .045)[0]; d = dijkstra(g, False, ringv, min_only=True); d[~np.isfinite(d)] = 0; d[uq[:, 1] > hand[1]] = 0; tips = []; order = np.argsort(-d); free = np.ones(len(uq), bool)
    for i in order:
        if len(tips) == 5 or d[i] < .03: break
        if free[i] and d[i] >= d[np.linalg.norm(uq - uq[i], axis=1) < .008].max() - 1e-9: tips.append(i); free &= np.linalg.norm(uq - uq[i], axis=1) > .014
    assert len(tips) == 5, (s, 'fingers found', len(tips)); q = uq[tips]; th = int(np.argmin(d[tips])); rest = [i for i in range(5) if i != th]; rest.sort(key=lambda i: np.linalg.norm(q[i] - q[th])); who = dict(zip(['index', 'middle', 'ring', 'pinky'], rest)); who['thumb'] = th; TIP = {f: q[who[f]] for f in LONG}; print(s, {f: v.round(3).tolist() for f, v in TIP.items()})
    dist = np.stack([dijkstra(g, False, tips[who[f]]) for f in LONG], 1); first = dist.argmin(1); HAND[s] = (cKDTree(uq), dist, first)
    for i, (f, Lf) in enumerate(LONG.items()):
        pts = []
        for a in Lf[:2]:
            w_ = .006; z = uq[(first == i) & (np.abs(dist[:, i] - a) < w_)]
            while len(z) < 5: w_ += .003; z = uq[(first == i) & (np.abs(dist[:, i] - a) < w_)]
            pts.append((z.min(0) + z.max(0)) / 2)
        base = pts[1] + unit(unit(pts[1] - pts[0]) * .6 + .4 * unit(hand - pts[1])) * (Lf[2] - Lf[1]); at[f'{f}_03_{s}'], at[f'{f}_02_{s}'], at[f'{f}_01_{s}'], END[f'{f}_03_{s}'] = pts[0], pts[1], base, TIP[f]
    END['hand_' + s] = (np.array(at['middle_01_' + s]) + np.array(at['ring_01_' + s])) / 2
at = {k: np.array(v, float) for k, v in at.items()}; X = ['x_mouth', *FACE, *MID, *[k + '2' for k in MID]]; names = ['root', 'pelvis'] + [b for b in REF['bones'] if b not in ('root', 'pelvis')] + X; PAR = {b: REF['bones'][b][0] for b in names if b in REF['bones']}; PAR.update(root=None, x_mouth='Head', **{k: 'Head' for k in FACE}, **{k: 'pelvis' for k in X if 'skirt' in k})
deep = lambda b: 0 if PAR[b] is None else 1 + deep(PAR[b]); names.sort(key=deep); NEXT = {'pelvis': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'Head'}
for s in 'lr': NEXT.update({f'clavicle_{s}': f'upperarm_{s}', f'upperarm_{s}': f'lowerarm_{s}', f'lowerarm_{s}': f'hand_{s}', f'thigh_{s}': f'calf_{s}', f'calf_{s}': f'foot_{s}', f'foot_{s}': f'ball_{s}', **{f'{f}_0{i}_{s}': f'{f}_0{i + 1}_{s}' for f in LONG for i in (1, 2)}})
def swing(a, b): a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
at['pelvis'] = np.array([0, at['thigh_l'][1] - .015, at['thigh_l'][2]]); W = {}
for b in names:
    R = np.eye(3); p = at.get(b, np.zeros(3))
    if b == 'root': R = np.array(REF['bones']['root'][1]).reshape(4, 4)[:3, :3]
    elif b not in X: M0 = np.array(REF['bones'][b][1]).reshape(4, 4); to = END[b] if b in END else at[NEXT[b]]; R = M0[:3, :3] if b == 'pelvis' else swing(M0[:3, 1], np.array(to) - p) @ M0[:3, :3]
    M = np.eye(4); M[:3, :3] = R; M[:3, 3] = p; W[b] = M
def ankle(k):
    Q = {}
    for b in names:
        L = W[b].copy() if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]
        if b in REF['stand']: L[:3, :3] = Ro.from_quat(REF['stand'][b]).as_matrix()
        if b == 'pelvis': L[:3, 3] = np.array(REF['standHips']) * k
        Q[b] = L if PAR[b] is None else Q[PAR[b]] @ L
    return min(Q['foot_l'][1, 3], Q['foot_r'][1, 3])
HIPS = 1.0
for _ in range(20): HIPS += at['foot_l'][1] + .002 - ankle(HIPS)
print('hips', round(HIPS, 3))

# ---------------------------------------------------------------- who follows which bone
I = {b: i for i, b in enumerate(names)}; n_ = P / TALL - [0, .5, 0]
def follow(name, ids):
    Q = P[ids]; x, y, z = n_[ids].T; ax = np.abs(x); w = np.zeros((len(ids), len(names))); side = [('l', x > 0), ('r', x <= 0)]
    def give(where, amount, to): a = np.where(where, amount, 0); w[:] *= (1 - a)[:, None]; [w.__setitem__((slice(None), I[b]), w[:, I[b]] + a * k) for b, k in to]
    def trunk(neck):
        t = lambda j, h: smooth(at[j][1] / TALL - .5 - h, at[j][1] / TALL - .5 + h, y); a, b_, c_ = t('spine_01', .034), t('spine_02', .034), t('spine_03', .036); nk = neck * smooth(.276, .304, y + .30 * z); hd = smooth(.305, .332, y + .6 * np.maximum(z, 0))
        for b, v in (('pelvis', 1 - a), ('spine_01', a * (1 - b_)), ('spine_02', b_ * (1 - c_)), ('spine_03', c_ * (1 - nk)), ('neck_01', nk * (1 - hd)), ('Head', nk * hd)): w[:, I[b]] = v
    if name in ('body', 'top', 'strap', 'trousers', 'buckle'): trunk(1 if name == 'body' else .25 if name == 'strap' else 0)
    if name == 'body':          # what the kit says about her face
        o = own[ids]; h = w[:, I['Head']].copy(); isf = new_v[ids]; h = np.where(isf & (y > .300), 1, h); w[isf & (y > .300)] = 0; w[:, I['Head']] = h
        for j, b in enumerate(NB):
            if b != 'Head': w[:, I[b]] += h * o[:, j]; w[:, I['Head']] -= h * o[:, j]
    if name == 'top':
        for s, me in side:
            a = smooth(-.020, .024, (ax - .084) * .986 - (y - .167) * .165) * np.where(y < .172, smooth(.088, .101, ax), 1) * (y > .03); give(me & (y > .17), .45 * smooth(.045, .095, ax) * smooth(.19, .25, y) * (1 - a), [('clavicle_' + s, 1)]); give(me, a, [('upperarm_' + s, 1)]); el = at['lowerarm_' + s]; d = unit(unit(el - at['upperarm_' + s]) + unit(at['hand_' + s] - el)); k1 = a * .8 * smooth(-.010, .060, (Q - el) @ d); give(me & (a > 0), k1, [('lowerarm_' + s, 1)])
    if name in ('arms', 'glove'):
        for s, me in side:
            sh, el, ha = at['upperarm_' + s], at['lowerarm_' + s], at['hand_' + s]; d = unit(unit(el - sh) + unit(ha - el)); k1 = smooth(-.045, .045, (Q - el) @ d); k2 = smooth(-.028, .026, (Q - ha) @ unit(ha - el)); w[me, I['upperarm_' + s]] = (1 - k1)[me]; w[me, I['lowerarm_' + s]] = (k1 * (1 - k2))[me]; w[me, I['hand_' + s]] = (k1 * k2)[me]
            if name == 'arms' and s == 'l': continue
            tree, dist, first = HAND[s]; rows = np.where(me)[0]; nr = tree.query(Q[me])[1]
            for i, (f, Lf) in enumerate(LONG.items()):
                sel = first[nr] == i; r = rows[sel]; e_ = dist[nr][sel, i]; j1, j2, j3 = smooth(Lf[2] + .006, Lf[2] - .012, e_), smooth(Lf[1] + .007, Lf[1] - .007, e_), smooth(Lf[0] + .006, Lf[0] - .006, e_); w[r] *= (1 - j1)[:, None]
                for b, v in ((1, j1 * (1 - j2)), (2, j1 * j2 * (1 - j3)), (3, j1 * j2 * j3)): w[r, I[f'{f}_0{b}_{s}']] += v
    if name == 'trousers':
        r = 1 / (1 + np.exp(x / .009)); a = smooth(.045, -.045, y); w[:] *= (1 - a)[:, None]; w[:, I['thigh_l']] += a * (1 - r); w[:, I['thigh_r']] += a * r; kn = at['calf_l'][1] / TALL - .5
        for s in 'lr': k = smooth(kn + .036, kn - .036, y); t = w[:, I['thigh_' + s]].copy(); w[:, I['thigh_' + s]] = t * (1 - k); w[:, I['calf_' + s]] += t * k
    if name == 'boots':
        for s, me in side: k = smooth(-.405, -.452, y); f = smooth(.022, .050, z) * smooth(-.43, -.455, y); w[me, I['calf_' + s]] = (1 - k)[me]; w[me, I['foot_' + s]] = (k * (1 - f))[me]; w[me, I['ball_' + s]] = (k * f)[me]
    if name in ('top', 'buckle'):          # below her belt the leather hangs on its own bones
        a = smooth(.036, -.012, y) * (ax < .19) if name == 'top' else np.zeros(len(y)); an = np.arctan2(x, z - .002); c_ = np.cos(an); w[:] *= (1 - a)[:, None]
        for b, v in (('x_skirt_f', np.where(c_ > 0, c_ ** 2, 0)), ('x_skirt_b', np.where(c_ < 0, c_ ** 2, 0)), ('x_skirt_l', np.where(x > 0, 1 - c_ ** 2, 0)), ('x_skirt_r', np.where(x <= 0, 1 - c_ ** 2, 0))): w[:, I[b]] += a * v
    if name in ('hair', 'nail'): w[:] = 0; w[:, I['Head']] = 1
    if name in ('brows', 'eyes'):
        o = own[ids]; w[:] = 0
        for j, b in enumerate(NB): w[:, I[b]] += o[:, j]
    w = np.maximum(w, 0); K = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, K, 1); v[v < .01] = 0; bad = v.sum(1) < .5
    if bad.any(): print('!!', name, 'corners without a bone', bad.sum())
    v /= np.maximum(v.sum(1, keepdims=True), 1e-6); K[v == 0] = 0; return K.astype(np.uint8), v.astype(np.float32)
new_v = (own[:, [i for i, b in enumerate(NB) if b != 'Head']].sum(1) > 0) | (U[:, 1] > S / H)

# ---------------------------------------------------------------- write
PO, NO, UV, JN, WT, FA, RANGE = [], [], [], [], [], [], {}; o = i0 = 0
for k in ('body', 'eyes', 'brows', 'hair', 'nail', 'arms', 'glove', 'top', 'strap', 'buckle', 'trousers', 'boots'):
    f = F[tag == k]; ids, g = np.unique(f, return_inverse=True); a, v = follow(k, ids); PO.append(P[ids]); NO.append(unit(N[ids])); UV.append(U[ids]); JN.append(a); WT.append(v); FA.append(g.reshape(-1, 3) + o); o += len(ids); RANGE[k] = [i0, len(f) * 3]; i0 += len(f) * 3
print({k: v[1] // 3 for k, v in RANGE.items()}, 'all', i0 // 3); chunks, vw, accs = [], [], []; pos = 0
def put(a, typ, comp, mm=False):
    global pos; a = np.ascontiguousarray(a); r = a.tobytes(); r += b'\0' * (-len(r) % 4); vw.append(dict(buffer=0, byteOffset=pos, byteLength=len(r))); pos += len(r); chunks.append(r); d = dict(bufferView=len(vw) - 1, componentType=comp, count=len(a), type=typ); mm and d.update(min=a.min(0).tolist(), max=a.max(0).tolist()); accs.append(d); return len(accs) - 1
f4 = lambda l: np.vstack(l).astype('<f4'); prim = dict(attributes=dict(POSITION=put(f4(PO), 'VEC3', 5126, True), NORMAL=put(f4(NO), 'VEC3', 5126), TEXCOORD_0=put(f4(UV), 'VEC2', 5126), JOINTS_0=put(np.vstack(JN), 'VEC4', 5121), WEIGHTS_0=put(f4(WT), 'VEC4', 5126)), indices=put(np.vstack(FA).astype('<u4').reshape(-1), 'SCALAR', 5125), material=0)
ibm = put(np.stack([np.linalg.inv(W[b]).T for b in names]).astype('<f4').reshape(-1, 16), 'MAT4', 5126); nodes = [dict(name='person', children=[1, len(names) + 1], extras=dict(tall=1))]
for b in names:
    L = W[b] if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]; d = dict(name=b, translation=[float(v) for v in L[:3, 3]], rotation=Ro.from_matrix(L[:3, :3]).as_quat().tolist()); ch = [i + 1 for i, k in enumerate(names) if PAR[k] == b]
    if ch: d['children'] = ch
    if b == 'pelvis': d['extras'] = dict(hips=round(float(HIPS), 4))
    nodes.append(d)
nodes.append(dict(name='tess', mesh=0, skin=0, extras=dict(wear=RANGE))); g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=nodes, meshes=[dict(name='tess', primitives=[prim])], skins=[dict(joints=list(range(1, len(names) + 1)), inverseBindMatrices=ibm, skeleton=1)], materials=[dict(name='cloth', doubleSided=True)], accessors=accs, bufferViews=vw, buffers=[dict(byteLength=pos)])
js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); bn = b''.join(chunks); (RAW / 'tess.glb').write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bn)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bn), b'BIN\0') + bn)
