"""The new Nolan's hair, mended (the owner, Jan 1: "it looks really blocky, the dye is messed up").  python3 hairfix.py <part2 folder> <nolan_meshy_locked.glb> <out folder>
Needs numpy, scipy, Pillow, matplotlib. Takes low1.npz, n_color.png, masks.npz of bake.py and writes them again, plus hair.npy (soft masks: hair, streak).
- What is hair is found by its color AND by hanging together with the rest of it, never by a box: a box had cut the dye off across his bangs and his neck.
- The five raised strands of the streak are gone (they looked like a ribbon). The streak is three painted locks that end in points and lead into the knot.
- The knot is painted as thick clumps folded around one side; the streak runs into one of them and ends in a point."""
import sys, numpy as np, matplotlib.colors as mc
from pathlib import Path
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
src, glb, out = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3]); sys.path.insert(0, str(src))
from common import load_glb
from knot import noise, knot
S = 2048; L = np.array([.299, .587, .114]); sm = lambda a, b, q: (lambda t: t * t * (3 - 2 * t))(np.clip((q - a) / (b - a), 0, 1))
l = np.load(src / 'low1.npz'); v, n, uv, t, part = (l[k] for k in ('v', 'n', 'uv', 't', 'part')); px = uv * S

# ---------- where every texel sits on him ----------
pos, nor, tid = np.zeros((S, S, 3)), np.zeros((S, S, 3)), np.full((S, S), -1)
for k, f in enumerate(t):
    p = px[f]; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 1, S - 1); xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); (a, ay), (b, by), (c, cy) = p; D = (by - cy) * (a - c) + (c - b) * (ay - cy)
    if abs(D) < 1e-9: continue
    w0 = ((by - cy) * (xs - c) + (c - b) * (ys - cy)) / D; w1 = ((cy - ay) * (xs - c) + (a - c) * (ys - cy)) / D; w2 = 1 - w0 - w1; e = -.75 / max(.7, abs(D) ** .5); sub = tid[y0:y1 + 1, x0:x1 + 1]; core = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); i = (w0 >= e) & (w1 >= e) & (w2 >= e) & ((sub < 0) | core); W = np.stack([w0, w1, w2], -1)
    pos[y0:y1 + 1, x0:x1 + 1][i] = (W @ v[f])[i]; nor[y0:y1 + 1, x0:x1 + 1][i] = (W @ n[f])[i]; sub[i] = k
I = np.where(tid >= 0); P = pos[I]; N = nor[I]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; pt = part[tid[I]]
img = np.asarray(Image.open(src / 'n_color.png').convert('RGB'), float) / 255; C = img[I].copy()
h = np.where((pt == 0) & (P[:, 1] > .835) & (np.abs(P[:, 0]) < .12))[0]; p, nn, c = P[h], N[h], C[h].copy()

# ---------- his own hair back from the owner's model, where the old streak was painted over it ----------
m, im = load_glb(glb); hv = m['v'].copy(); hv[:, 1] -= hv[:, 1].min(); hv /= hv[:, 1].max(); ht = m['t'][hv[m['t'][:, 0], 1] > .83]; tex = np.asarray(im(0).convert('RGB'), float) / 255
B = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [0, 3, 3], [3, 0, 3], [3, 3, 0]], float); B /= B.sum(1, keepdims=True)
cp = np.einsum('bk,tkj->btj', B, hv[ht]).reshape(-1, 3); cn = np.einsum('bk,tkj->btj', B, m['n'][ht]).reshape(-1, 3); cu = np.einsum('bk,tkj->btj', B, m['uv'][ht]).reshape(-1, 2) % 1
dist, j = cKDTree(cp).query(p, k=12); ok = np.einsum('ijk,ik->ij', cn[j], nn) > .3; d2 = np.where(ok, dist, dist + 1) ** 2 + 1e-9; w = 1 / d2; w /= w.sum(1, keepdims=True); R = tex.shape[0]; cc_ = tex[np.clip((cu[:, 1] * R).astype(int), 0, R - 1), np.clip((cu[:, 0] * R).astype(int), 0, R - 1)]
orig = np.einsum('ij,ijk->ik', w, cc_[j]); back = np.clip((np.abs(c - orig).max(1) - .05) / .05, 0, 1) * ((orig @ L) < .5) * (c @ L > orig @ L); c = c * (1 - back[:, None]) + orig * back[:, None]; print('old streak taken off', int((back > .5).sum()))

