"""HOW HE STANDS WITH A SWORD (switch `swordHold`), out of the free move pack: `ready` while enemies are near, `calm` while there are none.

git show origin/originals:moves/UAL1_Standard.zip > /tmp/ual1.zip      (unzip outside the repo)
node tools/heroes/pack-dump.mjs /tmp/ready1.json Sword_Idle Idle_Loop --glb=<UAL1_Standard.glb>
python3 tools/heroes/ready_moves.py /tmp/ready1.json      writes assets/models/open/solar_ready.json, played by js/openCamera/ready.js, fitted to Nolan by js/sharedMoves/fit.js

Every bone turns in the world as the plain figure's does (Quaternius, CC0, made by an animator). READY = his fighting stance, but not down in a full crouch: FIGHT says how much of it
is left against his relaxed standing. The feet stay where the pack has them, the knees are worked out from there. The blade points where BLADE says, the wrist bends only sideways, as a real one."""
import base64, json, re, sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q, Slerp
ROOT = Path(__file__).resolve().parents[2]; D = json.load(open(sys.argv[1])); RAD = np.pi / 180; U = lambda v: np.asarray(v, float) / np.linalg.norm(v)
REST = {k: np.array(json.loads(v)) for k, v in re.findall(r"^\s*(\w+): (\[[^\]]+\])", (ROOT / 'js/sharedMoves/masterRest.js').read_text(), re.M)}
NM = json.load(open(ROOT / 'assets/models/open/solar_moves.json'))['bones']; P0 = {k: v[:3] for k, v in REST.items()}; R0 = {k: Q.from_quat(v[3:]) for k, v in REST.items()}
UP = dict(Spine='Hips', Spine1='Spine', Spine2='Spine1', Neck='Spine2', Head='Neck'); PACK = dict(Hips='pelvis', Spine='spine_01', Spine1='spine_02', Spine2='spine_03', Neck='neck_01', Head='Head')
for s in ('Left', 'Right'):
    UP.update({s + 'Shoulder': 'Spine2', s + 'Arm': s + 'Shoulder', s + 'ForeArm': s + 'Arm', s + 'Hand': s + 'ForeArm', s + 'UpLeg': 'Hips', s + 'Leg': s + 'UpLeg', s + 'Foot': s + 'Leg', s + 'ToeBase': s + 'Foot'})
    PACK.update({s + a: b + '_' + s[0].lower() for a, b in dict(Shoulder='clavicle', Arm='upperarm', ForeArm='lowerarm', Hand='hand', UpLeg='thigh', Leg='calf', Foot='foot', ToeBase='ball').items()})
NEXT = dict(Arm='ForeArm', ForeArm='Hand', UpLeg='Leg', Leg='Foot'); order = sorted(NM, key=lambda n: (lambda f: f(f, n))(lambda f, n: 0 if n == 'Hips' else 1 + f(f, UP[n]))); BONE = {n: R0[UP[n]].inv().apply(P0[n] - P0[UP[n]]) for n in NM if n != 'Hips'}
rest = {k: np.array(m).reshape(4, 4).T for k, m in D['rest'].items()}; ps = {k: m[:3, 3] for k, m in rest.items()}; rs = {k: Q.from_matrix(m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0)) for k, m in rest.items()}
turn = lambda a, b: Q.align_vectors([b], [a])[0] if np.linalg.norm(np.cross(U(a), U(b))) < 1e-9 else Q.from_rotvec(U(np.cross(a, b)) * np.arccos(np.clip(U(a) @ U(b), -1, 1)))
frame = lambda x, y: Q.from_matrix(np.stack([U(x), U(y - (y @ U(x)) * U(x)), np.cross(U(x), U(y - (y @ U(x)) * U(x)))], 1))
palm = lambda m, i, l: frame((i + l) / 2 - m, i - l); FIX = {}
for n in NM:
    s = 'Left' if n[:4] == 'Left' else 'Right' if n[:5] == 'Right' else ''; part = n[len(s):]; FIX[n] = Q.identity()
    if part in NEXT and s: FIX[n] = turn(P0[s + NEXT[part]] - P0[n], ps[PACK[s + NEXT[part]]] - ps[PACK[n]])
    if part == 'Hand': FIX[n] = palm(ps[PACK[n]], ps['index_01_' + s[0].lower()], ps['pinky_01_' + s[0].lower()]) * palm(P0[n], P0[n + 'Index1'], P0[n + 'Pinky1']).inv()
FPS, LEAN = 24, 20
legs = lambda p, a, b, c: np.linalg.norm(p[a] - p[b]) + np.linalg.norm(p[b] - p[c]); SIZE = legs(P0, 'LeftUpLeg', 'LeftLeg', 'LeftFoot') / legs(ps, 'thigh_l', 'calf_l', 'foot_l')
BL = {s: R0[s + 'Hand'].inv().apply(palm(P0[s + 'Hand'], P0[s + 'HandIndex1'], P0[s + 'HandPinky1']).apply([np.sin(LEAN * RAD), np.cos(LEAN * RAD), 0])) for s in ('Left', 'Right')}; AL = {s: R0[s + 'Hand'].inv().apply(palm(P0[s + 'Hand'], P0[s + 'HandIndex1'], P0[s + 'HandPinky1']).apply([1, 0, 0])) for s in ('Left', 'Right')}


