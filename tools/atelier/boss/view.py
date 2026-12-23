"""quick contact sheet of poses without a browser: run it through poses.sh in the boss's own folder: rig.py, moves.py and the model names come from there"""
import sys, cv2, numpy as np
from rig import *; from clips import *; import moves, os, rig
RAWS = os.environ.get('BOSS_RAW') or os.environ['TOLL_RAW']; BODY, ARM = getattr(rig, 'RAW', ('tollkeeper_body_30k', 'tollkeeper_club_6k')); OUT = os.environ.get('TOLL_OUT', '/tmp')
M = skin(load(f'{RAWS}/{BODY}.glb')); club = load(f'{RAWS}/{ARM}.glb'); Pn = np.stack([M['P'][n] for n in M['names']])
def posed(fr):
    R, X = fr; v = np.zeros_like(M['v'])
    for i, n in enumerate(M['names']):
        w = M['W'][:, i]; k = w > 0
        if k.any(): v[k] += w[k, None] * ((M['v'][k] - Pn[i]) @ R[n].T + X[n])
    c = club['v'].copy(); c[:, 1] -= HOLD; c = c * CLUB; B = np.stack([V(1, 0, 0), V(0, 0, 1), V(0, -1, 0)], 1)   # the club stands along y; in the fist it runs along z
    return v, (c @ B.T) @ R['weapon'].T + X['weapon']
def draw(fr, yaw=0, size=int(os.environ.get('SZ', 300)), tilt=float(os.environ.get('TILT', .12)), span=3.0):
    v, c = posed(fr); img = np.zeros((size, size, 3), np.uint8) + 70; cy, sy = np.cos(yaw), np.sin(yaw); ct, st = np.cos(tilt), np.sin(tilt); tris = []
    def cam(q): x = q[:, 0] * cy - q[:, 2] * sy; z = q[:, 0] * sy + q[:, 2] * cy; y = q[:, 1]; return np.stack([x, y * ct - z * st, y * st + z * ct], 1)
    for q, m in ((v, M), (c, club)):
        w = cam(q); t = m['t']; a, b, d = w[t[:, 0]], w[t[:, 1]], w[t[:, 2]]; nn = np.cross(b - a, d - a); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; col = (m['c'] if m is club else COL)[t].mean(1); lit = np.clip(.45 + .5 * np.abs(nn[:, 2]) + .25 * nn[:, 1], .2, 1.3)
        tris.append((np.stack([a, b, d], 1), np.clip(col * lit[:, None] * 1.6 + .05, 0, 1)))
    T = np.vstack([a for a, _ in tris]); C_ = np.vstack([a for _, a in tris]); o = np.argsort(T[:, :, 2].mean(1)); k = size / span; pt = np.stack([size / 2 + T[:, :, 0] * k, size * .46 - T[:, :, 1] * k], -1)
    g = cam(np.array([[x, FLOOR, z] for x in np.linspace(-1.4, 1.4, 8) for z in (-1.4, 1.4)] + [[x, FLOOR, z] for z in np.linspace(-1.4, 1.4, 8) for x in (-1.4, 1.4)])); gp = np.stack([size / 2 + g[:, 0] * k, size * .46 - g[:, 1] * k], 1).astype(int)
    for i in range(0, len(gp), 2): cv2.line(img, tuple(map(int, gp[i])), tuple(map(int, gp[i + 1])), (110, 100, 100), 1)
    for i in o: cv2.fillConvexPoly(img, pt[i].round().astype(np.int32), tuple((C_[i][::-1] * 255).tolist()))
    return img
r = load(f'{RAWS}/{BODY}.glb'); key = {tuple(np.round(a, 6)): k for k, a in zip(range(len(r['uv'])), r['uv'])}; COL = np.stack([r['c'][key[tuple(np.round(a, 6))]] if tuple(np.round(a, 6)) in key else np.ones(3) for a in M['uv']])
if __name__ == '__main__':
    sys.path.append('.'); name, ts = sys.argv[1], [float(a) for a in sys.argv[2].split(',')]; yaws = [float(a) for a in (sys.argv[3] if len(sys.argv) > 3 else '0,1.2').split(',')]; C0 = moves.ALL[name](); print(name, 'lowest ball', round(C0['low'], 2), 'radius', round(.126 * CLUB, 2))
    rows = []
    for y in yaws: rows.append(np.hstack([draw(C0['fr'][min(int(t * 30), C0['n'] - 1)], y) for t in ts]))
    cv2.imwrite(f'{OUT}/p_{name}.jpg', np.vstack(rows))
