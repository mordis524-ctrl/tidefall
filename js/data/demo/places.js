// DEMO: where the demo's own things stand in Bellwake Vale, and the ground it adds. Data and pure rules only: the ground worker, the map and
// the bots may read it too. Trees and flowers keep out of `clearings` (js/bellwake/vale.js); `more(x,z)` = ground outside the round Vale.
import {CAVE_GROUND} from './cave.js';
import {HIGH_GROUND} from './high.js';
import {FINDS} from './finds.js';
import {CLEAR} from './stories/spots.js';   // the three short stories
// the Bosun's party needs room, and nothing between it and the camera
const PARTY=[];for(let x=68;x<=104;x+=4)for(let z=42;z<=74;z+=4)if(Math.hypot(x-86,(z-57)*1.05)<19)PARTY.push([x,z]);
export const clearings=[...FINDS.flatMap(f=>[f.at,...(f.clear||[])]),...(CAVE_GROUND.clear||[]),...(HIGH_GROUND.clear||[]),
  [-5,83],[-6,86],[-10,82.5],[19,79],[86,52],[-9.5,94],[-9.5,98],[-13,95],[-32,50],[-31,46],[-33,54],[-28,50],[-28,46],[-36,52],...PARTY,...CLEAR];                                       // the thread: the first camp, the Knocker, the Bosun's party
export const more=(x,z)=>CAVE_GROUND.inside(x,z)||HIGH_GROUND.inside(x,z);
// may somebody stand there? undefined = the Vale decides
export const rule=(x,z)=>HIGH_GROUND.stand(x,z)??CAVE_GROUND.stand?.(x,z);
