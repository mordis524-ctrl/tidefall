"""The Warrior's moves for the open camera: python3 tools/open/moves.py  ->  assets/models/open/warrior_moves.json
Three swings, one in the air, the jump, the fall, the landing, a walk and a brace. Poses are written the way tools/blender-heroes/rig/body.py
explains: hands [out, up, forward] from the middle of the shoulders in arm lengths, b = where the blade points, feet [out, up, forward] in metres.
A pose says what everything does at one moment. `flow` then takes that apart, or he moves like one block (the owner, Dec 25: "shoulders feel really
stiff, no fluidity"): the hips go first, then the chest, the shoulder, the arm, and the blade comes last. What HIT says about the blade stays true.
His model file stays untouched: the game loads this small file only with the switch `openCamera` and lays it over his own idle and run
(js/openCamera/body.py's partner: body.js). Seconds are the real ones of js/data/openCombat.js; HIT in every swing = when the blade meets somebody."""
import sys, json, base64
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tools/blender-heroes/rig'))
from twohands import load, CORE, BODIES          # noqa: E402
from body import Body, FIST                      # noqa: E402
from glb import mat_quat, quat_mat                         # noqa: E402

Z = -.054
LOOSE = dict(Thumb=(2, 16, 10), Index=(24, 40, 30), Middle=(28, 42, 32), Ring=(32, 44, 34), Pinky=(36, 46, 34), spread=14)
READY = dict(hip=(0, -.10, 0), hipR=(-18, 5, 0), spine=(4, 9, 0), head=(0, 2, 0), Lsh=(2, 6), Rsh=(2, 0), frame=1, knee=10,
             Rh=(.62, -.52, .40), Rb=(.10, .55, .83), Lh=(.55, -.42, .50), Lb=(-.2, .8, .5), Re=(1, -.6, -.7), Le=(1, -.6, -.7), Rf=FIST, Lf=LOOSE,
             Lt=(.15, 0, Z + .24), Rt=(.19, 0, Z - .22), Ly=(8, 0), Ry=(42, 0))
LOW = dict(Re=(.30, -1, -.10)); SIDE = dict(Re=(1, -.6, -.7))          # where the elbow points: past the middle of the body it has to hang, or it snaps over
OUT = dict(Lh=(.72, -.30, .20), Lb=(0, .8, .4), Lsh=(6, -6))                 # the empty hand flies out behind and keeps the balance


# seconds each part is ahead of the arm (+) or drags behind it (-). The empty hand is a weight on a rope: it comes last of all
LEAD = dict(hip=.045, hipR=.050, head=.055, spine=.022, Rsh=.010, Rh=0, Re=0, Rb=-.020, Lsh=-.018, Lh=-.040, Lb=-.050, Le=-.040)
GAIN = dict(Rsh=(1.35, 1.9), Lsh=(1.35, 1.9), spine=(1, 1.1, 2.0))          # shoulders and the bend to the side do more than the poses say: from behind they are what one sees
MOST = dict(Rsh=28, Lsh=28)
FPS = 60          # a cut is over in five pictures of 30 a second, that looks chopped
step01 = lambda k: (lambda q: q * q * (3 - 2 * q))(np.clip(k, 0, 1))


def calm(M, s):          # every turn becomes a soft mean of its neighbors in time
    q = mat_quat(M).copy()
    for i in range(1, len(q)): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
    r = int(s * 3); w = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); w /= w.sum(); p = np.pad(q, ((r, r), (0, 0)), 'edge'); v = sum(p[i:len(p) - 2 * r + i] * w[i] for i in range(2 * r + 1)); v /= np.linalg.norm(v, axis=1, keepdims=True)
    return np.stack([quat_mat(x) for x in v])


