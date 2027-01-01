"""NOLAN, the new one (switch `newNolan`): python3 tools/blender-heroes/rig/nolan2.py <folder with low1.npz, masks.npz, n_color.png> [out.glb]
The folder is on the branch originals, heroes/nolan/part2/, with the scripts that made it out of the owner's Meshy model (nolan_meshy_locked.glb):
fingers cut apart, slimmed to about 30,000 triangles, the cream streak, the knot, the navy collar, warmer skin, calm boots.
The same bones as nolan.py: the heroes' 52, x_hair0 the knot, x_hair1 to 3 the right lock, the cream lock and the curl on his forehead,
x_collar, and x_lantern, the empty spot on his left hip. Then nolan2_face.py gives him his face (assets/models/hero_nolan2.glb), and twohands.py, dualwield.py, stances.py and runs.py, each with heroNolan2.
Needs bpy, numpy, scipy, Pillow."""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
import rig
from glb import write, ROOT
from heroes import smooth, ring, ride, share
from nolan import frame, his
from nolan2_hair import hair_maps

H = 1.83; OUT = ROOT / 'assets/models/hero_nolan2_plain.glb'; HAIR = ['x_hair0', 'x_hair1', 'x_hair2', 'x_hair3']
FOLD = (.298, .332)                       # between these heights the collar hands over from his chest to its own joint
LANTERN = (.104, .045, .004)              # beside his left hip
# where a loose piece turns and where it points, in model units (1 tall, soles at -.5): knot, right lock, cream lock, forehead curl
PIVOT = [((0, .400, -.063), (0, .368, -.076)), ((-.030, .470, .020), (-.062, .455, .022)), ((.020, .472, .030), (.052, .440, .040)), ((-.012, .468, .036), (.004, .436, .054))]
FINGERS = ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb')


def load(folder):
    folder = Path(folder); l = np.load(folder / 'low1.npz'); v, n, uv, t, part = l['v'] - [0, .5, 0], l['n'], l['uv'], l['t'], l['part']
    u, inv = np.unique(np.round(v, 6), axis=0, return_inverse=True); inv = inv.ravel(); k = np.zeros(len(u)); np.add.at(k, inv, 1)
    tex = Image.open(folder / 'n_color.png').convert('RGB'); a = np.asarray(tex, float) / 255; S = len(a); p = np.clip((uv * S).astype(int), 0, S - 1)
    def per(values): o = np.zeros((len(u),) + values.shape[1:]); np.add.at(o, inv, values); return o / (k[:, None] if values.ndim > 1 else k)
    strand = np.zeros(len(u), bool); strand[inv[t[part == 2]].ravel()] = True                  # the raised strands of the streak: they sit on his skull
    M = np.load(folder / 'masks.npz')['m']; MS = len(M); q = np.clip((uv * MS).astype(int), 0, MS - 1); marks = {nm: per(M[q[:, 1], q[:, 0], i].astype(float)) for i, nm in enumerate(('blue', 'rope', 'brass', 'lining', 'hair', 'cream', 'navy'))}
    knot = np.zeros(len(u), bool); knot[inv[t[part == 1]].ravel()] = True
    return dict(v=v, n=n, uv=uv, t=t, u=u, inv=inv, T=inv[t], tex=tex, color=per(a[p[:, 1], p[:, 0]]), knot=knot, strand=strand, masks=M, **marks)


