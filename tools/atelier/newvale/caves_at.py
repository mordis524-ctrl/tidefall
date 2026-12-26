# One question to the shape caveShape.mjs wrote: [room, floor, roof, half width, hill] at a spot of the long cave. For caveThings.py.
import numpy as np, json
def room_at(_, x, z, D, id='cave'):
    c = next(c for c in json.load(open(D + '/caves.json')) if c['id'] == id); A = np.fromfile(f"{D}/{id}.f32", 'f4').reshape(5, c['nj'], c['ni']); return A[:, int(round((z - c['z0']) / c['step'])), int(round((x - c['x0']) / c['step']))]
