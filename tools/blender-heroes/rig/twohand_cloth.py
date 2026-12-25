"""The cloth of the two-handed moves: robe, skirt panels and ponytail, worked out the same way as for the heroes' own clips
(cloth.py, called by build.py). The run keeps the cloth of the hero's own run, its legs are the same."""
import contextlib, io
import numpy as np
from scipy.spatial.transform import Rotation, Slerp
import rig, cloth
from glb import raw as read_raw
from joints import HEIGHT


def bake(hero, folder, clips):
    with contextlib.redirect_stdout(io.StringIO()):
        m = read_raw(folder, hero)
        if hero == 'dawnguard': import dawnguard; dawnguard.loosen(m)
        names, parent, rest, P = rig.fit(hero); H = HEIGHT[hero]; cloth.close_seams(hero, m); skirt = cloth.Skirt(hero, m, H); skirt.hips0 = rest['Hips']; skirt.bones(rest)
        tail = cloth.Tail(hero, m, H, np.ones((len(m['u']), len(names))), names) if hero in cloth.TAIL else None
        if tail: tail.head0 = rest['Head']
    for k, c in clips.items():
        if k.endswith('Run'): continue
        step = c['fps'] // 30; pick = np.arange(0, c['n'], step); q = dict(rot={n: c['rot'][n][pick] for n in names}, hips=c['hips'][pick], n=len(pick)); FK = cloth.world(q, names, parent, rest); own = 'Run' in k; loop = own or k.endswith('Idle')      # own = a run with legs of its own (runs.py): the head wind is in it
        skirt.bake(q, FK, cloth.colliders(m, None, names, skirt.cloth, rest, P, H, FK, .015), loop, skirt.K['wind'] if own else 0)
        if tail: tail.bake(q, FK, loop, 5 if own else 0)
        for n, r in q['rot'].items():
            if n.startswith('x_'): c['rot'][n] = Slerp(pick, Rotation.from_matrix(r))(np.minimum(np.arange(c['n']), pick[-1])).as_matrix()
        print(hero, k, 'cloth baked')
