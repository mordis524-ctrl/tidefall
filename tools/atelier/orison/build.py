"""ORISON, step 3: bones, a lighter body, smaller pictures, assets/models/blender/newvale/orison.glb.
  python3 tools/atelier/orison/build.py <bosses/orison/orison_meshy.glb from the branch `originals`> [picture to check]
Needs numpy, scipy, opencv, pillow, `pip install bpy` (only to take corners away). Bones are not turned at rest: turning one in the game means turning it along his own axes (x = nose up and down, y = left and right, z = lean).
COLOR_0 of every corner: red = cloth between the ribs (flutters), green = the real wing's skin (light falls through, its rim ripples), blue = how far out on that skin, alpha = bare bone and wood (unused)."""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import scipy.sparse as sp
from scipy.sparse.csgraph import dijkstra
import shape, paint
from shape import soft, MID

ROOT = Path(__file__).resolve().parents[3]; OUT = ROOT / 'assets/models/blender/newvale/orison.glb'
TRIS, COLOR, BUMPS = 24000, 2048, 1024
M = MID
# name: (parent, where it turns)
BONES = {'body': (None, (M, -.075, -.01)), 'neck': ('body', (M, -.055, .085)), 'head': ('neck', (M, -.05, .125)), 'earL': ('head', (M + .046, -.018, .142)), 'earR': ('head', (M - .046, -.018, .142)),
         'tail': ('body', (M, -.07, -.100)), 'tail2': ('tail', (M, -.105, -.150)), 'legFL': ('body', (M + .040, -.145, .048)), 'legFR': ('body', (M - .040, -.145, .048)), 'legBL': ('body', (M + .040, -.140, -.085)), 'legBR': ('body', (M - .040, -.140, -.085)),
         'wing1': ('body', (.052, -.040, .018)), 'wing2': ('wing1', (.205, .012, .0)), 'wing3': ('wing2', (.345, .030, -.04)), 'mast': ('body', (-.108, -.035, .012)), 'fan': ('mast', (-.262, .030, .083))}
NAMES = list(BONES)


def bones(m):
    v, T, raw = m['v'], m['T'], m['raw']; n = len(v); W = np.zeros((n, len(NAMES))); I = {k: i for i, k in enumerate(NAMES)}; x, y, z = raw.T; wing = m['real'] | m['built'] | m['rope']
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.sort(e, 1); e = np.unique(e, axis=0); L = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1); G = sp.coo_matrix((L, (e[:, 0], e[:, 1])), shape=(n, n)).tocsr(); G = G + G.T
    def far(seed): return np.minimum(dijkstra(G, directed=False, indices=np.flatnonzero(seed), min_only=True), 9)
    limb = {}
    # ears, tail, legs: how far it is over his skin from the tip. a = all of it, b = nothing any more
    def tip(name, seed, a, b): assert seed.any(), name; limb[name] = 1 - soft(a, b, far(seed))
    for s, k in ((1, 'L'), (-1, 'R')):
        o = (x - M) * s; ear = ~wing & (z > .105) & (o > .03); tip('ear' + k, ear & (z > .124) & (y < np.min(y[ear & (z > .124) & (o > .07)]) + .006) & (o > .05), .060, .108)
        for leg, q in (('F', z > -.02), ('B', z <= -.02)):
            g = ~wing & q & (o > .004) & (y < -.15) & (z < .09); tip('leg' + leg + k, g & (y < y[g].min() + .010), .030, .085)
    t = far(~wing & (z < z[~wing].min() + .004)); limb['tail2'] = 1 - soft(.030, .075, t); limb['tail'] = np.clip((1 - soft(.085, .135, t)) - limb['tail2'], 0, 1)
    for k, w in limb.items(): W[:, I[k]] = w * ~wing
    head = soft(.098, .135, z + .25 * (y + .06).clip(-.05, .05)) * ~wing; neck = soft(.055, .105, z + .25 * (y + .06).clip(-.05, .05)) * ~wing; ears = W[:, I['earL']] + W[:, I['earR']]; W[:, I['head']] = head * (1 - ears); W[:, I['neck']] = (neck - head).clip(0) * (1 - ears)
    for k in ('legFL', 'legFR'): W[:, I['neck']] *= 1 - W[:, I[k]]
    # the real wing bends over its whole length, the built one only at the shoulder and a little where the ribs begin
    q = m['real']; a = soft(.045, .115, x); b = soft(.150, .265, x); c = soft(.290, .410, x); W[q, I['wing1']] = (a - b).clip(0)[q]; W[q, I['wing2']] = (b - c).clip(0)[q]; W[q, I['wing3']] = c[q]
    q = m['built']; a = soft(.0, .055, -.100 - x); b = soft(.0, .035, -.243 - x); W[q, I['mast']] = (a - b).clip(0)[q]; W[q, I['fan']] = b[q]
    q = m['rope']; W[q] = 0; W[q, I['mast']] = m['along'][q]
    small = np.isin(m['piece'], [k for k in np.unique(m['piece']) if 0 < (m['piece'] == k).sum() < 300]) & ~wing          # eyes and knots move as one piece
    for k in np.unique(m['piece'][small]): s = m['piece'] == k; W[s] = W[s].mean(0)
    left = 1 - W.sum(1); W[:, 0] += left.clip(0); W /= W.sum(1, keepdims=True)
    A = (G > 0).astype(float); A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; loose = ~(small | m['rope'])
    for _ in range(4): W2 = .5 * W + .5 * (A @ W); W[loose] = W2[loose]
    return W


