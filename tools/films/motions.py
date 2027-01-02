"""Many Mixamo motions put onto one of our people, all into one small file of moves (a .glb with bones and clips, no body).
  python3 tools/films/motions.py <folder with the .fbx files> <body.glb> <out.glb> [clip,clip]
  python3 tools/films/motions.py tools/films/moves.glb <body.glb> <out.glb> [clip,clip]          the same without any .fbx: moves.glb = all clips fitted to Nell, before hands and arms were mended (so each body gets its own mending)
With [clip,clip] only these are made again, the others stay in the file.
Two files come out of it: <out>.glb with the first eleven motions, <out>_2.glb with everything marked "set": 2 in motions.json (the second batch: talk, laugh, wave, drink, turns ...). `@2` instead of names = only that second file.
<out> named moves.glb = the base itself: hands and arms stay unmended there.
What each clip needs (loop, trim, pin in place) stands in motions.json beside this file, so a new body needs no new work: run it again with his .glb.
The .fbx files never go into the repo (Adobe: no raw files handed out). A clip with "from" is read from one of our own moves instead.
The recorded fingers are thrown away: our own poses come from js/data/handPoses.js, set by js/looks/handPose.js while a motion plays, so there are no fingers in the file.
Uses the reader and the body of retarget_mixamo.py, hands and arms in hands.py. Needs scipy, and bpy only for .fbx files."""
import os; os.environ.setdefault('OMP_NUM_THREADS', '1'); os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')          # many tiny sums: more threads make it slower
import sys, json, struct, re
from multiprocessing import get_context
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]; sys.path.insert(0, str(HERE))
from retarget_mixamo import read_fbx, Body, arc, unit, frame, soften, smooth
from hands import fingers, arms_out, tips_up
from seats import Dressed, feet_up, modest, raise_seat, raise_one, seat_of, two
from villager import packed, plain
FPS = 30; FINGERS = ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'); SIDES = ('Left', 'Right')

def read_own(path, body):
    """one of our own moves (sit_test.json) as a source: his turns away from his own rest"""
    m = json.load(open(path)); B = Body(body); step = int(round(m['fps'] / FPS)); pick = np.arange(0, m['frames'], step); short = {v: k for k, v in B.full.items()}
    rots = {short[n]: Q.from_quat(np.array(v).reshape(-1, 4)[pick]).as_matrix() for n, v in m['bones'].items()}; hp = np.array(m['hips']).reshape(-1, 3)[pick] @ B.above[:3, :3].T + B.above[:3, 3]; W, P = {}, {}
    for n in B.order:
        p = B.parent[n]; W[n] = (B.above[:3, :3] if p is None else W[p]) @ rots[n]; P[n] = hp if p is None else P[p] + W[p] @ B.off[n]
    return {n: W[n] @ B.R[n].T for n in B.names}, P, dict(B.P), FPS, B

def read_moves(path, body):
    """every clip of a finished file of moves as a source: so a new body needs no .fbx at all"""
    b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); raw = b[28 + n:]; B = Body(body); short = {v: k for k, v in B.full.items()}; out = {}
    def get(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]; kind = {5126: '<f4', 5122: '<i2'}[a['componentType']]; return np.frombuffer(raw, kind, a['count'] * w, v['byteOffset']).reshape(-1, w).astype(float)
    for c in j['animations']:
        q, hp = {}, None
        for ch in c['channels']:
            v = get(c['samplers'][ch['sampler']]['output']); name = short[j['nodes'][ch['target']['node']]['name']]
            if ch['target']['path'] == 'translation': hp = v
            else: q[name] = Q.from_quat(v).as_matrix()
        N = len(hp); hp = hp @ B.above[:3, :3].T + B.above[:3, 3]; W, P = {}, {}
        for n in B.order:
            p = B.parent[n]; m = np.broadcast_to(q[n], (N, 3, 3)) if n in q else np.broadcast_to(B.R[p].T @ B.R[n], (N, 3, 3)); W[n] = (B.above[:3, :3] if p is None else W[p]) @ m; P[n] = hp if p is None else P[p] + np.einsum('nij,j->ni', W[p], B.off[n])
        out[c['name']] = ({n: W[n] @ B.R[n].T for n in B.names if not n.startswith('x_')}, P, dict(B.P), FPS, B)
    return out

