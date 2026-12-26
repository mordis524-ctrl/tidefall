"""The new Warrior's hits one and two out of the free move pack, and a free arm that swings along in all three (switch `packHits`, the owner, Dec 26).

node tools/heroes/arm-dump.mjs /tmp/arms.json && node tools/heroes/pack-dump.mjs /tmp/pack.json cutA cutB
python3 tools/blender-heroes/rig/solar_pack.py /tmp/arms.json <folder with solar_moves.glb> /tmp/pack.json [--check]

light1 = cutA (Sword_Regular_A), light2 = cutB (Sword_Regular_B), Quaternius' Universal Animation Library, CC0: hips, chest, legs, both arms.
  Every bone of his turns in the world as the plain figure's bone does, from its own resting pose (T pose there, his own here), so his proportions stay his.
  The sword arm is then worked out again with the rules of solar_true.py: a human wrist and forearm, the blade's way kept, the sharp side in front.
light3 = the body of his anime third hit (solar_anime.py: the twist, the deep lunge, the times) with both arms posed here: SLASH = the sword arm, LEFT = the free one.
  (Before Dec 26, 4 pm its sword arm came from solar_one.json: the blade stood straight up and the fist went straight ahead, "more like a punch", the owner.)
TIME = [(second in his hit, second in the pack's clip)...]: wind-up held, a cut of about 6 pictures, end pose held. The blow stays where the game has it.
Writes assets/models/open/solar_pack.json, nothing else. Played by js/openCamera/body.js."""
import base64, json, sys
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.transform import Rotation as Q, Slerp
import solar_one as ONE
import solar_true as T
from solar_moves import Hero, pack
from solar_moves import CUTS
from twohands import CORE
from glb import mat_quat

BONES = {'Hips': 'pelvis', 'Spine': 'spine_01', 'Spine1': 'spine_02', 'Spine2': 'spine_03', 'Neck': 'neck_01', 'Head': 'Head', **{a + b: c + '_' + a[0].lower() for a in ('Left', 'Right') for b, c in dict(Shoulder='clavicle', Arm='upperarm', ForeArm='lowerarm', Hand='hand', UpLeg='thigh', Leg='calf', Foot='foot', ToeBase='ball').items()}}
NEXT = dict(Arm='ForeArm', ForeArm='Hand', UpLeg='Leg', Leg='Foot')          # limbs: their direction at rest is matched, everything else stands the same in both
TIME = {'light1': ('cutA', [(0, .08), (.045, .152), (.092, .170), (.15, .246), (.187, .300), (.23, .318), (.50, .420)]),
        'light2': ('cutB', [(0, .050), (.045, .135), (.094, .182), (.15, .254), (.187, .306), (.23, .336), (.50, .450)])}
HIT = {'light1': .15, 'light2': .15, 'light3': .24}
FLIP = {'light1': ((0, 0), (.08, 1), (.25, 1), (.42, 0)), 'light2': ((0, 0), (.08, 1), (.25, 1), (.42, 0))}          # not for light3: it flipped over and back in his fist, "your sword does a spin" (the owner, Dec 26, 5 pm). His word: keep it without turning, a weapon that looks backwards is turned in the Grip Editor
# hit three, his free hand [his left, up, ahead], seen from where he faces as a whole: from the MIDDLE OF HIS CHEST, in lengths of his arm (his shoulder is .37 out and turns with the chest). b = his thumb.
# It points at the enemy while he is wound up, sweeps around with the cut and ends low beside his hip, a little behind him, elbow bent. (Straight out behind him, it pointed right at the camera: the owner, Dec 26, "out weird")
LEFT = [
    (0, dict(h=(.55, -.60, .85), b=(-.4, .8, .3), e=(1, -.5, -.3), sh=(0, 6))),
    (.08, dict(h=(.12, 0, 1.28), b=(-.5, .85, 0), e=(1, -.7, -.2), sh=(3, 12))),
    (.175, dict(h=(.12, .06, 1.28), b=(-.5, .85, 0), sh=(4, 14))),
    (.215, dict(h=(1.08, -.10, .65), e=(.6, -.7, -.7), sh=(4, 4))),
    (.26, dict(h=(.98, -.45, -.50), e=(-.5, -.5, -.8), sh=(3, -4))),
    (.31, dict(h=(.28, -.68, -.92), e=(-1, -.2, -.3), sh=(2, -8))),
    (.38, dict(h=(-.06, -.74, -.88), e=(-1, 0, -.2), sh=(2, -10))),
    (.56, dict(h=(-.02, -.80, -.80), sh=(1, -7))),
    (.766, dict(h=(.43, -.88, -.08), e=(-.4, -.1, -1), sh=(0, 0)))]
