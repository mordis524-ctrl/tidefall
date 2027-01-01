"""NOLAN CATCHES A FISH (day one, switch `threeDays`), animated by hand in Blender: python3 fishing.py <nolan.json> [--frames folder n,n,n] 
nolan.json = his body exactly as the game wears it (tools/evershore/filmBody.mjs writes it). Writes assets/models/open/nolan_fishing.json:
his bones and hips, the pole's lean and bend, the fish in his hands, 30 a second. js/evershore/dayOne/acting.js plays it.
Space: his own. x = his left, y = up, z = where he looks, 0 = the sand under him. Hands and feet are held to places (the pole, the fish, the sand), knees and elbows follow.
Every row in K is a control: (second, value). Change a number, run it again."""
import base64, json, math, sys
from pathlib import Path
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

FPS, LONG = 30, 7.9; N = round(LONG * FPS) + 1; ROOT = Path(__file__).resolve().parents[3]
D = json.load(open(sys.argv[1])); S = D['scale']; V = Vector; UP, X, Y, Z = V((0, 1, 0)), V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
bare = lambda n: n.replace('mixamorig', '').replace(':', '')
NAMES = [bare(b['name']) for b in D['bones']]; UPB = {bare(b['name']): bare(b['parent']) for b in D['bones']}
REST = {n: Matrix(np.array(m).reshape(4, 4).T.tolist()) for n, m in zip(NAMES, D['bind'])}; AT = {n: REST[n].translation * S for n in NAMES}; ROT = {n: REST[n].to_quaternion() for n in NAMES}
slope = lambda x, z: -.295 * z - .078 * x          # the beach under him
ROD = V((0, -.218, .54)); PIVOT = V((0, .34, -.31)); GRIPS = np.array(D['shaft'])          # the pole's foot, where it turns in the sand, its middle line [height, z]
CATCH, STOLEN = 4.12, 6.55

