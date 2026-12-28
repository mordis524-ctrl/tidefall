"""NELL'S OAR: python3 tools/blender-heroes/rig/nell_oar.py <souls/nell/look_with_wave.png from branch originals> [out.glb]
Its paint is cut out of the owner's picture, its shape follows the same outline: a split blade held together by three iron bands, cloth around the neck.
Origin = where her right hand holds it, +Y runs to the blade, the broad side of the blade looks along Z. Meters. Needs numpy, opencv, Pillow."""
import io, json, struct, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

LONG, GRIP, WIDE = 1.96, .50, 1.36          # its length (she is 1.80), how far the hand is from the knob, and how much broader than painted: it has to look heavy from eight meters away
K = 4; AT = np.array([[108., 112.], [222., 1216.]])          # top and bottom of the oar in the picture
AW, AH = 512, 1024; BW, SW = 400, 100          # the texture: blade and wrap on the left, the shaft on the right


def strip(path):
    im = cv2.cvtColor(cv2.imread(path), cv2.COLOR_BGR2RGB); d = AT[1] - AT[0]; L = np.linalg.norm(d); d /= L; n = np.array([d[1], -d[0]]); W = 150
    M = np.array([[n[0] / K, d[0] / K, AT[0][0] - n[0] * W / 2], [n[1] / K, d[1] / K, AT[0][1] - n[1] * W / 2]])
    o = cv2.warpAffine(im, M, (W * K, int(L * K) + 32), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE); b = cv2.GaussianBlur(o, (0, 0), 5); return cv2.addWeighted(o, 1.55, b, -.55, 0)


TOP, END = 26, 4440; BLADE = 1312; WRAP = 1530; S = LONG / (END - TOP); y = lambda r: LONG - GRIP - (np.asarray(r, float) - TOP) * S


