// Tidefall starts here. The game itself is in js/game/, one file per job; js/game/index.js lists them all.
// js/world.js waits for its zone file to download. It must be finished before the game files run, or they would start in the
// wrong order, so both are loaded here, one after the other, and not imported at the top like everything else.
// CO-OP (?coop): the lobby comes first, because the friend's browser has to build the host's rooms (js/coop/lobby.js).
if(new URLSearchParams(location.search).has('coop'))await (await import('./coop/lobby.js')).openLobby();
await import('./world.js');
await import('./game/start.js');
