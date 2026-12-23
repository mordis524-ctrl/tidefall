// The dice for rare events. Pure rules, no screen: tools/check-strange.mjs rolls them 100,000 times.
import {ODDS,THINGS} from '../data/strangeThings.js';

// seen = { id: how often } on the hero. able(id) = can this one happen right now? Returns an id, or null for a common event.
export function rollStrange(random,seen={},able=()=>true,things=THINGS,odds=ODDS){
  let r=random();
  for(const kind of ['once','rare','strange']){            // the rarest first
    if(r>=odds[kind]){r-=odds[kind];continue;}
    const list=Object.keys(things).filter(id=>things[id].kind===kind&&able(id));
    if(!list.length)return null;
    const fresh=list.filter(id=>!seen[id]),from=fresh.length?fresh:list;
    return from[Math.floor(random()*from.length)];
  }
  return null;
}
