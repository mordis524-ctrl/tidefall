"""Real human moves for a body of ours: takes a model the owner animated on the Meshy website (free there) and puts its moves on our own rig.

Both files hold the SAME mesh in the same pose, so nothing has to be guessed: every bone of ours turns in the world exactly as Meshy's bone of
that name turns. What this file adds is the cut (from, contact, to), the timing the game needs, and the place of the hips."""
import sys
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as Q, Slerp
from glb import read_glb, accessor, bare, quat_mat


class Moves:
    def __init__(self, path, height):
        """bones, resting places and all clips of the owner's file as turns in the world, 60 a second"""
        j, b, s = read_glb(str(path)); sk = j['skins'][0]; nodes = j['nodes']; self.j, self.b, self.s = j, b, s
        up = {c: i for i, x in enumerate(nodes) for c in x.get('children', [])}; ibm = accessor(j, b, s, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
        self.names = [bare(nodes[n]['name']) for n in sk['joints']]; self.at = dict(zip(self.names, sk['joints'])); own = set(sk['joints'])
        top = np.eye(4); i = up.get(self.at['Hips'])
        while i is not None: top = self.local(nodes[i]) @ top; i = up.get(i)
        self.top = top; self.parent = {n: bare(nodes[up[k]]['name']) if up.get(k) in own else None for n, k in self.at.items()}
        v = accessor(j, b, s, j['meshes'][0]['primitives'][0]['attributes']['POSITION']); rest = {n: np.linalg.inv(m) for n, m in zip(self.names, ibm)}
        self.k = height / np.ptp(v[:, 1]); self.low = v[:, 1].min(); self.rest = {n: m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0) for n, m in rest.items()}; self.place = {n: (m[:3, 3] - [0, self.low, 0]) * self.k for n, m in rest.items()}
        self.clips = {a['name']: self.play(a) for a in j['animations']}

    @staticmethod
    def local(x):
        m = np.eye(4); m[:3, :3] = quat_mat(np.array(x.get('rotation', [0, 0, 0, 1.]), float)) * np.array(x.get('scale', [1, 1, 1.])); m[:3, 3] = x.get('translation', [0, 0, 0]); return m

    def play(self, a, fps=60):
        j, b, s = self.j, self.b, self.s; tr = {}; T = 0
        for c in a['channels']:
            x = a['samplers'][c['sampler']]; t = accessor(j, b, s, x['input'])[:, 0]; tr[(c['target']['node'], c['target']['path'])] = (t, accessor(j, b, s, x['output'])); T = max(T, t[-1])
        N = int(round(T * fps)) + 1; at = np.minimum(np.arange(N) / fps, T); R = {}; p = {}; big = np.linalg.norm(self.top[:3, 0]); Rt = self.top[:3, :3] / big
        for n in self.names:
            k = self.at[n]; q = tr.get((k, 'rotation')); base = self.j['nodes'][k].get('rotation', [0, 0, 0, 1.]); L = np.repeat(quat_mat(np.array(base, float))[None], N, 0) if q is None else (Slerp(q[0], Q.from_quat(q[1]))(np.clip(at, q[0][0], q[0][-1])).as_matrix() if len(q[0]) > 1 else np.repeat(quat_mat(q[1]), N, 0))
            par = self.parent[n]; R[n] = Rt @ L if par is None else R[par] @ L
        q = tr[(self.at['Hips'], 'translation')]; h = np.stack([np.interp(at, q[0], q[1][:, i]) for i in range(3)], 1); h = (h @ self.top[:3, :3].T + self.top[:3, 3] - [0, self.low, 0]) * self.k
        return dict(R=R, hips=h, n=N, fps=fps)

    def cut(self, name, keys, fps=30, loop=False, drift=1., yaw=0., turn=0.):
        """keys = [(second in his clip, second in ours)...]: the timing runs smoothly through them. drift = how much of the travel is taken out.
        turn = take this many full turns around the up axis out (a spin: the game turns him). -> world turns per bone, hips"""
        c = self.clips[name]; src, dst = np.array(keys, float).T; N = int(round(dst[-1] * fps)) + 1; at = PchipInterpolator(dst, src)(np.minimum(np.arange(N) / fps, dst[-1])); f = np.arange(c['n']) / c['fps']; R = {n: Slerp(f, Q.from_matrix(r))(np.clip(at, 0, f[-1])).as_matrix() for n, r in c['R'].items()}
        h = np.stack([np.interp(at, f, c['hips'][:, i]) for i in range(3)], 1); t = np.arange(N) / (N - 1)
        if loop:            # the last picture is the first one again: what is missing is shared out over the whole clip
            for n in R: gap = Q.from_matrix(R[n][0] @ R[n][-1].T).as_rotvec(); R[n] = np.stack([Q.from_rotvec(gap * (k - .5) if 0 else gap * k).as_matrix() @ r for k, r in zip(t, R[n])])
        line = h[0] + (h[-1] - h[0]) * t[:, None]; h[:, [0, 2]] -= (line[:, [0, 2]] - (h[:, [0, 2]].mean(0) if loop else h[0, [0, 2]])) * drift; h[:, [0, 2]] -= h[:, [0, 2]].mean(0) if loop else h[0, [0, 2]]
        if loop: h[:, 1] -= (h[-1, 1] - h[0, 1]) * t
        if yaw: Y = Q.from_euler('y', yaw, degrees=True).as_matrix(); R = {n: Y @ r for n, r in R.items()}; h = h @ Y.T
        return dict(R=R, hips=h, n=N, fps=fps)

    def onto(self, c, names, parent, rest):
        """our own bones (rest = name -> 4x4 in meters): local turns and the hips' place"""
        W = {n: c['R'][n] @ self.rest[n].T @ rest[n][:3, :3] for n in names if n in c['R']}; rot = {n: (W[n] if parent.get(n) not in W else np.swapaxes(W[parent[n]], 1, 2) @ W[n]) for n in W}
        hips = c['hips'] - self.place['Hips'] * [0, 1, 0] + rest['Hips'][:3, 3]; return dict(rot=rot, hips=hips, n=c['n'], fps=c['fps'], every=1)


