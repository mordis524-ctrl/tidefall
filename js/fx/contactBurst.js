// The small painted burst where a blow lands: a spiky splash in three flat colors with a dark ink edge. All of them together are
// one draw, and nothing is drawn while nobody is hit. pop(x, y, z, size, color, turn), tick(dt).
import * as T from 'three';
import { NEW } from '../data/newLooks.js';

const MOST = 20, LIFE = NEW.bigHits ? .24 : .2, INK = [.09, .03, .1];
function splash() {
  const pos = [], col = [], layers = [[1.18, INK, 0], [1, [1, 1, 1], .01], [.62, [2.2, 2.2, 2.2], .02]], n = 9, r = i => i % 2 ? .42 + .1 * Math.sin(i * 2.3) : .8 + .34 * Math.abs(Math.sin(i * 1.7));
  for (const [s, c, z] of layers) for (let i = 0; i < n * 2; i++) { const P = j => { const a = j * Math.PI / n, k = r(j % (n * 2)) * s; return [Math.sin(a) * k, Math.cos(a) * k, z]; }; pos.push(0, 0, z, ...P(i + 1), ...P(i)); col.push(...c, ...c, ...c); }
  // shards that fly past the points of the star: thin, uneven, with the same ink edge (switch `bigHits`)
  if (NEW.bigHits) for (let i = 0; i < 7; i++) {
    const a = i * .8976 + .35 * Math.sin(i * 5.1), from = 1.12 + .16 * Math.sin(i * 3.3), to = from + .5 + .34 * Math.abs(Math.sin(i * 2.2)), w = .075 + .03 * Math.sin(i * 1.9);
    for (const [k, c, z] of [[1, INK, -.01], [.52, [2.2, 2.2, 2.2], .015]]) { const mid = from + (to - from) * .32, e = (1 - k) * .1, at = (r, s) => [Math.sin(a) * r + Math.cos(a) * s, Math.cos(a) * r - Math.sin(a) * s, z];
      pos.push(...at(from + e, 0), ...at(mid, w * k), ...at(to - e * 2, 0), ...at(from + e, 0), ...at(to - e * 2, 0), ...at(mid, -w * k)); for (let q = 0; q < 6; q++) col.push(...c); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
export function createContactBursts(scene) {
  const m = new T.InstancedMesh(splash(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false }), MOST), o = new T.Object3D(), list = [], c = new T.Color();
  // the heart stays white-hot whatever the color of the class
  m.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif (color.r > 1.5) vColor.rgb = vec3(1.25, 1.2, 1.02);'); }; m.material.customProgramCacheKey = () => 'contact';
  m.frustumCulled = false; m.renderOrder = 6; m.visible = false; m.raycast = () => {}; m.userData.ol = true; for (let i = 0; i < MOST; i++) m.setColorAt(i, c); scene.add(m);
  return {
    mesh: m,
    pop(x, y, z, size, color, turn = 0) { if (list.length >= MOST) list.shift(); list.push({ x, y, z, size, color: new T.Color(color), turn, t: 0 }); },
    tick(dt) {
      for (let i = list.length - 1; i >= 0; i--) if ((list[i].t += dt) > LIFE) list.splice(i, 1);
      m.visible = list.length > 0; if (!m.visible) return; m.count = list.length;
      list.forEach((b, i) => { const k = b.t / LIFE, grow = Math.min(1, .55 + k * 2.2), out = 1 - Math.max(0, (k - .45) / .55) ** 2; o.position.set(b.x, b.y, b.z); o.rotation.set(-.93, 0, b.turn + k * .5, 'YXZ'); o.scale.setScalar(Math.max(.001, b.size * grow * out)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, b.color); });
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    },
  };
}
