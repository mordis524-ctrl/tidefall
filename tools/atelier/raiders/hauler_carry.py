"""THE HAULER PICKS TESS UP AND CARRIES HER (the owner, Jan 1, 2027). Two bodies, one clock: every clip exists for both of them under the same name and with the same length, and both stand on the same spot (HIS: her numbers are counted from where he stands and looks).
  python3 hauler_carry.py <his .glb out of hauler_moves.py> <hands.json> <her body.glb> <folder with Walking.fbx and Being_Carried.fbx> <his out.glb> <her clips out.glb>      needs bpy, scipy, meshoptimizer
  lift    he bends down, gets his arms under her and lifts her up to his chest (made by hand, there is no recording of it)      hold    he stands with her      carry   he walks with her (Mixamo's Walking)      letgo   he is hurt, his arms open, she falls, lands on her knees and gets up
Her poses on the ground and in his arms: Mixamo's Being Carried. She is dazed from the fall and doesn't help him: both arms hang.
Which body she has: WEAR. Another body for Tess later (docs/POLISH_LIST.md): the same call with her new file."""
import sys, os, tempfile; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hauler_lib import *
from hauler_moves import find, straighter
import motions as M
from villager import plain
WEAR = ['body', 'eyes', 'brows', 'arms', 'boots', 'hairBraid', 'vest', 'laces', 'pants', 'belt']; FPS = 30
LIFT = dict(seconds=2.9, down=(.05, .85), under=(.7, 1.15), up=(1.12, 2.1), hoist=(2.05, 2.5))          # seconds
HOLD_Y, LIE_Z = 1.50, .56          # how high the lowest part of her back is in his arms, and how far before his feet she lies (meters)
FEET = {1: (.36, .17), -1: (-.38, -.20)}          # where his boots stand while he lifts: x, z
both = (1, -1)
def quick(a, b, t): return np.clip((np.asarray(t, float) - a) / (b - a), 0, 1)

class Her(Body):
    low = lambda self, W, h: 0
    def stack(self, poses): return {n: np.stack([W[n] for W, _ in poses]) for n in self.names}, np.stack([h for _, h in poses])
    def tracks(self, W, H):
        A = self.above[:3, :3]; t = {}
        for n in self.order:
            p = self.parent[n]; q = Q.from_matrix(np.swapaxes(W[p], 1, 2) @ W[n] if p else A.T @ W[n]).as_quat(); s = np.sign((q[1:] * q[:-1]).sum(1)); s[s == 0] = 1; q[1:] *= np.cumprod(s)[:, None]; t[(self.full[n], 'rotation')] = q
        t[(self.full['Hips'], 'translation')] = (H - self.above[:3, 3]) @ A; return t
    def spots(self, W, H):
        P = {}
        for n in self.order: p = self.parent[n]; P[n] = np.array(H) if p is None else P[p] + np.einsum('nij,j->ni', W[p], self.off[n])
        return P
    def mix(self, a, b, k, late=None):          # poses on the way from a to b (one pose each), limbs bend at their joints. late[bone] = its own clock
        loc = lambda W, n: W[n] if self.parent[n] is None else W[self.parent[n]].T @ W[n]; out = {}; N = len(k)
        for n in self.order: q = k if not late or n not in late else late[n]; m = mixed(np.broadcast_to(loc(a, n), (N, 3, 3)), np.broadcast_to(loc(b, n), (N, 3, 3)), q); out[n] = m if self.parent[n] is None else out[self.parent[n]] @ m
        return out
    def bend(self, W, n, R):          # turn a bone in the room and everything on it
        new = R @ W[n]; D = new @ np.swapaxes(W[n], 1, 2)
        for m in self.order:
            q = m
            while q and q != n: q = self.parent[q]
            if q: W[m] = D @ W[m]
    def lowest(self, W, H, arms=True):          # arms = False: a hand that brushes the sand doesn't lift the rest of her
        on = np.ones(len(self.main), bool) if arms else ~np.isin(self.main, [n for n in self.names if 'Arm' in n or 'Hand' in n])
        P = self.spots(W, H); return np.array([self.skin({n: W[n][i] for n in self.names}, {n: P[n][i] for n in self.names})[on, 1].min() for i in range(len(H))])

