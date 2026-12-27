// SHARED MOVES: the numbers of the attack for whoever is playing. js/openCamera/fight.js reads SWINGS and AIM (js/data/openCombat.js) with every swing, so they are set here
// when the hero or the weapon changes, always worked out from the Warrior's. He himself gets them back untouched.
//   const tune = createTune(O);   tune(style)        style: js/data/sharedMoves.js
import { AIM, BEAT, SWINGS } from '../data/openCombat.js';
import { CLASSES } from '../data/classes.js';
import { DUAL } from '../data/dualWield.js';
import { FAR } from '../data/sharedMoves.js';

const BASE = structuredClone(SWINGS), AIM0 = { ...AIM };
export function createTune({ G, st }) {
  let now = null;
  return style => {
    const cls = G.hero?.cls || 'warrior', two = !!st.two, L = st.leftK || 1, key = `${cls}|${style}|${two}|${L}`; if (key === now) return; now = key;
    for (const n in BASE) Object.assign(SWINGS[n], structuredClone(BASE[n])); Object.assign(AIM, AIM0); if (cls === 'warrior') return; const B = (CLASSES[cls] || CLASSES.warrior).basicAttack;
    if (style === 'blade') {          // the same three hits. A pair strikes right, left, both: here every hit is worth the middle of the three
      const S = DUAL.strike, k = BEAT / B.intervalSeconds * (two ? (S.right + S.left * L + S.both * (1 + L)) / 3 : 1), far = B.hitRangeM / CLASSES.warrior.basicAttack.hitRangeM; for (const n in BASE) { SWINGS[n].power *= k; SWINGS[n].reach *= far; }
    } else {
      for (const n in BASE) Object.assign(SWINGS[n], { long: B.intervalSeconds, hit: FAR.hit[style], power: 1, reach: -99/* the shot hits, not the hand */, step: 0, sound: 0, big: false });
      Object.assign(AIM, { range: B.rangeM, cone: FAR.cone, near: 2.5, lunge: 0 });
    }
  };
}
