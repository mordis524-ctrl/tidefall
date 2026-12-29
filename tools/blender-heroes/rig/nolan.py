"""NOLAN, the main hero: python3 tools/blender-heroes/rig/nolan.py <folder with nolan_low.glb, its dye maps and nolan_marks.npz> [out.glb]
The slimmed model and how it was made: branch originals, heroes/nolan/part1/. Needs bpy, numpy, scipy, Pillow.
Same 52 bones as every hero, plus one each for the knot (x_hair0), the lock over his right temple, the thick cream lock and the thin one in the middle
(x_hair1 to 3), and x_collar for the tall collar. They move live (js/looks/flow.js, FLOW.nolan). `x_lantern` on his left hip is the empty spot for the lantern.
His clips are the Warrior's (hero_solar.glb), set on his own legs; the moves of the camera behind the hero are fitted in the browser (js/sharedMoves/fit.js)."""
import sys, json, struct, io
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
import rig
from glb import write, skeleton, read_glb, accessor, ROOT
from joints import HEIGHT
from heroes import smooth, ring, ride, share

H = HEIGHT['nolan']; OUT = ROOT / 'assets/models/hero_nolan.glb'; HAIR = ['x_hair0', 'x_hair1', 'x_hair2', 'x_hair3']
# where a loose piece turns, and where it points, in model units: knot, his right lock, the cream lock, the middle one
PIVOT = [((0, .436, -.076), (0, .402, -.088)), ((-.020, .463, .043), (-.036, .411, .037)), ((.022, .463, .045), (.036, .411, .038)), ((-.001, .458, .046), (.0095, .431, .052))]
FOLD = (.300, .335)          # between these heights the collar hands over from his chest to its own joint
LANTERN = (.098, .040, .004)          # beside his left hip


def load(folder):
    folder = Path(folder); j, b, s = read_glb(str(folder / 'nolan_low.glb')); at = j['meshes'][0]['primitives'][0]['attributes']
    v, n, uv = (accessor(j, b, s, at[k]).astype(float) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0')); t = np.vstack([accessor(j, b, s, m['primitives'][0]['indices']).astype(int).reshape(-1, 3) for m in j['meshes']])
    raw = (folder / 'nolan_low.glb').read_bytes(); size = struct.unpack('<I', raw[12:16])[0]; img = lambda i: Image.open(io.BytesIO(raw[28 + size + j['bufferViews'][j['images'][i]['bufferView']]['byteOffset']:][:j['bufferViews'][j['images'][i]['bufferView']]['byteLength']])).convert('RGB')
    v = v / H - [0, .5, 0]; u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); k = np.zeros(len(u)); np.add.at(k, inv, 1)
    def look(im): a = np.asarray(im, float) / 255; a = a if a.ndim == 3 else a[..., None]; S = a.shape[0]; p = np.clip((uv * S).astype(int), 0, S - 1); o = np.zeros((len(u), a.shape[2])); np.add.at(o, inv, a[p[:, 1], p[:, 0]]); return o / k[:, None]
    marks = np.load(folder / 'nolan_marks.npz'); pick = lambda a: np.bincount(inv, a.astype(float), len(u)) / k > .5
    tex = img(0); return dict(v=v, n=n, uv=uv, t=t, u=u, inv=inv, T=inv[t], tex=tex, nor=img(1), color=look(tex), dye=look(Image.open(folder / 'nolan_dye.png').convert('RGB')), lining=look(Image.open(folder / 'nolan_dye_lining.png').convert('L'))[:, 0], strand=pick(marks['strand']), knot=pick(marks['knot'] > 0))


