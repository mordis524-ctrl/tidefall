"""A weapon in each hand: ready, run, a right swing, a left swing and one with both, for every body that may do it.

python3 tools/blender-heroes/rig/dualwield.py [body ...] [--raw <folder with the raw models>]
Writes assets/models/dual/<body>.glb: bones and clips only (DualIdle, DualRun, DualRight, DualLeft, DualBoth), played by
js/looks/dualWield.js. The Dawnguard needs --raw, his skirt is worked out again (twohand_cloth.py).
The poses are in dualwield_moves.py. Each arm is bent by body.py: a hand's place and where its blade points."""
import sys
import numpy as np
from scipy.interpolate import PchipInterpolator, CubicSpline
from twohands import Holder, load, own_run, write, CORE, ROOT, BODIES
from body import Body, about, RAD
import dualwield_moves as moves


class Pair(Holder):
    """a body with a weapon in each hand: the arms are free of each other"""
    flow = True
    _arm = Body._arm

    def movie(self, keys, seconds, loop=False, wave=None, fps=60):
        cur = {}; T = []; K = []
        for t, ch in keys: cur = {**cur, **ch}; T.append(t); K.append(cur)
        N = int(round(seconds * fps)) + 1; at = np.arange(N) / fps; num = [n for n in K[0] if n not in ('Lf', 'Rf')]; tr = {}; self.twist = dict(Left=[], Right=[])
        for n in num:
            a = np.array([np.atleast_1d(np.array(k[n], float)) for k in K])
            tr[n] = np.repeat(a, N, 0) if len(T) == 1 else CubicSpline(T, a, bc_type='periodic')(at) if loop else PchipInterpolator(T, a)(np.minimum(at, T[-1]))
        rot = {n: [] for n in self.names}; hips = []
        for i, t in enumerate(at):
            k = {n: (tr[n][i] if tr[n].shape[1] > 1 else float(tr[n][i, 0])) for n in num}; k['Lf'], k['Rf'] = K[0]['Lf'], K[0]['Rf']
            for n, d in (wave(t) if wave else {}).items(): k[n] = np.array(k[n]) + d
            r, h = self.solve(k); hips.append(h)
            for n in self.names: rot[n].append(r[n])
        return dict(rot={n: np.array(v) for n, v in rot.items()}, hips=np.array(hips), n=N, fps=fps, twist=self.twist)

    def dash(self, clip, back, k, style):
        """the body's own run, both weapons carried low and pumping against the legs"""
        c = dict(rot={j: v.copy() for j, v in clip['rot'].items()}, n=clip['n'])
        top = back(np.eye(3), np.zeros(3))[0].T; K = back(np.eye(3), np.array([0, 1., 0]))[1] - back(np.eye(3), np.zeros(3))[1]; per = np.linalg.norm(K); up = K / per; zero = back(np.eye(3), np.zeros(3))[1] @ up
        c['rot']['Hips'] = np.array([top @ m for m in clip['rot']['Hips']]); hips = np.tile(self.p['Hips'], (c['n'], 1)); hips[:, 1] = (clip['hips'] @ up - zero) / per; c['hips'] = hips
        c['rot']['Spine1'] = np.array([m @ about(m.T @ (self.R['Spine1'].T @ np.array([0, 1., 0])), moves.TWIST * RAD * np.cos(2 * np.pi * (f / (c['n'] - 1) - .06))) for f, m in enumerate(c['rot']['Spine1'])])
        for side in ('R', 'L'): c = self.carry(c, side, moves.pump(side, style))
        return dict(c, fps=30, twist=self.twist)


def make(key, raw=None):
    names, parent, rest, P, full, back, k = load(key); body = [n for n in names if n in CORE or 'Hand' in n and not n.endswith('4')]
    B = Pair(body, {n: parent[n] for n in body}, rest, P); B.grips(BODIES[key].get('spot'), BODIES[key].get('flip')); clips = {}; style = moves.STYLES[key]
    for name, m in moves.build(style).items():
        clips[name] = B.movie(m['keys'], m['seconds'], m.get('loop'), m.get('wave'), m.get('fps', 60)); clips[name]['step'] = m.get('step', 1)
        print(f'{key:14} {name:10} forearms turned', {s: (min(a), max(a)) for s, a in B.twist.items()})
    clips['DualRun'] = B.dash(own_run(key, names, parent, rest, back, k), back, k, style); clips['DualRun']['step'] = 1
    if BODIES[key].get('robe') and raw: import twohand_cloth; twohand_cloth.bake(BODIES[key]['robe'], raw, clips)
    for cl in clips.values():
        hr, hp = zip(*[back(R, p) for R, p in zip(cl['rot']['Hips'], cl['hips'])]); cl['rot']['Hips'] = np.array(hr); cl['hips'] = np.array(hp); cl['roll'] = np.zeros(1)
    write(ROOT / f'assets/models/dual/{key}.glb', full, names, clips, B)


if __name__ == '__main__':
    a = sys.argv[1:]; raw = a[a.index('--raw') + 1] if '--raw' in a else None
    for key in [x for x in a if x in moves.STYLES] or list(moves.STYLES): make(key, raw)
