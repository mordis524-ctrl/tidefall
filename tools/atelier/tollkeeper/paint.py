"""The Tollkeeper's picture for the game's toon light: the small detail of the original (its normal map, its metal) is painted into the colors,
because the game's shader reads colors only. Also the glow map: red = the crack in the bell, green = the seams of the armor."""
import io, sys, subprocess, numpy as np, cv2
from PIL import Image
from rig import load, ss, V

def image(m, i):
    j, b, s = m['j'], m['b'], m['s']; im = j['images'][j['textures'][i]['source']]; bv = j['bufferViews'][im['bufferView']]; o = s + bv.get('byteOffset', 0); return np.asarray(Image.open(io.BytesIO(bytes(b[o:o + bv['byteLength']]))).convert('RGB')) / 255.

def raster(uv, t, attrs, S):
    """values at the corners, spread over the picture"""
    out = np.zeros((S, S, attrs.shape[1]), np.float32); hit = np.zeros((S, S), bool); P = uv * S - .5
    for tri in t:
        p = P[tri]; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 1, S - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); a, b, c = p; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9: continue
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; w2 = 1 - w0 - w1; k = (w0 > -.04) & (w1 > -.04) & (w2 > -.04)
        if k.any(): out[Y[k], X[k]] = np.stack([w0[k], w1[k], w2[k]], 1) @ attrs[tri]; hit[Y[k], X[k]] = True
    return out, hit

def bleed(img, hit, n=12):
    img = img.astype(np.float32).copy(); h = hit.astype(np.float32)
    for _ in range(n):
        b = cv2.blur(img * h[..., None], (3, 3)); w = cv2.blur(h, (3, 3)); new = (h < .5) & (w > 0); img[new] = b[new] / w[new][:, None]; h[new] = 1
    return img

def tangents(m):
    v, uv, t = m['v'], m['uv'], m['t']; e1, e2 = v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]; d1, d2 = uv[t[:, 1]] - uv[t[:, 0]], uv[t[:, 2]] - uv[t[:, 0]]; r = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; r = np.where(abs(r) < 1e-12, 1e-12, r)[:, None]
    T = (e1 * d2[:, 1:] - e2 * d1[:, 1:]) / r; B = (e2 * d1[:, :1] - e1 * d2[:, :1]) / r; TT, BB = np.zeros_like(v), np.zeros_like(v)
    for q in range(3): np.add.at(TT, t[:, q], T / (np.linalg.norm(T, axis=1)[:, None] + 1e-9)); np.add.at(BB, t[:, q], B / (np.linalg.norm(B, axis=1)[:, None] + 1e-9))
    return TT, BB

def ao(path, S=1024, samples=20):
    """how much sky every spot sees (Blender, Cycles on the processor, few samples, then smoothed)"""
    out = path + '.ao.png'; code = f"""
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath={path!r}); o=[a for a in bpy.data.objects if a.type=='MESH'][0]
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples={samples}; s.render.threads_mode='FIXED'; s.render.threads=2
w=bpy.data.worlds.new('w'); s.world=w; w.light_settings.distance=.35
im=bpy.data.images.new('ao',{S},{S}); mt=bpy.data.materials.new('m'); mt.use_nodes=True; n=mt.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; mt.node_tree.nodes.active=n; o.data.materials.clear(); o.data.materials.append(mt)
bpy.context.view_layer.objects.active=o; o.select_set(True); s.render.bake.margin=8; bpy.ops.object.bake(type='AO'); im.filepath_raw={out!r}; im.file_format='PNG'; im.save()
"""
    subprocess.run([sys.executable, '-c', code], check=True, stdout=subprocess.DEVNULL); a = cv2.imread(out, 0) / 255.; return cv2.bilateralFilter(a.astype(np.float32), 7, .18, 4)

def hsv(c): return cv2.cvtColor(c.astype(np.float32), cv2.COLOR_RGB2HSV)
def rgb(h): return cv2.cvtColor(h.astype(np.float32), cv2.COLOR_HSV2RGB)

