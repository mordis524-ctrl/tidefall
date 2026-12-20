#!/usr/bin/env python3
"""HAIR MAP MAKER: marks which texels of a hero model are the hair on top of the head, so the hair color only
changes the hair (not stubble, eyebrows, eyelashes or brown armor near the shoulders).

  python3 tools/hairmap.py assets/models/hero_warrior.glb            # writes hero_warrior.hair.png + .hair.json
  python3 tools/hairmap.py assets/models/hero_warrior.glb --preview  # also hero_warrior.hair-preview.png
  python3 tools/hairmap.py hero.glb --brows                          # let the hair color reach the eyebrows too
  python3 tools/hairmap.py hero.glb --front -1                       # force the facing (found from the face skin otherwise)

How it works:
  1. Draws the triangles into texture space, so every texel knows where it sits on the body (height, side, front).
  2. Hair = texels on the head (above the neck, from the rig) that are not skin colored, close to the color found
     on the very top of the head, and either up past the hairline on the face side or anywhere on the back and
     sides of the head above the ears. Jaw stubble, eyes and brows sit on the face below the hairline, so they stay.
  3. Saves a grey mask (white = hair) with the texture's layout, plus the hair's median brightness (the shader
     keeps the hair's own light and shade relative to it). Never changes the model. Needs numpy and Pillow.
"""
import argparse, json
import numpy as np
from PIL import Image, ImageFilter
from dyemap import read_glb, accessor, base_texture, head_cut, to_lab, srgb_to_linear, kmeans

SIZE = 512


def position_maps(j, b, bin0, prim, size):
    """Per texel: model position scaled 0..1 per axis (x, up, depth); -1 where no triangle uses the texel."""
    pos = accessor(j, b, bin0, prim['attributes']['POSITION'])
    uv = accessor(j, b, bin0, prim['attributes']['TEXCOORD_0'])
    idx = accessor(j, b, bin0, prim['indices']).astype(np.int64).reshape(-1, 3) if 'indices' in prim else np.arange(len(pos)).reshape(-1, 3)
    ext = pos.max(0) - pos.min(0)
    up = 1 if ext[1] >= ext[2] else 2
    depth = 2 if up == 1 else 1
    n = (pos - pos.min(0)) / np.maximum(ext, 1e-9)
    P = np.stack([n[:, 0], n[:, up], n[:, depth]], 1)
    pm = np.full((size, size, 3), -1.0)
    px = uv * size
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
        e = -.6 / size * max(1, abs(d) ** -.5)
        inside = (w0 >= e) & (w1 >= e) & (w2 >= e)
        if not inside.any(): continue
        for c in range(3):
            v = w0 * P[t[0], c] + w1 * P[t[1], c] + w2 * P[t[2], c]
            sub = pm[y0:y1 + 1, x0:x1 + 1, c]
            sub[inside] = v[inside]
    return pm, P


