"""THE NEW MINNOW (switch `newMinnow`), step 1 of 2: python3 tools/blender-heroes/minnow/build.py <minnow_meshy.glb> <work folder>
Takes the owner's Meshy model apart, gives her real eyes, lids, brows and a mouth that opens (face.py, paint.py), trims the thin loose hair, mends the paint, makes the shell bracelet,
slims everything and lays it on one new picture of 2048. Step 2: tools/blender-heroes/rig/minnow.py (bones, skin, moves).
Needs bpy, numpy, scipy, Pillow, opencv-python-headless, trimesh, embreex, xatlas, matplotlib."""
import sys, json
from pathlib import Path
import numpy as np, cv2, bpy, xatlas
from PIL import Image
from scipy.spatial import cKDTree
sys.path.insert(0, str(Path(__file__).resolve().parent))
from mesh import *
import face as Fa, paint as Pa

PARTS = ['skin', 'eyes', 'mouth', 'brows', 'lash', 'hair', 'dress', 'arms', 'legs', 'shoes', 'bow', 'cord', 'shells']
SIZE = 2048
# how many triangles each may keep, and how fine its picture is (dots a unit: she is 1 unit tall)
GOAL = dict(skin=9400, hair=10400, dress=6000, arms=2700, legs=420, shoes=620, bow=1000)
FINE = dict(skin=2900, eyes=9000, mouth=2400, brows=8000, lash=2500, hair=2700, dress=1180, arms=2000, legs=800, shoes=1500, bow=1900, cord=2200, shells=3000); FACE_FINE = 9000
raw = Raw(sys.argv[1]); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True); piece = lambda *s: weld(raw.v, raw.f[np.isin(raw.shell, s)], 5)
P = {}          # part -> dict(v, f, and numbers for every corner that the skeleton needs)


def slim(v, f, goal, keep=None):
    """Blender's own slimming. keep = 0 .. 1 for every corner: how much it is spared"""
    if len(f) <= goal: return v, f
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.from_pydata((v * 100).tolist(), [], f.tolist()); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    lo, hi = 0., 1.; m = ob.modifiers.new('d', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.use_collapse_triangulate = True
    if keep is not None:
        g = ob.vertex_groups.new(name='k')
        for i, k in enumerate(keep): g.add([i], float(1 - k), 'REPLACE')
        m.vertex_group = 'k'; m.vertex_group_factor = 1
    for _ in range(9):
        m.ratio = (lo + hi) / 2; n = len(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons); lo, hi = (m.ratio, hi) if n < goal else (lo, m.ratio)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; V = np.array([x.co[:] for x in e.vertices]) / 100; F = np.array([p.vertices[:] for p in e.polygons]); return tidy(V, F)


def seen(v, f, world, n=90, worst=False):
    """how much of each triangle's sky is free, on its better side"""
    k = np.arange(n) + .5; a = np.arccos(1 - 2 * k / n); b = np.pi * (1 + 5 ** .5) * k; D = np.c_[np.cos(b) * np.sin(a), np.cos(a), np.sin(b) * np.sin(a)]; c = v[f].mean(1); no = unit(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])); best = np.zeros(len(f)); least = np.full(len(f), 9.)
    for s in (1, -1):
        o = c + no * s * 2e-4; free = np.zeros(len(f))
        for d in D: face_ = (no @ d) * s > .05; T = world.hit(o[face_], d)[1]; free[face_] += T < 0
        best = np.maximum(best, free / (n / 2)); least = np.minimum(least, free / (n / 2))
    return least if worst else best


