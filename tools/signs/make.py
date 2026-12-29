"""STILL WATER: the button signs and menu pieces, from the owner's full-size pictures to the small ones the game loads.
   python3 tools/signs/make.py <folder of the full-size pictures> <folder with Round.png and Shoulder.png> <bold font>
   Full size: branch `originals`, ui/moonwater/. Round.png and Shoulder.png = the two empty button shapes, rendered from Moonwater.blend with every sign hidden.
   Writes assets/ui/still/*.webp. The signs nobody sculpted (sticks, Share, Options, mouse) are drawn here on the same two shapes."""
import sys, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
SRC, BASE, FONT = sys.argv[1:4]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/still'); os.makedirs(OUT, exist_ok=True)
ICE, INK = (243, 251, 255, 255), (6, 34, 46, 255); H = 160          # H = how tall a sign is saved, in pixels
src = lambda n: Image.open(f'{SRC}/{n}.png').convert('RGBA')
round_, pill = Image.open(f'{BASE}/Round.png').convert('RGBA'), Image.open(f'{BASE}/Shoulder.png').convert('RGBA')

def save(im, name, h=H, q=88):
    w = round(im.width * h / im.height)
    # shrink with the color multiplied by its see-through part, so no dark or light fringe appears at the edge
    r, g, b, a = im.split(); pre = Image.merge('RGBA', [ImageChops.multiply(c, a) for c in (r, g, b)] + [a]).resize((w, h), Image.LANCZOS)
    px = pre.load()
    for y in range(h):
        for x in range(w):
            R, G, B, A = px[x, y]
            if A: px[x, y] = tuple(min(255, round(c * 255 / A)) for c in (R, G, B)) + (A,)
    pre.save(f'{OUT}/{name}.webp', quality=q, method=6, alpha_quality=95)

def rim(im, wide=9, color=(206, 243, 248), k=.8):
    """a brighter edge, so a dark shape stands out on dark water"""
    a = im.getchannel('A'); inner = a
    for _ in range(wide // 2): inner = inner.filter(ImageFilter.MinFilter(3))
    edge = ImageChops.subtract(a, inner).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: round(v * k)); edge = ImageChops.multiply(edge, a.point(lambda v: 255 if v > 200 else v))
    out = im.copy(); out.paste(Image.new('RGBA', im.size, color + (255,)), (0, 0), edge); out.putalpha(a); return out

def on(base, draw):
    K = 4; layer = Image.new('RGBA', (base.width * K, base.height * K)); draw(ImageDraw.Draw(layer), K); layer = layer.resize(base.size, Image.LANCZOS); out = base.copy(); out.alpha_composite(layer); return out
def word(d, K, text, size, x, y, fill=ICE):
    d.text((x * K, y * K), text, font=ImageFont.truetype(FONT, size * K), fill=fill, anchor='mm')
def dash(d, K, a, b, w, fill=ICE):
    d.line([(a[0] * K, a[1] * K), (b[0] * K, b[1] * K)], fill=fill, width=w * K)
    for p in (a, b): d.ellipse([(p[0] - w / 2) * K, (p[1] - w / 2) * K, (p[0] + w / 2) * K, (p[1] + w / 2) * K], fill=fill)

for theirs, ours in dict(btn_x='south', btn_circle='east', btn_square='west', btn_triangle='north', btn_l1='l1', btn_l2='l2', btn_r1='r1', btn_r2='r2').items(): save(src(theirs), ours)
for d, n in (('_up', 'up'), ('_down', 'down'), ('_left', 'left'), ('_right', 'right'), ('', 'dpad')): save(rim(src('btn_pad' + d), 13, k=1), n)

# the sticks: a letter in a ring with four small points around it. Pressed in: the letter and a 3
def stick(letter):
    def draw(d, K):
        c = 256; d.ellipse([(c - 128) * K, (c - 128) * K, (c + 128) * K, (c + 128) * K], outline=ICE, width=22 * K); word(d, K, letter, 172, c + (4 if letter == 'L' else 2), c + 4)
        for a in range(4):
            t = a * math.pi / 2; p = lambda r, s: ((c + r * math.cos(t) - s * math.sin(t)) * K, (c + r * math.sin(t) + s * math.cos(t)) * K); d.polygon([p(192, 0), p(158, 30), p(158, -30)], fill=ICE)
    return draw
for l, s in (('L', 'stickL'), ('R', 'stickR')):
    save(on(round_, stick(l)), s); save(on(round_, lambda d, K, l=l: word(d, K, l + '3', 262, 256, 262)), l.lower() + '3')
save(on(pill, lambda d, K: [dash(d, K, (276, y), (492, y), 34) for y in (182, 256, 330)]), 'start')                                              # Options: three lines
save(on(pill, lambda d, K: [dash(d, K, (384 + math.cos(a) * 64, 350 + math.sin(a) * 64), (384 + math.cos(a) * 200, 350 + math.sin(a) * 200), 40) for a in (-2.5, -math.pi / 2, -.64)]), 'select')   # Share: three rays

# the mouse: the long shape stood on end, the button that is meant is lit
body = pill.transpose(Image.ROTATE_270).transpose(Image.FLIP_LEFT_RIGHT); mask = body.getchannel('A').filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MinFilter(9))
def mouse(n):
    K = 4; w, h = body.size; lit = Image.new('L', (w * K, h * K)); d = ImageDraw.Draw(lit); m = w / 2
    if n == 1: d.rounded_rectangle([(m - 40) * K, 100 * K, (m + 40) * K, 300 * K], 40 * K, fill=255)
    else: d.rectangle([0 if n == 0 else (m + 12) * K, 0, (m - 12) * K if n == 0 else w * K, 330 * K], fill=255)
    lit = ImageChops.multiply(lit.resize((w, h), Image.LANCZOS), mask); out = body.copy(); out.paste(Image.new('RGBA', (w, h), ICE), (0, 0), lit); out.putalpha(body.getchannel('A'))
    thin = (190, 230, 236, 255)
    return on(out, lambda d, K: [dash(d, K, (m - 210, 342), (m + 210, 342), 8, thin)] + ([dash(d, K, (m, 40), (m, 342), 8, thin)] if n != 1 else []))
for n in range(3):
    im = mouse(n); a = ImageChops.darker(im.getchannel('A'), body.getchannel('A')); im.putalpha(a); save(im, f'mouse{n}', h=200)

# menu pieces
save(src('coin'), 'coin', 128); save(src('socket_empty'), 'socket', 160); save(src('soul_ring'), 'soulRing', 320); save(src('drop_empty'), 'dropEmpty', 128); save(src('drop_full'), 'dropFull', 128)
lost = src('soul_lost'); r, g, b, a = lost.split(); a = a.point(lambda v: min(255, round((v / 255) ** .62 * 255))); r, g, b = (c.point(lambda v: min(255, round(v * 1.25 + 14))) for c in (r, g, b)); save(Image.merge('RGBA', (r, g, b, a)), 'soulLost', 160)
print(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) // 1024, 'KB in', len(os.listdir(OUT)), 'pictures')