# ---------- what is hair ----------
def tied(mask, r=.0012):          # the biggest piece that hangs together
    q = p[mask]; pr = cKDTree(q).query_pairs(r, output_type='ndarray'); _, lab = cc(coo_matrix((np.ones(len(pr), bool), (pr[:, 0], pr[:, 1])), (len(q),) * 2), False); o = np.zeros(len(p), bool); o[np.where(mask)[0][lab == np.bincount(lab).argmax()]] = True; return o
hsv = mc.rgb_to_hsv(c); lum = c @ L; eye = (p[:, 2] > .025) & (p[:, 1] < .9175) & (np.abs(p[:, 0]) < .046)          # brows, lashes and eyes: safety belt only, they don't touch the hair
red = c[:, 0] - c[:, 2]          # the shadow behind an ear is dark too, but much redder than hair
brown = tied((lum < .42) & (red < .185) & (c[:, 0] >= c[:, 2] - .03)); eye &= ~brown; cream = tied((hsv[:, 2] > .5) & (hsv[:, 1] < .27) & (p[:, 1] > .87) & ~eye)
hair = brown | cream; tr = cKDTree(p[hair])
# the soft rim and holes: whatever lies within a hair's breadth of it and isn't skin; skin colored specks in the middle of hair become hair
near = (tr.query(p, distance_upper_bound=.0016)[0] < .0016) & ~eye; rest = np.where(near & ~hair)[0]; K = cKDTree(p); _, q = K.query(p[rest], k=60, distance_upper_bound=.0030); ok = q < len(p); qq = np.where(ok, q, 0); same = ok & (np.einsum('ijk,ik->ij', nn[qq], nn[rest]) > .5); much = (hair[qq] & same).sum(1) / np.maximum(same.sum(1), 1)
skinny = (c[:, 0] - c[:, 2] > .18) & (lum > .42); speck = rest[much > .55]; fill = speck[skinny[speck]]
# skin colored spots on the tips of the locks: small islands of skin with hair around them, never the neck or an ear (those hang together with his face)
sk = np.where(~hair & ~eye & (red > .12) & (p[:, 2] < .030) & (p[:, 1] > .840))[0]; pr = cKDTree(p[sk]).query_pairs(.0011, output_type='ndarray'); pr = pr[np.einsum('ij,ij->i', nn[sk[pr[:, 0]]], nn[sk[pr[:, 1]]]) > .6]; _, lab = cc(coo_matrix((np.ones(len(pr), bool), (pr[:, 0], pr[:, 1])), (len(sk),) * 2), False)
size = np.bincount(lab); near_hair = tr.query(p[sk], distance_upper_bound=.004)[0] < .004; held = np.bincount(lab, near_hair) / size; isle = sk[(size[lab] < 2600) & (held[lab] > .8)]; print('islands', len(isle)); fill = np.union1d(fill, isle); hm = np.median(c[brown], 0)
c[fill] = hm * (.85 + .3 * noise(p[fill, 0] * 2600))[:, None]; hair[rest[(much > .55) | ~skinny[rest] & (red[rest] < .26)]] = True; hair[fill] = True; lum = c @ L; print('hair', int(hair.sum()), 'specks of skin filled', len(fill))
soft = sm(.60, .36, lum) * sm(.27, .17, red); soft[fill] = 1; rim = hair & ~brown & ~cream          # on the painted rim toward the skin
creamy = hair * sm(.33, .52, lum) * (tied(cream | (hair & (lum > .36) & (hsv[:, 1] < .33)), .0016)); hairy = hair.astype(float); hairy[rim] = np.maximum(soft[rim], creamy[rim])

