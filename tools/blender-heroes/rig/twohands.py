"""Two hands on one handle: turns "where is the weapon" into arms that hold it, for every hero body in the game.

python3 tools/blender-heroes/rig/twohands.py [body ...] [--raw <folder with the raw models>] [--check]
Writes assets/models/twohands/<body>.glb: bones and clips only (TwoIdle, TwoRun, TwoLeft, TwoRight, TwoOver), played by
js/looks/twoHands.js. The poses are in twohand_moves.py. Robes and skirts (Ranger, Mage) need --raw, their cloth is worked out again.
A pose says where the RIGHT hand holds the handle (g), which way the blade points (b), and the body. The left hand follows:
it takes the same handle `GAP` metres further down. In the game a small two-bone IK moves it to each weapon's own number."""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator, CubicSpline
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from glb import ROOT, MODELS, bare, mat_quat, quat_mat, read_glb, accessor, skeleton
from scipy.spatial.transform import Rotation
from rig import turn, frame
from body import Body, about, RAD, unit
import twohand_moves as moves

CORE = ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head') + tuple(s + n for s in ('Left', 'Right') for n in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'))
GAP = .25                                   # metres between the hands in the clips
# flip = her thumb starts so close to the wrist that the palm is found on the wrong side (js/weapons.js fistOf finds it there too)
# body: file, height in the game, metres; robe = the raw model whose cloth is baked (cloth.py)
BODIES = dict(heroWarrior=dict(file='hero_warrior', height=1.9), heroSummoner=dict(file='hero_summoner', height=1.9), heroRogue=dict(file='hero_rogue', height=1.8, spot=(.062, .036)),
              heroRanger=dict(file='hero_ranger', height=1.8, robe='ranger', spot=(.088, .042), flip=True), heroStarweaver=dict(file='hero_mage', height=1.95, robe='mage'), heroDawnguard=dict(file='hero_dawnguard', height=1.95, robe='dawnguard'), heroSolar=dict(file='hero_solar', height=1.95), heroNolan=dict(file='hero_nolan', height=1.75), heroNolan2=dict(file='hero_nolan2', height=1.83),
              heroF=dict(file='hero_f', height=1.8, spot=(.105, .038)), heroM=dict(file='hero_m', height=1.9), heroFRobe=dict(file='hero_f_robe', height=1.8), heroMRobe=dict(file='hero_m_robe', height=1.9))
CURL = dict(Thumb=(2, 24, 14), Index=(40, 42, 40), Middle=(42, 44, 40), Ring=(42, 44, 40), Pinky=(42, 44, 40), spread=26)   # TWO.fist in js/data/twoHands.js


