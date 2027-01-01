"""A Mixamo motion (.fbx, T-pose skeleton) put onto one of our heroes, fingers too.
  python3 tools/films/retarget_mixamo.py <motion.fbx> assets/models/hero_nolan.glb assets/films/<name>.json
Needs bpy (only to read the fbx). Rest poses differ (T against his relaxed A), so each arm, leg and finger bone is first turned the way
the motion's T-pose points, then gets the motion's turns. Feet are pinned while they stand and solved to the floor (no sliding)."""
import sys, json
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q, Slerp, RotationSpline
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'blender-heroes' / 'rig'))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from glb import read_glb, accessor, quat_mat
from names import usual as bare          # both skeletons our people have, by one name

LEAD, TAIL, FPS = .7, 1.3, 60           # seconds he stands before and sits after
EASE = .4                               # the first seconds of the recording start softly
STEP = .055                             # how high the stepping foot goes (meters). The recording's 2 cm read as a slide

def read_fbx(path):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=path)
    A = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; S = bpy.context.scene; a = bpy.data.actions[0]
    first, last = (int(round(x)) for x in a.frame_range); fps = S.render.fps / S.render.fps_base
    names = [bare(b.name) for b in A.data.bones]; M = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)   # z up -> y up
    def split(m):
        m = np.array(m); r = m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0); return M @ r @ M.T, M @ m[:3, 3]
    rest = {n: split(A.matrix_world @ b.matrix_local) for n, b in zip(names, A.data.bones)}; frames = []
    for f in range(first, last + 1):
        S.frame_set(f); frames.append({bare(b.name): split(A.matrix_world @ b.matrix) for b in A.pose.bones})
    turn = {n: np.stack([fr[n][0] @ rest[n][0].T for fr in frames]) for n in names}; at = {n: np.stack([fr[n][1] for fr in frames]) for n in names}
    return turn, at, {n: rest[n][1] for n in names}, fps

def unit(v): return v / np.linalg.norm(v)
def arc(a, b):
    a, b = unit(a), unit(b); c = np.cross(a, b); s = np.linalg.norm(c); d = a @ b
    return np.eye(3) if s < 1e-8 else Q.from_rotvec(c / s * np.arctan2(s, d)).as_matrix()
def frame(d, across):
    x = unit(d); z = unit(across - x * (across @ x)); return np.stack([x, np.cross(z, x), z], 1)
def smooth(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)

class Body:
    def __init__(self, path):
        j, b, s = read_glb(str(path)); sk = j['skins'][0]; nodes = j['nodes']
        up = {c: i for i, x in enumerate(nodes) for c in x.get('children', [])}
        def local(x):
            m = np.eye(4); m[:3, :3] = quat_mat(np.array(x.get('rotation', [0, 0, 0, 1.]), float)) * np.array(x.get('scale', [1, 1, 1.])); m[:3, 3] = x.get('translation', [0, 0, 0]); return m
        def world(i): return local(nodes[i]) if i not in up else world(up[i]) @ local(nodes[i])
        self.names = [bare(nodes[i]['name']) for i in sk['joints']]; self.full = {bare(nodes[i]['name']): nodes[i]['name'] for i in sk['joints']}
        own = set(sk['joints']); self.parent = {bare(nodes[i]['name']): bare(nodes[up[i]]['name']) if up.get(i) in own else None for i in sk['joints']}
        self.W = {bare(nodes[i]['name']): world(i) for i in sk['joints']}
        self.R = {n: m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0) for n, m in self.W.items()}; self.P = {n: m[:3, 3] for n, m in self.W.items()}
        self.above = world(up[sk['joints'][self.names.index('Hips')]]) if sk['joints'][self.names.index('Hips')] in up else np.eye(4)
        order = []
        while len(order) < len(self.names):
            order += [n for n in self.names if n not in order and (self.parent[n] is None or self.parent[n] in order)]
        self.order = order
        self.off = {n: self.R[self.parent[n]].T @ (self.P[n] - self.P[self.parent[n]]) for n in order if self.parent[n]}
        ibm = accessor(j, b, s, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); self.ibm = ibm
        V, J, K, T = [], [], [], []; base = 0
        for m in j['meshes']:
            for p in m['primitives']:
                if 'JOINTS_0' not in p['attributes']: continue
                v = accessor(j, b, s, p['attributes']['POSITION']); V.append(v); J.append(accessor(j, b, s, p['attributes']['JOINTS_0']).astype(int)); K.append(accessor(j, b, s, p['attributes']['WEIGHTS_0']).astype(float))
                T.append(accessor(j, b, s, p['indices']).reshape(-1, 3).astype(int) + base); base += len(v)
        self.V, self.J, self.K, self.T = np.concatenate(V), np.concatenate(J), np.concatenate(K), np.concatenate(T)
        self.K = self.K / self.K.sum(1, keepdims=True); self.main = np.array(self.names)[self.J[np.arange(len(self.J)), self.K.argmax(1)]]

    def places(self, W, hips):
        P = {}
        for n in self.order:
            p = self.parent[n]; P[n] = hips.copy() if n == 'Hips' else P[p] + W[p] @ self.off[n]
        return P

    def skin(self, W, P):
        M = np.stack([np.block([[W[n], P[n][:, None]], [np.zeros((1, 3)), np.ones((1, 1))]]) for n in self.names]) @ self.ibm
        v = np.c_[self.V, np.ones(len(self.V))]
        return sum(self.K[:, i, None] * np.einsum('nij,nj->ni', M[self.J[:, i]], v)[:, :3] for i in range(4))

