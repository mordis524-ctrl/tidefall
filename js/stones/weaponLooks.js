// STONEWORD LOOKS ON THE HERO'S WEAPON: watches the equipped weapon every frame and keeps its stoneword look
// (js/data/stonewords.js weaponLook, drawn by js/fx/weaponFx.js) on the weapon model in the hero's hand.
// Turns on/off live: stones set or taken out, weapon swapped, weapon model reloaded. When a stoneword wakes
// (it wasn't on a moment ago), the weapon flashes and plays the look's wake sound. Rendering only.
//   const wl = createWeaponLooks({ scene, heroModel, player, sfx });
//   wl.update(dt, { weapon: st.eq.weapon, boost: st.spin > 0 });   // after heroModel.update
import { STONEWORDS } from '../data/stonewords.js';
import { activeStoneword } from './stoneRules.js';
import { createWeaponLook } from '../fx/weaponFx.js';
import { WEAPONS } from '../weapons.js';
import { glowOf } from '../data/weaponGlow.js';
import { createWeaponGems } from '../fx/weaponGems.js';
import { NEW } from '../data/newLooks.js';

// The loaded weapon pivot in a model's right hand (js/weapons.js equipWeapon), or null while it loads.
export function heldPivot(body, side = 'Right') {
  if (side === 'Left') { const p = body?.getObjectByName('mixamorigLeftHand')?.children.find(c => c.userData.weapon && !c.userData.armor); return p && p.children.length ? p : null; }   // DUAL
  const hand = body?.userData.wlHand?.parent ? body.userData.wlHand : body?.getObjectByName('mixamorigRightHand');
  if (!hand) return null; body.userData.wlHand = hand;
  const p = hand.children.find(c => c.userData.weapon && !c.userData.armor);
  return p && p.children.length ? p : null;
}

export function createWeaponLooks({ scene, heroModel, player, sfx }) {
  let fx = null, fxPivot = null, fxWord = null, lastWord = null, known = false;
  const S = { word: null, flashes: 0 };   // for automated checks (globalThis.tfWeaponLooks)
  let gems = null, gemPivot = null, gemKey = '';
  // the stones themselves, set in the weapon (js/fx/weaponGems.js)
  function setGems(weapon) {
    const pivot = NEW.weaponGems && weapon?.sockets ? heldPivot(heroModel.body) : null, key = pivot ? weapon.sockets + '|' + (weapon.stones || []).join() : '';
    if (pivot === gemPivot && key === gemKey) return;
    gems?.dispose(); gems = null; gemPivot = pivot; gemKey = key;
    if (pivot) { const W = WEAPONS[pivot.userData.weapon]; gems = createWeaponGems({ pivot, weapon, middle: W?.hold === 'middle', gems: W?.gems }); }
  }
  // DUAL: the left weapon has the glow of its own rarity (stonewords live in the right hand)
  let fxL = null, fxLPivot = null, fxLLook = null;
  function leftGlow(dt, left, boost) {
    const look = left && glowOf(left), pivot = look ? heldPivot(heroModel.body, 'Left') : null;
    if (pivot !== fxLPivot || look !== fxLLook) { fxL?.dispose(); fxL = pivot ? createWeaponLook({ pivot, look, scene, from: WEAPONS[pivot.userData.weapon]?.fxStart }) : null; fxLPivot = pivot; fxLLook = look; }
    fxL?.update(dt, { root: player, boost });
  }
  function clear() { fx?.dispose(); fx = null; fxPivot = null; fxWord = null; }
  return {
    state: S,
    get fx() { return fx; },
    update(dt, { weapon, left = null, boost = false, power = null } = {}) {   // power = a look that wins over all others for a while (War Cry)
      setGems(weapon); if (left || fxL) leftGlow(dt, left, boost);
      const word = activeStoneword(weapon), look = power || (word && STONEWORDS[word]?.weaponLook) || glowOf(weapon);
      const pivot = look ? heldPivot(heroModel.body) : null;
      if (!look || !pivot) { if (fx && (!look || fxPivot?.parent == null)) clear(); }
      else if (pivot !== fxPivot || look !== fxWord) {
        clear();
        fx = createWeaponLook({ pivot, look, scene, bow: WEAPONS[pivot.userData.weapon]?.hold === 'middle', from: WEAPONS[pivot.userData.weapon]?.fxStart }); fxPivot = pivot; fxWord = look;
      }
      // the flourish: only when the word changes while playing (not on load, not when the same word moves to a new weapon).
      // Decided once the look is showing (a new weapon model loads for a moment first).
      if ((!look || fx) && !power) {
        if (fx && word && known && word !== lastWord) {
          fx.flash(); S.flashes++;
          for (const [i, n] of (look.wake || []).entries()) setTimeout(() => sfx?.(n), i * 180);   // STONEFX: wake sounds in js/audio.js
        }
        lastWord = word; known = true;
      }
      S.word = fx ? word || null : null; S.look = fx ? look.name : null;
      fx?.update(dt, { root: player, boost });
    },
    dispose() { clear(); fxL?.dispose(); fxL = fxLPivot = fxLLook = null; gems?.dispose(); gems = null; gemPivot = null; gemKey = ''; },
  };
}
