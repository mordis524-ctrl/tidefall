"""Small tools for the new Minnow's mesh: her raw model, rays into it, cutting along a line, sewing two open edges together. numpy, scipy, trimesh + embreex, Pillow."""
import io, json, struct, sys
from pathlib import Path
import numpy as np, trimesh
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from dyemap import read_glb, accessor          # noqa: E402

unit = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Raw:
    """the owner's model as it came: v, n, uv, f, shell (which piece a triangle belongs to), and its picture"""
    def __init__(s, path):
        j, b, o = read_glb(str(path)); p = j['meshes'][0]['primitives'][0]; at = p['attributes']
        s.v, s.n, s.uv = (accessor(j, b, o, at[k]).astype(float) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0')); s.f = accessor(j, b, o, p['indices']).astype(int).reshape(-1, 3)
        im = j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; w = j['bufferViews'][im['bufferView']]
        s.tex = np.asarray(Image.open(io.BytesIO(b[o + w.get('byteOffset', 0):][:w['byteLength']])).convert('RGB')).astype(np.float32); s.shell = shells(s.v, s.f)

    def at(s, uv):
        """the picture at these places, soft between its dots"""
        S = len(s.tex); q = (uv % 1) * S - .5; i = np.floor(q).astype(int); t = q - i; g = lambda a, b: s.tex[np.clip(i[:, 1] + b, 0, S - 1), np.clip(i[:, 0] + a, 0, S - 1)]
        return (g(0, 0) * (1 - t[:, :1]) + g(1, 0) * t[:, :1]) * (1 - t[:, 1:]) + (g(0, 1) * (1 - t[:, :1]) + g(1, 1) * t[:, :1]) * t[:, 1:]


def shells(v, f):
    _, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); T = inv.ravel()[f]; e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); tri = np.tile(np.arange(len(T)), 3)
    k = e[:, 0].astype(np.int64) * (T.max() + 1) + e[:, 1]; o = np.argsort(k, kind='stable'); k, tri = k[o], tri[o]; q = k[1:] == k[:-1]
    return connected_components(coo_matrix((np.ones(q.sum()), (tri[1:][q], tri[:-1][q])), (len(T),) * 2), False)[1]


def weld(v, f, digits=6):
    u, inv = np.unique(np.round(v, digits), axis=0, return_inverse=True); f = inv.ravel()[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; return tidy(u, f)
def tidy(v, f): used, i = np.unique(f, return_inverse=True); return v[used], i.reshape(-1, 3)


class Rays:
    def __init__(s, v, f, raw_f=None): s.v, s.f = v, f; s.m = trimesh.Trimesh(v, f, process=False); s.r = RayMeshIntersector(s.m)
    def hit(s, o, d):
        """-> where each ray lands (nan = nowhere), which triangle (-1), and how far along its corners"""
        o = np.asarray(o, float); d = np.broadcast_to(np.asarray(d, float), o.shape); loc, ir, it = s.r.intersects_location(o, d, multiple_hits=False); T = np.full(len(o), -1); T[ir] = it; P = np.full((len(o), 3), np.nan); P[ir] = loc; B = np.zeros((len(o), 3))
        if len(it): B[ir] = np.nan_to_num(trimesh.triangles.points_to_barycentric(s.v[s.f[it]], loc))
        return P, T, B
    def front(s, x, y): x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); return s.hit(np.c_[x.ravel(), y.ravel(), np.full(x.size, .5)], [0, 0, -1.])[0][:, 2].reshape(x.shape)


def split(v, f, d, near=None):
    """cut along d = 0 (one number for every corner): the corners, the triangles where d > 0, and the others. near = only these triangles may be cut"""
    d = np.where(np.abs(d) < 1e-6, 1e-6, d); V = list(v); made = {}; up, dn = [], []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in made: a, b = k; t = d[a] / (d[a] - d[b]); V.append(v[a] + (v[b] - v[a]) * t); made[k] = len(V) - 1
        return made[k]
    for q, t in enumerate(f):
        s = d[t] > 0
        if s.all() or not s.any() or (near is not None and not near[q]): (up if d[t].mean() > 0 else dn).append(list(t)); continue
        one = np.where(s == (s.sum() == 1))[0][0]; a, b, c = t[one], t[(one + 1) % 3], t[(one + 2) % 3]; m, k = mid(a, b), mid(a, c); A, B = (up, dn) if s[one] else (dn, up); A.append([a, m, k]); B += [[m, b, c], [m, c, k]]
    return np.array(V), np.array(up, int).reshape(-1, 3), np.array(dn, int).reshape(-1, 3)


def rings(f):
    """the open edges as rings of corners, in the order that sews on to them"""
    E = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); has = set(map(tuple, E)); nxt = {}
    for a, b in has:
        if (b, a) not in has: nxt.setdefault(a, []).append(b)
    out = []
    while any(nxt.values()):
        r = [next(k for k, l in nxt.items() if l)]
        while nxt.get(r[-1]):
            x = nxt[r[-1]].pop()
            if x in r: i = r.index(x); out.append(r[i:]); r = r[:i + 1]
            else: r.append(x)
    return out


def sew(A, B, ta, tb, closed=True):
    """triangles between two rows of corners. ta, tb = where each corner is along its row (rising; closed: 0 .. 1 around)"""
    oa, ob = np.argsort(ta), np.argsort(tb); A, ta, B, tb = np.array(A)[oa], np.array(ta, float)[oa], np.array(B)[ob], np.array(tb, float)[ob]
    if closed: k = int(np.argmin(np.abs((tb - ta[0] + .5) % 1 - .5))); B = np.roll(B, -k); tb = np.roll(tb, -k); tb = tb + (tb < tb[0] - 1e-9); tb += np.round(ta[0] - tb[0]); A = np.r_[A, A[0]]; ta = np.r_[ta, ta[0] + 1]; B = np.r_[B, B[0]]; tb = np.r_[tb, tb[0] + 1]
    F = []; i = j = 0
    while i < len(A) - 1 or j < len(B) - 1:
        if j == len(B) - 1 or (i < len(A) - 1 and ta[i + 1] + ta[i] <= tb[j + 1] + tb[j]): F.append([A[i], A[i + 1], B[j]]); i += 1
        else: F.append([A[i], B[j + 1], B[j]]); j += 1
    return np.array(F)


def toward(v, f, way):
    """turn the triangles so they look where `way` points (one direction, or one for each)"""
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); back = (n * way).sum(1) < 0; f = f.copy(); f[back] = f[back][:, ::-1]; return f


def normals(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); o = np.zeros_like(v)
    for k in range(3): np.add.at(o, f[:, k], n)
    return unit(o)


def relax(v, f, k, times=12):
    """soften the surface: every corner moves toward the middle of its neighbors, k = how much (0 = stays)"""
    from scipy.sparse import diags
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v),) * 2).tocsr(); A = ((A + A.T) > 0).astype(float); A = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; v = v.copy(); k = np.asarray(k, float)[:, None]
    for i in range(times): v = v + k * (A @ v - v); v = v - k * .30 * (A @ v - v) if i % 2 else v
    return v


def soft_normals(v, f, where, r):
    """the light on these corners is the mean of what lies around them, r wide: no small teeth where two kinds of net meet"""
    n = normals(v, f); o = n.copy(); t = cKDTree(v); ids = np.where(where)[0]
    for i, near in zip(ids, t.query_ball_point(v[ids], r)): w = np.exp(-2 * (((v[near] - v[i]) ** 2).sum(1) / r ** 2)) * np.clip(o[near] @ o[i], 0, 1); n[i] = (o[near] * w[:, None]).sum(0)
    return unit(n)
