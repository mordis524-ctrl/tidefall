# The statue in the drowned chapel: the Lightkeeper (the owner's pick, Dec 26), the god who held up a light for the people when the water came. No name on it, that is a secret of the story.
# His cloak falls in two soft halves like folded wings: whoever knows who the blue butterfly is will see it, nobody else has to.
# Sculpted as one body of soft shapes (a field of distances, cut out by marching cubes), then made small with Blender's decimate. Kept in statue.npz, `python3 statue.py` sculpts it again.
# y up, x to the side, z toward the viewer, meters, his feet at 0, the top of his head at 5.2.
import numpy as np, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); FILE = os.path.join(HERE, 'statue.npz'); HAND = (-1.30, 5.02, .98)
def sculpt(step=.021, faces=14000):
    from skimage import measure
    v3 = lambda *a: np.array(a, np.float32); smin = lambda a, b, k: (lambda h: b + (a - b) * h - k * h * (1 - h))(np.clip(.5 + .5 * (b - a) / k, 0, 1)); smax = lambda a, b, k: -smin(-a, -b, k)
    def cone(p, a, b, ra, rb): a, b = v3(*a), v3(*b); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
    def ell(p, c, r): q = (p - v3(*c)) / v3(*r); l = np.linalg.norm(q, axis=-1); g = np.linalg.norm(q / v3(*r), axis=-1); return l * (l - 1) / np.maximum(g, 1e-4)
    ease = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    def person(p, x, z, tall, lean, turn):          # somebody small in a hooded cloak
        q = p - v3(x, 0, z); y = q[..., 1]; q = np.stack([q[..., 0] - lean * (y / tall) ** 2, y, q[..., 2]], -1); a = np.arctan2(q[..., 0], q[..., 2]); r = np.hypot(q[..., 0], q[..., 2]); body = tall * (.30 - .15 * np.clip(y / tall, 0, 1) ** .8) * (1 + .07 * np.sin(a * 7 + y * 2) * (1 - np.clip(y / tall, 0, 1)))
        d = np.maximum(r - body, np.maximum(-y, y - tall * .78)) * .8; h = smin(ell(q, (0, tall * .86, 0), (.125 * tall, .15 * tall, .135 * tall)), ell(q, (0, tall * .72, -.02), (.19 * tall, .13 * tall, .15 * tall)), .09); d = smin(d, h, .10)
        f = np.stack([q[..., 0] * math.cos(turn) - q[..., 2] * math.sin(turn), q[..., 1], q[..., 0] * math.sin(turn) + q[..., 2] * math.cos(turn)], -1); d = smax(d, -ell(f, (0, tall * .85, .15 * tall), (.075 * tall, .098 * tall, .09 * tall)), .03); return smin(d, ell(f, (0, tall * .84, .055 * tall), (.07 * tall, .09 * tall, .075 * tall)), .02)
    def field(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(x); m = np.stack([ax, y, z], -1); k = np.clip(y / 3.3, 0, 1)
        # the robe: one long bell with deep folds that run together at the belt
        a = np.arctan2(x, z + .02); r = np.hypot(x / 1.12, z); fold = np.sin(a * 8 + .8 * np.sin(y * .9) + .5 * np.sin(a * 3)); wide = (.50 + .46 * (1 - k) ** 1.5 + .10 * (1 - k) ** 6) * (1 + (.105 * (1 - k) + .022) * fold); robe = np.maximum((r - wide) * .72, np.maximum(-y, y - 3.62))
        d = smin(robe, ell(p, (0, 3.52, .02), (.60, .66, .41)), .34); d = smin(d, ell(m, (.40, 4.00, -.02), (.34, .27, .29)), .20); d = smax(d, -(np.hypot(y - 3.02, (np.hypot(x / 1.12, z) - .60)) - .035), .05)          # chest, shoulders, the line of the belt
        sash = np.maximum(np.abs(np.hypot(x / 1.12, z) - .555) - .05, np.abs(y - 3.02 + .06 * np.sin(a)) - .15 + .012 * np.sin(y * 70)); d = smin(d, sash, .03); d = smin(d, np.linalg.norm((p - v3(0, 3.0, .60)) / v3(1, 1, .45), axis=-1) * .6 - .11, .02)          # a broad sash with a round clasp
        # a short cape on the shoulders, its rim in long points
        rim = 3.62 + .05 * np.cos(a * 8) + .16 * np.abs(np.sin(a)); cape = smax(ell(p, (0, 3.80, -.02), (.92, .74, .58)) + .010 * np.cos(a * 8) * ease(4.2, 3.7, y), rim - y, .05); d = smin(d, cape, .012)
        # neck, head, face
        d = smin(d, cone(p, (0, 4.1, 0), (0, 4.5, .03), .19, .155), .08); h = ell(p, (0, 4.80, .03), (.262, .355, .30)); h = smin(h, ell(p, (0, 4.60, .10), (.165, .17, .20)), .08); h = smax(h, -ell(m, (.108, 4.815, .335), (.078, .045, .075)), .035); h = smin(h, ell(m, (.106, 4.803, .262), (.056, .034, .040)), .015)          # skull, jaw, eyes that are closed
        h = smin(h, cone(p, (0, 4.86, .315), (0, 4.715, .385), .022, .042), .03); h = smin(h, cone(m, (.03, 4.885, .325), (.17, 4.875, .255), .020, .016), .025); h = smin(h, cone(m, (0, 4.632, .312), (.062, 4.640, .283), .020, .010), .012); h = smax(h, -(cone(m, (0, 4.648, .345), (.07, 4.655, .305), .006, .004)), .012); d = smin(d, h, .035)
        # hair that falls to both sides of the face, and over it the hood of his cloak
        s_ = .009 * np.sin(ax * 62 + 2.5 * np.sin(y * 5)) + .02 * np.exp(-(ax / .02) ** 2) * ease(4.9, 5.0, y); hair = smax(ell(p, (0, 4.86, .02), (.30, .355, .31)) + s_, -ell(p, (0, 4.70, .36), (.178, .30, .26)), .03); hair = smin(hair, cone(m, (.225, 4.80, .17), (.26, 4.02, .36), .085, .05) + s_, .07); d = smin(d, hair, .02)
        hood = np.abs(ell(p, (0, 4.86 + .02, -.10), (.43, .50, .47))) - .035; hood = smin(hood, np.abs(cone(p, (0, 4.75, -.18), (0, 4.15, -.20), .40, .50)) - .035, .10); hood = smax(hood, z - .17 + .55 * (np.abs(y - 4.80) / .5) ** 2 * .35, .05); hood = smax(hood, 4.10 - y, .05); d = smin(d, hood, .045)
        # the arm that holds up the light, its wide sleeve hangs from it
        S, E, W = (-.62, 4.04, .04), (-1.24, 3.52, .42), (-1.30, 4.52, .92); d = smin(d, smin(cone(p, S, E, .225, .17), cone(p, E, W, .14, .085), .08), .10)
        q = p - v3(-1.24, 3.55, .42); fa = np.arctan2(q[..., 0], q[..., 2]); sl = smin(cone(p, (-1.24, 3.55, .44), (-1.29, 4.12, .72), .23, .19), smax(cone(p, (-1.22, 3.60, .44), (-1.20, 2.30, .16), .20, .36) + .035 * np.sin(fa * 6 + 1), -y + 2.36, .04), .12); d = smin(d, sl, .09)
        d = smin(d, ell(p, (-1.30, 4.70, .97), (.17, .085, .16)), .05)
        for i in range(5): t = (-1.9 + i * .95) if i < 4 else 2.6; dx, dz = math.sin(t), math.cos(t); d = smin(d, cone(p, (-1.30 + dx * .13, 4.73, .97 + dz * .12), (-1.30 + dx * .24, 4.93, .97 + dz * .23), .040, .026), .025)          # the fingers stand round the light like a cup
        # the other arm: out and down, the hand open over the two who stand under it
        S2, E2, W2 = (.62, 4.04, .04), (1.02, 3.30, .30), (1.32, 2.62, .72); d = smin(d, smin(cone(p, S2, E2, .225, .17), cone(p, E2, W2, .15, .08), .08), .10); q = p - v3(1.05, 3.2, .3); fa = np.arctan2(q[..., 0], q[..., 2]); d = smin(d, smax(cone(p, (1.02, 3.28, .27), (1.17, 2.42, .34), .20, .30) + .03 * np.sin(fa * 6), -y + 2.36, .04), .09)
        d = smin(d, ell(p, (1.36, 2.53, .78), (.095, .07, .12)), .05)
        for i, dx in enumerate((-.07, -.02, .035, .085)): d = smin(d, cone(p, (1.36 + dx, 2.51, .84), (1.38 + dx * 1.5, 2.40, .99 - .02 * abs(i - 1.5)), .032, .022), .02)
        # the cloak: two soft halves, wide at the shoulders, narrow at the waist, wide again below
        edge = .30 + .98 * np.exp(-((y - 3.72) / .80) ** 2) + .92 * np.exp(-((y - 1.35) / .95) ** 2) + .25 * ease(1.0, 0, y); sheet = -.36 - .20 * ax - .05 * np.sin(ax * 9 + .7 * y) * ease(.1, .7, ax) - .12 * (1 - k); cloak = smax(np.abs(z - sheet) - (.075 + .05 * np.sin(ax * 9 + .7 * y + 1) ** 2), (ax - edge - .28) * .8, .05); cloak = smax(smax(cloak, y - 4.30 - .10 * ax + .12 * ax * ax, .08), -y, .02); d = smin(d, cloak * .8, .07)
        # the two he keeps from the water: a mother and her child
        d = smin(d, person(p, 1.42, .42, 1.95, -.10, -.35), .03); d = smin(d, person(p, .98, .86, 1.28, .10, .15), .03)
        # the water at their feet
        w = np.hypot(x * .62, z); d = smin(d, smax(y - .20 - .10 * np.sin(np.arctan2(x, z) * 6 + w * 5) - .07 * np.sin(w * 9 - 1), np.maximum(w - 1.28, -y), .06), .10); return d
    lo, hi = np.array([-2.3, -.05, -1.35]), np.array([2.4, 6.2, 1.6]); n = np.ceil((hi - lo) / step).astype(int); X, Y, Z = [lo[i] + np.arange(n[i]) * step for i in range(3)]; vol = np.empty(n, np.float32)
    for i in range(n[0]): g = np.stack(np.meshgrid(X[i:i + 1], Y, Z, indexing='ij'), -1).astype(np.float32); vol[i] = field(g)[0]
    V, F, _, _ = measure.marching_cubes(vol, 0, spacing=(step,) * 3); V += lo; F = F[:, ::-1]
    import bpy
    me = bpy.data.meshes.new('s'); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; mod = o.modifiers.new('d', 'DECIMATE'); mod.ratio = faces / len(F); dg = bpy.context.evaluated_depsgraph_get(); m2 = o.evaluated_get(dg).to_mesh(); m2.calc_loop_triangles()
    V = np.array([v.co[:] for v in m2.vertices], np.float32); F = np.array([t.vertices[:] for t in m2.loop_triangles], np.int32); e = .012; G = np.stack([field(V + np.eye(3, dtype=np.float32)[i] * e) - field(V - np.eye(3, dtype=np.float32)[i] * e) for i in range(3)], 1); G /= np.maximum(1e-6, np.linalg.norm(G, axis=1, keepdims=True))
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); out = (fn * G[F].mean(1)).sum(1); print('statue', len(V), len(F), 'turned the wrong way', float((out < 0).mean())); 
    if (out < 0).mean() > .5: F = F[:, ::-1]
    np.savez_compressed(FILE, v=np.round(V, 3), f=F, n=np.round(G, 2).astype(np.float16)); return V, F, G
def lightkeeper(k, x, z):          # k = the mason (halls.py), x, z = the middle of his plinth
    from plan import PLAIN, STONE
    if not os.path.exists(FILE): sculpt()
    q = np.load(FILE); V, F, N = q['v'], q['f'], q['n'].astype(np.float32); H = 1.62
    with k.at(x, 0, z):
        k.box(0, 0, 4.3, 2.5, 0, .55, 'deep', cut=.14); k.box(0, 0, 3.9, 2.2, .55, 1.3, 'shade', cut=.1); k.box(0, 0, 4.25, 2.45, 1.3, H, 'stoneDim', cut=.1, bottom=True)
        with k.at(-.12, H - .03, -.02):
            for f in F: k.face([tuple(V[i]) for i in f], 'stoneDim', PLAIN, [tuple(N[i]) for i in f])
            hx, hy, hz = HAND          # the light itself, a flame over his open hand in a ring of glowing gold. No crown and no torch: that would be another statue
            with k.at(hx, hy - .16, hz): k.turn(0, 0, [(0, -.05), (.15, -.03), (.22, .04), (.22, .09), (.16, .10), (0, .10)], 12, 'gold', PLAIN); k.fire(0, .10, 0, .80, .95)
if __name__ == '__main__': sculpt()