def hand_frame(B, s):          # at rest: along his fingers, out of his palm
    f = B.P[f'Middle{s}'] - B.P[f'Hand{s}']; f = f / np.linalg.norm(f); p = np.cross(B.curl[f'Middle{s}'], f); p -= f * (f @ p); p /= np.linalg.norm(p); return np.stack([f, p, np.cross(f, p)], 1)
def hand_to(B, s, f, p):          # a hand whose fingers point along f and whose palm looks toward p, for stacks
    f = f / np.linalg.norm(f, axis=-1, keepdims=True); p = p - f * (f * p).sum(-1, keepdims=True); p = p / np.linalg.norm(p, axis=-1, keepdims=True); return np.stack([f, p, np.cross(f, p)], -1) @ hand_frame(B, s).T
def cradle(B, T, G, hips, W, H, k=1., deep=0., grip=.55):
    """his arms under her: the left one under her shoulder blades, the right one under her knees. deep = 0 in his arms .. 1 on the ground, k = how much of it, for every picture"""
    P = T.spots(W, H); N = len(H); deep = np.broadcast_to(np.asarray(deep, float), N)[:, None]; far = {}
    back = .55 * P['Spine2'] + .45 * P['Spine1']; knee = (P['LeftLeg'] + P['RightLeg']) / 2; thigh = (P['LeftUpLeg'] + P['RightUpLeg']) / 2
    for s, at, r in ((1, back, UNDER['back']), (-1, .8 * knee + .2 * thigh, UNDER['knee'])):
        to = at + np.array(r) + deep * np.array([.03 * s, .05, -.08]); to[:, 1] = np.maximum(to[:, 1], .10); f = (1 - deep) * np.array([-.22 * s, .62, .72]) + deep * np.array([-.25 * s, -.12, 1.]); p = (1 - deep) * np.array([0, .72, -.62]) + deep * np.array([0, 1., .1])
        far[s] = B.arm(G, hips, s, to, np.array([.75 * s, -.45, -.55]), hand_to(B, s, f, p), k); B.fingers(G, s, .12 + (grip - .12) * np.broadcast_to(np.asarray(k, float), N) * (1 - .6 * deep[:, 0]), .12)
    return far
UNDER = {'back': (.0, -.20, .10), 'knee': (.0, -.17, .08)}          # from the middle of her back and the hollow of her knees to his wrists (meters): his sleeves are thick

def torso(G, N, pitch, head, yaw=None, roll=None):          # his back bent forward bit by bit (degrees), his head by itself
    y = 0 * pitch if yaw is None else yaw; r = 0 * pitch if roll is None else roll; whole = lambda f: turn(Y, y * f) @ turn(Z, r * f) @ turn(X, pitch * f)
    G['Root'] = np.broadcast_to(np.eye(3), (N, 3, 3)).copy(); G['Hips'] = whole(.38); G['Spine'] = whole(.58); G['Spine1'] = whole(.8); G['Spine2'] = whole(1.); G['Chair'] = G['Spine1'].copy(); G['Head'] = turn(Y, y * .6) @ turn(X, head); G['Neck'] = mixed(G['Spine2'], G['Head'], .5)
    for s in both: G[f'Clav{s}'] = G['Spine2'].copy()