def skin(m, names, P):
    u, T = m['u'], m['T']; v = (u + [0, .5, 0]) * H; x, y, z = u.T; ax = np.abs(x); I = names.index; E = np.eye(len(names)); A = ring(m); c = m['color']; knot = m['knot']
    F = T[~knot[T[:, 0]]]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; keep = np.unique(F); new = np.full(len(v), -1); new[keep] = np.arange(len(keep))
    W = np.zeros((len(v), len(names))); W[keep] = rig.heat(v[keep], new[F], names, P); good = np.where(W.sum(1) > .5)[0]; lost = (W.sum(1) < .5) & ~knot; print('heat missed', int(lost.sum()))
    if lost.any(): ride(W, u, np.where(lost)[0], good)
    lum = c @ [.299, .587, .114]; skinlike = (c[:, 0] - c[:, 1] > .09) & (c[:, 0] - c[:, 2] > .14) & (c[:, 0] > .5) & ~(m['lining'] > .4); brown = (lum < .42) & (c[:, 0] >= c[:, 2] - .01)
    r = np.hypot(x, z + .012)
    # ---------- the high collar: one piece with his chest; its own joint leans it when his head leans ----------
    cloth = (m['navy'] > .4) | (m['lining'] > .4) | (m['rope'] > .4) | (m['blue'] > .4)
    face = (z > .018) & (ax < .040) & (y > .335)
    collar = (y > .285) & (y < .366) & ~knot & ~face & (cloth & (r > .030) | (r > .052) & ~skinlike & ~brown)
    # ---------- head, neck and hair ----------
    head = (y > .315) & ~collar & (ax < .11) & ~knot & ~(cloth & (y < .37))
    t = smooth(.330, .372, y) * head; W = W * (1 - t[:, None]) + E[I('Head')] * t[:, None]
    hang = head & brown & (y < .385) & (z < -.015); k = smooth(.335, .385, y)[:, None]; W = np.where(hang[:, None], E[I('Neck')] * (1 - k) + E[I('Head')] * k, W)
    W[head & (y > .385)] = E[I('Head')]; W[knot] = E[I('Head')]; W[collar] = E[I('Spine2')]
    # no cloth of the coat ever follows his head
    lay = cloth & (y > .27) & (y < .37) & ~collar & ~head; W[np.ix_(lay, [I('Neck'), I('Head')])] = 0; W[lay, I('Spine2')] += 1e-3
    # ---------- the coat: an open front hangs from the chest; at the arm holes it stays with the chest a little ----------
    arms = [I('LeftArm'), I('RightArm')]; vest = (y > .11) & (y < .285) & (ax < .094); part = W[:, arms] * np.where(vest, .35, 1)[:, None]; W[:, I('Spine2')] += (W[:, arms] - part).sum(1); W[:, arms] = part
    hole = (cloth & ~skinlike) & (x < -.078) & (y > .170) & (y < .32); hole = hole | (A @ hole.astype(float) > .3) & (x < -.078) & (y > .170) & ~skinlike
    part = W[:, arms] * np.where(hole, .30, 1)[:, None]; moved = (W[:, arms] - part).sum(1); W[:, I('RightShoulder')] += .5 * moved; W[:, I('Spine2')] += .5 * moved; W[:, arms] = part
    trunk = (y > .095) & (y < .285) & (ax < .106) & ~((x < -.098) & skinlike); share(W, u, trunk, .026, 5)          # coat and shirt lie on each other: they move as one
    legs = [I('LeftUpLeg'), I('RightUpLeg')]; hem = (y > .06) & (y < .17) & (ax < .125); part = W[:, legs] * np.where(hem, .06, 1)[:, None]; W[:, I('Hips')] += (W[:, legs] - part).sum(1); W[:, legs] = part
    for s in ('Left', 'Right'):          # sleeve and arm, cuff and elbow, wraps and forearm bend as one
        on = (x > 0) == (s == 'Left'); share(W, u, on & (ax > .116) & (y > .040) & (y < .215) & ~hole, .018, 3)
        arm = on & (ax > .112) & (y > .03) & (y < .24); wrong = [i for i, n in enumerate(names) if not n.startswith(s) and not n.startswith('Spine')]; W[np.ix_(arm, wrong)] = 0
    d = rig_near(u, hole); near = (x < -.075) & (y > .16) & (y < .32) & ~collar & (d < .030); share(W, u, near, .022, 6)
    # ---------- pants: seat and belt belong to the hips, the legs begin below ----------
    pants = (y < .11) & (ax < .125) & (y > -.30) & ~skinlike; k = smooth(-.060, .060, y); part = W[:, legs] * np.where(pants & (ax < .13), 1 - .85 * k, 1)[:, None]; W[:, I('Hips')] += (W[:, legs] - part).sum(1); W[:, legs] = part
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); fingers = (ax > .17) & (y < .030); still = fingers | (y > .29) & (collar | head) | knot | near
    for _ in range(3): W2 = A @ W; W[~still] = .5 * W[~still] + .5 * W2[~still]
    # boots: the shaft and its big cuff are stiff leather, they bend only at the ankle
    for s in ('Left', 'Right'):
        on = (x > 0) == (s == 'Left'); k = smooth(-.270, -.300, y)[:, None]; leg = on & (y < -.235) & (y > -.420); W = np.where(leg[:, None], W * (1 - k) + E[I(s + 'Leg')] * k, W)
        foot = on & (y < -.420); wrong = [i for i, n in enumerate(names) if n not in (s + 'Leg', s + 'Foot', s + 'ToeBase')]; W[np.ix_(foot, wrong)] = 0
    own_fingers(u, W, names, P)
    return W / np.maximum(W.sum(1, keepdims=True), 1e-9), dict(collar=collar, head=head, cloth=cloth)


