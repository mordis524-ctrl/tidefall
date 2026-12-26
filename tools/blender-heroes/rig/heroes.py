"""What is special about each hero's skin: hair, collars, belts, pouches. All heights are in raw model units."""
import numpy as np
import scipy.sparse as sp
import scipy.sparse.csgraph as cg
from scipy.spatial import cKDTree


def pieces(m):
    T = m['T']; e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); n = len(m['u'])
    return cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)[1]


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def ring(m):
    """vertex -> average over its neighbours, as a matrix"""
    T = m['T']; e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); n = len(m['u'])
    A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr(); A = ((A + A.T) > 0).astype(float)
    return sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A


def color(m):
    c = np.zeros((len(m['u']), 3)); k = np.zeros(len(m['u'])); np.add.at(c, m['inv'], m['color']); np.add.at(k, m['inv'], 1); return c / k[:, None]


def ride(W, u, who, on, k=8):
    """loose pieces (belts, buckles) take the weights of the body right behind them"""
    d, i = cKDTree(u[on]).query(u[who], k=k); w = 1 / (d + 1e-4); W[who] = (W[on][i] * w[..., None]).sum(1) / w.sum(1, keepdims=True)


def rigid(W, u, who, on):
    """a stiff piece: one set of weights for all of it"""
    d, i = cKDTree(u[on]).query(u[who].mean(0), k=12); W[who] = W[on][i].mean(0)


def head(W, names, u, hard, soft, keep=None):
    """everything above `hard` belongs to the head alone, so the face never bends; the neck blends below it"""
    h = np.eye(len(names))[names.index('Head')]; t = smooth(soft, hard, u[:, 1]) * (np.abs(u[:, 0]) < .09)
    if keep is not None: t = np.where(keep, 0, t)
    W[:] = W * (1 - t[:, None]) + h * t[:, None]


def rogue(m, W, names, lab):
    u = m['u']; c = color(m); L = c.max(1); size = np.bincount(lab); body = np.isin(lab, np.argsort(-size)[:2])
    red = (c[:, 0] > c[:, 2] * 1.05) & (c[:, 0] > c[:, 1] * 1.35)
    hair = (u[:, 1] > .325) & (L < .2) & ~red & (np.abs(u[:, 0]) < .11)
    collar = (u[:, 1] < .352) & ~hair & (np.hypot(u[:, 0], u[:, 2] + .01) > .034)
    head(W, names, u, .358, .325, keep=collar); W[hair] = np.eye(len(names))[names.index('Head')]
    # the vest hem hangs from the hips and only follows a thigh a little; at the armholes it stays with the chest
    big = lab == np.argmax(size); hip = names.index('Hips'); legs = [names.index(s + 'UpLeg') for s in ('Left', 'Right')]; arms = [names.index(s + 'Arm') for s in ('Left', 'Right')]
    hem = big & (u[:, 1] < .10) & (u[:, 1] > -.05) & (np.abs(u[:, 0]) < .13) & (c.max(1) > .13)
    share = W[:, legs] * np.where(hem, .30, 1)[:, None]; W[:, hip] += W[:, legs].sum(1) - share.sum(1); W[:, legs] = share
    vest = big & (red | (L > .42)) & (u[:, 1] > .1) & (u[:, 1] < .33) & (np.abs(u[:, 0]) < .115)
    part = W[:, arms] * np.where(vest, .55, 1)[:, None]; W[:, names.index('Spine2')] += W[:, arms].sum(1) - part.sum(1); W[:, arms] = part
    for k in np.unique(lab[~body]):
        who = np.where(lab == k)[0]
        if u[who, 1].min() > .3: W[who] = np.eye(len(names))[names.index('Head')]      # eyes
        elif len(who) in (116, 110) and u[who, 0].min() > .03 and u[who, 1].min() < .02: rigid(W, u, who, np.where(body)[0])   # belt pouches
        else: ride(W, u, who, np.where(body)[0])


