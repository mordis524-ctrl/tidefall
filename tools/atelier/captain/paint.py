"""His picture (2048): tarnished silver for the crown, barnacles that look like barnacles, no silver left under the medals. Everything else stays the owner's."""
import numpy as np, numba as nb, cv2
from PIL import Image
from rig import ss, PARTS, CANDLES, MEDALS
SIZE = 2048

@nb.njit(cache=True)
def spread(uv, t, val, n):          # value of every texel: position (3), normal (3), part (1)
    k = val.shape[1]; out = np.zeros((n, n, k)); hit = np.zeros((n, n), nb.uint8)
    for f in range(len(t)):
        a, b, c = t[f]; x0, y0, x1, y1, x2, y2 = uv[a, 0] * n, uv[a, 1] * n, uv[b, 0] * n, uv[b, 1] * n, uv[c, 0] * n, uv[c, 1] * n; d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(d) < 1e-9: continue
        for y in range(max(int(min(y0, y1, y2)) - 1, 0), min(int(max(y0, y1, y2)) + 2, n)):
            for x in range(max(int(min(x0, x1, x2)) - 1, 0), min(int(max(x0, x1, x2)) + 2, n)):
                p = ((y1 - y2) * (x + .5 - x2) + (x2 - x1) * (y + .5 - y2)) / d; q = ((y2 - y0) * (x + .5 - x2) + (x0 - x2) * (y + .5 - y2)) / d; r = 1 - p - q; e = -.02 if hit[y, x] else -.35
                if p < e or q < e or r < e: continue
                if hit[y, x] == 2: continue
                for i in range(k): out[y, x, i] = p * val[a, i] + q * val[b, i] + r * val[c, i]
                hit[y, x] = 2 if min(p, q, r) >= 0 else 1
    return out, hit

hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.
def ramp(l, *cols):
    c = np.array([hexc(h) for h in cols]); x = np.clip(l, 0, 1) * (len(c) - 1); i = np.minimum(x.astype(int), len(c) - 2); f = (x - i)[..., None]; return c[i] * (1 - f) + c[i + 1] * f
def cloud(p, size, seed):            # soft noise in space
    r = np.random.default_rng(seed); g = r.random((24, 24, 24)); from scipy.ndimage import map_coordinates; return map_coordinates(g, (p / size).reshape(-1, 3).T, order=1, mode='wrap').reshape(p.shape[:-1])