def load(key):
    """bones of a hero file in metres, feet on 0, +Z forward, whatever way up the file was saved"""
    B = BODIES[key]; j, b, s = read_glb(str(MODELS / (B['file'] + '.glb'))); sk = j['skins'][0]; nodes = j['nodes']
    ibm = accessor(j, b, s, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); up = {c: i for i, x in enumerate(nodes) for c in x.get('children', [])}
    full = {bare(nodes[n]['name']): nodes[n]['name'] for n in sk['joints']}; node = {n: bare(nodes[n]['name']) for n in sk['joints']}; names = [node[n] for n in sk['joints']]
    parent = {node[n]: node.get(up.get(n)) for n in sk['joints']}; rest = {n: np.linalg.inv(m) for n, m in zip(names, ibm)}
    # the file's own top (some are saved lying down, a hundred times too small)
    top = np.eye(4); i = up.get(next(n for n in sk['joints'] if node[n] == 'Hips'))
    while i is not None:
        x = nodes[i]; m = np.eye(4); m[:3, :3] = quat_mat(np.array(x.get('rotation', [0, 0, 0, 1.]))) * np.array(x.get('scale', [1, 1, 1.])); m[:3, 3] = x.get('translation', [0, 0, 0]); top = m @ top; i = up.get(i)
    big = np.linalg.norm(top[:3, 0]); turn_ = top[:3, :3] / big; at = j['meshes'][0]['primitives'][0]['attributes']; raw = accessor(j, b, s, at['POSITION']); v = raw @ turn_.T
    # some files store the mesh squeezed: bone lengths tell by how much
    off = {n: np.linalg.norm(rest[parent[n]][:3, 3] - rest[n][:3, 3]) for n in names if parent[n]}; own = {node[i]: nodes[i] for i in sk['joints']}
    ratio = np.median([np.linalg.norm(own[n]['translation']) / off[n] for n in off if off[n] > 1e-4 and own[n].get('translation')])
    # the game measures a model in the pose it was saved in (js/models.js): its height and its lowest point
    fk = {}
    def world(n):
        if n in fk: return fk[n]
        x = own[n]; m = np.eye(4); m[:3, :3] = quat_mat(np.array(x.get('rotation', [0, 0, 0, 1.]), float)) * np.array(x.get('scale', [1, 1, 1.])); m[:3, 3] = x.get('translation', [0, 0, 0]); fk[n] = (world(parent[n]) if parent[n] else top) @ m; return fk[n]
    M = np.stack([world(n) @ q for n, q in zip(names, ibm)]); J = accessor(j, b, s, at['JOINTS_0']).astype(int); W = accessor(j, b, s, at['WEIGHTS_0']); W = W / W.sum(1, keepdims=True); h = np.c_[raw, np.ones(len(raw))]
    y = np.einsum('vk,vkj,vj->v', W, M[J][:, :, 1, :], h); K = B['height'] / np.ptp(y); lift = -y.min() * K
    k = K * big * ratio; low = v[:, 1].min() * k; out = {}; inv = np.linalg.inv(top)
    for n, m in rest.items():
        q = np.eye(4); r = m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0); q[:3, :3] = turn_ @ r; q[:3, 3] = turn_ @ m[:3, 3] * k - [0, low, 0]; out[n] = q
    back = lambda R, p: (turn_.T @ R, (inv @ np.r_[(p - [0, lift, 0]) / K, 1])[:3])
    print(f'{key:14} metres per unit {k:.3f}, lowest point {low:.3f}, hips {out["Hips"][1, 3]:.3f}, lift {lift:.3f}')
    P = {n: m[:3, 3].copy() for n, m in out.items()}
    for s_ in ('Left', 'Right'):
        for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'): h = f'{s_}Hand{f}'; P[h + '4'] = P[h + '3'] + (P[h + '3'] - P[h + '2']) * .85
    return names, parent, out, P, full, back, k


ROLL = np.radians(np.arange(0, 360, 15)); SWING = np.radians(np.arange(-75, 76, 15))


def turns(a, b):
    """rig.turn for many pairs at once"""
    a = a / np.linalg.norm(a, axis=-1, keepdims=True); b = b / np.linalg.norm(b, axis=-1, keepdims=True); a = np.broadcast_to(a, b.shape); v = np.cross(a, b); K = np.zeros((len(b), 3, 3))
    K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -v[:, 2], v[:, 1], v[:, 2], -v[:, 0], -v[:, 1], v[:, 0]
    return np.eye(3) + K + K @ K / np.maximum(1e-6, 1 + (a * b).sum(1))[:, None, None]