# ---------------------------------------------------------------- the acting
K = dict(
 # hips: sideways, down, back; turn, lean, tip (degrees)
 hx=[(0, -.035), (1.1, -.03), (1.45, 0), (3.4, .01), (3.75, -.03), (4.5, 0), (5.6, 0), (6.5, 0), (6.75, .05), (7.2, -.03), (7.9, -.07)],
 hy=[(0, -.034), (1.08, -.034), (1.17, -.018), (1.5, -.10), (1.85, -.08), (2.25, -.17), (2.55, -.11), (2.95, -.21), (3.36, -.17), (3.62, -.03), (4.02, -.035), (4.2, -.13), (4.5, -.04), (4.66, -.085), (4.95, .012), (5.5, 0), (5.95, -.02), (6.5, -.02), (6.66, -.075), (6.95, -.03), (7.3, -.07), (7.9, -.08)],
 hz=[(0, .035), (1.12, .035), (1.5, -.03), (1.85, .05), (2.3, -.23), (2.58, -.05), (2.95, -.12), (3.36, -.40), (3.72, -.36), (4.02, -.30), (4.24, -.36), (4.6, -.29), (5.6, -.28), (6.5, -.28), (6.72, -.36), (7.0, -.32), (7.4, -.25), (7.9, -.20)],
 yaw=[(0, 6), (1.1, 5), (1.5, 0), (3.36, -4), (3.7, 5), (4.2, 0), (6.5, 0), (6.7, 10), (7.0, -2), (7.4, -34), (7.9, -42)],
 lean=[(0, 0), (1.1, 1), (1.5, 11), (1.85, 15), (2.3, -13), (2.58, 5), (2.95, 9), (3.36, -20), (3.66, -4), (4.0, 1), (4.2, -9), (4.6, 2), (4.95, -4), (5.6, -2), (6.1, 1), (6.5, 1), (6.68, -12), (7.0, 1), (7.4, 8), (7.9, 10)],
 tip=[(0, 2.5), (1.1, 2), (1.5, 0), (2.58, -1.5), (3.36, 1), (4.2, 0), (6.5, 0), (6.7, 3), (7.3, -3), (7.9, -4)],
 # the back on top of it
 cyaw=[(0, 5), (.5, 7), (1.1, 3), (1.5, -5), (2.3, -10), (2.58, -3), (2.95, -2), (3.36, -13), (3.66, 6), (4.05, 0), (5.6, 0), (6.45, -5), (6.68, 14), (7.0, -4), (7.4, -26), (7.9, -30)],
 clean=[(0, 0), (1.1, 2), (1.5, 13), (1.85, 15), (2.3, -4), (2.58, 11), (2.95, 16), (3.36, -11), (3.66, 0), (4.0, 4), (4.2, 11), (4.6, 5), (4.95, -12), (5.5, -9), (6.05, 6), (6.5, 7), (6.7, -10), (7.0, 9), (7.4, 9), (7.9, 11)],
 ctip=[(0, -3), (1.1, -2), (1.5, 0), (3.36, 2), (3.66, -3), (4.2, 0), (4.75, 2), (5.2, -2), (6.5, 0), (6.7, -4), (7.4, 3), (7.9, 4)],
 # his head, against the world: left, down, tipped
 ryaw=[(0, 8), (.3, 10), (.62, -10), (1.0, -11), (1.22, 3), (1.8, 2), (3.4, 2), (3.8, 0), (5.0, 0), (5.6, 2), (6.35, 4), (6.62, -16), (6.84, -8), (7.08, -14), (7.3, -78), (7.9, -96)],
 rdown=[(0, 1), (.62, -2), (1.0, -1), (1.24, 15), (1.5, 17), (1.85, 15), (2.3, -4), (2.58, 12), (2.95, 14), (3.36, -20), (3.62, -14), (3.95, -4), (4.16, 22), (4.55, 25), (4.95, -27), (5.45, -24), (5.95, 17), (6.4, 19), (6.6, 6), (6.82, 27), (7.04, 25), (7.3, 11), (7.9, 13)],
 rtip=[(0, 2), (.62, -3), (1.2, 0), (2.3, 4), (2.58, -3), (3.36, 4), (4.1, 0), (4.5, -7), (4.95, 3), (5.9, 6), (6.4, 7), (6.62, -5), (7.0, 3), (7.9, -3)],
 # shoulders up, in degrees
 lift=[(0, 0), (1.1, 0), (1.2, 7), (1.5, 2), (1.85, -4), (2.3, 6), (2.58, -3), (3.36, 9), (3.6, 9), (4.2, 11), (4.6, 5), (4.95, 13), (5.5, 10), (6.1, 1), (6.5, 1), (6.68, 15), (7.05, 5), (7.9, 4)],
 # the pole: leans to the sea (+) or to him (-); its tip bends down to the water
 pole=[(0, 0), (1.08, 0), (1.2, 2.5), (1.32, .8), (1.5, 1.5), (1.85, 7), (2.3, -12), (2.58, 3), (2.95, -1), (3.36, -24), (3.42, -23.5), (3.60, 6), (3.80, -5), (4.02, 3), (4.26, -1.6), (4.52, .8), (4.8, 0), (7.9, 0)],
 bend=[(0, 0), (1.08, 0), (1.17, .10), (1.28, .02), (1.40, .13), (1.55, .10), (1.85, .20), (2.3, .30), (2.45, .24), (2.58, .27), (2.95, .22), (3.36, .40), (3.42, .36), (3.56, -.18), (3.72, .13), (3.9, -.08), (4.1, .05), (4.32, -.02), (4.6, 0), (7.9, 0)],
 # feet: sideways, along, lifted, toes out, heel up
 Lx=[(0, .185), (3.44, .20), (3.68, .66), (6.56, .66), (6.76, .72), (7.05, .72), (7.34, .52), (7.9, .52)], Lz=[(0, .02), (1.3, .02), (1.5, .09), (2.36, .09), (2.56, .125), (3.44, .125), (3.68, -.40), (6.56, -.40), (6.76, -.60), (7.05, -.60), (7.34, -.24), (7.9, -.24)],
 Ly=[(0, 0), (1.3, 0), (1.4, .035), (1.5, 0), (3.44, 0), (3.56, .09), (3.68, 0), (6.56, 0), (6.66, .06), (6.76, 0), (7.05, 0), (7.2, .08), (7.34, 0), (7.9, 0)], Lo=[(0, 14), (3.44, 12), (3.68, 22), (7.05, 22), (7.34, -28), (7.9, -28)], Lh=[(0, 0), (3.44, 0), (3.54, 22), (3.68, 0), (4.7, 0), (4.95, 9), (5.4, 6), (5.75, 0), (6.56, 0), (7.02, 0), (7.14, 22), (7.34, 0), (7.9, 0)],
 Rx=[(0, -.17), (1.2, -.17), (1.45, -.20), (3.70, -.20), (3.96, .18), (4.46, .18), (4.70, .24), (7.9, .24)], Rz=[(0, -.06), (1.2, -.06), (1.45, -.21), (3.70, -.21), (3.96, -.70), (4.46, -.70), (4.70, -.54), (7.9, -.54)],
 Ry=[(0, 0), (1.2, 0), (1.32, .05), (1.45, 0), (3.70, 0), (3.83, .10), (3.96, 0), (4.46, 0), (4.58, .05), (4.70, 0), (7.9, 0)], Ro=[(0, 24), (1.2, 24), (1.45, 30), (3.7, 28), (6.9, 28), (7.25, 44), (7.9, 46)], Rh=[(0, 0), (3.70, 0), (3.80, 24), (3.96, 0), (4.7, 0), (4.95, 9), (5.4, 6), (5.75, 0), (7.1, 0), (7.4, 10), (7.9, 16)],
 # he stumbles back and to his left when the fish comes loose: everything from here on happens beside the pole
 ox=[(3.42, 0), (4.0, .42)], oz=[(3.42, 0), (4.0, -.22)],
 # the fish in his arms: sideways, height, ahead; its nose up, rolled
 fx=[(4.12, 0), (4.24, -.02), (4.40, .035), (4.58, -.01), (4.9, 0), (7.9, 0)], fy=[(4.12, 1.16), (4.22, 1.04), (4.42, 1.13), (4.56, 1.09), (4.98, 1.98), (5.14, 1.945), (5.5, 1.955), (6.02, 1.15), (6.5, 1.17), (7.9, 1.17)], fz=[(4.12, -.04), (4.22, -.10), (4.5, -.05), (4.74, .09), (4.98, -.10), (5.5, -.09), (5.78, .12), (6.05, .06), (7.9, .06)],
 fup=[(4.12, 12), (4.24, -10), (4.36, 13), (4.48, -9), (4.62, 7), (4.8, 0), (5.02, 6), (5.18, -5), (5.34, 5), (5.5, 0), (5.8, 0), (6.08, 5), (6.2, -3), (6.32, 3), (6.5, 0)], froll=[(4.12, 0), (4.3, 14), (4.45, -12), (4.6, 8), (4.8, 0), (7.9, 0)],
 # what each hand does: how much it holds the pole, the fish; fingers 0 open .. 1 fist
 Lpole=[(0, 1), (3.36, 1), (3.46, 0)], Rpole=[(0, 0), (1.24, 0), (1.46, 1), (3.36, 1), (3.46, 0)], Lfish=[(3.84, 0), (4.12, 1), (6.52, 1), (6.70, 0)], Rfish=[(3.84, 0), (4.12, 1), (6.50, 1), (6.68, 0)],
 Lg=[(0, 1.40), (1.24, 1.40), (1.44, 1.17), (7.9, 1.17)], Rg=[(0, 1.42), (7.9, 1.42)],
 Lcurl=[(0, .62), (1.24, .55), (1.32, .30), (1.44, .92), (3.38, .92), (3.48, .10), (3.95, .05), (4.14, .42), (6.52, .42), (6.62, .08), (6.95, .22), (7.3, .15), (7.9, .3)],
 Rcurl=[(0, .28), (1.16, .30), (1.34, .08), (1.48, .92), (3.38, .92), (3.48, .10), (3.95, .05), (4.14, .42), (6.50, .42), (6.60, .05), (6.95, .20), (7.25, .08), (7.45, .02), (7.9, .10)],
)
EVEN = {'fup', 'froll'}
# hands that hold nothing: [second, wrist, fingers point, palm looks]
FREE = dict(
 L=[(0, (.10, 1.20, .33), (-.2, .1, 1), (-1, 0, 0)), (3.44, (.10, 1.16, .02), (0, .3, 1), (-1, 0, 0)), (3.60, (.36, 1.46, -.10), (.25, .75, .6), (-.4, -.1, .9)), (3.86, (.25, 1.36, .02), (-.05, .55, .85), (-.35, .35, .85)), (4.12, (.20, 1.05, .02), (-.5, .1, .85), (-.1, .95, -.1)),
    (6.52, (.2, 1.03, .05), (-.5, .1, .85), (-.1, .95, -.1)), (6.70, (.40, 1.36, -.06), (.25, .75, .6), (-.4, .2, .85)), (6.92, (.21, 1.12, .03), (-.15, .35, .95), (-.35, .85, -.3)), (7.08, (.21, 1.11, .03), (-.15, .35, .95), (-.35, .85, -.3)), (7.42, (.27, 1.0, .05), (-.05, -.75, .6), (-.85, -.1, -.3)), (7.9, (.25, .98, .10), (-.05, -.75, .6), (-.85, -.1, -.3))],
 R=[(0, (-.315, .925, .06), (-.05, -.97, .2), (.85, -.05, -.5)), (.6, (-.31, .925, .055), (-.05, -.97, .2), (.85, -.05, -.5)), (1.12, (-.31, .925, .06), (-.05, -.97, .2), (.85, -.05, -.5)), (1.22, (-.33, .98, .12), (-.05, -.8, .6), (.9, 0, -.3)), (1.36, (-.17, 1.16, .30), (.1, .2, .97), (.97, 0, -.1)), (1.46, (-.08, 1.2, .38), (.1, .1, 1), (1, 0, 0)),
    (3.44, (-.10, 1.30, .04), (0, .3, 1), (1, 0, 0)), (3.62, (-.40, 1.50, -.06), (-.25, .75, .6), (.4, -.1, .9)), (3.86, (-.26, 1.36, .02), (.05, .55, .85), (.35, .35, .85)), (4.12, (-.2, 1.05, .02), (.5, .1, .85), (.1, .95, -.1)),
    (6.50, (-.2, 1.03, .05), (.5, .1, .85), (.1, .95, -.1)), (6.68, (-.42, 1.33, -.10), (-.25, .75, .6), (.4, .2, .85)), (6.92, (-.21, 1.12, .03), (.15, .35, .95), (.35, .85, -.3)), (7.08, (-.21, 1.11, .03), (.15, .35, .95), (.35, .85, -.3)), (7.38, (-.56, 1.32, -.10), (-.95, .12, -.15), (.1, -.75, .65)), (7.56, (-.70, 1.30, -.20), (-.95, .05, -.3), (.2, -.85, .45)), (7.9, (-.72, 1.28, -.22), (-.95, .1, -.32), (.2, -.85, .45))])


