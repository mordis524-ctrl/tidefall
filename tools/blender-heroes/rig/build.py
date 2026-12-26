"""python3 tools/blender-heroes/rig/build.py <folder with the raw models> rogue|ranger|mage|dawnguard|solar <out.glb> [-v]
Raw models: branch `originals` (full quality); the Dawnguard: branch claude/warrior-remake, assets/models/incoming/heroes. Needs bpy, numpy, scipy, Pillow."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
from glb import raw, write, skeleton
from joints import HEIGHT
from body import Body
from moves import MOVES, BORROW, running
import rig, heroes, cloth


def borrow(names, rest, wanted):
    """clips of the heroes already in the game: name -> (model, clip, from second, to second)"""
    out = {}; have = {}
    for k, (who, clip, a, z) in wanted.items():
        n0, p0, w0, cs = have.setdefault(who, None) or have.update({who: skeleton(who)}) or have[who]
        c = cs[clip]; i, j = round(a * 30), min(c['n'], round(z * 30) + 1) if z else c['n']; leg = lambda q: q['LeftUpLeg'][1, 3] - q['LeftFoot'][1, 3]
        hips = (c['hips'][i:j] - w0['Hips'][:3, 3]) * leg(rest) / leg(w0); hips[:, [0, 2]] = 0   # the game pins the hips over the hero's spot
        out[k] = dict(rot={n: r[i:j] for n, r in c['rot'].items() if n in names}, n=j - i, hips=hips + rest['Hips'][:3, 3])
    return out


def main(folder, hero, out):
    m = raw(folder, hero); names, parent, rest, P = rig.fit(hero); H = HEIGHT[hero]
    if hero == 'dawnguard': import dawnguard; dawnguard.loosen(m)
    if hero == 'solar': import solar; solar.shape(m); solar.back_sun(m)
    if hero in cloth.SKIRTS: cloth.close_seams(hero, m)
    u = m['u']; v = (u + [0, .5, 0]) * H; lab = heroes.pieces(m)
    skirt = cloth.Skirt(hero, m, H) if hero in cloth.SKIRTS else None
    body = np.isin(lab, heroes.BODY[hero](lab)); T = m['T']; tri = body[T[:, 0]]
    if skirt: tri &= ~skirt.cloth[T].any(1)            # the cloth would confuse the heat, it gets its own bones
    F = T[tri]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; keep = np.unique(F); new = np.full(len(v), -1); new[keep] = np.arange(len(keep))
    W = np.zeros((len(v), len(names))); W[keep] = rig.heat(v[keep], new[F], names, P); lost = body & (W.sum(1) < .5); good = np.where(W.sum(1) > .5)[0]
    if lost.any(): heroes.ride(W, u, np.where(lost)[0], good)
    heroes.SKIN[hero](m, W, names, lab)
    clips = borrow(names, rest, BORROW[hero]); B = Body(names, parent, rest, P); B.flow = hero in ('dawnguard', 'solar'); clips['Running'] = running(hero, B, clips['Running'])
    if 'Spin' in clips: c = clips['Spin']; c['rot']['Hips'][:] = rest['Hips'][:3, :3]; c['hips'][:] = c['hips'][:1]; c['flare'] = 26      # the game turns the hero itself
    made = MOVES[hero](B); clips.update(made)
    if '-v' in sys.argv:
        for k, c in made.items(): print(k, c['n'], 'forearm turn', {s: (min(a), max(a)) for s, a in c['twist'].items()})
    tail = cloth.Tail(hero, m, H, W, names) if hero in cloth.TAIL else None; base = W; bones = list(names); loops = ('Running', 'Idle', 'Spin')
    if skirt: skirt.hips0 = rest['Hips']; skirt.bones(rest); W = skirt.weights(W, names)
    if tail: tail.head0 = rest['Head']; W = tail.weights(W)
    for k, c in clips.items():
        if not (skirt or tail) or hero == 'solar': break        # (his cloth moves live in the game)
        FK = cloth.world(c, names, parent, rest); run = k == 'Running'
        if skirt: skirt.bake(c, FK, cloth.colliders(m, base, names, skirt.cloth, rest, P, H, FK, .015), k in loops, skirt.K['wind'] if run else 0)
        if tail: tail.bake(c, FK, k in loops, 5 if run else 0)
    for x in (skirt, tail):
        if x: names = names + x.names; parent = {**parent, **x.parent}; rest = {**rest, **x.rest}
    if hero == 'solar': W, n2, p2, r2 = solar.hair_bones(m, W, names, rest, H); names = names + n2; parent = {**parent, **p2}; rest = {**rest, **r2}
    J, w = rig.four(W)
    for k, c in clips.items(): c['step'] = 2 if k == 'Idle' else 1
    i = m['inv']; mesh = dict(v=(skirt.tuck(v) if skirt else v)[i], n=m['n'], uv=m['uv'], t=m['t'], J=J[i], W=w[i])
    write(out, mesh, names, parent, rest, clips, heroes.mend(hero, m, lab, skirt), hero, **(dict(size=2048, quality=88) if hero == 'solar' else {}))


if __name__ == '__main__': main(sys.argv[1], sys.argv[2], sys.argv[3])
