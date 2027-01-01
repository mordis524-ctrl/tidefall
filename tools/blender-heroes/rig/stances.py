"""How the Rogue and the Warrior STAND: python3 tools/blender-heroes/rig/stances.py [--raw <folder with warrior_dawnguard.glb>] [body ...]

Puts new standing clips into the finished files, everything else in them stays: Idle (one weapon), IdleBig (the Warrior's very
big swords) in assets/models/hero_*.glb and DualIdle (one in each hand) in assets/models/dual/*.glb.
RUN IT LAST, after build.py, dualwield.py and wrists.py. The Warrior's skirt hangs from his legs, so he needs --raw.

What the owner saw (Dec 25): "weirdly bent". The elbows were winged out behind them, the fists parked at the belt, both knees in a half squat.
The rules, from game animators and motion capture (docs/research/18-how-heroes-stand.md):
  arms hang from the shoulder and stay clear of the body, elbows soft (15 to 40 degrees), never behind the back
  the forearm carries the weapon, the wrist stays straight
  one leg carries the weight and is nearly straight, the other is soft, its foot turned out; the knees stay in line between hip and ankle
  (Lk, Rk = where each knee points): pushed out they make bow legs (the owner, Dec 25, 12:32 am); hips and shoulders tilt against each other
  nothing is the same left and right; from above both weapons lie outside the body"""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q
from twohands import load, CORE, ROOT, BODIES
from dualwield import Pair
from body import FIST
from glb import mat_quat
M = ROOT / 'assets/models'
S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
EASY = dict(Thumb=(0, 10, 8), Index=(14, 18, 12), Middle=(20, 22, 14), Ring=(25, 25, 16), Pinky=(29, 27, 18), spread=8)      # an empty hand at rest
BEND = 18                                    # the wrist may bend this far for the blade


def breathe(per, k=1., arms=1.):
    """a slow breath and the weight drifting, so nobody is a statue"""
    return lambda t: dict(hip=(.008 * k * S(t, per), -.003 + .004 * k * S(t, per / 2, .1), .004 * k * S(t, per, .2)), hipR=(.8 * k * S(t, per, .1), 0, .6 * k * S(t, per)), spine=(-.7 * k * S(t, per, .1), 1.3 * S(t, per / 2, .2), -.7 * k * S(t, per)),
                          Lsh=(1.6 * S(t, per / 2, .2), 0), Rsh=(1.6 * S(t, per / 2, .2), 0), Lh=(.006 * arms * S(t, per, .3), .012 * arms * S(t, per / 2, .3), .012 * arms * S(t, per, .1)), Rh=(.006 * arms * S(t, per, .55), .012 * arms * S(t, per / 2, .36), .012 * arms * S(t, per, .6)))


def look(first, *turns, seconds):
    keys = [(0, first)]
    for t, h in turns: keys.append((t, dict(head=h)))
    return keys + [(seconds, dict(head=first['head']))]


Zr, Zd = -.054, -.060
# THE WARRIOR, one sword: tall and calm, weight on his right leg, the sword hangs from a loose arm, point ahead of him and low
WAR = dict(hip=(-.028, -.016, 0), hipR=(-14, 0, -2.5), spine=(9, -1, 4), head=(3, 2, -1), Lsh=(0, -2), Rsh=(-2, 0), frame=0, knee=6, bend=BEND,
           Rh=(.62, -.90, .10), Re=(.55, -.1, -1), Rb=(.36, -.50, .79), Rf=FIST, Lh=(.58, -.92, .06), Le=(.6, -.1, -1), Lb=(-.30, .05, .95), Lf=EASY,
           Lt=(.140, 0, Zd + .12), Rt=(.125, 0, Zd - .06), Ly=(14, 0), Ry=(20, 0), Lk=0, Rk=4)