def skin(m, names, P):
    u, T = m['u'], m['T']; v = (u + [0, .5, 0]) * H; x, y, z = u.T; ax = np.abs(x); I = names.index; E = np.eye(len(names)); A = ring(m); c = m['color']; d = m['dye']; knot = m['knot']
    F = T[~knot[T[:, 0]]]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; keep = np.unique(F); new = np.full(len(v), -1); new[keep] = np.arange(len(keep))
    W = np.zeros((len(v), len(names))); W[keep] = rig.heat(v[keep], new[F], names, P); good = np.where(W.sum(1) > .5)[0]; lost = (W.sum(1) < .5) & ~knot; print('heat missed', int(lost.sum()))
    if lost.any(): ride(W, u, np.where(lost)[0], good)
    blue, rope, brass, gold = d[:, 0] > .4, d[:, 1] > .4, d[:, 2] > .4, (m['lining'] > .4) | (y > .30) & (c[:, 1] - c[:, 2] > .19) & (c[:, 0] > .55) & (y < .405) & ~((z > .015) & (ax < .05)); r = np.hypot(x, z + .016)
    cloth = blue | rope | brass | gold; brown = (c.max(1) < .42) & (c[:, 0] >= c[:, 2]); bare = (c[:, 0] - c[:, 2] > .16) & (c[:, 0] > .5) & (c[:, 0] - c[:, 1] > .10) & ~cloth
    # ---------- the high collar: one piece with his chest. It leans back a little when his neck does ----------
    face = (z > .015) & (ax < .050) & (y > .350); top = y > .285; low = top & (y < .412) & (r < np.where(y > .345, 1, .074 + .85 * (y - .285))) & ~m['strand'] & ~knot; yes = low & (cloth | (r > .072) & (y < .402) & ~face); no = low & ~yes & (brown | bare)          # sure of these, the rest goes with its neighbors
    known = np.where(yes | no)[0]; near = cKDTree(u[known]).query(u[low], k=9)[1]; collar = np.zeros(len(u), bool); collar[low] = yes[known][near].mean(1) > .5; collar |= low & ((r > .078) & (y < .402) | cloth & (y > .335)) & ~face
    # ---------- head, neck and hair ----------
    head = top & ~collar & (ax < .10) & ~knot & ~(cloth & (y < .38)); t = smooth(.326, .366, y) * head; W = W * (1 - t[:, None]) + E[I('Head')] * t[:, None]
    hang = head & brown & (y < .392) & (z < .02)          # the ends of his hair that go down beside his neck, inside the collar: the lower, the more they stay with the neck
    k = smooth(.318, .392, y)[:, None]; W = np.where(hang[:, None], E[I('Neck')] * (1 - k) + E[I('Head')] * k, W); W[head & (y > .392)] = E[I('Head')]; W[knot] = E[I('Head')]
    W[collar] = E[I('Spine2')]          # the part that leans with his head gets a joint of its own (loose, below)
    lay = cloth & top & ~collar & (y < .40); W[np.ix_(lay, [I('Neck'), I('Head')])] = 0; W[lay, I('Spine2')] += 1e-3          # no cloth of the coat ever follows his head
    # ---------- the coat: an open front hangs from the chest; at the arm holes it stays with the chest a little ----------
    arms = [I('LeftArm'), I('RightArm')]; vest = (y > .10) & (y < .285) & (ax < .094); part = W[:, arms] * np.where(vest, .35, 1)[:, None]; W[:, I('Spine2')] += (W[:, arms] - part).sum(1); W[:, arms] = part
    hole = cloth & (x < -.080) & (y > .180) & (y < .33); hole = hole | (A @ hole.astype(float) > .3) & (x < -.080) & (y > .180) & ~bare; part = W[:, arms] * np.where(hole, .30, 1)[:, None]; W[:, I('RightShoulder')] += .5 * (W[:, arms] - part).sum(1); W[:, I('Spine2')] += .5 * (W[:, arms] - part).sum(1); W[:, arms] = part          # the open arm hole on his bare side stays on the shoulder, the arm moves in it
    trunk = (y > .085) & (y < .285) & (ax < .108) & ~((x < -.10) & bare); share(W, u, trunk, .030, 5)          # coat and shirt lie on each other: they move as one, or the shirt comes through
    legs = [I('LeftUpLeg'), I('RightUpLeg')]; hem = (y > .055) & (y < .16) & (ax < .125); part = W[:, legs] * np.where(hem, .06, 1)[:, None]; W[:, I('Hips')] += (W[:, legs] - part).sum(1); W[:, legs] = part
    for s in ('Left', 'Right'):          # sleeve and arm, cuff and elbow, wraps and forearm bend as one
        on = (x > 0) == (s == 'Left'); share(W, u, on & (ax > .118) & (y > .055) & (y < .205) & ~hole, .020, 3)
        arm = on & (ax > .10) & (y > .05) & (y < .25); wrong = [i for i, n in enumerate(names) if not n.startswith(s) and not n.startswith('Spine')]; W[np.ix_(arm, wrong)] = 0
    # the bare shoulder: rope and skin hand over to each other slowly, or the rope would be pulled out of shape by a lifted arm
    d = cKDTree(u[hole]).query(u)[0]; near = (x < -.075) & (y > .165) & (y < .34) & ~collar & (d < .034); share(W, u, near, .024, 6)
    # ---------- pants: seat and belt belong to the hips, the legs begin below ----------
    pants = (y < .105) & (ax < .125) & (y > -.30) & ~cloth; k = smooth(-.060, .060, y); part = W[:, legs] * np.where(pants, 1 - .85 * k, 1)[:, None]; W[:, I('Hips')] += (W[:, legs] - part).sum(1); W[:, legs] = part
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); fingers = (ax > .165) & (y < .045); still = fingers | (top & (collar | head)) | knot | near
    for _ in range(3): W2 = A @ W; W[~still] = .5 * W[~still] + .5 * W2[~still]
    # boots: the shaft and its big cuff are stiff leather, they bend only at the ankle
    for s in ('Left', 'Right'):
        on = (x > 0) == (s == 'Left'); k = smooth(-.232, -.262, y)[:, None]; leg = on & (y < -.20) & (y > -.415); W = np.where(leg[:, None], W * (1 - k) + E[I(s + 'Leg')] * k, W); foot = on & (y < -.395); wrong = [i for i, n in enumerate(names) if n not in (s + 'Leg', s + 'Foot', s + 'ToeBase')]; W[np.ix_(foot, wrong)] = 0
    return W / np.maximum(W.sum(1, keepdims=True), 1e-9), dict(collar=collar, head=head, hang=hang, cloth=cloth)