def tips(B, s, f):
    """where the three joints of a finger and its tip are, at rest"""
    a = [B.P[f'{s}Hand{f}{i}'] for i in (1, 2, 3)]; v = B.V[B.main == f'{s}Hand{f}3']; way = unit(a[2] - a[1]); far = (v - a[2]) @ way
    return a + [v[far >= np.quantile(far, .85)].mean(0) if len(v) > 4 else a[2] + way * .02]

def match(B, rest, src=None):
    """C: his bones turned to point as the motion's rest pose does"""
    C = {n: np.eye(3) for n in B.names}; d = lambda P, a, b: P[b] - P[a]
    for s in SIDES:
        C[s + 'Arm'] = arc(d(B.P, s + 'Arm', s + 'ForeArm'), d(rest, s + 'Arm', s + 'ForeArm'))
        fr = lambda P, a, b: frame(d(P, a, b), d(P, s + 'HandIndex1', s + 'HandPinky1'))
        C[s + 'ForeArm'] = fr(rest, s + 'ForeArm', s + 'Hand') @ fr(B.P, s + 'ForeArm', s + 'Hand').T
        C[s + 'Hand'] = fr(rest, s + 'Hand', s + 'HandMiddle1') @ fr(B.P, s + 'Hand', s + 'HandMiddle1').T
        for f in FINGERS:
            ours = tips(B, s, f); theirs = tips(src, s, f) if src else [rest[f'{s}Hand{f}{i}'] for i in (1, 2, 3, 4)]
            for i in (1, 2, 3): C[f'{s}Hand{f}{i}'] = arc(C[s + 'Hand'] @ (ours[i] - ours[i - 1]), theirs[i] - theirs[i - 1]) @ C[s + 'Hand']
        C[s + 'UpLeg'] = arc(d(B.P, s + 'UpLeg', s + 'Leg'), d(rest, s + 'UpLeg', s + 'Leg')); C[s + 'Leg'] = arc(d(B.P, s + 'Leg', s + 'Foot'), d(rest, s + 'Leg', s + 'Foot'))
        flat = lambda P: d(P, s + 'Foot', s + 'ToeBase') * [1, 0, 1]; C[s + 'Foot'] = C[s + 'ToeBase'] = arc(flat(B.P), flat(rest))
    return C

def stay(at, fps):
    """a motion that wanders off comes back to where it began: each foot makes up for it only while it is in the air, so none slides"""
    N = len(at['Hips']); gone = (at['Hips'][-1] - at['Hips'][0]) * [1, 0, 1]; move = {}
    for s in SIDES:
        v = np.linalg.norm(np.gradient(at[s + 'Foot'], axis=0), axis=1) * fps; go = np.clip(v - .12, 0, None); move[s] = -np.cumsum(go)[:, None] / go.sum() * gone
    mid = soften((move['Left'] + move['Right']) / 2, 4.); mid = mid - mid[0] - (mid[-1] - mid[0] + gone) * np.linspace(0, 1, N)[:, None]
    out = {}
    for n, a in at.items(): out[n] = a + (move['Left'] if n in ('LeftFoot', 'LeftToeBase') else move['Right'] if n in ('RightFoot', 'RightToeBase') else mid)
    return out