def gentle(n, sigma):
    r = int(3 * sigma) + 1; g = np.exp(-.5 * (np.arange(-r, r + 1) / sigma) ** 2); return r, g / g.sum()
def soften(a, sigma):
    r, g = gentle(len(a), sigma); p = np.pad(a, ((r, r), (0, 0)), 'edge'); return np.stack([np.convolve(p[:, i], g, 'valid') for i in range(a.shape[1])], 1)
def soften_turns(m, sigma):
    r, g = gentle(len(m), sigma); q = Q.from_matrix(m); idx = np.clip(np.arange(len(m))[:, None] + np.arange(-r, r + 1), 0, len(m) - 1)
    return np.stack([q[i].mean(g).as_matrix() for i in idx])

def retime(turn, at, sfps):
    """to our own clock, 60 a second: a still start, a soft beginning, and he stays sitting. Smooth curves between the recorded pictures"""
    src = np.arange(len(at['Hips'])) / sfps; L = src[-1]; total = LEAD + L + EASE / 2 + TAIL; M = int(round(total * FPS)) + 1; out_t = np.arange(M) / FPS
    u = np.clip(out_t - LEAD, 0, None); when = np.clip(np.where(u < EASE, u * u / (2 * EASE), u - EASE / 2), 0, L)
    turn = {n: soften_turns(RotationSpline(src, Q.from_matrix(m))(when).as_matrix(), 2.) for n, m in turn.items()}
    at = {n: soften(PchipInterpolator(src, a)(when), 2.) for n, a in at.items()}
    return turn, at, out_t, total

def normals(v, T):
    n = np.zeros_like(v); f = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]])
    for i in range(3): np.add.at(n, T[:, i], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

def sunk(B, W, P, side, margin=.011):
    """how far his hand is inside his own leg, on the drawn skin: the push that brings it out"""
    v = B.skin(W, P); legs = np.array([any(m.endswith(x) for x in ('UpLeg', 'Leg', 'Hips')) for m in B.main]); hand = np.array([m.startswith(side + 'Hand') for m in B.main])
    L = v[legs]; H = v[hand]; N = normals(v, B.T)[legs]; tree = cKDTree(L); dist, near = tree.query(H, k=1)
    depth = margin - np.einsum('ij,ij->i', H - L[near], N[near]); depth[(dist > .05) | (depth < 0)] = 0
    if depth.max() <= 0: return np.zeros(3)
    deep = depth > .6 * depth.max(); way = unit((N[near][deep] * depth[deep, None]).sum(0)); return way * depth.max()

def hands_out(B, poses):
    """where fingers would go into his thighs or knees (his legs are shorter than the motion's), the arm lifts the hand onto them"""
    for side in ('Left', 'Right'):
        for turn_ in range(6):
            push = np.stack([sunk(B, W, B.places(W, h), side) for W, h in poses]); size = np.linalg.norm(push, axis=1)
            if size.max() < .002: break
            wide = np.stack([push[max(0, i - 6) + size[max(0, i - 6):i + 7].argmax()] for i in range(len(push))]); soft = soften(wide, 4.)
            for (W, h), mv in zip(poses, soft):
                if np.linalg.norm(mv) < 1e-4: continue
                P = B.places(W, h); a, e, w = P[side + 'Arm'], P[side + 'ForeArm'], P[side + 'Hand']; l1 = np.linalg.norm(B.off[side + 'ForeArm']); l2 = np.linalg.norm(B.off[side + 'Hand'])
                t = w + mv; D = np.clip(np.linalg.norm(t - a), abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4); ax = unit(t - a); pole = e - (a + w) / 2; pole = unit(pole - ax * (pole @ ax))
                x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); elbow = a + ax * x + pole * np.sqrt(max(0, l1 * l1 - x * x))
                W[side + 'Arm'] = arc(e - a, elbow - a) @ W[side + 'Arm']; W[side + 'ForeArm'] = arc(w - e, a + ax * D - elbow) @ W[side + 'ForeArm']
            print(side, 'hand was up to %.3f m inside his leg (pass %d)' % (size.max(), turn_ + 1))

