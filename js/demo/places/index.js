// DEMO: the high place at the south edge, and the cave behind the waterfall (js/data/demo/high.js, cave.js).
import {createHills} from './hills.js';
import {createHigh} from './high.js';
import {createFall} from './fall.js';
import {createCave} from './cave.js';
export {HIGH_SPOT} from '../../data/demo/high.js';
export {COOK_SPOT} from '../../data/demo/cave.js';

export function createPlaces(kit){
  const t0=performance.now();
  const hills=createHills(kit),high=createHigh(kit,hills),fall=createFall(kit,()=>cave.enter()),cave=createCave(kit,hills,fall),parts=[high,fall,cave];
  performance.measure('demo places',{start:t0});
  return {
    update(t,dt){hills.update(dt);for(const p of parts)p.update(t,dt);},
    reset(){for(const p of parts)p.reset?.();},
    frame(cam){for(const p of parts)p.frame?.(cam);},
    restore(cam){for(const p of [...parts].reverse())p.restore?.(cam);},
    sway:(at,off)=>{fall.sway(at);high.sway(at,off);},
    cull:hills.cull,watching:()=>high.watching(),
    name:()=>parts.map(p=>p.name?.()).find(Boolean),
    pins:()=>parts.flatMap(p=>p.pins?.()||[]),
    zoom:k=>parts.reduce((z,p)=>p.zoom?.(z)??z,k)
  };
}