def leg_to(B, W, P, s, t, fwd):
    h, kn, an = P[s + 'UpLeg'], P[s + 'Leg'], P[s + 'Foot']; l1 = np.linalg.norm(B.off[s + 'Leg']); l2 = np.linalg.norm(B.off[s + 'Foot'])
    D = np.clip(np.linalg.norm(t - h), abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4); e = unit(t - h); pole = (kn - (h + an) / 2) + .02 * fwd; pole = unit(pole - e * (pole @ e))
    a = (l1 * l1 - l2 * l2 + D * D) / (2 * D); knee = h + e * a + pole * np.sqrt(max(0, l1 * l1 - a * a))
    W[s + 'UpLeg'] = arc(kn - h, knee - h) @ W[s + 'UpLeg']; W[s + 'Leg'] = arc(an - kn, (h + e * D) - knee) @ W[s + 'Leg']

def close(B, W, k):
    """fingers less spread than in the recording (k = how much of it stays): spread wide they look cramped on our slimmer hands"""
    for s in SIDES:
        P = B.places(W, np.zeros(3)); across = unit(P[s + 'HandIndex1'] - P[s + 'HandPinky1']); mid = unit(P[s + 'HandMiddle2'] - P[s + 'HandMiddle1'])
        for f in ('Index', 'Ring', 'Pinky'):
            a = [f'{s}Hand{f}{i}' for i in (1, 2, 3)]; d = unit(P[a[1]] - P[a[0]]); off = (d - mid) @ across; R = arc(d, d - across * off * (1 - k))
            for n in a: W[n] = R @ W[n]

def put(B, source, opt):
    turn, at, rest, fps, src = source; N = len(at['Hips']); C = match(B, rest, src)
    if opt.get('stay'): at = stay(at, fps)
    if opt.get('drift'): gone = (at['Hips'][-1] - at['Hips'][0]) * [1, 0, 1]; at = {n: a - gone * np.linspace(0, 1, N)[:, None] for n, a in at.items()}          # a dance that ends a hand's width beside where it began: too little to see
    leg = lambda P: sum(np.linalg.norm(P['Left' + b] - P['Left' + a]) for a, b in (('UpLeg', 'Leg'), ('Leg', 'Foot')))
    k = leg(B.P) / leg(rest); wide = abs(B.P['LeftUpLeg'][0]) / abs(rest['LeftUpLeg'][0]); wide = k if opt.get('floor') or opt.get('even') else wide; scale = np.array([wide, k, k])
    hips = B.P['Hips'] + (at['Hips'] - rest['Hips']) * k; ankle = {}
    for s in SIDES: t = at[s + 'Foot'] * scale; t[:, 1] = B.P[s + 'Foot'][1] + (at[s + 'Foot'][:, 1] - rest[s + 'Foot'][1]) * k; ankle[s] = t
    drop = np.zeros(N)
    for s in SIDES:          # a leg can't get longer: where a foot is out of reach the hips sink a little, smoothly
        h = hips + turn['Hips'] @ B.off[s + 'UpLeg']; t = ankle[s]; r = .997 * (np.linalg.norm(B.off[s + 'Leg']) + np.linalg.norm(B.off[s + 'Foot'])); side = np.hypot(h[:, 0] - t[:, 0], h[:, 2] - t[:, 2])
        if not opt.get('floor'): drop = np.maximum(drop, h[:, 1] - (t[:, 1] + np.sqrt(np.maximum(r * r - side ** 2, 0))))
    drop = np.array([drop[max(0, i - 2):i + 3].max() for i in range(N)]); hips = hips - soften(drop[:, None], 1.5) * [0, 1, 0]; poses = []
    for f in range(N):
        W = {}
        for n in B.order: p = B.parent[n]; W[n] = turn[n][f] @ C[n] @ B.R[n] if n in turn else W[p] @ B.R[p].T @ B.R[n]
        close(B, W, opt.get('spread', .45))
        if not opt.get('lying'):
            P = B.places(W, hips[f])
            for s in SIDES: leg_to(B, W, P, s, ankle[s][f], turn['Hips'][f] @ [0, 0, 1.])
        poses.append((W, hips[f].copy()))
    low = np.array([B.low(W, h) for W, h in poses[::3]]); low = np.interp(np.arange(N), np.arange(0, N, 3), low)
    if opt.get('floor'):          # knees or back on the floor: nothing sinks in, nothing floats
        up = soften(-low[:, None], 3.); poses = [(W, h + [0, up[i, 0], 0]) for i, (W, h) in enumerate(poses)]
    print('   size %.3f, hips lowered %.3f, lowest skin %.3f to %.3f%s' % (k, drop.max(), low.min(), low.max(), ' (corrected)' if opt.get('floor') else '')); return poses

