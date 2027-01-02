"""THE MUTANT MOTIONS ON THE HAULER (the owner's Mixamo files, Jan 1, 2027): how he stands, walks and roars.
  python3 hauler_moves.py <body.glb of hauler3.py> <hands.json> <folder with the .fbx files> <out.glb>      needs bpy, scipy
The .fbx files never go on GitHub (Adobe: no handing out of raw files). Only the finished moves, fitted to him, are in the repo. To build him again the owner has to attach the files again."""
import sys, glob, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hauler_lib import *
def find(folder, name): return min((f for f in glob.glob(folder + '/*.fbx') if f.lower().replace(' ', '_').endswith(name + '.fbx')), key=len)          # walking.fbx, not mutant_walking.fbx
def finish(B, G, hips, foot, fist=.12):
    foot = B.floor(G, foot); B.legs(G, hips, foot); [B.fingers(G, s, fist) for s in (1, -1)]; B.tails(G); return G, hips
def roomy(B, G, s, out):          # his arms are thick and his coat is wide: they hang a little farther out than the recorded ones
    for n in ('Arm', 'Fore', 'Hand'): G[f'{n}{s}'] = G['Spine2'] @ turn(Z, s * out) @ np.swapaxes(G['Spine2'], 1, 2) @ G[f'{n}{s}']
def straighter(B, G, hips, k, up):          # a mutant walks bent over. He is a big man in a coat: k = how much of the bend stays, up = degrees his face comes up again
    h = G['Hips'].copy(); N = len(h); tall = {n: G[n].copy() for n in ('Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'Clav1', 'Clav-1', 'Arm1', 'Arm-1', 'Fore1', 'Fore-1', 'Hand1', 'Hand-1')}; yaw = np.arctan2(G['Spine2'][:, 0, 2], G['Spine2'][:, 2, 2]); flat = Q.from_rotvec(np.outer(yaw, Y)).as_matrix()
    bend = np.degrees(np.arctan2(-G['Spine2'][:, 1, 2], np.hypot(G['Spine2'][:, 0, 2], G['Spine2'][:, 2, 2]))); ax = flat @ X; less = lambda f, e=0: Q.from_rotvec(ax * np.radians(-bend * (1 - k) * f - e)[:, None]).as_matrix()
    for n, f in (('Spine', .35), ('Spine1', .7), ('Spine2', 1)): G[n] = less(f) @ tall[n]
    G['Chair'] = G['Spine1'].copy(); G['Neck'], G['Head'] = less(1, up * .5) @ tall['Neck'], less(1, up) @ tall['Head']
    for s in (1, -1): G[f'Clav{s}'] = less(1) @ tall[f'Clav{s}']
def main(body, hands, folder, out):
    B = Man(body, hands); j, raw = read(body)
    for name, file, loop in (('idle', 'mutant_breathing_idle', True), ('walking', 'mutant_walking', True), ('roar', 'mutant_roaring', False)):
        G, hips, foot, fps, k = recorded(B, find(folder, file)); N = len(hips); gone = (hips[-1] - hips[0])
        if name == 'walking':
            way = np.outer(np.arange(N) / (N - 1), gone); way[:, 1] = 0; hips -= way; foot = {s: f - way for s, f in foot.items()}; print('walking: one round carries him', round(float(np.hypot(gone[0], gone[2])), 3), 'm in', round((N - 1) / fps, 2), 's')
            mid = hips.mean(0) * [1, 0, 0]; hips -= mid; foot = {s: f - mid for s, f in foot.items()}
        straighter(B, G, hips, {'idle': .68, 'walking': .8, 'roar': .85}[name], {'idle': 12, 'walking': 4, 'roar': 6}[name])
        for s in (1, -1): roomy(B, G, s, 7)
        finish(B, G, hips, foot, .1 if name != 'roar' else .1 + .5 * np.sin(np.linspace(0, np.pi, N)) ** .6); add(j, raw, name, clip_of(B, G, hips)); print(name, N, 'pictures')
    write(out, j, raw)
if __name__ == '__main__': main(*sys.argv[1:5])
