# The Captain's entrance: two Flow clips -> one scene of about 12 seconds
import cv2, numpy as np, subprocess, os
FPS, W, H, SR = 24, 1280, 720, 48000
rng = np.random.default_rng(3)
def seq(folder, a, b, speed=1.0): return [(folder, x) for x in np.arange(a, b, speed)]
A = seq('f1', 10, 60) + seq('f1', 60, 112, 1.35) + seq('f1', 112, 176)
B1 = seq('f2', 12, 36) + seq('f2', 36, 52, 2) + seq('f2', 52, 107)      # the chair falls quicker, so nobody sees it melt
B2 = seq('f2', 122, 176)                                                 # the water comes with the blow, not .7 s after it
T = A + B1 + B2; cutAt, hit = len(A), len(A) + len(B1)
print('cut', cutAt / FPS, 'hit', hit / FPS, 'all', len(T) / FPS)
def pic(f, x):
    i = int(np.floor(x)); k = x - i; p = cv2.imread(f'{f}/{i:04d}.png').astype(np.float32)
    return p if k < .02 else p if k < .5 else cv2.imread(f'{f}/{min(191, i + 1):04d}.png').astype(np.float32)   # whole pictures only: blending makes doubles
out = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', 'silent.mp4'], stdin=subprocess.PIPE)
for n, (f, x) in enumerate(T):
    p = pic(f, x); s = (n - hit) / FPS; z = 1; dx = dy = 0
    if n < cutAt: z = 1 + .035 * (n / cutAt) ** 1.5                      # he pulls you in, hardly to be seen
    if 0 <= s < .9: k = np.exp(-s * 5); z = 1 + .075 * k; dx, dy = rng.normal(0, 13 * k, 2)
    if s == 0: p = p * .80 + np.float32([215, 235, 255]) * .20
    elif 0 < s < .13: p = p * (1 + .25 * (1 - s / .13))
    if z != 1 or dx or dy: M = np.float32([[z, 0, W / 2 * (1 - z) + dx], [0, z, H * .56 * (1 - z) + dy]]); lim = (z - 1) * W / 2; M[0, 2] = np.clip(M[0, 2], -(z - 1) * W, 0); M[1, 2] = np.clip(M[1, 2], -(z - 1) * H, 0); p = cv2.warpAffine(p, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    out.stdin.write(np.clip(p, 0, 255).astype(np.uint8).tobytes())
out.stdin.close(); out.wait()
# ---------- sound ----------
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
S = '/home/claude/tidefall/assets/audio/sfx/'; L = np.zeros((int(len(T) / FPS * SR) + SR, 2), np.float32)
def put(a, at, gain=1, fin=.02, fout=.05, speed=1):
    a = a.copy()
    if speed != 1: i = np.arange(0, len(a) - 1, speed); a = a[i.astype(int)]
    n = len(a); i, o = min(n, int(fin * SR)), min(n, int(fout * SR)); a[:i] *= np.linspace(0, 1, i)[:, None]; a[n - o:] *= np.linspace(1, 0, o)[:, None]
    k = int(at * SR); n = min(n, len(L) - k); L[k:k + n] += a[:n] * gain
c1, c2 = load('c1.mp4'), load('c2b.mp4'); t = lambda a, s, e: a[int(s * SR):int(e * SR)]
F = 1 / FPS; b0 = cutAt * F; h = hit * F
put(t(c1, 10 * F, 60 * F + .15), 0, 1.5, .3, .15); put(t(c1, 74 * F, 112 * F + .1), 50 * F, 1.5, .15, .1); put(t(c1, 112 * F - .1, 176 * F + .15), b0 - 64 * F - .1, 1.5, .1, .15)
put(t(c2, 12 * F, 36 * F + .3), b0, 1.1, .02, .3); put(t(c2, 52 * F - .1, 107 * F), b0 + (24 + 8) * F - .1, 1.15, .1, .03)
put(t(c2, 107 * F, 107 * F + .75), h - .01, 1.2, .004, .3); put(t(c2, 122 * F, 176 * F + .4), h, 1.15, .004, .8)
put(load(S + 'hand_slam.mp3'), h - .02, 1.1, .002, .3); put(load(S + 'far_cannon.mp3'), h, .8, .002, .8)          # weight under the blow
put(load(S + 'sea_pull.mp3'), 1.0, .22, .4, .5); put(load(S + 'far_cannon.mp3'), b0 - .02, .20, .01, 1.2)          # the guests come; a low thud when he looks at you
n = int(len(T) * F * SR); L = L[:n]; L[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None]; G = 10 ** (4.5 / 20); L = np.tanh(L * G * .9) / .98; L.astype(np.float32).tofile('mix.f32')
subprocess.run(f"ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i mix.f32 -af alimiter=limit=0.88:level=false -ar 48000 mix.wav && ffmpeg -v error -y -i silent.mp4 -i mix.wav -c:v libx264 -crf 19 -preset veryslow -pix_fmt yuv420p -g 24 -c:a aac -b:a 160k -shortest -movflags +faststart scene.mp4", shell=True, check=True)
