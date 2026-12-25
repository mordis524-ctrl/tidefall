"""The Warrior's moves for the open camera: python3 tools/open/moves.py  ->  assets/models/open/warrior_moves.json
Three light swings, three heavy ones, two in the air, the jump, the fall and the landing. Poses are written the way tools/blender-heroes/rig/body.py
explains: hands [out, up, forward] from the middle of the shoulders in arm lengths, b = where the blade points, feet [out, up, forward] in metres.
His model file stays untouched: the game loads this small file only with the switch `openCamera` and lays it over his own idle and run
(js/openCamera/body.py's partner: body.js). Seconds are the real ones of js/data/openCombat.js; HIT in every swing = when the blade meets somebody."""
import sys, json, base64
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tools/blender-heroes/rig'))
from twohands import load, CORE, BODIES          # noqa: E402
from body import Body, FIST                      # noqa: E402
from glb import mat_quat                         # noqa: E402

Z = -.054
LOOSE = dict(Thumb=(2, 16, 10), Index=(24, 40, 30), Middle=(28, 42, 32), Ring=(32, 44, 34), Pinky=(36, 46, 34), spread=14)
READY = dict(hip=(0, -.10, 0), hipR=(-18, 5, 0), spine=(4, 9, 0), head=(0, 2, 0), Lsh=(2, 6), Rsh=(2, 0), frame=1, knee=10,
             Rh=(.62, -.52, .40), Rb=(.10, .55, .83), Lh=(.55, -.42, .50), Lb=(-.2, .8, .5), Re=(1, -.6, -.7), Le=(1, -.6, -.7), Rf=FIST, Lf=LOOSE,
             Lt=(.15, 0, Z + .24), Rt=(.19, 0, Z - .22), Ly=(8, 0), Ry=(42, 0))
OUT = dict(Lh=(.72, -.30, .20), Lb=(0, .8, .4), Lsh=(6, -6))                 # the empty hand flies out behind and keeps the balance