def curve(keys, t):
    """Through every key without shooting past it: slopes after Fritsch and Carlson."""
    a = np.array([k[0] for k in keys], float); v = np.array([k[1] for k in keys], float)
    if len(a) < 2: return np.full(len(t), v[0])
    h, d = np.diff(a), np.diff(v) / np.diff(a); m = np.zeros(len(a))
    for i in range(1, len(a) - 1):
        if d[i - 1] * d[i] > 0: w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    x = np.clip(t, a[0], a[-1]); i = np.clip(np.searchsorted(a, x, 'right') - 1, 0, len(h) - 1); u = (x - a[i]) / h[i]
    return v[i] * (1 + 2 * u) * (1 - u) ** 2 + h[i] * m[i] * u * (1 - u) ** 2 + v[i + 1] * u * u * (3 - 2 * u) + h[i] * m[i + 1] * u * u * (u - 1)


def soften(v, s):
    if s <= 0: return v
    r = int(4 * s) + 1; k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); return np.convolve(np.r_[np.full(r, v[0]), v, np.full(r, v[-1])], k, 'valid')


T = np.arange(N) / FPS; C = {}
LATE = dict(cyaw=.05, clean=.05, ctip=.06, lift=.04)          # the back follows the hips, the shoulders the back
for k, v in K.items(): C[k] = soften(curve(v, T - LATE.get(k, 0)), dict(hx=1.3, hy=1.0, hz=1.1, yaw=1.3, lean=1.2, tip=1.3, cyaw=1.3, clean=1.2, ctip=1.4, ryaw=1.0, rdown=1.0, rtip=1.4, lift=1.2, pole=.6, bend=.5, Lpole=.6, Rpole=.6, Lfish=.6, Rfish=.6, Lcurl=.7, Rcurl=.7).get(k, .35))
for k in ('Lpole', 'Rpole', 'Lfish', 'Rfish', 'Lcurl', 'Rcurl'): C[k] = np.clip(C[k], 0, 1)
FR = {s: [np.stack([soften(curve([(q[0], q[j][c]) for q in L], T), 1.0) for c in range(3)], 1) for j in (1, 2, 3)] for s, L in FREE.items()}
still = np.interp(T, [0, 1.0, 1.3, 3.6, 4.6, 6.3, 6.6, 7.0, 7.9], [1, 1, .2, .2, .8, .8, .2, .6, 1])          # he breathes, and nobody stands quite still
breath = np.sin(T * 2 * math.pi / 2.9) * still; C['clean'] += -1.3 * breath; C['lift'] += 1.5 * breath; C['hy'] += .003 * breath; C['hx'] += .006 * np.sin(T * 1.9 + 1) * still; C['ctip'] += .8 * np.sin(T * 1.55) * still; C['ryaw'] += 1.2 * np.sin(T * 1.3 + 2) * still
pull = np.interp(T, [1.5, 1.7, 3.3, 3.42], [0, 1, 1, 0]); shake = pull * (.5 * np.sin(T * 47) + .35 * np.sin(T * 71 + 1)); C['pole'] += .55 * shake; C['bend'] += .018 * shake          # the fish tugs
laugh = np.interp(T, [4.95, 5.05, 5.45, 5.6], [0, 1, 1, 0]) * np.sin((T - 4.95) * 2 * math.pi * 3.2); C['fy'] += .014 * laugh; C['lift'] += 2 * laugh; C['hy'] += .005 * laugh