class Holder(Body):
    """a body that holds one handle with both hands"""
    def grips(self, spot=None, flip=False):
        """where the handle runs through each closed fist, seen from the hand bone: the middle of the ring the curled fingers make.
        spot = (along the fingers, out of the palm) from the wrist in metres, for a body whose finger bones lie"""
        self.at, self.thru, self.x, self.calm = {}, {}, {}, {}
        for s in ('Left', 'Right'):
            h = s + 'Hand'; along = unit(self.p[h + 'Middle1'] - self.p[h]); across = self.p[h + 'Index1'] - self.p[h + 'Pinky1']; across = unit(across - (across @ along) * along); palm = np.cross(along, across)
            if (self.p[h + 'Thumb1'] - self.p[h]) @ palm < 0: palm = -palm
            if flip: palm = -palm
            # the turn of the forearm at which the palm looks at the thigh: no strain there
            d = unit(self.p[h] - self.p[s + 'ForeArm']); inn = np.array([-1. if s == 'Left' else 1., 0, 0]); inn = unit(inn - (inn @ d) * d); q_ = unit(palm - (palm @ d) * d); self.calm[s] = np.degrees(np.arctan2(np.cross(q_, inn) @ d, q_ @ inn))
            R, q = self.R[h], self.p[h]; ring = [q + self.R[h] @ self.off[h + 'Middle1']]
            for i in (1, 2):
                n = f'{h}Middle{i}'; f, j, ax, _ = self.fing[s][n]; R = R @ self.R[h if i == 1 else f'{h}Middle1'].T @ self.R[n] @ about(ax, CURL['Middle'][i - 1] * (-RAD if flip else RAD)); ring.append(ring[-1] + R @ self.off[f'{h}Middle{i + 1}'])
            a, b, c = (np.array([(x - q) @ along, (x - q) @ palm]) for x in ring)
            A = 2 * np.array([b - a, c - a]); mid = np.linalg.solve(A, [b @ b - a @ a, c @ c - a @ a]); self.ring = np.linalg.norm(mid - a)
            if spot: mid = np.array(spot)
            side = ((self.p[h + 'Index1'] + self.p[h + 'Pinky1']) / 2 - q) @ across
            self.at[s] = self.R[h].T @ (along * mid[0] + palm * mid[1] + across * side); self.thru[s] = self.R[h].T @ across; self.x[s] = self.R[h].T @ along
        self.spot = mid

    def hold(self, k, gap=GAP):
        """k: g = the right hand's place on the handle, b = the blade (both from the middle of the shoulders, turned with the body), w = where the knuckles would like to point, rest as in body.py"""
        self.gap = gap; k = dict(k); k['Lh'] = k['Rh'] = (.3, -.6, .5); k['Lb'] = k['Rb'] = (0, 1, .1); k['frame'] = 0.
        return self.solve(k)

    def _arm(self, s, m, k, R, p, chest, heading):
        if s == 'Left': self.late = (k, R, p, chest, heading); return           # the left hand takes what the right one leaves
        self._grab('Right', -1, k, R, p, chest, heading, None); self._grab('Left', 1, k, R, p, chest, heading, self.tip)

    def _grab(self, s, m, k, R, p, chest, heading, tip):
        """One arm. How far the fist is rolled around the handle and how far the elbow swings out are free: `scan` prices every
        choice of a frame, `settle` picks the calmest way through the whole clip, then this bends the bones."""
        off = self.off; a = s[0]; A, F, H = s + 'Arm', s + 'ForeArm', s + 'Hand'
        def put(n, world): R[n] = world; p[n] = p[self.parent[n]] + R[self.parent[n]] @ off[n]
        c0 = p['Spine2'] + chest @ (self.chest - self.p['Spine2']); b = unit(heading @ unit(np.array(k['b'], float)))
        spot = c0 + heading @ np.array(k['g'], float) * self.arm if tip is None else tip[0] - tip[1] * self.gap
        sh = np.array(k[a + 'sh'], float); l1, l2 = np.linalg.norm(off[F]), np.linalg.norm(off[H]); like = heading @ np.array(k['w'], float) if tip is None else np.zeros(3)
        base0 = chest @ about(np.array([0, 0, 1.]), m * sh[0] * RAD) @ about(np.array([0, 1., 0]), -m * sh[1] * RAD) @ self.R[s + 'Shoulder']; put(s + 'Shoulder', base0); root = p[s + 'Shoulder'] + base0 @ off[A]
        aim = spot - unit(spot - root) * .07; far = np.linalg.norm(aim - root)
        if far > (l1 + l2) * .86:                                                 # a far reach takes the shoulder along
            q = Rotation.from_matrix(turn(base0 @ off[A], aim - p[s + 'Shoulder'])).as_rotvec(); an = np.linalg.norm(q); most = min(1, (far / (l1 + l2) - .86) / .16) * 28 * RAD
            put(s + 'Shoulder', Rotation.from_rotvec(q / (an + 1e-9) * min(an, most)).as_matrix() @ base0); root = p[s + 'Shoulder'] + R[s + 'Shoulder'] @ off[A]
        ctx = dict(s=s, root=root, base=R[s + 'Shoulder'] @ self.R[s + 'Shoulder'].T, b=b, spot=spot, pole=unit(heading @ (np.array(k[a + 'e'], float) * [m, 1, 1])), like=like, l1=l1, l2=l2)
        if tip is None: self.tip = (spot, b)
        if self.scan is not None:
            e = unit(np.cross(b, [.31, .2, .93])); f = np.cross(b, e); w = np.cos(ROLL)[:, None] * e + np.sin(ROLL)[:, None] * f; W = np.repeat(w, len(SWING), 0); PHI = np.tile(SWING, len(ROLL)); o = self._bend(ctx, W, PHI)
            edge = np.degrees(np.arccos(np.clip(np.abs(W @ like) / (np.linalg.norm(like) + 1e-9), 0, 1))); cost = (np.maximum(0, o['wrist'] - 15) / 32) ** 2 + ((o['twist'] - self.calm[s]) / 48) ** 2 + (np.degrees(PHI) / 48) ** 2 + np.linalg.norm(like) * (edge / 60) ** 2 + (o['miss'] / .01) ** 2
            self.scan[s].append(dict(b=b, W=W, phi=PHI, cost=cost))
            for n in self.names:
                if n.startswith((A, F, H)): put(n, self.R[n])
            return
        w, phi = self.path[s][self.frame_no]; w = unit(w - (w @ b) * b); o = self._bend(ctx, w[None], np.array([phi]))
        ra, rf, rh, dd, tw = o['ra'][0], o['rf'][0], o['rh'][0], o['d'][0], o['twist'][0]
        put(A, ra); self.twist[s].append(round(float(tw))); put(F, about(dd, tw * RAD * .6) @ rf); put(H, rh)
        for n, (f, i, axis, pn) in self.fing[s].items():
            cur = k[a + 'f']; loc = self.R[self.parent[n]].T @ self.R[n] @ about(axis, cur[f][i - 1] * RAD)
            if f == 'Thumb' and i == 1: loc = loc @ about(pn, cur['spread'] * RAD)
            put(n, R[self.parent[n]] @ loc)
        got = p[H] + rh @ self.at[s]; bend = np.degrees(np.arccos(np.clip(unit(root - (p[F])) @ unit(p[H] - p[F]), -1, 1)))
        if tip is None: self.miss = [np.linalg.norm(got - spot), 0, o['wrist'][0], 0, bend, 0]
        else: self.miss[1], self.miss[3], self.miss[5] = np.linalg.norm(got - spot), o['wrist'][0], bend

    def _bend(self, c, w, phi):
        """many arms at once: w = where the knuckles point, phi = the elbow's swing"""
        s = c['s']; A, F, H = s + 'Arm', s + 'ForeArm', s + 'Hand'; N = len(w); b = np.repeat(c['b'][None], N, 0); f0 = frame(self.p[H + 'Middle1'] - self.p[H], self.p[H + 'Index1'] - self.p[H + 'Pinky1'])
        rh = np.stack([b, w, np.cross(b, w)], 2) @ f0.T @ self.R[H]; wr = c['spot'] - rh @ self.at[s]; d = wr - c['root']; L = np.linalg.norm(d, axis=1, keepdims=True); d = d / L; most = (c['l1'] + c['l2']) * .99
        miss = np.maximum(0, L[:, 0] - most); L = np.clip(L, abs(c['l1'] - c['l2']) * 1.05, most); x = (c['l1'] ** 2 - c['l2'] ** 2 + L * L) / (2 * L); y = np.sqrt(np.maximum(0, c['l1'] ** 2 - x * x))
        u = c['pole'] - (d @ c['pole'])[:, None] * d; u = u / np.linalg.norm(u, axis=1, keepdims=True); u = u * np.cos(phi)[:, None] + np.cross(d, u) * np.sin(phi)[:, None]
        el = c['root'] + d * x + u * y; w2 = c['root'] + d * L; ra = turns((c['base'] @ (self.p[F] - self.p[A]))[None], el - c['root']) @ c['base'] @ self.R[A]; b2 = ra @ self.R[A].T; dd = (w2 - el) / c['l2']
        rf = turns(b2 @ (self.p[H] - self.p[F]), dd) @ b2 @ self.R[F]; q = (rh @ self.R[H].T) @ (rf @ self.R[F].T).transpose(0, 2, 1)
        tw = np.degrees(np.arctan2((np.stack([q[:, 2, 1] - q[:, 1, 2], q[:, 0, 2] - q[:, 2, 0], q[:, 1, 0] - q[:, 0, 1]], 1) * dd).sum(1) / 2, (np.trace(q, axis1=1, axis2=2) - 1) / 2))
        return dict(ra=ra, rf=rf, rh=rh, d=dd, twist=tw, miss=miss, wrist=np.degrees(np.arccos(np.clip((w * dd).sum(1), -1, 1))))

    def settle(self, fps, loop):
        """the cheapest way through all frames, without sudden rolls of the fist or jumps of the elbow"""
        self.path = {}; pace = 30 / fps
        for s, S in self.scan.items():
            n = len(S); order = list(range(n - 1)) * 3 if loop else list(range(n)); best = S[order[0]]['cost'].copy(); back = []
            for i, j in zip(order[:-1], order[1:]):
                a, c = S[i], S[j]; T = turn(a['b'], c['b']); roll = np.degrees(np.arccos(np.clip((a['W'] @ T.T) @ c['W'].T, -1, 1))); sw = np.degrees(np.abs(a['phi'][:, None] - c['phi'][None]))
                tot = best[:, None] + (roll / (34 * pace)) ** 2 + (sw / (24 * pace)) ** 2; back.append(tot.argmin(0)); best = tot.min(0) + c['cost']
            at = [int(best.argmin())]
            for q in back[::-1]: at.append(int(q[at[-1]]))
            at = at[::-1]
            if loop: at = at[n - 1:2 * (n - 1)]; at = at + at[:1]
            w = np.array([S[i]['W'][q] for i, q in enumerate(at)]); phi = np.array([S[i]['phi'][q] for i, q in enumerate(at)])
            for _ in range(int(round(3 / pace))):                                  # the choices are coarse: round them off
                pad = (lambda v: np.concatenate([v[-2:-1], v, v[1:2]])) if loop else (lambda v: np.concatenate([v[:1], v, v[-1:]]))
                e = pad(w); w = e[:-2] * .25 + e[1:-1] * .5 + e[2:] * .25; w /= np.linalg.norm(w, axis=1, keepdims=True); e = pad(phi); phi = e[:-2] * .25 + e[1:-1] * .5 + e[2:] * .25
            self.path[s] = list(zip(w, phi))
        self.scan = None

    def keep(self, k):
        R, p = self.now; h = R['RightHand']; b = unit(h @ self.thru['Right']); x = h @ self.x['Right']; yaw = (k['hipR'][0] + k['spine'][0]) * RAD
        self.poses.append(dict(p=dict(p), at=p['RightHand'] + h @ self.at['Right'], b=b, x=unit(x - (x @ b) * b), up=R['Head'] @ self.R['Head'].T @ np.array([0, 1., 0]), fwd=np.array([np.sin(yaw), 0, np.cos(yaw)])))

    def turn_weapon(self, loop, fps, face=0.):
        """How the weapon is turned in the fists, frame by frame: while it flies its edge leads, and all the time its wide guard
        (or the hammer's head) keeps clear of the head, chest, shoulders and arms. face = how much the flat side wants to look forward.
        -> radians around the handle, and the closest the weapon comes to the body in every frame (metres)"""
        A = np.radians(np.arange(0, 180, 5)); n = len(self.poses); cost = np.zeros((n, len(A))); gap = np.zeros((n, len(A))); tips = np.array([q['at'] + q['b'] * 1.1 for q in self.poses])
        for i, q in enumerate(self.poses):
            p, b, x = q['p'], q['b'], q['x']; z = np.cross(x, b); e = np.cos(A)[:, None] * x - np.sin(A)[:, None] * z
            W = np.concatenate([q['at'] + b * h + e[:, None] * np.array(across)[None, :, None] for h, across in ((.10, (-.18, .18)), (.18, (-.36, -.2, .2, .36)), (.26, (-.36, -.2, .2, .36)), (.36, (-.34, .34)), (.7, (-.16, 0, .16)), (.95, (-.3, .3)))], 1)
            up = q['up']; best = np.full((len(A), W.shape[1]), 9.)
            for a, c, rad in ((p['Head'], p['Head'] + up * .13, .125), (p['Neck'], p['Head'], .06), (p['Spine1'], p['Spine2'], .15), (p['LeftArm'], p['RightArm'], .10), (p['Hips'], p['Spine1'], .14), (p['LeftArm'], p['LeftForeArm'], .06), (p['RightArm'], p['RightForeArm'], .06)):
                d = c - a; t = np.clip((W - a) @ d / (d @ d), 0, 1); best = np.minimum(best, np.linalg.norm(W - a - t[..., None] * d, axis=-1) - rad)
            gap[i] = best.min(1); v = (tips[min(i + 1, n - 1)] - tips[max(i - 1, 0)]) * fps / 2; sp = np.linalg.norm(v); cost[i] = 14 * np.maximum(0, .07 - gap[i]) / .07 + 40 * np.maximum(0, -gap[i]) / .05
            if sp > 1: off = np.degrees(np.arccos(np.clip(np.abs(e @ (v / sp)), 0, 1))); cost[i] += min(1, (sp / 9) ** 2) * (off / 28) ** 2
            cost[i] += face * (e @ q['fwd']) ** 2
        D = np.abs(A[:, None] - A[None]); D = np.minimum(D, np.pi - D); step = (np.degrees(D) / (16 * 60 / fps)) ** 2; order = list(range(n - 1)) * 3 if loop else list(range(n)); best = cost[order[0]].copy(); back = []
        for i in order[1:]: tot = best[:, None] + step; back.append(tot.argmin(0)); best = tot.min(0) + cost[i]
        at = [int(best.argmin())]
        for q in back[::-1]: at.append(int(q[at[-1]]))
        at = at[::-1]
        if loop: at = at[n - 1:2 * (n - 1)]; at += at[:1]
        roll = np.unwrap(A[at] * 2) / 2
        for _ in range(3): e = np.r_[roll[:1], roll, roll[-1:]]; roll = e[:-2] * .25 + e[1:-1] * .5 + e[2:] * .25
        return roll, gap[np.arange(n), at]

    def play(self, frames, fps=30, loop=False, gap=GAP):
        """frames = one dict of numbers each -> [(local turns, hips)]"""
        self.scan = dict(Right=[], Left=[]); self.twist = dict(Left=[], Right=[]); self.log = []; self.track = []; out = []
        for k in frames: self.hold(k, gap)
        self.settle(fps, loop); self.twist = dict(Left=[], Right=[]); self.poses = []
        for i, k in enumerate(frames): self.frame_no = i; out.append(self.hold(k, gap)); self.log.append(self.miss); self.track.append(self.tip); self.keep(k)
        return out

    def movie(self, keys, seconds, loop=False, wave=None, fps=30, gap=GAP):
        """keys = [(second, {changed numbers})]; what a key leaves out stays. A swing is one flowing curve, so the blade never stops at a key."""
        cur = {}; T = []; K = []
        for t, ch in keys: cur = {**cur, **ch}; T.append(t); K.append(cur)
        N = int(round(seconds * fps)) + 1; at = np.arange(N) / fps; tr = {}
        for n in K[0]:
            a = np.array([np.atleast_1d(np.array(q[n], float)) for q in K])
            tr[n] = np.repeat(a, N, 0) if len(T) == 1 else CubicSpline(T, a, bc_type='periodic')(at) if loop else PchipInterpolator(T, a)(np.clip(at, T[0], T[-1]))
        frames = []
        for i, t in enumerate(at):
            k = {n: (v[i] if v.shape[1] > 1 else float(v[i, 0])) for n, v in tr.items()}
            for n, d in (wave(t) if wave else {}).items(): k[n] = np.array(k[n]) + d
            k['Lf'] = k['Rf'] = CURL; frames.append(k)
        done = self.play(frames, fps, loop, gap); rot = {n: [r[n] for r, h in done] for n in self.names}; hips = [h for r, h in done]
        return dict(rot={n: np.array(v) for n, v in rot.items()}, hips=np.array(hips), n=N, fps=fps, twist=self.twist)


