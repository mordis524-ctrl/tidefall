// THE HERO'S 3D MODEL: picks the right Meshy model (male/female, outfit), plays run / idle / sword slash,
// puts a weapon in the right hand (js/weapons.js), and recolors the hair. The old code-built hero is hidden from
// the start and only comes back if the model file fails to load.
import * as THREE from 'three';
import { MODELS, spawnModel } from './models.js';
import { WEAPONS, equipWeapon, equipOffhand, equipArmor, clearHands, fistOf } from './weapons.js';
import { GRIPS, rad, fistFor, typeOf } from './data/grips.js';
import { POSES } from './data/poses.js';
import { createPoser } from './poser.js';
import { ARMOR } from './data/armor.js';
import { dyeMaterial } from './armorDye.js';
import { maskBody, gloveMaterial, createGraft, addCuffs } from './outfitGraft.js';

// Which model file each look uses. Outfits are whole models (see docs/GAME_PLAN.md: "whole-outfit" gear).
export const HERO_LOOKS = {
  f: { adventurer: 'heroF', robe: 'heroFRobe' },
  m: { adventurer: 'heroM', robe: 'heroMRobe', knight: 'heroMKnight' },   // knight = armor outfit (no female model yet)
};
export const OUTFITS = [{ id: 'adventurer', name: 'Adventurer' }, { id: 'robe', name: 'Mage robe' }];
export const HAIR_COLORS = [null, '#2b1d16', '#5a3418', '#c2552a', '#e8c06a', '#f2efe6', '#3a6fd8', '#c04fd0'];