OY = slope(C['ox'], C['oz'])
# ---------------------------------------------------------------- the body
q = Quaternion; rad = math.radians
ax = lambda a, d: Quaternion(a, rad(d))
ypr = lambda y, p, r: ax(Y, y) @ ax(X, p) @ ax(Z, r)


def frame(d1, n1, d2, n2):
    """The turn that brings direction d1 onto d2 and n1 as near as it can onto n2."""
    def B(d, n): d = d.normalized(); s = d.cross(n).normalized(); return Matrix((d, s.cross(d) * -1 if False else s.cross(d), s)).transposed()
    return (B(d2, n2) @ B(d1, n1).transposed()).to_quaternion()


HAND = {}
for s, L in (('Left', 1), ('Right', -1)):
    h = AT[s + 'Hand']; fing = (AT[s + 'HandMiddle1'] - h).normalized(); row = (AT[s + 'HandIndex1'] - AT[s + 'HandPinky1']).normalized(); palm = fing.cross(row) * (-1 if L < 0 else 1); palm.normalize()
    grip = ROT[s + 'Hand'] @ V({'Left': (-.021, .0704, .0311), 'Right': (.0215, .0705, .032)}[s]); shaft = (row - fing * row.dot(fing)).normalized() * math.cos(rad(14)) + fing * math.sin(rad(14)); HAND[s] = dict(f=fing, p=palm, grip=grip, shaft=shaft)
    if palm.x * L > 0: raise SystemExit('the palm looks the wrong way')
FING = {'Index': (30, 82, 52), 'Middle': (40, 68, 38), 'Ring': (54, 54, 42), 'Pinky': (66, 48, 34)}


