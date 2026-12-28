// THE NEW BELLWAKE VALE, its buildings: castle, Keep, mill, village gate, bridges, pier, the closed way and the small things in the meadows. Models: tools/atelier/newvale/ (kit.py), paint: masonry.js.
// What stands where: MODELS, BRIDGES, PIER in js/data/land/newvale/buildings.js and THINGS in things.js. Each big building has a whole model near the hero and a simple one far away. The simple one also throws the shadow
// all the time, unseen, so the shadow costs little and never changes.
import * as THREE from 'three';
import { PLACES, MODELS, BRIDGES, PIER, MILL, KEEP, CASTLE } from '../../data/land/newvale/buildings.js';
import { THINGS } from '../../data/land/newvale/things.js';
import { masonry, masonrySkin, loadPiece, masonryReady } from './masonry.js';

import { GLOOM } from '../../data/land/newvale/colors.js';
import { flash } from './gloom.js';

export function createBuildings({ root, H, clock }) {
  masonrySkin(); let left = 0, tick = 0; const meshes = [], pairs = [], turning = [], small = [], ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), stone = masonry(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), S = new THREE.Vector3(), P = new THREE.Vector3();
  const load = (file, fn) => { left++; loadPiece(file).then(fn).catch(e => console.warn('building ' + file + ':', e.message)).finally(() => { left--; }); };
  const show = (g, name, mat = stone) => { const o = new THREE.Mesh(g, mat); o.name = 'nv:' + name; o.userData.painted = true; o.receiveShadow = true; root.add(o); meshes.push(o); return o; };
  const stand = (o, p) => { o.position.set(p.at[0], p.h, p.at[1]); o.rotation.y = p.yaw; o.scale.setScalar(p.size || 1); return o; };
  for (const m of MODELS) load(m.file, G => {
    const p = PLACES[m.place], mat = m.place === 'castle' ? masonry(CASTLE.tints, { night: { flash, t: clock, lit: CASTLE.lit, window: GLOOM.window } }) : m.wet === undefined ? stone : masonry(m.place === 'keep' ? KEEP.tints : {}, { wet: m.wet }), near = stand(show(G[m.near], m.near, mat), p); if (!m.far) { near.castShadow = true; return; }
    const far = stand(show(G[m.far], m.far, mat), p), shade = stand(show(G[m.far], m.far + ':shade', ghost), p); shade.castShadow = true; shade.receiveShadow = false; far.visible = false; pairs.push([near, far, p.at, m.lod, shade]);
    if (m.sails) { const [up, out] = MILL.hub, o = show(G[m.sails], 'sails', mat); o.position.set(p.at[0] + Math.sin(p.yaw) * out, p.h + up, p.at[1] + Math.cos(p.yaw) * out); o.rotation.order = 'YXZ'; o.rotation.y = p.yaw; o.rotation.z = .35; o.castShadow = true; turning.push(o); }
  });
  // along a line from a to b: x runs along the way, y = 0 is where one walks
  const along = (o, { a, b, h }, long) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); o.rotation.order = 'YXZ'; o.position.set((a[0] + b[0]) / 2, (h[0] + h[1]) / 2, (a[1] + b[1]) / 2); o.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(h[1] - h[0], l)); o.scale.x = l / long; o.castShadow = true; return o; };
  load('bridges', G => { for (const b of BRIDGES) along(show(G.bridge, 'bridge:' + b.id), b, 19.3); along(show(G.pier, 'pier'), PIER, 36); });
  load('props', G => { const sets = new Map(); for (const [n, x, z, deg, size] of THINGS) { if (!sets.has(n)) sets.set(n, []); const e = .9, tx = Math.atan2(H.groundAt(x, z + e) - H.groundAt(x, z - e), 2 * e), tz = -Math.atan2(H.groundAt(x + e, z) - H.groundAt(x - e, z), 2 * e), k = n === 'fence' || n === 'wallRuin' ? 1 : .35, lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(tx * -k * -1, 0, tz * -k)); sets.get(n).push(new THREE.Matrix4().compose(P.set(x, H.groundAt(x, z) - .04, z), lean.multiply(Q.setFromEuler(E.set(0, deg * Math.PI / 180, 0))), S.setScalar(size))); }
    for (const [n, L] of sets) { if (!G[n]) { console.warn('no thing called ' + n); continue; } const o = new THREE.InstancedMesh(G[n], stone, L.length); L.forEach((m, i) => o.setMatrixAt(i, m)); o.computeBoundingSphere(); o.name = 'nv:' + n; o.userData.painted = true; o.castShadow = o.receiveShadow = true; root.add(o); o.frustumCulled = false; small.push({ o, all: L }); } });
  return {
    meshes, ready: () => !left && masonryReady(),
    frame(cam) { for (const [near, far, [x, z], lod, shade] of pairs) { const d = Math.hypot(cam.position.x - x, cam.position.z - z); near.visible = d < lod; far.visible = !near.visible; shade.visible = d < Math.max(150, lod); }
      if (++tick % 12 === 1) for (const { o, all } of small) { let n = 0; for (const m of all) if (Math.hypot(m.elements[12] - cam.position.x, m.elements[14] - cam.position.z) < 165) o.setMatrixAt(n++, m); o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = true; } },          // small things farther off than that are a few dots,
    update(dt) { for (const o of turning) o.rotation.z = (o.rotation.z - MILL.turn * dt * (o.userData.speed ?? 1)/* HOIST: it stops in one story */) % (Math.PI * 2); },
  };
}