def rig_near(u, mask):
    from scipy.spatial import cKDTree
    return cKDTree(u[mask]).query(u)[0] if mask.any() else np.full(len(u), 9.)


def own_fingers(u, W, names, P):
    """a finger follows only its own three bones (and the hand at its root): they were cut apart, nothing may pull on the neighbor"""
    v = (u + [0, .5, 0]) * H
    for s, sign in (('Left', 1), ('Right', -1)):
        h = s + 'Hand'; dist = []
        for f in FINGERS:
            best = np.full(len(u), 9.)
            for i in (1, 2, 3):
                a, b = np.array(P[f'{h}{f}{i}']), np.array(P[f'{h}{f}{i + 1}']); ab = b - a; t = np.clip((v - a) @ ab / (ab @ ab), 0, 1); best = np.minimum(best, np.linalg.norm(v - a - t[:, None] * ab, axis=1))
            dist.append(best)
        dist = np.stack(dist, 1); lab = dist.argmin(1); hand = (u[:, 0] * sign > .17) & (u[:, 1] < .045) & (u[:, 1] > -.10)
        tip = hand & (u[:, 1] < -.018) & (dist.min(1) < .030)
        for k, f in enumerate(FINGERS):
            other = [names.index(f'{h}{g}{i}') for g in FINGERS if g != f for i in (1, 2, 3)]
            mine = [names.index(f'{h}{f}{i}') for i in (1, 2, 3)]
            sel = np.where(tip & (lab == k))[0]
            if not len(sel): continue
            W[np.ix_(sel, other)] = 0
            # along the finger: hand -> first -> second -> third bone, each joint handed over smoothly
            pts = [np.array(P[f'{h}{f}{i}']) for i in (1, 2, 3, 4)]; along = np.zeros(len(sel)); best = np.full(len(sel), 9.); acc = 0
            for i in range(3):
                a, b = pts[i], pts[i + 1]; L = np.linalg.norm(b - a); ab = (b - a) / L; q = (v[sel] - a) @ ab; cl = np.clip(q, 0 if i else -L, L); d = np.linalg.norm(v[sel] - a - cl[:, None] * ab, axis=1); better = d < best; best[better] = d[better]; along[better] = acc + cl[better]; acc += L
            L1 = np.linalg.norm(pts[1] - pts[0]); L2 = np.linalg.norm(pts[2] - pts[1]); soft = .006
            s0 = smooth(-soft, soft, along); s1 = smooth(L1 - soft, L1 + soft, along); s2 = smooth(L1 + L2 - soft * .8, L1 + L2 + soft * .8, along)
            W[sel] = 0; W[sel, names.index(h)] = 1 - s0; W[sel, mine[0]] = s0 * (1 - s1); W[sel, mine[1]] = s1 * (1 - s2); W[sel, mine[2]] = s2
        print(s, 'finger corners', [int((tip & (lab == k)).sum()) for k in range(5)])


def loose(m, W, names, rest, info):
    """joints for the knot and the loose pieces in front, the collar, and the empty one for the lantern"""
    u = m['u']; x, y, z = u.T; W = np.hstack([W, np.zeros((len(W), len(HAIR) + 1))]); R, parent = {}, {}; at = len(names); base = names.index('Head')
    front = (z > .004) & (y > .415) & info['head']; cream = m['cream'] > .4
    who = [m['knot'], front & (x < -.030), front & cream & (x > .016), front & ~cream & (x > -.022) & (x < .012) & (z > .034) & (y < .468)]
    for i, (a, b) in enumerate(PIVOT):
        M = np.eye(4); M[:3, :3] = frame(a, b); M[:3, 3] = (np.array(a) + [0, .5, 0]) * H; R[HAIR[i]] = M; parent[HAIR[i]] = 'Head'
        g = who[i] & ~m['strand']; way = np.array(b, float) - a; L = np.linalg.norm(way); q = (u - a) @ (way / L); k = np.ones(len(u)) if i == 0 else smooth(.004, L * .95, q);
        W[g, at + i] = k[g] * W[g, base]; W[g, base] *= (1 - k)[g]
        print(HAIR[i], int(g.sum()), 'corners')
    # the collar leans the way his head leans, but doesn't turn with it (js/looks/flow.js, `collar`): it hinges where it is sewn on
    k = smooth(*FOLD, y + .10 * (z + .02)) * info['collar']; W = np.hstack([W * (1 - k)[:, None], k[:, None]]); M = np.eye(4); M[:3, 3] = rest['Neck'][:3, 3]; R['x_collar'] = M; parent['x_collar'] = 'Spine2'
    M = np.eye(4); M[:3, 3] = (np.array(LANTERN) + [0, .5, 0]) * H; R['x_lantern'] = M; parent['x_lantern'] = 'Hips'
    return W, HAIR + ['x_lantern', 'x_collar'], parent, R


