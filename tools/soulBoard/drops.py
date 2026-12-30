# Draws the memory: a drop of water with a small light shut inside, and the empty place for one. -> assets/ui/soulBoard/memory.webp, memory_empty.webp (160 x 200)
import numpy as np
from PIL import Image
W, H, S = 160, 200, 4; y, x = np.mgrid[0:H * S, 0:W * S]; X = ((x + .5) / (W * S) * 2 - 1) * .80; Y = .04 + (1.0 - (y + .5) / (H * S) * 2.0)
def ss(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# outline: a circle below, drawn out to a point above
cy, r = -.34, .60; tip = 1.02; k = np.clip((Y - cy) / (tip - cy), 0, 1); half = np.where(Y < cy, np.sqrt(np.clip(r * r - (Y - cy) ** 2, 0, None)), r * (1 - k ** 1.35) ** 1.12 * (1 + .10 * np.sin(k * np.pi)))
d = np.minimum(half - abs(X), np.minimum(Y - (cy - r), tip - Y)); from math import pi
# distance to the edge, softened: how deep inside a spot lies
inside = (half > 0) & (abs(X) < half); q = np.where(inside, 1 - np.abs(X) / np.maximum(half, 1e-4), 0); e = np.minimum(q * half / r, np.clip((Y - (cy - r)) / r, 0, 1)); a = ss(0, .025, np.where(inside, np.minimum(half - abs(X), Y - (cy - r)), 0))
def out(rgb, al, name):
    im = Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255).astype('uint8')).convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA'); im.save('assets/ui/soulBoard/' + name, quality=92, method=6)
c = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])[None, None]
rim = np.exp(-(e / .10) ** 2); thin = np.exp(-(e / .045) ** 2); low = ss(.1, -.95, Y); L = np.sqrt((X / .9) ** 2 + (Y - cy - .02) ** 2); core = np.exp(-(L / .20) ** 2); glow = np.exp(-(L / .36) ** 2)
wave = np.exp(-((Y - (cy - .20) - .045 * np.sin(X * 9 + .6)) / .035) ** 2) * ss(.5, .2, abs(X)); star = np.exp(-(X / .018) ** 2 - ((Y - cy - .02) / .33) ** 2) + np.exp(-((Y - cy - .02) / .018) ** 2 - (X / .24) ** 2)
glint = np.exp(-(((X + .25) * .85 + (Y - .02) * .30) / .035) ** 2 - ((Y - .02) / .20) ** 2)
body = c('#3a1a0c') + c('#c8641e') * (np.exp(-(L / .55) ** 2) * .9)[..., None] + c('#ffb557') * (glow ** 2 * .9)[..., None] + c('#fff4d8') * (core * 1.1 + star * .55)[..., None] + c('#ffd9a0') * (rim * (.25 + .75 * low) * .75 + thin * .55 + wave * .22)[..., None] + c('#ffffff') * (glint * .85)[..., None]
out(body, a * np.clip(.80 + glow + rim, 0, 1), 'memory.webp')
out(c('#04121b') + c('#9fd0da') * (thin * .85 + rim * .16 * (.3 + low) + glint * .28)[..., None], a * np.clip(.55 + thin + rim * .3, 0, 1), 'memory_empty.webp')
