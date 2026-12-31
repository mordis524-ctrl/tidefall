// NO WEAPONS IN TOWN: what the rule (js/places/calm.js) means for the hero of this game. Once a picture, after he has moved and before his body does.
import { CALM } from '../data/calm.js';
import { NEW } from '../data/newLooks.js';
import { peace, updatePeace } from '../places/calm.js';
import { swordless } from './swordless.js';          // TESSSWORD
import { G, heroModel, player, st, stage } from './index.js';

if (NEW[CALM.need]) { const s = document.createElement('style'); s.textContent = '#aQ,#aW,#aE,#aR{transition:opacity .3s,filter .3s,scale .1s}html.noWeapons :is(#aQ,#aW,#aE,#aR){opacity:.32;filter:grayscale(.85)}'; document.head.append(s); }
export function townCalm() {
  swordless();
  if (!NEW[CALM.need]) return; const p = player.position;
  if (updatePeace(p.x, p.z, !!G.hero) && peace.on) { st.target = null; st.hit = null; st.spin = 0; G.open?.fight.breakOff(); G.open?.fight.letGo(); }          // whatever he was in the middle of ends at the door
  heroModel.bare = !!G.fists || peace.on && !stage.on;          // the Bag still shows what he carries
}
