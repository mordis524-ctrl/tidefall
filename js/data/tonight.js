// THE NIGHT OF DEC 24: three switches. They stand in js/data/newLooks.js since 8 pm, those lines win and this file only passes NEW on. Import NEW from here in anything that asks for one of the three.
//   storyMode    a third difficulty, Story (numbers: TIERS in js/data/scaling.js)
//   dualWield    a real weapon in each hand (numbers: js/data/dualWield.js)
//   controller   play with a controller (buttons: js/data/controller.js)
// Try them: &new=storyMode,dualWield,controller on a game link.
import { NEW } from './newLooks.js';

const MINE = { storyMode: false, dualWield: false, controller: false };
const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), list = k => (P.get(k) || '').split(',');
for (const [k, v] of Object.entries(MINE)) if (!(k in NEW)) NEW[k] = (v || list('new').includes(k)) && !list('old').includes(k) && P.get('old') !== 'all';
export { NEW };
