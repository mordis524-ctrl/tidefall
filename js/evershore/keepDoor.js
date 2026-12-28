// THE DOOR OF THE DROWNED KEEP on top of the cliff (switch `evershore`): shut until Tess has told where Hank is, then the way in. Words and place: KEEPDOOR in js/data/evershore.js.
import { KEEPDOOR as D } from '../data/evershore.js';
export function keepDoor({ env, H }) {
  const P = env.player.position, high = H.groundAt(...D.at), open = () => { const q = env.hero()?.quests?.[D.quest]; return !!q && (!!q.out || D.steps.includes(q.step)); };
  return { *things() {
    if (Math.hypot(P.x - D.at[0], P.z - D.at[1]) > D.far + 1 || Math.abs(H.groundAt(P.x, P.z) - high) > 5) return; const yes = open();
    yield { x: D.at[0], z: D.at[1], up: D.up, far: D.far, text: yes ? D.open : D.shut, run() { if (!yes) { env.sfx('lockGroan', { volume: .4 }); env.toast(D.said); return; } import('../game/index.js').then(m => m.travel.road(D.zone, 'top')); } };
  } };
}