def main(fbx, model, out):
    turn, at, rest, sfps = read_fbx(fbx); B = Body(model); turn, at, out_t, total = retime(turn, at, sfps); sfps = FPS; N = len(at['Hips'])
    names = B.names
    # 1) his bones turned to point as the motion's T-pose does
    C = {n: np.eye(3) for n in names}
    d = lambda P, a, b: P[b] - P[a]
    for s in ('Left', 'Right'):
        C[s + 'Arm'] = arc(d(B.P, s + 'Arm', s + 'ForeArm'), d(rest, s + 'Arm', s + 'ForeArm'))
        ours = lambda a, b: frame(d(B.P, a, b), d(B.P, s + 'HandIndex1', s + 'HandPinky1')); theirs = lambda a, b: frame(d(rest, a, b), d(rest, s + 'HandIndex1', s + 'HandPinky1'))
        C[s + 'ForeArm'] = theirs(s + 'ForeArm', s + 'Hand') @ ours(s + 'ForeArm', s + 'Hand').T
        C[s + 'Hand'] = theirs(s + 'Hand', s + 'HandMiddle1') @ ours(s + 'Hand', s + 'HandMiddle1').T
        for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
            for i in (1, 2, 3):
                n = f'{s}Hand{f}{i}'
                if n not in names: continue
                a = B.P[n]; nxt = f'{s}Hand{f}{i + 1}'
                if nxt in B.P: tip = B.P[nxt]
                else:                                   # the last joint: its tip is the far end of the skin that hangs on it
                    v = B.V[B.main == n]; way = unit(a - B.P[f'{s}Hand{f}{i - 1}']); far = (v - a) @ way
                    tip = v[far > np.quantile(far, .85)].mean(0) if len(v) > 4 else a + way
                base = C[s + 'Hand']
                C[n] = arc(base @ (tip - a), rest[f'{s}Hand{f}{i + 1}'] - rest[n]) @ base
        C[s + 'UpLeg'] = arc(d(B.P, s + 'UpLeg', s + 'Leg'), d(rest, s + 'UpLeg', s + 'Leg'))
        C[s + 'Leg'] = arc(d(B.P, s + 'Leg', s + 'Foot'), d(rest, s + 'Leg', s + 'Foot'))
        flat = lambda P: d(P, s + 'Foot', s + 'ToeBase') * [1, 0, 1]
        C[s + 'Foot'] = C[s + 'ToeBase'] = arc(flat(B.P), flat(rest))
    mapped = [n for n in names if n in turn]
    # 2) legs' length decides how far the hips travel
    leg = lambda P: sum(np.linalg.norm(P['Left' + b] - P['Left' + a]) for a, b in (('UpLeg', 'Leg'), ('Leg', 'Foot')))
    k = leg(B.P) / leg(rest); wide = abs(B.P['LeftUpLeg'][0]) / abs(rest['LeftUpLeg'][0])
    scale = np.array([wide, k, k]); hips = B.P['Hips'] + (at['Hips'] - rest['Hips']) * k
    # 3) feet: pinned while they stand, lifted a little while they step
    ankle, footR, toeR, steps = {}, {}, {}, {}
    for s in ('Left', 'Right'):
        a = at[s + 'Foot']; speed = np.linalg.norm(np.gradient(a, axis=0), axis=1) * sfps
        go = np.where(speed > .04)[0]; tgt = a * scale; tgt[:, 1] = B.P[s + 'Foot'][1] + (a[:, 1] - rest[s + 'Foot'][1]) * k
        F = turn[s + 'Foot'].copy(); Tt = turn[s + 'ToeBase'].copy()
        flat = Q.from_matrix(F[-1]).as_euler('YXZ'); flat = Q.from_euler('Y', flat[0]).as_matrix(), Q.from_euler('Y', Q.from_matrix(F[0]).as_euler('YXZ')[0]).as_matrix()
        first, last = (go[0], go[-1]) if len(go) else (N, N)
        A, Z = tgt[0].copy(), tgt[-1].copy(); A[1] = Z[1] = B.P[s + 'Foot'][1]
        if len(go):
            tgt[:first] = A; tgt[last + 1:] = Z
            for f in range(first, last + 1):           # up first, then across, then down: nothing moves along the floor
                u = (f - first) / max(1, last - first); tgt[f] = A + (Z - A) * smooth((u - .18) / .68); tgt[f, 1] += STEP * np.sin(np.pi * u) ** 2
            for f in range(N):
                u = (f - first) / max(1, last - first); w = smooth(u * 4) * smooth((1 - u) * 4)
                rot = Q.from_matrix([flat[1] if u < .5 else flat[0], turn[s + 'Foot'][f]]); F[f] = Slerp([0, 1], rot)(w).as_matrix(); Tt[f] = Slerp([0, 1], Q.from_matrix([flat[1] if u < .5 else flat[0], turn[s + 'ToeBase'][f]]))(w).as_matrix()
        else:
            tgt[:] = A; F[:] = flat[0]; Tt[:] = flat[0]
        ankle[s], footR[s], toeR[s], steps[s] = tgt, F, Tt, (int(first), int(last))
    # a leg can't get longer: where a pinned foot is out of reach his hips sink a little, smoothly
    drop = np.zeros(N)
    for s in ('Left', 'Right'):
        h = hips + turn['Hips'] @ B.off[s + 'UpLeg']; t = ankle[s]; r = .997 * (np.linalg.norm(B.off[s + 'Leg']) + np.linalg.norm(B.off[s + 'Foot']))
        side = np.hypot(h[:, 0] - t[:, 0], h[:, 2] - t[:, 2]); drop = np.maximum(drop, h[:, 1] - (t[:, 1] + np.sqrt(np.maximum(r * r - side ** 2, 0))))
    wide_ = np.array([drop[max(0, i - 4):i + 5].max() for i in range(N)]); bell = np.hanning(11)[1:-1]; soft = np.convolve(np.pad(wide_, 4, 'edge'), bell / bell.sum(), 'valid')
    hips = hips - soft[:, None] * [0, 1, 0]; print('hips lowered by up to %.3f m to keep the feet still' % soft.max())
    # 4) every recorded picture on him
    poses = []
    for f in range(N):
        W = {}
        for n in B.order:
            p = B.parent[n]
            W[n] = turn[n][f] @ C[n] @ B.R[n] if n in turn else W[p] @ B.R[p].T @ B.R[n]
        P = B.places(W, hips[f])
        for s in ('Left', 'Right'):
            W[s + 'Foot'] = footR[s][f] @ C[s + 'Foot'] @ B.R[s + 'Foot']; W[s + 'ToeBase'] = toeR[s][f] @ C[s + 'ToeBase'] @ B.R[s + 'ToeBase']
            h, kn, an = P[s + 'UpLeg'], P[s + 'Leg'], P[s + 'Foot']; l1 = np.linalg.norm(B.off[s + 'Leg']); l2 = np.linalg.norm(B.off[s + 'Foot'])
            t = ankle[s][f]; D = np.clip(np.linalg.norm(t - h), abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4); e = unit(t - h)
            pole = (kn - (h + an) / 2) + .08 * (turn['Hips'][f] @ [0, 0, 1.]); pole = unit(pole - e * (pole @ e))
            a = (l1 * l1 - l2 * l2 + D * D) / (2 * D); knee = h + e * a + pole * np.sqrt(max(0, l1 * l1 - a * a))
            W[s + 'UpLeg'] = arc(kn - h, knee - h) @ W[s + 'UpLeg']; W[s + 'Leg'] = arc(an - kn, (h + e * D) - knee) @ W[s + 'Leg']
        poses.append((W, hips[f].copy()))
    hands_out(B, poses)
    local = {n: Q.from_matrix([(B.above[:3, :3] if B.parent[n] is None else W[B.parent[n]]).T @ W[n] for W, _ in poses]) for n in names}
    rots = dict(local); hp = np.stack([h for _, h in poses]); M = N
    # 5) a little breathing keeps the still parts alive
    breath = np.radians(.8) * np.sin(2 * np.pi * out_t / 3.4)
    for bone, part in (('Spine1', 1.), ('Neck', -.6), ('LeftShoulder', -.3), ('RightShoulder', -.3)):
        axis = np.array([1., 0, 0]); rots[bone] = Q.from_rotvec([B.R[B.parent[bone]].T @ axis * (b * part) for b in breath]) * rots[bone]
    hinv = np.linalg.inv(B.above); hp_local = hp @ hinv[:3, :3].T + hinv[:3, 3]
    def q4(r):
        q = r.as_quat()
        for i in range(1, len(q)):
            if q[i] @ q[i - 1] < 0: q[i] = -q[i]
        return np.round(q, 5).ravel().tolist()
    W, _ = poses[-1]; v = B.skin(W, B.places(W, hp[-1])); h = hp[-1]
    part = np.isin(B.main, ['Hips', 'LeftUpLeg', 'RightUpLeg']) & (v[:, 2] < h[2] + .12) & (np.abs(v[:, 0] - h[0]) < .22)
    top = float(np.quantile(v[part, 1], .03)); seat = dict(top=round(top, 3), wide=.62, deep=.42, back=-.02)
    print('seat top %.3f m, hips at %.3f' % (top, h[1]))
    json.dump(dict(seat=seat, fps=FPS, frames=M, long=round(total, 3), hips=np.round(hp_local, 5).ravel().tolist(), bones={B.full[n]: q4(rots[n]) for n in names}), open(out, 'w'), separators=(',', ':'))
    return dict(B=B, rots=rots, hips=hp, M=M, steps=steps, k=k)

