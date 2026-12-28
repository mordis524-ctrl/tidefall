"""NELL, the first soul (js/soulDemo/, docs/SOUL_DEMO.md): python3 tools/blender-heroes/rig/nell.py <folder with nell_body.glb> [out.glb] [--fast]
Raw model: branch originals, souls/nell/nell_body.glb. Needs bpy, numpy, scipy, opencv, Pillow. Same 52 bones as every hero, plus two for the loose
end of her rope. Her hair has no bones: every corner carries `_FLOW` (how far it may float), the shader moves it (js/soulDemo/soulPaint.js)."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
import rig, heroes
from glb import raw, write, ROOT
from joints import HEIGHT
from heroes import smooth, ring, color, ride, share, pieces

H = HEIGHT['nell']; OUT = ROOT / 'assets/models/souls/nell.glb'


def inside(x, z):
    """is this her neck, or the collar around it? The collar stands off in front and lies close at the back (measured on cuts)"""
    return np.hypot(x, z + .012) < np.interp(np.abs(np.degrees(np.arctan2(x, z + .012))), [0, 60, 90, 120, 150, 180], [.0385, .0375, .0325, .0287, .0278, .0278])


def parts(m):
    """the pieces Meshy made her of, by where they are"""
    lab = pieces(m); u = m['u']; n = np.bincount(lab); P = {}
    for k in range(len(n)):
        q = u[lab == k]; lo, hi = q.min(0), q.max(0)
        P[k] = 'top' if n[k] == n.max() else 'rope' if hi[1] < .11 and lo[1] > -.06 else 'trousers' if hi[1] > .1 and lo[1] < -.2 else 'arm' if hi[1] < .17 and lo[1] < -.05 and lo[1] > -.1 else 'boot' if lo[1] < -.49 else 'cuff' if hi[1] < -.2 else 'head' if lo[1] > .33 else 'patch'
    return lab, {name: np.isin(lab, [k for k in P if P[k] == name]) for name in ('top', 'rope', 'trousers', 'arm', 'boot', 'cuff', 'head', 'patch')}


def skin(m, names, P):
    u = m['u']; v = (u + [0, .5, 0]) * H; T = m['T']; x, y, z = u.T; ax = np.abs(x); lab, K = parts(m); I = names.index; E = np.eye(len(names)); A = ring(m); c = color(m)
    body = K['top'] | K['trousers'] | K['arm'] | K['boot']; F = T[body[T[:, 0]]]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    keep = np.unique(F); new = np.full(len(v), -1); new[keep] = np.arange(len(keep)); W = np.zeros((len(v), len(names))); W[keep] = rig.heat(v[keep], new[F], names, P)
    good = np.where(W.sum(1) > .5)[0]; lost = body & (W.sum(1) < .5); print('heat missed', int(lost.sum()))
    if lost.any(): ride(W, u, np.where(lost)[0], good)
    # ---------- head: hair and face are one stiff piece, the collar of the jacket stays with her chest ----------
    red = (c[:, 0] > c[:, 1] * 1.55) & (c[:, 0] > c[:, 2] * 1.45) & (c[:, 0] > .3); dark = c.max(1) < .30
    collar = K['top'] & (y > .27) & (y < .372) & (red | (y < .318) & (np.hypot(x, z + .012) > .050) & ~dark) & ~((z > .035) & (y > .335) & (ax < .05))
    bare = (c[:, 0] > .66) & (c[:, 1] > .42) & (c[:, 1] < c[:, 0] * .84) & (c[:, 2] < c[:, 1] * .95); collar |= K['top'] & (y > .27) & (y < .366) & ~bare & ~dark & (np.hypot(x, z + .012) > .036) & ~((z > .026) & (y > .325) & (ax < .055))
    neck = K['top'] & (y > .316) & (y < .366) & inside(x, z); collar &= ~neck          # her neck is painted red where the collar hides it: it is still her neck
    for _ in range(2): s = A @ collar.astype(float); collar = (collar & (s > .2)) | (s > .7) & (y < .36) & ~neck
    t = smooth(.318, .350, y); t = np.where(collar | ~K['top'] | (ax > .1), 0, t); W = W * (1 - t[:, None]) + E[I('Head')] * t[:, None]
    hair = (K['top'] & dark & (y > .315) & ~collar & (ax < .12)) | K['head']; W[hair] = E[I('Head')]
    k = smooth(.30, .345, y)[:, None] * .30; cw = (E[I('Spine2')] * (1 - k) + E[I('Neck')] * k); w = smooth(.275, .305, y)[:, None]; W = np.where(collar[:, None], W * (1 - w) + cw * w, W)
    # ---------- the short jacket: its hem hangs from the chest, not from the hips; at the armholes it stays with the chest a little ----------
    arms = [I('LeftArm'), I('RightArm')]; vest = K['top'] & (y > .09) & (y < .24) & (ax < .088); part = W[:, arms] * np.where(vest, .45, 1)[:, None]; W[:, I('Spine2')] += (W[:, arms] - part).sum(1); W[:, arms] = part
    # jacket and shirt lie on each other: around the chest both move as one, or the shirt comes through
    chest = K['top'] & (y > .066) & (y < .262) & (ax < .100); share(W, u, chest, .030, 4)
    # the upper arm hands over to the forearm inside the rolled sleeve: skin and sleeve must bend as one
    for s in ('Left', 'Right'):
        on = (x > 0) == (s == 'Left'); near = on & (ax > .105) & (y > .05) & (y < .19) & (K['top'] | K['arm']); share(W, u, near, .020, 3)
    # ---------- trousers: belt and seat belong to the hips, the legs begin below ----------
    legs = [I('LeftUpLeg'), I('RightUpLeg')]; tr = K['trousers']; k = smooth(-.075, .035, y); part = W[:, legs] * np.where(tr, 1 - .80 * k, 1)[:, None]; W[:, I('Hips')] += (W[:, legs] - part).sum(1); W[:, legs] = part
    top = tr & (y > .02); s = W[:, [I('Spine'), I('Spine1')]].sum(1); W[top, I('Hips')] += .7 * s[top]; W[np.ix_(top, [I('Spine'), I('Spine1')])] *= .3
    hand = (ax > .20) & (y < .045); soft = body & ~hand & ~(K['top'] & (y > .30)) & ~collar
    for _ in range(3): W2 = A @ W; W[soft] = .5 * W[soft] + .5 * W2[soft]
    # boots: the shaft is stiff leather, it only bends at the ankle
    for s in ('Left', 'Right'):
        on = (x > 0) == (s == 'Left'); shaft = K['boot'] & on & (y > -.415); W[shaft] = E[I(s + 'Leg')]; W[K['cuff'] & on] = E[I(s + 'Leg')]
        tuck = tr & on & (y < -.285); k = smooth(-.262, -.300, y)[:, None]; W = np.where((tr & on)[:, None], W * (1 - k) + E[I(s + 'Leg')] * k, W)
    # ---------- the rope lies on the trousers and moves exactly as they do under it; its loose end gets bones of its own ----------
    ride(W, u, np.where(K['rope'])[0], np.where(tr)[0], 14); share(W, u, K['rope'], .022, 3); ride(W, u, np.where(K['patch'])[0], np.where(K['top'])[0])
    # the loose end alone: from its tip up along the rope, never over to the loops it lies on
    near = K['rope'] & (y < .036) & (x > .020) & (x < .090) & (z > .070); tip = np.where(near)[0][np.argmin(y[near])]; end = np.zeros(len(u), bool); end[tip] = True; path = u[near]
    line = [(h, path[np.abs(path[:, 1] - h) < .006]) for h in np.arange(y[tip] + .004, .036, .004)]; mx, mz = u[tip, 0], u[tip, 2]; spine = []
    for h, q in line:
        q = q[(np.hypot(q[:, 0] - mx, q[:, 2] - mz) < .013)]
        if len(q): mx, mz = q[:, 0].mean(), q[:, 2].mean()
        spine.append((h, mx, mz))
    spine = np.array(spine); fx, fz = np.interp(y, spine[:, 0], spine[:, 1]), np.interp(y, spine[:, 0], spine[:, 2]); end = near & ((np.hypot(x - fx, z - fz) < .0125) | (y < -.006) & (np.abs(x - fx) < .035)); print('rope end', int(end.sum()), 'corners', spine[[0, -1]].round(3).tolist())
    W /= W.sum(1, keepdims=True); flow = np.zeros(len(u)); flow[hair] = (smooth(.455, .335, y) ** 1.2)[hair]
    front = hair & (z > .035) & (y < .47); flow[front] = np.maximum(flow, .45 * smooth(.47, .40, y))[front]
    for k in np.unique(lab[K['head']]):          # loose locks: held where they touch her head, free at the tip
        q = lab == k; 
        if c[q].max(1).mean() > .32: flow[q] = 0; continue          # her eyes
        hold = u[q][:, 1].max(); flow[q] = np.maximum(flow[q], .75 * smooth(hold - .004, u[q][:, 1].min(), y[q]))
    skinlike = hair & ~dark & ~K['head']; flow[skinlike] = 0
    for _ in range(2): flow = np.where(hair, .5 * flow + .5 * (A @ flow), 0)
    return W, dict(end=end, flow=flow, hair=hair, collar=collar, K=K)


def tuck(m, H):
    """the shirt under the jacket: what nobody can see goes a little deeper, so it never comes through"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    u, T = m['u'], m['T']; tree = BVHTree.FromPolygons(u.tolist(), T.tolist()); c = u[T].mean(1); g = np.cross(u[T[:, 1]] - u[T[:, 0]], u[T[:, 2]] - u[T[:, 0]]); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-12
    r = np.hypot(c[:, 0], c[:, 2]); out = np.c_[c[:, 0], np.zeros(len(c)), c[:, 2] + .004] / (r[:, None] + 1e-9); area = (np.abs(c[:, 0]) < .098) & (c[:, 1] > .088) & (c[:, 1] < .262) & ~((np.abs(c[:, 0]) > .062) & (c[:, 1] > .165)) & ((g * out).sum(1) > .2); hidden = np.zeros(len(T), bool)
    for i in np.where(area)[0]:
        seen = 0
        for d in (g[i], g[i] + [0, .5, 0], g[i] - [0, .35, 0], g[i] + [.45, 0, 0], g[i] - [.45, 0, 0]):
            d = d / np.linalg.norm(d); h = tree.ray_cast(Vector(c[i] + d * 6e-4), Vector(d), .0165); seen += h[0] is None
        hidden[i] = seen == 0
    lie = np.zeros(len(u), bool); lie[T[hidden].ravel()] = True; free = np.zeros(len(u), bool); free[T[~hidden].ravel()] = True; k = lie & ~free; print('shirt: corners tucked under the jacket', int(k.sum()))
    q = u.copy(); n = np.zeros_like(u); [np.add.at(n, T[:, j], g) for j in range(3)]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; q[k] -= n[k] * .009; m['u'] = q


