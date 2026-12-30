"""THE NEW TOWNSMAN, his paint (used by townsman2.py): sorts Meshy's one picture into parts (skin, hair, shirt, vest ...), mends it, and takes the colors out.
Every spot of the picture knows where on his body it lies, so rules can be written in meters (y up, z ahead, x to his left)."""
import numpy as np, cv2
from numba import njit
from scipy import ndimage as nd
PARTS = ['skin', 'eyes', 'hair', 'shirt', 'vest', 'trousers', 'leather', 'dark', 'metal', 'cap', 'skirt', 'apron', 'brow', 'sleeves', 'rope', 'band', 'scarf', 'iris']; I = {p: i for i, p in enumerate(PARTS)}          # as in js/data/packPeople.js
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
@njit(cache=True)
def posmap(P, N, U, F, S, R):
    A = np.zeros((R, R, 3), np.float32); M = np.zeros((R, R, 3), np.float32); L = np.full((R, R), -1, np.int16); B = np.full((R, R), 9., np.float32)
    for q in range(len(F)):
        a, b, c = F[q]; x0, x1, x2 = U[a, 0] * R - .5, U[b, 0] * R - .5, U[c, 0] * R - .5; y0, y1, y2 = U[a, 1] * R - .5, U[b, 1] * R - .5, U[c, 1] * R - .5; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        for j in range(max(0, int(min(y0, y1, y2)) - 1), min(R - 1, int(max(y0, y1, y2)) + 2) + 1):
            for i in range(max(0, int(min(x0, x1, x2)) - 1), min(R - 1, int(max(x0, x1, x2)) + 2) + 1):
                w1 = ((i - x0) * (y2 - y0) - (x2 - x0) * (j - y0)) / d; w2 = ((x1 - x0) * (j - y0) - (i - x0) * (y1 - y0)) / d; w0 = 1 - w1 - w2; o = max(0., -min(w0, w1, w2)) * max(abs(x1 - x0), abs(x2 - x0), abs(y1 - y0), abs(y2 - y0), 1.)
                if o > 1.6 or o >= B[j, i]: continue          # a little over the edge, so no seam shows
                B[j, i] = o; L[j, i] = S[q]
                for k in range(3): A[j, i, k] = w0 * P[a, k] + w1 * P[b, k] + w2 * P[c, k]; M[j, i, k] = w0 * N[a, k] + w1 * N[b, k] + w2 * N[c, k]
    return A, M, L
@njit(cache=True)
def front(P, U, F, T, x0, y1, px, H, W):          # him from straight ahead, only paint, no light
    im = np.zeros((H, W, 3), np.float32); D = np.full((H, W), -9., np.float32); h, w = T.shape[:2]
    for q in range(len(F)):
        a, b, c = F[q]; X0, X1, X2 = (P[a, 0] - x0) / px, (P[b, 0] - x0) / px, (P[c, 0] - x0) / px; Y0, Y1, Y2 = (y1 - P[a, 1]) / px, (y1 - P[b, 1]) / px, (y1 - P[c, 1]) / px; d = (X1 - X0) * (Y2 - Y0) - (X2 - X0) * (Y1 - Y0)
        if abs(d) < 1e-9: continue
        for j in range(max(0, int(min(Y0, Y1, Y2))), min(H - 1, int(max(Y0, Y1, Y2)) + 1) + 1):
            for i in range(max(0, int(min(X0, X1, X2))), min(W - 1, int(max(X0, X1, X2)) + 1) + 1):
                w1 = ((i - X0) * (Y2 - Y0) - (X2 - X0) * (j - Y0)) / d; w2 = ((X1 - X0) * (j - Y0) - (i - X0) * (Y1 - Y0)) / d; w0 = 1 - w1 - w2
                if min(w0, w1, w2) < -1e-3: continue
                z = w0 * P[a, 2] + w1 * P[b, 2] + w2 * P[c, 2]
                if z <= D[j, i]: continue
                D[j, i] = z; u = w0 * U[a, 0] + w1 * U[b, 0] + w2 * U[c, 0]; v = w0 * U[a, 1] + w1 * U[b, 1] + w2 * U[c, 1]
                for k in range(3): im[j, i, k] = T[min(h - 1, max(0, int(v * h))), min(w - 1, max(0, int(u * w))), k]
    return im, D
