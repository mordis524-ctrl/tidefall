"""python3 tools/blender-heroes/sculpt/build.py [texture size]   (needs: pip install bpy scikit-image xatlas scipy opencv-python-headless pillow)
Shapes -> triangles -> one atlas -> paint -> assets/models/blender/heroes/mage.glb with its .dye and .hair maps."""
import time, io, json, struct, copy
from shapes import *
import skirt_paint, xatlas, cv2, bpy
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt, map_coordinates as mapc
SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 1024; T0 = time.time(); log = lambda *a: print(f'{time.time() - T0:5.0f}s', *a, flush=True)
def vnorm(V, Fc):
    n = np.cross(V[Fc[:, 1]] - V[Fc[:, 0]], V[Fc[:, 2]] - V[Fc[:, 0]]); o = np.zeros_like(V); [np.add.at(o, Fc[:, i], n) for i in range(3)]; return o / (np.linalg.norm(o, axis=1)[:, None] + 1e-12)
def dec(V, Fc, n):
    me = bpy.data.meshes.new('d'); me.from_pydata(V.tolist(), [], Fc.tolist()); ob = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(Fc)); m.use_collapse_triangulate = True; e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('co', v); f = np.empty(len(e.polygons) * 3, np.int32); e.polygons.foreach_get('vertices', f); bpy.data.objects.remove(ob); return v.reshape(-1, 3), f.reshape(-1, 3)
M = {}   # name -> V, F, N, attr, W (weights per vertex), uv (own layout or None)
def shoot(f, row, n, reach, start):   # ring of n+1 points where rays from outside meet the shape
    c, ax, ay, inset = row; a = start + np.arange(n + 1) / n * 2 * np.pi; D = (np.sin(a)[:, None] * ax + np.cos(a)[:, None] * ay).astype(F); r = np.linspace(reach, .05, 160).astype(F)
    v = f((c + D[:, None] * r[None, :, None]).reshape(-1, 3).astype(F)).reshape(n + 1, -1); i = np.argmax(v < 0, 1); i = np.maximum(i, 1); k = np.arange(n + 1); v0, v1 = v[k, i - 1], v[k, i]; R = r[i - 1] + (r[i] - r[i - 1]) * v0 / (v0 - v1 + 1e-9); return c + D * (R - inset)[:, None]
