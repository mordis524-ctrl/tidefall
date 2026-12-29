// THE HOME ISLAND, its ground: small enough for one painting of the whole land, always there and always sharp (Halfstorm paints square by square). Grass blades, wet sand and foam are worked out close by (js/land/newvale/ground.js).
import * as THREE from 'three';
import { renderer } from '../../core.js';
import { buildLand } from '../mesh.js'; import { paintGround } from '../paint.js'; import { groundPaint } from '../newvale/ground.js';
const PX = 11;          // points of the painting on one meter
export function createGround({ land, H, root, clock, rock }) {
  const [x0, z0, x1, z1] = land.bounds, px = Math.min(PX, Math.floor((renderer.capabilities.maxTextureSize || 4096) / Math.max(x1 - x0, z1 - z0))), at = H.bed, art = paintGround(land, x0, z0, x1 - x0, z1 - z0, px, 0, true);
  const wide = new THREE.CanvasTexture(art); wide.colorSpace = THREE.SRGBColorSpace; wide.channel = 1; wide.anisotropy = 12;
  const memo = new Map(), known = (n, x, z, fn) => { const k = n + (Math.round(x * 4) + 4000) * 8192 + Math.round(z * 4) + 4000 + n * 4e8; let v = memo.get(k); if (v === undefined) memo.set(k, v = fn()); return v; };
  const proud = (x, z) => known(0, x, z, () => { const y = at(x, z); let s = 0, n = 0; for (const [r, w] of [[3, 1], [8, .6]]) for (let i = 0; i < 5; i++) { const a = i * 1.257 + r; s += w * Math.max(-6, Math.min(6, y - at(x + Math.sin(a) * r, z + Math.cos(a) * r))); n += w; } return Math.max(-1, Math.min(1, s / n / 2.2)); });
  const steep = (x, z) => known(1, x, z, () => { let lo = 1e9, hi = -1e9; for (const r of [.7, 1.5]) for (let i = 0; i < 8; i++) { const y = at(x + Math.sin(i * .785) * r, z + Math.cos(i * .785) * r); if (y < lo) lo = y; if (y > hi) hi = y; } return (hi - lo) / 3; });
  const skin = groundPaint(land, H, clock), paint = skin.paint(wide);
  for (const t of buildLand(land, H, true)) {
    if (!t.top) continue; const P = t.top.attributes.position, n = P.count, F = new Float32Array(n * 2), W = new Float32Array(n); for (let i = 0; i < n; i++) { const x = P.getX(i), z = P.getZ(i); F[i * 2] = proud(x, z); F[i * 2 + 1] = steep(x, z); W[i] = rock.walled(x, z, P.getY(i), H.rocks); }
    t.top.setAttribute('form', new THREE.BufferAttribute(F, 2)); t.top.setAttribute('walled', new THREE.BufferAttribute(W, 1)); const o = new THREE.Mesh(t.top, paint); o.receiveShadow = o.castShadow = true; o.customDepthMaterial = skin.shadow; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'nl:ground'; root.add(o);
  }
  return { wide };
}