MOUTH = lambda x: 1.5338 + .0035 * np.minimum(1.4, (np.abs(x) / .0355)) ** 2          # the line between his lips
HAIRLINE = lambda x: 1.703 - .050 * np.minimum(1.3, np.abs(x) / .086) ** 3

def paint(P, N, U, F, S, T4, R=2048):
    T = cv2.resize(T4, (R, R), interpolation=cv2.INTER_AREA); X, M, L = posmap(P, N, U, F, S, R); on = L >= 0; x, y, z = X[..., 0], X[..., 1], X[..., 2]; body = L == 3; lab = np.full((R, R), -1, np.int16)
    def put(m, p): lab[m & on] = I[p]
    # ---- the head, mended from straight ahead: brows (they are pieces of their own), the mouth's line, the hair that was painted on his forehead
    px = .00025; x0, y1, H, W = -.1, 1.76, 1040, 800; im, D = front(P, U, F[S == 3], T, x0, y1, px, H, W); gx = x0 + np.arange(W) * px; gy = y1 - np.arange(H)[:, None] * px; gx = np.broadcast_to(gx, (H, W)); gy = np.broadcast_to(gy, (H, W)); lm = im @ [.3, .6, .1] / 255; ax = np.abs(gx)
    dark = lambda box, k, grow: cv2.dilate((box & (lm < k)).astype(np.uint8), np.ones((grow, grow), np.uint8)) > 0
    brows = dark((ax > .010) & (ax < .079) & (gy > 1.6225) & (gy < 1.652), .52, 19) & (gy > 1.6195); fore = (gy > 1.640) & (gy < 1.66) & (ax > .070) & (ax < .088) & dark((ax > .070) & (ax < .088) & (gy > 1.640), .62, 13); lips = (ax < .043) & (np.abs(gy - MOUTH(gx)) < .0042)
    fix = (brows | fore | lips) & (D > -1); small = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); hole = cv2.resize(((im.sum(2) == 0) | brows | lips | dark((gy > 1.58) & (ax < .078), .55, 25) | (gy > 1.652)).astype(np.uint8), None, fx=.25, fy=.25, interpolation=cv2.INTER_NEAREST); hole[(small.sum(2) == 0)] = 1
    ok = (1 - hole).astype(np.float32); soft = lambda s: cv2.GaussianBlur(small * ok[..., None], (0, 0), s) / np.maximum(cv2.GaussianBlur(ok, (0, 0), s), 1e-4)[..., None]; near, far = soft(5), soft(28); k = np.clip(cv2.GaussianBlur(ok, (0, 0), 5) * 6, 0, 1)[..., None]; skin = cv2.resize(near * k + far * (1 - k), (W, H), interpolation=cv2.INTER_LINEAR)
    edge = cv2.GaussianBlur(fix.astype(np.float32), (0, 0), 6)[..., None]; edge = np.maximum(edge, fix[..., None].astype(np.float32))
    calm = np.median(im[(ax < .030) & (gy > 1.645) & (gy < 1.654)], 0); f = (smooth(1.646, 1.664, gy) * smooth(.092, .086, ax))[..., None]; skin = skin * (1 - f) + calm * f; edge = np.maximum(edge * (1 - f), f); new = im * (1 - edge) + skin * edge
    line = np.exp(-((gy - MOUTH(gx) - .0002) / .00085) ** 2) * smooth(.0350, .0285, ax) * .78 + np.exp(-((gy - MOUTH(gx) + .0022) / .0022) ** 2) * smooth(.024, .006, ax) * .10; new = new * (1 - line[..., None]) + np.array([112, 52, 42.]) * line[..., None]
    changed = np.abs(new - im).max(2) > 1.5; ui, vi = np.clip(np.round((x - x0) / px).astype(int), 0, W - 1), np.clip(np.round((y1 - y) / px).astype(int), 0, H - 1); seen = body & (np.abs(x) < .099) & (y > 1.505) & (y < 1.755) & (z > .0) & (z > D[vi, ui] - .006) & changed[vi, ui]; T = T.copy(); T[seen] = np.clip(new[vi[seen], ui[seen]], 0, 255).astype(np.uint8)
    t = T.astype(np.float32) / 255; r, g, b = t[..., 0], t[..., 1], t[..., 2]; lum = t @ np.array([.3, .6, .1], np.float32); sat = (t.max(2) - t.min(2)) / (t.max(2) + 1e-3)
    # ---- which part
    green = (g > r * 1.04) & (g > b * 1.12) & (lum > .12); cream = (lum > .62) & (sat < .17); skinc = (r > .55) & (r > b * 1.28) & (r > g * 1.12); gray = (sat < .26) & (lum < .55) & (lum > .2) & ~green; brown = (r > b * 1.35) & (lum < .42) & (lum > .1); ax = np.abs(x)
    hd = body & (y > 1.50); put(hd & skinc, 'skin'); put(hd & (lum < .36) & ((y > 1.655) | (z < .045)), 'hair'); put(hd & (z <= .035) & (y > 1.652), 'hair'); fh = hd & (z > .03) & (ax < .088) & (y > 1.648); put(fh & (y <= HAIRLINE(x)), 'skin'); put(fh & (y > HAIRLINE(x)), 'hair'); put(hd & (z < -.02) & (y > 1.60) & ~skinc, 'hair')
    put(hd & (ax > .0800) & (y > 1.634) & (z < .062), 'hair'); nk = body & (y > 1.20) & (y <= 1.50); put(nk & skinc, 'skin'); put(nk & cream, 'shirt'); put(nk & green & (y < 1.475), 'vest')
    up = body & (y > .985) & (y <= 1.20); put(up & green, 'vest'); put(up & cream & (y > 1.0) & (z > 0) & (ax < .04), 'shirt'); put(up & (y < 1.02) & gray, 'trousers'); put(up & (y < 1.05) & brown & ~green, 'leather'); put(up & brown & (y > 1.058) & (ax < .022) & (z > .08), 'metal')
    put(body & (y <= .985), 'trousers')
    for s in (0, 20): m = L == s; put(m & skinc, 'skin'); put(m & cream & (y > 1.05), 'shirt'); put(m & (y < 1.02), 'skin')
    for s in (1, 19): put(L == s, 'shirt')
    for s in (2, 18): put(L == s, 'leather')
    put(L == 5, 'hair'); put(L == 4, 'leather')
    for s in (6, 7, 11, 16, 17): put(L == s, 'trousers')
    b10 = L == 10; put(b10, 'leather'); put(b10 & ((sat < .22) | (lum > .42)), 'metal')
    for s in (12, 13): put(L == s, 'metal')
    for s in (8, 14): put(L == s, 'brow')
    eye = (body & (ax > .012) & (ax < .066) & (y > 1.584) & (y < 1.634) & (z > .05) & ~skinc) | np.isin(L, [9, 15]); put(eye, 'eyes'); ring = eye & (r - b > .10) & (lum > .08) & (lum < .45) & (r > .22); put(ring, 'iris')
    zone = np.digitize(y, [.985, 1.055, 1.20, 1.50]) + 10 * L          # what nobody claimed goes to its nearest neighbor at the same height
    for q in np.unique(zone[on & (lab < 0)]):
        m = zone == q; have = m & (lab >= 0)
        if have.any(): ix = nd.distance_transform_edt(~have, return_distances=False, return_indices=True); w = m & (lab < 0); lab[w] = lab[ix[0][w], ix[1][w]]
        else: lab[m & (lab < 0)] = I['skin']
    # crumbs: a spot of another part with less than 60 dots goes to what lies around it, and takes its color
    for p in ('hair', 'vest', 'shirt', 'skin', 'metal', 'leather', 'trousers'):
        c, n = nd.label(lab == I[p]); size = np.bincount(c.ravel()); tiny = (size[c] < (60 if p != 'metal' else 30)) & (c > 0) & body
        if not tiny.any(): continue
        have = on & ~tiny; ix = nd.distance_transform_edt(~have, return_distances=False, return_indices=True); lab[tiny] = lab[ix[0][tiny], ix[1][tiny]]; halo = nd.binary_dilation(tiny, iterations=3) & on & (lab == I['skin']) if p == 'hair' else tiny & False; bad = tiny | halo; T = cv2.inpaint(T, bad.astype(np.uint8), 4, cv2.INPAINT_TELEA)
    # a freckle of hair in front of each ear, and dark crumbs on the collar
    lm = T.astype(np.float32) @ np.array([.3, .6, .1], np.float32) / 255; bad = body & (y > 1.572) & (y < 1.597) & (ax > .082) & (z > -.012) & (z < .040) & (lab == I['skin']) & (lm < .60); T = cv2.inpaint(T, cv2.dilate(bad.astype(np.uint8), np.ones((7, 7), np.uint8)) & (on & (lab == I['skin'])).astype(np.uint8), 5, cv2.INPAINT_TELEA)
    bad = body & (y > 1.425) & (y < 1.50) & (((lab == I['shirt']) & (lm < .66)) | ((lab == I['skin']) & (lm < .50))); T = cv2.inpaint(T, (nd.binary_dilation(bad, iterations=2) & np.isin(lab, [I['shirt'], I['skin']])).astype(np.uint8), 4, cv2.INPAINT_TELEA)
    lm = T.astype(np.float32) @ np.array([.3, .6, .1], np.float32) / 255; bad = body & (y > 1.605) & (y < 1.672) & (z > .024) & (ax > .066) & (lab == I['skin']) & (lm < .70); T[bad] = np.median(T[body & (y > 1.600) & (y < 1.640) & (z > .03) & (ax > .064) & (ax < .078) & (lm > .70) & (lab == I['skin'])], 0)          # his temples
    lin = (T.astype(np.float32) / 255); lin = np.where(lin <= .04045, lin / 12.92, ((lin + .055) / 1.055) ** 2.4)
    # the back of the vest: Meshy painted a heart and a diamond on it. Softer
    v = lab == I['vest']; q = np.where(v[..., None], lin, 0); w = v.astype(np.float32); bl = cv2.GaussianBlur(q, (0, 0), 26) / np.maximum(cv2.GaussianBlur(w, (0, 0), 26), 1e-3)[..., None]; a = (.72 * smooth(-.02, -.07, z) * smooth(.150, .125, ax) * smooth(1.01, 1.05, y) * smooth(1.45, 1.41, y) * v)[..., None]; lin = (lin * (1 - a) + bl * a).astype(np.float32)
    # painted hair on the skull: one even tone with thin strands, no smears
    h = body & (lab == I['hair']); base = np.median(lin[h], 0); a = np.arctan2(x, z + .02); st = 1 + .07 * np.sin(a * 70 + 2 * np.sin(y * 40)) + .05 * np.sin(a * 31 + 1.3) - .10 * smooth(.006, 0, y - HAIRLINE(x)) * (z > .02); lin[h] = (base * st[h][:, None])
    h = lab == I['brow']; lin[h] = np.median(lin[h], 0) * (1 + .5 * smooth(1.630, 1.643, y[h]))[:, None]
    # ---- light and dark only: .62 = HALF in js/packs/people.js. Skin keeps its blush and shadows, a little stronger, eyes keep all of it
    out = np.zeros_like(lin); hexs = {}; srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); lumv = np.array([.2126, .7152, .0722])
    for p in PARTS:
        m = lab == I[p]
        if not m.any(): continue
        if p == 'eyes': out[m] = lin[m]; continue
        q = lin[m]; mean = np.median(q, 0); hexs[p] = '#%02x%02x%02x' % tuple((srgb(mean) * 255 + .5).astype(int)); out[m] = np.clip((q / mean) ** 1.35 * .62, 0, 1) if p == 'skin' else np.clip(.62 * (q @ lumv) / (mean @ lumv), 0, 1)[:, None]
    # nothing is empty around the islands
    ix = nd.distance_transform_edt(~on, return_distances=False, return_indices=True); out = out[ix[0], ix[1]]; lab = lab[ix[0], ix[1]]
    return (np.clip(srgb(out), 0, 1) * 255 + .5).astype(np.uint8), lab.astype(np.uint8), hexs
