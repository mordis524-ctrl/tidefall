# Puts the six rendered clouds into one picture, two beside each other in three rows: python3 clouds_pack.py <folder> <out.webp>
import sys, numpy as np, cv2
d, out = sys.argv[1:3]; W, H = 1024, 640; sheet = np.zeros((H * 3, W * 2, 4), np.float32)
for n in range(6):
    a = cv2.imread(f'{d}/cloud{n}.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; al = a[..., 3]; ys, xs = np.where(al > .03); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); c = a[y0:y1 + 1, x0:x1 + 1]
    k = min((W - 24) / c.shape[1], (H - 16) / c.shape[0]); c = cv2.resize(c, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC).clip(0, 1); h, w = c.shape[:2]
    t = np.linspace(0, 1, h)[:, None]; c[..., 3] *= np.clip((1 - t) / .16, 0, 1) ** 1.2; c[..., 3] = np.clip((c[..., 3] - .04) / .96, 0, 1)           # the flat foot melts away
    X, Y = (n % 2) * W + (W - w) // 2, (n // 2) * H + H - h - 6; sheet[Y:Y + h, X:X + w] = c
rgb = sheet[..., :3].copy(); m = (sheet[..., 3] > .5).astype(np.float32); bl = cv2.GaussianBlur(rgb * m[..., None], (0, 0), 14); wt = cv2.GaussianBlur(m, (0, 0), 14)[..., None]; fill = bl / np.maximum(wt, 1e-3); a = sheet[..., 3:4]; sheet[..., :3] = np.where(a > .6, rgb, fill)         # no dark rim where it gets thin
cv2.imwrite(out, cv2.resize((sheet * 255).astype(np.uint8), (1536, 1440), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