# ---------------------------------------------------------------- her head
v, f = piece(6); rays = Rays(v, f); eyes = []
for s in (-1, 1): v, f, lid, E = Fa.eye(v, f, rays, s); eyes.append((lid, E))
v, f, low, inside = Fa.mouth(v, f, rays); lids = [np.r_[l, np.zeros(len(v) - len(l))] for l, _ in eyes]
for r in rings(f):          # tiny tears at the corners of her mouth
    if 3 <= len(r) <= 13 and v[r].mean(0)[2] > .07: v = np.vstack([v, v[r].mean(0)]); c = len(v) - 1; f = np.vstack([f, toward(v, np.array([[r[i], r[(i + 1) % len(r)], c] for i in range(len(r))]), np.array([0, 0, 1.]))]); low = np.r_[low, low[r].mean().round()]; lids = [np.r_[l, 0] for l in lids]
line_ = [E['line'] for _, E in eyes]; de = np.minimum(*[Fa.outside(v[:, :2], l) for l in line_]); dm = np.abs(v[:, 1] - Fa.MOUTH(v[:, 0])) + np.maximum(0, np.abs(v[:, 0]) - Fa.WIDE)
n = normals(v, f); band = (v[:, 2] > .06) & (((dm < .007) & (dm > .0005)) | (de > .002) & (de < .012)); n[band] = soft_normals(v, f, band, .0018)[band]; light = (cKDTree(v), n, v)
# what lies under the hair and never sees the sky goes; the face stays as fine as it is
hair_v, hair_f = piece(5); near4 = raw.f[raw.shell == 4]; mid = raw.v[hair_f].mean(1) if False else hair_v[hair_f].mean(1); hair_f = hair_f[~((mid[:, 2] > .030) & (mid[:, 1] < .3995))]
c = hair_v[hair_f].mean(1); edge_ = np.linalg.norm(hair_v[hair_f] - np.roll(hair_v[hair_f], 1, 1), axis=2).max(1); thread = (seen(hair_v, hair_f, Rays(np.vstack([hair_v, v]), np.vstack([hair_f, f + len(hair_v)])), 90, True) > .09) & (c[:, 1] > .385) & (c[:, 2] > .02)
# a thread of hair that stands free on both sides flickers from far away
hair_f = hair_f[~thread]; part_ = shells(hair_v, hair_f); few = np.bincount(part_)[part_] < 90; print('free threads', thread.sum(), 'crumbs', few.sum()); hair_f = hair_f[~few]; low_ = (hair_v[:, 2] > .030) & (hair_v[:, 1] < .4035) & (hair_v[:, 1] > .385); hair_v[low_, 1] = .4035 - (.4035 - hair_v[low_, 1]) * .25
s4 = near4[raw.v[near4].mean(1)[:, 1] > .430]; sv, sf = weld(raw.v, s4, 5); o = len(hair_v); hair_v, hair_f = np.vstack([hair_v, sv]), np.vstack([hair_f, sf + o]); dv, df = piece(1)
world = Rays(np.vstack([v, hair_v, dv]), np.vstack([f, hair_f + len(v), df + len(v) + len(hair_v)])); free = seen(v, f, world); c = v[f].mean(1); gone = (free < .015) & ((c[:, 1] > .405) | (c[:, 1] < .29)) & (c[:, 2] < .09); print('scalp nobody sees', gone.sum()); f = f[~gone]
free_v = np.zeros(len(v)); np.maximum.at(free_v, f.ravel(), np.repeat(free[~gone], 3))
face_zone = smooth(.040, .060, v[:, 2]) * smooth(.318, .335, v[:, 1]) * smooth(.445, .425, v[:, 1]); keep = np.clip(.30 * face_zone + .9 * (de < .0068) * (v[:, 2] > .05) + .9 * (dm < .006) * (v[:, 2] > .07) + .25 * (np.abs(v[:, 0]) > .050) * (v[:, 1] < .42) * (v[:, 1] > .36), 0, 1); keep = np.where(keep > .85, 1, keep) * np.where(free_v < .05, .2, 1)
lidv = np.stack(lids + [low], 1); tr = cKDTree(v); sv_, sf_ = slim(*tidy(v, f), GOAL['skin'], keep[np.unique(f)]); d, i = tr.query(sv_, k=3); w = 1 / (d + 1e-7); w /= w.sum(1, keepdims=True); near_low = lidv[i[:, 0], 2]
P['skin'] = dict(v=sv_, f=sf_, n=unit((n[i] * w[..., None]).sum(1)), lid=(lidv[i][..., :2] * w[..., None]).sum(1), low=near_low)
# eyeballs, the inside of her mouth, brows
bs = [Fa.ball(E['C'], s) for (_, E), s in zip(eyes, (-1, 1))]; P['eyes'] = dict(v=np.vstack([b[0] for b in bs]), f=np.vstack([b[1] + k * len(bs[0][0]) for k, b in enumerate(bs)]), side=np.repeat([0, 1], len(bs[0][0]))); P['eyes']['n'] = unit(P['eyes']['v'] - np.repeat([E['C'] for _, E in eyes], len(bs[0][0]), 0))
P['mouth'] = dict(v=inside['v'], f=inside['f'], kind=inside['part'], follow=inside['follow']); P['mouth']['n'] = normals(inside['v'], inside['f'])
fr = Rays(*piece(6)); T_ = np.linspace(0, 1, 13); B = Pa.BROW; up_ = np.array([(226, 557), (246, 535), (290, 511), (360, 494), (430, 496), (500, 511), (560, 531), (604, 553), (627, 584)], float); dn_ = np.array([(228, 560), (246, 554), (290, 549), (350, 551), (420, 563), (480, 577), (540, 595), (590, 613), (622, 613)], float); V, F = [], []
def along(p): s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; s /= s[-1]; return np.stack([np.interp(T_, s, p[:, k]) for k in (0, 1)], 1)
for sd in (-1, 1):
    a, b = along(up_), along(dn_); m_ = (a + b) / 2; g_ = np.interp(T_, [0, .88, .96, 1], [1, 1, .80, .42])[:, None]; a, b = m_ + (a - m_) * g_, m_ + (b - m_) * g_; o = sum(len(x) for x in V); R = []
    for k, h in zip((-.06, .12, .38, .66, .90, 1.06), (-.0012, .0006, .0013, .0014, .0006, -.0012)): q = Fa.U(a + (b - a) * k) * [-sd, 1]; z = fr.front(q[:, 0], q[:, 1]); z = np.convolve(np.pad(z, 2, 'edge'), np.ones(5) / 5, 'valid'); R.append(np.c_[q, z + h * np.sin(np.pi * np.clip(T_ * .9 + .07, 0, 1)) ** .35 if h > 0 else z + h])
    V.append(np.vstack(R)); m = len(T_)
    for j in range(5): x = o + j * m + np.arange(m); F += [np.c_[x[:-1], x[1:], x[:-1] + m], np.c_[x[1:], x[1:] + m, x[:-1] + m]]