def main(path, out):
    o = strip(path); H, W = o.shape[:2]; bg = np.array([231, 231, 230.]); solid = np.abs(o.astype(float) - bg).max(2) > 34; solid = cv2.morphologyEx(solid.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    # ---------- outline, row by row; under the bands it is drawn on between them ----------
    rows = np.arange(TOP + 6, WRAP); lo = np.array([np.argmax(solid[r]) for r in rows], float); hi = np.array([W - 1 - np.argmax(solid[r][::-1]) for r in rows], float)
    for a, b, q in ((300, 425, lo), (258, 356, hi), (500, 606, hi)): i = (rows >= a) & (rows <= b); q[i] = np.interp(rows[i], rows[~i], q[~i])
    i = (rows > 1465) & (lo < 215); lo[i] = 232; mid = 287.
    V, N, U, F = [], [], [], []

    def uv(r, x): return [np.clip(x / W * BW, 1, BW - 1) / AW, np.clip(r / (WRAP + 20) * AH, 1, AH - 1) / AH]

    def grid(P, T, flip=False, wrap=False):          # P, T: rows x cols x 3 / 2
        n, m = P.shape[:2]; a = sum(len(q) for q in V); du = np.gradient(P, axis=1) if not wrap else np.roll(P, -1, 1) - np.roll(P, 1, 1); dv = np.gradient(P, axis=0); q = np.cross(du, dv); q /= np.linalg.norm(q, axis=2, keepdims=True) + 1e-9
        V.append(P.reshape(-1, 3)); N.append((-q if flip else q).reshape(-1, 3)); U.append(T.reshape(-1, 2))
        for r in range(n - 1):
            for c in range(m - 1): p = [a + r * m + c, a + r * m + c + 1, a + (r + 1) * m + c + 1, a + (r + 1) * m + c]; F.extend([[p[0], p[1], p[2]], [p[0], p[2], p[3]]] if flip else [[p[0], p[2], p[1]], [p[0], p[3], p[2]]])
    # ---------- the blade: two faces that meet in a blunt edge, a spine that grows out of the shaft, and two splits at the top ----------
    s = np.array([-1, -.97, -.80, -.40, -.345, -.29, 0, .30, .50, .55, .60, .84, .97, 1.]); split = np.interp(s, [-.40, -.345, -.29, .50, .55, .60], [0, 128, 0, 0, 150, 0]); R = np.r_[TOP + 6, 46, 72, 110, 160, 220, 300, 420, 560, 700, 742, 760, 790, 880, 960, 1040, 1110, 1170, 1230, 1275, BLADE]
    a = np.interp(R, rows, lo); b = np.interp(R, rows, hi); ends = np.interp(R, [700, 1312], [0, 1]) ** 1.2
    for face in (1, -1):
        P = np.zeros((len(R), len(s), 3)); T = np.zeros((len(R), len(s), 2))
        for i, r in enumerate(R):
            x = np.where(s < 0, mid + s * (mid - a[i]), mid + s * (b[i] - mid)); rr = r + split * max(0, 1 - (r - TOP) / 330.); thick = .0215 * (1 - .52 * np.abs(s) ** 2.4) * min(1, .62 + (r - TOP) / 300.); half = (b[i] - a[i]) / 2 * S * WIDE
            spine = np.interp(r, [700, 1000, 1312], [0, .012, .0]) * np.exp(-(s * (b[i] - a[i]) / 2 / 34.) ** 2); round_ = np.sqrt(np.maximum(0, 1 - s ** 2)) * min(.026, half); z = (thick + spine) * (1 - ends[i]) + np.maximum(round_, .006) * ends[i]
            if i == 0: z = z * .45
            wide = WIDE * (1 - ends[i]) + 1.12 * ends[i]; P[i] = np.c_[(x - mid) * S * wide, y(rr), z * face]; T[i] = [uv(np.clip(q, 52, None), np.clip(v, a[min(i, 3) if i < 3 else i] + 9, b[i] - 9)) for q, v in zip(rr, x)]
        grid(P, T, face < 0)
        # the edge between the two faces
    side = []
    for j, c in ((0, 0), (1, -1)):
        A, B = V[0].reshape(len(R), len(s), 3)[:, c], V[1].reshape(len(R), len(s), 3)[:, c]; tu = U[0].reshape(len(R), len(s), 2)[:, c]; grid(np.stack([A, B], 1), np.stack([tu, tu], 1), j == 1)
    A, B = V[0].reshape(len(R), len(s), 3)[0], V[1].reshape(len(R), len(s), 3)[0]; tu = U[0].reshape(len(R), len(s), 2)[0]; grid(np.stack([A, B], 0), np.stack([tu, tu], 0), True)

    def round_piece(rr, rad, tex, n=12):
        ang = np.linspace(0, 2 * np.pi, n + 1); P = np.stack([np.c_[np.sin(ang) * q, np.full(n + 1, y(r)), np.cos(ang) * q] for r, q in zip(rr, rad)]); T = np.stack([[tex(r, np.sin(t)) for t in ang] for r in rr]); grid(P, T, False)
    # ---------- cloth around the neck, shaft, knob ----------
    rr = np.array([1296, 1306, 1322, 1350, 1356, 1386, 1392, 1424, 1430, 1462, 1468, 1500, 1512, 1522]); q = np.array([.024, .0325, .0345, .0350, .0322, .0345, .0320, .0345, .0318, .0342, .0316, .0335, .0318, .024]); round_piece(rr, q, lambda r, k: uv(np.clip(r, 1322, 1505), 292 + k * 50))
    sh = lambda r, k: [(BW + 6 + (k * .5 + .5) * (SW - 8)) / AW, np.interp(r, [1500, END], [4, AH - 4]) / AH]
    rr = np.array([1500, 1800, 2300, 2900, 3500, 3950, 4120, 4210, 4290, 4370, 4420, 4440, 4441]); q = np.array([.0235, .0240, .0245, .0245, .0243, .0242, .0250, .0290, .0370, .0420, .0400, .0300, .0001]); round_piece(rr, q, sh)
    # ---------- three iron bands, each around one side of the blade, with a rivet ----------
    for r0, r1, x0, x1, rx, rrv in ((318, 414, 64, 291, 249, 360), (277, 346, 346, 500, 370, 311), (514, 596, 320, 500, 360, 549)):
        left = x0 < 200; e = x0 if left else x1; z = .0285
        X = np.array([x0, x0 + 6, x1 - 6, x1], float); Rr = np.array([r0, r0 + 6, r1 - 6, r1], float); lx = lambda x: (x - mid) * S * WIDE
        for face in (1, -1):
            P = np.zeros((4, 4, 3)); T = np.zeros((4, 4, 2))
            for i, r in enumerate(Rr):
                for j, x in enumerate(X): rim = i in (0, 3) or j in (0, 3); P[i, j] = [lx(x), y(r), face * (z - (.010 if rim else 0))]; T[i, j] = uv(np.clip(r, r0 + 5, r1 - 5), np.clip(x, x0 + 6, x1 - 6))
            grid(P, T, face < 0)
            c = np.array([lx(rx), y(rrv), face * z]); ang = np.linspace(0, 2 * np.pi, 9); P = np.stack([np.c_[c[0] + np.sin(ang) * q, c[1] + np.cos(ang) * q, np.full(9, c[2] + face * h)] for q, h in ((.0125, 0), (.0100, .006), (.0002, .0085))]); T = np.stack([[uv(rrv - np.cos(t) * 11 * k, rx + np.sin(t) * 11 * k) for t in ang] for k in (1, .7, 0)]); grid(P, T, face < 0)
        xe = lx(e); P = np.array([[[xe, y(r), .0185], [xe * 1.02, y(r), 0], [xe, y(r), -.0185]] for r in (r0, r1)]); T = np.array([[uv(np.clip(r, r0 + 8, r1 - 8), e + (10 if left else -10))] * 3 for r in (r0, r1)]); grid(P, T, not left)
    # ---------- the loose end of the cloth ----------
    pts = np.array([[232, 1474], [232, 1524], [196, 1528], [160, 1590], [176, 1552], [146, 1542]], float); a0 = sum(len(q) for q in V); P = np.c_[(pts[:, 0] - mid) * S * 1.12, y(pts[:, 1]), np.array([.018, .018, .026, .034, .030, .032])]; V.append(P); N.append(np.tile([0, 0, 1.], (6, 1))); U.append(np.array([uv(1440 + 5 * i, 250) for i in range(6)])); F += [[a0, a0 + 1, a0 + 2], [a0, a0 + 2, a0 + 4], [a0, a0 + 4, a0 + 5], [a0 + 2, a0 + 3, a0 + 4]]
    V, N, U = np.vstack(V), np.vstack(N), np.vstack(U); F = np.array(F); g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F[np.linalg.norm(g, axis=1) > 1e-10]
    g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); w = (g * N[F].mean(1)).sum(1) < 0; F[w] = F[w][:, ::-1]
    # ---------- the paint: where the picture shows paper, the nearest wood goes on ----------
    from scipy import ndimage
    solid = cv2.erode(solid, np.ones((9, 9), np.uint8)); i = ndimage.distance_transform_edt(solid == 0, return_distances=False, return_indices=True); o = o[i[0], i[1]]
    tex = np.zeros((AH, AW, 3), np.uint8); tex[:, :BW] = cv2.resize(o[:WRAP + 20], (BW, AH), interpolation=cv2.INTER_AREA); c = o[1900:4180, 287 - 46:287 + 46]; tex[:, BW:BW + SW] = cv2.resize(c, (SW, AH), interpolation=cv2.INTER_AREA); tex[:, BW + SW:] = tex[:, BW + SW - 4:BW + SW - 3]
    lab = cv2.cvtColor(tex, cv2.COLOR_RGB2LAB).astype(float); warm = lab[..., 2] > 136; lab[..., 1][warm] = 128 + (lab[..., 1][warm] - 128) * 1.15; lab[..., 2][warm] = 128 + (lab[..., 2][warm] - 128) * 1.15; tex = cv2.cvtColor(lab.clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
    glb(out, V, N, U, F, tex)


def glb(out, V, N, U, F, tex):
    data = bytearray(); views, acc = [], []

    def add(b): data.extend(bytes(-len(data) % 4)); views.append(dict(buffer=0, byteOffset=len(data), byteLength=len(b))); data.extend(b); return len(views) - 1
    for a, t, k in ((V, 'VEC3', '<f4'), (N, 'VEC3', '<f4'), (U, 'VEC2', '<f4'), (F.reshape(-1), 'SCALAR', '<u2')):
        a = a.astype(k); acc.append(dict(bufferView=add(a.tobytes()), count=len(a), type=t, componentType=5126 if k == '<f4' else 5123, **(dict(min=a.min(0).tolist(), max=a.max(0).tolist()) if t == 'VEC3' and len(acc) == 0 else {})))
    b = io.BytesIO(); Image.fromarray(tex).save(b, 'WEBP', quality=90, method=6); img = add(b.getvalue()); data.extend(bytes(-len(data) % 4))
    doc = dict(asset=dict(version='2.0', generator='Tidefall nell_oar.py'), extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'], scene=0, scenes=[dict(nodes=[0])], nodes=[dict(name='Oar', mesh=0)], meshes=[dict(name='oar', primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2), indices=3, material=0)])],
               materials=[dict(name='oar', doubleSided=True, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.8))], textures=[dict(extensions=dict(EXT_texture_webp=dict(source=0)))], images=[dict(mimeType='image/webp', bufferView=img)], bufferViews=views, accessors=acc, buffers=[dict(byteLength=len(data))])
    js = json.dumps(doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(data), len(js), b'JSON') + js + struct.pack('<I4s', len(data), b'BIN\0') + data); print(out, Path(out).stat().st_size, 'bytes', len(F), 'triangles', V.min(0).round(3), V.max(0).round(3))


if __name__ == '__main__': main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else str(Path(__file__).resolve().parents[3] / 'assets/models/souls/nell_oar.glb'))