def limb(W, P, names, goal, pole, end, stretch=.998):
    """Two bones to a place. pole = where the joint in the middle points."""
    a, b, c = names; A = P[a]; la, lb = (AT[b] - AT[a]).length, (AT[c] - AT[b]).length; d = goal - A; L = D0 = d.length; far = max(0, L - (la + lb) * stretch); L = min(L, (la + lb) * stretch); d.normalize(); goal = A + d * L
    k = (la * la + L * L - lb * lb) / (2 * L); h = math.sqrt(max(0, la * la - k * k)); side = pole - d * pole.dot(d); side.normalize(); J = A + d * k + side * h
    r1, r2 = (AT[b] - AT[a]).normalized(), (AT[c] - AT[b]).normalized(); hinge = HINGE[a]; n = side.cross(d) * HSIGN[a]; n.normalize()
    W[a] = frame(r1, hinge, J - A, n) @ ROT[a]; W[b] = frame(r2, hinge, goal - J, n) @ ROT[b]; P[b], P[c] = J, goal; BENT[0] = D0 - (la + lb) * .945; return far


HINGE, HSIGN, BENT = {}, {}, [0]
for s in ('Left', 'Right'):
    HINGE[s + 'UpLeg'] = V((1, 0, 0)); HSIGN[s + 'UpLeg'] = 1; HSIGN[s + 'Arm'] = 1
    r1, r2 = (AT[s + 'ForeArm'] - AT[s + 'Arm']).normalized(), (AT[s + 'Hand'] - AT[s + 'ForeArm']).normalized(); n = r1.cross(r2).normalized(); mid = AT[s + 'ForeArm'] - (AT[s + 'Arm'] + AT[s + 'Hand']) / 2; HINGE[s + 'Arm'] = mid.normalized().cross((AT[s + 'Hand'] - AT[s + 'Arm']).normalized()).normalized()


def parts():
    """Which points of ChatGPT's pole stay in the sand (the boot), and which go: the little weight on its string, because the real line hangs there."""
    P = np.array(D['rod']['P']).reshape(-1, 3); G = np.c_[-P[:, 2], P[:, 1], P[:, 0]]; F = np.array(D['rod']['I']).reshape(-1, 3); u, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); inv = inv.ravel(); up = list(range(len(u)))
    def root(a):
        while up[a] != a: up[a] = up[up[a]]; a = up[a]
        return a
    for t in inv[F]:
        for a, b in ((0, 1), (1, 2)): up[root(t[a])] = root(t[b])
    r = np.array([root(i) for i in inv]); boot, gone = [], []
    for c in np.unique(r):
        k = np.nonzero(r == c)[0]; m = G[k]
        if m[:, 1].min() < .47 and np.ptp(m[:, 0]) > .15: boot += k.tolist()
        elif m[:, 1].min() > 1 and m[:, 2].min() > .4: gone += k.tolist()
        elif np.ptp(m[:, 0]) < .1 and len(k) < 60 and m[:, 1].max() > 2: gone += k[(m[:, 2] > .42) & (m[:, 1] < 2.36)].tolist(); string.extend(k.tolist())
    return boot, gone


string = []; BOOT, GONE = parts()


def shaft(y, lean):
    """A place on the pole and which way the pole runs there, in his space."""
    p = lambda y: ax(X, lean) @ (V((0, y, np.interp(y, GRIPS[:, 0], GRIPS[:, 1]))) - PIVOT) + PIVOT + ROD
    return p(y), (p(y + .06) - p(y - .06)).normalized()


def fish(i): return V((C['fx'][i] + C['ox'][i], C['fy'][i] + OY[i], C['fz'][i] + C['oz'][i])), ax(Y, 90) @ ax(X, -C['fup'][i]) @ ax(Z, C['froll'][i])