# and how far his forearm is rolled (degrees, 0 = thumb toward the upper arm, + = palm down): set by hand, so the palm never faces an odd way and never spins around
ROLL = ((0, -26), (.10, -26), (.175, -28), (.26, -8), (.34, 6), (.56, 4), (.766, -10))
# hit three, his sword hand [his RIGHT, up, ahead], measured like LEFT, b = where the blade points: laid back over his right shoulder, then one cut from high right to low left ACROSS whoever stands there, the hand goes around with it, never straight ahead
SLASH = [          # a wrist lays a blade 38 to 81 degrees off the forearm, and never away from the upper arm: so he winds up with the arm stretched back, as hit two ends, not folded beside his head
    (0, dict(h=(.62, .30, -.60), b=(.90, .36, -.25), e=(.5, -.8, .4), sh=(4, -6))),
    (.08, dict(h=(.46, .56, -.98), b=(.86, .42, -.28), sh=(10, -14))),
    (.175, dict(h=(.42, .62, -1.02), b=(.84, .44, -.32), sh=(12, -18))),
    (.205, dict(h=(1.02, .48, -.45), b=(.90, .40, -.15), e=(.6, -.8, .1), sh=(8, -4))),
    (.225, dict(h=(.78, .24, .55), b=(.86, .28, .42), e=(.7, -.7, -.2), sh=(5, 8))),
    (.24, dict(h=(.14, .02, .95), b=(.38, .10, .92), e=(.7, -.7, .1), sh=(2, 16))),
    (.262, dict(h=(-.40, -.22, .95), b=(-.55, -.12, .82), e=(.2, -.5, .8), sh=(0, 18))),
    (.29, dict(h=(-.66, -.36, .78), b=(-.95, -.28, .14), e=(-.1, .2, 1), sh=(0, 18))),
    (.38, dict(h=(-.70, -.42, .66), b=(-.93, -.30, -.20))),
    (.56, dict(h=(-.68, -.44, .66), b=(-.94, -.28, -.16))),
    (.766, dict(h=(-.52, -.60, .66), b=(-.86, -.36, .10), sh=(0, 12)))]          # he comes out of it slowly here, the rest of the way is melted into standing by the game
SEARCH = {'light3': dict(path=.45, rho=8, swing=(-80, 0, 80))}          # posed by hand, not recorded: his arm may look for its place farther around
U = T.unit


def take(H, D, name):
    clip, keys = TIME[name]; C = D['clips'][clip]; a, b = np.array(keys).T; N = int(round(a[-1] * 60)) + 1; at = PchipInterpolator(a, b)(np.arange(N) / 60); f = np.arange(C['n']) / D['fps']; W = {}
    rest = {k: np.array(m).reshape(4, 4).T for k, m in D['rest'].items()}; rs = {k: m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0) for k, m in rest.items()}; ps = {k: m[:3, 3] for k, m in rest.items()}; B = H.B; now = lambda k: Slerp(f, Q.from_quat(C['R'][k]))(at).as_matrix()
    where = lambda k: np.stack([np.interp(at, f, np.array(C['P'][k])[:, i]) for i in range(3)], 1)
    for n in H.body:
        if n not in BONES: continue
        k = BONES[n]; side = n[:4 if n[0] == 'L' else 5]; part = n[len(side):]; fix = np.eye(3)
        if side in ('Left', 'Right') and part in NEXT: fix = T.turnm(U(B.p[side + NEXT[part]] - B.p[n]), U(ps[BONES[side + NEXT[part]]] - ps[k]))
        if part == 'Hand':
            fr = lambda m, i, l: np.stack([(x := U((i + l) / 2 - m)), (y := U((i - l) - ((i - l) @ x) * x)), np.cross(x, y)], 1); s = k[-2:]
            fix = fr(ps[k], ps['index_01' + s], ps['pinky_01' + s]) @ fr(B.p[n], B.p[n + 'Index1'], B.p[n + 'Pinky1']).T
        W[n] = now(k) @ rs[k].T @ fix @ B.R[n]
    blade = U(where('index_01_r') - where('pinky_01_r')); W['RightHand'] = T.turnm(T.ap(W['RightHand'], T.bl), blade) @ W['RightHand']          # his fist holds the handle at another slant: the blade goes where the pack's goes
    rot = {n: (W[n] if B.parent[n] not in W else np.swapaxes(W[B.parent[n]], 1, 2) @ W[n]) for n in W}
    for n in H.body:
        if n not in rot: rot[n] = np.repeat((B.R[B.parent[n]].T @ B.R[n])[None], N, 0)
    legs = lambda p, u, l, t: np.linalg.norm(p[l] - p[u]) + np.linalg.norm(p[t] - p[l]); size = legs(B.p, 'LeftUpLeg', 'LeftLeg', 'LeftFoot') / legs(ps, 'thigh_l', 'calf_l', 'foot_l')
    hips = (where('pelvis') - where('root')) * size; hips[:, [0, 2]] += B.p['Hips'][[0, 2]]; c = dict(rot=rot, hips=hips, n=N, fps=60, every=1); c = H.ground(c); print(f'{name}: {clip}, {N} pictures, his legs are {size:.2f} times as long, hips {c["hips"][:, 1].min():.2f}..{c["hips"][:, 1].max():.2f} m high'); return c