def at(clip, t):          # the pack's figure at a moment, as turns of the master's bones in the world, and his pelvis
    C = D['clips'][clip]; f = (t % 1) * (C['n'] - 1); a = int(f); b = min(C['n'] - 1, a + 1); W = {}
    for n in NM: k = PACK[n]; W[n] = Slerp([0, 1], Q.from_quat([C['R'][k][a], C['R'][k][b]]))(f - a) * rs[k].inv() * FIX[n] * R0[n]
    h = np.array(C['P']['pelvis'][a]) * (1 - f + a) + np.array(C['P']['pelvis'][b]) * (f - a) - np.array(C['P']['root'][a]); return W, h * SIZE
def fk(W, h): P = {'Hips': np.array(h, float)}; [P.__setitem__(n, P[UP[n]] + W[UP[n]].apply(BONE[n])) for n in order if n != 'Hips']; return P
mix = lambda a, b, k: Slerp([0, 1], Q.concatenate([a, b]))(k)
def limb(W, P, a, b, c, to, pole):          # two bones reach a place, the joint between them points toward `pole`
    l1, l2 = np.linalg.norm(BONE[b]), np.linalg.norm(BONE[c]); v = to - P[a]; d = np.clip(np.linalg.norm(v), abs(l1 - l2) * 1.02, (l1 + l2) * .998); v = U(v); x = (l1 ** 2 - l2 ** 2 + d * d) / (2 * d); o = pole - (pole @ v) * v; j = P[a] + v * x + U(o) * np.sqrt(max(0, l1 ** 2 - x * x))
    W[a] = turn(W[a].apply(BONE[b]), j - P[a]) * W[a]; W[b] = turn(W[b].apply(BONE[c]), P[a] + v * d - j) * W[b]
def point(W, s, blade, most=26):          # the hand turns so the blade points there: only sideways in the wrist, and no further than a wrist goes
    F = U(W[s + 'ForeArm'].apply(BONE[s + 'Hand'])); b = U(blade); an = np.arccos(np.clip(F @ b, -1, 1)); side = U(F - (F @ b) * b); lay = np.arccos(BL[s] @ AL[s]); h = np.cos(lay) * b + np.sin(lay) * side; bend = lay - an
    if abs(bend) > most * RAD: q = Q.from_rotvec(U(np.cross(h, F)) * (abs(bend) - most * RAD)); h, b = q.apply(h), q.apply(b)
    A = frame(h, b); W[s + 'Hand'] = A * frame(AL[s], BL[s]).inv()
    want = turn(h, F) * W[s + 'Hand'] * R0[s + 'Hand'].inv() * turn(P0[s + 'Hand'] - P0[s + 'ForeArm'], P0[s + 'HandMiddle1'] - P0[s + 'Hand']).inv() * R0[s + 'ForeArm'] if s + 'HandMiddle1' in P0 else turn(h, F) * W[s + 'Hand'] * R0[s + 'Hand'].inv() * R0[s + 'ForeArm']
    want = turn(want.apply(BONE[s + 'Hand']), F) * want; W[s + 'ForeArm'] = mix(W[s + 'ForeArm'], want, .6); return abs(bend) / RAD, b


def ready(t):
    A, ha = at('Sword_Idle', t); B, hb = at('Idle_Loop', 0); F = FIGHT; W = {n: mix(B[n], A[n], F.get(next((k for k in F if k in n), ''), F['all'])) for n in NM}; feet = fk(A, ha); h = hb * (1 - F['down']) + ha * F['down']; h[0] = ha[0] * .7; h[2] = ha[2]; P = fk(W, h)
    for s in ('Left', 'Right'):
        to = feet[s + 'Foot'].copy(); mid = (feet['LeftFoot'] + feet['RightFoot']) / 2; to[[0, 2]] = mid[[0, 2]] + (to - mid)[[0, 2]] * F['wide']; limb(W, P, s + 'UpLeg', s + 'Leg', s + 'Foot', to, feet[s + 'Leg'] - (feet[s + 'UpLeg'] + feet[s + 'Foot']) / 2); W[s + 'Foot'], W[s + 'ToeBase'] = A[s + 'Foot'], A[s + 'ToeBase']
    W['Head'] = mix(W['Head'], Q.from_euler('y', LOOK['ready'], degrees=True) * R0['Head'], .7); W['Neck'] = mix(W['Neck'], W['Head'] * R0['Head'].inv() * R0['Neck'], .35)
    P = fk(W, h); a = 2 * np.pi * t; L = np.linalg.norm(BONE['RightForeArm']) + np.linalg.norm(BONE['RightHand']); limb(W, P, 'RightArm', 'RightForeArm', 'RightHand', P['RightArm'] + np.array(GUARD) * L + [.006 * np.sin(a + 1), .012 * np.sin(a + .6), .006 * np.sin(a)], np.array([-.7, -.55, -.6]))          # his sword arm: the fist beside and before his hip, the blade up and OUT: straight ahead it would vanish behind his back from the camera
    b, d = point(W, 'Right', BLADE['ready']); return W, h, b, d
