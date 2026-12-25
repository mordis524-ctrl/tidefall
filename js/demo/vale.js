// DEMO: everything the demo adds to Bellwake Vale, in one place. js/bellwake/vale.js makes it when the switch `demo` is on.
//   env = what js/game/start.js hands the Vale, trip = js/bellwake/journey.js, land = its ground
import {createFinds} from './finds/index.js';
import {createPlaces} from './places/index.js';
import {book} from './book.js';
import {firm} from '../zones/bellwake.js';
export function createDemoVale(env,trip,land,told){
  // found(id, name, line, gift): the one way to say "you found something": saved on the hero, shown long enough to read, on the map from now on
  const found=(site)=>{const b=book(env.hero());if(b.found[site.id])return false;b.found[site.id]=1;env.save();env.game.G.demo?.found(site);
    if(site.gift)env.reward(site.gift,env.player.position.x,env.player.position.z);return true;};
  const has=id=>!!(env.hero()&&book(env.hero()).found[id]);
  const kit={...env,trip,land,found,has,firm},parts=[createFinds(kit),createPlaces(kit)];
  return {
    kit,told,
    update(t,dt){for(const p of parts)p.update(t,dt);},
    props:()=>parts.flatMap(p=>p.props?.()||[]),over:(x,z)=>parts.some(p=>p.over?.(x,z)),   // for bolts (js/game/systems.js)
    warm:()=>parts.flatMap(p=>p.warm?.()||[]),
    reset(){for(const p of parts)p.reset?.();},
    clickAt(p,e){return parts.some(x=>x.clickAt?.(p,e));},
    frame(cam){for(const p of parts)p.frame?.(cam);},restore(cam){for(const p of [...parts].reverse())p.restore?.(cam);},
    zoom(z){return parts.reduce((k,p)=>p.zoom?.(k)??k,z);},
    cull(cam,on){for(const p of parts)p.cull?.(cam,on);},watching:()=>parts.some(p=>p.watching?.()),
    sway(at,off){for(const p of parts)p.sway?.(at,off);},
    name(){return parts.map(p=>p.name?.()).find(Boolean);},   // where the hero is, when it is a place of the demo
    pins(){return parts.flatMap(p=>p.pins?.()||[]);}
  };
}