def packed(H, c):
    keep = [n for n in H.body if n in CORE or n.endswith('Hand')]; assert keep == T.NM; p = pack({'x': c}, keep, H.back)['clips']['x']; n = p['n']
    q = np.frombuffer(base64.b64decode(p['q']), '<i2').reshape(n, len(keep), 4) / 32767.; return n, {b: q[:, i] for i, b in enumerate(keep)}, np.frombuffer(base64.b64decode(p['hips']), '<f4').reshape(n, 3)


def write(n, q, h, **more):
    A = np.stack([q[b] for b in T.NM], 1).copy()
    for i in range(1, n): A[i] *= np.where((A[i] * A[i - 1]).sum(1, keepdims=True) < 0, -1, 1)
    return dict(n=n, q=base64.b64encode(np.round(A * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(np.array(h).astype('<f4').tobytes()).decode(), **more)


def arms(name, data):
    """the sword arm, as in solar_one.py"""
    c = T.Clip(name, HIT[name], data=data); z = np.zeros((c.n, T.NV)); ONE.tell(c, z, 'before'); X = SEARCH.get(name, {}); W = dict(edge=1.6, rho=X.get('rho', 1.2), two=1, path=X.get('path', 1.)); best = None
    if '--check' in sys.argv: return None
    for a, f, g in [(a, f, g) for a, f in ONE.STARTS for g in X.get('swing', (0,))]:
        v = z.copy(); v[:, 5], v[:, 10], v[:, 6] = a, f, g; v, k = T.solve(c, v, W, 12); best = min(best or (1e18,), (k, v.tolist()), key=lambda x: x[0])
    v, k = T.solve(c, np.array(best[1]), W, 90); ONE.tell(c, v, f'after, cost {k:.0f}'); g = T.GAPS; T.GAPS = (.112, .19); o = T.bake(c, v); T.GAPS = g; q = {**c.q, **{b: x for b, x in o.items() if b.startswith('Right')}}
    a_, _ = T.edgeang(c, T.pose(c, v)); behind = abs(T.wrap(a_[int(round(HIT[name] * 60))])) > 90; more = dict(roll=[round(float(x), 1) for x in v[:, 10]]); print('      its back would lead:', behind)
    if behind and name in FLIP: t, y = zip(*FLIP[name]); x = np.interp(c.t, t, y); more['flip'] = [round(float(i * i * (3 - 2 * i)), 3) for i in x]
    return write(c.n, q, c.h, **more)


def rolled(H, c):
    """LEFT, with the thumb where ROLL wants it: the arm is laid once, then each picture gets its own thumb"""
    n = c['n']; t = np.arange(n) / 60; keys, cur, ts = [], {}, []
    for s, d in LEFT: cur = {**cur, **d}; keys.append(cur); ts.append(s)
    way = {k: PchipInterpolator(ts, np.array([np.array(x[k], float) for x in keys]))(t) for k in ('h', 'b', 'e', 'sh')}; r = np.radians(PchipInterpolator(*zip(*ROLL))(t))
    for _ in range(3):
        d = {**c, 'rot': {k: v.copy() for k, v in c['rot'].items()}}; d = H.arm(d, 'L', [(x, {k: way[k][i] for k in way}) for i, x in enumerate(t)], world=True, bend=40); _, p = H.fk(d)
        F = U(p['LeftHand'] - p['LeftForeArm']); u = p['LeftArm'] - p['LeftForeArm']; u = U(u - (u * F).sum(1, keepdims=True) * F); way['b'] = u * np.cos(r)[:, None] + np.cross(F, u) * np.sin(r)[:, None]
    return [(x, {k: way[k][i] for k in way}) for i, x in enumerate(t)]


def third(H, raw):
    """his third hit: the anime body, a real slash with the sword arm, a left arm that swings along"""
    import solar_anime as A
    clip, keys = CUTS['light3']; c = A.pose(H, H.ground(H.take(clip, keys, fps=60))); c = H.arm(c, 'R', SLASH, world=True, bend=56); c = H.arm(c, 'L', rolled(H, c), world=True, bend=40); return arms('light3', packed(H, c))


def main():
    raw, D = sys.argv[2], json.loads(Path(sys.argv[3]).read_text()); H = Hero(raw); f = T.OPEN / 'solar_pack.json'; out = json.loads(f.read_text())['clips'] if f.exists() else {}; T.GAPS = (); only = [a[7:].split(',') for a in sys.argv if a.startswith('--only=')]; only = only[0] if only else ['light1', 'light2', 'light3']
    for n in TIME:
        if n in only: x = arms(n, packed(H, take(H, D, n))); out[n] = x or out.get(n)
    if 'light3' in only: out['light3'] = third(H, raw) or out.get('light3')
    if '--check' in sys.argv: return
    f.write_text(json.dumps(dict(fps=60, bones=T.NM, edge=[round(float(x), 5) for x in T.ed], clips={k: out[k] for k in ('light1', 'light2', 'light3')}))); print(f, f.stat().st_size // 1024, 'KB')


if __name__ == '__main__': main()