def flow(b, keys, lead=1, loop=False):
    if loop: return b.clip([(t * FPS / 30, k) for t, k in keys], loop=True)
    cur = {}; T = []; K = []
    for t, ch in keys: cur = {**cur, **ch}; T.append(t); K.append(cur)
    end = T[-1]; at = np.arange(int(round(end * FPS)) + 1) / FPS; ramp = step01(at / .06) * step01((end - at) / .10); out = [dict(Lf=K[0]['Lf'], Rf=K[0]['Rf']) for _ in at]
    for n in (n for n in K[0] if n not in ('Lf', 'Rf')):
        a = np.array([np.atleast_1d(np.array(k[n], float)) for k in K])
        if lead and n in GAIN: a = a * np.array(GAIN[n])
        if lead and n in MOST: a = np.clip(a, -MOST[n], MOST[n])
        v = PchipInterpolator(T, a)(np.clip(at + LEAD.get(n, 0) * lead * ramp, 0, end))
        for i, o in enumerate(out): o[n] = tuple(v[i]) if a.shape[1] > 1 else float(v[i, 0])
    c = b.clip([(t * FPS / 30, o) for t, o in zip(at, out)])
    for n in ('RightForeArm', 'RightHand', 'LeftForeArm', 'LeftHand'): c['rot'][n] = calm(c['rot'][n], 1.8)          # where blade and forearm line up for a moment the wrist rolls over in one picture
    if lead:          # and the back is a chain, not a board: its lower end is ahead of the chest. The chest itself stays where it was, so the arms still reach what they aim at
        L = [c['rot'][n].copy() for n in ('Spine', 'Spine1', 'Spine2')]; whole = L[0] @ L[1] @ L[2]; m = len(at)
        early = lambda A, d: np.stack([Body._mix(A[int(f)], A[min(m - 1, int(f) + 1)], f % 1) for f in np.clip(np.arange(m) + d * lead * FPS * ramp, 0, m - 1)])
        a, q = early(L[0], .030), early(L[1], .015); c['rot']['Spine'], c['rot']['Spine1'] = a, q; c['rot']['Spine2'] = np.swapaxes(a @ q, 1, 2) @ whole
    return c


