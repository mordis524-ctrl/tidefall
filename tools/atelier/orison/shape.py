"""ORISON, step 1: the owner's Meshy model (branch `originals`, bosses/orison/orison_meshy.glb, never changed), both wings laid flat for flying. numpy only.
Everything here in the model's own axes: y up, he looks at +z, his left (the real wing) is +x. His middle is at x = -.03."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from dyemap import read_glb, accessor, base_texture   # noqa: E402

MID = -.03
# real wing: turned around the line from its shoulder to its tip. built wing: turned the same way, then swung back, because its mast would point forward
REAL = dict(at=np.array([.052, -.045, .018]), to=np.array([.46, .03, -.085]), pitch=-66, yaw=0, roll=3, near=.045, far=.150)
BUILT = dict(at=np.array([-.108, -.035, .012]), pitch=-66, yaw=-27, roll=-1, near=.045, far=.150)
ROPE = dict(a=np.array([-.045, .0005, .0435]), b=np.array([-.1985, .1005, .010]))


def turn(axis, deg):
    """Rotation matrices (n,3,3) around one axis, a different angle for everybody."""
    a = np.asarray(axis, float); a = a / np.linalg.norm(a); t = np.radians(np.atleast_1d(deg)); c, s = np.cos(t), np.sin(t); x, y, z = a
    K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3)[None] * c[:, None, None] + s[:, None, None] * K[None] + (1 - c)[:, None, None] * np.outer(a, a)[None]


def soft(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def pieces(T, n):
    import scipy.sparse as sp, scipy.sparse.csgraph as cg
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); return cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)[1]


def load(path):
    j, b, s = read_glb(str(path)); p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    v, uv = accessor(j, b, s, at['POSITION']).astype(float), accessor(j, b, s, at['TEXCOORD_0']).astype(float); t = accessor(j, b, s, p['indices']).astype(int).reshape(-1, 3)
    u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); im = np.asarray(base_texture(j, b, s, p).convert('RGB')); H, W = im.shape[:2]
    c = np.zeros((len(u), 3)); k = np.zeros(len(u)); q = im[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)]; np.add.at(c, inv, q); np.add.at(k, inv, 1)
    T = inv[t]; L = pieces(T, len(u)); rope = L == L[np.argmin(np.linalg.norm(u - (ROPE['a'] + ROPE['b']) / 2, axis=1) + (np.bincount(L)[L] > 300) * 9)]
    return dict(raw=u, v=u.copy(), T=T, uv=uv[t], color=c / k[:, None], rope=rope, piece=L, gltf=(j, b, s), tex=im)


def parts(m):
    """Which corner belongs to which wing."""
    x, y, z = m['raw'].T; ear = (z > .108) & (y < .01)
    real = (x > .045) & ~ear & ~((y < -.10) & (x < .1)) & ~((x < .062) & (y > -.0) ) ; built = (x < -.105) & ~ear & ~((y < -.10) & (x > -.16)) & ~m['rope']
    return real, built


def flatten(m):
    real, built = parts(m); v = m['v']
    for who, W, side in ((real, REAL, 1), (built, BUILT, -1)):
        p = m['raw'][who]; d = (p[:, 0] - W['at'][0]) * side; k = soft(0, W['far'] - W['near'], d); q = p - W['at']
        axis = (W['to'] - W['at']) if 'to' in W else np.array([1., 0, 0])
        R = turn([0, 1, 0], W['yaw'] * k) @ turn([0, 0, 1], W['roll'] * k) @ turn(axis, W['pitch'] * k * -1)
        v[who] = np.einsum('nij,nj->ni', R, q) + W['at']
        if side < 0: full = (turn([0, 1, 0], W['yaw']) @ turn([0, 0, 1], W['roll']) @ turn(axis, -W['pitch']))[0]; m['mast'] = full @ (ROPE['b'] - W['at']) + W['at']
    # the rope: straight from the frame on his back to the mast, as thick as before
    a, b, c = ROPE['a'], ROPE['b'], m['mast']; r = m['rope']; L = b - a; t = (m['raw'][r] - a) @ L / (L @ L); off = m['raw'][r] - a - t[:, None] * L; n0, n1 = L / np.linalg.norm(L), (c - a) / np.linalg.norm(c - a); ax = np.cross(n0, n1)
    R = turn(ax, np.degrees(np.arccos(n0 @ n1)))[0]; v[r] = a + np.clip(t, -.05, 1.05)[:, None] * (c - a) + off @ R.T; m['along'] = np.zeros(len(v)); m['along'][r] = np.clip(t, 0, 1)
    m['real'], m['built'] = real, built
    return m


def write_obj_glb(m, out):
    """A plain look at it, with the raw picture (only for checks)."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('o'); me.from_pydata(np.c_[m['v'][:, 0], -m['v'][:, 2], m['v'][:, 1]].tolist(), [], m['T'].tolist()); me.update()
    l = me.uv_layers.new(name='UVMap'); uv = m['uv'].reshape(-1, 2).copy(); uv[:, 1] = 1 - uv[:, 1]; l.data.foreach_set('uv', uv.ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    from PIL import Image
    Image.fromarray(m['tex']).save('/tmp/orison_tex.png'); mat = bpy.data.materials.new('o'); mat.use_nodes = True; n = mat.node_tree.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load('/tmp/orison_tex.png'); bs = mat.node_tree.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = .9; mat.node_tree.links.new(n.outputs[0], bs.inputs[0]); me.materials.append(mat)
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); return o


if __name__ == '__main__':
    sys.path.insert(0, '/home/claude/work/scripts'); import shot
    m = flatten(load(sys.argv[1])); print('span', np.ptp(m['v'][:, 0]), 'mast', m['mast']); write_obj_glb(m, None)
    shot.sheet([[0, 0], [0, -89], [0, 89], [90, 0], [270, 0], [300, -35], [60, -35], [300, 25, -.15, 0, 0, .45], [60, 25, .12, 0, 0, .45]], sys.argv[2], 640)