def cloth(m):
    """What flutters, what the light falls through."""
    v, raw, T, c = m['v'], m['raw'], m['T'], m['color']; n = len(v); e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); L = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1); short = np.full(n, 9.); np.minimum.at(short, e[:, 0], L); np.minimum.at(short, e[:, 1], L)
    fan = m['built'] & (raw[:, 0] < -.135); rib = fan & (short < .0052); rib |= fan & (np.hypot(raw[:, 0] + .235, raw[:, 1] - .115) < .035); skin = fan & ~rib
    d = cKDTree(v[rib]).query(v)[0]; red = np.where(skin, soft(.002, .016, d), 0)
    arm = np.array([[.05, -.045], [.20, .010], [.26, .055], [.38, .077], [.47, .066], [.50, .04]]); px = np.interp(raw[:, 0], arm[:, 0], arm[:, 1]); under = px - raw[:, 1]; leaf = m['real'] & (raw[:, 0] > .05) & (under > .012)
    warm = (c.max(1) > 118) | (c[:, 0] > 2.1 * c[:, 2] + 12) & (c.max(1) > 95); green = np.where(m['real'], soft(.010, .035, under) * np.where(warm, 1, .35), 0) * soft(.06, .09, raw[:, 0]); blue = np.where(m['real'], np.clip(under / .18, 0, 1), 0)
    return np.stack([red, green, blue, np.ones(n)], 1), rib