def calm(t):
    B, hb = at('Idle_Loop', t); B0, h0 = at('Idle_Loop', 0); W = dict(B); P = fk(W, hb); a = 2 * np.pi * t; sway = np.array([.010 * np.sin(a), -.006, 0]); h = hb + np.array(HIPS['at']) + sway; W['Hips'] = Q.from_euler('zyx', HIPS['turn'], degrees=True) * W['Hips']; feet = fk(B0, h0)
    for n, k in dict(Spine=.6, Spine1=.2, Spine2=-.1).items(): W[n] = Q.from_euler('zyx', np.array(HIPS['turn']) * k, degrees=True) * W[n]
    P = fk(W, h)
    for s in ('Left', 'Right'):
        to = feet[s + 'Foot'] + np.array(STEP[s]); limb(W, P, s + 'UpLeg', s + 'Leg', s + 'Foot', to, np.array([.18 if s == 'Left' else -.22, 0, 1.])); y = Q.from_euler('y', TOES[s], degrees=True); W[s + 'Foot'], W[s + 'ToeBase'] = y * B0[s + 'Foot'], y * B0[s + 'ToeBase']
        P2 = fk(W, h); breathe = np.array([0, .006 * np.sin(a + .5), .010 * np.sin(a + (0 if s == 'Left' else 2))]); L = np.linalg.norm(BONE[s + 'ForeArm']) + np.linalg.norm(BONE[s + 'Hand']); limb(W, P2, s + 'Arm', s + 'ForeArm', s + 'Hand', P2[s + 'Arm'] + np.array(HANDS[s]) * L + breathe, np.array([.5 if s == 'Left' else -.5, -.1, -1.]))
    W['Head'] = Q.from_euler('yx', [LOOK['calm'] + 5 * np.sin(a), 1.5 * np.sin(a + 1)], degrees=True) * R0['Head']; W['Neck'] = mix(W['Spine2'] * R0['Spine2'].inv() * R0['Neck'], W['Head'] * R0['Head'].inv() * R0['Neck'], .5)
    hl = fk(W, h); W['LeftHand'] = W['LeftForeArm'] * (R0['LeftForeArm'].inv() * R0['LeftHand']); b, d = point(W, 'Right', BLADE['calm'], 28); return W, h, b, d


# ---- the numbers (x = his left, y = up, z = ahead) ----
FIGHT = dict(all=.75, Spine=.55, Shoulder=.9, Arm=.85, Hand=.9, down=.42, wide=.86); GUARD = (-.60, -.56, .30); BLADE = dict(ready=(-.66, .50, .56), calm=(-.30, -.62, .74)); LOOK = dict(ready=0, calm=3)
HIPS = dict(at=(-.030, .030, 0), turn=(-3.5, -10, 0)); STEP = dict(Left=(-.13, 0, .06), Right=(.12, 0, -.05)); TOES = dict(Left=10, Right=-16); HANDS = dict(Left=(.20, -.93, .12), Right=(-.30, -.90, .10))
CLIPS = dict(ready=(ready, 2.6), calm=(calm, 5.2))


def write(f, seconds):
    n = int(round(seconds * FPS)) + 1; q = np.zeros((n, len(NM), 4)); hh = np.zeros((n, 3)); w = []; low = []
    for i in range(n):
        W, h, b, d = f(i / (n - 1)); P = fk(W, h); lift = min(P[x][1] - P0[x][1] for x in ('LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase')); h = h - [0, lift, 0]; low.append(lift); w.append(b)
        for j, m in enumerate(NM): q[i, j] = (W[m] if m == 'Hips' else W[UP[m]].inv() * W[m]).as_quat()
        hh[i] = h
    for i in range(1, n): q[i] *= np.where((q[i] * q[i - 1]).sum(1, keepdims=True) < 0, -1, 1)
    an = lambda a, b, c: 180 - np.degrees(np.arccos(U(P[b] - P[a]) @ U(P[c] - P[b]))); print(f.__name__, 'hips', hh[:, 1].min().round(3), 'knees', [round(an(s + 'UpLeg', s + 'Leg', s + 'Foot')) for s in ('Left', 'Right')], 'elbow', round(an('RightArm', 'RightForeArm', 'RightHand')), 'wrist', round(max(w), 1), 'blade', d.round(2), 'pitch', round(float(np.degrees(np.arcsin(d[1])))), 'feet apart', round(float(np.linalg.norm(P['LeftFoot'] - P['RightFoot'])), 2), 'lift', np.round([min(low), max(low)], 3))
    return dict(n=n, q=base64.b64encode(np.round(q * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(hh.astype('<f4').tobytes()).decode())
if __name__ == '__main__':
    out = dict(fps=FPS, bones=NM, clips={k: write(*v) for k, v in CLIPS.items()}); (ROOT / 'assets/models/open/solar_ready.json').write_text(json.dumps(out)); print('written', len(json.dumps(out)) // 1024, 'KB')
