// THE TOWER NOBODY FINISHED: everyone who climbs it adds one stone. Eight floors and the foot are written, as data: no code yet.
// floors.js = the rules of each floor in plain words · rooms.js = what stands where, in one round room · talk.js and party.js = what's said · says.js = what the five in the Honest Room call out · people.js = who they are
// Check: node tools/quests/spoken.mjs
import {TALK} from './talk.js';
import {PARTY} from './party.js';
export {FLOORS} from './floors.js';
export {ROOM,ROOMS,TRAY,TRAY_FOES} from './rooms.js';
export {PEOPLE} from './people.js';
export {MURMURS} from './party.js';
export {FIGHTERS,HECKLES,SAYS} from './says.js';
export const SCENES=[...TALK,...PARTY];
// Everybody of the tower for the land's list of people (js/land/story.js). Mrs. Sill sits at the foot, the others wait in the room until their floor calls them.
import {PEOPLE as ALL} from './people.js';
import {AT} from '../quests/redmoon/places.js';
import {inside} from '../land/redmoonRooms.js';
export const towerPeople=()=>ALL.map(p=>({...p,at:p.floor?inside('tower','in').slice(0,2):AT.sill,face:p.floor?0:.35,head:HEADS[p.id]}));
const HEADS={bristle:.62,brack:2.7,nettle:.85,crumb:.9,fidget:.85,flitter:2.6,harold:3.3,clack:1.2,ledge:1.6,anatole:1,no:2.6,plumb:5.4};     // where a mouth is, for the talk and its camera
export const DRESS={
  sill:{wear:[['cardigan','#3f9a96','#fff1e0'],['bun','#e8e4dc'],['glasses','#7a4a2c'],'tallyBook'],build:[.93,1.04,1.05],idle:.7},
  alden:{wear:[['cap','#8a6a3c'],['beard','#e6e2da'],['cardigan','#d9a340','#5a3a28']],build:[1,1.06,1.02],idle:.5,poses:[{pose:'sit',y:.52}]},
  plumb:{wear:[['glasses','#e0a530'],['bowTie','#fff6e8']],build:[1.06,.94,1.04],idle:.6,poses:[{pose:'sit',y:4.42}]}
};