def world_of(R, i):
    B = R['B']; W = {}
    for n in B.order:
        p = B.parent[n]; W[n] = (B.above[:3, :3] if p is None else W[p]) @ R['rots'][n][i].as_matrix()
    return W, B.places(W, R['hips'][i])

def report(R):
    """foot sliding, floor, jerks and hands in the legs, measured on his drawn skin"""
    B = R['B']; P = []; low = []
    for i in range(R['M']):
        W, p = world_of(R, i); P.append(p)
    print('frames', R['M'], 'hips travel scale %.3f' % R['k'], 'steps (our frames)', R['steps'])
    for s in ('Left', 'Right'):
        a = np.array([p[s + 'Foot'] for p in P]); sp = np.linalg.norm(np.diff(a, axis=0), axis=1) * FPS
        stand = (a[1:, 1] < B.P[s + 'Foot'][1] + .004) & (a[:-1, 1] < B.P[s + 'Foot'][1] + .004)
        print(s, 'foot: moved while on the floor, worst %.3f m/s, sum %.4f m; lifts %.3f m' % (sp[stand].max(), sp[stand].sum() / FPS, a[:, 1].max() - B.P[s + 'Foot'][1]))
    for s in ('Left', 'Right'):
        left = [np.linalg.norm(sunk(B, *world_of(R, i), s, 0.)) for i in range(R['M'])]; print(s, 'hand still inside his leg: worst %.3f m' % max(left))
    for n in ('Hips', 'Head', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg'):
        a = np.array([p[n] for p in P]); v = np.diff(a, axis=0) * FPS; acc = np.linalg.norm(np.diff(v, axis=0), axis=1) * FPS
        print(n, 'top speed %.2f m/s, top jolt %.1f m/s2 at %.2fs, first step %.3f' % (np.linalg.norm(v, axis=1).max(), acc.max(), acc.argmax() / FPS, np.linalg.norm(v[0])))

if __name__ == '__main__':
    report(main(*sys.argv[1:4]))
