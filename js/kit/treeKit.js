// Model trees: Meshy trees shrunk for the game (about 1 MB and 7-19k triangles each, files in assets/models/trees/).
// Zone piece: { type: 'modelTree', model: 'nebulaEvergreen', x, z, height: 7 } (+ rot, scale like any piece).
// Each file loads once and every tree clones it. A trunk collider is added so the hero walks around it.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { toonOf } from '../core.js';

export const TREES = {
  nebulaEvergreen: { name: 'Nebula evergreen', file: 'assets/models/trees/nebula_evergreen.glb', height: 7, trunk: .45 },
  midnightMaple: { name: 'Midnight azure maple', file: 'assets/models/trees/midnight_maple.glb', height: 6.5, trunk: .5 },
  iceboltTree: { name: 'Icebolt tree', file: 'assets/models/trees/icebolt_tree.glb', height: 6.5, trunk: .45 },
  indigoTwilight: { name: 'Indigo twilight tree', file: 'assets/models/trees/indigo_twilight.glb', height: 6, trunk: .45 },
};

const loader = new GLTFLoader();
const protos = new Map();
// One loaded copy per file: materials made cel-shaded like the rest of the world, base set on the ground and centered on the trunk.
function proto(id) {
  if (!protos.has(id)) protos.set(id, loader.loadAsync(TREES[id].file).then(g => {
    const s = g.scene;
    s.traverse(o => {
      if (!o.isMesh) return;
      // toonOf keeps the glow color but not the glow texture, so a white glow would paint the whole tree white: carry the texture over.
      const src = o.material, t = toonOf(src);
      if (src.emissiveMap) { t.emissiveMap = src.emissiveMap; t.emissive.set(0xffffff); } else t.emissive.set(0x000000);
      t.side = T.DoubleSide; o.material = t; o.castShadow = true; o.receiveShadow = true;
    });
    const box = new T.Box3().setFromObject(s), c = box.getCenter(new T.Vector3());
    const wrap = new T.Group(); s.position.set(-c.x, -box.min.y, -c.z); wrap.add(s);
    wrap.userData.h = box.max.y - box.min.y;
    return wrap;
  }));
  return protos.get(id);
}

export const TREE_KIT = {
  modelTree(ctx, { model = 'nebulaEvergreen', x = 0, z = 0, height }) {
    const def = TREES[model]; if (!def) { console.warn('Unknown tree model:', model); return; }
    const h = height || def.height;
    const g = new T.Group(); g.position.set(x, ctx.heightAt ? ctx.heightAt(x, z) : 0, z); ctx.scene.add(g);
    ctx.circles.push({ x, z, r: def.trunk * h / def.height });
    proto(model).then(p => { const t = p.clone(); t.scale.setScalar(h / p.userData.h); g.add(t); })
      .catch(e => console.warn('Tree model failed to load', def.file, e));
  },
};
