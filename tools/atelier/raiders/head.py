# THE HARPOONER'S HEAD: a long, soft face told as one smooth surface, painted lids and lips, and gray hair parted in the middle that falls past her face onto her coat.
import bpy, math, numpy as np
from look import hexc, oneCell, join
C = np.array([0, -.072, 1.812]); R = np.array([.084, .104, .150]); g = lambda d, s: math.exp(-(d / s) ** 2)
def point(th, ph, grow=0, bare=False):          # th = 0 looks forward (-y), ph = -90 chin .. 90 crown, in radians
    d = np.array([math.sin(th) * math.cos(ph), -math.cos(th) * math.cos(ph), math.sin(ph)]); p = d * (R + grow); t = max(0, -d[2]); front = max(0, math.cos(th))
    p[0] *= 1 - .40 * t ** 1.25 - .03 * max(0, d[2]); p[1] *= 1 - .20 * t ** 1.4 * (1 if d[1] > 0 else .55); p = p + C
    if d[1] < 0 and not bare:
        x, z = p[0], p[2]; ax = abs(x); f = front ** .5; out = 0
        out += .0065 * g(z - 1.866, .014) * g(ax - .026, .030)                       # brow
        out -= .0125 * g(z - 1.838, .017) * g(ax - .034, .021)                       # eyes lie deep
        out += .0085 * g(z - 1.800, .024) * g(ax - .050, .020)                       # high cheekbones
        out -= .0060 * g(z - 1.758, .022) * g(ax - .050, .016)                       # hollow under them
        s = np.clip((1.862 - z) / .064, 0, 1); out += (.004 + .021 * s ** 1.5) * g(ax, .0085 + .003 * s) * (1 if z > 1.797 else g(z - 1.797, .0065))          # a narrow nose
        out += .0085 * g(z - 1.7675, .0065) * g(ax, .021) + .0095 * g(z - 1.7535, .0068) * g(ax, .018) - .004 * g(z - 1.7608, .0028) * g(ax, .024)          # lips
        out += .0070 * g(z - 1.708, .016) * g(ax, .020)                             # chin
        p[1] -= out * f
    return p
def mesh(name, v, f, cols, o, weights, cell=4):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(q) for q in v], [], f); me.update(); b = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(b); oneCell(b, cell); a = me.color_attributes.new('face', 'FLOAT_COLOR', 'CORNER')
    for l in me.loops: a.data[l.index].color = cols[l.vertex_index]
    me.materials.append(o.data.materials[0])
    for i, w in enumerate(weights):
        for n, k in w.items():
            if k > .001: (b.vertex_groups.get(n) or b.vertex_groups.new(name=n)).add([i], k, 'REPLACE')
    for q in me.polygons: q.use_smooth = True
    return b
rgba = lambda h, a=1: (*hexc(h), a)
def blend(a, b, k): return tuple(np.array(a) * (1 - k) + np.array(b) * k)
def yAt(x, z):          # how far forward the face is at this spot
    lo = 9
    for i in range(60):
        th = -1.35 + 2.7 * i / 59
        # find ph by bisection for z
        a, b = -1.5, 1.5
        for _ in range(16):
            m = (a + b) / 2
            if point(th, m)[2] < z: a = m
            else: b = m
        p = point(th, a); e = abs(p[0] - x)
        if e < lo: lo, y = e, p[1]
    return y
