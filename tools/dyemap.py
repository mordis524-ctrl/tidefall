#!/usr/bin/env python3
"""DYE MAP MAKER: builds a first dye map (mask texture) for a hero class model, straight from its texture colors.

  python3 tools/dyemap.py assets/models/hero_f.glb            # writes hero_f.dye.png + hero_f.dye.json next to it
  python3 tools/dyemap.py assets/models/hero_f.glb --preview   # also writes hero_f.dye-preview.png (for checking)
  python3 tools/dyemap.py hero.glb --set 3=metal --set 7=skip  # fix a color group by hand (numbers from the printout)

How it works:
  1. Reads the model's base color texture and its triangles. Every texel learns how high on the body it sits
     (0 = feet, 1 = top of the head), by drawing the triangles into texture space.
  2. Groups the texels by color (k-means in Lab color space, so groups match what the eye sees).
  3. Sorts each group into a dye zone:
       skip  = skin (peach, shows on the face), hair and eyes (groups that live mostly on the head), very dark lines
       metal = grey/silver or gold/brass highlights (buckles, studs, crowns); on plate armor the big grey becomes main
       main  = the biggest cloth/plate color (and colors close to it)
       trim  = everything else (edges, straps, belts, leather, second cloth)
  4. Saves the mask as PNG: red = main, green = trim, blue = metal (0 or 255), same layout as the texture.
     The head (from just above the neck bone up) never takes dye unless --keep-head (for a full helm).
     The JSON next to it keeps each zone's average brightness (the dye shader keeps light and shade relative to
     it) and the color groups, for checking and for --set fixes.

Only reads the model; never changes it. Needs numpy and Pillow.
"""
import argparse, io, json, struct, sys
import numpy as np
from PIL import Image, ImageFilter

SIZE = 512          # mask resolution (the shader filters it smoothly; the texture itself is usually 1024)
HEAD = .84          # texels above this height count as head


def read_glb(path):
    b = open(path, 'rb').read()
    if b[:4] != b'glTF': sys.exit('not a GLB file: ' + path)
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    bin0 = 20 + jl + 8
    return j, b, bin0


def accessor(j, b, bin0, idx):
    a = j['accessors'][idx]; bv = j['bufferViews'][a['bufferView']]
    comp = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8, 5122: np.int16, 5120: np.int8}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    start = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    item = np.dtype(comp).itemsize * n
    stride = bv.get('byteStride', item)
    raw = np.frombuffer(b, dtype=np.uint8, count=stride * (a['count'] - 1) + item, offset=start)
    rows = np.lib.stride_tricks.as_strided(raw, shape=(a['count'], item), strides=(stride, 1))
    out = np.ascontiguousarray(rows).view(comp).reshape(a['count'], n).astype(np.float64)
    if a.get('normalized'):
        out /= {np.uint8: 255, np.uint16: 65535, np.int8: 127, np.int16: 32767}.get(comp, 1)
    return out


def base_texture(j, b, bin0, prim):
    mat = j['materials'][prim.get('material', 0)]
    tex = j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]
    src = tex.get('source')
    if src is None:   # webp / basis extensions keep the image index there
        src = next(iter(tex.get('extensions', {}).values()))['source']
    bv = j['bufferViews'][j['images'][src]['bufferView']]
    data = b[bin0 + bv.get('byteOffset', 0): bin0 + bv.get('byteOffset', 0) + bv['byteLength']]
    return Image.open(io.BytesIO(data)).convert('RGB')


def heights(j, b, bin0, prim, size):
    """Per texel: height on the body (0..1, -1 where no triangle uses the texel)."""
    pos = accessor(j, b, bin0, prim['attributes']['POSITION'])
    uv = accessor(j, b, bin0, prim['attributes']['TEXCOORD_0'])
    idx = accessor(j, b, bin0, prim['indices']).astype(np.int64).reshape(-1, 3) if 'indices' in prim else np.arange(len(pos)).reshape(-1, 3)
    ext = pos.max(0) - pos.min(0)
    axis = 1 if ext[1] >= ext[2] else 2          # same rule as the game's hair recolor: tallest of Y / Z is up
    h = (pos[:, axis] - pos[:, axis].min()) / max(ext[axis], 1e-9)
    hm = np.full((size, size), -1.0)
    px = uv * size                                # glTF UVs: (0,0) = top-left of the image, matches PIL rows
    for t in idx:
        p = px[t]; x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int)
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, size - 1), min(y1, size - 1)
        if x1 < x0 or y1 < y0: continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        (ax, ay), (bx, by), (cx, cy) = p
        d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-12: continue
        w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / d
        w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / d
        w2 = 1 - w0 - w1
        e = -.6 / size * max(1, abs(d) ** -.5)   # a hair of slack so thin triangles still cover their texels
        inside = (w0 >= e) & (w1 >= e) & (w2 >= e)
        if not inside.any(): continue
        hv = w0 * h[t[0]] + w1 * h[t[1]] + w2 * h[t[2]]
        sub = hm[y0:y1 + 1, x0:x1 + 1]
        sub[inside] = np.maximum(sub[inside], hv[inside])
    return hm


