# FREE SOUNDS: cuts, layers and levels the recordings by Kenney (CC0) into assets/audio/sfx/free/*.mp3, and writes their table for CREDITS.md.
#   python3 build.py <folder of kapishdima/soundcn> <folder of Calinou/kenney-interface-sounds> [out folder]
# Commits: soundcn 7cbfbb3f56e8548b81fb26410bdcea657447d087 (only assets/kenney_impact-sounds and assets/kenney_rpg-audio),
# kenney-interface-sounds 4596a49eaf5a533948d49a47467f606bcdea70ff. Needs numpy, scipy, ffmpeg.
# A sound = a list of layers. One layer: L(file, gain in dB, start=, long= (seconds of the original, start None = where it begins),
# rate= (1.1 = higher and shorter), lp=, hp= (filters in Hz), at= (seconds later), up= (soft start in seconds), down= (soft end))
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
if len(sys.argv) < 3: sys.exit('usage: build.py <soundcn> <kenney-interface-sounds> [out]')
A, B = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/audio/sfx/free')
DIRS = [(A + '/assets/kenney_impact-sounds/', '.ogg', 'Impact Sounds'), (A + '/assets/kenney_rpg-audio/', '.ogg', 'RPG Audio'), (B + '/addons/kenney_interface_sounds/', '.wav', 'Interface Sounds')]

def find(name):
    for d, e, pack in DIRS:
        if os.path.exists(d + name + e): return d + name + e, pack
    raise SystemExit('not there: ' + name)
def load(name):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', find(name)[0], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(float)
def begins(x):          # where the sound really starts: the first moment over a twentieth of its loudest
    e = np.sqrt(np.convolve(x * x, np.ones(44) / 44, 'same')); return max(0, int(np.argmax(e > e.max() * .05)) - 44)
def filt(x, kind, f): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def L(name, db=0, start=None, long=None, rate=1, lp=None, hp=None, at=0, up=.001, down=.02):
    x = load(name); a = begins(x) if start is None else int(start * SR); x = x[a:]; x = x[:int(long * SR)] if long else x
    if rate != 1: n = int(len(x) / rate); x = np.interp(np.arange(n) * rate, np.arange(len(x)), x)
    if lp: x = filt(x, 'lowpass', lp)
    if hp: x = filt(x, 'highpass', hp)
    x = x / (np.abs(x).max() + 1e-9); u, d = max(1, int(up * SR)), min(len(x), max(1, int(down * SR))); x[:u] *= np.linspace(0, 1, u); x[-d:] *= np.linspace(1, 0, d) ** 2
    return name, np.concatenate([np.zeros(int(at * SR)), x * 10 ** (db / 20)])

S = {}
for i in range(5):
    S[f'step_grass_{i+1}'] = [L(f'footstep_grass_00{i}', 0, long=.16, lp=3200, down=.08), L(['cloth1', 'cloth2', 'cloth4', 'cloth3', 'cloth1'][i], -16, start=[.12, .13, .10, .09, .44][i], long=.12, lp=5000, hp=500, down=.08)]
    S[f'step_wood_{i+1}'] = [L(f'footstep_wood_00{i}', 0, long=.16, down=.06), L(f'impactWood_medium_00{i}', -5, long=.13, rate=.9 + .04 * i, lp=1800, down=.06)]
    S[f'step_stone_{i+1}'] = [L(f'footstep_concrete_00{i}', 0, lp=3500), L(['footstep00', 'footstep07', 'footstep08', 'footstep00', 'footstep07'][i], -10, long=.12, rate=[1.1, 1.12, 1.15, 1.22, 1.0][i], lp=3500, hp=250, down=.07)]
    S[f'step_sand_{i+1}'] = [L(f'footstep_snow_00{i}', 0, long=.24, lp=2600, hp=90, up=.004, down=.12)]
    S[f'step_path_{i+1}'] = [L(['footstep00', 'footstep01', 'footstep03', 'footstep07', 'footstep08'][i], 0, start=[None, None, .095, None, None][i], long=.15, lp=1900, down=.08)]

