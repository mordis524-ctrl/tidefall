# THE CREW'S MOVES. Everything is told in degrees around the body's own axes, on top of the standing pose or of one of the sculptor's clips.
#   bone: (x, y, z)   x = + leans forward / swings an arm back,   y = + lifts the right arm to the side (minus: the left),   z = + turns to his left
import bpy, math
from mathutils import Matrix, Quaternion, Vector, Euler
S, PI = math.sin, math.pi; soft = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); mix = lambda a, b, k: a + (b - a) * k
class Rig:
    def __init__(s, arm): s.arm = arm; s.pb = arm.pose.bones; s.M = { b.name: b.bone.matrix_local.to_3x3() for b in s.pb }; s.fps = 24; arm.animation_data_create()
    def bind(s, act):
        s.arm.animation_data.action = act
        if act.slots and not s.arm.animation_data.action_slot: s.arm.animation_data.action_slot = act.slots[0]
    def sample(s, act, u):
        s.bind(act); a, b = act.frame_range; f = a + (b - a) * u; bpy.context.scene.frame_set(int(f), subframe=f - int(f)); return { b.name: (b.rotation_quaternion.copy(), b.location.copy()) for b in s.pb }
    def clip(s, name, seconds, fn, base=None, cycles=1, loop=True, soften=1):
        """fn(u) -> { bone: (x, y, z) } added to the base, { '=bone': ... } instead of the base, 'up': metres the hips go up, 'legs': share of the base's leg swing"""
        n = max(2, round(seconds * s.fps)); old = bpy.data.actions.get(base) if base else None; frames = []
        for i in range(n + 1):
            u = i / n; P = s.sample(old, (u * cycles) % 1) if old else { b.name: (Quaternion(), Vector()) for b in s.pb }; D = fn(u); up = D.pop('up', 0); out = {}
            for b, (q, l) in P.items():
                if '=' + b in D: q = Quaternion(); l = l.copy(); r = D['=' + b]
                else: r = D.get(b)
                if r: M = s.M[b]; q = (M.inverted() @ Euler([math.radians(x) for x in r], 'XYZ').to_matrix() @ M).to_quaternion() @ q if '=' + b in D else q @ (M.inverted() @ Euler([math.radians(x) for x in r], 'XYZ').to_matrix() @ M).to_quaternion()
                l = l.copy()
                if b == 'Hips' and up: l += s.M[b].inverted() @ Vector((0, 0, up))
                out[b] = (q, l)
            frames.append(out)
        if bpy.data.actions.get(name): bpy.data.actions.remove(bpy.data.actions[name])
        act = bpy.data.actions.new(name); act.use_fake_user = True; s.arm.animation_data.action = act; last = {}
        for i, F in enumerate(frames):
            for b, (q, l) in F.items():
                p = s.pb[b]; q = q.copy()
                if b in last and last[b].dot(q) < 0: q.negate()
                last[b] = q; p.rotation_mode = 'QUATERNION'; p.rotation_quaternion = q; p.keyframe_insert('rotation_quaternion', frame=i + 1)
                if b in ('Root', 'Hips'): p.location = l; p.keyframe_insert('location', frame=i + 1)
