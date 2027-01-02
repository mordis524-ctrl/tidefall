"""Sitting on a seat of another height, and a skirt that lies on the lap. Used by motions.py for everybody who stands in motions_people.json."""
import numpy as np
from scipy.spatial.transform import Rotation as Q
from retarget_mixamo import Body, arc, unit, smooth, soften
SIDES = ('Left', 'Right')

def two(A, W, P, a, b, c, goal, pole_more=0):
    """turns the two bones a-b and b-c so that c lies on goal; the knee or elbow keeps its side"""
    h, k, e = P[a], P[b], P[c]; l1, l2 = np.linalg.norm(k - h), np.linalg.norm(e - k); D = np.clip(np.linalg.norm(goal - h), abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4); d = unit(goal - h); pole = k - (h + e) / 2 + pole_more; pole = unit(pole - d * (pole @ d))
    x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); mid = h + d * x + pole * np.sqrt(max(0, l1 * l1 - x * x)); W[a] = arc(k - h, mid - h) @ W[a]; W[b] = arc(e - k, h + d * D - mid) @ W[b]

def seat_of(B, W, h):
    """how high the lowest skin under somebody's hips is"""
    v = B.skin(W, B.places(W, h), cloth=False); on = np.isin(B.main, ('Hips', 'LeftUpLeg', 'RightUpLeg')) & (abs(v[:, 0] - h[0]) < .16) & (v[:, 2] > h[2] - .12) & (v[:, 2] < h[2] + .10); return float(np.quantile(v[on, 1], .01))

def on_lap(B, pose):
    """a hand that hovers over the leg while he sits still: where it is (seen from his thigh), and the way down until it lies there"""
    from hands import Hand, Legs, hand_at, HAND
    W, h = dict(pose[0]), pose[1]; out = {}
    for s in SIDES: Hand(B, s).put(W, hand_at('SitIdle', s, 0))
    P = B.places(W, h); v = B.skin(W, P); c, n = Legs(B).at(v); up = n[:, 1] > .3; c = c[up]
    for s in SIDES:
        x = v[[m.startswith(s + 'Hand') for m in B.main]]; best = None
        for side in np.linspace(0, .06, 7):          # straight down, or a little inward first when he holds it beside the leg
            y = x + [-side if s == 'Left' else side, 0, 0]; d = np.hypot(y[:, None, 0] - c[None, :, 0], y[:, None, 2] - c[None, :, 2]); near = d < .012; gap = np.where(near, y[:, None, 1] - c[None, :, 1], 9.).min(); under = near.any(1).mean()
            if best is None or under > best[2] + .12: best = (side, gap, under)
        side, gap, under = best; move = np.array([-side if s == 'Left' else side, -max(0., gap - HAND) if gap < .15 else 0, 0]); T = s + 'UpLeg'; out[s] = W[T].T @ (P[s + 'Hand'] - P[T]), W[T].T @ move
        print('   %s hand on the lap: %.1f cm down, %.1f in' % (s.lower(), -100 * move[1], 100 * side))
    return out

def feet_up(B, name, poses):
    """a toe that dips into the floor while he steps: that foot is led a little higher"""
    for s in SIDES:
        f = np.isin(B.main, (s + 'Foot', s + 'ToeBase')); low = np.array([B.skin(W, B.places(W, h), cloth=False)[f, 1].min() for W, h in poses]); deep = np.maximum(0, -low - .001)
        if deep.max() < .003: continue
        up = soften(np.array([deep[max(0, i - 2):i + 3].max() for i in range(len(deep))])[:, None], 1.2)[:, 0]
        for (W, h), y in zip(poses, up):
            if y > 1e-4: P = B.places(W, h); two(B, W, P, s + 'UpLeg', s + 'Leg', s + 'Foot', P[s + 'Foot'] + [0, y, 0], .02 * (W['Hips'] @ [0, 0, 1.]))
        print('   %s %s foot: led up to %.1f cm higher' % (name, s.lower(), 100 * up.max()))

