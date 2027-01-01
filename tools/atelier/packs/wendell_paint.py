"""OLD WENDELL, his paint (used by wendell.py): sorts Meshy's one picture into parts, mends it and takes the colors out, so every part can get another color.
Every spot of the picture knows where on his body it lies, so rules are written in meters (y up, z ahead, x to his left)."""
import numpy as np, cv2
from scipy import ndimage as nd
from townsman2_paint import posmap, smooth, PARTS, I
# the pieces of his model that are one thing (numbers: loose parts of Meshy's mesh, wendell.py). From 100 on: the big head part, taken apart where triangles share an edge
HAT, HEAD, BEARD, CLIPS = 100, 102, 104, (103, 107, 110, 112)
LURES = (16, 19, 22, 23, 25, 27, 28, 33, 36, 38, 40, 44, 101, 105, 111)
def srgb(c): return np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def linear(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def near(m, have): return nd.distance_transform_edt(~have, return_distances=False, return_indices=True)
def fill(T, bad, mine, r=5):          # paint over `bad`, only with colors of `mine`
    good = mine & ~bad; ix = near(None, good); Q = T.copy(); Q[~mine] = T[ix[0], ix[1]][~mine]; return np.where((bad & mine)[..., None], cv2.inpaint(Q, bad.astype(np.uint8), r, cv2.INPAINT_TELEA), T)

def paint(P, N, U, F, S, T4, bag, rims, R=2048):
    """bag: triangles inside his mouth. rims: for each eye the corners around the opening, upper ones and lower ones (after the eyes were opened wider)"""
    T = cv2.resize(T4, (R, R), interpolation=cv2.INTER_AREA); X, M, L = posmap(P, N, U, F, S, R); _, _, B = posmap(P, N, U, F, bag.astype(np.int64), R); on = L >= 0; x, y, z = X[..., 0], X[..., 1], X[..., 2]; ax = np.abs(x); lab = np.full((R, R), -1, np.int16); bag = B == 1
    def put(m, p): lab[m & on] = I[p]
    def hsv(T): h = cv2.cvtColor((T / 255).astype(np.float32), cv2.COLOR_RGB2HSV); return h[..., 0], h[..., 1], h[..., 2]
    # ---- the hat: hooks and scales were smeared onto the cloth. Everything that isn't straw-colored goes, the sewn lines stay
    hat = L == HAT; H, Sa, V = hsv(T)
    bad = hat & ((Sa < .36) | (H < 27) | (H > 55)); bad = nd.binary_dilation(nd.binary_opening(bad, iterations=1), iterations=5); T = fill(T, bad, hat)
    soft = T.astype(np.float32); w = hat.astype(np.float32); blur = lambda s: cv2.GaussianBlur(soft * w[..., None], (0, 0), s) / np.maximum(cv2.GaussianBlur(w, (0, 0), s), 1e-3)[..., None]
    lo = blur(14); crown = hat & (M[..., 1] > -.15) & ~nd.binary_dilation(hat & (y < CROWN(x, z)), iterations=2)
    k = (.62 * crown)[..., None]; soft = soft * (1 - k) + lo * k          # the crown: blotches much softer
    T = np.clip(soft, 0, 255).astype(np.uint8)
    T = brim(T, hat & (M[..., 1] > .05) & (y < CROWN(x, z) + .004), x, y, z)
    # the collar of his sweater had black and green smears from the vest
    H, Sa, V = hsv(T); col = (L == 1) & (y > 1.385) & (M[..., 1] > -.5); bad = col & (((H > 24) & (H < 200)) | (V < .30)) & (ax > .05); bad = nd.binary_dilation(nd.binary_opening(bad, iterations=1), iterations=4) & col; T = fill(T, bad, L == 1, 6)
    H, Sa, V = hsv(T); bad = (L == 1) & (((H > 22) & (H < 335)) | (V < .25) | (Sa < .33)); bad = nd.binary_dilation(nd.binary_opening(bad, iterations=3), iterations=6) & (L == 1); T = fill(T, bad, L == 1, 6)          # and where the vest hides it
    H, Sa, V = hsv(T); inner = (L == 1) & (M[..., 0] * np.sign(x) < -.1) & (y > 1.05) & (y < 1.42); bad = inner & (((H > 16) & (H < 340)) | (Sa < .42)); T = fill(T, nd.binary_dilation(bad, iterations=5) & (L == 1), L == 1, 6)          # and under his arms
    # ---- his skull under the hat got smears of straw: skin on top, white hair around it
    head = L == HEAD; H, Sa, V = hsv(T); top = head & (y > 1.668) & ~bag; smear = head & ~bag & (y > 1.625) & (((H > 27) & (H < 75) & (Sa > .20)) | (V < .45)) | top
    skin0 = np.median(T[head & (y > 1.64) & (y < 1.66) & (z > .09) & (ax < .05)], 0); T = T.copy(); T[smear] = skin0
    # crumbs of white and black on the lower lids, the shine on his nose a little calmer
    eye = head & (z > .07) & (np.abs(ax - .0405) < .030) & (y > 1.573) & (y < 1.5915); lm = T @ np.array([.3, .6, .1]); sk = cv2.GaussianBlur(np.where(head[..., None], T, skin0).astype(np.float32), (0, 0), 5) @ np.array([.3, .6, .1]); H, Sa, V = hsv(T)
    bad = eye & (((Sa < .28) & (V > .5)) | (lm < sk * .55) | (V < .25) | ((H > 32) & (H < 300))) & (y > 1.579); T = fill(T, nd.binary_dilation(bad, iterations=3) & eye, head & ~bag, 4)
    shine = head & (z > .135) & (Sa < .33) & (V > .8); T = np.where(nd.binary_dilation(shine, iterations=2)[..., None], (T * .45 + cv2.GaussianBlur(fill(T, nd.binary_dilation(shine, iterations=4), head & ~bag), (0, 0), 2) * .55).astype(np.uint8), T)
    # a dark line along the upper lid, a thin one below: eyes that can be read from far away, as Nolan and Nell have them
    f = T.astype(np.float32); D = lambda pts: np.sqrt(((X[..., None, :] - pts) ** 2).sum(-1))
    box = np.where(head & (z > .07) & (y > 1.575) & (y < 1.622) & (ax > .012) & (ax < .070)); q = X[box]
    for up, low in rims:
        seg = lambda pts: np.min([np.linalg.norm(q - (a + np.clip(((q - a) @ (b - a)) / max(1e-12, (b - a) @ (b - a)), 0, 1)[:, None] * (b - a)), axis=1) for a, b in zip(pts[:-1], pts[1:])], 0)
        d = seg(up); outer = np.clip((np.abs(q[:, 0]) - .024) / .032, 0, 1); wide = .0011 + .0009 * outer; k = (1 - smooth(wide * .75, wide * 1.35, d))[:, None]; f[box] = f[box] * (1 - k) + np.array([52, 30, 26.]) * k
        d = seg(low); k = (.55 * (1 - smooth(.0003, .0011, d)))[:, None]; f[box] = f[box] * (1 - k) + np.array([128, 66, 54.]) * k
    T = np.clip(f, 0, 255).astype(np.uint8)
    # ---- which part
    H, Sa, V = hsv(T); lm = T @ np.array([.3, .6, .1]) / 255
    put(head, 'skin'); put(head & (Sa < .22) & (V > .45) & ((z < .062) | (y < 1.55)) & ~bag & ~top, 'hair'); put(bag, 'dark'); bd = L == BEARD; put(bd, 'hair'); put(bd & (Sa > .30) & (H < 30) & (y > 1.50), 'skin')
    put(hat, 'cap'); put(np.isin(L, CLIPS), 'band'); put(np.isin(L, LURES), 'eyes'); put(L == 29, 'brow')
    for s in (0, 55): put(L == s, 'skin'); put((L == s) & (((H > 350) | (H < 12)) & (Sa > .47) & (V < .66) & (y > 1.0)), 'shirt')
    put(L == 1, 'shirt')
    for s in (6, 8, 13, 42, 48): put(L == s, 'vest')
    for s in (12, 15, 21, 24, 26, 50, 54): put(L == s, 'metal')
    for s in (9, 34, 31, 35): put(L == s, 'rope')
    put(L == 4, 'trousers')
    for s in (5, 39): put(L == s, 'trousers'); put((L == s) & (y < .229), 'sleeves')          # sleeves = his socks
    for s in (3, 41, 7, 10, 11, 51, 53): put(L == s, 'leather')
    for s in (2, 43): put(L == s, 'dark')
    # single dots of another part go to what lies around them
    for p in ('hair', 'skin', 'shirt'):
        c, n = nd.label(lab == I[p]); size = np.bincount(c.ravel()); tiny = (size[c] < 50) & (c > 0) & np.isin(L, (HEAD, BEARD, 0, 55))
        if tiny.any(): ix = near(None, on & ~tiny); lab[tiny] = lab[ix[0][tiny], ix[1][tiny]]
    lin = linear(T.astype(np.float32) / 255).astype(np.float32)
    # the back of the vest: a mirrored pattern of diamonds. Much softer
    v = L == 6; q = np.where(v[..., None], lin, 0); w = v.astype(np.float32); bl = cv2.GaussianBlur(q, (0, 0), 24) / np.maximum(cv2.GaussianBlur(w, (0, 0), 24), 1e-3)[..., None]; patch = (x < -.095) & (y > 1.36); a = (.75 * smooth(-.03, -.08, z) * smooth(.185, .150, ax) * smooth(1.01, 1.05, y) * smooth(1.45, 1.41, y) * v * ~patch)[..., None]; lin = (lin * (1 - a) + bl * a).astype(np.float32)
    k = (.80 * (L == 6) * smooth(.45, .20, V) * (ax > .12) * smooth(1.12, 1.17, y) * smooth(-.02, -.06, z))[..., None]; lin = (lin * (1 - k) + np.median(lin[L == 6], 0) * .8 * k).astype(np.float32)          # the black inside of the armholes behind his arms looked like a hole
    h = lab == I['brow']; m = np.median(lin[h], 0); lin[h] = m + (lin[h] - m) * .8
    # where beard and skin meet the spot belongs to the beard: white takes every color, skin can't get brighter than skin, and the edge showed as steps under his nose
    h = (lab == I['hair']) & np.isin(L, (HEAD, BEARD)); wide = nd.binary_dilation(h, iterations=5) & np.isin(L, (HEAD, BEARD)) & (lab == I['skin']) & ~((z > .07) & (y > 1.572)); lab[wide] = I['hair']
    # ---- what stays is light, dark and small differences of color. .62 = HALF in js/packs/people.js. The hooks and his eyes keep their own colors
    out = np.zeros_like(lin); hexs = {}
    for p in PARTS:
        m = lab == I[p]
        if not m.any(): continue
        if p == 'eyes': out[m] = lin[m]; continue
        if p == 'dark': mean = np.median(lin[m & ~bag], 0); out[m] = np.clip(lin[m] / mean * .62, 0, 1); out[bag] = .30; hexs[p] = '#%02x%02x%02x' % tuple((srgb(mean) * 255 + .5).astype(int)); continue
        q = lin[m]; l = q @ [.21, .72, .07]; mean = np.median(q[l >= np.median(l)], 0)          # the lighter half says what color it is, the rest is shadow and sewn lines
        hexs[p] = '#%02x%02x%02x' % tuple((srgb(mean) * 255 + .5).astype(int)); r = q / mean; out[m] = np.clip((r ** 1.2 if p == 'skin' else r) * .62, 0, 1); print('  ', p, hexs[p], 'too bright %.1f%%' % (100 * (r.max(1) * .62 > 1.05).mean()))
    ix = near(None, on); out = out[ix[0], ix[1]]; lab = lab[ix[0], ix[1]]; lab[lab < 0] = I['skin']
    return (np.clip(srgb(out), 0, 1) * 255 + .5).astype(np.uint8), lab.astype(np.uint8), hexs
CROWN = lambda x, z: 1.700 - .45 * np.clip(.06 - z, 0, .2) * .55          # the line of his hat band, lower at the back

def brim(T, top, x, y, z):
    """the brim of his hat: its straw without the smears, and the sewn lines drawn anew, at the same place between band and edge all the way around"""
    cx, cz = 0., .010; q = np.where(top); A = np.arctan2(x[q] - cx, z[q] - cz); rho = np.hypot(x[q] - cx, z[q] - cz); g = (A + np.pi) / (2 * np.pi) * 180 - .5; b = np.round(g).astype(int) % 180; lo, hi = np.zeros(180), np.zeros(180)
    for i in range(180): m = np.isin(b, [(i + k) % 180 for k in (-1, 0, 1)]); lo[i], hi[i] = np.percentile(rho[m], 1), np.percentile(rho[m], 99.6)
    lo, hi = (nd.gaussian_filter1d(v, 2, mode='wrap') for v in (lo, hi)); at = lambda v: np.interp(g, np.arange(-1, 181), np.r_[v[-1], v, v[0]]); k = np.clip((rho - at(lo)) / (at(hi) - at(lo)), 0, 1)
    C = T[q].astype(np.float32); l = C @ [.3, .6, .1]; ok = np.zeros(top.shape, bool); ok[q] = l > np.median(l) * .93; w = ok.astype(np.float32); ix = near(None, ok); full = T[ix[0], ix[1]].astype(np.float32); soft = lambda s: cv2.GaussianBlur(full * w[..., None], (0, 0), s) / np.maximum(cv2.GaussianBlur(w, (0, 0), s), 1e-4)[..., None]; sure = np.clip(cv2.GaussianBlur(w, (0, 0), 9) * 8, 0, 1)[..., None]; base = ((.5 * soft(9) + .5 * soft(28)) * sure + np.median(C[l > np.median(l)], 0) * (1 - sure))[q]
    rn = np.random.default_rng(5); wave = lambda n: np.interp((A + np.pi) / (2 * np.pi) * n, np.arange(n + 1), (lambda v: np.r_[v, v[0]])(rn.normal(size=n))); out = base * (1 + .030 * wave(40) * smooth(0, 1, k))[:, None]; wide = (at(hi) - at(lo))
    for c in (.27, .40, .52, .635, .745, .85): d = np.abs(k - c - .010 * wave(23)) * wide; t = .00085 * (1 + .35 * wave(31)); a = (.86 * (1 - smooth(t, t + .0011, d)) * smooth(-2.3, -1.5, wave(17)))[:, None]; out = out * (1 - a) + np.array([84, 58, 28.]) * a
    T = T.copy(); T[q] = np.clip(out, 0, 255).astype(np.uint8); return T
def eye_cell(n=512, iris=.0088, r=.0215, reach=1.05):
    """one eyeball seen from ahead, flat: middle = where he looks, edge = `reach` radians. Gives light and dark, and which part"""
    g = (np.arange(n) + .5) / n * 2 - 1; X, Y = np.meshgrid(g, -g); a = np.hypot(X, Y) * reach * r; t = np.arctan2(Y, X); px = 2 * reach * r / n; s = lambda e: np.clip(.5 - (a - e) / px, 0, 1)[..., None]
    white = np.array([.86, .83, .78]) * (1 - .30 * smooth(.35, 1., Y * reach * r / .0085))[..., None]; out = white.copy(); part = np.full((n, n), I['eyes'], np.uint8)
    rn = np.random.default_rng(4); rays = np.interp((t + np.pi) / (2 * np.pi) * 90, np.arange(91), np.r_[rn.normal(size=90), 0]); k = a / iris
    tone = .46 + .34 * smooth(.35, .85, k) * smooth(.9, -.6, Y * reach * r / iris) + .05 * rays * smooth(.3, .6, k); tone = tone * (1 - .62 * smooth(.80, .98, k)); tone *= 1 - .35 * smooth(.2, .9, Y * reach * r / iris)
    out = np.where((a < iris)[..., None], tone[..., None], out); part[a < iris] = I['iris']; pup = a < iris * .44; out[pup] = .012; part[pup] = I['eyes']
    for cx, cy, cr, v in ((-.0030, .0026, .0019, 1.), (.0030, -.0032, .0009, .55)): m = np.hypot(X * reach * r - cx, Y * reach * r - cy) < cr; out[m] = v; part[m] = I['eyes']
    return (np.clip(srgb(np.clip(out, 0, 1)), 0, 1) * 255 + .5).astype(np.uint8), part