def head_cut(j, b, bin0, prim):
    """Height (0..1) where the head starts: 60% of the way from the Neck bone to the Head bone (from the rig's
    bind pose), so the chin and face are never dyed but a collar is. Falls back to HEAD without a rig."""
    try:
        pos = accessor(j, b, bin0, prim['attributes']['POSITION'])
        ext = pos.max(0) - pos.min(0); axis = 1 if ext[1] >= ext[2] else 2
        skin = j['skins'][0]; ibm = accessor(j, b, bin0, skin['inverseBindMatrices']).reshape(-1, 4, 4)
        at = {}
        for i, n in enumerate(skin['joints']):
            name = j['nodes'][n].get('name', '').split(':')[-1]
            if name in ('mixamorigNeck', 'Neck', 'mixamorigHead', 'Head'):
                p = np.linalg.inv(ibm[i].T)[:3, 3]    # glTF matrices are column-major
                at['neck' if 'Neck' in name else 'head'] = (p[axis] - pos[:, axis].min()) / ext[axis]
        return float(at['neck'] + .6 * (at['head'] - at['neck']))
    except (KeyError, IndexError, np.linalg.LinAlgError):
        return HEAD


def srgb_to_linear(c):
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def to_lab(rgb):
    lin = srgb_to_linear(rgb)
    m = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]])
    xyz = lin @ m.T / np.array([.95047, 1, 1.08883])
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)


def kmeans(x, k, iters=30, seed=1):
    rng = np.random.default_rng(seed)
    c = x[rng.choice(len(x), 1)]
    for _ in range(1, k):                          # k-means++ start
        d = ((x[:, None] - c[None]) ** 2).sum(-1).min(1)
        c = np.vstack([c, x[rng.choice(len(x), 1, p=d / d.sum())]])
    for _ in range(iters):
        lab = ((x[:, None] - c[None]) ** 2).sum(-1).argmin(1)
        for i in range(k):
            if (lab == i).any(): c[i] = x[lab == i].mean(0)
    return c, lab


def classify(groups):
    """groups: list of dicts with L, a, b, C, hue, share, head, face. Adds 'zone' and 'why' to each."""
    for g in groups:
        skin = 25 <= g['hue'] <= 72 and 12 <= g['C'] <= 48 and g['L'] >= 52 and g['face'] > .05
        if skin: g['zone'], g['why'] = 'skip', 'skin'
        elif g['head'] > .55: g['zone'], g['why'] = 'skip', 'head only (hair, eyes, face)'
        elif g['L'] < 9: g['zone'], g['why'] = 'skip', 'near black'
        elif g['C'] < 11 and g['L'] > 45: g['zone'], g['why'] = 'metal', 'grey / silver'
        elif 60 <= g['hue'] <= 100 and g['C'] > 38 and g['L'] > 45: g['zone'], g['why'] = 'metal', 'gold / brass'
        else: g['zone'], g['why'] = None, ''
    grey = sum(g['share'] for g in groups if g['why'] == 'grey / silver')
    dyeable = sum(g['share'] for g in groups if g['zone'] != 'skip')
    # Plate armor: when silver covers most of the outfit, the plate (light and mid greys) is the main color,
    # gold stays metal, and everything else (dark mail, padding, leather, cloth) is trim.
    if dyeable and grey / dyeable > .38:
        for g in groups:
            if g['zone'] == 'skip' or g['why'] == 'gold / brass': continue
            if g['C'] < 11 and g['L'] > 35: g['zone'], g['why'] = 'main', 'plate (grey)'
            else: g['zone'], g['why'] = 'trim', 'second color'
        return
    open_ = [g for g in groups if g['zone'] is None]
    if not open_: return
    # Color families: same hue (within 30 degrees) and not too far apart in brightness; greys form their own family.
    def same(g, h):
        if (g['C'] < 15) != (h['C'] < 15): return False
        if abs(g['L'] - h['L']) > 30: return False
        if g['C'] < 15: return True
        d = abs(g['hue'] - h['hue']) % 360
        return min(d, 360 - d) < 30
    best, best_share = None, -1
    for g in open_:
        fam = [h for h in open_ if same(g, h)]
        share = sum(h['share'] for h in fam)
        if share > best_share: best, best_share = g, share
    for g in open_:
        if same(best, g): g['zone'], g['why'] = 'main', 'main color family'
        else: g['zone'], g['why'] = 'trim', 'second color'


