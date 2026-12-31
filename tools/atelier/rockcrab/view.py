"""Pictures of poses without the game: python3 view.py <RockCrab.blend> <out.jpg> clip:second[:side] ...   side = f(ront), b(ack), s(ide)"""
import sys
import numpy as np, bpy
from shape import shape
from rig import *
import moves
from pics import scene, shot, sheet
def load(src):
    out, J = shape(src); tips = {}
    for l in LEGS: me = out[f'Leg_{l}_Foot'].data; v = np.array([p.co[:] for p in me.vertices]); tips[l] = v[v[:, 2].argmin()]
    return out, Rig({k: np.array(v) for k, v in J.items()}, tips)
if __name__ == '__main__':
    out, rig = load(sys.argv[1]); scene(); rest = {k: np.array([p.co[:] for p in o.data.vertices]) for k, o in out.items()}; names = []
    for i, a in enumerate(sys.argv[3:]):
        c, t, *s = a.split(':'); T, f, _ = moves.ALL[c](rig); p, F = f(float(t)); R, L, P = rig.solve(p, F); low = {}
        for k, o in out.items(): b = WEARS[k]; v = (rest[k] - rig.J[b]) @ R[b].T + P[b]; o.data.vertices.foreach_set('co', v.ravel()); o.data.update(); low[k] = v[:, 2].min()
        print(a, 'big hand low', round(low['ClawBig_Hand'], 2), 'small', round(low['ClawSmall_Hand'], 2), 'toes', round(min(low[f'Leg_{l}_Foot'] for l in LEGS), 2), 'missed by', round(max(rig.reach.values()), 2))
        names.append(shot(f'v{i}', dict(f=(3, -10, 3.2), b=(-2.5, 9, 3.4), s=(9.5, -1, 2.6))[s[0] if s else 'f'], (0, 0, 1.5)))
    sheet(names, sys.argv[2], 3)
