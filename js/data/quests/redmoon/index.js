// THE QUESTS OF THE REDMOON COAST. One file per quest. Only this list is read by the engine (js/quests/).
// Written so far: main quest 1, two joining quests, four short stories. The rest is outlined in docs/design/redmoon-stories.md.
import * as steps from './steps.js';
import * as lights from './lights.js';
import * as knot from './knot.js';
import * as moor from './moor.js';
import * as until from './holdUntil.js';
import * as supper from './supper.js';
import * as when from './sayWhen.js';
import * as way from './wayDown.js';
import * as question from './aQuestion.js';
import * as absent from './absent.js';
import * as down from './stayDown.js';
import * as song from './loudestSong.js';
import * as axe from './handleHead.js';
import * as svt from './seventeen.js';
import * as third from './thirdFromTheLeft.js';
import * as missed from './nobodyMissesIt.js';
import * as rooster from './rooster.js';
import * as half from './halfStep.js';
import * as oil from './ownLight.js';
import * as duel from './dawnDuel.js';
import * as refunds from './refunds.js';
import * as wind from './wind.js';
import * as tobb from './smallForHisAge.js';
import * as lady from './ladyOfTheHouse.js';
const ALL=[steps,lights,knot,moor,until,supper,when,way,third,missed,question,absent,down,song,axe,svt,rooster,half,oil,duel,lady,refunds,wind,tobb];
export const QUESTS=ALL.map(m=>m.QUEST);
export const SCENES=ALL.flatMap(m=>m.SCENES);
// id -> the answers it can have and the scene that asks. Same shape as CHOICES in js/data/lines/index.js.
export const CHOICES=Object.assign({},...ALL.map(m=>m.CHOICES));
export {AT} from './places.js';