def turned(pose, yaw, shift): R = Q.from_euler('Y', yaw).as_matrix(); W, h = pose; return {n: R @ m for n, m in W.items()}, R @ h + shift
def between(B, a, b, k, lift=0, lying=False):
    """a pose on the way from a to b. The feet are led along the floor, lift = how high a foot that changes its place is taken"""
    la, lb = ({n: (np.eye(3) if B.parent[n] is None else W[B.parent[n]]).T @ W[n] for n in B.names} for W, _ in (a, b)); W = {}; mix = lambda m, n: m @ Q.from_rotvec(k * Q.from_matrix(m.T @ n).as_rotvec()).as_matrix()
    for n in B.order: m = mix(la[n], lb[n]); W[n] = m if B.parent[n] is None else W[B.parent[n]] @ m
    h = a[1] + (b[1] - a[1]) * k
    if lying: return W, h
    A, Z, P = B.places(*a), B.places(*b), B.places(W, h)
    for s in SIDES:
        f = s + 'Foot'; far = max(.7, min(1, np.linalg.norm((Z[f] - A[f])[[0, 2]]) / .3)); leg_to(B, W, P, s, A[f] + (Z[f] - A[f]) * k + np.array([0, lift * far * np.sin(np.pi * k), 0]), W['Hips'] @ [0, 0, 1.])
        for n in (f, s + 'ToeBase'): W[n] = mix(a[0][n], b[0][n])
    return W, h
def join(B, clips, name, opt):
    """a clip that ends as another one begins ("into"), or begins in the middle of one ("outof": [clip, second]): laid on its spot, with a soft bridge. So nobody has to move her between them"""
    J = opt.get('into') or opt.get('outof'); other, hold, sec, at = J['clip'], J.get('hold'), J['seconds'], int(round(J.get('at', 0) * FPS)); mine, goal = clips[name], clips[other][at]; edge = -1 if 'into' in opt else 0
    yaw = 0.; spot = lambda p: B.places(*p)[hold] if hold else sum(B.places(*p)[s + 'Foot'] for s in SIDES) / 2
    if J.get('turn'):
        names = ['Head', 'LeftArm', 'RightArm', 'LeftLeg', 'RightLeg']; A, Z = B.places(*mine[edge]), B.places(*goal); a, z = (np.stack([P[n] - P['Hips'] for n in names]) for P in (A, Z)); yaw = np.arctan2((a[:, 2] * z[:, 0] - a[:, 0] * z[:, 2]).sum(), (a[:, 0] * z[:, 0] + a[:, 2] * z[:, 2]).sum())
    mine = [turned(p, yaw, 0) for p in mine]; d = (spot(goal) - spot(mine[edge])) * [1, 0, 1]; mine = [(W, h + d) for W, h in mine]; n = int(round(sec * FPS)); ks = [float(smooth(i / n)) for i in range(1, n)]
    way = [between(B, mine[-1], goal, k, J.get('lift', 0)) for k in ks] + [goal] if edge else [goal] + [between(B, goal, mine[0], k, 0, opt.get('floor')) for k in ks]
    low = np.array([B.low(W, h) for W, h in way]); print('  ', name, 'joined with', other, 'turned %.0f degrees, lowest skin on the way %.3f' % (np.degrees(yaw), low.min()))
    if opt.get('floor'): up = soften(-low[:, None], 1.); way = [(W, h + [0, up[i, 0], 0]) for i, (W, h) in enumerate(way)]
    clips[name] = mine + way if edge else way + mine

