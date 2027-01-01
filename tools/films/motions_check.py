"""Is a file of motions good? For every clip, in centimeters: how deep hands and arms are in legs and skirt, how far the hands are off the lap while he sits, the lowest point of his skin (0 = the floor), the seat.
  python3 tools/films/motions_check.py <body.glb> <motions.glb> [clip,clip]"""
import json, os, sys, tempfile
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, str(Path(__file__).resolve().parent))
from motions import HERE, read_moves
from hands import Legs, fingers, sunk_arms
from seats import Dressed, seat_of
from villager import packed, plain

def main(body, moves, only=None):
    who = json.load(open(HERE / 'motions_people.json')).get(Path(body).stem, {})
    if packed(body): file = os.path.join(tempfile.mkdtemp(), Path(body).name); plain(body, file, who.get('wear')); body = file
    B = Dressed(body); bad = 0; clips = read_moves(moves, body)
    for name, (turn, at, _, _, own) in clips.items():
        if only and name not in only.split(','): continue
        N = len(at['Hips']); poses = [({n: turn[n][i] @ B.R[n] if n in turn else None for n in B.order}, at['Hips'][i]) for i in range(0, N, 3)]
        for W, _ in poses:
            for n in B.order: W[n] = W[B.parent[n]] @ B.R[B.parent[n]].T @ B.R[n] if W[n] is None else W[n]
        full = [None] * N
        for k, p in enumerate(poses): full[k * 3] = p
        from hands import Hand, hand_at, SIDES, FPS
        H = {s: Hand(B, s) for s in SIDES}
        for k, (W, h) in enumerate(poses):
            for s in SIDES: H[s].put(W, hand_at(name, s, k * 3 / FPS))
        d = sunk_arms(B, poses); low = [B.low(W, h) for W, h in poses]; t = '  '.join('%s hand %.1f at %.1f s, arm %.1f' % (s.lower(), 100 * d[s][:, 0].max(), d[s][:, 0].argmax() * 3 / FPS, 100 * d[s][:, 1].max()) for s in d)
        print('%-10s %s   lowest skin %.1f to %.1f' % (name, t, 100 * min(low), 100 * max(low)))
        if name == 'SitIdle':
            legs = Legs(B); W, h = poses[0]; v = B.skin(W, B.places(W, h)); c, _ = legs.at(v); tree = cKDTree(c); off = {s: 100 * tree.query(v[[m.startswith(s + 'Hand') for m in B.main]])[0].min() for s in SIDES}; print('           seat %.3f m, hands off the lap: left %.1f, right %.1f' % (seat_of(B, W, h), off['Left'], off['Right']))
if __name__ == '__main__': main(*sys.argv[1:4])
