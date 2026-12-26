# The bark of the trees of the new Bellwake Vale: long crooked ridges with cracks between them, as relief, without color.
#   python3 tools/atelier/newvale/bark.py        -> assets/models/blender/newvale/bark.webp (512 x 512, repeats)      red, green = which way it leans, blue = light and dark, alpha is not used
import numpy as np, os, cv2
from PIL import Image
S = 512; R = np.random.default_rng(4); y, x = np.mgrid[0:S, 0:S] / S; T = 2 * np.pi
def soft(n, sx, sy): a = np.fft.fft2(R.standard_normal((S, S))); f = np.exp(-.5 * ((np.fft.fftfreq(S)[None] * S / sx) ** 2 + (np.fft.fftfreq(S)[:, None] * S / sy) ** 2)); v = np.real(np.fft.ifft2(a * f)); return v / v.std()
bend = .030 * soft(1, 2.5, 3) + .012 * soft(1, 6, 7); u = x + bend
# ridges: cells stretched along the trunk, wrapped at the edges
P = np.array([[(i + .5 + .7 * (R.random() - .5) + (j % 2) * .5) / 7 % 1, (j + .5 + .6 * (R.random() - .5)) / 3 % 1, R.random()] for j in range(3) for i in range(7)]); d1 = np.full((S, S), 9.); d2 = d1.copy(); own = np.zeros((S, S))
for px, py, o in P:
    dx = (u - px + .5) % 1 - .5; dy = (y + .02 * soft(1, 8, 5) * 0 - py + .5) % 1 - .5; d = np.sqrt((dx * 7) ** 2 + (dy * 2.4) ** 2); near = d < d1; d2 = np.where(near, d1, np.minimum(d2, d)); own = np.where(near, o, own); d1 = np.where(near, d, d1)
gap = np.clip((d2 - d1) / .34, 0, 1); ridge = gap ** .55 * (.72 + .28 * own); fine = .10 * soft(1, 46, 5) + .05 * soft(1, 90, 22); h = ridge + fine * (.4 + .6 * gap); h = cv2.GaussianBlur(np.tile(h, (3, 3)), (0, 0), 1.1)[S:2 * S, S:2 * S]
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 5.5; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 5.5; n = np.sqrt(gx ** 2 + gy ** 2 + 1); light = np.clip((h - h.min()) / (np.percentile(h, 99) - h.min()), 0, 1) ** 1.3
out = np.dstack([-gx / n * .5 + .5, gy / n * .5 + .5, .12 + .88 * light]); o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/models/blender/newvale/bark.webp'); Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(o, quality=86, method=6); print(o, os.path.getsize(o) // 1024, 'KB'); Image.fromarray((np.tile(out, (1, 2, 1))[..., 2] * 255).astype(np.uint8)).save('/tmp/bark.jpg')