def frame(a, b):
    y = np.array(b, float) - a; y /= np.linalg.norm(y); x = np.array([1., 0, 0]); x -= (x @ y) * y; x /= np.linalg.norm(x); return np.stack([x, y, np.cross(x, y)], 1)


def loose(m, W, names, rest, info):
    """joints for the knot and the loose pieces in front, and the empty one for the lantern"""
    u = m['u']; x, y, z = u.T; s = m['strand']; W = np.hstack([W, np.zeros((len(W), len(HAIR) + 1))]); R, parent = {}, {}; at = len(names); base = names.index('Head')
    who = [m['knot'], s & (x < -.0085), s & (x > .0115), s & (x > -.0085) & (x <= .0115) & (y < .462)]
    for i, (a, b) in enumerate(PIVOT):
        M = np.eye(4); M[:3, :3] = frame(a, b); M[:3, 3] = (np.array(a) + [0, .5, 0]) * H; R[HAIR[i]] = M; parent[HAIR[i]] = 'Head'
        k = np.ones(len(u)) if i == 0 else smooth(a[1] - .004, a[1] - .034 if i < 3 else a[1] - .016, y); g = who[i]; W[g, at + i] = k[g] * W[g, base]; W[g, base] *= (1 - k)[g]
        print(HAIR[i], int(g.sum()), 'corners')
    # the collar leans the way his head leans, but doesn't turn with it (js/looks/flow.js, `collar`): it hinges where it is sewn on
    k = smooth(*FOLD, y + .10 * (z + .02)) * info['collar']; melted = info['head'] & (y > .34) & (ring(m) @ info['collar'].astype(float) > 0); deep = info['head'] & ~m['knot'] & (z < .015) & (y < .404) & (m['color'].max(1) < .5); k = np.where(deep, .92 * smooth(.404, .366, y), k); k = np.where(melted, np.maximum(k, .88), k); print('hair deep in the collar', int(deep.sum()), 'and melted to it', int(melted.sum())); W = np.hstack([W * (1 - k)[:, None], k[:, None]]); M = np.eye(4); M[:3, 3] = rest['Neck'][:3, 3]; R['x_collar'] = M; parent['x_collar'] = 'Spine2'
    M = np.eye(4); M[:3, 3] = (np.array(LANTERN) + [0, .5, 0]) * H; R['x_lantern'] = M; parent['x_lantern'] = 'Hips'; return W, HAIR + ['x_lantern', 'x_collar'], parent, R