def main():
    global SIZE
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('glb'); ap.add_argument('--k', type=int, default=12, help='number of color groups')
    ap.add_argument('--set', action='append', default=[], help='N=zone (main, trim, metal, skip) to fix a group by hand')
    ap.add_argument('--keep-head', action='store_true', help='let dye reach the head (full helms); by default the head is never dyed')
    ap.add_argument('--preview', action='store_true', help='also write a picture of the zones over the texture')
    ap.add_argument('--size', type=int, default=SIZE, help='mask size in texels (1024 gives crisper emblem and seam edges)')
    ap.add_argument('--hard-emblems', action='store_true', help='old way: leave emblems undyed with a hard edge (no .emblem.png)')
    ap.add_argument('--no-emblems', action='store_true', help="don't protect light emblems painted on the main cloth")
    args = ap.parse_args()
    SIZE = args.size
    j, b, bin0 = read_glb(args.glb)
    prim = j['meshes'][0]['primitives'][0]
    tex = base_texture(j, b, bin0, prim).resize((SIZE, SIZE), Image.LANCZOS)
    rgb = np.asarray(tex, dtype=np.float64) / 255
    hm = heights(j, b, bin0, prim, SIZE)
    cut = head_cut(j, b, bin0, prim)
    used = hm >= 0
    pix = rgb[used]; lab = to_lab(pix); hv = hm[used]
    if SIZE == 512: base_lab = lab
    else:   # color groups always come from the 512 version, so group numbers (and --set fixes) match at any --size
        t5 = np.asarray(base_texture(j, b, bin0, prim).resize((512, 512), Image.LANCZOS), dtype=np.float64) / 255
        base_lab = to_lab(t5[heights(j, b, bin0, prim, 512) >= 0])
    sample = np.random.default_rng(2).choice(len(base_lab), min(len(base_lab), 40000), replace=False)
    cent, _ = kmeans(base_lab[sample], args.k)
    group = ((lab[:, None] - cent[None]) ** 2).sum(-1).argmin(1)
    groups = []
    for i in range(args.k):
        m = group == i; n = int(m.sum())
        if not n: groups.append(None); continue
        L, a, bb = lab[m].mean(0)
        hh = hv[m]
        groups.append(dict(id=i, L=float(L), a=float(a), b=float(bb), C=float(np.hypot(a, bb)), hue=float(np.degrees(np.arctan2(bb, a)) % 360),
                           share=n / len(lab), head=float((hh > HEAD).mean()), face=float(((hh > HEAD - .04) & (hh < .95)).mean()),
                           rgb='#%02x%02x%02x' % tuple(int(v * 255) for v in pix[m].mean(0))))
    real = [g for g in groups if g]
    classify(real)
    for s in args.set:
        n, z = s.split('='); g = groups[int(n)]
        if g and z in ('main', 'trim', 'metal', 'skip'): g['zone'], g['why'] = z, 'set by hand'
    zone_of = np.array([{'main': 0, 'trim': 1, 'metal': 2}.get(g['zone'], -1) if g else -1 for g in groups])
    z = zone_of[group]
    # Hair-colored texels below the head (boots, belts in the same brown as the hair) take the zone of their
    # nearest color group that does take dye, so they don't stay as odd natural-colored spots.
    head_only = np.array([bool(g) and g['why'] == 'head only (hair, eyes, face)' for g in groups])
    stray = head_only[group] & (hv < cut)
    ok = np.array([bool(g) and g['zone'] in ('main', 'trim', 'metal') for g in groups])
    if stray.any() and ok.any():
        d = ((lab[stray][:, None] - cent[None]) ** 2).sum(-1); d[:, ~ok] = np.inf
        z[stray] = zone_of[d.argmin(1)]
    if not args.keep_head: z = np.where(hv > cut, -1, z)   # face, hair and hats keep their own colors
    # clean up speckles where two color groups mix in one painted area: each texel takes its neighbors' most common zone
    lab_img = np.full((SIZE, SIZE), 4, np.uint8); lab_img[used] = np.where(z < 0, 3, z)
    smooth = np.asarray(Image.fromarray(lab_img).filter(ImageFilter.ModeFilter(5 if SIZE <= 512 else 9)))
    keep = used & (smooth < 4)
    z = np.where(keep[used], np.where(smooth[used] == 3, -1, smooth[used].astype(int)), z)
    if not args.keep_head: z = np.where(hv > cut, -1, z)
    # EMBLEMS: a light, pale shape painted on the main cloth (the tide wave on the Warrior's tabard) keeps its own
    # color, so dyeing trim or metal doesn't blotch it. Tiny bits (rivets) and big areas are left alone.
    emblem = None
    if not args.no_emblems:
        from scipy import ndimage
        k = SIZE / 512                                     # tidy-up sizes were tuned at 512
        zi = np.full((SIZE, SIZE), -2); zi[used] = z
        Li = np.zeros((SIZE, SIZE)); Li[used] = lab[:, 0]
        Ci = np.zeros((SIZE, SIZE)); Ci[used] = np.hypot(lab[:, 1], lab[:, 2])
        mainL = float(np.median(Li[zi == 0])) if (zi == 0).any() else 30.
        # pale = clearly lighter than the main cloth and not colorful, in any zone (part of a stroke can land in main)
        pale = used & (zi >= 0) & (Li > mainL + 14) & (Ci < 22)
        lbl, n = ndimage.label(pale)
        kept = 0; protect = np.zeros((SIZE, SIZE), bool)
        for i, sl in enumerate(ndimage.find_objects(lbl), 1):
            comp = lbl[sl] == i; area = int(comp.sum())
            if area < 30 * k * k or area > .03 * used.sum(): continue
            r = int(round(3 * k)) + 1
            pad = tuple(slice(max(a.start - r, 0), a.stop + r) for a in sl)
            cp = lbl[pad] == i
            ring = ndimage.binary_dilation(cp, iterations=max(2, int(round(2 * k)))) & ~cp & (zi[pad] > -2)
            if not ring.any() or (zi[pad][ring] == 0).mean() <= .5: continue
            # the shape plus its soft painted edge: neighbors a bit lighter than the cloth belong to the stroke too
            # follow the stroke into its shaded parts (still lighter than the cloth), staying near this shape
            near = ndimage.binary_dilation(cp, iterations=r) & used[pad] & (zi[pad] >= 0)
            body = ndimage.binary_propagation(cp, mask=near & (Li[pad] > mainL + 8) & (Ci[pad] < 24))
            edge = ndimage.binary_dilation(body, iterations=max(1, int(round(1.5 * k)))) & near & (Li[pad] > mainL + 4)
            protect[pad] |= body | edge; kept += 1
        # small pale bits right next to a kept emblem (a short stroke segment cut off by shading) belong to it too
        if kept:
            close = ndimage.binary_dilation(protect, iterations=max(2, int(round(4 * k))))
            for i, sl in enumerate(ndimage.find_objects(lbl), 1):
                comp = lbl[sl] == i
                if comp.sum() >= 4 and (close[sl] & comp).any() and not (protect[sl] & comp).all():
                    grow = ndimage.binary_dilation(comp, iterations=max(1, int(round(1.5 * k)))) & used[sl] & (Li[sl] > mainL + 4)
                    protect[sl] |= comp | grow
        # fill pinholes inside strokes so no dyed specks sit in the white
        protect = ndimage.binary_closing(protect, iterations=max(1, int(round(k)))) & used
        # SOFT EMBLEM: the cloth under and around the emblem takes the main dye like the rest of the cloth, and a grey
        # emblem map (<name>.emblem.png, white = emblem) lays a clean neutral emblem color back on top in the shader
        # (js/looks/dye.js). Edge texels get a share by how pale they are, so the edge fades from dye to emblem with
        # none of the original cloth color left over (a dark rim on black dye, a blue rim on white).
        if protect.any() and not args.hard_emblems:
            core = protect & (Li > mainL + 14) & (Ci < 22)
            coreL = float(np.median(Li[core])) if core.any() else mainL + 30
            ev = np.where(core, 1., np.clip((Li - mainL - 3) / max(coreL - mainL - 3, 1), 0, 1)) * protect
            soft = np.asarray(Image.fromarray((ev * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5 * k))).astype(np.float64)
            ev = np.where(ndimage.binary_dilation(protect, iterations=1), np.maximum(soft, ev * 255 * core), 0)
            emblem = dict(mask=protect.copy(), map=ev.astype(np.uint8), rgb=np.median(rgb[core if core.any() else protect], 0))
            zi[protect] = 0
        else:
            zi[protect] = -1
        if kept: print(f"  kept {kept} emblem shape(s) on the main cloth out of the dye ({'soft' if emblem else 'hard'})")
        z = zi[used]
    mask = np.zeros((SIZE, SIZE, 3), np.uint8)
    flat = np.zeros((len(z), 3), np.uint8)
    for c in range(3): flat[z == c, c] = 255
    mask[used] = flat
    # spread zone colors a few texels past each UV island's edge, so filtering never pulls in the empty background
    img = Image.fromarray(mask)
    grow = img.filter(ImageFilter.MaxFilter(5))
    out = np.where(used[..., None], mask, np.asarray(grow))
    Image.fromarray(out.astype(np.uint8)).save(args.glb[:-4] + '.dye.png', optimize=True)
    lum = srgb_to_linear(pix) @ np.array([.2126, .7152, .0722])
    zones = {}
    emb_used = emblem['mask'][used] if emblem else np.zeros(len(z), bool)
    for c, name in enumerate(['main', 'trim', 'metal']):
        sel = (z == c) & ~emb_used   # the emblem doesn't count toward the cloth's brightness
        zones[name] = {'lum': round(float(np.median(lum[sel])), 4) if sel.any() else .2, 'share': round(float(sel.mean()), 3),
                       'color': '#%02x%02x%02x' % tuple(int(v * 255) for v in pix[sel].mean(0)) if sel.any() else None}
    info = {'model': args.glb.split('/')[-1], 'size': SIZE, 'zones': zones,
            'groups': [{k: (round(v, 3) if isinstance(v, float) else v) for k, v in g.items()} for g in real],
            'note': 'made by tools/dyemap.py; red = main, green = trim, blue = metal; fix with --set N=zone'}
    import os
    if emblem:
        Image.fromarray(emblem['map']).save(args.glb[:-4] + '.emblem.png', optimize=True)
        lin = srgb_to_linear(emblem['rgb'][None])[0]
        info['emblem'] = {'color': '#%02x%02x%02x' % tuple(int(v * 255) for v in emblem['rgb']),
                          'lum': round(float(lin @ np.array([.2126, .7152, .0722])), 4), 'map': args.glb.split('/')[-1][:-4] + '.emblem.png'}
    elif os.path.exists(args.glb[:-4] + '.emblem.png'):
        os.remove(args.glb[:-4] + '.emblem.png')   # no soft emblem this time: don't leave an old map behind
    json.dump(info, open(args.glb[:-4] + '.dye.json', 'w'), indent=1)
    print(f"{args.glb}: {used.mean():.0%} of the texture is used, head starts at {cut:.2f} of the height")
    for g in sorted(real, key=lambda g: -g['share']):
        print(f"  group {g['id']:2d} {g['rgb']} {g['share']:5.1%}  L{g['L']:3.0f} C{g['C']:3.0f} hue{g['hue']:4.0f}  head {g['head']:.2f}  -> {g['zone']:5s} ({g['why']})")
    print('  zones:', {k: (v['color'], v['share']) for k, v in zones.items()})
    if args.preview:
        tint = {0: (255, 70, 70), 1: (60, 220, 90), 2: (80, 140, 255)}
        pv = (rgb * 255).astype(np.float64) * .35
        for c, col in tint.items():
            sel = np.zeros_like(used); sel[used] = z == c
            pv[sel] = pv[sel] + np.array(col) * .65
        skip = np.zeros_like(used); skip[used] = z < 0
        pv[skip] = rgb[skip] * 255 * .9
        Image.fromarray(np.clip(pv, 0, 255).astype(np.uint8)).save(args.glb[:-4] + '.dye-preview.png')


if __name__ == '__main__':
    main()