def shade(m, path, S=2048, club=False):
    col = m['im']; col = cv2.resize(col.astype(np.float32), (S, S), interpolation=cv2.INTER_AREA) if col.shape[0] != S else col.astype(np.float32)
    nm = cv2.resize(image(m, m['j']['materials'][0]['normalTexture']['index']).astype(np.float32), (S, S)) * 2 - 1; mr = cv2.resize(image(m, m['j']['materials'][0]['pbrMetallicRoughness']['metallicRoughnessTexture']['index']).astype(np.float32), (S, S))
    TT, BB = tangents(m); A, hit = raster(m['uv'], m['t'], np.hstack([m['n'], TT, BB, m['v']]), S); n = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9)
    N0 = n(A[..., :3]); N = n(n(A[..., 3:6]) * nm[..., :1] * 1.25 + n(A[..., 6:9]) * -nm[..., 1:2] * 1.25 + N0 * nm[..., 2:]); pos = A[..., 9:]
    a = cv2.resize(ao(path), (S, S)); metal = mr[..., 2:]; rough = mr[..., 1:2]
    key = np.clip(N @ n(V(.35, .70, .62)), 0, 1)[..., None]; sky = (.5 + .5 * N[..., 1:2]); rel = np.clip((N * N0).sum(-1, keepdims=True), 0, 1); cav = np.clip((N - N0) @ V(.3, .75, .5), -.6, .6)[..., None]    # rivets, engraving and weave stand out
    h = hsv(col); H, S_, V_ = h[..., :1], h[..., 1:2], h[..., 2:]
    r, g, b = col[..., :1], col[..., 1:2], col[..., 2:]
    navy = ss(195, 212, H) * ss(262, 246, H) * ss(.3, .5, S_); teal = ss(150, 162, H) * ss(200, 188, H) * ss(.25, .45, S_); gold = ss(12, 24, H) * ss(62, 50, H) * ss(.22, .4, S_)
    hot = teal * ss(.42, .62, g) * ss(1.45, 1.9, g / (r + .02))                                          # the painted glow
    v2 = V_ ** .74; out = rgb(np.concatenate([H, np.clip(S_ * 1.04, 0, 1), v2], -1))
    deep, mid, top = V(.035, .058, .215), V(.085, .175, .52), V(.15, .33, .78); L = np.clip(.14 + .50 * key + .30 * sky * a[..., None] + .55 * cav + .35 * (V_ - .22), 0, 1)
    paint = np.where(L < .5, deep + (mid - deep) * (L / .5), mid + (top - mid) * ((L - .5) / .5) ** 1.5); out = out * (1 - navy) + (paint * .88 + out * .12) * navy
    if club: v3 = V_ ** .8; out = rgb(np.concatenate([H, np.clip(S_ * 1.12, 0, 1), v3], -1))
    lum = .56 + .46 * key + .34 * sky + .55 * cav; lit = out * (lum * (1 - navy) + (.86 + .16 * key) * navy)
    warm = gold * (1 if club else 1); lit = lit * (1 + .16 * warm) + warm * V(.10, .055, .0) * key
    half = n(V(.35, .70, .62) + V(0, .25, 1)); sp = np.clip(N @ half, 0, 1)[..., None]; lit += metal * (1 - rough * .6) * (sp ** 26) * (V(.12, .20, .36) * navy + V(.62, .50, .30) * (1 - navy)) * .55
    dark = a[..., None]; lit *= .50 + .50 * ss(.05, .85, dark) + 0 * dark; lit = lit * (1 - .35 * (1 - ss(.1, .7, dark)) * V(1, .8, .35))
    lit = lit * (1 - hot) + (V(.16, .62, .56) * (.7 + .3 * key)) * hot                                     # the light itself comes from the glow map
    return np.clip(bleed(np.clip(lit, 0, .97), hit), 0, 1), dict(hot=hot[..., 0], pos=pos, hit=hit)

def glow(m, info):
    p = info['pos']; r = np.hypot(p[..., 0], p[..., 2]); hot = cv2.GaussianBlur(info['hot'].astype(np.float32), (0, 0), 1.2); up = ss(.50, .54, p[..., 1]) * (r < .235); cloth = (p[..., 1] < .12) & (abs(p[..., 0]) < .15)
    red = hot * up; green = hot * (1 - up) * ~cloth; near = cv2.GaussianBlur((red * (abs(p[..., 0]) < .06)).astype(np.float32), (0, 0), 14); blue = np.clip(near * 1.6, 0, 1) * up      # blue = the bronze next to the crack, which the light spills on
    return bleed(np.stack([red, green, blue], -1), info['hit'])

if __name__ == '__main__':
    import os; raw = os.environ['TOLL_RAW']
    for f, c in (('tollkeeper_body_30k', False), ('tollkeeper_club_6k', True)):
        m = load(f'{raw}/{f}.glb'); im, info = shade(m, f'{raw}/{f}.glb', club=c); Image.fromarray((im * 255).astype(np.uint8)).save(f'{raw}/{f}.paint.png')
        if not c: Image.fromarray((np.clip(glow(m, info), 0, 1) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(f'{raw}/{f}.glow.png')