def make(who, arm):
    R = Rig(arm); boy = who == 'TableBoy'; big = who == 'Hauler'; carry = who == 'Harpooner'; sack = who == 'Cook'
    freeR = {} if sack else {}; legs = lambda k: { 'Thigh1': (-k, 0, 0), 'Thigh-1': (-k, 0, 0), 'Shin1': (1.75 * k, 0, 0), 'Shin-1': (1.75 * k, 0, 0), 'Foot1': (-.75 * k, 0, 0), 'Foot-1': (-.75 * k, 0, 0) }
    low = { 'Hauler': 1.0, 'Cook': .58, 'Harpooner': .98, 'TableBoy': .75 }[who]; drop = lambda k: -low * (1 - (.5 * math.cos(math.radians(k)) + .5 * math.cos(math.radians(.75 * k))))          # how far the hips go down when both knees bend this much
    tail = lambda u, n=1, a=5: { b: (a * S(2 * PI * (u * n - .1)), 0, 0) for b in ('Tail1', 'Tail-1', 'Cape') if b in arm.pose.bones }
    # ---------- out of the sea: heavy, limp, the head hangs to one side, and once in every round it twitches up and looks at you ----------
    jerk = lambda u: soft(.56, .60, u) * (1 - soft(.74, .92, u))
    def wade(u):
        w = 2 * PI * u; j = jerk(u); d = { 'Spine': (13 + 3 * S(2 * w), 6 * S(w), 7 * S(w)), 'Head': (20 - 32 * j + 2 * S(2 * w), 17 - 27 * j, -5 * S(w) + 6 * j) , **tail(u, 2, 7) }
        d.update({ '=Arm-1': (9 * S(w) - 5, 5, 0), '=Fore-1': (-9 + 4 * S(w + .7), 0, 0) });
        if not carry and not sack: d.update({ '=Arm1': (-9 * S(w) - 5, -5, 0), '=Fore1': (-9 - 4 * S(w + .7), 0, 0) })
        if carry: d.update(side(u, 1.0, 1))
        return d
    side = lambda u, k, n=2: { '=Arm1': (28 + 5 * k * S(2 * PI * u * n), -6, 0), '=Fore1': (22, 0, -10), '=Hand1': (0, 0, 10), '=Shaft': (90 - 28 - 22 - 12 * k - 5 * k * S(2 * PI * u * n) + 4, 0, 9) }          # the harpoon lies level at her left hip, its point ahead
    R.clip('wade', 2.6, wade, 'walking')
    R.clip('leave', 2.2, lambda u: { **wade(u), 'Head': (34 + 3 * S(4 * PI * u), 5 * S(2 * PI * u), 0), 'Spine': (17, 4 * S(2 * PI * u), 4 * S(2 * PI * u)) }, 'walking')
    # ---------- under a net: down on his knees, tearing at it ----------
    def caught(u):
        w = 2 * PI * u; k = 58; a = S(w * 3); d = { **legs(k), 'up': drop(k) + .015 * a, 'Spine': (24 + 6 * S(w * 2), 9 * S(w), 15 * S(w)), 'Head': (-8 + 8 * a, 14 * S(w + 1), 10 * S(w * 2)), 'Arm-1': (-112 + 14 * a, 18, 0), 'Fore-1': (-52 - 16 * S(w * 3 + 1), 0, 0) }
        if not sack: d.update({ 'Arm1': (-104 - 14 * a if not carry else -40, -18, 0), 'Fore1': (-56 + 16 * S(w * 3 + 1) if not carry else 0, 0, 0) })
        return d
    R.clip('caught', 1.6, caught)
    if big:
        def slam(u):          # .5 = the fists come down
            up = soft(0, .30, u) * (1 - soft(.50, .56, u)); hit = soft(.50, .56, u) * (1 - soft(.78, 1, u)); sh = (S(u * 190) * soft(.30, .48, u) * (u < .5)); k = 16 * up * 0 + 44 * hit + 14 * soft(.02, .16, u) * (1 - soft(.18, .34, u))
            return { **legs(k), 'up': drop(k), 'Spine': (-17 * up + 46 * hit + sh, 0, 0), 'Head': (-6 * up - 22 * hit, 0, 0), 'Arm1': (-168 * up - 62 * hit, 9 * up + 10 * hit, 0), 'Arm-1': (-168 * up - 62 * hit, -9 * up - 10 * hit, 0), 'Fore1': (-34 * up - 12 * hit, 0, 0), 'Fore-1': (-34 * up - 12 * hit, 0, 0), 'Fingers1': (-55 * (up + hit), 0, 0), 'Fingers-1': (-55 * (up + hit), 0, 0), 'Tail1': (20 * up + 18 * hit, 0, 0), 'Tail-1': (20 * up + 18 * hit, 0, 0) }
        R.clip('attack', 1.4, slam)
        # he pulls somebody along behind him, one fist at his back, his weight in every step
        R.clip('haul', 1.5, lambda u: { 'Spine': (27 + 5 * S(4 * PI * u), 0, -13), 'Head': (-14, 0, 9 + 5 * S(2 * PI * u)), '=Arm-1': (58 + 5 * S(4 * PI * u), 10, 0), '=Fore-1': (-7, 0, 0), '=Fingers-1': (-60, 0, 0), '=Arm1': (-24 - 13 * S(2 * PI * u), -7, 0), '=Fore1': (-38, 0, 0), '=Fingers1': (-45, 0, 0), **tail(u, 2) }, 'walking')
    if sack:
        def chop(u):          # he winds up behind his back, then the cleaver goes once all the way around in front of him
            up = soft(0, .34, u) * (1 - soft(.48, .55, u)); cut = soft(.48, .64, u) * (1 - soft(.80, 1, u)); sh = S(u * 170) * soft(.34, .46, u) * (u < .49); lift = soft(0, .3, u) * (1 - soft(.78, 1, u)); k = 15 * lift
            return { **legs(k), 'up': drop(k), 'Hips': (0, 0, -14 * up + 13 * cut), 'Spine': (-5 * up + 15 * cut, 0, -47 * up + 50 * cut + sh), 'Head': (0, 0, 42 * up - 38 * cut), 'Arm-1': (22 * up - 74 * cut, 78 * up + 16 * lift, 0), 'Fore-1': (-44 * up - 8 * cut, 0, 0), 'Hand-1': (-10 * up, 0, 22 * cut) }
        R.clip('attack', 1.4, chop)
        R.clip('guard', 2.2, lambda u: { **legs(13), 'up': drop(13), 'Spine': (8 + 1.5 * S(2 * PI * u), 0, -13), 'Head': (0, 0, 12 + 3 * S(2 * PI * u)), 'Arm-1': (-38 + 3 * S(2 * PI * u), 26, 0), 'Fore-1': (-46 + 4 * S(2 * PI * u + 1), 0, 0) })
    if carry:
        def go(u, lean, k, n):          # she holds it at her side, the other arm swings
            d = { **side(u, k, n), 'Spine': (lean - 6, 0, 0), 'Head': (-lean * .6, 0, 0) }; d['=Shaft'] = (d['=Shaft'][0] + 12 * k - lean, 0, 0); return d
        R.clip('running', .96, lambda u: go(u, 15, 1, 2), 'running'); R.clip('walking', 1.7, lambda u: go(u, 7, .4, 2), 'walking')
        def pull(u):          # hand over hand on the rope, leaning back
            w = 2 * PI * u; a = .5 + .5 * S(w); b = 1 - a; k = 22
            return { **legs(k), 'up': drop(k), 'Spine': (-13 - 5 * S(2 * w), 0, 17 * S(w)), 'Head': (12, 0, -14 * S(w)), 'Arm-1': (-74 * a - 8 * b, -8, 0), 'Fore-1': (-12 * a - 88 * b, 0, 0), 'Fingers-1': (-60, 0, 0), 'Arm1': (-62 * b + 34 * a, 6, 0), 'Fore1': (58 * b - 8 * a, 0, 0) }
        R.clip('pull', .9, pull)
    if boy:
        def dart(u):          # he coils up, the fork behind him, and then he is one long line
            up = soft(0, .30, u) * (1 - soft(.50, .55, u)); go = soft(.50, .56, u) * (1 - soft(.78, 1, u)); k = 30 * up + 6 * go
            return { **legs(k), 'up': drop(k) , 'Spine': (22 * up + 34 * go, 0, 34 * up - 30 * go), 'Head': (-22 * up - 34 * go, 0, -32 * up + 28 * go), 'Arm1': (52 * up - 82 * go, -14 * up, 0), 'Fore1': (-58 * up + 6 * go, 0, 0), 'Arm-1': (-46 * up + 46 * go, 16, 0), 'Fore-1': (-30 * up, 0, 0), 'Cape': (12 * up + 26 * go, 0, 0) }
        R.clip('attack', 1.3, dart, 'idle')
    for b in arm.pose.bones: b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0)
    arm.animation_data.action = None
