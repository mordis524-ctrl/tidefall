"""python3 tools/blender-heroes/rig/maps.py rogue|ranger|mage|dawnguard|solar   (needs assets/models/hero_<name>.glb)
Writes the dye map (red main, green trim, blue metal) and the hair map (red hair, green second hair color) of the three
heroes. Same files and numbers as tools/dyemap.py and tools/hairmap.py, but the zones are chosen by hand: by color and by
where on the body a texel sits. (dyemap.py's color groups mixed her maroon vest with her brown belts.)"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, str(Path(__file__).resolve().parent))
from glb import read_glb, accessor, base_texture, MODELS
from dyemap import to_lab, srgb_to_linear
from joints import HEIGHT

S = 1024
soft = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def where(pos, uv, idx):
    """place on the body of every texel (raw units), and which texels are used"""
    out = np.zeros((S, S, 3)); used = np.zeros((S, S), bool); px = uv * S
    for t in idx:
        p = px[t]; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 1, S - 1)
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); (ax, ay), (bx, by), (cx, cy) = p; d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-9: continue
        w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / d; w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / d; w2 = 1 - w0 - w1; e = -1.2 / max(1, abs(d) ** .5)
        i = (w0 >= e) & (w1 >= e) & (w2 >= e); q = w0[..., None] * pos[t[0]] + w1[..., None] * pos[t[1]] + w2[..., None] * pos[t[2]]
        out[y0:y1 + 1, x0:x1 + 1][i] = q[i]; used[y0:y1 + 1, x0:x1 + 1] |= i
    return out, used


def main(hero):
    f = MODELS / f'hero_{hero}.glb'; j, b, s = read_glb(str(f)); p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    pos = accessor(j, b, s, at['POSITION']) / HEIGHT[hero] - [0, .5, 0]; uv = accessor(j, b, s, at['TEXCOORD_0']); idx = accessor(j, b, s, p['indices']).astype(int).reshape(-1, 3)
    rgb = np.asarray(base_texture(j, b, s, p).resize((S, S), Image.LANCZOS), float) / 255; P, used = where(pos, uv, idx); x, y, z = np.moveaxis(P, -1, 0); ax = np.abs(x)
    lab = to_lab(rgb.reshape(-1, 3)).reshape(S, S, 3); L, A, B = np.moveaxis(lab, -1, 0); C = np.hypot(A, B); hue = np.degrees(np.arctan2(B, A)) % 360
    skin = (hue > 25) & (hue < 75) & (C > 12) & (L > 52); clean = lambda m, r=2: ndimage.binary_opening(ndimage.binary_closing(m, iterations=r), iterations=r)
    maroon = (C > 7) & ((hue > 320) | (hue < 25)); hair = tips = np.zeros((S, S)); zero = np.zeros((S, S))
    if hero == 'rogue':
        top = y > .33; body = ~top | (maroon & (y < .37))
        silver = body & (C < 9) & (L > 40) & (ax < .14) & (y > -.06); cloth = body & maroon & ~silver & (y > -.03) & (ax < .13); leather = body & ~silver & ~cloth & (hue > 25) & (hue < 85) & (C > 6) & ~skin
        cloth = clean(cloth | (body & (ax < .1) & (y > .03) & (L < 30) & (C > 4) & (A > 3) & (B < 4)))
        main_, trim, metal = cloth * 1., clean(leather & ~cloth) * 1., silver * 1.
        face = (z > .035) & (ax < np.where(y < .42, .044, .034)) & (y < .434) & (y > .33); teal = (hue > 150) & (hue < 235) & (C > 9)
        hd = top & ~skin & ~maroon & ((L < 34) | teal) & (~face | (z > .064) | teal) & ~((hue > 20) & (hue < 90) & (C > 9)) & (y > .335)
        eye = (np.abs(ax - .0205) < .017) & (np.abs(y - .412) < .013) & (z > .03); hd = ndimage.binary_closing(hd & ~eye, iterations=1) & ~eye
        t = soft(7, 17, C) * soft(140, 160, hue) * soft(240, 225, hue) * hd; hair = hd * (1 - t); tips = t
    elif hero == 'ranger':
        green = (hue > 105) & (hue < 185) & (C > 5); warm = (hue > 30) & (hue < 85) & (C > 7); body = (y < .335)
        flesh = skin & ((ax > .115) & (L > 60) & ((x < 0) | (y < .22)) | (y > .30) & (ax < .06))
        pale = body & (L > 47) & (hue > 88) & (hue < 185) & (C < 24); leaf = (np.hypot(x, (y - .095) * .9) < .034) & (z > .083) & (hue > 60)
        cloth = body & green & ~pale; trousers = (y < .0) & (y > -.235) & (np.hypot(ax - .06, z) < .085) & (L < 27)
        leather = body & warm & ~flesh & ~trousers & ~leaf & (((y > .05) & (L > 14)) | (y < -.215)); metal = (pale | (leaf & (L > 35))) * 1.
        main_, trim = clean(cloth) * (1 - metal), clean(leather) * (1 - metal); hd = ((y > .35) | (z < -.07) & (y > .31)) & (ax < .078) & (hue > 22) & (hue < 62) & (C > 25) & (L < 63) & ((ax > .036) | (y > .455) | (z < .02))
        lips = (y < .40) & (ax < .02) & (z > .05); hair = ndimage.binary_closing(hd & ~lips, iterations=1) * 1.
    elif hero == 'dawnguard':       # main = his blue cloth, trim = the gold, metal = the steel
        body = (y < .338) & ~((y > .312) & (ax < .034) & (z > .0) & (hue < 62) & (C < 45)); steel = (hue > 215) & (hue < 300) & (C < 25) & (L > 36); blue = (hue > 240) & (hue < 305) & (C > 15) & ~steel; gold = (hue > 55) & (hue < 92) & (C > 20) & (L > 20) & body & ~((ax > .19) & (y < .012)) & ~((ax < .066) & (y > .31) & (z < -.02) & (np.hypot(x, z + .01) < .066) & (y > .325))
        flesh = body & (((ax > .19) & (y < .005) & (hue < 62) & (C > 12) & (L > 30)) | ((y > .30) & (ax < .036) & (z > .0) & (hue < 62) & (C > 12))); main_ = clean(body & blue & ~flesh & (y > -.474), 1) * 1.
        trim = clean(gold & ~flesh & (main_ < .5), 1) * 1.; metal = clean(body & (steel | (C < 17) & (L > 38)) & ~flesh & (trim < .5) & (main_ < .5), 1) * 1.
        eye = (np.abs(ax - .024) < .019) & (np.abs(y - .3895) < .017) & (z > .03); top = (y > .315) & (ax < .11) & ~((ax > .066) & (y < .345)); streak = top & (y > .36) & (hue > 235) & (hue < 300) & (C > 14) & ~eye & (x < .02)
        hd = top & (hue > 62) & (hue < 95) & (C > 24) & ~eye & ((y > .338) | (z < -.02)) & (main_ < .5) & (trim < .5); face = (z > .018) & (ax < .047) & (y < np.where(ax < .03, .418, .405)) & (y > .325); lock = face & (y > .368) & ((hue > 65) & (C > 36) | (hue > 240) & (hue < 295) & (C > 20) & (x < -.034)) & ~((ax < .0405) & (y < .4) & (z < .068)); streak |= lock & (hue > 200); hd = (ndimage.binary_closing((hd & ~face) | streak, iterations=2) & ~face | ndimage.binary_closing(lock)) & ~(eye & ~lock) & ~((hue < 60) & (L > 62)); tips = ndimage.gaussian_filter(ndimage.binary_dilation(streak) * 1., .7) * hd; hair = hd * (1 - tips)
    elif hero == 'solar':           # his hair is a piece of its own, so are his eyes: what belongs to the head is known by the mesh, not guessed by color
        from heroes import pieces; u, inv = np.unique(np.round(pos, 5), axis=0, return_inverse=True); inv = inv.ravel(); T = inv[idx]; lb = pieces(dict(u=u, T=T)); side = lb[T[:, 0]]; order = np.argsort(-np.bincount(side)); mid = np.array([u[lb == k, 1].mean() for k in side])
        onhead = where(pos, uv, idx[(mid > .33)])[1]; hairs_ = where(pos, uv, idx[side == order[1]])[1]; body = used & ~onhead
        flesh = body & (hue < 62) & (C > 12) & (L > 48) & (ax > .27) & (y < .035); blue = (hue > 235) & (hue < 312) & (C > 9); gold = (hue > 58) & (hue < 95) & (C > 22) & (L > 30); steel = (C < 15) & (L > 42)
        main_ = clean(body & blue & ~steel & (L > 9), 1) * 1.; trim = clean(body & gold & ~flesh & (main_ < .5), 1) * 1.; metal = clean(body & steel & ~flesh & (main_ < .5) & (trim < .5), 1) * 1.
        t = soft(8, 20, C) * soft(225, 240, hue) * soft(315, 300, hue) * hairs_; tips = ndimage.gaussian_filter(t, .6) * hairs_; hair = hairs_ * (1 - tips)
    else:
        gold = (hue > 62) & (hue < 98) & (C > 17) & (L > 36); body = y < .335; boots = y < -.31
        gold &= body & ~boots; star = gold & (y < -.05) & (y > -.232) & (ndimage.uniform_filter(gold * 1., 23) < .45); robe = body & (y > -.265) & ~gold & ~skin & ~((hue > 25) & (hue < 60) & (C > 14) & (L > 40))
        glow = np.clip(soft(24, 36, L) + soft(300, 312, hue) * soft(14, 24, C), 0, 1) * soft(.0, -.07, y) * robe; inner = (np.hypot(ax - .062, z - .003) < .078) & (y < -.05) & (L < 12)
        robe &= ~inner; main_, trim, metal = robe * (1 - glow), glow * robe, gold * 1. ; metal[star] = 0; trim[star] = 1
        face = (z > .04) & (ax < .05) & (y < .397) | (y < .405) & (ax < .062) & (z > -.005) & (L > 45); flesh = (L > 45) & (hue < 58) & (hue > 15) & (y < .43) | (L > 55) & (hue < 74) & (y < .418) & (z > .04) & (ax < .055)
        hd = ndimage.binary_closing((y > .33) & ~flesh & ~face & ((L < 45) | (hue > 58)), iterations=2) & ~face; hd &= ~((y < .345) & (L > 30))
        t = soft(-4, 7, ndimage.gaussian_filter(B, .8)); tips = hd * t; hair = hd * (1 - t)
    grow = lambda m: np.where(used, m, ndimage.maximum_filter(m, 7))
    dye = [grow(m * used) for m in (main_, trim, metal)]; hairs = [grow(m * used) for m in (hair, tips)]; lum = srgb_to_linear(rgb) @ np.array([.2126, .7152, .0722])
    img = lambda ch: Image.fromarray((np.stack(ch, -1) * 255).clip(0, 255).astype(np.uint8)); mid = lambda m: round(float(np.median(lum[used & (m > .5)])), 5)
    img(dye).save(f.with_suffix('.dye.png'), optimize=True); zones = {}
    for n, m in zip(('main', 'trim', 'metal'), dye): q = used & (m > .5); zones[n] = dict(lum=mid(m), share=round(float(q.sum() / used.sum()), 3), color='#%02x%02x%02x' % tuple((rgb[q].mean(0) * 255).astype(int)))
    f.with_suffix('.dye.json').write_text(json.dumps(dict(model=f.name, size=S, zones=zones, note='made by tools/blender-heroes/rig/maps.py; red = main, green = trim, blue = metal'), indent=1) + '\n')
    img([hairs[0], hairs[1], zero]).save(f.with_suffix('.hair.png'), optimize=True); info = dict(lum=mid(hairs[0]))
    if hairs[1].max() > 0: info['lum2'] = mid(hairs[1])
    f.with_suffix('.hair.json').write_text(json.dumps(info) + '\n'); print(hero, zones, info)


if __name__ == '__main__':
    for h in sys.argv[1:]: main(h)