def ahead(source):
    """somebody who sat down somewhere else, looking another way: he sits at the middle and looks ahead"""
    turn, at, rest, fps, src = source; f = turn['Hips'].mean(0) @ [0, 0, 1.]; R = Q.from_euler('Y', -np.arctan2(f[0], f[2])).as_matrix(); gone = at['Hips'][0] * [1, 0, 1]; return {n: R @ m for n, m in turn.items()}, {n: (p - gone) @ R.T for n, p in at.items()}, rest, fps, src
def like(B, clips, name, other):
    """a second motion for the same seat: as high, and on the same spot, so he can change from one to the other"""
    W, h = clips[other][0]; raise_one(B, clips, name, seat_of(B, W, h)); d = (h - clips[name][0][1]) * [1, 0, 1]; clips[name] = [(w, x + d) for w, x in clips[name]]
def ends(B, clips, name, opt):
    """a motion that was recorded with the arms already up: he lifts them first and lets them sink at the end"""
    J = opt['ends']; calm_, c = clips[J['like']][0][0], clips[name]; own = {}          # legs and hips as in the motion itself, only back, head and arms come from the other one: so his feet don't move
    for n in B.order: own[n] = c[0][0][n] if B.parent[n] is None or n.endswith(('UpLeg', 'Leg', 'Foot', 'ToeBase')) else own[B.parent[n]] @ calm_[B.parent[n]].T @ calm_[n]
    stand = (own, c[0][1]); ks = lambda sec: [float(smooth(i / round(sec * FPS))) for i in range(round(sec * FPS))]; loop = c[:-1] * J.get('times', 1) + [c[-1]]
    clips[name] = [between(B, stand, c[0], k, .03) for k in ks(J['up'])] + loop + [between(B, c[-1], stand, k, .03) for k in ks(J['down'])[1:]] + [stand]
def nudge(B, clips, name, opt):
    """a raised hand led a little lower or further out (meters, left is +x), the more the higher it is: [side, x, y, z, from which height on, where all of it]"""
    side, x, y, z, a, b = opt['nudge']; H = side + 'Hand'
    for W, h in clips[name]:
        P = B.places(W, h); w = float(smooth((P[H][1] - P['Hips'][1] - a) / (b - a)))
        if w > .001: own = W[H].copy(); two(B, W, P, side + 'Arm', side + 'ForeArm', H, P[H] + np.array([x, y, z]) * w); W.update({n: own @ W[H].T @ m if n == H else m for n, m in W.items()})
def calm(clips, name, opt):
    """more standing still between two rounds: the quiet end of the recording, slowly back and forth"""
    c = clips[name]; J = opt['calm']; n = int(J['seconds'] * FPS); far = J['from'] * FPS; at = lambda i: len(c) - 1 - (len(c) - 1 - far) * (1 - np.cos(2 * np.pi * J['times'] * i / n)) / 2; B = J['body']; out = []
    for i in range(1, n): x = at(i); a = min(int(x), len(c) - 2); out.append(between(B, c[a], c[a + 1], x - a, 0, True))
    clips[name] = c + out
def unturn(B, clips, name):
    """a turn on the spot: the turning itself is taken out of his hips and written down, the game turns the whole person by it (`TURNS` in js/data/townMotions.js)"""
    c = clips[name]; y = np.unwrap([np.arctan2(f[0], f[2]) for f in ((W['Hips'] @ B.R['Hips'].T) @ [0, 0, 1.] for W, _ in c)]); y = soften((y - y[0])[:, None], 2.)[:, 0]; y = y - y[0]; c = [turned(p, -a, 0) for p, a in zip(c, y)]; n = len(c) - 1; a, z = c[0][1] * [1, 0, 1], c[-1][1] * [1, 0, 1]; clips[name] = [(W, h - a - (z - a) * i / n) for i, (W, h) in enumerate(c)]          # he ends on the spot where he began
    k = np.maximum.accumulate(np.clip(y / y[-1], 0, 1)); print('   TURNS %s: degrees %.1f, seconds %.3f, part: %s' % (name, np.degrees(y[-1]), (len(c) - 1) / FPS, json.dumps([round(float(v), 3) for v in np.interp(np.linspace(0, len(k) - 1, 13), np.arange(len(k)), k)])))