def share(W, u, who, r=.02, times=3):
    """layers that lie on each other (a sleeve under its gold trim) must move as one: average the weights of everything close by"""
    ids = np.where(who)[0]; t = cKDTree(u[ids]); near = t.query_ball_point(u[ids], r); n = len(ids)
    A = sp.csr_matrix((np.concatenate([np.full(len(k), 1 / len(k)) for k in near]), np.concatenate(near), np.r_[0, np.cumsum([len(k) for k in near])]), shape=(n, n)); w = W[ids]; edge = np.ones((n, 1))
    for _ in range(times): w = A @ w
    W[ids] = w


def belts(m, W, lab, body):
    """every loose piece: eyes on the head, the rest on what is behind it"""
    u = m['u']
    for k in np.unique(lab[~body]):
        who = np.where(lab == k)[0]; ride(W, u, who, np.where(body)[0])


def mage(m, W, names, lab):
    u = m['u']; body = np.isin(lab, BODY['mage'](lab)); c = color(m)
    cloth = (u[:, 1] < .32) & ((c[:, 2] > c[:, 0] * 1.3) | ((c[:, 0] > c[:, 2] * 1.35) & (c[:, 1] > c[:, 0] * .68)))   # blue collar and its gold edge
    head(W, names, u, .318, .287, keep=cloth); belts(m, W, lab, body); share(W, u, (u[:, 1] > .13) & (u[:, 1] < .315) & (np.abs(u[:, 0]) > .06) & (np.abs(u[:, 0]) < .175), .026, 4); eye = (~body) & (u[:, 1] > .3); W[eye] = np.eye(len(names))[names.index('Head')]


def ranger(m, W, names, lab):
    u = m['u']; body = np.isin(lab, BODY['ranger'](lab)); c = color(m); green = (c[:, 1] > c[:, 0] * 1.05) | (c.max(1) < .3)
    head(W, names, u, .352, .318, keep=green & (u[:, 1] < .33)); belts(m, W, lab, body); top = (~body) & (u[:, 1] > .3) & (np.abs(u[:, 0]) < .075) ; pad = u[:, 0] > .045
    for k in np.unique(lab[~body]):
        who = np.where(lab == k)[0]
        if u[who, 1].min() > .3: W[who] = np.eye(len(names))[names.index('Head')]          # hair and eyes
        elif u[who, 0].min() > .03 and u[who, 1].min() > .2:                                # the shoulder plate: stiff, half shoulder, half arm
            w = np.zeros(len(names)); w[names.index('LeftShoulder')] = .45; w[names.index('LeftArm')] = .55; W[who] = w


biggest = lambda n: lambda lab: np.argsort(-np.bincount(lab))[:n]
BODY = dict(rogue=biggest(2), ranger=biggest(1), mage=biggest(3), dawnguard=biggest(1), solar=biggest(1))      # the pieces that are the body itself (the mage's hands are loose)
import dawnguard as _dawn
import solar as _solar
SKIN = dict(rogue=rogue, ranger=ranger, mage=mage, dawnguard=_dawn.skin, solar=_solar.skin)


def texels(m, tri, size):
    """mask of the texture area that belongs to these triangles"""
    from PIL import Image, ImageDraw
    im = Image.new('L', (size, size)); d = ImageDraw.Draw(im)
    for t in m['t'][tri]: d.polygon([tuple(p) for p in m['uv'][t] * size], fill=255, outline=255)
    return np.asarray(im) > 0


