import { brook, bridges, roads, posts, region, regions, dist, camps, mouth, secret, den, kites, inside } from '../zones/bellwake.js';
import { square } from '../bellwake/story.js';
import { encounters } from '../bellwake/events.js';
import { court, avenue } from '../data/larkglass.js';
import { finds } from '../data/valeFinds.js';
import { giants, giantRules } from '../data/valeGiants.js';
import { NEW } from '../data/newLooks.js';
import { DOORS, lit } from '../data/bellwakeDoors.js';
import { districts, ink, valeSites as sites } from '../data/worldMap.js';

const guards=camps.filter(c=>c.title);
const terrain={roads:[...roads,...avenue],brook,bridges,inside,tints:(x,z)=>regions[region(x,z)]};

export function chart({atlas,player,hud,enemies},trip){
  if(!atlas)return ()=>{};
  const s=trip.state;
  const location=()=>s.away?s.away:s.cave?mouth:[player.position.x,player.position.z];
  function survey(hero,log){
    const [x,z]=location(), m=log.marks;
    const pins=[];
    function add(at,name,icon,color,extra={}){
      pins.push({at,name,icon,color,...extra});
    }
    // Revisit markers belong to the map. Only this trip can light a bell or pay its reward.
    posts.forEach(([a,b,name],i)=>{
      if(s.known.has(i)){
        m['post'+i]=true;
        add([a,b],name,'bell',ink.gold,{bell:i,here:i===s.near});
      }else if(m['post'+i])add([a,b],name,'bell',ink.wall,{detail:'Visit to relight',small:true});
    });
    for(const d of DOORS){
      const on=lit(hero,d.id);
      if(on||log.seen(d.at))add(d.at,d.name,d.icon,d.light,{detail:on?'Door · Lamp lit':'Dungeon door'});
    }
    for(const g of giants){
      const foe=enemies.find(e=>!e.dead&&e.def.name===g.name);
      if(foe&&dist(x,z,[foe.g.position.x,foe.g.position.z])<giantRules.notice)m[g.id]=true;
      const wins=hero.worldBosses?.[g.id];
      if(wins)add([g.at[0],g.at[1]+giantRules.marker],g.name,'wing',ink.mint,{detail:'Memorial · '+wins+' won'});
      else if(m[g.id]&&!atlas.marks/* MARKS: his seal instead */)add(g.at,g.name,'skull',ink.rose,{detail:'World boss · Lv '+g.level});
    }
    if(log.seen(square))add(square,sites.village,'flower',ink.blossom);
    if(log.seen(court))add(court,sites.castle,'iceCrown',ink.text);
    if(log.seen(den)&&!s.won)add(den,sites.boss,'skull',ink.rose);
    if(s.cave&&!s.away)m.vault=true;
    if(m.vault)add(mouth,sites.vault,'echo',ink.dusk);
    if(s.found)m.hoard=true;
    if(m.hoard)add(secret,sites.hoard,'chest',ink.gold,{small:true});
    for(const f of finds){
      if(s.finds.has(f.id))m[f.id]=true;
      if(m[f.id])add(f.at,f.name,'gem',ink.mint,{small:true});
    }
    for(const i of s.freed)m['kite'+i]=true;
    kites.forEach(({end,name},i)=>{if(m['kite'+i])add(end,name,'diamond',ink.blossom,{small:true});});
    for(const c of camps){
      const at=[c.x,c.z];
      // Unnamed camps are local threats, not entries in the landmark list.
      if(s.claimed.has(c.id)||dist(...at,[0,0])>atlas.zone.size||!log.seen(at))continue;
      if(c.title||dist(x,z,at)<atlas.spec.sight)
        add(at,c.title||'Camp','sword',ink.rose,{minor:!c.title,detail:c.title?'Guard bell':''});
    }
    for(const p of trip.demo?.pins()||[])add(p.at,p.name,p.icon||'gem',p.color||ink.mint,{small:true,...p.extra});   // DEMO
    const e=s.event;
    if(e)add([e.x,e.z],encounters[e.kind].name,'sparkle',ink.gold);
    return pins;
  }
  let label;
  function place(){
    const [x,z]=location(),town=dist(x,z,square)<sites.villageRange;
    const name=trip.demo?.name()||(s.cave?sites.vault:dist(x,z,court)<sites.castleRange?sites.castle:town?sites.village:
      s.near>=0?posts[s.near][2]:districts[region(x,z)]);   // DEMO: its places have names
    return {town,name};
  }
  function status(){
    const {town,name}=place(),q=s.story,e=s.event;
    if(e){
      const def=encounters[e.kind];
      const task=e.kind==='sunskip'?'Catch the ray · '+e.count+'/'+def.catches:
        'Hold the bell · '+(e.pack?e.wave:e.wave+1)+'/'+def.waves.length;
      return [def.name+' · '+Math.max(0,Math.ceil(e.end-s.time))+'s',task];
    }
    const hint=s.crossing?'Calling the bell…':s.active&&!s.shut?'Stay inside the crown':s.away?s.hint||'':s.cave?'South arch to return':
      town&&!s.won?(q.pack?'Defeat the bailiffs':q.ending?'Else is free':q.free?'Return to Else':
        q.read.size>=2&&q.met.size===3?'Ring with Nim':'Talk '+q.met.size+'/3 · Clues '+Math.min(q.read.size,2)+'/2'):
      s.near>=0&&s.known.size>1?'Click a lit bell to travel':NEW.demo&&!s.won?(s.bells===guards.length?'Something sings in the north':''):   // DEMO: no numbers before anybody told him what a guard bell is
      s.won?'The Vale sings again':
      s.bells===guards.length?'Orison waits north':'Guard bells · '+s.bells+' / '+guards.length;
    return [name,hint];
  }
  atlas.vale={terrain,location,survey,status,visit:trip.visit,atBell:()=>s.near>=0&&s.known.size>1};
  return ()=>{
    const next=s.won?'Cleared':s.active&&!s.shut?sites.boss:place().name;
    if(next!==label)hud(label=next);
  };
}