def main(body, hands, tess, folder, out, her_out):
    B = Man(body, hands); tmp = tempfile.mktemp('.glb'); plain(tess, tmp, WEAR); T = Her(tmp); src = read_fbx(find(folder, 'being_carried')); got = M.put(T, (*src, None), {'lying': True}); at = lambda s: got[int(round(s * FPS))]
    # ---- her poses. In his arms: the end of the recording, less twisted and with her head falling back over his arm
    held, lies, rolled = (({n: W[n].copy() for n in T.names}, h.copy()) for W, h in (at(4.6), at(.0), at(1.75))); one = lambda p: ({n: p[0][n][None] for n in T.names}, p[1][None])
    def still(p, turns):
        W, h = one(p); [T.bend(W, n, R[None]) for n, R in turns]; return {n: W[n][0] for n in T.names}
    HELD = still(held, [('Spine', turn(Z, -4)), ('Head', turn(Z, -2)), ('LeftArm', turn(Z, 4)), ('RightArm', turn(Z, 4)), ('LeftLeg', turn(Z, -24)), ('RightLeg', turn(Z, -14))]); LIES = lies[0]          # stretched out more than recorded: behind him one still sees her head on one side and her feet on the other
    ROLL = still(rolled, [])
    # where her hips have to be so that the middle of what he holds is at x = 0, her lowest point at y, her near side at z
    def seat(W, y, z):
        w, h = {n: W[n][None] for n in T.names}, np.zeros((1, 3)); P = T.spots(w, h); v = T.skin(W, {n: P[n][0] for n in T.names}); trunk = v[~np.isin(T.main, [n for n in T.names if 'Arm' in n or 'Hand' in n or n == 'Head'])]; mid = (P['Spine2'][0] * .55 + P['Spine1'][0] * .45 + P['LeftLeg'][0] * .5 + P['RightLeg'][0] * .5) / 2
        return np.array([-mid[0], y - trunk[:, 1].min(), z - trunk[:, 2].min()])
    at_chest = seat(HELD, HOLD_Y, NEAR) + [.13, .05, 0]; on_sand = seat(LIES, 0, LIE_Z); on_back = seat(ROLL, .02, LIE_Z - .05); print('her hips: in his arms', at_chest.round(3), 'on the ground', on_sand.round(3))
    j, raw = read(body); made = {}
    def keep(name, G, hips, W, H): B.tails(G); add(j, raw, name, clip_of(B, G, hips)); made[name] = (W, H)
    # ---- carry: his legs and back are the recording's, his arms hold her, she rides on his chest and swings a little late
    G, hips, foot, fps, k = recorded(B, find(folder, 'walking')); N = len(hips); gone = (hips[-1] - hips[0]) * [1, 0, 1]; way = np.outer(np.arange(N) / (N - 1), gone); hips = hips - way; foot = {s: f - way for s, f in foot.items()}; mid = hips.mean(0) * [1, 0, 1]; hips = hips - mid; foot = {s: f - mid for s, f in foot.items()}
    print('carry: one round carries him', round(float(np.hypot(gone[0], gone[2])), 3), 'm in', round((N - 1) / fps, 2), 's'); w = 2 * np.pi * np.arange(N) / (N - 1)
    lean = G['Spine2'].mean(0); foot = B.floor(G, foot); B.legs(G, hips, foot); ride = B.place(G, hips)['Spine2']; ride = ride - ride.mean(0); late = np.roll(ride[:-1], 2, 0); late = np.concatenate([late, late[:1]]); N1 = np.ones(N)
    Wc = {n: np.broadcast_to(HELD[n], (N, 3, 3)).copy() for n in T.names}; swing = lambda a, ph: a * np.sin(4 * w * 1 + ph)          # two rounds in the clip, a step each half: four beats
    beat = lambda a, ph: a * np.sin(4 * w + ph); sway = lambda a, ph: a * np.sin(2 * w + ph); ph0 = np.angle(np.sum(ride[:-1, 1] * np.exp(-4j * w[:-1])))
    T.bend(Wc, 'Hips', turn(Z, beat(1.0, ph0 + 1)) @ turn(Y, sway(1.5, 0))); T.bend(Wc, 'Head', turn(Z, beat(5, ph0 + 2.2)) @ turn(X, sway(3, 1)))
    for s, a in (('Left', 0), ('Right', .6)): T.bend(Wc, s + 'Arm', turn(Z, sway(5, a)) @ turn(X, beat(3, a))); T.bend(Wc, s + 'ForeArm', turn(Z, sway(7, a + .8)) @ turn(X, beat(5, a + .8))); T.bend(Wc, s + 'Leg', turn(Z, beat(4, ph0 + 2 + a)))
    Hc = at_chest + ride * [.9, .85, .6] * .35 + late * [.9, .85, .6] * .65; far = cradle(B, T, G, hips, Wc, Hc); print('   arms too short by', {s: round(float(np.linalg.norm(f, axis=1).max()), 3) for s, f in far.items()}); keep('carry', G, hips, Wc, Hc); start = {n: G[n][0] for n in G}
    # ---- hold: he stands with her and breathes
    def stand(N, pitch, head, hy, hz, yaw=None):
        G = {}; torso(G, N, pitch, head, yaw); hips = np.stack([0 * pitch, hy, hz], 1); foot = {s: np.tile([FEET[s][0], B.P[f'Foot{s}'][1], FEET[s][1]], (N, 1)) for s in both}
        for s in both: G[f'Foot{s}'] = np.broadcast_to(turn(Y, 14 * s), (N, 3, 3)).copy(); G[f'Thigh{s}'] = G['Hips'].copy(); G[f'Shin{s}'] = G['Hips'].copy(); hang(G, s)
        B.legs(G, hips, foot, {s: np.broadcast_to(np.array([.42 * s, 0, 1.]), (N, 3)) for s in both}); return G, hips
    def hang(G, s, out=14, fwd=12):          # an arm that hangs: straight down whatever his back does
        C = arc(B.P[f'Fore{s}'] - B.P[f'Arm{s}'], np.array([np.sin(rad(out)) * s, -1, np.sin(rad(fwd)) * .6])); D = arc(B.P[f'Hand{s}'] - B.P[f'Fore{s}'], np.array([.02 * s, -1, np.sin(rad(fwd + 14))])); N = len(G['Spine2']); soft = mixed(np.broadcast_to(np.eye(3), (N, 3, 3)), G['Spine2'], .25)
        G[f'Arm{s}'] = soft @ C; G[f'Fore{s}'] = soft @ D; G[f'Hand{s}'] = G[f'Fore{s}'].copy(); B.fingers(G, s, .2)
    N = 91; a = 2 * np.pi * np.arange(N) / (N - 1); G, hips = stand(N, BACK + 1.2 * np.sin(a), 2 - .8 * np.sin(a), UP_Y + .006 * np.sin(a + .6), np.full(N, -.02)); rest_chest = B.place(G, hips)['Spine2'][0]
    Wh = {n: np.broadcast_to(HELD[n], (N, 3, 3)).copy() for n in T.names}; T.bend(Wh, 'Head', turn(Z, 2.5 * np.sin(a + 1))); T.bend(Wh, 'RightForeArm', turn(Z, 3 * np.sin(a))); Hh = at_chest + np.outer(np.sin(a), [0, .012, .004]); cradle(B, T, G, hips, Wh, Hh); keep('hold', G, hips, Wh, Hh)
    # ---- lift
    L = LIFT; N = int(L['seconds'] * FPS) + 1; t = np.arange(N) / FPS; d, r, o = ease(*L['down'], t), ease(*L['up'], t), ease(*L['hoist'], t); tug = np.exp(-((t - 1.2) / .12) ** 2); bump = np.sin(np.pi * quick(*L['hoist'], t)) ** 2; low = d * (1 - r)
    pitch = 12 * (1 - d) + 74 * low + BACK * d * r - 7 * bump - 5 * np.sin(np.pi * quick(1.35, 2.3, t)) + 5 * tug; head = 6 * (1 - d) + 44 * low + 2 * d * r + 10 * bump * 0 + 14 * d * r * (1 - ease(2.3, 2.8, t))
    G, hips = stand(N, pitch, head, 1.17 * (1 - d) + .58 * low + UP_Y * d * r - .05 * np.sin(np.pi * quick(2.0, 2.28, t)) + .03 * np.sin(np.pi * quick(2.28, 2.6, t)), -.04 * (1 - d) - .22 * low - .02 * d * r, 5 * low * np.sin(t * 3))
    k1, k2 = ease(.95, 1.5, t), ease(1.3, 2.35, t); q = lambda a, b: ease(1.3 + a, 2.35 + b, t); first = T.mix(LIES, ROLL, k1, {'Head': ease(1.0, 1.7, t)}); W = {}; loc2 = lambda W, n: W[n] if T.parent[n] is None else np.swapaxes(W[T.parent[n]], 1, 2) @ W[n]
    for n in T.order:          # from the sand over her back into his arms. Head, arms and feet come late: nobody holds them
        z = q(.25, .45) if n in ('Head', 'Neck') or 'Arm' in n or 'Hand' in n else q(.1, .25) if 'Foot' in n or 'Toe' in n else k2; m = mixed(loc2(first, n), np.broadcast_to(HELD[n] if T.parent[n] is None else HELD[T.parent[n]].T @ HELD[n], (N, 3, 3)), z); W[n] = m if T.parent[n] is None else W[T.parent[n]] @ m
    T.bend(W, 'Head', turn(Z, -9 * np.sin(np.pi * quick(1.5, 2.6, t)) + 5 * np.sin(np.pi * quick(2.4, 2.9, t))))
    belly = at_chest - [0, .30, -.10]; H = on_sand + (on_back - on_sand) * k1[:, None]; u = ease(1.14, 2.08, t)[:, None]; H = H + (belly - H) * u; H = H + (at_chest - belly) * ease(*L['hoist'], t)[:, None] + np.outer(np.sin(np.pi * quick(2.15, 2.6, t)), [0, .05, 0]); sink = T.lowest(W, H, False); H[:, 1] += np.maximum(0, -sink)
    for s in ('Left', 'Right'):          # dazed: her arms don't reach for anything. They lie on the sand, and the higher she gets the more they hang straight down
        high = T.spots(W, H)[s + 'Arm'][:, 1]; z = np.maximum.accumulate(ease(.22, .72, high)); z = np.convolve(np.pad(z, 4, 'edge'), np.ones(9) / 9, 'valid')
        for n in T.order:
            if n.startswith(s) and ('Arm' in n or 'Hand' in n): a, b = (np.broadcast_to(X_[n], (N, 3, 3)) for X_ in (LIES, HELD)); W[n] = mixed(a, b, z) if 'Arm' in n else W[T.parent[n]] @ np.broadcast_to(HELD[T.parent[n]].T @ HELD[n], (N, 3, 3))
    arm_k = ease(.15, .95, t); was = {n: v.copy() for n, v in G.items()}
    for turn_ in range(4):          # where his arms are too short she comes to them: she hangs in them, not under them
        G = {n: v.copy() for n, v in was.items()}; far = cradle(B, T, G, hips, W, H, arm_k, 1 - ease(1.1, 1.75, t)); miss = (far[1] + far[-1]) / 2 * ease(1.05, 1.3, t)[:, None]; miss = np.stack([np.convolve(np.pad(miss[:, i], 4, 'edge'), np.ones(9) / 9, 'valid') for i in range(3)], 1)
        if turn_ < 3: H = H - miss
    print('lift: arms too short by', {s: [round(float(np.linalg.norm(f, axis=1)[int(x * FPS)]), 2) for x in (.95, 1.1, 1.3, 1.5, 1.8, 2.2)] for s, f in far.items()}); keep('lift', G, hips, W, H)
    # ---- letgo: a blow makes him rear back, his arms come open, she drops out of them
    N = int(1.9 * FPS) + 1; t = np.arange(N) / FPS; hurt = ease(0, .16, t) * (1 - ease(.55, 1.3, t)); open_ = ease(.04, .24, t); G, hips = stand(N, BACK + (-16 - BACK) * hurt + 13 * ease(.6, 1.4, t), 2 - 14 * hurt + 6 * ease(.7, 1.4, t), UP_Y - .07 * np.sin(np.pi * quick(.1, .9, t)), -.02 - .12 * hurt, 16 * hurt)
    arms = {s: {n: G[f'{n}{s}'].copy() for n in ('Arm', 'Fore', 'Hand')} for s in both}; Wd, Hd = {n: np.broadcast_to(HELD[n], (N, 3, 3)).copy() for n in T.names}, np.tile(at_chest, (N, 1)); cradle(B, T, G, hips, Wd, Hd)
    for s in both:          # thrown open, then hanging
        wide = B.place(G, hips)[f'Arm{s}'] + np.array([.62 * s, -.42, .45]); g = {n: v for n, v in G.items()}; B.arm(G, hips, s, wide, np.array([.4 * s, -.7, -.5]), hand_to(B, s, np.tile([.45 * s, -.2, .8], (N, 1)), np.tile([0, .5, .6], (N, 1))), open_)
        for n in ('Arm', 'Fore', 'Hand'): G[f'{n}{s}'] = mixed(G[f'{n}{s}'], arms[s][n], ease(.5, 1.3, t))
        B.fingers(G, s, .55 - .5 * open_ + .2 * ease(.6, 1.2, t), .1)
    # her: out of his arms feet first, onto her knees, one hand on the sand, and up
    turns, ats, rst, f2, S = M.read_moves(str(REPO / 'assets/films/motions/townswoman.glb'), tmp)['KneelDown']; KN = [({n: turns[n][i] @ T.R[n] if n in turns else None for n in T.names}, ats['Hips'][i]) for i in range(len(ats['Hips']))]
    for Wk, _ in KN:
        for n in T.order:
            if Wk[n] is None: Wk[n] = Wk[T.parent[n]] @ T.R[T.parent[n]].T @ T.R[n]
    away = lambda p, yaw, xz: ({n: turn(Y, yaw) @ m for n, m in p[0].items()}, turn(Y, yaw) @ p[1] + [xz[0], 0, xz[1]]); YAW, SPOT = -35, (.12, 1.18); up_ = np.interp(t, [0, .5, .78, 1.9], [len(KN) - 1, len(KN) - 1, len(KN) - 4, 0]); pick = [away(KN[int(round(i))], YAW, SPOT) for i in up_]; Wk, Hk = T.stack(pick); land = .50
    g = quick(.10, land, t); W = {}
    for n in T.order: z = ease(.08, land + .03, t) if 'Arm' not in n else ease(.15, land + .12, t); m = mixed(loc2(Wd, n), loc2(Wk, n), z); W[n] = m if T.parent[n] is None else W[T.parent[n]] @ m
    H = Hd.copy(); H[:, [0, 2]] = Hd[:, [0, 2]] + (Hk - Hd)[:, [0, 2]] * ease(.05, land, t)[:, None]; H[:, 1] = Hd[:, 1] + (Hk - Hd)[:, 1] * g ** 1.9; slump = np.exp(-((t - .62) / .13) ** 2) * ease(.45, .6, t); T.bend(W, 'Spine1', np.einsum('ij,njk,kl->nil', turn(Y, YAW), turn(X, 24 * slump), turn(Y, -YAW))); T.bend(W, 'Head', np.einsum('ij,njk,kl->nil', turn(Y, YAW), turn(X, 14 * slump), turn(Y, -YAW)))
    sink = T.lowest(W, H); H[:, 1] += np.maximum(0, -sink); keep('letgo', G, hips, W, H)
    write(out, j, raw); jt, rt = read(tmp); [add(jt, rt, n, T.tracks(*v)) for n, v in made.items()]; write(her_out.replace('.glb', '_body.glb'), jt, rt); slim(tmp, made, T, her_out); return B, T, made
def slim(tmp, made, T, out):          # only bones and clips, no body and no fingers (js/data/handPoses.js bends those)
    j, _ = read(tmp); [x.pop(k, None) for x in j['nodes'] for k in ('mesh', 'skin')]; j = dict(asset=j['asset'], scene=0, scenes=j['scenes'], nodes=j['nodes'], bufferViews=[], accessors=[], animations=[]); raw = bytearray(); [add(j, raw, n, {k: v for k, v in T.tracks(*m).items() if not any(f in k[0] for f in ('index_', 'middle_', 'ring_', 'pinky_', 'thumb_')) and not k[0].startswith('x_')}) for n, m in made.items()]; write(out, j, raw)
NEAR, BACK, UP_Y = .30, -3., 1.17          # her near side this far before his middle, how far he leans back with her (degrees), how high his hips are then
if __name__ == '__main__': main(*sys.argv[1:7])
