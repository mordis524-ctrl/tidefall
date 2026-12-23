// Tidefall starts here. The game itself is in js/game/, one file per job; js/game/index.js lists them all.
// js/world.js waits for its zone file to download. It must be finished before the game files run, or they would start in the
// wrong order, so both are loaded here, one after the other, and not imported at the top like everything else.
await (await import('./lock.js')).door();   // LOCK: the password, before anything loads (js/lock.js, LOCKED)
// CO-OP (?coop): the lobby comes first, because the friend's browser has to build the host's rooms (js/coop/lobby.js).
if(new URLSearchParams(location.search).has('coop'))await (await import('./coop/lobby.js')).openLobby();
// ZONE TITLES: the name of the place goes up before the world is built (js/zoneTitle/zoneTitle.js).
{const {openEarly}=await import('./zoneTitle/zoneTitle.js'),{coop}=await import('./coop/state.js');await openEarly(coop.on?coop:null);}
const {ZONE}=await import('./world.js');
if(ZONE.map)ZONE.playMap=(await import('./runs/mapGame.js')).playMap;   // DUNGEON MAPS (&map=new): their rules, after the world is built
await import('./game/start.js');