# a hit = a dull punch, a short crunch and only a little steel
for i, (p, m, r) in enumerate([(0, 1, 1), (1, 4, .92), (3, 2, 1.06), (2, 0, .97)]):
    S[f'hit_{i+1}'] = [L(f'impactPunch_medium_00{p}', 0, long=.22, up=.001, down=.1), L('chop', -5, long=.13, rate=r, lp=6000, down=.08), L(f'impactMetal_light_00{m}', -19, long=.16, rate=.9, at=.004, down=.1)]
for i, (p, m, r) in enumerate([(1, 3, .8), (3, 0, .74), (4, 3, .86)]):
    S[f'crit_{i+1}'] = [L(f'impactPunch_heavy_00{p}', 0, long=.34, down=.16), L('chop', -3, long=.17, rate=r, lp=7000, down=.1), L(f'impactMetal_heavy_00{[1, 3, 0][i]}', -10, long=.2, rate=.95, at=.003, down=.12), L(f'impactMetal_light_00{m}', -15, long=.42, rate=.88 + .05 * i, at=.006, down=.3)]
for i, (p, m, n) in enumerate([(0, 1, 0), (1, 3, 4), (3, 0, 1)]):
    S[f'block_{i+1}'] = [L(f'impactMetal_heavy_00{m}', 0, long=.3, down=.15), L(f'impactPlate_light_00{p}', -4, long=.3, hp=90, down=.18), L(f'impactMetal_medium_00{n}', -6, long=.25, rate=.94, at=.004, down=.15)]
for i in range(3):
    S[f'land_big_{i+1}'] = [L(f'impactSoft_heavy_00{i}', 0, long=.34, down=.16), L(f'footstep_concrete_00{i+1}', -7, rate=.8), L('dropLeather', -9, start=.05, long=.2, rate=[1, .92, 1.08][i], lp=4000, hp=200, at=.01, down=.12)]
    S[f'land_soft_{i+1}'] = [L(f'impactSoft_medium_00{i+2}', -2, down=.06), L(f'footstep_grass_00{i+1}', -5, long=.13, lp=2800, down=.07), L('dropLeather', -9, start=.06, long=.14, rate=[1.1, 1.2, 1][i], lp=3500, hp=250, at=.006, down=.1)]

S['coin_1'] = [L('handleCoins', 0, start=.148, long=.2, lp=9000, down=.12)]
S['coin_2'] = [L('handleCoins', 0, start=.46, long=.22, lp=9000, down=.12)]
S['coin_3'] = [L('handleCoins2', 0, start=.17, long=.19, lp=9000, down=.1)]
S['coin_4'] = [L('handleCoins2', 0, start=.05, long=.16, lp=9000, down=.08)]
S['coins'] = [L('handleCoins', 0, lp=9000, down=.15)]
S['item_1'] = [L('handleSmallLeather', 0, start=.085, long=.2, down=.08), L('drop_002', -16, rate=.8, lp=2500, at=.05)]
S['item_2'] = [L('handleSmallLeather2', 0, start=.11, long=.18, lp=6000, down=.08), L('drop_002', -16, rate=.86, lp=2500, at=.05)]
S['item_3'] = [L('cloth2', 0, start=.1, long=.2, lp=5000, down=.1), L('drop_002', -16, rate=.75, lp=2500, at=.05)]
S['gear_1'] = [L('drawKnife3', 0, start=.115, long=.26, lp=8000, down=.1), L('beltHandle1', -9, start=.02, long=.25, lp=7000, at=.08, down=.1)]
S['gear_2'] = [L('clothBelt2', 0, start=.1, long=.4, lp=7000, down=.2), L('handleSmallLeather', -6, start=.1, long=.18, at=.02, down=.08)]
S['gear_3'] = [L('beltHandle2', -4, start=.09, long=.36, lp=7000, down=.15), L('cloth1', 0, start=.1, long=.3, lp=5000, down=.12), L('metalLatch', -12, long=.16, lp=6000, at=.2, down=.1)]
S['door_open'] = [L('doorOpen_1', 0, lp=5500, down=.25), L('creak3', -15, lp=3000, rate=.8, at=.3, down=.12)]
S['door_close'] = [L('doorClose_4', 0, lp=5000, down=.15)]