def moves(b):
    R = READY; C = {}
    # 1: from high on his right, down across to the left
    C['light1'] = flow(b, [
        (0, dict(R, hip=(-.02, -.10, -.02), hipR=(-34, 2, 0), spine=(-26, 0, 4), Rh=(.74, .34, .02), Rb=(.20, .62, -.76), Rsh=(12, -10), Lh=(.38, -.20, .70), Lsh=(4, 14))),
        (.07, dict(hipR=(-20, 5, 0), spine=(-14, 6, 0), Rh=(.60, .22, .52), Rb=(.55, .75, .35))),
        (.15, dict(hip=(.03, -.16, .12), hipR=(16, 10, 0), spine=(22, 16, -4), Rh=(.06, -.22, .92), Rb=(-.35, .10, .93), Rsh=(4, 14), Lt=(.15, 0, Z + .40), Ry=(24, 30), **OUT, **LOW)),
        (.21, dict(hipR=(28, 10, 0), spine=(34, 15, -5), Rh=(-.34, -.48, .66), Rb=(-.93, -.25, .28))),
        (.30, dict(hipR=(32, 9, 0), spine=(38, 13, -5), Rh=(-.46, -.50, .50), Rb=(-.90, -.10, -.42))),
        (.50, dict(hip=(.03, -.14, .10), hipR=(26, 8, 0), spine=(30, 10, -3), Rh=(-.42, -.40, .52), Rb=(-.88, .20, -.42)))])
    # 2: back again, flat, from the left to the right. The tip stays a little up in the middle, or the wrist rolls over the wrong way round
    C['light2'] = flow(b, [
        (0, dict(R, hip=(.03, -.15, .10), hipR=(36, 7, 0), spine=(42, 10, -4), Rh=(-.50, -.18, .46), Rb=(-.88, .22, -.42), Rsh=(4, 18), Lh=(.70, -.44, .10), Lt=(.15, 0, Z + .38), Ry=(20, 32), **LOW)),
        (.07, dict(hipR=(20, 8, 0), spine=(24, 11, 0), Rh=(-.24, -.10, .78), Rb=(-.95, .50, .28))),
        (.15, dict(hip=(-.02, -.17, .14), hipR=(-12, 9, 0), spine=(-14, 13, 3), Rh=(.34, -.12, .88), Rb=(.10, .60, 1), Rsh=(6, 4), Lh=(.46, -.40, .56), Rt=(.20, 0, Z - .12), Ry=(40, 8))),
        (.21, dict(hipR=(-28, 7, 0), spine=(-30, 9, 5), Rh=(.80, -.12, .46), Rb=(.92, .10, .38), **SIDE)),
        (.30, dict(hipR=(-36, 5, 0), spine=(-36, 6, 6), Rh=(.92, -.04, .12), Rb=(.72, .28, -.63), Rsh=(8, -10), Lh=(.34, -.30, .70))),
        (.50, dict(hip=(-.02, -.12, .06), hipR=(-34, 4, 0), spine=(-32, 4, 5), Rh=(.84, .06, -.02), Rb=(.50, .52, -.69)))])
    # 3: the big one. He coils all the way back, the front foot comes off the ground, then everything goes into one deep step and a cut from hip to hip
    C['light3'] = flow(b, [
        (0, dict(R, hip=(-.03, -.11, -.02), hipR=(-40, 3, 0), spine=(-34, 4, 5), Rh=(.86, .02, -.06), Rb=(.45, .50, -.74), Rsh=(8, -14), Lh=(.30, -.18, .74), Lsh=(4, 16))),
        (.10, dict(hip=(-.05, -.15, -.10), hipR=(-58, -2, 4), spine=(-46, -4, 8), Rh=(.80, .10, -.30), Rb=(.10, .45, -.89), Lt=(.15, .16, Z + .30), Ly=(6, -14), Ry=(56, 6))),
        (.17, dict(hip=(0, -.22, .14), hipR=(-18, 8, 0), spine=(-14, 12, 0), Rh=(.86, -.14, .46), Rb=(.94, .10, .32), Lt=(.16, .02, Z + .56), Ly=(8, -4), Ry=(38, 28))),
        (.24, dict(hip=(.04, -.29, .28), hipR=(20, 13, 0), spine=(26, 20, -4), Rh=(.12, -.26, .95), Rb=(-.30, .02, .95), Rsh=(4, 16), Lt=(.16, 0, Z + .62), Ly=(8, 0), Ry=(18, 46), Lh=(.84, -.10, .02), Lsh=(10, -12), **LOW)),
        (.31, dict(hip=(.05, -.30, .30), hipR=(42, 12, 0), spine=(46, 18, -6), Rh=(-.40, -.34, .62), Rb=(-.96, .05, .0))),
        (.42, dict(hip=(.05, -.28, .28), hipR=(52, 10, 0), spine=(54, 14, -6), Rh=(-.56, -.24, .38), Rb=(-.62, .30, -.72))),
        (.60, dict(hip=(.03, -.20, .20), hipR=(36, 8, 0), spine=(36, 10, -3), Rh=(-.36, -.34, .56), Rb=(-.70, .55, -.35), Ry=(24, 34), Lh=(.66, -.36, .30))),
        (.76, dict(R))])
    # ---- off the ground. The knees come up on their own: feet are told from the hips' resting height, so `hip` stays near 0 here ----
    AIR = dict(R, hip=(0, .02, 0), hipR=(-10, 8, 0), spine=(-4, 8, 0), Rh=(.78, -.18, .30), Rb=(.62, .55, .55), Lh=(.84, -.02, .22), Lb=(0, .9, .3), Rsh=(8, 0), Lsh=(10, 0), Lt=(.13, .36, Z + .22), Rt=(.16, .20, Z - .26), Ly=(6, 24), Ry=(16, 58))
    C['jump'] = flow(b, [(0, dict(R, hip=(0, -.20, .02), hipR=(-10, 16, 0), spine=(0, 14, 0), Rh=(.70, -.62, -.10), Lh=(.70, -.62, -.10), Rb=(.40, .10, .90))), (.10, dict(AIR, hipR=(-10, 0, 0), spine=(-4, -6, 0), Rh=(.70, .10, .40), Lh=(.76, .26, .30), Lt=(.12, .06, Z - .10), Rt=(.14, .02, Z - .24), Ly=(4, 48), Ry=(12, 60))), (.32, AIR), (.60, dict(AIR, hipR=(-8, 6, 0)))])
    C['fall'] = flow(b, [(0, AIR), (.30, dict(AIR, hipR=(-10, 12, 0), spine=(-4, 10, 0), Rh=(.86, .08, .16), Rb=(.62, .74, .20), Lh=(.92, .16, .06), Lt=(.14, .16, Z + .20), Rt=(.17, .12, Z - .10), Ly=(8, 6), Ry=(22, 26))), (.70, dict(hipR=(-10, 13, 0)))])
    C['land'] = flow(b, [(0, dict(R, hip=(0, -.34, .06), hipR=(-8, 22, 0), spine=(0, 22, 0), head=(0, 8, 0), Rh=(.80, -.46, .20), Rb=(.70, .20, .68), Lh=(.72, -.62, .30), Lt=(.18, 0, Z + .20), Rt=(.22, 0, Z - .16), Ry=(36, 24))), (.10, dict(hip=(0, -.36, .06))), (.34, dict(R))])
    C['airLight'] = flow(b, [
        (0, dict(AIR, hipR=(-36, 4, 0), spine=(-34, 4, 4), Rh=(.86, .22, -.04), Rb=(.42, .56, -.71))),
        (.12, dict(hipR=(14, 10, 0), spine=(22, 14, -4), Rh=(.12, -.10, .95), Rb=(-.20, .60, .98), Rsh=(4, 14), Lh=(.90, .12, -.10), **LOW)),
        (.20, dict(hipR=(38, 10, 0), spine=(44, 12, -6), Rh=(-.46, -.22, .60), Rb=(-.97, .02, -.15))),
        (.32, dict(hipR=(44, 10, 0), spine=(48, 10, -6), Rh=(-.54, -.14, .42), Rb=(-.74, .20, -.64))), (.50, dict(AIR))])
    # ---- on foot: a calm walk (one round = two steps, WALK seconds, for 2.2 m a second) and the short brace when he stops out of a run
    WALK = .92; F = .47
    def foot(p):                                    # p = 0 heel down in front .. .5 toe leaves the ground behind .. 1; gives (up, forward, pitch)
        P = [0, .12, .25, .38, .50, .60, .74, .88, 1]; V = [(0, F, -14), (0, F * .52, 0), (0, 0, 0), (0, -F * .52, 6), (.02, -F, 34), (.12, -F * .72, 46), (.13, F * .10, 14), (.07, F * .86, -10), (0, F, -14)]
        p %= 1; return tuple(np.interp(p, P, [v[i] for v in V]) for i in range(3))
    K = []
    for i in range(9):
        p = i / 8; L, Q = foot(p), foot(p + .5); w = np.cos(p * 2 * np.pi)          # w = 1: the left foot is in front
        K.append((p * WALK, dict(R, hip=(.022 * np.sin(p * 2 * np.pi), -.052 + .024 * -np.cos(p * 4 * np.pi), 0), hipR=(5 * w, 3, 0), spine=(-9 * w, 4, 0), head=(4 * w, 0, 0), knee=6,
            Lt=(.10, L[0], Z + L[1]), Rt=(.10, Q[0], Z + Q[1]), Ly=(6, L[2]), Ry=(8, Q[2]),
            Lh=(.40, -.80, .16 - .24 * w), Lb=(0, .3, .95), Rh=(.46, -.78, .16 + .20 * w), Rb=(.16, -.30 + .06 * w, .94), Lsh=(0, 0), Rsh=(0, 0))))
    C['walk'] = flow(b, K, loop=True)
    C['brace'] = flow(b, [
        (0, dict(R, hip=(0, -.10, 0), hipR=(-6, 6, 0), spine=(0, 6, 0), Rh=(.62, -.62, .10), Rb=(.30, .10, .94), Lh=(.62, -.62, .10), Lt=(.13, 0, Z + .16), Rt=(.14, .05, Z - .20), Ry=(20, 24))),
        (.09, dict(hip=(0, -.20, -.10), hipR=(-16, -7, 0), spine=(-2, 2, 0), head=(0, -2, 0), Rh=(.72, -.46, .34), Rb=(.42, .34, .84), Lh=(.78, -.34, .30), Lt=(.15, 0, Z + .42), Ly=(8, -6), Rt=(.17, 0, Z - .12), Ry=(34, 0))),
        (.24, dict(hip=(0, -.15, -.02), hipR=(-18, 5, 0), spine=(3, 9, 0), head=(0, 2, 0), Rh=(.64, -.54, .36), Lh=(.62, -.48, .40), Lt=(.15, 0, Z + .30))), (.42, dict(R))])
    return C


if __name__ == '__main__':
    names, parent, rest, P, full, back, k = load('heroDawnguard'); body = [n for n in names if n in CORE or 'Hand' in n and not n.endswith('4')]
    b = Body(body, {n: parent[n] for n in body}, rest, P); C = moves(b); keep = [n for n in body if n in CORE or n.endswith('Hand')]
    out = dict(fps=FPS, bones=keep, clips={})
    for name, c in C.items():
        h = [back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; c['rot']['Hips'] = np.array([a for a, _ in h]); hips = np.array([a for _, a in h])
        q = np.stack([mat_quat(c['rot'][n]) for n in keep], 1)                    # frames, bones, xyzw
        out['clips'][name] = dict(n=c['n'], q=base64.b64encode(np.round(q * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(hips.astype('<f4').tobytes()).decode())
        print(f"{name:9} {c['n']:3} frames, forearm turns at most", {s: max(abs(x) for x in v) for s, v in c['twist'].items()})
    f = ROOT / 'assets/models/open/warrior_moves.json'; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(out)); print(f, f.stat().st_size // 1024, 'KB')
