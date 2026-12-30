# Shrinks the soul board's photographs, or lays them side by side (SHEET). Called by pictures.mjs.
import sys, os
from PIL import Image
tmp, out, sheet, *ids = sys.argv[1:]
def pic(i, k):
    f = f'{tmp}/{i}_{k}.png'
    return Image.open(f).convert('RGBA') if os.path.exists(f) else None
if sheet:
    kinds = [k for k in ('face', 'body', 'bump') if any(os.path.exists(f'{tmp}/{i}_{k}.png') for i in ids)]
    C = int(os.environ.get('COLS', 8)); S = int(os.environ.get('CELL', 190)); rows = -(-len(ids) // C)
    W = Image.new('RGB', (C * S * len(kinds), rows * S), (14, 26, 38))
    for n, i in enumerate(ids):
        for j, k in enumerate(kinds):
            p = pic(i, k)
            if p: p.thumbnail((S, S), Image.LANCZOS); W.paste(p, ((n % C * len(kinds) + j) * S, n // C * S), p)
    W.save(sheet)
else:
    for i in ids:
        for k, size, q in (('face', (320, 320), 88), ('body', None, 84), ('bump', None, 80)):
            p = pic(i, k)
            if not p: continue
            if size is None: h = 960 if i in ('nell', 'tollkeeper', 'mistralune', 'orren') else 640; size = (round(p.width * h / p.height), h)
            p = p.resize(size, Image.LANCZOS); f = f"{out}/{'' if i in ('nell', 'tollkeeper', 'mistralune', 'orren') else 'test/'}{i}_{k}.webp"; p.save(f, quality=q, method=6); print(f.split('/')[-1], os.path.getsize(f) // 1024, 'KB')
