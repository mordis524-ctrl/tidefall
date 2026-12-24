// DEMO: all people, quests and talks of the demo in one book. js/demo/index.js gives each land its own part of it.
import {PEOPLE} from './people.js';
import {QUESTS,SCENES} from './thread.js';
import {STORIES} from './stories/index.js';
export const BOOK={people:[...PEOPLE,...STORIES.PEOPLE],quests:[...QUESTS,...STORIES.QUESTS],scenes:[...SCENES,...STORIES.SCENES]};
// The part of a land. Steps that happen somewhere else lead to the way there: `exits` = {land: [x,z]} for the land he is in.
export function bookOf(zone,exits,keys=k=>k){
  const people=BOOK.people.filter(p=>p.zone===zone),home=new Map(BOOK.people.map(p=>[p.id,p.zone]));
  const text=t=>typeof t==='string'?t.replace(/\{key:(\w)\}/g,(_,k)=>keys(k)):Array.isArray(t)?t.map(x=>({...x,text:text(x.text)})):t;
  const quests=BOOK.quests.map(q=>({...q,steps:Object.fromEntries(Object.entries(q.steps).map(([k,s])=>{
    const land=s.zone||(typeof s.at==='string'?home.get(s.at):null)||q.land;
    if(land===zone){const {lead,...here}=s;return [k,{...here,note:text(s.note)}];}
    const {at,talk,fight,...far}=s;return [k,{...far,note:text(s.note),lead:zone===s.zone?undefined:(s.lead&&zone==='bellwake'&&land==='drownedKeep'?s.lead:exits[land])||undefined,away:land}];
  }))}));
  return {people,quests,scenes:BOOK.scenes.map(s=>({...s,lines:s.lines.map(l=>({...l,text:text(l.text)}))}))};
}