def own_run(key, names, parent, rest, back, k):
    """the body's own run, as local turns and hips in metres"""
    n0, p0, w0, clips = skeleton(BODIES[key]['file']); c = clips.get('Running') or clips['run']; return c


def write(path, full, names, clips, B):
    data = bytearray(); doc = dict(asset=dict(version='2.0', generator='Tidefall tools/blender-heroes/rig/twohands.py'), bufferViews=[], accessors=[], animations=[])
    def acc(a, kind, dt='<f4', bounds=False):
        a = np.asarray(a, dtype=dt); data.extend(bytes(-len(data) % 4)); o = len(data); data.extend(a.tobytes()); doc['bufferViews'].append(dict(buffer=0, byteOffset=o, byteLength=a.nbytes))
        f = dict(bufferView=len(doc['bufferViews']) - 1, count=len(a), type=kind, componentType=5126 if dt == '<f4' else 5122)
        if dt == '<i2': f['normalized'] = True
        if bounds: f.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        doc['accessors'].append(f); return len(doc['accessors']) - 1
    ids = {n: i for i, n in enumerate(names)}; doc['nodes'] = [dict(name=full[n]) for n in names]; doc['scenes'] = [dict(nodes=[i for i, n in enumerate(names)], extras={s: dict(at=B.at[s].round(5).tolist(), thru=B.thru[s].round(5).tolist(), along=B.x[s].round(5).tolist()) for s in B.at} | dict(roll={n: dict(fps=c['fps'], at=c['roll'].round(3).tolist()) for n, c in clips.items()}))]; doc['scene'] = 0; still = acc([[0.]], 'SCALAR', bounds=True)
    for cn, c in clips.items():
        an = dict(name=cn, channels=[], samplers=[]); keep = np.unique(np.r_[np.arange(0, c['n'], c.get('step', 1)), c['n'] - 1]); time = acc((keep / c['fps'])[:, None], 'SCALAR', bounds=True)
        def chan(n, path_, a, kind, dt):
            flat = np.ptp(a.astype(float), axis=0).max() <= (6 if dt == '<i2' else 1e-4); an['samplers'].append(dict(input=still if flat else time, output=acc(a[:1] if flat else a, kind, dt))); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=ids[n], path=path_)))
        for n in names:
            if n in c['rot']: chan(n, 'rotation', np.round(mat_quat(c['rot'][n])[keep] * 32767), 'VEC4', '<i2')
        chan('Hips', 'translation', c['hips'][keep], 'VEC3', '<f4'); doc['animations'].append(an)
    data.extend(bytes(-len(data) % 4)); doc['buffers'] = [dict(byteLength=len(data))]; js = json.dumps(doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    Path(path).parent.mkdir(exist_ok=True); Path(path).write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(data), len(js), b'JSON') + js + struct.pack('<I4s', len(data), b'BIN\0') + data)
    print(key_name(path), Path(path).stat().st_size, 'bytes')


