// Tidefall starts here. The game itself is in js/game/, one file per job; js/game/index.js lists them all.
// js/world.js waits for its zone file to download. It must be finished before the game files run, or they would start in the
// wrong order, so both are loaded here, one after the other, and not imported at the top like everything else.
import { models, place, step } from './ui/loading.js';   // the loading screen: first, and small
await (await import('./lock.js')).door();   // LOCK: the password, before anything loads (js/lock.js, LOCKED)
await globalThis.tfStyles;   // index.html: every css file is here
if((await import('./data/tonight.js')).NEW.controller)await import('./controls/padRun.js');   // CONTROLLER: before the lobby, so that has it too
// CO-OP (?coop): the lobby comes first, because the friend's browser has to build the host's rooms (js/coop/lobby.js).
if(new URLSearchParams(location.search).has('coop'))await (await import('./coop/lobby.js')).openLobby();
// ZONE TITLES: the name of the place goes up before the world is built (js/zoneTitle/zoneTitle.js).
{const {openEarly}=await import('./zoneTitle/zoneTitle.js'),{coop}=await import('./coop/state.js');await openEarly(coop.on?coop:null);}
const {ZONE}=await import('./world.js');
place(ZONE.name);step('world');(await import('three')).DefaultLoadingManager.onProgress=(_,done,all)=>models(done/all);   // every model and picture that arrives moves the bar
if(ZONE.map)ZONE.playMap=(await import('./runs/mapGame.js')).playMap;   // DUNGEON MAPS (&map=new): their rules, after the world is built
await new Promise(done=>setTimeout(done));   // the bar gets a picture in between
await import('./game/start.js');
