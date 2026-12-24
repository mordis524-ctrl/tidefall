"""Turns the strokes of marks.py into V-shaped cuts: triangles with a brightness on each corner. No Blender needed here."""
import numpy as np
LIGHT = np.array([-.5, .86])      # where the light falls from, on the face of the crystal
def curve(kind, pts, step=.07):
    p = np.array(pts, float)
    if kind == 'sharp' or len(p) < 3: return p
    q = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); out = []
    for i in range(1, len(q)-2):
        a, b, c, d = q[i-1:i+3]; n = max(2, int(np.hypot(*(c-b)[:2])/step))
        for k in range(n):
            t = k/n; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    out.append(p[-1]); out = np.array(out); out[:, 2] = np.maximum(out[:, 2], .003); return out
def sides(p, grow=0):
    xy, w = p[:, :2], p[:, 2] + grow; d = np.gradient(xy, axis=0) if len(p) > 2 else np.repeat(xy[1:]-xy[:1], 2, 0)
    d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; n = np.stack([-d[:, 1], d[:, 0]], 1)
    if grow: xy = xy.copy(); xy[0] -= d[0]*grow; xy[-1] += d[-1]*grow
    return xy, xy+n*w[:, None], xy-n*w[:, None], n
def wall(n):   # brightness of a cut's wall whose upper edge lies toward n
    return .5 - .5*np.dot(n, LIGHT)
def cuts(mark, grow=0):
    """-> list of (3 points (x, y, depth 0..1), 3 values)"""
    T = []
    def quad(a, b, c, d, v): T.append(((a, b, c), (v[0], v[1], v[2]))); T.append(((a, c, d), (v[0], v[2], v[3])))
    for kind, pts in mark:
        if kind == 'dot':
            x, y, r = pts; r += grow; N = 14; c = (x, y, 1.)
            for i in range(N):
                a, b = 2*np.pi*i/N, 2*np.pi*(i+1)/N; va = wall(np.array([np.cos(a), np.sin(a)])); vb = wall(np.array([np.cos(b), np.sin(b)]))
                T.append((((x+r*np.cos(a), y+r*np.sin(a), 0), (x+r*np.cos(b), y+r*np.sin(b), 0), c), (va, vb, (va+vb)/2)))
            continue
        p = curve(kind, pts); m, l, r, n = sides(p, grow); w = p[:, 2]
        dep = np.minimum(1, w/.09)
        for i in range(len(p)-1):
            va, vb = wall(n[i]), wall(n[i+1]); ua, ub = wall(-n[i]), wall(-n[i+1])
            quad((*l[i], 0), (*m[i], dep[i]), (*m[i+1], dep[i+1]), (*l[i+1], 0), (va, va*.85, vb*.85, vb))
            quad((*m[i], dep[i]), (*r[i], 0), (*r[i+1], 0), (*m[i+1], dep[i+1]), (ua*.85, ua, ub, ub*.85))
    return T