def moves(b):
    R = READY; C = {}
    # 1: from high on his right, down across to the left
    C['light1'] = b.clip([
        (0, dict(R, hip=(-.02, -.10, -.02), hipR=(-34, 2, 0), spine=(-26, 0, 4), Rh=(.74, .34, .02), Rb=(.20, .62, -.76), Rsh=(12, -10), Lh=(.38, -.20, .70), Lsh=(4, 14))),
        (.07, dict(hipR=(-20, 5, 0), spine=(-14, 6, 0), Rh=(.60, .22, .52), Rb=(.55, .75, .35))),
        (.15, dict(hip=(.03, -.16, .12), hipR=(16, 10, 0), spine=(22, 16, -4), Rh=(.06, -.22, .92), Rb=(-.35, .10, .93), Rsh=(4, 14), Lt=(.15, 0, Z + .40), Ry=(24, 30), **OUT)),
        (.21, dict(hipR=(28, 10, 0), spine=(34, 15, -5), Rh=(-.34, -.48, .66), Rb=(-.93, -.25, .28))),
        (.30, dict(hipR=(32, 9, 0), spine=(38, 13, -5), Rh=(-.46, -.50, .50), Rb=(-.90, -.10, -.42))),
        (.50, dict(hip=(.03, -.14, .10), hipR=(26, 8, 0), spine=(30, 10, -3), Rh=(-.42, -.40, .52), Rb=(-.88, .20, -.42)))])
    # 2: back again, flat, from the left to the right
    C['light2'] = b.clip([
        (0, dict(R, hip=(.03, -.15, .10), hipR=(36, 7, 0), spine=(42, 10, -4), Rh=(-.50, -.18, .46), Rb=(-.88, .22, -.42), Rsh=(4, 18), Lh=(.70, -.44, .10), Lt=(.15, 0, Z + .38), Ry=(20, 32))),
        (.07, dict(hipR=(20, 8, 0), spine=(24, 11, 0), Rh=(-.24, -.10, .78), Rb=(-.95, .15, .28))),
        (.15, dict(hip=(-.02, -.17, .14), hipR=(-12, 9, 0), spine=(-14, 13, 3), Rh=(.34, -.12, .88), Rb=(.10, .05, 1), Rsh=(6, 4), Lh=(.46, -.40, .56), Rt=(.20, 0, Z - .12), Ry=(40, 8))),
        (.21, dict(hipR=(-28, 7, 0), spine=(-30, 9, 5), Rh=(.80, -.12, .46), Rb=(.92, .10, .38))),
        (.30, dict(hipR=(-36, 5, 0), spine=(-36, 6, 6), Rh=(.92, -.04, .12), Rb=(.72, .28, -.63), Rsh=(8, -10), Lh=(.34, -.30, .70))),
        (.50, dict(hip=(-.02, -.12, .06), hipR=(-34, 4, 0), spine=(-32, 4, 5), Rh=(.84, .06, -.02), Rb=(.50, .52, -.69)))])
    # 3: the big one. He coils all the way back, the front foot comes off the ground, then everything goes into one deep step and a cut from hip to hip
    C['light3'] = b.clip([
        (0, dict(R, hip=(-.03, -.11, -.02), hipR=(-40, 3, 0), spine=(-34, 4, 5), Rh=(.86, .02, -.06), Rb=(.45, .50, -.74), Rsh=(8, -14), Lh=(.30, -.18, .74), Lsh=(4, 16))),
        (.10, dict(hip=(-.05, -.15, -.10), hipR=(-58, -2, 4), spine=(-46, -4, 8), Rh=(.80, .10, -.30), Rb=(.10, .45, -.89), Lt=(.15, .16, Z + .30), Ly=(6, -14), Ry=(56, 6))),
        (.17, dict(hip=(0, -.22, .14), hipR=(-18, 8, 0), spine=(-14, 12, 0), Rh=(.86, -.14, .46), Rb=(.94, .10, .32), Lt=(.16, .02, Z + .56), Ly=(8, -4), Ry=(38, 28))),
        (.24, dict(hip=(.04, -.29, .28), hipR=(20, 13, 0), spine=(26, 20, -4), Rh=(.12, -.26, .95), Rb=(-.30, .02, .95), Rsh=(4, 16), Lt=(.16, 0, Z + .62), Ly=(8, 0), Ry=(18, 46), Lh=(.84, -.10, .02), Lsh=(10, -12))),
        (.31, dict(hip=(.05, -.30, .30), hipR=(42, 12, 0), spine=(46, 18, -6), Rh=(-.40, -.34, .62), Rb=(-.96, .05, .0))),
        (.42, dict(hip=(.05, -.28, .28), hipR=(52, 10, 0), spine=(54, 14, -6), Rh=(-.56, -.24, .38), Rb=(-.62, .30, -.72))),
        (.60, dict(hip=(.03, -.20, .20), hipR=(36, 8, 0), spine=(36, 10, -3), Rh=(-.36, -.34, .56), Rb=(-.70, .55, -.35), Ry=(24, 34), Lh=(.66, -.36, .30))),
        (.76, dict(R))])
    # heavy 1: straight down over the head
    C['heavy1'] = b.clip([
        (0, dict(R, hip=(0, -.09, -.02), hipR=(-24, 0, 0), spine=(-14, -4, 0), Rh=(.60, .30, .30), Rb=(.10, .86, -.50), Lh=(.30, .10, .60))),
        (.20, dict(hip=(-.02, -.05, -.10), hipR=(-34, -9, 0), spine=(-22, -18, 3), head=(0, -4, 0), Rh=(.36, .92, -.08), Rb=(-.05, .10, -.99), Rsh=(24, -2), Lh=(.12, .62, .52), Lsh=(16, 8), Lt=(.15, .14, Z + .28), Ly=(6, -16), Ry=(48, 8))),
        (.28, dict(hip=(0, -.12, .06), hipR=(-14, 4, 0), spine=(-6, 6, 0), Rh=(.26, .78, .56), Rb=(0, .90, -.10), Lt=(.15, .02, Z + .46), Ly=(8, -6))),
        (.36, dict(hip=(0, -.27, .24), hipR=(4, 18, 0), spine=(10, 30, 0), head=(0, 8, 0), Rh=(.06, -.34, .92), Rb=(0, .16, .99), Rsh=(2, 14), Lt=(.15, 0, Z + .52), Ly=(8, 0), Ry=(24, 44), Lh=(.78, -.10, -.06), Lsh=(10, -14))),
        (.43, dict(hip=(0, -.32, .25), hipR=(8, 20, 0), spine=(14, 36, 0), Rh=(-.04, -.72, .66), Rb=(-.06, -.26, .96))),
        (.60, dict(hip=(0, -.31, .24), spine=(14, 34, 0), Rh=(-.04, -.72, .64), Rb=(-.06, -.20, .97))),
        (.80, dict(hip=(0, -.20, .14), hipR=(-6, 10, 0), spine=(4, 16, 0), head=(0, 2, 0), Rh=(.40, -.52, .56), Rb=(.02, .40, .91), Ry=(34, 20), Lh=(.62, -.36, .30))),
        (.95, dict(R))])
    # heavy 2: from low behind him all the way round, a wide sweep at the height of the hips
    C['heavy2'] = b.clip([
        (0, dict(R, hip=(.02, -.16, .06), hipR=(28, 8, 0), spine=(32, 10, 0), Rh=(-.40, -.40, .52), Rb=(-.86, .20, -.46), Rsh=(2, 16), Lh=(.70, -.40, .10))),
        (.20, dict(hip=(.05, -.24, -.04), hipR=(56, 10, -3), spine=(58, 14, -8), head=(14, 4, 0), Rh=(-.58, -.34, .28), Rb=(-.60, .02, -.80), Rsh=(0, 22), Rt=(.20, .06, Z - .10), Ry=(10, 34), Lt=(.16, 0, Z + .30))),
        (.29, dict(hip=(.02, -.25, .08), hipR=(24, 11, 0), spine=(24, 15, 0), Rh=(-.30, -.30, .74), Rb=(-.98, -.05, .10), Rt=(.22, .06, Z + .16), Ry=(30, 10))),
        (.36, dict(hip=(-.04, -.26, .20), hipR=(-20, 12, 0), spine=(-22, 16, 4), head=(0, 4, 0), Rh=(.36, -.26, .90), Rb=(.16, .0, .98), Rsh=(6, 2), Rt=(.24, 0, Z + .34), Ry=(44, 0), Ly=(-6, 30), Lh=(.40, -.36, .60))),
        (.44, dict(hipR=(-50, 9, 0), spine=(-48, 11, 7), Rh=(.92, -.16, .32), Rb=(.96, .10, -.10))),
        (.56, dict(hip=(-.05, -.22, .18), hipR=(-60, 7, 0), spine=(-54, 8, 8), Rh=(.92, -.02, -.06), Rb=(.45, .26, -.85), Rsh=(8, -14), Lh=(.24, -.26, .72))),
        (.78, dict(hip=(-.02, -.14, .08), hipR=(-36, 5, 0), spine=(-26, 6, 3), Rh=(.80, -.24, .16), Rb=(.34, .62, .10), Ry=(44, 0), Ly=(4, 10))),
        (.95, dict(R))])
    # heavy 3: he comes off the ground with the blade behind his back and puts all of himself into the floor
    C['heavy3'] = b.clip([
        (0, dict(R, hip=(0, -.16, 0), hipR=(-20, 10, 0), spine=(-12, 14, 0), Rh=(.70, -.20, .20), Rb=(.30, .60, -.70))),
        (.09, dict(hip=(0, -.26, -.04), hipR=(-26, 16, 0), spine=(-16, 22, 0), Rh=(.76, -.30, -.10), Rb=(.40, .30, -.86), Lh=(.40, -.50, .50))),
        (.26, dict(hip=(0, .30, .10), hipR=(-10, -12, 0), spine=(-6, -26, 0), head=(0, -6, 0), Rh=(.22, .96, -.16), Rb=(-.02, -.10, -.99), Rsh=(26, 0), Lh=(-.02, .88, .04), Lsh=(24, 4), Lt=(.13, .52, Z + .26), Rt=(.16, .40, Z - .30), Ly=(4, 20), Ry=(20, 62))),
        (.35, dict(hip=(0, .16, .26), hipR=(-2, 8, 0), spine=(0, 8, 0), Rh=(.12, .76, .62), Rb=(0, .86, .30), Lt=(.17, .24, Z + .48), Rt=(.19, .22, Z - .12), Ly=(8, -4), Ry=(28, 40))),
        (.42, dict(hip=(0, -.38, .34), hipR=(2, 26, 0), spine=(4, 40, 0), head=(0, 12, 0), Rh=(.02, -.48, .86), Rb=(0, .05, 1), Rsh=(2, 14), Lh=(.16, -.52, .78), Lsh=(2, 14), Lt=(.20, 0, Z + .62), Rt=(.22, 0, Z - .02), Ly=(12, 0), Ry=(26, 50))),
        (.50, dict(hip=(0, -.45, .34), hipR=(2, 28, 0), spine=(4, 46, 0), Rh=(-.02, -.80, .56), Rb=(0, -.30, .95), Lh=(.18, -.80, .44))),
        (.70, dict(hip=(0, -.44, .33), spine=(4, 44, 0), Rb=(0, -.26, .97))),
        (.92, dict(hip=(0, -.24, .16), hipR=(-10, 12, 0), spine=(2, 20, 0), head=(0, 4, 0), Rh=(.40, -.56, .50), Rb=(.05, .30, .95), Lh=(.56, -.46, .44), Lt=(.17, 0, Z + .40), Rt=(.20, 0, Z - .14), Ry=(36, 20))),
        (1.1, dict(R))])
    # ---- off the ground. The knees come up on their own: feet are told from the hips' resting height, so `hip` stays near 0 here ----
    AIR = dict(R, hip=(0, .02, 0), hipR=(-10, 8, 0), spine=(-4, 8, 0), Rh=(.78, -.18, .30), Rb=(.62, .55, .55), Lh=(.84, -.02, .22), Lb=(0, .9, .3), Rsh=(8, 0), Lsh=(10, 0), Lt=(.13, .36, Z + .22), Rt=(.16, .20, Z - .26), Ly=(6, 24), Ry=(16, 58))
    C['jump'] = b.clip([(0, dict(R, hip=(0, -.20, .02), hipR=(-10, 16, 0), spine=(0, 14, 0), Rh=(.70, -.62, -.10), Lh=(.70, -.62, -.10), Rb=(.40, .10, .90))), (.10, dict(AIR, hipR=(-10, 0, 0), spine=(-4, -6, 0), Rh=(.70, .10, .40), Lh=(.76, .26, .30), Lt=(.12, .06, Z - .10), Rt=(.14, .02, Z - .24), Ly=(4, 48), Ry=(12, 60))), (.32, AIR), (.60, dict(AIR, hipR=(-8, 6, 0)))])
    C['fall'] = b.clip([(0, AIR), (.30, dict(AIR, hipR=(-10, 12, 0), spine=(-4, 10, 0), Rh=(.86, .08, .16), Rb=(.62, .74, .20), Lh=(.92, .16, .06), Lt=(.14, .16, Z + .20), Rt=(.17, .12, Z - .10), Ly=(8, 6), Ry=(22, 26))), (.70, dict(hipR=(-10, 13, 0)))])
    C['land'] = b.clip([(0, dict(R, hip=(0, -.34, .06), hipR=(-8, 22, 0), spine=(0, 22, 0), head=(0, 8, 0), Rh=(.80, -.46, .20), Rb=(.70, .20, .68), Lh=(.72, -.62, .30), Lt=(.18, 0, Z + .20), Rt=(.22, 0, Z - .16), Ry=(36, 24))), (.10, dict(hip=(0, -.36, .06))), (.34, dict(R))])
    C['airLight'] = b.clip([
        (0, dict(AIR, hipR=(-36, 4, 0), spine=(-34, 4, 4), Rh=(.86, .22, -.04), Rb=(.42, .56, -.71))),
        (.12, dict(hipR=(14, 10, 0), spine=(22, 14, -4), Rh=(.12, -.10, .95), Rb=(-.20, .06, .98), Rsh=(4, 14), Lh=(.90, .12, -.10))),
        (.20, dict(hipR=(38, 10, 0), spine=(44, 12, -6), Rh=(-.46, -.22, .60), Rb=(-.97, .02, -.15))),
        (.32, dict(hipR=(44, 10, 0), spine=(48, 10, -6), Rh=(-.54, -.14, .42), Rb=(-.74, .20, -.64))), (.50, dict(AIR))])
    C['airHeavy'] = b.clip([
        (0, dict(AIR, hipR=(-6, -10, 0), spine=(-2, -20, 0), Rh=(.20, .94, -.04), Rb=(0, .10, -.99), Rsh=(24, 0), Lh=(.0, .88, .10), Lsh=(22, 4), Lt=(.13, .50, Z + .20), Rt=(.16, .44, Z - .26))),
        (.12, dict(hipR=(0, 16, 0), spine=(0, 18, 0), Rh=(.06, .30, .84), Rb=(0, .10, .99), Rsh=(6, 10), Lh=(.14, .26, .78))),
        (.24, dict(hipR=(0, 24, 0), spine=(0, 26, 0), Rh=(.03, -.20, .92), Rb=(0, -.55, .83), Lh=(.16, -.24, .84))), (.60, {})])
    C['slam'] = b.clip([(0, dict(R, hip=(0, -.44, .20), hipR=(2, 28, 0), spine=(4, 44, 0), head=(0, 12, 0), Rh=(0, -.76, .60), Rb=(0, -.28, .96), Rsh=(2, 14), Lh=(.18, -.76, .50), Lsh=(2, 14), Lt=(.21, 0, Z + .44), Rt=(.23, 0, Z - .18), Ly=(12, 0), Ry=(30, 48))), (.22, dict(hip=(0, -.45, .20))), (.50, dict(R))])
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
    C['walk'] = b.clip(K, loop=True)
    C['brace'] = b.clip([
        (0, dict(R, hip=(0, -.10, 0), hipR=(-6, 6, 0), spine=(0, 6, 0), Rh=(.62, -.62, .10), Rb=(.30, .10, .94), Lh=(.62, -.62, .10), Lt=(.13, 0, Z + .16), Rt=(.14, .05, Z - .20), Ry=(20, 24))),
        (.09, dict(hip=(0, -.20, -.10), hipR=(-16, -7, 0), spine=(-2, 2, 0), head=(0, -2, 0), Rh=(.72, -.46, .34), Rb=(.42, .34, .84), Lh=(.78, -.34, .30), Lt=(.15, 0, Z + .42), Ly=(8, -6), Rt=(.17, 0, Z - .12), Ry=(34, 0))),
        (.24, dict(hip=(0, -.15, -.02), hipR=(-18, 5, 0), spine=(3, 9, 0), head=(0, 2, 0), Rh=(.64, -.54, .36), Lh=(.62, -.48, .40), Lt=(.15, 0, Z + .30))), (.42, dict(R))])
    return C


if __name__ == '__main__':
    names, parent, rest, P, full, back, k = load('heroDawnguard'); body = [n for n in names if n in CORE or 'Hand' in n and not n.endswith('4')]
    b = Body(body, {n: parent[n] for n in body}, rest, P); C = moves(b); keep = [n for n in body if n in CORE or n.endswith('Hand')]
    out = dict(fps=30, bones=keep, clips={})
    for name, c in C.items():
        h = [back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; c['rot']['Hips'] = np.array([a for a, _ in h]); hips = np.array([a for _, a in h])
        q = np.stack([mat_quat(c['rot'][n]) for n in keep], 1)                    # frames, bones, xyzw
        out['clips'][name] = dict(n=c['n'], q=base64.b64encode(np.round(q * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(hips.astype('<f4').tobytes()).decode())
        print(f"{name:9} {c['n']:3} frames, forearm turns at most", {s: max(abs(x) for x in v) for s, v in c['twist'].items()})
    f = ROOT / 'assets/models/open/warrior_moves.json'; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(out)); print(f, f.stat().st_size // 1024, 'KB')
