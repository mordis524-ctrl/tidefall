"""What hauler_moves.py and hauler_carry.py share: his body in numbers, the two-bone reach for arms and legs, recorded motions put onto him, and clips written into a .glb.
His bones all stand straight at rest (hauler3.py), so G[bone] = how it is turned in the room, a stack of 3x3 for every picture. He looks along +z, his left side is +x, meters."""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q, Slerp
REPO = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(REPO / 'tools/films'))
from retarget_mixamo import read_fbx, Body, arc, unit, frame
SIDE = {1: 'Left', -1: 'Right'}; FINGERS = ('Index', 'Middle', 'Ring', 'Small', 'Thumb'); rad = np.radians
def ease(a, b, t): k = np.clip((np.asarray(t, float) - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
def turn(axis, deg): return Q.from_rotvec(np.multiply.outer(np.radians(deg), np.asarray(axis, float))).as_matrix()
X, Y, Z = np.eye(3)
def mixed(A, B, k):          # from turn A to turn B, k may differ for every picture
    a, b = Q.from_matrix(A), Q.from_matrix(B); d = (a.inv() * b).as_rotvec(); return (a * Q.from_rotvec(d * np.broadcast_to(np.asarray(k, float), d.shape[:-1])[..., None])).as_matrix()
def arcs(a, b):          # the shortest turn from a to b, for stacks
    a = a / np.linalg.norm(a, axis=-1, keepdims=True); b = b / np.linalg.norm(b, axis=-1, keepdims=True); c = np.cross(a, b); s = np.linalg.norm(c, axis=-1); w = np.arctan2(s, (a * b).sum(-1)); return Q.from_rotvec(c / np.maximum(s, 1e-9)[:, None] * w[:, None]).as_matrix()
def two(A, T, l1, l2, pole):          # where the middle joint stands, and how far the end really gets
    d = T - A; L = np.linalg.norm(d, axis=1); u = d / np.maximum(L, 1e-6)[:, None]; r = np.clip(L, abs(l1 - l2) + .01, (l1 + l2) * .998); c = np.clip((l1 * l1 + r * r - l2 * l2) / (2 * l1 * r), -1, 1)
    p = pole - u * (pole * u).sum(1, keepdims=True); p = p / np.maximum(np.linalg.norm(p, axis=1), 1e-6)[:, None]; return A + u * (l1 * c)[:, None] + p * (l1 * np.sqrt(1 - c * c))[:, None], A + u * r[:, None]

class Man(Body):
    def __init__(self, path, hands):
        super().__init__(path); h = json.load(open(hands)); M = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float); self.curl = {n: M @ v for n, v in h['curl'].items()}; self.fold = {int(s): M @ v for s, v in h['fold'].items()}
        self.leg = (self.P['Thigh1'][1] - self.P['Foot1'][1]); self.sole = {s: self.V[np.isin(self.main, [f'Foot{s}'])] - self.P[f'Foot{s}'] for s in (1, -1)}; self.sole = {s: v[v[:, 1] < v[:, 1].min() + .05] for s, v in self.sole.items()}
    def place(self, G, hips):
        P = {}
        for n in self.order:
            p = self.parent[n]
            if p in (None, 'Root'): P[n] = np.array(hips)
            elif p in G and p in P: P[n] = P[p] + np.einsum('nij,j->ni', G[p], self.off[n])
        return P
    def fingers(self, G, s, fist, thumb=None):          # fist 0..1 (or a number for each picture)
        N = len(G['Hips']); f = np.broadcast_to(np.asarray(fist, float), N); th = f if thumb is None else np.broadcast_to(np.asarray(thumb, float), N)
        for n, r, k in (('Index', 14, 66), ('Middle', 17, 70), ('Ring', 20, 72), ('Small', 23, 74), ('Thumb', 6, 14)):
            q = th if n == 'Thumb' else f; A = f'{n}{s}'; a = turn(self.curl[A], r + (k - r) * q); G[A] = G[f'Hand{s}'] @ (turn(self.fold[s], 48 * q) @ a if n == 'Thumb' else a); t = 46 if n == 'Thumb' else k * 1.2; G[f'{n}Tip{s}'] = G[A] @ turn(self.curl[A], r * 1.2 + (t - r * 1.2) * q)
    def tails(self, G):          # the coat gives way to his legs
        for s in (1, -1):
            v = np.einsum('nji,nj->ni', G['Hips'], G[f'Thigh{s}'] @ (self.P[f'Shin{s}'] - self.P[f'Thigh{s}'])); th = -np.degrees(np.arctan2(v[:, 2], -v[:, 1])); out = np.degrees(np.arctan2(v[:, 0] * s, np.hypot(v[:, 1], v[:, 2]))) - 7; w = turn(Z, s * np.clip(out, 0, 30) * .8); G[f'TailF{s}'] = G['Hips'] @ w @ turn(X, np.minimum(0, th - 4) * 1.0); G[f'TailB{s}'] = G['Hips'] @ w @ turn(X, np.maximum(0, th) * .8)
    def legs(self, G, hips, foot, knee=None):          # foot[s] = where his ankles are. Turns thighs and shins so they get there
        P = self.place(G, hips)
        for s in (1, -1):
            a, k, f = (self.P[f'{n}{s}'] for n in ('Thigh', 'Shin', 'Foot')); A = P[f'Thigh{s}']; pole = knee[s] if knee else G['Hips'] @ np.array([.16 * s, 0, 1.]); K, F = two(A, foot[s], np.linalg.norm(k - a), np.linalg.norm(f - k), pole)
            side = np.cross(pole, F - A); side = side / np.linalg.norm(side, axis=1, keepdims=True)
            for n, d, r in ((f'Thigh{s}', K - A, k - a), (f'Shin{s}', F - K, f - k)): y = -d / np.linalg.norm(d, axis=1, keepdims=True); x = side; x = x - y * (x * y).sum(1, keepdims=True); x /= np.linalg.norm(x, axis=1, keepdims=True); z = np.cross(x, y); R0y = -r / np.linalg.norm(r); R0x = X - R0y * (X @ R0y); R0x /= np.linalg.norm(R0x); G[n] = np.stack([x, y, z], 2) @ np.stack([R0x, R0y, np.cross(R0x, R0y)], 1).T
    def arm(self, G, hips, s, to, pole, hand=None, k=1):          # his wrist goes to `to` (N, 3), the elbow points toward `pole`, the hand is turned as `hand` says. k = how much of it, for every picture
        N = len(hips); k = np.broadcast_to(np.asarray(k, float), N); P = self.place(G, hips); a, e, w = (self.P[f'{n}{s}'] for n in ('Arm', 'Fore', 'Hand')); A = P[f'Arm{s}']; E, W = two(A, to, np.linalg.norm(e - a), np.linalg.norm(w - e), np.broadcast_to(pole, (N, 3)))
        was = [G[f'{n}{s}'] for n in ('Arm', 'Fore', 'Hand')]; up = arcs(np.einsum('nij,j->ni', was[0], e - a), E - A) @ was[0]; lo = arcs(np.einsum('nij,j->ni', was[1], w - e), W - E) @ was[1]; G[f'Arm{s}'], G[f'Fore{s}'] = mixed(was[0], up, k), mixed(was[1], lo, k)
        G[f'Hand{s}'] = mixed(was[2], was[2] if hand is None else np.broadcast_to(hand, (N, 3, 3)), k); return to - W          # what his arm is too short by
    def floor(self, G, foot):          # no boot goes through the ground
        for s in (1, -1): low = (np.einsum('nij,vj->nvi', G[f'Foot{s}'], self.sole[s])[..., 1].min(1) + foot[s][:, 1]); foot[s] = foot[s] + np.maximum(0, -low)[:, None] * Y
        return foot

def recorded(B, path, arms=1., wide=1.):
    """a recorded motion on him: every bone turned as the recording's, legs solved so that his boots stand where theirs would for somebody his size. Gives G, hips, foot, and where he has gone"""
    D, P, rest, fps = read_fbx(str(path)); N = len(D['Hips']); k = B.leg / (rest['LeftUpLeg'][1] - rest['LeftFoot'][1]); G = {'Root': np.broadcast_to(np.eye(3), (N, 3, 3)).copy()}; d = lambda R, a, b: R[b] - R[a]
    for n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'): G[n] = D[n].copy()
    G['Chair'] = G['Spine1'].copy()
    for s, S in SIDE.items():
        C = {'Arm': arc(d(B.P, f'Arm{s}', f'Fore{s}'), d(rest, S + 'Arm', S + 'ForeArm'))}; f = frame(d(rest, S + 'ForeArm', S + 'Hand'), d(rest, S + 'HandIndex1', S + 'HandPinky1')) @ frame(d(B.P, f'Fore{s}', f'Hand{s}'), d(B.P, f'Index{s}', f'Small{s}')).T; C['Fore'] = C['Hand'] = f
        G[f'Clav{s}'] = D['Spine2'] @ mixed(np.broadcast_to(np.eye(3), (N, 3, 3)), np.swapaxes(D['Spine2'], 1, 2) @ D[S + 'Shoulder'], .8)
        for n, m in (('Arm', 'Arm'), ('Fore', 'ForeArm'), ('Hand', 'Hand')): G[f'{n}{s}'] = D[S + m] @ C[n]
        for n, m in (('Thigh', 'UpLeg'), ('Shin', 'Leg'), ('Foot', 'Foot')): G[f'{n}{s}'] = D[S + m].copy()
    hips = P['Hips'] * k; mid = (rest['LeftUpLeg'] + rest['RightUpLeg']) / 2; hips[:, 1] = B.P['Hips'][1] + (P['Hips'][:, 1] - rest['Hips'][1]) * k; foot = {}
    for s, S in SIDE.items(): foot[s] = P[S + 'Foot'] * k; foot[s][:, 1] = B.P[f'Foot{s}'][1] + (P[S + 'Foot'][:, 1] - rest[S + 'Foot'][1]) * k; foot[s] = foot[s] + np.einsum('nij,j->ni', G['Hips'], X * s * (abs(B.P['Foot1'][0]) - abs(rest['LeftFoot'][0]) * k) * wide) * np.array([1, 0, 1])
    return G, hips, foot, fps, k

def quats(G, parent, order):
    out = {}
    for n in order:
        p = parent[n]; q = Q.from_matrix(np.swapaxes(G[p], 1, 2) @ G[n] if p else G[n]).as_quat(); s = np.sign((q[1:] * q[:-1]).sum(1)); s[s == 0] = 1; q[1:] *= np.cumprod(s)[:, None]; out[n] = q
    return out
def read(path): b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; return json.loads(b[20:20 + n]), bytearray(b[28 + n:])
def write(path, j, raw):
    while len(raw) % 4: raw.append(0)
    j['buffers'] = [dict(byteLength=len(raw))]; t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); Path(path).write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(raw)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(raw), b'BIN\0') + bytes(raw))
