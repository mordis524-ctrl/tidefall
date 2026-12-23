// What a strange event may hand over: looks only (a dye), never power.
import {DYES} from '../data/dyes.js';
export {unlockDye} from '../looks/heroLooks.js';
export const dyeName=id=>DYES[id]?.name||id;
