// THE TOWER NOBODY FINISHED: everyone who climbs it adds one stone. Seven floors and the foot are written, as data: no code yet.
// floors.js = the rules of each floor in plain words · talk.js and party.js = what's said · says.js = what the five in the Honest Room call out · people.js = who they are
// Check: node tools/quests/spoken.mjs
import {TALK} from './talk.js';
import {PARTY} from './party.js';
export {FLOORS} from './floors.js';
export {PEOPLE} from './people.js';
export {MURMURS} from './party.js';
export {FIGHTERS,HECKLES,SAYS} from './says.js';
export const SCENES=[...TALK,...PARTY];
