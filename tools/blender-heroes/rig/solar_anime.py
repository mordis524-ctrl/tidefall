"""The new Warrior's THIRD HIT, anime style (switch `animeSwing`; the owner, Dec 26: fast, natural but "anime realistic", like Genshin Impact and Phantasy Star).
  python3 tools/blender-heroes/rig/solar_anime.py <folder with solar_moves.glb>      after solar_two.py
Adds ani_light3 to assets/models/open/solar_moves.json. Same seconds and the same moment of the hit as two_light3, only the poses and their timing differ:
  one strong pose (twisted back, blade behind the shoulder), held -> the cut in about 6 pictures, hips first, chest, arms, blade last -> one strong pose (deep lunge, blade out wide), held
Feet and steps start from his recording, everything above them is posed here. Degrees: his left +. Places: [his left, up, ahead]."""
import json, sys
import numpy as np
from scipy.spatial.transform import Rotation as Q
import solar_moves as S
import solar_two as T2
from solar_moves import Hero, through, CUTS, OUT, pack
from solar_two import Both, CALM, LOWE, OUTW
from body import ypr
from twohands import CORE

HIPS = through((0, -8), (.075, -44), (.13, -47), (.175, -20), (.215, 30), (.25, 48), (.30, 53), (.56, 46), (.766, 14))          # they start first ..
CHEST = through((0, -34), (.08, -84), (.165, -90), (.20, -52), (.235, 6), (.27, 62), (.31, 84), (.38, 88), (.56, 80), (.766, 26))          # .. and he is twisted like a spring in between
BEND = through((0, 0), (.08, -4), (.165, -8), (.235, 20), (.30, 34), (.38, 38), (.56, 34), (.766, 14))
SIDE = through((0, 4), (.08, 14), (.165, 16), (.235, 2), (.30, -10), (.56, -8), (.766, 0))
HIP = through((0, (0, 0, 0)), (.08, (-.04, -.07, -.10)), (.16, (-.04, -.09, -.13)), (.235, (0, -.05, .06)), (.30, (.02, -.10, .12)), (.40, (.02, -.12, .13)), (.56, (.02, -.10, .11)), (.766, (0, 0, 0)))
FEET = through((0, (0, 0, 0, 0)), (.16, (.05, -.06, -.06, 0)), (.26, (.11, -.16, -.14, .10)), (.56, (.11, -.12, -.14, .12)), (.766, (0, 0, 0, 0)))          # left foot out, ahead; right foot out, ahead
HANDS = [          # g = his right fist from between the shoulders, turned with the chest; b = where the blade points, seen from where he faces as a whole
    (0, dict(g=(-.22, .20, .54), b=(-.38, .84, -.38), Le=OUTW, Re=OUTW, Lsh=(12, 10), Rsh=(12, 4))),
    (.08, dict(g=(-.28, .30, .46), b=(-.42, .56, -.71), Lsh=(14, 18), Rsh=(16, -8))),
    (.175, dict(g=(-.29, .33, .43), b=(-.30, .46, -.84))),
    (.205, dict(g=(-.18, .20, .66), b=(-.86, .50, -.02), Lsh=(8, 16), Rsh=(8, 6))),
    (.24, dict(g=(-.02, -.08, .92), b=(-.10, .06, .99), Lsh=(4, 14), Rsh=(4, 18))),
    (.268, dict(g=(.09, -.28, .86), b=(.90, -.28, .34), Le=LOWE, Re=LOWE)),
    (.30, dict(g=(.17, -.38, .75), b=(.91, -.24, -.34), Lsh=(0, 4), Rsh=(2, 18))),
    (.38, dict(g=(.18, -.38, .72), b=(.92, -.20, -.32))),
    (.56, dict(g=(.17, -.38, .71), b=(.95, -.20, -.22))),
    (.766, dict(g=(.02, -.56, .62), b=(.40, -.32, .86), Lsh=(0, 8), Rsh=(0, 12)))]


def pose(H, c):
    B = H.B; n = c['n']; fps = c['fps']; t = np.arange(n) / fps; R, _ = H.fk(c); f = R['Hips'] @ B.R['Hips'].T @ np.array([0, 0, 1.]); y = np.degrees(np.unwrap(np.arctan2(f[:, 0], f[:, 2]))); y -= 360 * np.round(y[0] / 360)
    at = lambda s: min(n - 1, int(round(s * fps)))
    def more(s): l0, l2, r0, r2 = FEET(s); return dict(hip=HIP(s), hipR=(float(HIPS(s)) - y[at(s)], 0, 0), Lf=(l0, 0, l2), Rf=(r0, 0, r2))
    c = H.lean(c, more); R, _ = H.fk(c); W = {}
    for name, k in (('Spine', .3), ('Spine1', .65), ('Spine2', 1.), ('Neck', None), ('Head', None)):
        W[name] = np.empty((n, 3, 3))
        for i in range(n):
            a = float(CHEST(t[i])); b = float(BEND(t[i])); hip = R['Hips'][i] @ B.R['Hips'].T; ch = ypr((a, b, float(SIDE(t[i])))); eye = ypr((a * .24, b * .2, 0)); p, q, u = (hip, ch, k) if k else (ch, eye, .5 if name == 'Neck' else 1.)
            W[name][i] = p @ Q.from_rotvec(Q.from_matrix(p.T @ q).as_rotvec() * u).as_matrix() @ B.R[name]
        q = B.parent[name]; c['rot'][name] = np.swapaxes(W[q] if q in W else R[q], 1, 2) @ W[name]
    return c


def main(raw):
    H = Hero(raw); clip, keys = CUTS['light3']; c = pose(H, H.ground(H.take(clip, keys, fps=60))); B = Both(H.body, {n: H.parent[n] for n in H.body}, H.rest, H.P); B.grips(); B.calm = CALM; c = B.arms(H, c, HANDS); L = np.array(B.log)
    print(f'hands off the handle R {L[:, 0].max() * 100:.1f} L {L[:, 1].max() * 100:.1f} cm, wrists bent R {L[:, 2].max():.0f} L {L[:, 3].max():.0f}, elbows R {L[:, 4].min():.0f}-{L[:, 4].max():.0f} L {L[:, 5].min():.0f}-{L[:, 5].max():.0f}, forearms R {min(B.twist["Right"])}..{max(B.twist["Right"])} L {min(B.twist["Left"])}..{max(B.twist["Left"])}')
    keep = [n for n in H.body if n in CORE or n.endswith('Hand')]; f = OUT / 'open/solar_moves.json'; j = json.loads(f.read_text()); assert j['bones'] == keep; j['clips'].update(pack({'ani_light3': c}, keep, H.back)['clips']); f.write_text(json.dumps(j)); print(f, f.stat().st_size // 1024, 'KB')


if __name__ == '__main__': main(sys.argv[1])