def nightstride(m, im, lab):
    """the Rogue read as one dark shape from the game camera: slate trousers and sleeves, the teal streak over the crown and down
    the back, and gloves that cover the fingertips"""
    from PIL import Image
    from scipy import ndimage
    from maps import where, S
    P, used = where(m['u'][m['inv']], m['uv'], m['t']); big = lambda a: np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize(im.shape[1::-1], Image.BILINEAR), float)[..., None] / 255
    small = np.asarray(Image.fromarray(im.clip(0, 255).astype(np.uint8)).resize((S, S), Image.LANCZOS), float); x, y, z = np.moveaxis(P, -1, 0); ax = np.abs(x); hi, lo = small.max(2), small.min(2); grey = hi - lo < 15; lum = small @ [.3, .59, .11]
    spread = lambda q: np.where(used, q, ndimage.maximum_filter(q, 9))
    trousers = used & (y < .08) & (y > -.40) & (ax < .16) & grey & (lum < 75); sleeves = used & (y > .03) & (y < .325) & (ax > .058) & grey & (lum < 84); cloth = ndimage.gaussian_filter(spread((trousers | sleeves) * 1.), .8)
    k = big(cloth); l = (im @ [.3, .59, .11])[..., None]; im = im * (1 - k) + k * (l * 1.14 + 12) * np.array([.88, 1.0, 1.19])
    # the streak starts at the painted one over her right eye and runs back over the crown to the nape
    hair = used & (y > .345) & (lum < 70) & ((z < .03) | (y > .445)) & ~((small[..., 0] > small[..., 1] * 1.3) & (lum > 24)); back = np.clip((.06 - z) / .13, 0, 1)
    wave = .0012 * np.sin(y * 90 + z * 40); main = np.exp(-((x + .026 - .012 * back + wave) / (.0085 + .0045 * back)) ** 4); thin = np.exp(-((x - .021 + .006 * back - wave) / .0042) ** 4) * smooth(.02, -.03, z)
    k = big(ndimage.gaussian_filter(spread(np.maximum(main, thin * .85) * hair), .7)); l = (im @ [.3, .59, .11])[..., None]; im = im * (1 - k) + k * (l * 1.5 + 34) * np.array([.22, 1.12, 1.18])
    skin = used & (y < .055) & (ax > .185) & (small[..., 0] > 95) & (small[..., 0] > small[..., 2] * 1.15); k = big(ndimage.gaussian_filter(spread(ndimage.binary_dilation(skin, iterations=2) * 1.), .7)); l = (im @ [.3, .59, .11])[..., None]
    return im * (1 - k) + k * (l * .33) * np.array([1.22, .94, .78])


def mend(hero, m, lab, skirt):
    """paint fixes on the texture, for places that were hidden while the model stood still"""
    from PIL import Image
    im = np.asarray(m['tex']).astype(float); r, g, b = np.moveaxis(im, -1, 0); lum = im @ [.3, .59, .11]
    if hero == 'dawnguard': return _dawn.paint(m)
    if hero == 'solar': return _solar.paint(m)
    if hero == 'rogue':       # the top of her trousers is painted like the vest above it; it shows under the hem when she runs
        legs = lab[m['T'][:, 0]] == np.argsort(-np.bincount(lab))[1]; top = texels(m, legs & (m['u'][m['T']][:, :, 1].min(1) > -.12), im.shape[0])
        bad = top & (((r > g * 1.22) & (r > b) & (r < 150) & (np.abs(r - b) < r * .45)) | (lum > 58)); im[bad] = np.clip(lum[bad], 18, 46)[:, None] * [.98, .98, 1.12]
        im = nightstride(m, im, lab)
    else:                     # the cloth's colors bled onto the trousers under it
        y = m['u'][m['T']][:, :, 1]; bad = texels(m, ~skirt.cloth[m['T']].any(1) & (y.max(1) < skirt.K['top']) & (y.min(1) > (-.235 if hero == 'ranger' else -.33)) & (np.abs(m['u'][m['T']][:, :, 0]).max(1) < .16), im.shape[0])
        if hero == 'ranger':
            bad &= (g > r * .97) | (lum > 74); l = lum[bad]; im[bad] = np.clip(26 + l * .22, 26, 44)[:, None] * [1.28, .92, .74]; return Image.fromarray(im.clip(0, 255).astype(np.uint8))
        l = lum[bad]; dark = np.where(l < 24, l, 24 + (l - 24) * .12); k = smooth(18, 40, l)[:, None]; im[bad] = im[bad] * (1 - k) * (dark / np.maximum(l, 1))[:, None] + k * dark[:, None] * [.72, .84, 1.35]
    return Image.fromarray(im.clip(0, 255).astype(np.uint8))
