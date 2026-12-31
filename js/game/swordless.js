// NOTHING BUT HIS FISTS (switch `tessSword`, rules js/tessSword/rules.js, words js/data/tessSword.js): takes the broken sword away, gives the new one, says no to everything that needs a weapon.
// G.fists is asked by the fight (js/openCamera/fight.js, body.js), the damage (combat.js), the skills (heroMoves.js), the Bag (js/stones/bagUi.js). Once a picture, called by townCalm.js.
import { sfx } from '../audio.js';
import { fists, has, waiting, ON } from '../tessSword/rules.js';
import { SWORD, WORDS } from '../data/tessSword.js';
import { TREASURE } from '../data/treasure.js';
import { unequipWeapon } from '../equip.js';
import { firstSword } from '../stones/weaponDrops.js';
import { G, heroModel, player, num, recalc, renderInv, st, toast } from './index.js';

let said = -9, was = false;
if (ON) { const s = document.createElement('style'); s.textContent = 'html.fists :is(#aQ,#aW,#aE,#aR){opacity:.32;filter:grayscale(.85)}'; document.head.append(s); }
const put = it => { if (st.inv.length < TREASURE.bagSize) st.inv.push(it); else (G.hero.overflow ??= []).push(it); };
export function noSword() { if (G.t - said < 2.5) return; said = G.t; sfx('uiNo|'); toast(WORDS.later); }
export function swordless() {
  if (!ON) return; const h = G.hero, f = fists(h); G.fists = f; if (f !== was) { was = f; document.documentElement.classList.toggle('fists', f); }
  if (!h) return;
  if (f && st.eq.weapon) {          // the first time it is broken and gone. Anything he holds after that goes back into the Bag. The Tidestones go into the pouch
    for (let i = 0; i < 2 && st.eq.weapon; i++) { const p = unequipWeapon(h, st.eq); if (!p) break; st.eq = p.eq; if (h.swordGone || i) for (const it of p.out) put(it); h.swordGone = 1; } heroModel.empty(); recalc(); renderInv(); G.saveSoon = true;
  }
  if (!f && has(h, 'made') && !h.swords?.[SWORD.from] && !waiting(h)) {
    const it = firstSword(SWORD.from, h, { kinds: null, level: Math.max(SWORD.level, h.lvl || 1) }); if (!it) return;
    if (st.eq.weapon) put(it); else st.eq = { ...st.eq, weapon: it }; sfx('lootRare'); num(it.name, player.position, 'gold'); toast(WORDS.got);
    for (const x of h.heldWeapons || []) put(x); delete h.heldWeapons; recalc(); renderInv(); G.saveSoon = true;
  }
}
