# The fishing village seen from above: two kinds of small boats with their sails rolled up, and a jetty.   python3 tools/atelier/newvale/boats.py   -> assets/models/blender/newvale/boats.glb
#   boatA 7 m long, mast 9 m | boatB 5 m, mast 6.5 m, patched | both float: y = 0 is the water, bow toward +x | jetty 9 m along x, walkway at y = 0
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ruin import *
import math, random
def hull(k, L, W, D, F, slot, rim):          # length, width, depth under water, height of the side; ribs along x
    n = 12; m = 7; ring = []
    for i in range(n + 1):
        t = i / n; x = (t - .5) * L; w = W / 2 * (math.sin(math.pi * min(1, .10 + t * .95)) ** .55 if t < .55 else max(.02, 1 - ((t - .55) / .45) ** 2.2)); s = F * (1 + .55 * (2 * t - 1) ** 2 * (1.25 if t > .5 else .7)); ring.append([V(x + (.28 * (1 - abs(2 * q / m - 1)) * 0), -D + (s + D) * abs(2 * q / m - 1) ** 1.5, -math.copysign(1, 2 * q / m - 1) * w * min(1, abs(2 * q / m - 1) * 1.25 + .0) ** .55 if q * 2 != m else 0) for q in range(m + 1)])
    for i in range(n):
        for q in range(m):
            a, b, c, d = ring[i][q], ring[i + 1][q], ring[i + 1][q + 1], ring[i][q + 1]; s = rim if q in (0, m - 1) else slot; k.quad(a, b, c, d, 'wood', PLANKS, uv=[(a.y * 1.0, a.x), (b.y, b.x), (c.y, c.x), (d.y, d.x)], grid=9); e = .07; k.quad(d + V(0, .02, 0), c + V(0, .02, 0), b + V(0, .02, 0), a + V(0, .02, 0), s, PLANKS, uv=[(d.y, d.x), (c.y, c.x), (b.y, b.x), (a.y, a.x)], grid=9)
        for z in (0, m): k.rod(ring[i][z], ring[i + 1][z], .07, rim, PLANKS, 4)
    a = ring[0]; k.face([a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]][::-1], rim, PLANKS)
def boat(k, L, W, mast, slot, rim, cloth, patch):
    hull(k, L, W, .5, .75, slot, rim); k.rod((L * .46, .5, 0), (L * .60, 1.5, 0), .08, rim, PLANKS, 5)
    for t in (-.24, .02, .22): k.box(t * L, 0, .32, W * .66, .30, .42, 'woodPale', PLANKS, cut=.02)
    k.box(0, 0, L * .6, W * .36, -.22, -.12, 'wood', PLANKS, cut=.02)
    x = L * .10; k.rod((x, -.2, 0), (x + .12, mast, 0), .11, 'woodPale', PLANKS, 7, .06); k.turn(x + .12, 0, [(.10, mast - .02), (.12, mast + .08), (0, mast + .22)], 6, 'rope', PLAIN)
    y = mast * .72; k.rod((x - L * .34, y - .75, .12), (x + L * .30, y + .55, .12), .055, 'woodDark', PLANKS, 5)          # the yard, with the sail rolled up on it
    n = 9
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n; P = lambda t: V(x - L * .32 + L * .60 * t, y - .72 + 1.25 * t - .10 - .16 * math.sin(t * math.pi), .10); r = lambda t: .13 + .10 * math.sin(t * math.pi) ** .5 + .03 * math.sin(t * 40); k.rod(P(t0), P(t1), r(t0), patch if i == 5 else cloth, PLAIN, 7, r(t1)); k.rod(P(t0) + V(.02, 0, 0), P(t0) + V(.09, .02, 0), r(t0) + .03, 'rope', PLAIN, 6)
    for a in ((L * .56, 1.4, 0), (-L * .47, .8, W * .30), (-L * .47, .8, -W * .30), (x - .3, .75, W * .47), (x - .3, .75, -W * .47)): k.rod((x + .10, mast * .94, 0), a, .018, 'rope', PLAIN, 3)
    k.turn(-L * .30, W * .1, [(.32, -.1), (.36, .12), (.30, .30), (.0, .42)], 8, 'moss', PLAIN); k.box(L * .27, -.1, .6, .5, -.1, .3, 'woodDark', PLANKS, cut=.02)
fresh(); K = Ruin(grid=4, seed=4)
boat(K, 7, 2.5, 9, 'sea', 'cream', 'cream', 'rose'); K.save('boatA', rays=20)
boat(K, 5.2, 2.0, 6.6, 'coral', 'woodPale', 'saffron', 'cream'); K.save('boatB', rays=20)
for i in range(18): K.box(-4.5 + i * .5 + .25, random.Random(i).uniform(-.06, .06), .45, 1.7, -.10, random.Random(i + 9).uniform(-.02, .02), ['wood', 'woodPale', 'slate', 'wood'][i * 7 % 4], PLANKS, cut=.02)
for x in (-4.2, -1.4, 1.4, 4.2):
    for z in (-.8, .8): K.rod((x, -3, z), (x + .04, .55 + .3 * ((x > 4) + (z > 0) * .3), z), .12, 'woodDark', PLANKS, 6)
K.save('jetty', rays=20); write('boats')
