// THE TEST FIELD'S EDGE: old stone feathers as tall as houses, stuck in the ground where nobody walks. One draw. Not a place in the world, only a stage for her test.
import * as T from 'three';
import { featherShape } from './feathers.js';
export function stoneFeathers(scene, R, colors, n = 78) {
  const g = featherShape(), c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < c.count; i++) { const l = (c.getX(i) + c.getY(i) * 2 + c.getZ(i)) / 4, s = Math.min(1.15, .55 + l * 1.6), y = p.getY(i); c.setXYZ(i, s, s, s); p.setX(i, p.getX(i) * 1.5); p.setZ(i, p.getZ(i) * 1.6 + (y > .9 ? .02 : 0)); } g.computeVertexNormals();
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: T.DoubleSide, flatShading: true, envMapIntensity: .3 }), n), o = new T.Object3D(), k = new T.Color(); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const a = (i + rnd() * .8) / n * Math.PI * 2, far = i % 3, r = R + 1.6 + far * 4.2 + rnd() * 2.6, s = 3.4 + far * 1.8 + rnd() * 2.6; o.position.set(Math.sin(a) * r, -s * .16, Math.cos(a) * r); o.rotation.set((rnd() - .3) * .5, a + Math.PI + (rnd() - .5) * 1.6, (rnd() - .5) * .5, 'YXZ'); o.scale.set(s, s, s); if (Math.cos(a) > .55) o.scale.multiplyScalar(.45); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, k.set(colors[i % colors.length])); }
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.painted = true; scene.add(m); return m;
}
