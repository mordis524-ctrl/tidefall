// LEARNING YOUR ABILITIES (switch abilityUnlocks): ties the rules (js/abilityUnlocks.js) to the bar, the keys and level ups.
// Hooks in other files: search UNLOCK.
import { $, camera } from '../core.js';
import { sfx } from '../audio.js';
import { raise } from '../land/lift.js';
import * as THREE from 'three';
import { SLOTS, isOpen, opensAt, opensNow } from '../abilityUnlocks.js';
import { REMEMBER } from '../data/abilityUnlocks.js';
import { TREE_COLORS } from '../data/skillTree.js';
import { NEW } from '../data/newLooks.js';
import { keyLabel } from '../controls/scheme.js';
import { menuOpen } from '../menus.js';
import { createLearnShow, lockSlot, stir } from '../hud/learnShow.js';
import { G, bossScene, player, st } from './index.js';

const on = NEW.abilityUnlocks, spot = new THREE.Vector3();
let queue = [], owner = null, quiet = 0;
const show = on && createLearnShow({
  heroAt() { const p = player.position; spot.set(p.x, p.y + 1.1 + raise(p.x, p.z), p.z).project(camera); return [(spot.x + 1) / 2 * innerWidth, (1 - spot.y) / 2 * innerHeight]; },
  sound: sfx, woke(k) { queue = queue.filter(q => q !== k); learning.paint(); },
});
export const learning = {
  /** cast() asks: may this key do anything? */
  allows(k) { if (!on || isOpen(G.hero, k)) { if (on) show.used(k); return true; } if (G.t - quiet > .45) { quiet = G.t; stir(k); sfx('asleep'); } return false; },
  /** the locks on the bar. A slot whose light is still on its way looks asleep, but its key works already */
  paint() { if (!on) return;
    for (const k of SLOTS) lockSlot(k, G.hero && (!isOpen(G.hero, k) || queue.includes(k)) ? opensAt(G.hero.cls, k) : 0); },
  /** the hero just reached `level` (js/game/combat.js gainXp) */
  levelUp(level) { if (!on) return; queue.push(...opensNow(G.hero, level)); },
  update(dt) {
    if (!on) return;
    if (G.hero !== owner) { owner = G.hero; queue = []; show.clear(); this.paint(); }
    show.hide(!!st.dead || !!bossScene.active);
    if (!G.hero || !G.running || st.dead || bossScene.active) return;   // a pause, the Bag or a boss's entrance: it waits, words too
    if (queue.length && show.free && !menuOpen() && $('bottom').checkVisibility({ checkVisibilityCSS: true })) {
      const k = queue[0], a = G.kit[k];
      show.play({ slot: k, key: keyLabel(k), name: a.name, line: REMEMBER[a.id] || 'you have done this before.', colors: TREE_COLORS[G.hero.cls] || TREE_COLORS.warrior, ult: k === 'R' });
    }
    show.update(dt);
  },
};