key_name = lambda p: Path(p).stem


def far(name, near, fps):
    print(f'      {name}: weapon {near.min() * 100:.0f} cm from the body at the closest; under 4 cm at', ' '.join(f'{i / fps:.2f}' for i in np.where(near < .04)[0]) or 'no time')


def tell(key, name, B):
    m = np.array(B.log); print(f'{key:14} {name:9} hands off the handle R {m[:, 0].max() * 100:.1f} L {m[:, 1].max() * 100:.1f} cm (L at {", ".join(str(i) for i in np.where(m[:, 1] > .02)[0][:40])}), wrists bent R {m[:, 2].max():.0f} L {m[:, 3].max():.0f}, elbows R {m[:, 4].min():.0f}-{m[:, 4].max():.0f} L {m[:, 5].min():.0f}-{m[:, 5].max():.0f}, forearms turned R {min(B.twist["Right"])}..{max(B.twist["Right"])} L {min(B.twist["Left"])}..{max(B.twist["Left"])}')


def make(key, raw=None, check=False):
    names, parent, rest, P, full, back, k = load(key); body = [n for n in names if n in CORE or 'Hand' in n and not n.endswith('4')]
    B = Holder(body, {n: parent[n] for n in body}, rest, P); B.grips(BODIES[key].get('spot'), BODIES[key].get('flip')); print(f'{key:14} handle at {B.spot[0]:.3f} along, {B.spot[1]:.3f} out, ring {B.ring:.3f}'); c = own_run(key, names, parent, rest, back, k); clips = {}
    for name, m in moves.build(B).items():
        cl = B.movie(m['keys'], m['seconds'], m.get('loop'), m.get('wave'), m.get('fps', 30)); cl['step'] = m.get('step', 1); clips[name] = cl
        tell(key, name, B); cl['roll'], near = B.turn_weapon(m.get('loop'), cl['fps'], moves.FACE if m.get('loop') else .3); far(name, near, cl['fps'])
    clips['TwoRun'] = moves.run(B, c, rest, parent, back, k); tell(key, 'TwoRun', B); [q.update(fwd=np.array([0, .8, .6])) for q in B.poses]; clips['TwoRun']['roll'], near = B.turn_weapon(True, 30, 3.)   # its broad side looks up at the camera; far('TwoRun', near, 30)
    if BODIES[key].get('robe') and raw: import twohand_cloth; twohand_cloth.bake(BODIES[key]['robe'], raw, clips)
    if check: return B, clips
    # back into the file's own space
    for cl in clips.values():
        hr = []; hp = []
        for R, p in zip(cl['rot']['Hips'], cl['hips']): a, b = back(R, p); hr.append(a); hp.append(b)
        cl['rot']['Hips'] = np.array(hr); cl['hips'] = np.array(hp)
    write(ROOT / f'assets/models/twohands/{key}.glb', full, names, clips, B)


if __name__ == '__main__':
    a = [x for x in sys.argv[1:]]; raw = a[a.index('--raw') + 1] if '--raw' in a else None; pick = [x for x in a if x in BODIES] or list(BODIES)
    for key in pick: make(key, raw, '--check' in a)
