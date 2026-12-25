// WORN AURA: draws the hero's chosen aura (js/data/auras.js) around them every frame. Rendering only.
// Uses the aura's Animation Library look (js/data/animations.js) and its draw code (js/fx/auraFx.js), looping.
//   const aura = createAuraView({ scene, texture: glowTex });
//   aura.set('petalDrift');  aura.set(null);
//   aura.update(dt, player, visible);   // every frame: follows the player's position and facing
import * as THREE from 'three';
import { ANIMATIONS } from '../data/animations.js';
import { AURAS } from '../data/auras.js';
import { auraFx } from '../fx/auraFx.js';

export function createAuraView({ scene, texture }) {
  let id = null, group = null, update = null, t = 0;
  function clear() {
    if (!group) return;
    scene.remove(group);
    group.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.material?.dispose?.(); o.geometry?.dispose?.(); });
    group = null; update = null;
  }
  return {
    get id() { return id; },
    set(next) {
      next = AURAS[next] ? next : null;
      if (next === id) return;
      clear(); id = next; t = 0;
      const look = id && ANIMATIONS.find(a => a.id === AURAS[id].look);
      const draw = look && auraFx[look.draw];
      if (!draw) return;
      group = new THREE.Group(); group.name = 'aura'; group.userData.stageKeep = true;   // HUB: the hero window (clean stage) keeps showing the worn aura
      update = draw({ group, s: { ...look.settings, loop: true }, texture });
      group.userData.company = true; scene.add(group);
    },
    update(dt, target, visible = true) {
      if (!group) return;
      group.visible = visible;
      if (!visible) return;
      t += dt;
      group.position.copy(target.position);
      group.rotation.y = target.rotation.y;
      update(0, t, target.userData.dodging);
    },
    dispose() { clear(); id = null; },
  };
}