# a very big sword: the same calm body, the arm a little wider so guard and leg stay apart, the tip just above the ground beside him.
# (Over the shoulder was tried on Dec 25: a wide guard ends up in his face.)
BIG = dict(WAR, hipR=(-10, 0, -3), spine=(6, -2, 5), Rsh=(-3, 0), Rh=(.76, -.84, .06), Re=(.5, 0, -1), Rb=(.62, -.36, .70), Rt=(.150, 0, Zd - .08), Ry=(30, 0))
# the Gladiator, one in each hand: arms open like a gate, points low and outward
GLAD = dict(WAR, hip=(-.010, -.030, 0), hipR=(-12, 1, -1), spine=(8, 0, 2), Rh=(.80, -.80, .08), Rb=(.44, -.42, .79), Lh=(.76, -.76, .22), Le=(.55, -.2, -1), Lb=(.34, -.24, .91), Lf=FIST, Lt=(.170, 0, Zd + .14), Rt=(.165, 0, Zd - .10), Ry=(30, 0))
# THE ROGUE: light, side on, front knee soft, blades low and open. The front one leads, the back one waits
ROG = dict(hip=(-.020, -.006, -.010), hipR=(-20, 1, -2.5), spine=(9, 2, 4), head=(2, 2, 0), Lsh=(0, 4), Rsh=(-1, -4), frame=0, knee=6, bend=BEND,
           Lh=(.70, -.80, .36), Le=(.6, -.3, -1), Lb=(.16, -.02, .98), Lf=FIST, Rh=(.80, -.88, .00), Re=(.55, -.1, -1), Rb=(.42, -.36, .83), Rf=FIST,
           Lt=(.075, 0, Zr + .10), Rt=(.085, 0, Zr - .05), Ly=(6, 0), Ry=(20, 0), Lk=-2, Rk=2)
# THE WARRIOR SEEN FROM BEHIND (heroSolar, Dec 25): the same calm man, but alive. His weight goes slowly from the right leg to the left and
# back, hips and shoulders tilt against each other. The sword hangs from a loose arm: tip low, a little ahead and a little out, clear of the skirt
# (first version: straight out to his side. The owner, Dec 25, 8:35 pm: "he's holding his sword really weird". Second: a straight arm, the blade off to the
# side at an angle: "still looks kind of weird and gimpy", 9:37 pm). Third: a low guard. The elbow is bent, the fist in front of his hip, the blade lies ahead in one
# line with the forearm; the feet stand apart, the right shoulder a little back, the free hand half closed
HALF = dict(Thumb=(4, 24, 18), Index=(34, 48, 34), Middle=(38, 50, 36), Ring=(42, 52, 38), Pinky=(46, 52, 38), spread=14)
SOL = dict(WAR, bend=26, hip=(-.034, -.034, 0), hipR=(-16, 1, -3.0), spine=(7, 2, 4.6), head=(9, 1, -1.5), Rsh=(0, -4), Rh=(.66, -.78, .30), Re=(.40, -.1, -1), Rb=(.24, -.30, .92), Lh=(.58, -.84, .20), Le=(.45, -.1, -1), Lb=(-.35, .10, .93), Lf=HALF, Lt=(.170, 0, Zd + .19), Rt=(.170, 0, Zd - .13), Ly=(12, 0), Ry=(34, 0))
SOL_B = dict(hip=(.020, -.044, .008), hipR=(-11, 2, 2.0), spine=(3, 2, -2.6), Rh=(.68, -.75, .36), Lh=(.56, -.82, .16), Lsh=(1, -2), Rsh=(-1, 0))
SOL_BIG = dict(SOL, Rsh=(-3, 0), Rh=(.80, -.80, .12), Re=(.6, 0, -1), Rb=(.36, -.52, .77), Rt=(.180, 0, Zd - .14), Ry=(36, 0))


def shift(a, b, seconds):
    k = seconds / 7; back = {n: a[n] for n in b}
    return [(0, a), (1.7 * k, dict(head=(15, 2, -1))), (3.5 * k, dict(b, head=(9, 2, 1))), (5.0 * k, dict(head=(-9, 1, 1))), (seconds, dict(back, head=a['head']))]


def deep(per, arms=1.):
    """a breath you can see from ten meters: chest and shoulders rise, the arms follow a moment later"""
    return lambda t: dict(hip=(0, .005 * S(t, per / 2, .12), 0), hipR=(1.2 * S(t, per, .1), 0, 0), spine=(-1.0 * S(t, per, .1), 2.4 * S(t, per / 2, .2), 0), head=(0, -1.0 * S(t, per / 2, .27), 0), Lsh=(3.0 * S(t, per / 2, .2), 1.5 * S(t, per / 2, .3)), Rsh=(2.6 * S(t, per / 2, .22), 1.2 * S(t, per / 2, .3)),
                          Lh=(.012 * arms * S(t, per / 2, .33), .016 * arms * S(t, per / 2, .33), .022 * arms * S(t, per, .2)), Rh=(.010 * arms * S(t, per / 2, .38), .014 * arms * S(t, per / 2, .38), .016 * arms * S(t, per, .65)), Rb=(.03 * S(t, per / 2, .45), .035 * S(t, per, .4), 0))


