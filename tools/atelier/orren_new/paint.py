"""THE NEW ORREN'S PICTURE: the owner's Meshy paint, only darker, so that he belongs to the castle. The sun in his cage is what lights him (js/fx/orrenCage.js)."""
import numpy as np
from PIL import Image
def paint(m, size=2048):
    im = np.asarray(m['tex'].resize((size, size), Image.LANCZOS), float) / 255; hi, lo = im.max(2), im.min(2); sat = (hi - lo) / (hi + 1e-6); l = im.mean(2, keepdims=True)
    warm = np.clip((im[..., 0] - im[..., 2] - .06) / .14, 0, 1)[..., None]                      # bronze edges, belts and the dry hems keep their color
    steel = np.clip((l - .12) / .5, 0, 1); cold = l * np.array([.80, .84, 1.06]); d = cold * (.42 + .52 * steel ** 1.15) + .06 * steel ** 3          # gray steel -> blackened steel: the shade goes deep, the worn edges stay bright
    out = d * (1 - warm) + (im * np.array([1.0, .90, .82]) * .86) * warm
    # the robes: a dark blue, as in his picture. Where they are on the picture tells the model itself
    from PIL import ImageDraw; k = Image.new('L', (size, size)); dr = ImageDraw.Draw(k); u = (m['uv'] % 1) * size
    for t in m['t'][m['part'][m['t'][:, 0]] == 2]: dr.polygon([tuple(u[i]) for i in t], fill=255, outline=255)
    k = np.asarray(k, float)[..., None] / 255; feather = np.clip((l - .42) / .2, 0, 1); cloth = l * np.array([.62, .74, 1.28]) * 1.12 + np.array([.004, .006, .020]); robe = (cloth * (1 - warm * .8) + im * np.array([.95, .74, .66]) * .85 * warm * .8) * (1 - feather) + im * .92 * feather
    return Image.fromarray((np.clip(out * (1 - k) + robe * k, 0, 1) * 255).astype(np.uint8))
