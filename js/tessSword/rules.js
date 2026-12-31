// TESS'S SWORD, the rules (switch `tessSword`): has his sword broken, does he have the new one, may he get another weapon. Pure, no page. Words, places, facts: js/data/tessSword.js.
//   fists(h)      his sword broke and Tess hasn't made the new one: bare hands, no skills
//   waiting(h)    no other weapon for him yet: chests stay shut, bosses' weapons wait (`hold`), the store has none. In the demo from the first step on, or he would have a spare one when his breaks
//   has(h, 'cut') a fact of FACTS
import { NEW } from '../data/newLooks.js';
import { CLASSES } from '../data/classes.js';
import { storyState } from '../story/facts.js';
import { FACTS } from '../data/tessSword.js';

export const ON = !!NEW.tessSword;
const swords = h => !!CLASSES[h?.cls || 'warrior']?.weapons?.includes('sword');
export const has = (h, k) => !!h?.story?.done?.[FACTS[k]];
export const mark = (h, k) => { storyState(h).done[FACTS[k]] = 1; };
export const fists = h => ON && !!h && has(h, 'broke') && !has(h, 'made');
export const waiting = h => ON && swords(h) && !has(h, 'made') && (has(h, 'broke') || !!NEW.evershore && !h.story?.done?.['hoist.gate']);
// a hero who comes to the village: one from before this story keeps what he has, whoever got past the beach some other way (a test link) has a broken sword too
export function settle(h) { if (!ON || !swords(h) || has(h, 'made') || has(h, 'broke') || !storyState(h).done['hoist.gate']) return; if (h.swords?.raid) { mark(h, 'made'); mark(h, 'cut'); } else mark(h, 'broke'); }
// a weapon he has earned but can't have yet: it is in his Bag as soon as Tess has made the sword (js/game/swordless.js)
export function hold(h, it) { if (it) (h.heldWeapons ??= []).push(it); }