def world(c, names, parent, rest, f):
    out = {}
    for n in names:
        p = parent.get(n); L = np.linalg.inv(rest[p]) @ rest[n] if p else rest[n].copy(); L = L.copy()
        if n in c['rot']: L[:3, :3] = c['rot'][n][f]
        if n == 'Hips': L[:3, 3] = c['hips'][f]
        out[n] = out[p] @ L if p else L
    return out


def his(names, parent, rest):
    """the Warrior's clips on Nolan's body: every bone turns as his does, the hips are as high as Nolan's own legs make them"""
    n0, p0, r0, clips = skeleton('hero_solar'); n0 = [n for n in n0 if not n.startswith('x_')]; feet = ('LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'); leg = lambda r: np.linalg.norm(r['LeftUpLeg'][:3, 3] - r['LeftLeg'][:3, 3]) + np.linalg.norm(r['LeftLeg'][:3, 3] - r['LeftFoot'][:3, 3]); size = leg(rest) / leg(r0); print('legs', round(size, 3), 'of the Warrior\'s'); out = {}
    for k, c in clips.items():
        q = dict(rot={n: a for n, a in c['rot'].items() if n in names}, n=c['n'], step=2 if k.startswith('Idle') else 1); q['hips'] = (c['hips'] - r0['Hips'][:3, 3]) * size + rest['Hips'][:3, 3]
        for f in range(c['n']): a, b = world(c, n0, p0, r0, f), world(q, names, parent, rest, f); q['hips'][f, 1] += min(a[x][1, 3] - r0[x][1, 3] for x in feet) * size - min(b[x][1, 3] - rest[x][1, 3] for x in feet)
        out[k] = q
    return out