// Hair recolor: every vertex in the top part of the body gets aHead = 1 (computed once per model from its
// rest pose). In the shader, dark warm pixels in that area (hair, beard, brows) take the new color,
// keeping their light and shade. Skin is much brighter, so it is left alone.
function markHead(def) {
  def.scene.traverse(o => {
    if (!o.isSkinnedMesh || o.geometry.getAttribute('aHead')) return;
    const p = o.geometry.attributes.position; o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox, axis = (b.max.y - b.min.y) >= (b.max.z - b.min.z) ? 'y' : 'z';
    const lo = b.min[axis], hi = b.max[axis], cut = lo + (hi - lo) * .8;
    const a = new Float32Array(p.count); const get = axis === 'y' ? i => p.getY(i) : i => p.getZ(i);
    for (let i = 0; i < p.count; i++) a[i] = Math.min(1, Math.max(0, (get(i) - cut) / ((hi - lo) * .03)));
    o.geometry.setAttribute('aHead', new THREE.BufferAttribute(a, 1));
  });
}
const hairCache = new Map();
function hairMaterial(mat, hex) {
  const key = mat.uuid + hex; if (hairCache.has(key)) return hairCache.get(key);
  const m = mat.clone(); const col = new THREE.Color(hex);
  m.onBeforeCompile = sh => {
    sh.uniforms.uHair = { value: col };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHead;\nvarying float vHead;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHead = aHead;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHair;\nvarying float vHead;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(.299, .587, .114));
        float w = vHead * smoothstep(.34, .16, lum) * step(c.g, c.r * 1.02);
        diffuseColor.rgb = mix(c, uHair * clamp(lum / .11, .25, 2.2), w); }`);
  };
  m.customProgramCacheKey = () => 'hair';
  hairCache.set(key, m); return m;
}



// The worn chest piece that changes the whole look, if any: { outfit, dye }.
function outfitOf(gear) { for (const a of gear?.armor || []) if (ARMOR[a]?.outfit) return ARMOR[a]; return null; }
const wearKey = gear => { const w = outfitOf(gear); return w ? w.outfit + ':' + (w.dye || '') : ''; };

export function createHero(player) {
  const hero = { mdl: null, key: null, look: null, swingPrev: 0, weights: { run: 0, idle: 1, slash: 0 } };
  const keep = o => o.userData.keep;
  const oldHero = show => { for (const c of player.children) if (c !== hero.mdl?.body && c !== hero.parts?.body && !keep(c)) c.visible = show; };

  // CASTER POSE (Mage, Keeper): the staff is held upright at the side, and each cast thrusts it forward and up.
  // Applied on top of the animation, after the mixer, as extra bone turns (radians, bone's own axes).
  function pose(body, dt) {
    const arm = body.getObjectByName('mixamorigRightArm'), fore = body.getObjectByName('mixamorigRightForeArm');
    if (!arm || !fore) return;
    const C = GRIPS.cast, R = rad;
    hero.castT = Math.max(0, (hero.castT || 0) - dt);
    const k = hero.castT > 0 ? Math.sin(Math.PI * (1 - hero.castT / C.seconds)) : 0;
    for (let i = 0; i < 3; i++) {
      const a = R(C.holdArm[i] + k * C.castArm[i]), f = R(C.holdFore[i] + k * C.castFore[i]);
      if (i === 0) { arm.rotateX(a); fore.rotateX(f); } else if (i === 1) { arm.rotateY(a); fore.rotateY(f); } else { arm.rotateZ(a); fore.rotateZ(f); }
    }
  }
  // SHIELD GUARD: with a shield equipped, the left arm holds it out in front (bone turns after the animation, so
  // running and swinging barely move it). Numbers in GRIPS.guard (js/data/grips.js).
  function guard(body) {
    const arm = body.getObjectByName('mixamorigLeftArm'), fore = body.getObjectByName('mixamorigLeftForeArm');
    if (!arm || !fore) return;
    const G = GRIPS.guard, a = rad(G.arm), f = rad(G.fore);
    arm.rotateX(a[0]); arm.rotateY(a[1]); arm.rotateZ(a[2]);
    fore.rotateX(f[0]); fore.rotateY(f[1]); fore.rotateZ(f[2]);
  }
  // HELD GEAR: the equipped weapon's model (falls back to the class weapon, then the Oathblade) and the off-hand.
  function holdGear(outfitBody) {
    const body = hero.parts?.body || outfitBody;   // with an outfit, the gear sits in the hero's own (grafted) hands
    clearHands(body);
    const w = WEAPONS[hero.gear?.weapon] ? hero.gear.weapon : WEAPONS[hero.look.weapon] ? hero.look.weapon : 'oathblade';
    equipWeapon(body, w, 'Right');
    if (WEAPONS[hero.gear?.off]) equipOffhand(body, hero.gear.off);
    for (const a of hero.gear?.armor || []) if (!ARMOR[a]?.outfit) equipArmor(body, a);   // outfit armor is the body itself
  }
  function build() {
    const look = hero.look; const wear = outfitOf(hero.gear);
    const key = (wear && HERO_LOOKS[look.body]?.[wear.outfit]) || HERO_LOOKS[look.body]?.[look.outfit] || 'heroM';
    const def = MODELS[key];
    if (!def || def.failed) { oldHero(true); hero.fallback = true; return true; }   // no model file: fall back to the code-built hero
    if (!def.ready) return false;
    // OUTFIT GRAFT (js/outfitGraft.js): an armor outfit wears the hero's own head and hands, from the normal model
    const isOutfit = !!wear && key === HERO_LOOKS[look.body]?.[wear.outfit];
    const partsKey = isOutfit ? (HERO_LOOKS[look.body]?.[look.outfit] || 'heroM') : null, partsDef = partsKey && MODELS[partsKey];
    if (partsDef && !partsDef.failed && !partsDef.ready) return false;
    const graft = partsDef && partsDef.ready;
    if (hero.mdl) player.remove(hero.mdl.body);
    if (hero.parts) { player.remove(hero.parts.body); hero.parts = null; hero.graft = null; }
    markHead(def);
    const mdl = spawnModel(key); if (!mdl) return false;
    const paint = (body, fn) => body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) o.material = fn(o.material); });
    if (look.hair && !graft) paint(mdl.body, m => hairMaterial(m, look.hair));
    if (isOutfit && wear.dye) paint(mdl.body, m => dyeMaterial(m, wear.dye));
    if (graft) {
      markHead(partsDef);
      const parts = spawnModel(partsKey);
      maskBody(def, mdl.body, 'outfit'); maskBody(partsDef, parts.body, 'parts');
      paint(parts.body, m => gloveMaterial(look.hair ? hairMaterial(m, look.hair) : m, wear.dye));
      parts.body.traverse(o => { if (o.isMesh) o.castShadow = true; });
      player.add(parts.body); hero.parts = parts;
      addCuffs(parts.body, wear.dye);
    }
    hero.wearKey = wearKey(hero.gear);
    mdl.body.traverse(o => { if (o.isMesh) o.castShadow = true; });
    player.add(mdl.body); hero.mdl = mdl; hero.key = key;
    if (hero.parts) hero.graft = createGraft(mdl.body, hero.parts.body);   // both stand in the same spot now
    oldHero(false);   // hide the old code-built hero (keeps the ground ring)
    holdGear(mdl.body);   // weapon glued into the fist by the grip rule, off-hand on the left hand (js/weapons.js)
    const hands = hero.parts?.body || mdl.body;
    hero.fist = fistOf(hands, 'Right'); hero.fistL = fistOf(hands, 'Left');
    const drv = hero.parts || mdl;   // with an outfit, the hero's normal model plays the animations and the armor copies it
    for (const k in drv.acts) { const a = drv.acts[k]; a.enabled = true; a.setEffectiveWeight(k === 'idle' || (!drv.acts.idle && k === 'run') ? 1 : 0); a.play(); }
    if (drv.acts.slash) { const s = drv.acts.slash; s.setLoop(THREE.LoopOnce, 1); s.clampWhenFinished = true; s.stop(); }
    if (!drv.acts.idle && drv.acts.run) { hero.freeze = true; }
    return true;
  }

  return {
    // look = { body: 'm' | 'f', outfit: 'adventurer' | 'robe', hair: '#hex' | null }
    setLook(look) { hero.look = { body: 'm', outfit: 'adventurer', hair: null, ...look }; if (!hero.mdl) oldHero(false); hero.pending = !build(); },
    // Grip Editor helpers: pause the animation on its current frame, rebuild the held gear, reach the model.
    set paused(v) { hero.paused = !!v; },
    get paused() { return !!hero.paused; },
    regear() { if (hero.mdl) holdGear(hero.mdl.body); },
    // the model that plays the animations and holds the gear (with an outfit: the hero's own, grafted onto the armor)
    get body() { return hero.parts?.body || hero.mdl?.body || null; },
    cast() { hero.castT = GRIPS.cast.seconds; },
    // gear = { weapon: WEAPONS id or null, off: WEAPONS id or null } from the equipped items (js/data/gear.js modelFor)
    setGear(gear) {
      const key = (gear.weapon || '') + '|' + (gear.off || '') + '|' + (gear.armor || []).join(',');
      if (key === hero.gearKey) return; hero.gearKey = key; hero.gear = gear;
      if (hero.look && wearKey(gear) !== hero.wearKey) { hero.pending = !build(); return; }   // new armor outfit or dye: swap the body
      if (hero.mdl) holdGear(hero.mdl.body);
    },
    get ready() { return !!hero.mdl || !!hero.fallback; },
    update(dt, { walking, speed = 1, swing = 0, spin = 0 }) {
      if (hero.pending && hero.look) hero.pending = !build();
      if (!hero.mdl) return;
      const mdl = hero.parts || hero.mdl;   // the model that plays the animations (see build)
      const A = mdl.acts;
      // start a sword slash when the attack timer starts (swing jumps up from zero)
      const caster = !!hero.look?.caster;
      if (caster && swing > hero.swingPrev + .1) hero.castT = GRIPS.cast.seconds;   // casters raise the staff instead of slashing
      if (!caster && swing > hero.swingPrev + .1 && A.slash) { A.slash.reset(); A.slash.setEffectiveTimeScale(1.6); A.slash.setEffectiveWeight(1); A.slash.play(); hero.slashT = A.slash.getClip().duration / 1.6; }
      hero.swingPrev = swing;
      if (hero.slashT > 0) hero.slashT -= dt;
      const slashing = hero.slashT > 0 && A.slash;
      const target = { run: walking ? 1 : 0, idle: walking ? 0 : 1, slash: slashing ? 1 : 0 };
      if (slashing) { target.run *= .25; target.idle *= .25; }
      const k = 1 - Math.exp(-dt * 12);
      for (const n of ['run', 'idle']) {
        if (!A[n]) continue; hero.weights[n] += (target[n] - hero.weights[n]) * k; A[n].setEffectiveWeight(hero.weights[n]);
      }
      if (A.slash && !slashing) A.slash.setEffectiveWeight(Math.max(0, A.slash.getEffectiveWeight() - dt * 8));
      if (A.run) {
        if (!A.idle) { A.run.setEffectiveWeight(1); A.run.paused = !walking && !spin; if (!walking) A.run.time = .1; }   // no idle clip yet: stand on a run frame
        A.run.setEffectiveTimeScale(walking ? speed : 1);
      }
      if (!hero.poser || hero.poser.root !== mdl.body) { hero.poser = createPoser(mdl.body, () => POSES.hero); hero.poser.root = mdl.body; }
      hero.poser.before();   // undo last frame's Pose Editor corrections (js/data/poses.js)
      mdl.mixer.update(hero.paused ? 0 : dt);   // paused (Grip Editor): hold the current frame, but keep re-posing it
      // close the hands over the grips (the animations keep them open); each item can have its own finger curl
      const wId = WEAPONS[hero.gear?.weapon] ? hero.gear.weapon : hero.look?.weapon || 'oathblade';
      hero.fist?.apply(fistFor(wId));
      const offFist = hero.gear?.off && (GRIPS.items[hero.gear.off]?.fist || GRIPS.types[typeOf(hero.gear.off)]?.fist);
      if (offFist) hero.fistL?.apply(offFist);
      if (caster) pose(mdl.body, dt);
      if (WEAPONS[hero.gear?.off]?.shield) guard(mdl.body);
      hero.poser.after();    // Pose Editor corrections on top of everything
      hero.graft?.sync();   // outfit: move the hero's own head and hands onto the armor (fingers were curled above)
    },
  };
}