def rope(m, W, names, info, rest):
    """two bones for the end of the rope that hangs down in front"""
    y = m['u'][:, 1]; x = m['u'][info['end']]; hi = x[x[:, 1] > .026].mean(0); lo = x[np.abs(x[:, 1]) < .006].mean(0); top = np.array([hi[0], .034, hi[2]]); mid = np.array([lo[0], .000, lo[2]])
    new = ['x_rope0', 'x_rope1']; W = np.hstack([W, np.zeros((len(W), 2))]); a = smooth(.036, .022, y); b = smooth(.012, -.012, y); e = info['end']
    W[e, :-2] *= (1 - a[e])[:, None]; W[e, -2] = (a * (1 - b))[e]; W[e, -1] = (a * b)[e]; R = {}
    for n, p in zip(new, (top, mid)): M = np.eye(4); M[:3, 3] = (p + [0, .5, 0]) * H; R[n] = M
    return W, new, {'x_rope0': 'Hips', 'x_rope1': 'x_rope0'}, R


def paint(m, size=4096):
    """her smudges, richer red and blue, softer drawn lines"""
    import cv2
    from PIL import Image
    im = np.asarray(m['tex'].convert('RGB')).copy(); S = im.shape[0]; pos = m['u'][m['inv']].astype(np.float32); px = m['uv'] * S; where = np.zeros((S, S, 3), np.float32); used = np.zeros((S, S), np.uint8)
    for t in m['t']:
        p = px[t]; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 1, S - 1); (ax, ay), (bx, by), (cx, cy) = p; d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-9: continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); a = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / d; b = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / d; c = 1 - a - b; e = -1.5 / max(1, abs(d) ** .5); i = (a >= e) & (b >= e) & (c >= e)
        where[y0:y1 + 1, x0:x1 + 1][i] = (a[..., None] * pos[t[0]] + b[..., None] * pos[t[1]] + c[..., None] * pos[t[2]])[i]; used[y0:y1 + 1, x0:x1 + 1][i] = 1
    X, Y, Z = np.moveaxis(where, -1, 0); aX = np.abs(X); lab = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); L, a, b = np.moveaxis(lab, -1, 0); C = np.hypot(a, b); on = used > 0
    def blobs(mask, most, least=6):
        n, l, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8); ok = (st[:, 4] < most) & (st[:, 4] >= least); ok[0] = False; return ok[l]
    # her cheeks between eye and ear: whatever is not skin there is a smudge (measured on close-ups; her eyes, brows and freckles lie outside)
    share_ = lambda k, r: cv2.blur((k & on).astype(np.float32), (r, r)) / np.maximum(cv2.blur(on.astype(np.float32), (r, r)), .02)
    med = cv2.medianBlur((np.clip(L, 0, 100) * 2.55).astype(np.uint8), 151).astype(np.float32) / 2.55
    cheek = on & (Z > .004) & (Z < .037) & (Y > .352) & (Y < .399) & (aX > .030); bad = cheek & (((C < 22) & (L > 30)) | (np.abs(L - med) > 7) & (L > 34)) & (share_((C > 18) & (L > 55), 121) > .5)
    coat = on & (Y > .270) & (Y < .372) & (aX < .080) & ~((Y > .330) & (Z > .02) & (aX < .05)); hue = np.degrees(np.arctan2(b, a)); bad |= blobs(coat & (share_((a > 24) & (L > 22), 111) > .32) & ((C < 24) | (hue > 46)), 7000)
    print('paint: spots', int(bad.sum()), 'texels'); bad = cv2.dilate(bad.astype(np.uint8), np.ones((13, 13), np.uint8)); im = cv2.inpaint(im, bad, 7, cv2.INPAINT_TELEA)
    pale = on & (Y > .322) & (Y < .388) & (C < np.where(Y < .362, 17, 11)) & (L > 35) & ~cheek & ~coat; pale = cv2.dilate(pale.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; im[pale & (Y > .322)] = (46, 34, 32)          # bare spots at the tips of her hair
    hid = on & inside(X, Z) & (Y > .308) & (Y < .362) & (L > 14) & ~((C > 16) & (hue > 42) & (hue < 72) & (L > 50)) & (Z < .034); hid |= on & (Y > .322) & (Y < .358) & (aX < .046) & (Z > .004) & (Z < .058) & (a > 26) & (hue < 37) & (np.hypot(X, Z + .012) < .060) & ~((aX > .030) & (Y < .345)); hid = cv2.GaussianBlur((cv2.dilate(hid.astype(np.uint8), np.ones((9, 9), np.uint8)) * 255), (0, 0), 3)[..., None] / 255.; im = (im * (1 - hid) + np.array([206, 142, 110]) * hid).astype(np.uint8)          # her neck behind the collar was painted red
    lab = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); L, a, b = [q.copy() for q in np.moveaxis(lab, -1, 0)]; hue = np.degrees(np.arctan2(b, a)); C = np.hypot(a, b)
    soft = lambda k, r=2.: cv2.GaussianBlur(k.astype(np.float32), (0, 0), r)
    mouth = (Y > .338) & (aX < .05) & (Z > .02); red = soft(on & (C > 24) & (hue > -12) & (hue < 37.5) & (a > 20) & ~mouth & (Y < .375) & (Y > .05)); blue = soft(on & (b < -7) & (Y < .125)); brown = soft(on & (Y < -.28) & (hue > 35) & (hue < 85)); skin_ = soft(on & (hue > 38) & (hue < 68) & (L > 58) & (C > 18) & (Y > -.09)); hair = soft(on & (Y > .32) & (L < 34) & (C < 14))
    # the drawn lines on cloth: a third softer, so they read as folds and not as dirt from a few meters away
    mid = cv2.medianBlur((np.clip(L, 0, 100) * 2.55).astype(np.uint8), 31).astype(np.float32) / 2.55; line = np.clip((mid - L - 7) / 10, 0, 1) * np.maximum(red, blue); L += line * (mid - L) * .34
    mix = lambda q, w, to: q * (1 - w) + to * w
    L0 = L.copy(); L = mix(L, red, 8 + (L0 - 8) * .85); a = mix(a, red, a * 1.07 + 1); b = mix(b, red, b * 1.12 + 1.5)
    L = mix(L, blue, 5 + (L0 - 5) * 1.10); b = mix(b, blue, b * .82 - 9.5); a = mix(a, blue, a * .9 + 1.)
    L = mix(L, brown, L0 * 1.04); a = mix(a, brown, a * 1.30); b = mix(b, brown, b * 1.28); L = mix(L, skin_, L0 * .965); b = mix(b, skin_, b * 1.10); a = mix(a, skin_, a * 1.04)
    L = mix(L, hair, 6 + L0 * 1.28); a = mix(a, hair, a * 1.5 + 1.2); b = mix(b, hair, b * 1.7 + 2.0)
    im = (cv2.cvtColor(np.stack([L, a, b], -1), cv2.COLOR_LAB2RGB).clip(0, 1) * 255).astype(np.uint8)
    # no seams when it gets small: the empty paper takes the color of the nearest piece
    from scipy import ndimage
    i = ndimage.distance_transform_edt(used[::2, ::2] == 0, return_distances=False, return_indices=True); fill = im[::2, ::2][i[0], i[1]]; fill = cv2.resize(fill, (S, S), interpolation=cv2.INTER_NEAREST); im = np.where(used[..., None] > 0, im, fill); return Image.fromarray(im)


def main(folder, out, fast=False):
    m = raw(folder, 'nell'); names, parent, rest, P = rig.fit('nell'); u = m['u']; v = (u + [0, .5, 0]) * H; W, info = skin(m, names, P); tuck(m, H); u = m['u']; v = (u + [0, .5, 0]) * H
    import nell_moves; clips = nell_moves.make(names, parent, rest, P)
    W, n2, p2, r2 = rope(m, W, names, info, rest); allnames = names + n2; parent = {**parent, **p2}; rest = {**rest, **r2}; J, w = rig.four(W); i = m['inv']
    keep = Path('/tmp/nell_paint.png')
    if fast and keep.exists(): from PIL import Image; tex = Image.open(keep)
    else: tex = paint(m); tex.save(keep)
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    write(out, dict(v=v[i], n=m['n'], uv=m['uv'], t=m['t'], J=J[i], W=w[i], extra={'_FLOW': info['flow'][i][:, None]}), allnames, parent, rest, clips, tex, 'nell', size=2048, quality=88)


if __name__ == '__main__': a = [x for x in sys.argv[1:] if not x.startswith('--')]; main(a[0], a[1] if len(a) > 1 else str(OUT), '--fast' in sys.argv)
