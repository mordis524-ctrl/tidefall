// DEMO: where the demo's own things stand in Bellwake Vale, and the ground it adds. Data and pure rules only: the ground worker, the map and
// the bots may read it too. Trees and flowers keep out of `clearings` (js/bellwake/vale.js); `more(x,z)` = ground outside the round Vale.
import {CAVE_GROUND} from './cave.js';
import {HIGH_GROUND} from './high.js';
import {FINDS} from './finds.js';
import {CLEAR} from './stories/spots.js';   // the three short stories
export const clearings=[...FINDS.flatMap(f=>[f.at,...(f.clear||[])]),...(CAVE_GROUND.clear||[]),...(HIGH_GROUND.clear||[]),
  [-5,83],[19,79],[86,52],[-9.5,94],[-9.5,98],[-13,95],...CLEAR];                                       // the thread: the first camp, the Knocker, the Bosun's party
export const more=(x,z)=>CAVE_GROUND.inside(x,z)||HIGH_GROUND.inside(x,z);
// may somebody stand there? undefined = the Vale decides
export const rule=(x,z)=>HIGH_GROUND.stand(x,z)??CAVE_GROUND.stand?.(x,z);