def island_map(j, b, bin0, prim, size):
    """Per texel: id of the connected mesh piece (UV island) drawn there, -1 where none. Pieces = triangles joined by
    shared vertices, so every separate hair strand/clump is its own piece."""
    uv = accessor(j, b, bin0, prim['attributes']['TEXCOORD_0'])
    idx = accessor(j, b, bin0, prim['indices']).astype(np.int64).reshape(-1, 3) if 'indices' in prim else np.arange(len(uv)).reshape(-1, 3)
    par = np.arange(len(uv))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for t in idx:
        r0 = find(t[0])
        for v in t[1:]:
            r = find(v)
            if r != r0: par[r] = r0
    comp = np.array([find(t[0]) for t in idx])
    im = np.full((size, size), -1, np.int64)
    px = uv * size
    for t, c in zip(idx, comp):
        p = px[t]; x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int)
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, size - 1), min(y1, size - 1)
        if x1 < x0 or y1 < y0: continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        (ax, ay), (bx, by), (cx, cy) = p
        d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-12: continue
        w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / d
        w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / d
        e = -.6 / size * max(1, abs(d) ** -.5)
        inside = (w0 >= e) & (w1 >= e) & (1 - w0 - w1 >= e)
        im[y0:y1 + 1, x0:x1 + 1][inside] = c
    return im


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('glb')
    ap.add_argument('--hairline', type=float, default=.66, help='on the face side, hair starts this far up the head (0 = chin level, 1 = top)')
    ap.add_argument('--back', type=float, default=.06, help='on the back of the head, hair reaches down to this height of the head')
    ap.add_argument('--side', type=float, default=.45, help='on the sides (by the ears and jaw), hair reaches down to this height')
    ap.add_argument('--sideburns', type=float, default=.22, help='sideburns take the hair color down to this height of the head (1 = off)')
    ap.add_argument('--burn-width', type=float, default=.38, help='how far out from the middle of the face (0..1) sideburns start')
    ap.add_argument('--brows', action='store_true', help='let the hair color reach the eyebrows too')
    ap.add_argument('--front', type=float, default=0, help='+1 if the model faces +Z, -1 if it faces -Z; 0 = find it from where the face skin is')
    ap.add_argument('--match', type=float, default=14, help='how close (Lab distance) a texel must be to some color found on top of the head')
    ap.add_argument('--islands', type=float, default=.25, help='a strand piece that is at least this share hair becomes hair whole (catches darker painted tips and edges); 0 = off')
    ap.add_argument('--preview', action='store_true')
    args = ap.parse_args()

    j, b, bin0 = read_glb(args.glb)
    prim = j['meshes'][0]['primitives'][0]
    tex = base_texture(j, b, bin0, prim).resize((SIZE, SIZE), Image.LANCZOS)
    rgb = np.asarray(tex, dtype=np.float64) / 255
    pm, P = position_maps(j, b, bin0, prim, SIZE)
    cut = head_cut(j, b, bin0, prim)
    used = pm[..., 1] >= 0
    h = pm[..., 1]
    head = used & (h > cut)
    # head frame from the head's own vertices: center (side, depth) and depth extent
    hv = P[P[:, 1] > cut]
    cx, cz = np.median(hv[:, 0]), np.median(hv[:, 2])
    dz = max(hv[:, 2].max() - hv[:, 2].min(), 1e-6)
    rel = (h - cut) / max(1 - cut, 1e-6)                           # 0 = chin level, 1 = top of the head
    lab = np.zeros(rgb.shape); lab[used] = to_lab(rgb[used])
    depth = (pm[..., 2] - cz) / dz
    sign = args.front
    if not sign:   # which way the face points: the side of the head where the light, peachy skin is
        sk = head & (lab[..., 0] > 60) & (lab[..., 1] > 8) & (lab[..., 1] < 30) & (rel > .3) & (rel < .7)
        sign = 1 if not sk.any() or np.median(depth[sk]) >= 0 else -1
    front = sign * depth                                            # > 0 on the face side
    L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
    C = np.hypot(A, B); hue = np.degrees(np.arctan2(B, A)) % 360
    whites = (L > 82) & (C < 10)
    def sample(mask, n=600, seed=3):
        x = lab[mask]
        return x[np.random.default_rng(seed).choice(len(x), min(len(x), n), replace=False)] if len(x) else None
    def dist(pal, sel):
        d = np.full(sel.sum(), np.inf)
        if pal is None: return d
        for i in range(0, len(pal), 100):
            d = np.minimum(d, (((lab[sel][:, None] - pal[None, i:i + 100]) ** 2).sum(-1) ** .5).min(1))
        return d
    # hair colors: whatever is on the very top of the head (two-tone hair, darker tips); skin colors: the middle of
    # the face (cheeks, nose). A texel is hair when it is close to a hair color and closer to it than to any skin color.
    top = head & (rel > .9) & (front < .35) & ~whites
    if top.sum() < 20: top = head & (rel > .8) & ~whites
    hair_pal = sample(top)
    face = sample(head & (front > .3) & (rel > .25) & (rel < .6) & ~whites, n=2000, seed=4)
    skin_pal = None
    if face is not None and len(face) > 30:   # the face sample also catches brows, bangs and stubble: keep its lighter half (skin)
        c, lb = kmeans(face, 3); best = int(np.argmax(c[:, 0])); skin_pal = face[lb == best][:600]
    cand = head & ~whites
    dh, ds = dist(hair_pal, cand), dist(skin_pal, cand)
    near = np.zeros(used.shape, bool); near[cand] = (dh < args.match) & (dh < ds * .9)
    skin = np.zeros(used.shape, bool); skin[cand] = ds < dh
    ref = np.median(lab[top], 0) if top.any() else np.array([25, 8, 12])
    hairline = args.hairline - (.12 if args.brows else 0)
    zone = np.where(front > .18, rel > hairline, np.where(front > -.12, rel > args.side, rel > args.back))
    if args.sideburns < 1:   # sideburns: the outer edges of the face by the ears, above the jaw (chin stubble stays out)
        dx = max(hv[:, 0].max() - hv[:, 0].min(), 1e-6)
        fm = head & skin & (front > .25) & (rel > .25) & (rel < .7)   # centered on the face (the hair skews the head's own middle)
        fc = float(np.median(pm[..., 0][fm])) if fm.sum() > 20 else cx
        lateral = np.abs(pm[..., 0] - fc) / (dx / 2)
        zone = zone | ((front > -.12) & (lateral > args.burn_width) & (rel > args.sideburns))
    hair = head & ~skin & ~whites & near & zone
    # tidy: drop specks, close small holes
    img = Image.fromarray((hair * 255).astype(np.uint8))
    img = img.filter(ImageFilter.ModeFilter(5))
    img = img.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))   # fill small holes (bright strand highlights)
    m = (np.asarray(img) > 127) & head & ~skin
    if args.islands > 0:   # whole strands: darker tips and painted edges of a mostly-hair piece take the color too
        isl = island_map(j, b, bin0, prim, SIZE)
        n = isl.max() + 2
        tot = np.bincount(isl[used & head] + 1, minlength=n); hs = np.bincount(isl[m] + 1, minlength=len(tot)); sk = np.bincount(isl[used & head & skin] + 1, minlength=len(tot))
        allc = np.bincount(isl[used] + 1, minlength=len(tot))   # the whole piece must sit on the head
        frac = hs / np.maximum(tot, 1)
        good = (frac >= args.islands) & (sk / np.maximum(tot, 1) < .08) & (tot >= allc * .9)
        good[0] = False
        m = m | (good[isl + 1] & used & ~whites)
    # close small notches between strand tips (the 3D surface can catch the dark gap there), never onto skin or whites
    from scipy import ndimage
    m = m | (ndimage.binary_closing(m, structure=np.ones((3, 3)), iterations=2) & head & ~skin & ~whites)
    out = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)))   # spread into unused texture space
    out = np.where(used, m * 255, out).astype(np.uint8)   # grow past UV island edges only, so filtering stays clean
    Image.fromarray(out).save(args.glb[:-4] + '.hair.png', optimize=True)
    lin = srgb_to_linear(rgb[m]) if m.any() else np.array([[.05, .04, .03]])
    lum = float(np.median(lin @ np.array([.299, .587, .114])))
    json.dump({'model': args.glb.split('/')[-1], 'lum': round(max(lum, .005), 4), 'share': round(float(m.sum() / used.sum()), 4),
               'color': '#%02x%02x%02x' % tuple(int(v * 255) for v in (rgb[m].mean(0) if m.any() else [0, 0, 0])),
               'note': 'made by tools/hairmap.py; white = hair on top of the head'}, open(args.glb[:-4] + '.hair.json', 'w'), indent=1)
    print(f"{args.glb}: faces {'+' if sign > 0 else '-'}Z, head from {cut:.2f}, hair is {m.sum() / used.sum():.1%} of the texture, median lum {lum:.3f}, ref Lab {ref.round(0)}")
    if args.preview:
        pv = rgb * 255 * .45; pv[m] = pv[m] * .4 + np.array([60, 140, 255]) * .6
        pv[head & ~m] = rgb[head & ~m] * 255
        Image.fromarray(np.clip(pv, 0, 255).astype(np.uint8)).save(args.glb[:-4] + '.hair-preview.png')


if __name__ == '__main__':
    main()