# ---------- the streak over the back of his head: three locks with pointed ends ----------
PATH = np.array([(.022, .975, .040), (.027, .999, .008), (.030, .999, -.026), (.028, .980, -.058), (.022, .952, -.078), (.012, .922, -.088), (.003, .898, -.084)]); CTR = np.array([0, .915, -.012])
fine = np.stack([np.interp(np.linspace(0, 6, 400), np.arange(7), PATH[:, a]) for a in range(3)], 1); fine = ndimage.gaussian_filter1d(fine, 14, axis=0, mode='nearest'); fd = fine - CTR; fd /= np.linalg.norm(fd, axis=1, keepdims=True); u = np.linspace(0, 1, 400)
tang = np.gradient(fd, axis=0); side = np.cross(tang, fd); side /= np.linalg.norm(side, axis=1, keepdims=True)
dq = p - CTR; dq /= np.linalg.norm(dq, axis=1, keepdims=True); _, i = cKDTree(fd).query(dq); lat = ((dq - fd[i]) * side[i]).sum(1) * .075; far = np.linalg.norm(dq - fd[i], axis=1) * .075; along = u[i] + 0.; miss = np.sqrt(np.maximum(far ** 2 - lat ** 2, 0))
LOCKS = [(.10, 1.10, .0082, .34, lambda s: .0030 * np.sin(6.0 * s - .6)), (.08, .74, .0056, .40, lambda s: .0085 + .0100 * np.maximum(s - .35, 0) ** 1.3 * 2.2), (.12, .60, .0050, .38, lambda s: -.0088 - .0090 * np.maximum(s - .30, 0) ** 1.3 * 2.2)]
k = np.zeros(len(p)); groove = np.ones(len(p))
for z, (a, b, wide, peak, off) in enumerate(LOCKS):
    s = np.clip((along - a) / (b - a), 0, 1); x = lat - off(along) + .0009 * (noise(along * 9 + 70 * z) - .5); half = wide * np.minimum((s / peak) ** .5, 1) * np.clip((1 - s) / (1 - peak), 0, 1) ** .62
    half = half * (1 + .16 * (noise(x * 2300 + 90 * z + 400) - .5)); one = np.clip((half - np.abs(x)) / .0011, 0, 1) * (along > a) * (miss < .004); r = np.clip(np.abs(x) / np.maximum(half, 1e-4), 0, 1)
    groove = np.where(one > k, (1.04 - .34 * r ** 3) * (.84 + .30 * noise(x * 1500 + 37 * z) * 1. + .10 * noise(x * 4300 + 11 * z)), groove); k = np.maximum(k, one)
top = brown & (p[:, 1] > .874); k *= top * (creamy < .5); brmed = np.median(lum[brown]); creamc = np.median(c[cream & (p[:, 1] > .93) & (p[:, 2] > 0)], 0); shade = np.clip((lum / brmed) ** .95, .46, 1.15)
c = c * (1 - k[:, None]) + np.clip(creamc * np.array([1, .985, .955]) * (groove * shade)[:, None], 0, 1) * k[:, None]; creamy = np.maximum(creamy, k)
C[h] = c; G = np.zeros((len(P), 2)); G[h, 0] = hairy * (1 - creamy); G[h, 1] = hairy * creamy