def pose(i, missed):
    c = {k: v[i] for k, v in C.items()}; W, P = {}, {}; H = ypr(c['yaw'], c['lean'], c['tip'])
    W['Hips'] = H @ ROT['Hips']; P['Hips'] = V((c['hx'] + c['ox'], AT['Hips'].y + c['hy'] + slope(0, c['hz']) * .55 + OY[i], AT['Hips'].z + c['hz'] + c['oz']))
    put = lambda n: P.__setitem__(n, P[UPB[n]] + (W[UPB[n]] @ ROT[UPB[n]].inverted()) @ (AT[n] - AT[UPB[n]]))
    for j, n in enumerate(('Spine', 'Spine1', 'Spine2')): put(n); k = (.25, .6, 1)[j]; W[n] = H @ ypr(c['cyaw'] * k, c['clean'] * k, c['ctip'] * k) @ ROT[n]
    chest = W['Spine2'] @ ROT['Spine2'].inverted(); look = ypr(c['ryaw'], c['rdown'], c['rtip']); e = chest.rotation_difference(look) if False else (chest.inverted() @ look); w, a = e.to_axis_angle() if False else (e.axis, e.angle)
    if a > math.pi: a -= 2 * math.pi
    a = max(-rad(74), min(rad(74), a)); put('Neck'); W['Neck'] = chest @ Quaternion(w, a * .42) @ ROT['Neck']; put('Head'); W['Head'] = chest @ Quaternion(w, a) @ ROT['Head']
    for s, L in (('Left', 1), ('Right', -1)):
        k = s[0]; h = HAND[s]; wrist, f, p = V(FR[k][0][i]) + V((c['ox'], OY[i], c['oz'])), V(FR[k][1][i]).normalized(), V(FR[k][2][i]); R = frame(h['f'], h['p'], f, p); hold = c[k + 'pole']; got = c[k + 'fish']
        if hold > .001:
            Q, u = shaft(c[k + 'g'], c['pole']); G = frame(h['shaft'], h['p'], u, V((-L * .93, 0, -.10 - .28 * (L < 0)))); w2 = Q - G @ h['grip']; wrist = wrist.lerp(w2, hold); R = R.slerp(G, hold)
        if got > .001:
            fp, fr = fish(i); hi = min(1, max(0, (c['fy'] - 1.3) / .4)); A = V((L * (.165 + .045 * hi), -.125 + .05 * hi, .015 - .015 * hi)); Q = fp + ax(Z, c['fup']) @ A; G = frame(h['f'], h['p'], V((-L * (.55 - .45 * hi), .12 + .85 * hi, .75 - .65 * hi)).normalized(), V((-L * (.28 + .65 * hi), .95 - .75 * hi, -.05))); w2 = Q - G @ (h['f'] * .075 + h['p'] * .022); wrist = wrist.lerp(w2, got); R = R.slerp(G, got)
        sh = s + 'Shoulder'; put(sh); base = chest; to = (wrist - (P[sh] + base @ (AT[s + 'Arm'] - AT[sh]))); ahead = base.inverted() @ to; W[sh] = base @ ax(Z, L * (c['lift'] + 10 * max(0, min(1, ahead.y / .35)))) @ ax(Y, -L * max(-8, min(16, ahead.z * 26))) @ ROT[sh]; put(s + 'Arm')
        el = base @ V((L * .62, -.75, -.42)); up = max(0, min(1, (wrist.y - P[s + 'Arm'].y + .25) / .6)); up = up * up * (3 - 2 * up); el = el.lerp(base @ V((L * .95, -.35, .15)), up); ELBOW[s][i] = el.normalized(); el = V(SMOOTH[s][i]) if s in SMOOTH else el; RAW[s][i] = (R.w, R.x, R.y, R.z); R = R.slerp(Quaternion(TURN[s][i]), 1 - hold) if s in TURN else R; far = limb(W, P, (s + 'Arm', s + 'ForeArm', s + 'Hand'), wrist, el, None); W[s + 'Hand'] = R @ ROT[s + 'Hand']
        m = 0 if hold > .5 else 1 if got > .5 else 2; MISS[m, i] = max(MISS[m, i], BENT[0] if m == 1 else far)
        if far > .012: missed.append((round(i / FPS, 2), s + ' hand', round(far, 3)))
        # the forearm takes half of the hand's turn
        fa = s + 'ForeArm'; d = (P[s + 'Hand'] - P[fa]).normalized(); rel = R @ (W[fa] @ ROT[fa].inverted()).inverted(); tw = 2 * math.atan2(V((rel.x, rel.y, rel.z)).dot(d), rel.w); tw = (tw + math.pi) % (2 * math.pi) - math.pi; RTW[s][i] = tw; tw = STW[s][i] if s in STW else tw; W[fa] = Quaternion(d, tw * .5) @ W[fa]; TW.append((abs(math.degrees(tw)), i, s)); bendw = math.degrees((R @ h['f']).angle(d)); BW.append((bendw, i, s))
        cu = c[k + 'curl']
        for fn, angs in FING.items():
            turn = R
            for j in range(3): n = f'{s}Hand{fn}{j + 1}'; dr = (ROT[n] @ Y); axis = dr.cross(h['p']).normalized(); turn = turn @ Quaternion(axis, rad(angs[j] * cu - (6 if j == 0 else 4) * (1 - cu))); W[n] = turn @ ROT[n]
        turn = R
        for j, g in enumerate((16, 20, 26)): n = f'{s}HandThumb{j + 1}'; dr = ROT[n] @ Y; axis = dr.cross(h['p']).normalized(); turn = turn @ Quaternion(axis, rad(g * cu - 6 * (1 - cu))); W[n] = turn @ ROT[n]
        # legs
        ul = s + 'UpLeg'; put(ul); fx, fz = c[k + 'x'], c[k + 'z']; ground = ax(X, math.degrees(math.atan(.295))) @ ax(Z, -4.5); FT = ground @ ax(Y, L * c[k + 'o']) @ ax(X, c[k + 'h']); ball = V((fx, slope(fx, fz + .115) + c[k + 'y'], fz + .115)); foot = ball - FT @ (V((AT[s + 'ToeBase'].x, 0, AT[s + 'ToeBase'].z)) - AT[s + 'Foot'])
        kn = V((L * (.18 + .012 * c[k + 'o']), .1, 1)); far = limb(W, P, (ul, s + 'Leg', s + 'Foot'), foot, kn, None, .9985); W[s + 'Foot'] = FT @ ROT[s + 'Foot']; W[s + 'ToeBase'] = ground @ ax(Y, L * c[k + 'o']) @ ROT[s + 'ToeBase']
        MISS[3, i] = max(MISS[3, i], far)
        if far > .012: missed.append((round(i / FPS, 2), s + ' foot', round(far, 3)))
    for n in NAMES:
        if n not in W: W[n] = W[UPB[n]] @ ROT[UPB[n]].inverted() @ ROT[n]
    return W, P