def maps(m, out, size=1024):
    """what can be recolored: .dye.png (red = blue cloth and collar, green = rope, blue = brass) and .hair.png (red = hair, green = the cream streak, blue = the gold lining)"""
    from scipy import ndimage
    M = m['masks']; im = np.asarray(m['tex'].resize((size, size), Image.LANCZOS), float) / 255; lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4); lum = lin @ [.2126, .7152, .0722]; soft = lin @ [.299, .587, .114]
    step = len(M) // size; small = np.stack([M[..., i].reshape(size, step, size, step).mean((1, 3)) for i in range(7)], -1)
    blue, rope, brass, gold, brown, cream, navy = (small[..., i] for i in range(7)); main = np.maximum(blue, navy); brown = brown * (1 - cream)
    clean = lambda k: ndimage.binary_closing(ndimage.binary_opening(k > .5, iterations=1), iterations=1); main, gold, brown, cream = clean(main), clean(gold), clean(brown), clean(cream); rope, brass = rope > .5, brass > .5
    fine = lambda k: np.uint8(np.clip(ndimage.gaussian_filter(k.astype(float), .7), 0, 1) * 255); hexa = lambda k: '#%02x%02x%02x' % tuple(int(round(q * 255)) for q in im[k].mean(0)); of = lambda k: dict(lum=round(float(lum[k].mean()), 5), share=round(float(k.mean()), 3), color=hexa(k))
    base = str(out)[:-4]; Image.fromarray(np.stack([fine(main), fine(rope), fine(brass)], -1)).save(base + '.dye.png', optimize=True); Image.fromarray(np.stack([fine(brown), fine(cream), fine(gold)], -1)).save(base + '.hair.png', optimize=True)
    zones = dict(main=of(main), trim=of(rope), metal=of(brass), lining=of(gold)); Path(base + '.dye.json').write_text(json.dumps(dict(model=Path(out).name, size=size, zones=zones, note='made by tools/blender-heroes/rig/nolan2.py; red = main, green = trim, blue = metal; the lining is the blue of the .hair.png'), indent=1) + '\n')
    Path(base + '.hair.json').write_text(json.dumps(dict(lum=round(float(soft[brown].mean()), 5), lum2=round(float(soft[cream].mean()), 5))) + '\n'); print('maps', {k: (q['share'], q['color']) for k, q in zones.items()}, 'hair', round(brown.mean(), 3), 'cream', round(cream.mean(), 3))


def main(folder, out):
    m = load(folder); names, parent, rest, P = rig.fit('nolan2'); W, info = skin(m, names, P); clips = his(names, parent, rest); W, n2, p2, r2 = loose(m, W, names, rest, info); J, w = rig.four(W); i = m['inv']
    mesh = dict(v=(m['v'] + [0, .5, 0]) * H, n=m['n'], uv=m['uv'], t=m['t'], J=J[i], W=w[i]); print('triangles', len(mesh['t']), 'height', round(float(mesh['v'][:, 1].max() - mesh['v'][:, 1].min()), 3))
    np.savez('/tmp/nolan2_rig.npz', W=W, u=m['u'], T=m['T'], **info, knot=m['knot'], color=m['color'])
    write(out, mesh, names + n2, {**parent, **p2}, {**rest, **r2}, clips, m['tex'], 'nolan', size=2048, quality=90)
    maps(m, out)
    if (Path(folder) / 'hair.npy').exists(): hair_maps(folder, str(out)[:-4])          # the hair found by color, not by boxes (hairfix.py)


if __name__ == '__main__': main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else str(OUT))
