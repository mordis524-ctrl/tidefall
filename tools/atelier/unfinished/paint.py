"""The Unfinished's picture for the game's toon light: the small detail of the original (its normal map, its metal) is painted into the colors,
because the game's shader reads colors only. Cool blue black steel, so that every bit of fire on him counts; a pale helmet and paler gauntlets, so
head and arms can be told apart from far above. Also the glow maps: red = where the fire itself shows, green = the hot edges of the plates,
blue = the rough gray iron that is not finished yet (js/fx/unfinishedSkin.js)."""
import sys, os, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import rig; from rig import load, read, ss, V, parts
import importlib.util
spec = importlib.util.spec_from_file_location('tollpaint', str(rig.HERE.parent / 'tollkeeper' / 'paint.py')); T = importlib.util.module_from_spec(spec); spec.loader.exec_module(T)      # what both share: reading, spreading, sky shade
image, raster, bleed, tangents, ao, hsv, rgb = T.image, T.raster, T.bleed, T.tangents, T.ao, T.hsv, T.rgb
n = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9)

def shade(m, path, S=2048, sword=False):
    col = cv2.resize(m['im'].astype(np.float32), (S, S), interpolation=cv2.INTER_AREA); mt = m['j']['materials'][0]
    nm = cv2.resize(image(m, mt['normalTexture']['index']).astype(np.float32), (S, S)) * 2 - 1
    if sword: col = cv2.bilateralFilter(cv2.medianBlur(col, 5), 11, .16, 6); nm = cv2.GaussianBlur(nm, (0, 0), 1.6)      # its iron is speckled: smoother, painted
    TT, BB = tangents(m); A, hit = raster(m['uv'], m['t'], np.hstack([m['n'], TT, BB, m['v']]), S)
    N0 = n(A[..., :3]); N = n(n(A[..., 3:6]) * nm[..., :1] * 1.3 + n(A[..., 6:9]) * -nm[..., 1:2] * 1.3 + N0 * nm[..., 2:]); pos = A[..., 9:]
    a = cv2.resize(ao(path), (S, S))[..., None]; key = np.clip(N @ n(V(.35, .70, .62)), 0, 1)[..., None]; sky = .5 + .5 * N[..., 1:2]; cav = np.clip((N - N0) @ V(.3, .75, .5), -.6, .6)[..., None]
    h = hsv(col); H, S_, V_ = h[..., :1], h[..., 1:2], h[..., 2:]; r, g, b = col[..., :1], col[..., 1:2], col[..., 2:]
    fire = ss(.62, .80, r) * ss(.36, .52, g) * ss(.5, .75, S_)                                     # yellow: the fire itself
    warm = ss(.16, .42, r - b) * ss(.22, .40, r) * (1 - fire); q = cv2.GaussianBlur(warm, (0, 0), .8)[..., None]                                        # orange: plate edges that glow
    cool = 1 - np.clip(fire + q, 0, 1); region = {k: v.reshape(S, S, 1) * 1. for k, v in parts(pos.reshape(-1, 3), col.reshape(-1, 3)).items()} if not sword else None
    grayness = ss(.12, .30, V_) * (1 - ss(.10, .28, S_))
    if sword: iron = ss(.20, .34, V_) * (1 - ss(.10, .30, S_)) * cool; pale = ss(.16, .5, V_); grip = ss(-.225, -.235, pos[..., 1:2]) * ss(-.435, -.428, pos[..., 1:2])
    else:
        iron = np.clip(cv2.GaussianBlur(region['gray'].astype(np.float32), (0, 0), 2)[..., None], 0, 1) * ss(.07, .13, V_) * cool; y = pos[..., 1:2]; ax = abs(pos[..., :1])
        helm = region['head'] * ss(.70, .76, y); fore = region['arm'] * ss(.36, .33, y) * ss(.27, .30, ax); pale = np.clip(helm + .42 * fore + .30 * ss(.55, .72, y) * (1 - region['head']), 0, 1); grip = 0
    # steel: four steps from a deep violet shadow to a cold light. Pale parts climb higher
    L = np.clip(.10 + .52 * key + .26 * sky * a + .62 * cav + .55 * (V_ - .12) + .20 * pale, 0, 1); L = ss(0, 1, L) * .55 + L * .45
    ramp = lambda L, c: np.where(L < .38, c[0] + (c[1] - c[0]) * (L / .38), np.where(L < .72, c[1] + (c[2] - c[1]) * ((L - .38) / .34), c[2] + (c[3] - c[2]) * ((L - .72) / .28)))
    black = ramp(L, (V(.046, .032, .105), V(.100, .088, .215), V(.200, .208, .430), V(.52, .60, .90))); light = ramp(L, (V(.130, .105, .250), V(.33, .33, .55), V(.62, .66, .88), V(.93, .96, 1.0)))
    raw = ramp(np.clip(L * 1.02 + .10 * (V_ - .3), 0, 1), (V(.165, .140, .215), V(.375, .345, .410), V(.625, .595, .610), V(.90, .87, .84)))
    steel = black * (1 - pale) + (black * .30 + light * .70) * pale; body = steel * (1 - iron) + raw * iron
    if sword: leather = ramp(L, (V(.12, .05, .08), V(.30, .13, .13), V(.52, .26, .19), V(.78, .46, .28))); body = body * (1 - grip) + leather * grip
    # edges: hot copper, not yet light: the light comes from the glow map and grows with every phase
    edge = ramp(np.clip(.25 + .5 * key + .5 * cav + .3 * ss(.3, .8, r), 0, 1), (V(.34, .055, .075), V(.66, .150, .075), V(.95, .330, .085), V(1.0, .62, .22)))
    out = body * cool + edge * q + V(1.0, .60, .10) * fire * (.85 + .15 * key)
    dark = .46 + .54 * ss(.05, .85, a); out = out * (dark * (1 - fire) + fire); out = out * (1 - .30 * (1 - ss(.1, .7, a)) * V(.7, 1, .45) * (1 - fire))
    out = np.clip(bleed(np.clip(out, 0, .97), hit), 0, 1); glow = bleed(np.clip(np.concatenate([fire, q * (.35 + .65 * ss(.35, .75, r)), iron], -1), 0, 1), hit); return out, glow

if __name__ == '__main__':
    raw = os.environ['BOSS_RAW']
    for f, sw in ((rig.RAW[0], False), (rig.RAW[1], True)):
        if len(sys.argv) > 1 and sys.argv[1] not in f: continue
        p = f'{raw}/{f}.glb'; m = read(p); m = rig.load(p) if sw else m; im, gl = shade(m, p, sword=sw); Image.fromarray((im * 255).astype(np.uint8)).save(f'{raw}/{f}.paint.png'); Image.fromarray((np.clip(gl, 0, 1) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(f'{raw}/{f}.glow.png')