def add(j, raw, name, tracks, fps=30):
    """tracks = {(bone's name in the file, 'rotation' | 'translation'): numbers for every picture}. A clip of that name is replaced. What never moves gets one key"""
    num = {x.get('name'): i for i, x in enumerate(j['nodes'])}; j['animations'] = [a for a in j.get('animations', []) if a['name'] != name]; c = dict(name=name, channels=[], samplers=[])
    def put(a, kind, **more):
        while len(raw) % 4: raw.append(0)
        a = np.asarray(a, '<f4'); j['bufferViews'].append(dict(buffer=0, byteOffset=len(raw), byteLength=a.nbytes)); raw.extend(a.tobytes()); j['accessors'].append(dict(bufferView=len(j['bufferViews']) - 1, componentType=5126, count=len(a), type=kind, **more)); return len(j['accessors']) - 1
    N = max(len(v) for v in tracks.values()); T = put(np.arange(N) / fps, 'SCALAR', min=[0], max=[(N - 1) / fps]); one = put([0], 'SCALAR', min=[0], max=[0])
    for (n, path), v in tracks.items():
        still = np.abs(v - v[:1]).max() < 2e-5; v = v[:1] if still else v; c['samplers'].append(dict(input=one if still else T, interpolation='LINEAR', output=put(v, 'VEC4' if path == 'rotation' else 'VEC3'))); c['channels'].append(dict(sampler=len(c['samplers']) - 1, target=dict(node=num[n], path=path)))
    j['animations'].append(c)
def clip_of(B, G, hips):          # his own clip, ready for add()
    q = quats(G, {n: (None if B.parent[n] == 'Root' else B.parent[n]) for n in B.names}, [n for n in B.order if n != 'Root']); t = {(n, 'rotation'): v for n, v in q.items()}; t[('Hips', 'translation')] = hips - B.P['Root']; t[('Root', 'translation')] = np.broadcast_to(B.P['Root'], hips.shape).copy(); t[('Root', 'rotation')] = np.tile([0, 0, 0, 1.], (len(hips), 1)); return t