V = np.vstack(V); F = toward(V, np.vstack(F), np.array([0, 0, 1.])); P['brows'] = dict(v=V, f=F, n=normals(V, F), side=np.repeat([0, 1], len(V) // 2))

V = np.vstack([E['lash'] for _, E in eyes]); o = len(eyes[0][1]['lash']); F = np.vstack([eyes[0][1]['lash_f'], eyes[1][1]['lash_f'] + o]); P['lash'] = dict(v=V, f=F, n=unit(V - np.repeat([E['C'] for _, E in eyes], [len(E['lash']) for _, E in eyes], 0)), k=np.concatenate([E['lash_k'] for _, E in eyes]), side=np.repeat([0, 1], [len(E['lash']) for _, E in eyes]))

# ---------------------------------------------------------------- hair: the thin loose strands are gone; what nobody can see inside goes too
world = Rays(np.vstack([v, hair_v]), np.vstack([f, hair_f + len(v)])); free = seen(hair_v, hair_f, world); c = hair_v[hair_f].mean(1); gone = (free < .012) & (c[:, 1] > .375); print('hair nobody sees', gone.sum(), 'of', len(gone)); hf = hair_f[~gone]; hn = normals(hair_v, hair_f); hv, hf = tidy(hair_v, hf)
fv = np.zeros(len(hair_v)); np.maximum.at(fv, hair_f.ravel(), np.repeat(free, 3)); fv = fv[np.unique(hair_f[~gone])]; a, b = slim(hv, hf, GOAL['hair'], np.clip(.30 * smooth(.1, .4, fv) + .25 * (hv[:, 2] > .02), 0, .9)); d, i = cKDTree(hair_v).query(a, k=1); q = normals(a, b); P['hair'] = dict(v=a, f=b, free=seen(a, b, Rays(np.vstack([a, v, dv]), np.vstack([b, f + len(a), df + len(a) + len(v)]))), n=unit(hn[i] + .35 * q * np.sign((hn[i] * q).sum(1, keepdims=True))))
# ---------------------------------------------------------------- the rest of her
def plain(name, shells_, keep=None):
    v, f = piece(*shells_); n = normals(v, f); a, b = slim(v, f, GOAL[name], None if keep is None else keep(v)); d, i = cKDTree(v).query(a, k=3); w = 1 / (d + 1e-7); P[name] = dict(v=a, f=b, n=unit((n[i] * w[..., None]).sum(1)))
def thin_legs():
    """nobody sees her legs above the knee: what is under the skirt is short and slim, so cloth has room"""
    p = P['legs']; v, f = p['v'], p['f']; f = f[v[f].mean(1)[:, 1] < -.115]; u, i = np.unique(f, return_inverse=True); v = v[u]; n = p['n'][u]; mid = np.c_[np.interp(-v[:, 1], [.06, .21, .24, .27, .33, .42], [.062, .071, .079, .085, .089, .097]) * np.sign(v[:, 0]), v[:, 1], np.interp(-v[:, 1], [.06, .21, .24, .27, .33, .42], [.025, .013, .006, -.008, -.015, -.011])]
    k = np.interp(-v[:, 1], [.12, .24, .33], [.66, .82, 1]); p.update(v=mid + (v - mid) * k[:, None], f=i.reshape(-1, 3), n=n)
plain('dress', (1,), lambda v: np.clip(.45 * (v[:, 1] > .13) + .35 * (v[:, 1] < -.325), 0, 1)); plain('arms', (0, 22), lambda v: .55 * (v[:, 1] < .035)); plain('legs', (3, 17), lambda v: .8 * (v[:, 1] < -.30)); thin_legs(); plain('shoes', (2, 21)); plain('bow', (11, 13, 14, 15, 16))
# the bracelet: a twisted cord and seven scallops, a big one on the back of her wrist. A piece of its own (bone x_bracelet), it can be switched off
WR, WA = np.array([.2022, .0500, .0348]), unit(np.array([.0185, -.0329, .0139])); arm = Rays(*piece(22)); X = unit(np.cross(WA, [0, 0, 1.])); Y = np.cross(WA, X); N = 30; an = np.arange(N) * 2 * np.pi / N; dirs = np.cos(an)[:, None] * X + np.sin(an)[:, None] * Y; far = np.linalg.norm(arm.hit(np.repeat(WR[None], N, 0) + dirs * .06, -dirs)[0] - WR, axis=1); far = np.convolve(np.r_[far[-2:], far, far[:2]], np.ones(5) / 5, 'valid')
V, F = [], []
for k in (0, np.pi):
    o = sum(len(x) for x in V); tw = an * 9 + k; mid = WR + dirs * (far + .0030 + .0015 * np.cos(tw))[:, None] + WA * (.0023 * np.sin(tw))[:, None]; t = unit(np.roll(mid, -1, 0) - np.roll(mid, 1, 0)); s = unit(np.cross(t, WA)); u = np.cross(s, t); V.append(np.concatenate([mid + .0026 * (s * np.cos(a) + u * np.sin(a)) for a in np.arange(5) * 2 * np.pi / 5]))
    for j in range(5):
        for i in range(N): a, b = o + j * N + i, o + j * N + (i + 1) % N; c, e = o + (j + 1) % 5 * N + i, o + (j + 1) % 5 * N + (i + 1) % N; F += [[a, b, c], [b, e, c]]
V = np.vstack(V); F = np.array(F); cen = V[F].mean(1); F = toward(V, F, cen - (WR + unit(cen - WR - ((cen - WR) @ WA)[:, None] * WA) * (far.mean() + .0022))); P['cord'] = dict(v=V, f=F, n=normals(V, F))
V, F, tone, ribs = [], [], [], []; back = np.argmax(dirs @ np.array([.75, .3, .15]))          # the side of her wrist that looks away from her body
for q in range(7):
    a = an[back] + 2 * np.pi * q / 7; d = np.cos(a) * X + np.sin(a) * Y; r = np.interp(a % (2 * np.pi), np.r_[an, 2 * np.pi], np.r_[far, far[0]]); big = (.0200, .0150, .0160, .0140, .0140, .0160, .0150)[q]; s = np.cross(WA, d); o = sum(len(x) for x in V); base = WR + d * (r + .0046) - WA * big * .62; rib = 11; rows = [(0, 0)]
    pts = [base + d * .0006]
    for rr, hh in ((.38, .30), (.72, .36), (1.0, .10)):          # a fan: ribs run from its foot to its rim, domed
        for i in range(rib): w = (i / (rib - 1) * 2 - 1); g = w * 1.12; wave = 1 + .055 * (i % 2 == 0) * (rr > .9); up = np.cos(g) * rr * wave; pts.append(base + (WA * up * 1.45 + s * np.sin(g) * rr * wave) * big + d * big * (hh * (1 - .55 * w * w) + (.05 if i % 2 == 0 else -.03) * rr))
    for j in range(3): pass
    fl = [[0, 1 + i, 2 + i] for i in range(rib - 1)]
    for j in range(2):
        for i in range(rib - 1): a_, b_ = 1 + j * rib + i, 2 + j * rib + i; fl += [[a_, a_ + rib, b_], [b_, a_ + rib, b_ + rib]]
    # its underside, so it isn't paper
    under = len(pts); pts.append(base - d * .0012); rim = [1 + 2 * rib + i for i in range(rib)]; fl2 = [[under, rim[i + 1], rim[i]] for i in range(rib - 1)] + [[under, rim[0], 1], [under, 1, 0], [under, 1 + rib - 1, rim[-1]], [under, 0, rib]]
    pv = np.array(pts); fa = np.vstack([toward(pv, np.array(fl), d), toward(pv, np.array(fl2), -d)]); V.append(pv); F.append(fa + o); tone += [q] * len(pv); ribs += [0] + [i % 2 for _ in range(3) for i in range(rib)] + [1]
V, F = np.vstack(V), np.vstack(F); P['shells'] = dict(v=V, f=F, n=normals(V, F), which=np.array(tone), rib=np.array(ribs, float))
for k, p in P.items(): print(k, len(p['f']), end='  ')
print('\nall', sum(len(p['f']) for p in P.values())); np.savez(OUT / 'mesh.npz', **{f'{k}.{a}': b for k, p in P.items() for a, b in p.items()}, eye_c=np.array([E['C'] for _, E in eyes]), eye_turn=np.array([E['turn'] for _, E in eyes]), wrist=WR, wrist_axis=WA)

np.savez(OUT / 'face.npz', **dict(zip(('skin', 'brow', 'deep'), Pa.face(raw)))); e, i = Pa.eyeball(); np.savez(OUT / 'eye.npz', e=e, i=i)
import bake; bake.main(raw, P, OUT, SIZE, FINE, FACE_FINE, [E['C'] for _, E in eyes])
