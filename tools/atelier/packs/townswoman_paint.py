"""THE TOWNSWOMAN, her paint (used by townswoman.py): sorts Meshy's one picture into parts, mends the face (painted brows, hair and patches on her forehead, wisps on her cheeks) and takes the colors out.
Same method as townsman2_paint.py: every spot of the picture knows where on her body it lies (meters, y up, z ahead, x to her left)."""
import numpy as np, cv2
from scipy import ndimage as nd
from townsman2_paint import posmap, front, smooth, PARTS, I
MOUTH = lambda x: 1.4476 + .0030 * np.minimum(1.3, np.abs(x) / .028) ** 2          # the line between her lips
HAIRLINE = lambda x: np.interp(np.abs(x), [0, .02, .04, .06, .073, .082], [1.6125, 1.611, 1.604, 1.587, 1.565, 1.545])
LUM = np.array([.3, .6, .1], np.float32)

def paint(P, N, U, F, S, ID, T4, R=2048):          # S = which shell a triangle belongs to, ID = the shells' names
    T = cv2.resize(T4, (R, R), interpolation=cv2.INTER_AREA); X, M, L = posmap(P, N, U, F, S, R); on = L >= 0; x, y, z = X[..., 0], X[..., 1], X[..., 2]; ax = np.abs(x); lab = np.full((R, R), -1, np.int16)
    who = lambda *n: np.isin(L, [ID[k] for k in n if k in ID]); top = who('top')
    def put(m, p): lab[m & on] = I[p]
    # ---- mended straight from the front and from both sides: what is wrong is filled with the skin around it
    def mend(V, seen, bad, px=.00025, box=(-.11, .11, 1.40, 1.64), after=None):
        nonlocal T
        Q = np.stack([P @ v for v in V], 1); x0, x1, y0, y1 = box; W, H = int((x1 - x0) / px), int((y1 - y0) / px); im, D = front(Q, U, F[S == ID['top']], T, x0, y1, px, H, W); gx = np.broadcast_to(x0 + np.arange(W) * px, (H, W)); gy = np.broadcast_to(y1 - np.arange(H)[:, None] * px, (H, W))
        r, g, b = im[..., 0], im[..., 1], im[..., 2]; lm = im @ LUM / 255; skinc = (r > 140) & (r > b * 1.28) & (r > g * 1.10) & (lm > .60); fix, hole = bad(gx, gy, lm, skinc, D); fix &= D > -1; hole = hole | fix | ~skinc
        small = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); ho = cv2.resize(cv2.dilate(hole.astype(np.uint8), np.ones((9, 9), np.uint8)), (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST); ok = (1 - ho).astype(np.float32); new = None
        for s in (60, 24, 9, 4):
            w = cv2.GaussianBlur(ok, (0, 0), s); c = cv2.GaussianBlur(small * ok[..., None], (0, 0), s) / np.maximum(w, 1e-4)[..., None]; k = np.clip(w * 5, 0, 1)[..., None]; new = c if new is None else new * (1 - k) + c * k
        new = cv2.resize(new, (W, H), interpolation=cv2.INTER_LINEAR); e = np.maximum(cv2.GaussianBlur(fix.astype(np.float32), (0, 0), 6), fix.astype(np.float32))[..., None]; new = im * (1 - e) + new * e
        if after: new = after(new, gx, gy)
        a, c = np.stack([X @ v for v in V], -1), np.abs(new - im).max(2) > 1.5; ui, vi = np.clip(np.round((a[..., 0] - x0) / px).astype(int), 0, W - 1), np.clip(np.round((y1 - a[..., 1]) / px).astype(int), 0, H - 1)
        m = top & (a[..., 0] > x0) & (a[..., 0] < x1) & (a[..., 1] > y0) & (a[..., 1] < y1) & (a[..., 2] > D[vi, ui] - .005) & c[vi, ui] & seen; T = T.copy(); T[m] = np.clip(new[vi[m], ui[m]], 0, 255).astype(np.uint8)
    Vf = np.eye(3); side = lambda s: np.array([[0, 0, -1.], [0, 1, 0], [s, 0, 0]])
    EDGE = lambda a: np.interp(a, [.018, .023, .026, .030, .035, .040, .045, .050, .055, .060], [1.5215, 1.5185, 1.5165, 1.5145, 1.5120, 1.5110, 1.5115, 1.5135, 1.5160, 1.5200])          # where her lower lids end: Meshy painted white and brown of the eye over it
    def lips(new, gx, gy):
        a = np.abs(gx); k = (np.exp(-((gy - EDGE(a) + .0010) / .00075) ** 2) * smooth(.021, .029, a) * smooth(.063, .057, a) * .80)[..., None]; new = new * (1 - k) + np.array([92, 52, 42.]) * k; line = np.exp(-((gy - MOUTH(gx) - .0001) / .00075) ** 2) * smooth(.0290, .0235, a) * .78 + np.exp(-((gy - MOUTH(gx) + .0019) / .0019) ** 2) * smooth(.020, .005, a) * .10; return new * (1 - line[..., None]) + np.array([112, 52, 42.]) * line[..., None]
    def bad_front(gx, gy, lm, ok, D):
        a = np.abs(gx); low = np.interp(a, [0, .012, .018, .05, .062, .07, .085], [1.546, 1.5405, 1.5385, 1.5440, 1.5415, 1.5375, 1.532]); fore = gy > low
        under = (gy < EDGE(a) + .0004) & (gy > EDGE(a) - .0085) & (a > .0185) & (a < .0625) & ((lm < .60) | ~ok); under = cv2.dilate(under.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; under &= gy < EDGE(a) + .0008; return under | (fore & (a < .087)) | ((a < .034) & (np.abs(gy - MOUTH(gx)) < .0040)), (fore & (lm < .66)) | ((gy > 1.5055) & (gy < 1.536) & (a > .013) & (a < .070)) | ((gy > HAIRLINE(gx) - .004) & fore) | (a > .080)
    mend(Vf, z > .012, bad_front, after=lips)
    def bad_side(gx, gy, lm, ok, D):          # gx = backward
        zz = -gx; b = (gy > 1.462) & (gy < 1.546) & (zz > .008) & (zz < .062) & (lm < .66); b |= (zz > -.040) & (zz <= .022) & (gy > 1.466) & (gy < 1.545) & (D > .082) & (lm < .40); b = cv2.dilate(b.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; return b, (gy > 1.550) | (zz < -.045)
    for s in (1, -1): mend(side(s), s * x > .045, bad_side, box=(-.11, .11, 1.40, 1.64))
    t = T.astype(np.float32) / 255; r, g, b = t[..., 0], t[..., 1], t[..., 2]; lum = t @ LUM; sat = (t.max(2) - t.min(2)) / (t.max(2) + 1e-3); skinc = (r > .45) & (r > b * 1.26) & (r > g * 1.10)
    # ---- which part
    put(top & (y < 1.41), 'shirt'); put(top & (y < 1.41) & (y > 1.235) & skinc & (r > b * 1.32) & (z > -.07) & (ax < .11), 'skin'); put(top & (y >= 1.405), 'skin'); hd = top & (y > 1.42)
    ear = (ax > .0835) & (y > 1.470) & (y < 1.5475) & (z < .026) & (z > -.042)
    front_ = z > .026; put(hd & front_ & (y > np.minimum(HAIRLINE(x), 1.70)) & ((ax < .082) | (y > 1.545)), 'hair'); put(hd & ~front_ & ~ear & ((y > 1.541) | ((lum < .42) & (z < -.012))), 'hair')
    put(who('arms'), 'skin'); put(who('pants', 'loops'), 'trousers'); put(who('boots'), 'leather'); put(who('hair', 'wisps'), 'hair'); be = who('belt'); put(be, 'leather'); put(be & (sat < .22) & (lum > .16) & (lum < .6), 'trousers')
    bu = who('buckle'); put(bu, 'leather'); put(bu & ((sat < .26) | (lum > .40)), 'metal')
    put(who('gone'), 'shirt'); eye = (hd & (ax > .012) & (ax < .068) & (y > 1.499) & (y < 1.5355) & (z > .04) & ~skinc) | who('eyes'); put(eye, 'eyes'); put(eye & (r - b > .07) & (lum > .08) & (lum < .45) & (r > .20), 'iris')
    # crumbs: small spots of another part go to what lies around them
    for p in ('hair', 'skin', 'shirt', 'trousers', 'leather'):
        c, n = nd.label(lab == I[p]); size = np.bincount(c.ravel()); tiny = (size[c] < 90) & (c > 0) & (top | be)
        if tiny.any(): have = on & ~tiny; ix = nd.distance_transform_edt(~have, return_distances=False, return_indices=True); lab[tiny] = lab[ix[0][tiny], ix[1][tiny]]; T = cv2.inpaint(T, tiny.astype(np.uint8), 4, cv2.INPAINT_TELEA)
    # spots whose paint belongs to a neighbor (a cream rim on the belt, skin on the inside of the hair, the belt's line on the trousers): the part's own tone
    lm = T.astype(np.float32) @ LUM / 255; t = T.astype(np.float32) / 255
    def tidy(m, wrong, grow=3): w = nd.binary_dilation(wrong & m, iterations=grow) & m; ix = nd.distance_transform_edt(~(m & ~w), return_distances=False, return_indices=True); T[w] = T[ix[0][w], ix[1][w]]
    h = lab == I['hair']; tidy(h & who('hair', 'wisps'), (lm > .52) | (t[..., 0] > .52)); q = lab == I['trousers']; tidy(q & who('pants'), (lm > .52) | (lm < .13) & (y > .93) | (t[..., 0] > t[..., 2] * 1.55) & ((y > .92) | (y < .33))); q = lab == I['leather']; tidy(q & (be | who('boots')), (lm > .42) & (sat < .3)); q = lab == I['skin']; tidy(q & who('arms'), (lm < .30) | (sat < .22)); sk = q & top; tidy(sk & (y < 1.42), (lm < .42) | (sat < .2)); tidy(sk & (ax > .080) & (y > 1.42), lm < .44, 4)
    lin = T.astype(np.float32) / 255; lin = np.where(lin <= .04045, lin / 12.92, ((lin + .055) / 1.055) ** 2.4)
    # painted hair on the skull: one even tone with thin strands
    h = top & (lab == I['hair']); base = np.median(lin[h], 0); a = np.arctan2(x, z + .02); st = .92 + .07 * np.sin(a * 70 + 2 * np.sin(y * 40)) + .05 * np.sin(a * 31 + 1.3) - .10 * smooth(.006, 0, y - HAIRLINE(x)) * (z > .02); lin[h] = (base * st[h][:, None])
    out = np.zeros_like(lin); hexs = {}; srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); lumv = np.array([.2126, .7152, .0722])
    for p in PARTS:          # light and dark only: .62 = HALF in js/packs/people.js. Eyes keep their own colors
        m = lab == I[p]
        if not m.any(): continue
        if p == 'eyes': out[m] = lin[m]; continue
        q = lin[m]; mean = np.median(lin[who('hair') & m] if p == 'hair' else q, 0); hexs[p] = '#%02x%02x%02x' % tuple((srgb(mean) * 255 + .5).astype(int)); out[m] = np.clip((q / mean) ** 1.35 * .62, 0, 1) if p == 'skin' else np.clip(.62 * (q @ lumv) / (mean @ lumv), 0, 1)[:, None]
    ix = nd.distance_transform_edt(~on, return_distances=False, return_indices=True); out = out[ix[0], ix[1]]; lab = lab[ix[0], ix[1]]          # nothing is empty around the islands
    return (np.clip(srgb(out), 0, 1) * 255 + .5).astype(np.uint8), lab.astype(np.uint8), hexs