# where a hand can't reach the pole he leans in, where a foot can't reach the sand his knees bend
ELBOW, RAW = ({s: np.zeros((N, k)) for s in ('Left', 'Right')} for k in (3, 4)); SMOOTH, TURN, STW = {}, {}, {}; RTW = {s: np.zeros(N) for s in ('Left', 'Right')}
for again in range(7):
    TW, BW, missed, MISS = [], [], [], np.zeros((4, N)); FRAMES = [pose(i, missed) for i in range(N)]
    for s in RAW:          # elbows and wrists never turn over from one picture to the next
        for i in range(1, N): RAW[s][i] *= 1 if RAW[s][i] @ RAW[s][i - 1] >= 0 else -1
        SMOOTH[s] = np.stack([soften(ELBOW[s][:, c], 3) for c in range(3)], 1); k = np.stack([soften(RAW[s][:, c], 1.5) for c in range(4)], 1); TURN[s] = k / np.linalg.norm(k, axis=1, keepdims=True)
        STW[s] = soften(np.unwrap(RTW[s]), 2)
    if again < 6: wide = lambda v, w: soften(np.array([v[max(0, i - w):i + w + 1].max() for i in range(N)]), w * .6); C['hz'] += wide(MISS[0], 3) * 1.1; C['hy'] -= wide(MISS[3], 3) * 1.05; near = soften(np.where(T < CATCH, np.interp(CATCH, T, wide(MISS[1], 3)), wide(MISS[1], 3)), 3); C['fy'] += near * .6; C['fz'] -= near * .75
LOCAL = np.zeros((N, len(NAMES), 4)); HIPS = np.zeros((N, 3))
for i, (W, P) in enumerate(FRAMES):
    HIPS[i] = P['Hips'] / S
    for j, n in enumerate(NAMES): r = W[n] if n == 'Hips' else W[UPB[n]].inverted() @ W[n]; LOCAL[i, j] = (r.x, r.y, r.z, r.w)