def raise_seat(B, clips, height):
    """SitDown, SitIdle, StandUp for a seat of this height: the hips go down less, the feet stay where they are, hands that lay on the legs still lie on them"""
    W, h = clips['SitIdle'][0]; low = seat_of(B, W, h); up = height - low; stand = max(p[1][1] for p in clips['SitDown'])
    for _ in range(4):          # his thighs turn as he comes up, so the skin under him does not rise as much as his hips
        V, g = dict(W), h + [0, up, 0]; P0 = B.places(W, h)
        for s in SIDES: two(B, V, B.places(V, g), s + 'UpLeg', s + 'Leg', s + 'Foot', P0[s + 'Foot'], .02 * (W['Hips'] @ [0, 0, 1.]))
        up += height - seat_of(B, V, g)
    k = (stand - h[1] - up) / (stand - h[1])
    for name in ('SitDown', 'SitIdle', 'StandUp'):
        for i, (W, h) in enumerate(clips[name]):
            old = dict(W); P0 = B.places(old, h); h2 = h.copy(); h2[1] = stand - (stand - h[1]) * k; fwd = W['Hips'] @ [0, 0, 1.]
            for s in SIDES: P = B.places(W, h2); two(B, W, P, s + 'UpLeg', s + 'Leg', s + 'Foot', P0[s + 'Foot'], .02 * fwd)
            P = B.places(W, h2)
            for s in SIDES:
                T, H = s + 'UpLeg', s + 'Hand'; a, b = P0[T], P0[s + 'Leg']; t = np.clip((P0[H] - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1.15); far = np.linalg.norm(P0[H] - a - (b - a) * t); w = float(1 - smooth((far - .13) / .12))
                free = P0[H] + [0, h2[1] - h[1], 0]; lies = P[T] + W[T] @ old[T].T @ (P0[H] - P0[T]); two(B, W, P, s + 'Arm', s + 'ForeArm', H, free + (lies - free) * w); W[H] = Q.from_rotvec(w * Q.from_matrix(W[T] @ old[T].T).as_rotvec()).as_matrix() @ old[H]
                for n in B.order:
                    if n.startswith(H) and n != H: W[n] = W[H] @ old[H].T @ old[n]
            clips[name][i] = (W, h2)
    for turn in range(2):
        lie = on_lap(B, clips['SitIdle'][0])
        for name in ('SitDown', 'SitIdle', 'StandUp'):
            for W, h in clips[name]:
                P = B.places(W, h)
                for s in SIDES:
                    T, H = s + 'UpLeg', s + 'Hand'; d = W[T].T @ (P[H] - P[T]) - lie[s][0]; w = np.exp(-(d @ d) / .09 ** 2); own = W[H].copy()
                    if w > .01: two(B, W, P, s + 'Arm', s + 'ForeArm', H, P[H] + W[T] @ lie[s][1] * w); W[H] = own
    print('   seat %.3f m high, was %.3f' % (seat_of(B, *clips['SitIdle'][0]), low))

def modest(B, name, poses, most=34, keeps=.2):
    """a dancer in a skirt doesn't kick as high as one in trousers: what a leg rises ahead of her over `most` degrees is taken back, except for a fifth"""
    top = 0
    for W, h in poses:
        P = B.places(W, h); H = W['Hips'] @ B.R['Hips'].T; fwd = unit((H @ [0, 0, 1.]) * [1, 0, 1]); side = np.cross([0, 1., 0], fwd)
        for s in SIDES:
            k = max(np.degrees(np.arctan2(d @ fwd, -d[1])) for d in (P[s + 'Leg'] - P[s + 'UpLeg'], P[s + 'Foot'] - P[s + 'UpLeg'])); top = max(top, k); over = 4 * np.log1p(np.exp((k - most) / 4)) * (1 - keeps)          # soft, so nothing jerks
            if over > .3: R = Q.from_rotvec(side * np.radians(over)).as_matrix(); W.update({s + b: R @ W[s + b] for b in ('UpLeg', 'Leg', 'Foot', 'ToeBase')})
    print('   %s: a leg went up to %.0f degrees, in a skirt it stays lower' % (name, top))

def raise_one(B, clips, name, height, lap=False):
    """one motion of somebody who sits all the time, for a seat of this height: a foot on the floor stays there, a leg that lies over the other one comes along, and so do hands on the legs"""
    W, h = clips[name][0]; low = seat_of(B, W, h); up = height - low
    def lifted(W, h, up):
        V, g, P0 = dict(W), h + [0, up, 0], B.places(W, h); ground = min(P0[s + 'Foot'][1] for s in SIDES)
        for s in SIDES: w = float(smooth((P0[s + 'Foot'][1] - ground - .05) / .12)); two(B, V, B.places(V, g), s + 'UpLeg', s + 'Leg', s + 'Foot', P0[s + 'Foot'] + [0, up * w, 0], .02 * (W['Hips'] @ [0, 0, 1.]))
        P = B.places(V, g)
        for s in SIDES:
            H = s + 'Hand'; best = None
            for t_ in SIDES:          # the thigh this hand is closest to, his own or the other one
                T = t_ + 'UpLeg'; a, b = P0[T], P0[t_ + 'Leg']; t = np.clip((P0[H] - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1.15); far = np.linalg.norm(P0[H] - a - (b - a) * t); best = min(best, (far, T)) if best else (far, T)
            far, T = best; w = float(1 - smooth((far - .13) / .12)); free = P0[H] + [0, up, 0]; lies = P[T] + V[T] @ W[T].T @ (P0[H] - P0[T]); own = V[H]; two(B, V, P, s + 'Arm', s + 'ForeArm', H, free + (lies - free) * w); V[H] = Q.from_rotvec(w * Q.from_matrix(V[T] @ W[T].T).as_rotvec()).as_matrix() @ W[H]
            for n in B.order:
                if n.startswith(H) and n != H: V[n] = V[H] @ W[H].T @ W[n]
        return V, g
    for _ in range(4): V, g = lifted(W, h, up); up += height - seat_of(B, V, g)
    clips[name] = [lifted(W, h, up) for W, h in clips[name]]; print('   %s: seat %.3f m high, was %.3f' % (name, seat_of(B, *clips[name][0]), low))

# js/packs/people.js `skirt`, the same sums (SWING there): keep the two alike
SWING = dict(ahead=(.40, 15), behind=(.45, 6, 65), side=.8, sits=(42, 72), flat=.66, over=1, knee=6, wide=7, bends=(18, 40), thick=.1, hip=.02)
class Dressed(Body):
    """a body whose skirt hangs and lies as the game lets it"""
    def __init__(self, path): super().__init__(path); self.skirted = 'x_skirt_f' in self.names; self.cloth = np.array([m.startswith('x_') for m in self.main]) if self.skirted or sum(n.startswith('x_') for n in self.names) > 20 else np.zeros(len(self.main), bool)          # a long skirt gives way by itself
    def skin(self, W, P, cloth=True):
        if self.skirted and cloth: W, P = dict(W), dict(P); self.skirt(W, P)
        return super().skin(W, P)
    def low(self, W, h): v = super().skin(W, self.places(W, h)); return v[~self.cloth, 1].min()          # his lowest skin. A skirt may touch the ground, it doesn't carry her
    def skirt(self, W, P):
        S = SWING; f = r = lap = 0.; both = 180.; out = []; own = []; deg = lambda a, b: np.degrees(np.arctan2(a, b)); w = (W['Hips'] @ self.R['Hips'].T) @ [0, 0, 1.]; yaw = np.arctan2(w[0], w[2]) if w[0] ** 2 + w[2] ** 2 > .2 else 0.; yaw *= float(smooth((abs(yaw) - .3) / .45)); Y = Q.from_euler('Y', yaw).as_matrix()          # she dances: her skirt turns with her hips
        for s, m in (('Left', 1), ('Right', -1)):
            own.append(0.)
            for o in ('Foot', 'Leg'): d = Y.T @ (P[s + o] - P[s + 'UpLeg']); k = deg(d[2], -d[1]); f = max(f, k); r = max(r, -k); own[-1] = max(own[-1], -k)
            both = min(both, k); lap = max(lap, k + S['over']); d = Y.T @ (P[s + 'Foot'] - P[s + 'UpLeg']); out.append(np.clip(deg(m * d[0], np.hypot(d[1], d[2])) - 6, -8, 40) * S['side'])
        sit = np.clip((both - S['sits'][0]) / (S['sits'][1] - S['sits'][0]), 0, 1); sit *= sit * (3 - 2 * sit); mix = lambda a, b: a + (b - a) * sit
        bow = 0.; tip = np.degrees(np.arccos(np.clip((W['Hips'] @ self.R['Hips'].T)[1, 1], -1, 1))); much = np.clip((tip - S['bends'][0]) / (S['bends'][1] - S['bends'][0]), 0, 1)
        if much > 0:
            for i, (s, n, m) in enumerate((('Left', 'l', 1), ('Right', 'r', -1))):
                d = Y.T @ (P[s + 'Leg'] - P['x_skirt_f']); e = Y.T @ (P[s + 'Leg'] - P['x_skirt_' + n])
                if d[1] < -.05: bow = max(bow, deg(d[2] + S['thick'], -d[1]) * much)
                if e[1] < -.05: out[i] = max(out[i], deg(m * e[0] + S['hip'], -e[1]) * much)
        A, Z = max(S['ahead'][0] * f, f - S['ahead'][1], bow), min(S['behind'][2], max(S['behind'][0] * r, r - S['behind'][1])); m = (A - Z) / 2; up = [mix(A, lap), mix(-Z, both), *(mix(min(m, -min(S['behind'][2], o) * float(smooth((o - 28) / 14))), both) for o in own)]; side = [0, 0, mix(out[0], S['wide']), -mix(out[1], S['wide'])]; flat = np.diag([1, 1, mix(1, S['flat'])])
        for i, n in enumerate('fblr'):
            a, b = 'x_skirt_' + n, 'x_skirt_' + n + '2'; long = np.linalg.norm(self.P[b] - self.P[a]); R = Y @ Q.from_euler('X', -up[i], degrees=True).as_matrix() @ Q.from_euler('Z', side[i], degrees=True).as_matrix()
            W[a] = R @ flat; P[b] = P[a] + R @ [0, -long, 0]; W[b] = Y @ Q.from_euler('X', -mix(up[i], S['knee']), degrees=True).as_matrix() @ Q.from_euler('Z', side[i], degrees=True).as_matrix() @ flat