STANCES = {
    'heroNolan': [('dual/heroNolan.glb', 'DualIdle', shift(GLAD, dict(hip=(.024, -.040, .006), hipR=(-7, 2, 2), spine=(4, 2, -2)), 6), 6, deep(6))],
    'heroNolan2': [('dual/heroNolan2.glb', 'DualIdle', shift(GLAD, dict(hip=(.024, -.040, .006), hipR=(-7, 2, 2), spine=(4, 2, -2)), 6), 6, deep(6))],
    'heroSolar': [('hero_solar.glb', 'Idle', shift(SOL, SOL_B, 7), 7, deep(7)), ('hero_solar.glb', 'IdleBig', shift(SOL_BIG, dict(SOL_B, Rh=(.80, -.79, .16)), 7), 7, deep(7, .7)),
                  ('dual/heroSolar.glb', 'DualIdle', shift(GLAD, dict(hip=(.024, -.040, .006), hipR=(-7, 2, 2), spine=(4, 2, -2)), 6), 6, deep(6))],
    'heroDawnguard': [('hero_dawnguard.glb', 'Idle', look(WAR, (1.8, (3, 2, -1)), (2.6, (18, 1, 0)), (3.6, (16, 1, 0)), (4.6, (-8, 2, -1)), seconds=6), 6, breathe(6)),
                      ('hero_dawnguard.glb', 'IdleBig', look(BIG, (1.8, (3, 2, -1)), (2.6, (18, 1, 0)), (3.6, (16, 1, 0)), (4.6, (-8, 2, -1)), seconds=6), 6, breathe(6, arms=.7)),
                      ('dual/heroDawnguard.glb', 'DualIdle', look(GLAD, (1.7, (3, 2, -1)), (2.4, (16, 1, 0)), (3.2, (14, 1, 0)), seconds=5), 5, breathe(5))],
    'heroRogue': [('hero_rogue.glb', 'Idle', look(ROG, (1.9, (2, 2, 0)), (2.3, (22, 1, 0)), (3.0, (20, 1, 0)), seconds=4.4), 4.4, breathe(4.4, 1.3, 1.3)),
                  ('dual/heroRogue.glb', 'DualIdle', look(ROG, (1.9, (2, 2, 0)), (2.3, (22, 1, 0)), (3.0, (20, 1, 0)), seconds=4.4), 4.4, breathe(4.4, 1.3, 1.3))]}