def ribbon(path, wide, thick, turn, n=7):          # a lock of hair: an oval drawn along a curve, pointed at the end
    P = np.array(path); T = np.linspace(0, 1, 11); k = np.linspace(0, 1, len(P)); q = np.stack([np.interp(T, k, P[:, i]) for i in range(3)], 1)
    for _ in range(2): q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
    v, f = [], []
    for i, c in enumerate(q):
        t = q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]; t /= np.linalg.norm(t); side = np.array([math.cos(turn), math.sin(turn), 0]); side -= t * side.dot(t); side /= np.linalg.norm(side); nn = np.cross(t, side); u = T[i]; w = wide * (min(1, .45 + u * 2.4)) * (1 - max(0, (u - .55) / .45) ** 1.7 * .93); h = thick * (1 - .8 * max(0, (u - .6) / .4))
        for j in range(n): a = 2 * math.pi * j / n; v.append(c + side * math.cos(a) * w + nn * math.sin(a) * h)
        if i: f += [((i - 1) * n + j, (i - 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for j in range(n)]
    v.append(q[-1]); e = len(v) - 1; f += [((len(q) - 1) * n + j, (len(q) - 1) * n + (j + 1) % n, e) for j in range(n)]; return v, f, [T[i // n] if i < e else 1 for i in range(len(v))]
def build(o):
    body = o.data; a = body.color_attributes.new('face', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', np.zeros(len(body.loops) * 4, np.float32)); more = []
    skin, lite, shade, lid, lip = rgba('#86dcb6'), rgba('#c0f6d8'), rgba('#5bb698'), rgba('#24607a'), rgba('#1f6e88')
    # the face
    M, N = 38, 28; v, cols = [], []; f = []
    for j in range(N + 1):
        for i in range(M):
            u = i / M * 2 - 1; th = math.pi * (u - .42 * math.sin(math.pi * u) / math.pi * 1.0) ; ph = -math.pi / 2 + math.pi * j / N; p = point(th, ph); v.append(p); x, y, z = p; ax = abs(x); c = skin; ahead = d = max(0, math.cos(th))
            c = blend(c, lite, .55 * g(z - 1.812, .016) * g(ax - .050, .018) * d + .5 * g(ax, .007) * g(z - 1.82, .03) * d + .35 * g(z - 1.895, .02) * g(ax, .04) * d); c = blend(c, shade, .75 * g(z - 1.752, .020) * g(ax - .052, .014) * d + .5 * max(0, (1.70 - z) / .05))
            c = blend(c, lid, .95 * g(z - 1.841, .0125) * g(ax - .034, .0205) * (d > .2)); lipk = g(z - 1.7605, .0125) ** 2 * (1 if ax < .023 * (1 - abs(z - 1.7605) / .022) + .003 else 0) * (d > .5); c = blend(c, lip, min(1, lipk * 1.25)); v and cols.append(c)
    for j in range(N):
        for i in range(M): q = (j * M + i, j * M + (i + 1) % M, (j + 1) * M + (i + 1) % M, (j + 1) * M + i); f.append(q)
    more.append(mesh('Face', v, f, cols, o, [{'Head': 1}] * len(v)))
    # eyes that glow like the Captain's, a dark line of lashes over them, thin brows
    def strip(top, low, n, lift, col, name, cell):
        for s in (-1, 1):
            v = []; f = []
            for i in range(n + 1):
                k = i / n
                for fn in (low, top): x, z = fn(k); v.append((s * x, yAt(s * x, z) - lift, z))
            f = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)[::s] for i in range(n)]; more.append(mesh(name, v, f, [col] * len(v), o, [{'Head': 1}] * len(v), cell))
    ex = lambda k: .0165 + .0350 * k; mid = lambda k: 1.8375 + .0060 * k
    strip(lambda k: (ex(k), mid(k) + .0116 * math.sin(math.pi * k ** .85) ** .8), lambda k: (ex(k), mid(k) - .0072 * math.sin(math.pi * k ** 1.1)), 8, .0032, (*hexc('#6cfff2'), 2), 'Eye', 10)
    strip(lambda k: (ex(k * 1.14) - .001, mid(k * 1.14) + .0140 * math.sin(math.pi * min(1, k * 1.0) ** .85) ** .8 + .0050 * k ** 3 + .0016), lambda k: (ex(k * 1.14) - .001, mid(k * 1.14) + .0100 * math.sin(math.pi * min(1, k) ** .85) ** .8 + .0052 * k ** 3), 9, .0052, (*hexc('#0c2432'), 1), 'Lash', 8)
    strip(lambda k: (.0135 + .046 * k, 1.8640 + .0125 * math.sin(math.pi * k * .72) + .0024 * (1 - k)), lambda k: (.0135 + .046 * k, 1.8600 + .0125 * math.sin(math.pi * k * .72) + .0024 * k), 7, .0040, (*hexc('#5d8794'), 1), 'Brow', 28)
    # hair: a cap with a parting, then locks
    gray, dark, tip = rgba('#c3d8de'), rgba('#6f95a6'), rgba('#f2fbf8'); v, f, cols = [], [], []; M, N = 36, 18; hair = lambda th: .74 if abs(th) < .10 else .60 - .95 * min(1, (abs(th) - .10) / .95) ** 1.3 if abs(th) < 1.05 else -.35 - .4 * min(1, (abs(th) - 1.05) / .6)
    for j in range(N + 1):
        for i in range(M):
            th = -math.pi + 2 * math.pi * i / M; lo = hair(th); k = j / N; ph = lo + (math.pi / 2 - lo) * k; p = point(th, ph, .004 + .013 * min(1, k * 5) ** .6, bare=True); part = g(p[0], .006) * (p[1] < -.0); p = p - (p - C) * .055 * part; wave = .5 + .5 * math.sin(th * 17 + k * 2); v.append(p); cols.append(blend(blend(gray, dark, .55 * (1 - wave) * (1 - k) + .7 * part), tip, .25 * wave * k))
    f = [(j * M + i, j * M + (i + 1) % M, (j + 1) * M + (i + 1) % M, (j + 1) * M + i) for j in range(N) for i in range(M)]; more.append(mesh('Cap', v, f, cols, o, [{'Head': 1}] * len(v), 28))
    locks = [          # beside her face, in front of the coat (path, width, thickness, turn, how light)
        ([(.016, -.128, 1.945), (.062, -.150, 1.915), (.094, -.128, 1.850), (.100, -.136, 1.770), (.088, -.172, 1.680), (.098, -.212, 1.560), (.112, -.222, 1.430), (.096, -.226, 1.315)], .030, .013, .5, .2),
        ([(.034, -.100, 1.945), (.080, -.105, 1.905), (.106, -.085, 1.830), (.112, -.098, 1.740), (.112, -.150, 1.650), (.134, -.205, 1.540), (.146, -.212, 1.440)], .028, .013, .9, .0),
        ([(.018, -.138, 1.932), (.050, -.168, 1.900), (.082, -.156, 1.845), (.091, -.152, 1.785), (.080, -.170, 1.715), (.074, -.200, 1.630), (.080, -.216, 1.545)], .014, .009, .3, .5),
    ]
    for path, w, t, turn, li in locks:
        for s in (-1, 1):
            q = [(s * x * (1 if s > 0 else .97), y, z + (.02 if s < 0 and z < 1.6 else 0)) for x, y, z in path]; vv, ff, k = ribbon(q, w, t, s * turn + (0 if s > 0 else math.pi)); ff = [x if s > 0 else x for x in ff]
            wt = []
            for p in vv: d = float(np.clip((1.73 - p[2]) / .15, 0, 1)); d = d * d * (3 - 2 * d); wt.append({'Head': 1 - d, 'Spine': d})
            more.append(mesh('Lock', vv, ff, [blend(blend(gray, tip, li), tip if u > .6 else dark, .8 * max(0, u - .6) / .4 if u > .6 else .25 * abs(math.sin(i * 2.6))) for i, u in enumerate(k)], o, wt, 28))
    import bmesh
    for m in more:
        if m.name.startswith(('Eye', 'Lash', 'Brow')): continue
        b = bmesh.new(); b.from_mesh(m.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-6); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m.data); b.free()
    join(o, more)