# menus: soft and dull on purpose. The pack's own open, close and back are computer sweeps and buzzes, so a drop of water and paper stand in for them
S['ui_move'] = [L('click_002', 0, lp=1500, rate=.8, down=.004)]
S['ui_click'] = [L('drop_002', 0, long=.12, rate=.72, lp=2200, down=.07), L('click_001', -12, long=.02, lp=2500)]
S['ui_open'] = [L('bookFlip3', 0, start=.035, long=.2, lp=3800, down=.12), L('drop_002', -4, rate=.58, lp=1800, at=.03, down=.08)]
S['ui_close'] = [L('bookPlace1', -2, start=.055, long=.16, lp=3000, down=.1), L('drop_003', -5, rate=.55, lp=1600, down=.08)]
S['ui_back'] = [L('drop_003', 0, long=.14, rate=.6, lp=1800, down=.08)]
S['ui_no'] = [L('bong_001', 0, rate=.95, lp=1500, down=.05), L('bong_001', -1, rate=.74, lp=1500, at=.095, down=.06)]

# swing: the breath of air in the knife sounds, without the scrape of steel in front of it
S['swing_1'] = [L('knifeSlice', 0, start=.17, long=.24, lp=3400, hp=350, up=.05, down=.12)]
S['swing_2'] = [L('knifeSlice2', 0, start=.16, long=.24, lp=3400, hp=350, up=.05, down=.12)]
S['swing_3'] = [L('knifeSlice', 0, start=.18, long=.22, rate=.86, lp=3000, hp=300, up=.05, down=.12)]
S['dodge_1'] = [L('cloth4', 0, start=.03, long=.26, rate=1.15, lp=5500, hp=250, up=.01, down=.14), L('knifeSlice', -10, start=.18, long=.2, rate=1.1, lp=3000, hp=400, up=.03, down=.12)]
S['dodge_2'] = [L('cloth2', 0, start=.09, long=.24, rate=1.2, lp=5500, hp=250, up=.01, down=.12), L('knifeSlice2', -10, start=.18, long=.2, rate=1.1, lp=3000, hp=400, up=.03, down=.12)]
S['jump_1'] = [L('cloth3', 0, start=.05, long=.17, rate=1.1, lp=4500, hp=150, up=.004, down=.1), L('footstep_grass_002', -8, long=.09, lp=2500, down=.05)]
S['jump_2'] = [L('cloth1', 0, start=.08, long=.18, rate=1.1, lp=4500, hp=150, up=.004, down=.1), L('footstep_grass_004', -8, long=.09, lp=2500, down=.05)]

os.makedirs(OUT, exist_ok=True); total = 0; rows = []
for f in os.listdir(OUT):
    if f.endswith('.mp3') and f[:-4] not in S: os.remove(os.path.join(OUT, f))
for name, layers in S.items():
    x = np.zeros(max(len(l) for _, l in layers) + 220)
    for _, l in layers: x[:len(l)] += l
    x = filt(x, 'highpass', 35); a = begins(x); x = x[a:]; x = x / np.abs(x).max() * .7
    e = np.sqrt(np.convolve(x * x, np.ones(220) / 220, 'same')); end = len(x) - int(np.argmax(e[::-1] > e.max() * .003)); x = x[:min(len(x), end + 200)]; x[-200:] *= np.linspace(1, 0, 200)
    p = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '4', '-map_metadata', '-1', p], input=x.astype(np.float32).tobytes(), check=True)
    total += os.path.getsize(p); parts = []
    for n, _ in layers:
        s = f'{n} ({find(n)[1]})'
        if s not in parts: parts.append(s)
    rows.append(f'| free/{name}.mp3 | {", ".join(parts)} | CC0 |')
print('\n'.join(rows)); print(len(S), 'files,', total, 'bytes', file=sys.stderr)