def seal(B, clips, info, n=9):
    """the last few millimeters between two clips, spread over a third of a second"""
    for name in clips:
        if info[name].get('loop'):
            c = clips[name]
            for i in range(n): c[-1 - i] = between(B, c[0], c[-1 - i], float(smooth(i / n)), 0, True)
        J = info[name].get('into') or info[name].get('outof')
        if not J: continue
        if J['clip'] not in clips: continue
        goal = clips[J['clip']][int(round(J.get('at', 0) * FPS))]; c = clips[name]; end = 'into' in info[name]
        for i in range(n): k = -1 - i if end else i; c[k] = between(B, goal, c[k], float(smooth(i / n)), 0, True)

def cut_ends(clips, info):          # "last": the second where a clip stops, when its recording ends with a jerk
    for n in clips:
        if 'last' in info[n]: clips[n] = clips[n][:int(round(info[n]['last'] * FPS)) + 1]
def finish_one(B, name, poses, opt):
    if name == 'Dance' and B.skirted: modest(B, name, poses)
    if not opt.get('floor') and not opt.get('lying'): feet_up(B, name, poses)
    fingers(B, name, poses)
    if name == 'GetUp': B.skirted = False          # lying down a skirt says nothing about where her legs are
    if opt.get('hands'): arms_out(B, name, poses)
    tips_up(B, name, poses); return name, poses
def finish(B, clips, info):
    """what every clip gets at the very end, its bridges too: our fingers, arms out of the legs, fingers out of the floor"""
    with get_context('fork').Pool(os.cpu_count()) as pool: clips.update(pool.starmap(finish_one, [(B, name, poses, info[name]) for name, poses in clips.items()], chunksize=1))
    seal(B, clips, info)

def write(B, body, clips, out):
    """bones and clips only, turns as 16 bit, bones that never move as one key"""
    b = open(body, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; src = json.loads(b[20:20 + n]); joints = src['skins'][0]['joints']; up = {c: i for i, x in enumerate(src['nodes']) for c in x.get('children', [])}
    keep = list(joints); top = up.get(joints[B.names.index('Hips')])
    while top is not None: keep.insert(0, top); top = up.get(top)
    num = {o: i for i, o in enumerate(keep)}; nodes = []
    for o in keep: x = {a: v for a, v in src['nodes'][o].items() if a in ('name', 'translation', 'rotation', 'scale')}; kids = [num[c] for c in src['nodes'][o].get('children', []) if c in num]; nodes.append({**x, **({'children': kids} if kids else {})})
    bin_ = bytearray(); views, acc = [], []
    def add(a, comp, kind, norm=False, lim=False):
        while len(bin_) % 4: bin_.append(0)
        views.append(dict(buffer=0, byteOffset=len(bin_), byteLength=a.nbytes)); bin_.extend(a.tobytes()); e = dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=kind)
        if norm: e['normalized'] = True
        if lim: e.update(min=[float(a.min())], max=[float(a.max())])
        acc.append(e); return len(acc) - 1
    anim = []; hinv = np.linalg.inv(B.above)
    for name, poses in clips.items():
        N = len(poses); T = add((np.arange(N) / FPS).astype('<f4'), 5126, 'SCALAR', lim=True); T1 = add(np.zeros(1, '<f4'), 5126, 'SCALAR', lim=True); ch, sm = [], []
        def track(bone, path, a, t): sm.append(dict(input=t, output=a, interpolation='LINEAR')); ch.append(dict(sampler=len(sm) - 1, target=dict(node=num[joints[B.names.index(bone)]], path=path)))
        for bn in B.names:
            if bn.startswith('x_') or any(f in bn for f in FINGERS): continue          # hair and rope hang by themselves, fingers: js/looks/handPose.js
            q = Q.from_matrix([(B.above[:3, :3] if B.parent[bn] is None else W[B.parent[bn]]).T @ W[bn] for W, _ in poses]).as_quat()
            for i in range(1, N):
                if q[i] @ q[i - 1] < 0: q[i] = -q[i]
            still = np.abs(q - q[0]).max() < 6e-4; track(bn, 'rotation', add(np.round((q[:1] if still else q) * 32767).astype('<i2'), 5122, 'VEC4', True), T1 if still else T)
        h = np.stack([h for _, h in poses]) @ hinv[:3, :3].T + hinv[:3, 3]; track('Hips', 'translation', add(h.astype('<f4'), 5126, 'VEC3'), T); anim.append(dict(name=name, channels=ch, samplers=sm))
    while len(bin_) % 4: bin_.append(0)
    roots = [i for i, o in enumerate(keep) if up.get(o) not in num]; j = json.dumps(dict(asset=dict(version='2.0', generator='tidefall motions.py'), scene=0, scenes=[dict(nodes=roots)], nodes=nodes, animations=anim, accessors=acc, bufferViews=views, buffers=[dict(byteLength=len(bin_))]), separators=(',', ':')).encode()
    j += b' ' * (-len(j) % 4); open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(bin_)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(bin_), b'BIN\0') + bytes(bin_)); print(out, '%.2f MB' % (Path(out).stat().st_size / 1e6))

