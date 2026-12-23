// PUPPET: a stand-alone copy of a hero class form (model + hair + dye + class weapon, idle animation) for previews:
// the Class Master's branch choices and the evolution screen. Rendering only.
//   const p = createPuppet({ model, hair, dye, weapon });   // a lookOf()-style look
//   scene.add(p.root); p.update(dt); p.dispose();
//   p.ready  false until the model file (and its dye map) has loaded; the puppet builds itself when it can
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from '../models.js';
import { idleArms } from './idleArms.js';
import { WEAPONS, equipWeapon, fistOf } from '../weapons.js';
import { GRIPS, rad, fistFor, typeOf } from '../data/grips.js';
import { dyeMap, dyeReady, markHead, lookMaterial } from './dye.js';

// Casters hold the staff upright at the side (same resting pose as the hero, js/heroModel.js pose()).
function hold(body) {
  const arm = body.getObjectByName('mixamorigRightArm'), fore = body.getObjectByName('mixamorigRightForeArm');
  if (!arm || !fore) return;
  const a = GRIPS.cast.holdArm.map(rad), f = GRIPS.cast.holdFore.map(rad);
  arm.rotateX(a[0]); arm.rotateY(a[1]); arm.rotateZ(a[2]); fore.rotateX(f[0]); fore.rotateY(f[1]); fore.rotateZ(f[2]);
}

export function createPuppet(look) {
  const root = new THREE.Group(); root.name = 'puppet';
  let mdl = null, fist = null, fistL = null, gone = false;
  const key = MODELS[look.model] ? look.model : 'heroM';
  function build() {
    const def = MODELS[key]; needModel(key);
    if (gone || mdl || !def?.ready || !dyeReady(key)) return;
    markHead(def);
    mdl = spawnModel(key); if (!mdl) return;
    const map = dyeMap(key);
    mdl.body.traverse(o => {
      if (o.isMesh) o.castShadow = !o.userData.ol;   // the ink line needs no shadow of its own
      if (o.isSkinnedMesh && !o.userData.ol) o.material = lookMaterial(o.material, look, map);
    });
    if (look.weapon !== null) { // OPENWORLD: explicit null leaves a villager's hands empty
      const w = WEAPONS[look.weapon] ? look.weapon : 'oathblade';
      equipWeapon(mdl.body, w, 'Right');
      fist = fistOf(mdl.body, 'Right'); if (fist) fist.w = w;
      if (MODELS[key].pair && MODELS[key].pair === typeOf(w)) { equipWeapon(mdl.body, w, 'Left'); fistL = fistOf(mdl.body, 'Left'); }   // the Rogue's second dagger
    }
    const keep = mdl.acts.idle || mdl.acts.run;   // one clip can sit under two names: never stop the one that plays
    for (const k in mdl.acts) { const a = mdl.acts[k]; if (a === keep) { a.setEffectiveWeight(1); a.play(); } else if (a !== keep) a.stop(); }   // play the idle (other clips off)
    if (!mdl.acts.idle && mdl.acts.run) mdl.acts.run.paused = true;
    root.add(mdl.body);
  }
  build();
  return {
    root,
    get ready() { return !!mdl; },
    update(dt) {
      build(); if (!mdl) return;
      mdl.mixer.update(dt); idleArms(mdl.body, 1); fist?.apply(fistFor(fist.w, key)); fistL?.apply(fistFor(fist.w, key));
      if (look.caster && !MODELS[key].ownHold) hold(mdl.body);
    },
    dispose() { gone = true; root.parent?.remove(root); },
  };
}