for n, p in P.items():
    f = p['f']; uv = None
    if p['kind'] == 'lump':
        lo, hi = p['bb']; h = p['h']; sh = np.ceil((hi - lo) / h).astype(int) + 1; g = np.stack(np.meshgrid(*[lo[i] + h * np.arange(sh[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3).astype(F)
        d = np.concatenate([f(g[i:i + 300000]) for i in range(0, len(g), 300000)]).reshape(sh); d = np.pad(d, 1, constant_values=.2); V, Fc, _, _ = marching_cubes(d, 0, spacing=(h,) * 3); V = V + lo - h; Fc = Fc.astype(int)
        if np.einsum('ij,ij', np.cross(V[Fc[:, 1]] - V[Fc[:, 0]], V[Fc[:, 2]] - V[Fc[:, 0]]), grad(f, V[Fc[:, 0]].astype(F), .02).astype(float)) < 0: Fc = Fc[:, ::-1]
        V, Fc = dec(V, Fc, p['tris']); Fc = Fc.astype(int); attr = np.zeros((len(V), 2))
        if p['drop']:
            bad = p['drop'](V.astype(F), vnorm(V, Fc)); tri = V[Fc]; bad = bad[Fc].all(1) & p['drop'](tri.mean(1).astype(F), vnorm(V, Fc)[Fc].mean(1)) & np.all([p['drop'](((tri[:, i] + tri[:, i - 1]) / 2).astype(F), vnorm(V, Fc)[Fc[:, i]]) for i in range(3)], 0); Fc = Fc[~bad]; use = np.unique(Fc); at = np.zeros(len(V), int); at[use] = np.arange(len(use)); V, Fc, attr = V[use], at[Fc], attr[use]
        if p['chart'] is not None: q = V[Fc].mean(1); fn = np.cross(V[Fc[:, 1]] - V[Fc[:, 0]], V[Fc[:, 2]] - V[Fc[:, 0]]); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-12; face = p['chart'](q, fn)
    elif p['kind'] == 'loft':
        rows = [shoot(f, r, p['n'], p['reach'], p['start']) for r in p['rows']]; m = p['n'] + 1; V = np.concatenate(rows).astype(float); Fc = quads(len(rows), m); attr = np.zeros((len(V), 2))
        mid = np.array([r[0] for r in p['rows']]); step = np.r_[0, [np.linalg.norm(b - a, axis=1).mean() for a, b in zip(rows, rows[1:])]]; rad = np.mean([np.linalg.norm(r - r.mean(0), axis=1).mean() for r in rows])
        uv = np.stack([np.tile(np.arange(m) / p['n'] * 2 * np.pi * rad, len(rows)), np.repeat(np.cumsum(step), m)], 1)
        a, b_, c_ = V[Fc[:, 0]], V[Fc[:, 1]], V[Fc[:, 2]]; cen = np.repeat(mid[:-1], 1, 0)
        if np.einsum('ij,ij', np.cross(b_ - a, c_ - a), a - np.repeat(mid, m, 0)[Fc[:, 0]]) < 0: Fc = Fc[:, ::-1]
    else: V, Fc, attr, uv = p['V'], p['F'], p['attr'], p['uv']
    N = vnorm(V, Fc)
    if p['kind'] != 'lump':   # the two edges of a rolled-out ring share their normal
        _, first, inv = np.unique(np.round(V, 4), axis=0, return_index=True, return_inverse=True); V = V[first[inv.ravel()]]; acc = np.zeros((inv.max() + 1, 3)); np.add.at(acc, inv.ravel(), N); N = acc[inv.ravel()]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    if f is not None: g = np.nan_to_num(grad(f, V.astype(F), .035).astype(float)); N = np.where((N * g).sum(1)[:, None] > .35, g * .6 + N * .4, N)
    if p['soft']: g = grad(p['soft'][0], V.astype(F), .05).astype(float); N = N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12) * (1 - p['soft'][1]) + g * p['soft'][1]
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    M[n] = dict(V=V, F=Fc, N=N, attr=attr, W=p['weights'](V.astype(F)), paint=p['paint'], f=f, mirror=p['mirror'], w=p['w'], uv=uv, face=face if p.get('chart') is not None else None); log(n, len(Fc))
# ChatGPT's skirt panels: left side, mirrored for the right
import skirt as sk
chat.verts.clear(); chat.faces.clear(); chat.weights.clear(); chat.uv.clear(); sk.skirt(1, 'Left')
sv = np.array([(x, z, -y) for x, y, z in chat.verts]) * 10; suv = np.array(chat.uv) * 1024; suv[:, 1] = 1024 - suv[:, 1]
for nm, pick, pf, wt in (('skirt', lambda U: U < 700, skirt_paint.p_skirt, 1.1), ('lining', lambda U: U > 700, skirt_paint.p_lining, .2)):
    q = [f for f in chat.faces if pick(suv[f[0], 0])]; ids = sorted({i for f in q for i in f});  at = {k: i for i, k in enumerate(ids)}
    t = np.array([[at[a], at[b], at[c]] for f in q for a, b, c in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]); V = sv[ids]; v_ = 1 - (1012 - suv[ids, 1]) / 379; attr = np.stack([(suv[ids, 0] - 10) / 487, 1 - v_], 1); uv = None
    if nm == 'skirt':
        attr[:, 1] = 1 - (1012 - suv[ids, 1]) / 379; attr[:, 1] = attr[:, 1] if attr[np.argmin(V[:, 1]), 1] > .5 else 1 - attr[:, 1]; uv = attr * [5.6, 5.6]
        # the front slit is a slit, not an arch: the drawing's edges hang almost together
        k = ss(.42, .0, attr[:, 0]) * attr[:, 1]; V0 = V; V = V.copy(); V[:, 0] = V[:, 0] - k * .40
    else: dd, ii = cKDTree(V0).query(V); V = V.copy(); V[:, 0] -= k[ii] * .40 * ss(1.2, .2, dd); V[:, 1] += .14; V[:, 2] = .07 + (V[:, 2] - .07) * .965
    W = {}
    for i, vid in enumerate(ids):
        for b, w in chat.weights[vid].items():
            if w > 0: W.setdefault(b, np.zeros(len(ids)))[i] = w
    M[nm] = dict(V=V, F=t, N=vnorm(V, t), attr=attr, W=W, paint=pf, f=None, mirror=True, w=wt, uv=uv, face=None); log(nm, len(t))
log('triangles', sum(len(m['F']) * (2 if m['mirror'] else 1) for m in M.values()))
# ---------- atlas: lay every part out by itself, then pack all the islands together
names = list(M); at = xatlas.Atlas(); lay = {}
def own(V, Fc):
    a = xatlas.Atlas(); a.add_mesh(V.astype(F), Fc.astype(np.uint32)); co = xatlas.ChartOptions(); co.max_iterations = 4; co.max_cost = 7.; co.normal_deviation_weight = 1.4; po = xatlas.PackOptions(); po.padding = 1; po.texels_per_unit = 60; po.resolution = 0; a.generate(co, po); vm, idx, uv = a[0]; return vm, idx.astype(int), uv * [a.width, a.height] / a.texels_per_unit
for n in names:
    m = M[n]; V, Fc = m['V'], m['F']
    if m['uv'] is not None: lay[n] = (np.arange(len(V)), Fc, m['uv'])
    elif m['face'] is not None:   # the face stays in one piece, seen straight from the front
        a = Fc[m['face']]; use = np.unique(a); at_ = np.zeros(len(V), int); at_[use] = np.arange(len(use)); vm, idx, uv = own(V, Fc[~m['face']]); lay[n] = (np.r_[use, vm], np.concatenate([at_[a], idx + len(use)]), np.concatenate([V[use][:, :2] * 1.35, uv * .55 + [40, 0]]))
    else: lay[n] = own(V, Fc)
    vm, idx, uv = lay[n]; at.add_uv_mesh((uv * m['w']).astype(F), idx.astype(np.uint32))
po = xatlas.PackOptions(); po.resolution = SIZE; po.padding = 10; po.bilinear = True; po.bruteForce = True; po.rotate_charts = True
best = None
at.generate(xatlas.ChartOptions(), po); log('atlas', at.width, at.height, at.atlas_count, at.utilization, at.chart_count)
# ---------- soft shadow between the parts
G = .12; glo = A(-7, -.3, -2.8); gsh = np.array([118, 172, 46]); gg = np.stack(np.meshgrid(*[glo[i] + G * np.arange(gsh[i]) for i in range(3)], indexing='ij'), -1).astype(F).reshape(-1, 3); AO = np.full(len(gg), .8, F)
for m in M.values():
    if m['f'] is None: continue
    AO = np.minimum(AO, np.concatenate([m['f'](gg[i:i + 300000]) for i in range(0, len(gg), 300000)]))
    if m['mirror']: q = gg * A(-1, 1, 1); AO = np.minimum(AO, np.concatenate([m['f'](q[i:i + 300000]) for i in range(0, len(gg), 300000)]))
AO = AO.reshape(gsh)
def shade(q, n):
    o = np.zeros(len(q), F); s = 0
    for d, w in ((.12, .8), (.3, 1.), (.6, .7)): o += w * np.clip((d - mapc(AO, ((q + n * d - glo) / G).T, order=1, mode='nearest')) / d, 0, 1); s += w
    return np.clip(1 - 1.2 * o / s, 0, 1)
log('shadows')
img = np.zeros((SIZE, SIZE, 3), F); zone = np.zeros((SIZE, SIZE), np.int8); cov = np.zeros((SIZE, SIZE), bool); keep = np.zeros((SIZE, SIZE), F)
for k, n in enumerate(names):
    m = M[n]; vm, idx, uv = at[k]; idx = idx.astype(int); vm = lay[n][0][vm]; m['vm'], m['uvF'], m['uv'] = vm, idx, uv; px = uv * SIZE; V, N, T = m['V'][vm], m['N'][vm], m['attr'][vm]; acc = [[] for _ in range(5)]
    for t in idx:
        a = px[t]; mn = np.maximum(np.floor(a.min(0) - 1).astype(int), 0); mx = np.minimum(np.ceil(a.max(0) + 1).astype(int), SIZE); X, Y = np.meshgrid(np.arange(mn[0], mx[0]), np.arange(mn[1], mx[1]))
        d = (a[1, 0] - a[0, 0]) * (a[2, 1] - a[0, 1]) - (a[2, 0] - a[0, 0]) * (a[1, 1] - a[0, 1])
        if abs(d) < 1e-9: continue
        x = X + .5 - a[0, 0]; y = Y + .5 - a[0, 1]; u = (x * (a[2, 1] - a[0, 1]) - y * (a[2, 0] - a[0, 0])) / d; v = (y * (a[1, 0] - a[0, 0]) - x * (a[1, 1] - a[0, 1])) / d; e = 1 / np.sqrt(abs(d)); ok = (u > -e) & (v > -e) & (u + v < 1 + e)
        if not ok.any(): continue
        u = np.clip(u[ok], 0, 1); v = np.clip(v[ok], 0, 1); s = np.maximum(u + v, 1); u /= s; v /= s; w = np.stack([1 - u - v, u, v], 1)
        for l, z in zip(acc, (Y[ok], X[ok], w @ V[t], w @ N[t], w @ T[t])): l.append(z)
    ys, xs, q, nn, T = [np.concatenate(z) for z in acc]; _, i = np.unique(ys * SIZE + xs, return_index=True); ys, xs, q, nn, T = ys[i], xs[i], q[i].astype(F), nn[i].astype(F), T[i]; nn /= ln(nn)[:, None] + 1e-9
    if m['f'] is not None:
        for _ in range(3 if P[n]['kind'] == 'lump' else 0): q = q - np.nan_to_num(grad(m['f'], q, .02) * np.clip(m['f'](q), -.1, .1)[:, None]) * .9
        g = grad(m['f'], q, .02); g = np.where(((g * nn).sum(1) > -.1)[:, None], g, nn); cv = np.nan_to_num(np.clip((curv(m['f'], q, .05) * .55 + curv(m['f'], q, .14) * .45) * .1, -1, 1)); nn = np.nan_to_num(g).astype(F); ao = shade(q, nn)
    else: cv = np.zeros(len(q), F); ao = np.ones(len(q), F) if n in ('skirt', 'lining') else .35 + .65 * shade(q, nn)
    c, z = m['paint'](q, nn, ao, cv, T); img[ys, xs] = np.clip(c, 0, 1); zone[ys, xs] = z; keep[ys, xs] = skirt_paint.KEEP['glow'] if n == 'skirt' else 0; cov[ys, xs] = True; log('painted', n, len(q))
i = distance_transform_edt(~cov, return_distances=False, return_indices=True); img = img[i[0], i[1]]; zone = zone[i[0], i[1]]; keep = keep[i[0], i[1]]
img = np.clip(img + (img - cv2.GaussianBlur(img, (0, 0), SIZE / 1300)) * .4, 0, 1)
TONE = A(1.10, 1.16, 1.14); lu = (img @ A(.3, .59, .11))[..., None]; img = np.clip(lu + (img - lu) * 1.08, 0, 1) ** TONE   # the game's light brightens everything again
# ---------- the file: same skeleton, joint order and rest pose as the Summoner
rig = chat.rig; bind = chat.bind; bones = chat.bones; out = ROOT / 'assets/models/blender/heroes/mage.glb'
pos, nor, tex, ids, wts, tri = [], [], [], [], [], []; base = 0
SW = lambda b: b.replace('Left', '#').replace('Right', 'Left').replace('#', 'Right')
for n in names:
    m = M[n]; vm = m['vm']; keys = list(m['W']); W = np.stack([m['W'][k] for k in keys], 1)[vm]; W = np.clip(W, 0, None)
    for side in range(2 if m['mirror'] else 1):
        V = m['V'][vm] / 10; N = m['N'][vm]; f = m['uvF']; b = np.array([bones.index(SW(k) if side else k) for k in keys])
        if side: V = V * [-1, 1, 1]; N = N * [-1, 1, 1]; f = f[:, ::-1]
        o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1)
        if w.shape[1] < 4: w = np.pad(w, ((0, 0), (0, 4 - w.shape[1]))); o = np.pad(o, ((0, 0), (0, 4 - o.shape[1])))
        w[w < .004] = 0; w /= w.sum(1)[:, None]; j = b[o]; j[w == 0] = 0
        pos.append(V); nor.append(N); tex.append(m['uv']); ids.append(j); wts.append(w); tri.append(f + base); base += len(V)
pos, nor, tex, ids, wts, tri = [np.concatenate(x) for x in (pos, nor, tex, ids, wts, tri)]; assert np.allclose(wts.sum(1), 1) and base < 65536
data = bytearray(); doc = dict(asset={'version': '2.0', 'generator': 'Tidefall sculpt'}, nodes=rig['nodes'], skins=copy.deepcopy(rig['skins']), scenes=rig['scenes'], scene=0, bufferViews=[], accessors=[])
def block(b): s = len(data); data.extend(b); data.extend(bytes(-len(data) % 4)); doc['bufferViews'].append(dict(buffer=0, byteOffset=s, byteLength=len(b))); return len(doc['bufferViews']) - 1
def array(a, kind, dt, ct, bounds=False):
    a = np.asarray(a, dt); f = dict(bufferView=block(a.tobytes()), count=len(a), type=kind, componentType=ct)
    if bounds: f.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    doc['accessors'].append(f); return len(doc['accessors']) - 1
doc['skins'][0]['inverseBindMatrices'] = array(bind, 'MAT4', '<f4', 5126)
attrs = dict(POSITION=array(pos, 'VEC3', '<f4', 5126, True), NORMAL=array(nor, 'VEC3', '<f4', 5126), TEXCOORD_0=array(tex, 'VEC2', '<f4', 5126), JOINTS_0=array(ids, 'VEC4', 'u1', 5121), WEIGHTS_0=array(wts, 'VEC4', '<f4', 5126))
doc['meshes'] = [dict(name='Comet', primitives=[dict(material=0, attributes=attrs, indices=array(tri.reshape(-1), 'SCALAR', '<u2', 5123))])]
# his moves come along: the Summoner's clips, same skeleton, so nothing needs converting (bone turns plus the hips' travel)
src = (ROOT / 'assets/models/hero_summoner.glb').read_bytes(); nj = struct.unpack('<I', src[12:16])[0]; sd = json.loads(src[20:20 + nj]); sb = src[28 + nj:]; done = {}; doc['animations'] = []
def borrow(i):
    if i not in done:
        a = sd['accessors'][i]; v = sd['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); n = a['count'] * {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']] * 4; assert a['componentType'] == 5126 and 'byteStride' not in v
        doc['accessors'].append({k: a[k] for k in ('componentType', 'count', 'type', 'min', 'max') if k in a} | dict(bufferView=block(sb[o:o + n]))); done[i] = len(doc['accessors']) - 1
    return done[i]
for a in sd['animations']:
    if a['name'] == 'Walking': continue
    A_ = dict(name=a['name'], channels=[], samplers=[])
    for c in a['channels']:
        t = c['target']; hip = sd['nodes'][t['node']]['name'].lower().endswith('hips')
        if t['path'] != 'rotation' and not (hip and t['path'] == 'translation'): continue
        s = a['samplers'][c['sampler']]; A_['channels'].append(dict(sampler=len(A_['samplers']), target=t)); A_['samplers'].append(dict(input=borrow(s['input']), output=borrow(s['output']), interpolation=s.get('interpolation', 'LINEAR')))
    doc['animations'].append(A_)
rgb = (img * 255 + .5).astype(np.uint8); b = io.BytesIO(); Image.fromarray(rgb).save(b, 'WEBP', quality=93, method=6)
doc.update(images=[dict(mimeType='image/webp', bufferView=block(b.getvalue()))], textures=[dict(extensions={'EXT_texture_webp': {'source': 0}})], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'],
           materials=[dict(name='Night sky', pbrMetallicRoughness=dict(baseColorTexture={'index': 0}, metallicFactor=0))], buffers=[dict(byteLength=len(data))])
js = json.dumps(doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); out.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(data), len(js), b'JSON') + js + struct.pack('<I4s', len(data), b'BIN\0') + data)
# ---------- what the wardrobe may recolor
lin = np.where(img <= .04045, img / 12.92, ((img + .055) / 1.055) ** 2.4) @ A(.2126, .7152, .0722); mask = np.zeros((SIZE, SIZE, 3), np.uint8); info = dict(model='mage.glb', size=SIZE, zones={})
for i, z in enumerate(('main', 'trim', 'metal')): s = (zone == i + 1); mask[..., i] = s * 255 * (1 - keep * (i == 0)); s = s & cov; info['zones'][z] = dict(lum=round(float(np.percentile(lin[s], (80, 60, 60)[i])), 5), share=round(float(s.mean()), 4), color='#%02x%02x%02x' % tuple(int(x) for x in rgb[s].mean(0)))
info['note'] = 'Painted by tools/blender-heroes/sculpt/build.py. RGB = cloth, braid, brass.'; Image.fromarray(mask).save(out.with_suffix('.dye.png'), optimize=True); out.with_suffix('.dye.json').write_text(json.dumps(info, indent=2) + '\n')
hz = (zone == 4); Image.fromarray((hz * 255).astype(np.uint8)).save(out.with_suffix('.hair.png'), optimize=True); out.with_suffix('.hair.json').write_text(json.dumps(dict(lum=round(float(np.percentile(lin[hz & cov], 88)), 5))) + '\n')
Image.fromarray(rgb).save('/tmp/mage_atlas.png'); log(len(tri), 'triangles', base, 'vertices', out.stat().st_size, 'bytes', 'height', pos[:, 1].min(), pos[:, 1].max())