def keep_rest(old, new):
    """only some clips were made again: the others stay in the file as they are"""
    def read(p): b = open(p, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; return json.loads(b[20:20 + n]), b[28 + n:]
    (a, raw), (j, mine) = read(old), read(new); names = [x['name'] for x in j['animations']]; data = bytearray(mine[:j['buffers'][0]['byteLength']])
    if [x.get('name') for x in a['nodes']] != [x.get('name') for x in j['nodes']]: raise SystemExit('another body in ' + str(old))
    for x in a['animations']:
        if x['name'] in names: continue
        got = {}
        def take(i):
            if i not in got:
                acc = dict(a['accessors'][i]); v = a['bufferViews'][acc['bufferView']]
                while len(data) % 4: data.append(0)
                j['bufferViews'].append(dict(buffer=0, byteOffset=len(data), byteLength=v['byteLength'])); data.extend(raw[v['byteOffset']:v['byteOffset'] + v['byteLength']]); acc['bufferView'] = len(j['bufferViews']) - 1; j['accessors'].append(acc); got[i] = len(j['accessors']) - 1
            return got[i]
        j['animations'].append({**x, 'samplers': [{**q, 'input': take(q['input']), 'output': take(q['output'])} for q in x['samplers']]})
    while len(data) % 4: data.append(0)
    j['buffers'] = [dict(byteLength=len(data))]; t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); open(new, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(data)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(data), b'BIN\0') + bytes(data)); print('kept from before:', ', '.join(x['name'] for x in a['animations'] if x['name'] not in names))

def body_of(moves): return REPO / json.load(open(HERE / 'motions_bodies.json'))[Path(moves).stem]
def main(folder, body, out, only=None):
    info = json.load(open(HERE / 'motions.json')); first = [n for n in info if info[n].get('set', 1) == 1]; second = [n for n in info if n not in first]; base = Path(out).name == 'moves.glb'
    if not only and not base: made = make(folder, body, out, first); make(folder, body, Path(out).with_name(Path(out).stem + '_2.glb'), second); return made
    return make(folder, body, out, second if only == '@2' else only.split(',') if only else list(info), base)
