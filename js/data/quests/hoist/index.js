// Every story of Hoist. One file per story: welcome.js (the big one), joan.js, mill.js, wood.js, vote.js. Who tells them: js/data/town/hoist.js and js/data/town/halfstorm.js.
import * as welcome from './welcome.js'; import * as joan from './joan.js'; import * as mill from './mill.js'; import * as wood from './wood.js'; import * as vote from './vote.js';
const ALL = [welcome, joan, mill, wood, vote];
export const QUESTS = ALL.flatMap(m => m.QUESTS), SCENES = ALL.flatMap(m => m.SCENES);