def put(path, name, clip, full):
    """swap one clip of a finished file (or add it) and leave out what nobody uses any more"""
    b = Path(path).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); old = b[28 + n:]; node = {x.get('name'): i for i, x in enumerate(g['nodes'])}; fresh = []

    def acc(a, kind, ct, **more):
        g['bufferViews'].append(dict(buffer=0, byteOffset=0, byteLength=a.nbytes)); fresh.append((len(g['bufferViews']) - 1, a.tobytes())); g['accessors'].append(dict(bufferView=len(g['bufferViews']) - 1, count=len(a), type=kind, componentType=ct, **more)); return len(g['accessors']) - 1
    keep = np.unique(np.r_[np.arange(0, clip['n'], clip.get('every', 4)), clip['n'] - 1]); t = (keep / clip['fps']).astype('<f4')[:, None]; time = acc(t, 'SCALAR', 5126, min=[0.], max=[float(t[-1, 0])]); still = acc(np.zeros((1, 1), '<f4'), 'SCALAR', 5126, min=[0.], max=[0.]); an = dict(name=name, channels=[], samplers=[])

    def chan(bone, what, a, kind, ct, eps, **more):
        flat = np.ptp(a.astype(float), axis=0).max() <= eps; an['samplers'].append(dict(input=still if flat else time, output=acc(a[:1] if flat else a, kind, ct, **more))); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=node[full[bone]], path=what)))
    for bone, r in clip['rot'].items(): chan(bone, 'rotation', np.round(mat_quat(r)[keep] * 32767).astype('<i2'), 'VEC4', 5122, 3, normalized=True)
    chan('Hips', 'translation', clip['hips'][keep].astype('<f4'), 'VEC3', 5126, 1e-5)
    at = next((i for i, a in enumerate(g['animations']) if a['name'] == name), len(g['animations'])); g['animations'][at:at + 1] = [an]
    # pack
    used = {s[k] for a in g['animations'] for s in a['samplers'] for k in ('input', 'output')} | {q['indices'] for m in g.get('meshes', []) for q in m['primitives']} | {v for m in g.get('meshes', []) for q in m['primitives'] for v in q['attributes'].values()} | {k['inverseBindMatrices'] for k in g.get('skins', [])}
    A = {o: i for i, o in enumerate(sorted(used))}; V = {o: i for i, o in enumerate(sorted({g['accessors'][a]['bufferView'] for a in used} | {i['bufferView'] for i in g.get('images', [])}))}; new = dict(fresh); data = bytearray(); views = []
    for o in V:
        v = g['bufferViews'][o]; raw = new.get(o) or old[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; data.extend(bytes(-len(data) % 4)); views.append({**v, 'byteOffset': len(data)}); data.extend(raw)
    g['accessors'] = [{**g['accessors'][o], 'bufferView': V[g['accessors'][o]['bufferView']]} for o in A]; g['bufferViews'] = views
    for i in g.get('images', []): i['bufferView'] = V[i['bufferView']]
    for a in g['animations']:
        for s in a['samplers']: s['input'], s['output'] = A[s['input']], A[s['output']]
    for m in g.get('meshes', []):
        for q in m['primitives']: q['indices'] = A[q['indices']]; q['attributes'] = {k: A[v] for k, v in q['attributes'].items()}
    for k in g.get('skins', []): k['inverseBindMatrices'] = A[k['inverseBindMatrices']]
    data.extend(bytes(-len(data) % 4)); g['buffers'] = [dict(byteLength=len(data))]; js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    Path(path).write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(data), len(js), b'JSON') + js + struct.pack('<I4s', len(data), b'BIN\0') + data); print(Path(path).relative_to(M), name, len(b), '->', Path(path).stat().st_size)


def tell(B, clip, name):
    """elbows and knees in degrees: 0 = straight"""
    k = {n: v[0] for n, v in clip['rot'].items()}; W = {}; p = {}
    for n in B.names: q = B.parent[n]; W[n] = k[n] if not q else W[q] @ k[n]; p[n] = clip['hips'][0] if not q else p[q] + W[q] @ B.off[n]
    bend = lambda a, b, c: np.degrees(np.arccos(np.clip(np.dot(p[b] - p[a], p[c] - p[b]) / np.linalg.norm(p[b] - p[a]) / np.linalg.norm(p[c] - p[b]), -1, 1)))
    print(f'  {name:9}', *[f'{s[0]} elbow {bend(s + "Arm", s + "ForeArm", s + "Hand"):.0f} knee {bend(s + "UpLeg", s + "Leg", s + "Foot"):.0f}' for s in ('Right', 'Left')])


def make(key, raw=None):
    names, parent, rest, P, full, back, k = load(key); body = [n for n in names if n in CORE or 'Hand' in n and not n.endswith('4')]; B = Pair(body, {n: parent[n] for n in body}, rest, P); B.grips(BODIES[key].get('spot'), BODIES[key].get('flip')); clips = {}
    for file, name, keys, seconds, wave in STANCES[key]: clips[name] = B.movie(keys, seconds, True, wave); tell(B, clips[name], name)
    if BODIES[key].get('robe') and raw: import twohand_cloth; twohand_cloth.bake(BODIES[key]['robe'], raw, clips)
    for file, name, *_ in STANCES[key]:
        c = clips[name]; h = [back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; c['rot']['Hips'] = np.array([a for a, _ in h]); c['hips'] = np.array([a for _, a in h]); put(M / file, name, c, full)


if __name__ == '__main__':
    a = sys.argv[1:]; raw = a[a.index('--raw') + 1] if '--raw' in a else None
    for key in [x for x in a if x in STANCES] or STANCES: make(key, raw)