def make(folder, body, out, only, base=False):
    who = json.load(open(HERE / 'motions_people.json')).get(Path(body).stem, {})          # villagers: which pieces count as body, how high their seats are
    if packed(body): import tempfile; file = os.path.join(tempfile.mkdtemp(), Path(body).name); plain(body, file, who.get('wear')); body = file
    B = Dressed(body); clips = {}; info = json.load(open(HERE / 'motions.json'))
    if str(folder).endswith('.glb'):          # from a person who has them already
        own = Path(body).resolve() == body_of(folder).resolve()
        for name, source in read_moves(folder, body_of(folder)).items():
            if name not in info or name not in only: continue          # a motion that was thrown out
            print(name); clips[name] = [({n: source[0][n][i] @ B.R[n] if n in source[0] else None for n in B.order}, source[1]['Hips'][i]) for i in range(len(source[1]['Hips']))] if own else put(B, source, {**info[name], 'stay': False, 'drift': False, 'spread': 1})
            for W, _ in clips[name]:
                for n in B.order: W[n] = W[B.parent[n]] @ B.R[B.parent[n]].T @ B.R[n] if W[n] is None else W[n]
        cut_ends(clips, info)
        if who.get('seat') and 'SitIdle' in clips: raise_seat(B, clips, who['seat'])
        for name in clips:
            if who.get('seat') and 'like' in info[name]: raise_one(B, clips, name, who['seat'], lap=True)
        finish(B, clips, info); write(B, body, clips, out); return B, clips
    files = {re.sub(r'^[0-9a-f]{8}-', '', f.stem).replace(' ', '_'): f for f in Path(folder).glob('*.fbx')}
    for name, opt in info.items():
        if name not in only: continue
        print(name)
        if 'from' in opt: source = read_own(REPO / opt['from'], REPO / opt['body'])
        else: source = (*read_fbx(str(files[opt['file']])), None)
        turn, at, rest, fps, src = source
        if 'cut' in opt:
            a, b = (int(round(x * fps)) for x in opt['cut']); turn = {n: v[a:b + 1] for n, v in turn.items()}; at = {n: v[a:b + 1] for n, v in at.items()}
        source = (turn, at, rest, fps, src); clips[name] = put(B, ahead(source) if 'like' in opt else source, opt)
    for name in list(clips):
        opt = info[name]
        if opt.get('center'): m = np.mean([h for _, h in clips[name]], 0) * [1, 0, 1]; clips[name] = [(W, h - m) for W, h in clips[name]]; print('   moved to the middle by', np.round(-m, 2))          # he works half a step ahead of his own spot
        if opt.get('turns'): unturn(B, clips, name)
        if 'calm' in opt: calm(clips, name, {'calm': {**opt['calm'], 'body': B}})
        if 'like' in opt:          # the clip it has to fit may be one that was made before
            both = {**clips, **({} if opt['like'] in clips else {opt['like']: old_clip(B, opt['like'])})}; like(B, both, name, opt['like']); clips[name] = both[name]
        if 'nudge' in opt: nudge(B, clips, name, opt)
        if 'ends' in opt: ends(B, clips, name, opt)
    for name in clips:
        if 'seconds' in (info[name].get('into') or info[name].get('outof') or {}): join(B, clips, name, info[name])
    if not base: cut_ends(clips, info); finish(B, clips, info)
    write(B, body, clips, out); return B, clips
def old_clip(B, name):
    turn, at, *_ = read_moves(HERE / 'moves.glb' if (HERE / 'moves.glb').exists() else HERE / 'moves.before.glb', body_of('moves.glb'))[name]; out = []
    for i in range(len(at['Hips'])):
        W = {}
        for n in B.order: W[n] = turn[n][i] @ B.R[n] if n in turn else W[B.parent[n]] @ B.R[B.parent[n]].T @ B.R[n]
        out.append((W, at['Hips'][i]))
    return out

if __name__ == '__main__':
    out = Path(sys.argv[3]); was = out.with_suffix('.before.glb')
    if len(sys.argv) > 4 and out.exists(): out.rename(was)
    main(*sys.argv[1:5])
    if was.exists(): keep_rest(was, out); was.unlink()