def lighter(m, W, C):
    """Takes corners away in Blender, fewer from his face. Weights and marks travel along as vertex groups."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('o'); me.from_pydata(m['v'].tolist(), [], m['T'].tolist()); me.uv_layers.new(name='UVMap').data.foreach_set('uv', m['uv'].reshape(-1).copy()); o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    allw = np.c_[W, C[:, :3]]; gs = [o.vertex_groups.new(name=f'g{i}') for i in range(allw.shape[1])]
    for i, g in enumerate(gs):
        for k in np.flatnonzero(allw[:, i] > .002): g.add([int(k)], float(allw[k, i]), 'REPLACE')
    face = m['raw']; keep = o.vertex_groups.new(name='give'); f = 1 - .85 * soft(.10, .135, face[:, 2]) * (np.abs(face[:, 0] - MID) < .075); f[m['rope']] = .5
    for k, a in enumerate(f): keep.add([k], float(a), 'REPLACE')
    for p in me.polygons: p.use_smooth = True
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = TRIS / len(m['T']); d.vertex_group = 'give'; d.vertex_group_factor = .6; d.use_collapse_triangulate = True
    q = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.array([a.co[:] for a in q.vertices]); T = np.array([list(a.vertices) for a in q.polygons]); uv = np.array([a.uv[:] for a in q.uv_layers[0].data]).reshape(-1, 3, 2); N = np.array([a.normal[:] for a in q.vertices]); w = np.zeros((len(v), allw.shape[1]))
    for i, a in enumerate(q.vertices):
        for g in a.groups:
            if g.group < w.shape[1]: w[i, g.group] = g.weight
    return v, T, uv, N, w[:, :len(NAMES)], np.c_[w[:, len(NAMES):], np.ones(len(v))].clip(0, 1)


def webp(a, size, q): b = io.BytesIO(); Image.fromarray(a).resize((size, size), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6); return b.getvalue()


def write(out, v, T, uv, N, W, C, color, bumps):
    key = np.c_[T.reshape(-1), np.round(uv.reshape(-1, 2) * 16384).astype(int)]; _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); at = T.reshape(-1)[first]; idx = inv.ravel().astype(np.uint16 if len(first) < 65536 else np.uint32); UV = uv.reshape(-1, 2)[first].astype('<f4')
    top = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, top, 1); w[w < .01] = 0; w /= w.sum(1, keepdims=True); wb = np.round(w * 255).astype(int); wb[:, 0] += 255 - wb.sum(1)
    blobs = []; views = []; acc = []
    def put(a, target=None): b = a if isinstance(a, bytes) else a.tobytes(); o = sum(len(x) for x in blobs); blobs.append(b + b'\0' * (-len(b) % 4)); views.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(b), **({'target': target} if target else {})}); return len(views) - 1
    def give(a, ct, ty, target=34962, **k): acc.append({'bufferView': put(a, target), 'componentType': ct, 'count': len(a), 'type': ty, **k}); return len(acc) - 1
    P = v[at].astype('<f4'); A = {'POSITION': give(P, 5126, 'VEC3', min=P.min(0).tolist(), max=P.max(0).tolist()), 'NORMAL': give(N[at].astype('<f4'), 5126, 'VEC3'), 'TEXCOORD_0': give(UV, 5126, 'VEC2'), 'JOINTS_0': give(top[at].astype(np.uint8), 5121, 'VEC4'), 'WEIGHTS_0': give(wb[at].astype(np.uint8), 5121, 'VEC4', normalized=True), 'COLOR_0': give(np.round(C[at] * 255).astype(np.uint8), 5121, 'VEC4', normalized=True)}
    ind = give(idx, 5123 if idx.dtype == np.uint16 else 5125, 'SCALAR', 34963); J = {k: np.array(b[1]) for k, b in BONES.items()}; ibm = np.tile(np.eye(4), (len(NAMES), 1, 1))
    for i, k in enumerate(NAMES): ibm[i, 3, :3] = -J[k]
    im = give(ibm.astype('<f4').reshape(-1, 16), 5126, 'MAT4', None); nodes = [{'name': k, 'translation': (J[k] - (J[b[0]] if b[0] else 0)).tolist(), 'children': [NAMES.index(q) for q, c in BONES.items() if c[0] == k]} for k, b in BONES.items()]
    for q in nodes:
        if not q['children']: del q['children']
    nodes.append({'name': 'orison', 'mesh': 0, 'skin': 0}); pics = [put(color), put(bumps)]
    j = {'asset': {'version': '2.0', 'generator': 'tools/atelier/orison/build.py'}, 'extensionsUsed': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0, len(NAMES)]}], 'nodes': nodes, 'skins': [{'joints': list(range(len(NAMES))), 'skeleton': 0, 'inverseBindMatrices': im}], 'meshes': [{'primitives': [{'attributes': A, 'indices': ind, 'material': 0}]}],
         'materials': [{'name': 'orison', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .95}, 'normalTexture': {'index': 1}, 'doubleSided': True}], 'images': [{'bufferView': p, 'mimeType': 'image/webp'} for p in pics], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(2)],
         'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': sum(len(b) for b in blobs)}]}
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); body = b''.join(blobs); out.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(body)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x4E4942) + body); print(out, round(out.stat().st_size / 1e6, 2), 'MB', len(T), 'triangles', len(at), 'corners')


if __name__ == '__main__':
    m = shape.flatten(shape.load(sys.argv[1])); tex = paint.paint(m); W = bones(m); C, rib = cloth(m); j, b, s = m['gltf']; p = j['images'][j['textures'][j['materials'][0]['normalTexture']['index']]['source']]; bv = j['bufferViews'][p['bufferView']]
    k = s + bv.get('byteOffset', 0); bump = np.asarray(Image.open(io.BytesIO(b[k:k + bv['byteLength']])).convert('RGB'))
    np.savez('/tmp/orison_dbg.npz', v=m['v'], W=W, C=C, raw=m['raw']); write(OUT, *lighter(m, W, C), webp(tex, COLOR, 88), webp(bump, BUMPS, 82))