for i in range(1, N): flip = (LOCAL[i] * LOCAL[i - 1]).sum(1) < 0; LOCAL[i][flip] *= -1
# ---------- how smooth: the biggest jump in speed of each joint, degrees a frame
step = 2 * np.degrees(np.arccos(np.clip(np.abs((LOCAL[1:] * LOCAL[:-1]).sum(2)), 0, 1))); jerk = np.abs(np.diff(step, axis=0)); big = [n for n in NAMES if not n.startswith('x_') and not any(f in n for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'))]
print('fastest, degrees a frame:', sorted(((round(float(step[:, NAMES.index(n)].max()), 1), n, round(float(step[:, NAMES.index(n)].argmax() / FPS), 2)) for n in big), reverse=True)[:7]); print('jolts:', sorted(((round(float(jerk[:, NAMES.index(n)].max()), 1), n, round(float(jerk[:, NAMES.index(n)].argmax() / FPS), 2)) for n in big), reverse=True)[:7])
print('wrist twist:', sorted(TW, reverse=True)[:3], 'wrist bend:', [(round(a), round(i / FPS, 2), s) for a, i, s in sorted(BW, reverse=True)[:60:12]]); print('out of reach:', missed[:6], len(missed))
FP = np.array([[*fish(i)[0], *(lambda r: (r.x, r.y, r.z, r.w))(fish(i)[1])] for i in range(N)]); enc = lambda a, t: base64.b64encode(np.asarray(a, t).tobytes()).decode()
out = dict(by='tools/blender-heroes/film/fishing.py', fps=FPS, n=N, catch=CATCH, stolen=STOLEN, bones=NAMES, q=enc(np.round(LOCAL * 32767), '<i2'), hips=enc(HIPS, '<f4'), pole=enc(np.c_[np.radians(C['pole']), C['bend']], '<f4'), fish=enc(FP, '<f4'), pivot=list(PIVOT), boot=BOOT, gone=GONE)
o = ROOT / 'assets/models/open/nolan_fishing.json'; o.write_text(json.dumps(out, separators=(',', ':'))); print(o.name, o.stat().st_size)

# ---------------------------------------------------------------- the Blender scene: his body with these moves on its bones, to look at and to save
if '--frames' in sys.argv or '--blend' in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; turn = Matrix.Rotation(math.pi / 2, 4, 'X')          # the game's y is Blender's z
    arm = bpy.data.objects.new('Nolan', bpy.data.armatures.new('Nolan')); sc.collection.objects.link(arm); arm.matrix_world = turn; bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    for n in NAMES: b = arm.data.edit_bones.new(n); b.head = (0, 0, 0); b.tail = (0, .05, 0); b.matrix = Matrix.LocRotScale(AT[n], ROT[n], None)
    for n in NAMES:
        if UPB[n] in ROT: arm.data.edit_bones[n].parent = arm.data.edit_bones[UPB[n]]
    bpy.ops.object.mode_set(mode='OBJECT'); P = np.array(D['P']).reshape(-1, 3) * S; I = np.array(D['I']).reshape(-1, 3); me = bpy.data.meshes.new('Body'); me.from_pydata(P.tolist(), [], I.tolist()); ob = bpy.data.objects.new('Body', me); sc.collection.objects.link(ob); ob.parent = arm; uv = np.array(D['UV']).reshape(-1, 2); L = me.uv_layers.new(); L.data.foreach_set('uv', np.c_[uv[I.ravel(), 0], 1 - uv[I.ravel(), 1]].ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(I)); J = np.array(D['J']).reshape(-1, 4); Wt = np.array(D['W']).reshape(-1, 4)
    for j, n in enumerate(NAMES):
        g = ob.vertex_groups.new(name=n)
        for k in range(4):
            for v in np.nonzero((J[:, k] == j) & (Wt[:, k] > 0))[0]: g.add([int(v)], float(Wt[v, k]), 'ADD')
    ob.modifiers.new('Armature', 'ARMATURE').object = arm; mat = bpy.data.materials.new('skin'); mat.use_nodes = True; nt = mat.node_tree; tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(D['texture']); nt.links.new(tx.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = .9; me.materials.append(mat)
    for n in NAMES: arm.pose.bones[n].rotation_mode = 'QUATERNION'
    for i, (W, Pp) in enumerate(FRAMES):
        for j, n in enumerate(NAMES):
            b = arm.pose.bones[n]; r = ROT[n] if n == 'Hips' else ROT[UPB[n]].inverted() @ ROT[n]; l = Quaternion((LOCAL[i, j, 3], *LOCAL[i, j, :3])); b.rotation_quaternion = r.inverted() @ l; b.keyframe_insert('rotation_quaternion', frame=i)
        b = arm.pose.bones['Hips']; b.location = ROT['Hips'].inverted() @ (Pp['Hips'] - AT['Hips']); b.keyframe_insert('location', frame=i)

    def simple(name, v, f, color, dad=None):
        m = bpy.data.meshes.new(name); m.from_pydata(v, [], f); o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); mt = bpy.data.materials.new(name); mt.use_nodes = True; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*color, 1); m.materials.append(mt); o.parent = dad; return o
    world = bpy.data.objects.new('Game', None); sc.collection.objects.link(world); world.matrix_world = turn; R = np.array(D['rod']['P']).reshape(-1, 3); R = np.c_[-R[:, 2], R[:, 1], R[:, 0]] - np.array(PIVOT); RI = np.array(D['rod']['I']).reshape(-1, 3); out_ = np.isin(RI, GONE).any(1); inb = np.isin(RI, BOOT).any(1); pole = simple('Pole', R.tolist(), RI[~out_ & ~inb].tolist(), (.42, .22, .08), world); boot = simple('Boot', R.tolist(), RI[inb].tolist(), (.05, .22, .15), world); boot.location = PIVOT + ROD; pole.location = PIVOT + ROD; pole.rotation_mode = 'XYZ'
    sand = simple('Sand', [(x, slope(x, z), z) for x, z in ((-4, -3), (4, -3), (4, 4), (-4, 4))], [(3, 2, 1, 0)], (.75, .55, .33), world); bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=24, ring_count=14); fi = bpy.context.object; fi.name = 'Fish'; fi.parent = world; fi.scale = (.099, .156, .33); fi.rotation_mode = 'QUATERNION'; fm = bpy.data.materials.new('f'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.9, .35, .15, 1); fi.data.materials.append(fm)
    for i in range(N):
        pole.rotation_euler[0] = math.radians(C['pole'][i]); pole.keyframe_insert('rotation_euler', index=0, frame=i); a, r = fish(i); fi.location = a - r @ V((0, 0, .08)) if CATCH <= i / FPS < STOLEN else V((0, -5, 0)); fi.rotation_quaternion = r; fi.keyframe_insert('location', frame=i); fi.keyframe_insert('rotation_quaternion', frame=i)
    sc.frame_end = N - 1; sc.render.fps = FPS; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .8, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
    su = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN')); su.data.energy = 3; su.rotation_euler = (.7, .3, .6); sc.collection.objects.link(su); cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); sc.collection.objects.link(cam); sc.camera = cam
    if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--blend') + 1])
    if '--frames' in sys.argv:
        k = sys.argv.index('--frames'); folder = Path(sys.argv[k + 1]); folder.mkdir(parents=True, exist_ok=True); times = [float(x) for x in sys.argv[k + 2].split(',')]; view = sys.argv[k + 3] if len(sys.argv) > k + 3 else 'side'
        eye, aim, lens = {'side': ((-3.6, 1.5, .9), (0, 1.0, .0), 42), 'front': ((1.3, 1.5, 3.6), (0, 1.05, -.1), 42), 'back': ((2.6, 1.8, -2.9), (0, 1, .1), 42), 'hands': ((-.9, 1.55, 1.15), (0, 1.1, .3), 50), 'handsL': ((1.0, 1.4, .9), (0, 1.1, .2), 50), 'catch': ((2.3, 1.5, 1.5), (.35, 1.25, -.3), 50)}[view]
        e, a = turn @ V(eye), turn @ V(aim); cam.location = e; cam.rotation_euler = (a - e).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens; sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 2; sc.render.resolution_x, sc.render.resolution_y = 360, 360; sc.view_settings.view_transform = 'Standard'
        for t in times: sc.frame_set(round(t * FPS)); sc.render.filepath = str(folder / f'{view}_{t:05.2f}.png'); bpy.ops.render.render(write_still=True)