# ---------- the knot: folded clumps of hair ----------
TIE, KS = np.array([0, .9005, -.0615]), .90; kv, kt, _, kk = knot(TIE, True); kv = TIE + (kv - TIE) * KS; a = np.where(pt == 1)[0]; q = P[a]; piece = kk[cKDTree(kv).query(q)[1]]
bunv = kv[kk == 0]; mid = (bunv.min(0) + bunv.max(0)) / 2; d = q - mid; d /= np.linalg.norm(d, axis=1, keepdims=True)
# thick clumps that fold around a point low on one side; the clump the streak runs into is cream and ends in a point
PIV = np.array([-.74, -.52, -.42]); PIV /= np.linalg.norm(PIV); e1 = np.cross(PIV, [0, 1., 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(PIV, e1); way = np.arctan2(d @ e2, d @ e1); ang = np.arccos(np.clip(d @ PIV, -1, 1)) / np.pi
def lay(x): return x * 6.2 + .22 * np.sin(way * 1. + 1.) + .06 * np.sin(way * 3 + 7 * x)
lane = lay(ang); num = np.floor(lane); f = lane - num; own = noise(num * 5.37 + 3.1); cut = np.abs(f - .5) * 2; bulge = 1 - .62 * cut ** 3.2; strand = .55 * noise(f * 7 + 31 * num + 2 * own) + .45 * noise(f * 19 + 57 * num + 400)
tuck = sm(.40, .22, ang); f2 = (way / (2 * np.pi) * 4 + .9 * ang + 9) % 1; c2 = np.abs(f2 - .5) * 2; bulge = bulge * (1 - tuck) + (1 - .42 * c2 ** 3) * tuck * .92; strand = strand * (1 - tuck) + (.5 * noise(f2 * 8 + 210) + .5 * noise(f2 * 21 + 800)) * tuck          # no rings where they fold in: that looked like a snail
lit = bulge * (.70 + .50 * strand) * (.86 + .30 * own) * (.80 + .28 * np.clip(d[:, 1] + .3, -1, 1)); hm = np.median(c[brown & (k < .1)], 0); col = hm * lit[:, None] * 1.25
go = piece == 0; top = np.array([.42, .86, -.30]); top /= np.linalg.norm(top); w0 = np.arctan2(top @ e2, top @ e1); past = np.abs((way - w0 + np.pi) % (2 * np.pi) - np.pi); mine = num == np.floor(np.median(lane[(d @ top) > .97])); thin = .47 * np.clip(1 - past / 1.75, 0, 1) ** .55
kc = np.clip((thin - np.abs(f - .5)) / .06, 0, 1) * mine * go; isH = piece != 1
col = col * (1 - kc[:, None]) + np.clip(creamc * np.array([1, .985, .955]) * (np.clip(bulge, .4, 1) * (.72 + .34 * strand))[:, None], 0, 1) * kc[:, None]
C[a[isH & go]] = np.clip(col, 0, 1)[isH & go]; G[a, 0] = isH * (1 - kc); G[a, 1] = isH * kc

# ---------- out ----------
j_ = ndimage.distance_transform_edt(tid < 0, return_distances=False, return_indices=True)
def full(vals): z = np.zeros((S, S, vals.shape[1])); z[I] = vals; return z[j_[0], j_[1]]
out.mkdir(exist_ok=True); Image.fromarray(np.uint8(np.clip(full(C), 0, 1) * 255 + .5)).save(out / 'n_color.png'); g = full(G); np.save(out / 'hair.npy', np.uint8(np.clip(g, 0, 1) * 255 + .5))
M = np.load(src / 'masks.npz')['m'].copy(); M[..., 4] = g[..., 0] > .5; M[..., 5] = g[..., 1] > .5; M[..., [0, 1, 2, 3, 6]] &= ~(g.sum(-1) > .5)[..., None]; np.savez_compressed(out / 'masks.npz', m=M)
keep = part != 2; used = np.unique(t[keep]); new = np.full(len(v), -1); new[used] = np.arange(len(used)); z = {k: l[k] for k in l.files}
for k in ('v', 'n', 'uv', 'src'): z[k] = l[k][used]
z['t'] = new[t[keep]]; z['part'] = part[keep]; z['used'] = used; np.savez(out / 'low1.npz', **z); print('triangles', len(z['t']))
