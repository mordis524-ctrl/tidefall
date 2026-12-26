"""The new Warrior's swings with a SMALL weapon in ONE hand (switch `oneHand`, the owner, Dec 26).

node tools/heroes/arm-dump.mjs /tmp/arms.json && python3 tools/blender-heroes/rig/solar_one.py /tmp/arms.json <folder with solar_moves.glb> [--check]

His one-handed hits (light1 to 3, airLight in solar_moves.json, Cleave in hero_solar.glb) already move his whole body well; only the sword arm is worked out
again here, with the rules of solar_true.py for the right arm alone: a human wrist and forearm, the blade's own way kept, the sharp side in front.
ani_light3 = the anime third hit with one hand (switch `animeSwing`): the body of solar_anime.py, the arm posed here.
When light1 to 3 or solar_anime.py change: run this again. The left arm in these clips is not used, js/looks/freeArm.js holds it.
Writes assets/models/open/solar_one.json, nothing else. Played by js/openCamera/body.js."""
import base64, json, sys
import numpy as np
import solar_true as T
from solar_moves import Hero, CUTS, pack
from twohands import CORE

GAPS = T.GAPS
HIT = {'light1': .15, 'light2': .15, 'light3': .24, 'airLight': .12, 'cleave': .25, 'ani_light3': .24}
STARTS = [(a, f) for a in (-120, -60, 0, 60, 120, 180) for f in (0,)]          # how far the hand and the fingers are rolled around the handle when the search begins: the cheapest wins
EDGE = {'cleave': (4., [(a, f) for a in (-120, 0, 120) for f in (-90, -45, 45, 90)] + STARTS)}          # his slash needs a firmer hand to keep the sharp side in front
FLIP = {'light2': T.FLIP['light2'], 'cleave': ((0, 0), (.17, 1), (.36, 1), (.62, 0))}          # when a blade sharp on one side is turned over, if its back would lead at the hit (measured)
# ANIME: his right fist from the shoulder [out to his right, up, ahead] and where the blade points, seen from where he faces as a whole
ANI = [
    (0, dict(h=(.66, .28, .16), b=(.38, .84, -.38), e=(1, -.4, -.5), sh=(8, 0))),
    (.08, dict(h=(.56, .46, -.42), b=(.46, .62, -.64), e=(1, -.1, -.3), sh=(14, -14))),
    (.175, dict(h=(.46, .50, -.58), b=(.34, .50, -.80), sh=(16, -18))),
    (.205, dict(h=(.86, .34, .10), b=(.86, .50, -.06), e=(.8, -.6, -.4), sh=(10, 0))),
    (.24, dict(h=(.24, -.02, .95), b=(.10, .06, .99), e=(.5, -1, -.1), sh=(2, 18))),
    (.268, dict(h=(-.44, -.26, .82), b=(-.86, -.24, .44), sh=(0, 18))),
    (.30, dict(h=(-.80, -.36, .40), b=(-.92, -.24, -.30), sh=(0, 18))),
    (.38, dict(h=(-.86, -.38, .26), b=(-.92, -.20, -.34))),
    (.56, dict(h=(-.84, -.40, .28), b=(-.95, -.20, -.24))),
    (.766, dict(h=(-.10, -.68, .58), b=(-.30, -.36, .88), e=(.7, -.2, -1), sh=(0, 6)))]


def anime(raw):
    import solar_anime as A
    H = Hero(raw); clip, keys = CUTS['light3']; c = A.pose(H, H.ground(H.take(clip, keys, fps=60))); c = H.arm(c, 'R', ANI, world=True, bend=56)
    keep = [n for n in H.body if n in CORE or n.endswith('Hand')]; p = pack({'x': c}, keep, H.back)['clips']['x']; n = p['n']; assert keep == T.NM
    q = np.frombuffer(base64.b64decode(p['q']), '<i2').reshape(n, len(keep), 4) / 32767.; return n, {b: q[:, i] for i, b in enumerate(keep)}, np.frombuffer(base64.b64decode(p['hips']), '<f4').reshape(n, 3)


def tell(c, v, tag):
    o = T.pose(c, v); a, sp = T.edgeang(c, o); h = int(round(c.hit * c.fps)); Rh, el, wr, ov, _ = o['R']; x, f = T.bendof('Right', Rh, T.unit(wr - el)); fr = T.wrap(T.fore('Right', c.root['Right'], el, wr, Rh))
    print(f"{c.name:11} {tag}: wrist side {x.min():.0f}..{x.max():.0f} fold {f.min():.0f}..{f.max():.0f} forearm {fr.min():.0f}..{fr.max():.0f} | sharp side off at the hit {np.abs(a[h-1:h+2]).max():.0f} | tip fastest {c.t[sp.argmax()]:.2f}s {sp.max():.0f} m/s | way moved {np.linalg.norm(v[:, :3], axis=1).max() * 100:.1f} cm {np.hypot(v[:, 3], v[:, 4]).max():.0f} deg, fingers {v[:, 10].min():.0f}..{v[:, 10].max():.0f}")


def main():
    raw = sys.argv[2]; out = {}; T.GAPS = ()          # no left hand on the handle
    for n, h in HIT.items():
        c = T.Clip(n, h, data=T.glbclip('Cleave') if n == 'cleave' else anime(raw) if n == 'ani_light3' else None); z = np.zeros((c.n, T.NV)); tell(c, z, 'before')
        if '--check' in sys.argv: continue
        firm, starts = EDGE.get(n, (1.2, STARTS)); W = dict(edge=firm, rho=1.2, two=1, path=1.); best = None
        for a, f in starts:
            v = z.copy(); v[:, 5], v[:, 10] = a, f; v, k = T.solve(c, v, W, 12); best = min(best or (1e18,), (k, v.tolist()), key=lambda q: q[0])
        v, k = T.solve(c, np.array(best[1]), W, 90); tell(c, v, f'after, cost {k:.0f}')
        T.GAPS = GAPS; arm = {b: q for b, q in T.bake(c, v).items() if b.startswith('Right')}; T.GAPS = (); q = {**c.q, **arm}; Q = np.stack([q[b] if b in q else np.repeat(np.array(T.B[b]['q'])[None], c.n, 0) for b in T.NM], 1)
        for i in range(1, c.n): Q[i] *= np.where((Q[i] * Q[i - 1]).sum(1, keepdims=True) < 0, -1, 1)
        out[n] = dict(n=c.n, q=base64.b64encode(np.round(Q * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(np.array(c.h).astype('<f4').tobytes()).decode(), roll=[round(float(x), 1) for x in v[:, 10]])
        a_, _ = T.edgeang(c, T.pose(c, v)); behind = abs(T.wrap(a_[int(round(h * 60))])) > 90; print('      its back would lead:', behind); assert not behind or n in FLIP, n
        if behind: a, b = zip(*FLIP[n]); x = np.interp(c.t, a, b); out[n]['flip'] = [round(float(y * y * (3 - 2 * y)), 3) for y in x]
    if out: f = T.OPEN / 'solar_one.json'; f.write_text(json.dumps(dict(fps=60, bones=T.NM, edge=[round(float(x), 5) for x in T.ed], clips=out))); print(f, f.stat().st_size // 1024, 'KB')


if __name__ == '__main__': main()
