// Tidefall starts here. The game itself is in js/game/, one file per job; js/game/index.js lists them all.
// js/world.js waits for its zone file to download. It must be finished before the game files run, or they would start in the
// wrong order, so the game is loaded after it and not imported at the top like everything else.
import './world.js';
await import('./game/start.js');