def paint(m):
    """clean shirt under the coat, colors for the game's own light (it makes dark cloth much darker than Blender does), and a free spot for the rope around his back"""
    from heroes import texels
    from scipy import ndimage
    im = np.asarray(m['tex'], float) / 255; S = len(im); u, T = m['u'], m['T']; x, y, z = u.T; under = (y > .088) & (y < .175) & (z < .035) & ((x / .083) ** 2 + (z / .068) ** 2 < 1.12); on = texels(m, under[T].all(1), S)
    mx = im.max(-1); bad = on & ((mx < .66) | (im[..., 2] > im[..., 0] + .01)); bad = ndimage.binary_dilation(bad, iterations=3) & on; good = on & ~bad & (mx > .8); near = ndimage.distance_transform_edt(~good, return_distances=False, return_indices=True); im[bad] = ndimage.gaussian_filter(im, (6, 6, 0))[near[0], near[1]][bad] * .3 + im[good].mean(0) * .7
    mx = im.max(-1, keepdims=True); k = np.clip((mx - .30) / .40, 0, 1); k = k * k * (3 - 2 * k); im = np.clip(im * (1.24 * (1 - k) + .955 * k), 0, 1); blue = (im[..., 2] > im[..., 0] * 1.35)[..., None] & (mx < .5); im = np.where(blue, im * [1.04, 1.05, .97], im); hair = texels(m, ((y > .345) | m['knot'] | m['strand'])[T].all(1), S)[..., None] & (mx < .45) & (im[..., :1] >= im[..., 2:]); g = im.mean(-1, keepdims=True); im = np.where(hair, g + (im - g) * .80, im)
    # a patch nobody uses: rope, drawn lying down
    used = texels(m, np.ones(len(T), bool), S); spot = None
    for w, h in ((640, 44), (340, 40), (204, 40), (170, 32), (102, 28)):
        free = ndimage.uniform_filter(used.astype(float)[::2, ::2], (h // 2 + 3, w // 2 + 3), mode='constant', cval=1); a, b = np.unravel_index(np.argmin(free), free.shape)
        if free[a, b] < 1e-6: spot = b * 2 - w // 2, a * 2 - h // 2; break
    assert spot, 'no room for the belt'; x0, y0 = spot
    Y, X = np.mgrid[0:h, 0:w]; v = (Y / h * 2) % 1; twist = np.abs(np.sin(np.pi * (X / 17 + v * .9))) ** .6; edge = np.clip(np.sin(np.pi * v), 0, 1) ** .5; rope = np.array([.86, .78, .66]) * (.62 + .40 * twist * edge)[..., None]; im[y0:y0 + h, x0:x0 + w] = np.clip(rope, 0, 1)
    print('paint: shirt', int(bad.sum()), 'dots, belt at', x0, y0); m['tex'] = Image.fromarray(np.uint8(im * 255 + .5)); m['belt'] = (x0, y0, w, h, S); print('belt patch', w, h)


def belt(m, W, rest):
    """his rope belt goes all the way around: the part under the back of the coat, which the model didn't have"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    u, T = m['u'], m['T']; tree = BVHTree.FromPolygons(u.tolist(), T.tolist()); A = np.radians(np.linspace(76, 284, 37)); at = []
    for a in A:
        d = Vector((np.sin(a), 0, np.cos(a))); hit = [tree.ray_cast(Vector((0, q, -.004)), d) for q in (.112, .121, .130)]; at.append([max(h[3] for h in hit)])
    at = np.array(at)[:, 0]; at = np.convolve(np.r_[at[0], at[0], at, at[-1], at[-1]], np.ones(5) / 5, 'valid'); ring = np.linspace(0, 2 * np.pi, 9)          # two ropes on top of each other, like in front
    v, n, uv, t = [], [], [], []; x0, y0, w, h, S = m['belt']
    blocks = max(1, round(680 / w)); each = (len(A) - 1) // blocks; k = len(ring)          # a short patch is used again and again
    for B in range(blocks):
        for i in range(B * each, (B + 1) * each + 1):
            o = np.array([np.sin(A[i]), 0, np.cos(A[i])]); q = at[i]
            for j, b in enumerate(ring): c = np.cos(b); e = np.sin(b); two = .0062 + .0022 * abs(e); v.append(o * (q + .0030 + two * c) + [0, .1235 + .0115 * e, -.004]); g = o * c + np.array([0, e, 0]); n.append(g / np.linalg.norm(g)); uv.append([(x0 + 1 + (w - 2) * (i - B * each) / each) / S, (y0 + 3 + (h - 6) * abs((j / 8 * 2 + .5) % 2 - 1)) / S])
        for i in range(each):
            for j in range(k - 1): p = (B * (each + 1) + i) * k + j; t += [[p, p + 1, p + k], [p + 1, p + k + 1, p + k]]
    v, n, uv, t = map(np.array, (v, n, uv, t)); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); 
    if (f * n[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    inside = np.where((u[:, 1] > .095) & (u[:, 1] < .15) & (np.hypot(u[:, 0] / .083, u[:, 2] / .068) < 1.06))[0]; B = np.zeros((len(v), W.shape[1])); d, i = cKDTree(u[inside]).query(v, k=8); q = 1 / (d + 1e-3); B = (W[inside][i] * q[..., None]).sum(1) / q.sum(1, keepdims=True); print('belt', len(t), 'triangles'); return v, n, uv, t, B


def maps(folder, m, info, size=1024):
    """what can be recolored: hero_nolan.dye.png (red = blue cloth, green = rope, blue = brass) and hero_nolan.hair.png (red = his hair, green = the cream lock, blue = the gold lining, the fourth dye)"""
    from heroes import texels
    from scipy import ndimage
    folder = Path(folder); u, T = m['u'], m['T']; x, y, z = u.T; ax = np.abs(x); im = np.asarray(m['tex'].resize((size, size), Image.LANCZOS), float) / 255; lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4); lum = lin @ [.2126, .7152, .0722]; soft = lin @ [.299, .587, .114]
    face = (z > .030) & (ax < .037) & (y > .36) & (y < .447) & ~m['strand']; h = (y > .345) & ~info['collar'] & ~face | m['strand'] | m['knot']; on = texels(m, h[T].all(1), size); r, g, b = np.moveaxis(im, -1, 0); mx = im.max(-1); s = (mx - im.min(-1)) / np.maximum(mx, 1e-3)
    tie = texels(m, (np.load(folder / 'nolan_marks.npz')['knot'][m['t']] == 2).all(1), size); brown = on & ~tie & (mx < .50) & (r >= b - .02) & ~((r - g > .12) & (mx > .42)); cream = on & (mx > .55) & (r - g < .12) & (s < .40)
    clean = lambda k: ndimage.binary_closing(ndimage.binary_opening(k, iterations=1), iterations=2); brown, cream = clean(brown), clean(cream); fine = lambda k: np.uint8(np.clip(ndimage.gaussian_filter(k.astype(float), .7), 0, 1) * 255)
    dye = np.asarray(Image.open(folder / 'nolan_dye.png').convert('RGB')) > 127; x0, y0, w, h_, S = m['belt']; q = size / S; dye = dye.copy(); dye[int(y0 * q):int((y0 + h_) * q), int(x0 * q):int((x0 + w) * q)] = [False, True, False]; gold = np.asarray(Image.open(folder / 'nolan_dye_lining.png').convert('L')) > 127; hexa = lambda k: '#%02x%02x%02x' % tuple(int(round(q * 255)) for q in im[k].mean(0)); of = lambda k: dict(lum=round(float(lum[k].mean()), 5), share=round(float(k.mean()), 3), color=hexa(k))
    base = str(OUT)[:-4]; Image.fromarray(np.stack([fine(dye[..., i]) for i in range(3)], -1)).save(base + '.dye.png', optimize=True); Image.fromarray(np.stack([fine(brown), fine(cream), fine(gold)], -1)).save(base + '.hair.png', optimize=True)
    zones = {n: of(dye[..., i]) for i, n in enumerate(('main', 'trim', 'metal'))}; zones['lining'] = of(gold); Path(base + '.dye.json').write_text(json.dumps(dict(model='hero_nolan.glb', size=size, zones=zones, note='made by tools/blender-heroes/rig/nolan.py; red = main, green = trim, blue = metal; the lining is the blue of hero_nolan.hair.png'), indent=1) + '\n')
    Path(base + '.hair.json').write_text(json.dumps(dict(lum=round(float(soft[brown].mean()), 5), lum2=round(float(soft[cream].mean()), 5))) + '\n'); print('maps', {k: (q['share'], q['color']) for k, q in zones.items()}, 'hair', round(brown.mean(), 3), 'cream', round(cream.mean(), 3))


def main(folder, out):
    m = load(folder); paint(m); names, parent, rest, P = rig.fit('nolan'); W, info = skin(m, names, P); clips = his(names, parent, rest); W, n2, p2, r2 = loose(m, W, names, rest, info); J, w = rig.four(W); i = m['inv']; v = (m['u'] + [0, .5, 0]) * H; bv, bn, bu, bt, bW = belt(m, W, rest); bJ, bw = rig.four(bW)
    np.savez('/tmp/nolan_rig.npz', W=W, u=m['u'], T=m['T'], **info, strand=m['strand'], knot=m['knot'], color=m['color'], dye=m['dye'])
    mesh = dict(v=np.r_[v[i], (bv + [0, .5, 0]) * H], n=np.r_[m['n'], bn], uv=np.r_[m['uv'], bu], t=np.r_[m['t'], bt + len(i)], J=np.r_[J[i], bJ], W=np.r_[w[i], bw]); print('triangles', len(mesh['t']))
    write(out, mesh, names + n2, {**parent, **p2}, {**rest, **r2}, clips, m['tex'], 'nolan', size=2048, quality=90)
    if out == str(OUT): maps(folder, m, info)


if __name__ == '__main__': main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else str(OUT))