def tell(M, name, step=.1):
    """where the right hand is, seen from his hips (degrees: 0 = ahead, + = to his left), how high and how fast: to find the contact"""
    c = M.clips[name]; P = {'Hips': c['hips']}; off = {n: M.rest[M.parent[n]].T @ (M.place[n] - M.place[M.parent[n]]) for n in M.names if M.parent[n]}
    for n in M.names:
        if M.parent[n]: P[n] = P[M.parent[n]] + c['R'][M.parent[n]] @ off[n]
    w = P['RightHand'] - P['Hips']; v = np.linalg.norm(np.gradient(P['RightHand'], 1 / c['fps'], axis=0), axis=1); f = c['R']['Hips'] @ M.rest['Hips'].T @ np.array([0, 0, 1.]); g = c['R']['Spine2'] @ M.rest['Spine2'].T @ np.array([0, 0, 1.]); print(name)
    for i in range(0, c['n'], int(step * c['fps'])): print('  %.2f hand %4d deg, %.2f high, %.2f out, %4.1f m/s | hips %4d chest %4d | hips at %.2f %.2f %.2f' % (i / c['fps'], np.degrees(np.arctan2(w[i, 0], w[i, 2])), P['RightHand'][i, 1], np.hypot(w[i, 0], w[i, 2]), v[i], np.degrees(np.arctan2(f[i, 0], f[i, 2])), np.degrees(np.arctan2(g[i, 0], g[i, 2])), *c['hips'][i]))
    return P


if __name__ == '__main__':
    M = Moves(sys.argv[1], 1.95)
    for n in sys.argv[2:]: tell(M, n, .08)