def paint(m, uv=None):
    im = np.asarray(m['tex'].resize((SIZE, SIZE), Image.LANCZOS)) / 255.; val = np.c_[m['v'], m['n'], m['part']]; M, hit = spread(m['uv'] % 1, m['t'], val, SIZE); P = M[..., :3]; N = M[..., 3:6]; part = np.round(M[..., 6]).astype(int); x, y, z = np.moveaxis(P, -1, 0); on = hit > 0
    lum = im.mean(-1); sat = im.max(-1) - im.min(-1); R, G, B = np.moveaxis(im, -1, 0); mix = lambda a, b, k: a * (1 - k[..., None]) + b * k[..., None]
    soft = lambda k, s: cv2.GaussianBlur(k.astype(np.float32), (0, 0), s)
    fine = cv2.GaussianBlur(lum.astype(np.float32), (0, 0), 1.6)          # the raw picture has a net of tiny dots on everything silver: smoothed away
    # ---- the crown
    body = part == PARTS['coat']; rad = np.hypot(x, z - .012); band = body & (y > .3855) & ((y < .4045) & (rad > .043) | (rad > .064)); skin_ = (G > R + .035) & (y < .384); cr = on & ~skin_ & (abs(G - R) < .05) & (sat < .16) & (band | np.isin(part, CANDLES + (PARTS['crown'],))) & (lum < .97)
    cr &= ~(np.isin(part, CANDLES) & (R - B > .07)); dome = (part == PARTS['crown']) & (rad < .062) & (y > .4035); cr &= ~dome
    cr &= ~(np.isin(part, CANDLES) & (y > .4085))
    n = cloud(P, .021, 3) * .6 + cloud(P, .009, 5) * .4; l = np.clip((fine - .40) * 1.35 + .10 * N[..., 1] + (n - .5) * .5, 0, 1); silver = ramp(l, '#1d2230', '#3f4756', '#6d7683', '#a3abb0', '#e3e6df'); tar = ss(.56, .74, n) * .5 * (l < .75); silver = mix(silver, ramp(l, '#1f1a1c', '#5b4a3c', '#a58a62'), tar); im = mix(im, silver, soft(cr, .7) * on * ~skin_)
    # ---- hair: a step darker than it was, so the crown reads against it
    hair = on & ~cr & (abs(G - R) < .030) & (sat < .12) & (lum > .30) & (y > .262) & ((body & (rad < .085)) | dome) & (y < .45); k = soft(hair, 1.) * on * ~skin_; im = mix(im, ramp(np.clip((fine - .30) * 1.5, 0, 1), '#3d4350', '#7a828b', '#b6bbbb', '#e2e2da'), k * .85)
    # ---- barnacles: gray-green shell, bone at the rim, a dark mouth
    sh = on & (x > .080) & (y > .135) & (y < .312) & (sat < .17) & (lum > .36) & ~np.isin(part, MEDALS); n2 = cloud(P, .012, 8); l = np.clip((fine - .42) * 1.7 + (n2 - .5) * .35, 0, 1); shell = ramp(l, '#26312f', '#58655a', '#8f9680', '#c2bb9c', '#e6dcc0'); shell = mix(shell, ramp(l, '#2b2430', '#6d5560', '#b48f86', '#dcc3a8'), ss(.55, .8, cloud(P, .03, 9)) * .55); im = mix(im, shell, soft(sh, .9) * on)
    # ---- where the old medals hung: plain blue cloth. The new ones hang there as real pieces
    un = on & body & (x > .040) & (x < .118) & (y > .146) & (y < .232) & (z > .035); clean = un & (B > R + .06) & (lum < .36); blue = np.median(im[clean], 0) if clean.any() else hexc('#16304f'); dirty = un & ~(B > R + .06) & ~((R - B > .22) & (x < .064)); im = mix(im, blue * (.92 + .2 * cloud(P, .02, 4)[..., None]), soft(cv2.dilate(dirty.astype(np.uint8), np.ones((5, 5))), 1.5) * un)
    # ---- the game's light is a lot brighter than a picture viewer: whatever is pale gets its color back. Skin as green as in his picture, warm eyes, candles and linen that are not white
    R, G, B = np.moveaxis(im, -1, 0); lum = im.mean(-1); flesh = on & (((G > R + .025) & (G >= B - .015) & (lum > .16) & (body & (y > .262) & (y < .4) & (np.hypot(x, z) < .085))) | np.isin(part, [PARTS['handL'], PARTS['handR']])); k = soft(flesh, 1.) * on
    l = np.clip((lum - .10) * 1.18, 0, 1); im = mix(im, ramp(l, '#10282c', '#2b4f4c', '#4f7c70', '#78a190', '#9fbfab'), k * .85)
    eye = on & body & (y > .345) & (y < .368) & (z > .045) & (abs(x) < .034) & (R > B + .06) & (R > .5); im = mix(im, np.stack([np.full_like(R, 1.), np.clip(lum * .95, .55, .86), np.full_like(R, .12)], -1), soft(eye, .8) * on)
    lum = im.mean(-1, keepdims=True); pale = ss(.48, .85, lum) * ~eye[..., None]; im = im * (1 - .30 * pale) ** np.array([.9, 1., 1.18])
    out = (np.clip(im, 0, 1) * 255).astype(np.uint8); print('eyes', eye.sum(), 'crown', cr.sum(), 'hair', hair.sum(), 'shells', sh.sum(), 'under medals', dirty.sum())
    # texels nobody uses take the color of their neighbors, so nothing bleeds in when the picture is drawn small
    return Image.fromarray(cv2.inpaint(out, ((hit == 0) & (cv2.dilate(hit, np.ones((9, 9))) > 0)).astype(np.uint8), 3, cv2.INPAINT_TELEA))
