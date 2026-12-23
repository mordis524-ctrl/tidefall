// Shared by both title screens (titleScene.js, night/nightScene.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Merge every still, single-material mesh into one mesh per (material, layout), baked in world space.
// Runs once before the first draw, so the originals were never uploaded to the GPU.
export function bake(scene, live) {
  scene.updateMatrixWorld(true);
  const groups = new Map(), done = [];
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || o.material.isShaderMaterial && !o.userData.ol) return;
    for (let p = o; p; p = p.parent) if (live.has(p)) return;
    const g = o.geometry; if (g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length) return;
    const key = [o.material.uuid, Object.keys(g.attributes).sort().join(','), !!g.index, o.castShadow, o.receiveShadow, o.renderOrder].join('|');
    if (!groups.has(key)) groups.set(key, { o, list: [] });
    const c = g.clone().applyMatrix4(o.matrixWorld); c.groups = []; groups.get(key).list.push(c); done.push(o);
  });
  for (const o of done) o.removeFromParent();
  for (const { o, list } of groups.values()) {
    const merged = list.length > 1 ? mergeGeometries(list, false) : list[0];
    if (!merged) continue;
    if (list.length > 1) for (const c of list) c.dispose();
    const m = new THREE.Mesh(merged, o.material); Object.assign(m, { castShadow: o.castShadow, receiveShadow: o.receiveShadow, renderOrder: o.renderOrder });
    m.raycast = () => {}; scene.add(m);
  }
}

