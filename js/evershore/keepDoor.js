// THE DOOR OF THE DROWNED KEEP on top of the cliff (switch `evershore`): shut until Tess has told where Hank is, then the way in. Words and place: KEEPDOOR in js/data/evershore.js.
// With `tessSword` a chain holds it shut, and only her sword cuts that (js/tessSword/chain.js, words DOOR in js/data/tessSword.js).
import { KEEPDOOR as D } from '../data/evershore.js';
import { CHAIN, DOOR } from '../data/tessSword.js';
import { ON, has, mark } from '../tessSword/rules.js';
import { createChain } from '../tessSword/chain.js';
export function keepDoor({ env, H, root }) {
  const P = env.player.position, high = H.groundAt(...D.at), open = () => { const q = env.hero()?.quests?.[D.quest]; return !!q && (!!q.out || D.steps.includes(q.step)); };
  const chain = ON && root ? createChain({ root, y: high, sfx: env.sfx }) : null; let hero = null, blow = 0;
  function strike() {          // one swing with the new sword, and it falls in the moment the blade is there
    const G = env.game.G; env.player.rotation.y = Math.atan2(CHAIN.at[0] - P.x, CHAIN.at[1] - P.z); G.open?.body.swing('light3', .66); env.sfx('swingNew|swing', { volume: 1, pitch: .85 }); blow = CHAIN.blow;
  }
  return {
    update(dt) { if (!chain) return; if (env.hero() !== hero) { hero = env.hero(); if (hero) chain.set(has(hero, 'cut')); } if (blow > 0 && (blow -= dt) <= 0) { chain.cut(); env.shake?.(.22); mark(hero, 'cut'); env.save(); env.toast(DOOR.done); } chain.update(dt); },
    *things() {
      if (Math.hypot(P.x - D.at[0], P.z - D.at[1]) > D.far + 1 || Math.abs(H.groundAt(P.x, P.z) - high) > 5) return; const h = env.hero(), cut = chain && has(h, 'cut'), yes = chain ? cut : open(); if (blow > 0) return;
      yield { x: D.at[0], z: D.at[1], up: D.up, far: chain && !cut && has(h, 'made') ? CHAIN.far : D.far, text: yes ? D.open : chain && has(h, 'made') ? DOOR.cut : D.shut, run() { if (yes) return import('../game/index.js').then(m => m.travel.road(D.zone, 'top')); if (chain && has(h, 'made')) return strike(); env.sfx('lockGroan', { volume: .4 }); env.toast(chain ? DOOR.said : D.said); } };
    } };
}
