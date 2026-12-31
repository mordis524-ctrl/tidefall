// Every story of Hoist. One file per story: welcome.js (the big one), joan.js, mill.js, wood.js, vote.js. Who tells them: js/data/town/hoist.js and js/data/town/halfstorm.js.
import * as evening from './welcome.js'; import * as joan from './joan.js'; import * as mill from './mill.js'; import * as wood from './wood.js'; import * as vote from './vote.js';
import { withSword } from './sword.js'; import { NEW } from '../../newLooks.js';   // TESSSWORD: the first night with a broken sword
const welcome = NEW.tessSword ? withSword(evening) : evening;
const ALL = [welcome, joan, mill, wood, vote];
export const QUESTS = ALL.flatMap(m => m.QUESTS), SCENES = ALL.flatMap(m => m.SCENES);
