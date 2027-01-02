// Travel routing, arrival handoff, destination menu and portal proximity.
// EVERY TRIP IS location.replace, never assign or href: those put the old island into the browser's history, and Chrome keeps it there alive, 1.4 GB each (check: tools/speed/trips.mjs)
// The game passes its save/pause hooks; this module never owns hero combat state.
import * as THREE from 'three';
import { buildPiece, newZoneContext } from './kit.js';
import { loadHero, saveHero } from './save.js';
import { sfx } from './audio.js';
import { leave } from './ui/loading.js';
import { TIERS } from './data/scaling.js';   // SCALING: the Normal / Hard toggle
import { DEFAULT_TIER } from './data/scaling.js';
import { TIER_IDS, tierFor, tierUnlocked, anyTierUnlocked, scalingState } from './scaling.js';
import { drawTiers } from './ui/difficulty.js';   // STORY
import { icon as drawIcon } from './ui/icons.js';   // ICONS: each destination's drawn glyph

import { open as landOpen } from './land/gate.js';   // LAND:
import { boatHere, boatInLink } from './data/boat.js';   // ISLAND
import { carryScheme } from './controls/scheme.js';   // WASD:
import { NEW } from './data/newLooks.js'; import { DEMO } from './data/evershore.js';   // EVERSHORE: only its own places, on foot
import { coop } from './coop/state.js';import { createReady, wordsFor } from './ui/ready.js';   // READY: "Are you ready?"
import { COOP } from './data/coop.js';
import { VALE_ROUTE, DOORS, reachable } from './data/bellwakeDoors.js'; // OPENWORLD: one catalog for gates and travel

export const TOWN_ID='applebellGreen';
export const DESTINATIONS=NEW.evershore?Object.entries(DEMO.zones).map(([id,z])=>({id,...z})):[
  {id:TOWN_ID,name:'Applebell Green',line:'A welcoming village and a safe place to rest.',icon:'bell'},
  VALE_ROUTE,...DOORS, // OPENWORLD: lamps replace the old Captain gate
  {id:'startIsland',name:'The Island',line:'Home.',icon:'wheel',boat:true} // ISLAND: only Wendell's boat goes there, no portal shows it
  ,...(NEW.bloomland||new URLSearchParams(globalThis.location?.search||'').get('zone')==='bloomland'?[{id:'bloomland',name:'The Dandledown',line:'Behind the crags in the north-east of the Vale.',icon:'flower',pass:true}]:[]) // BLOOM: only on foot, no portal shows it
];
export const destinationOf=id=>DESTINATIONS.find(d=>d.id===id);
export const zoneForHero=h=>landOpen?'redmoon'/* LAND: only the test link leads there for now */:destinationOf(h?.zone)?.id||(NEW.evershore?DEMO.first:TOWN_ID);
export function isUnlocked(id,h){
  if(NEW.evershore)return false;   // EVERSHORE: no portal, no boat, no map: `road` below is the only way
  if(destinationOf(id)?.boat)return boatHere(h?.zone)||h?.zone===id;   // ISLAND
  if(destinationOf(id)?.pass)return true;   // BLOOM
  return id===TOWN_ID||id===VALE_ROUTE.id||reachable(h,id); // OPENWORLD: hero-specific
}
export function travelURL(id,heroId=null){
  const p=new URLSearchParams({zone:id});
  if(heroId)p.set('travel',heroId);else p.set('play','');
  {const m=new URLSearchParams(location.search).get('map');if(m)p.set('map',m);}   // DUNGEON MAPS: your own heroes may try the test link too
  if(!NEW.demo/* DEMO: his boat goes one way, to Applebell */&&boatInLink(new URLSearchParams(location.search).get('zone'),id))p.set('boat','1');   // ISLAND: he waits where he brought you
  {const q=new URLSearchParams(location.search);if(id==='bloomland'||q.get('zone')==='bloomland'){p.set('new',q.get('new')||'bloomland');if(!heroId&&q.has('lvl'))p.set('lvl',q.get('lvl'));if(!heroId&&q.has('cls'))p.set('cls',q.get('cls'));}}   // BLOOM: the test link stays on
  if(NEW.demo)p.set('demo','');   // DEMO
  if(NEW.evershore)p.set(DEMO.param,'');   // EVERSHORE
  if(NEW.opening&&!NEW.demo)p.set('opening','');   // OPENING
  if(NEW.demo&&NEW.opening)p.set('new','opening');
  if(NEW.demo&&new URLSearchParams(location.search).has('town'))p.set('town','');   // TOGETHER IN TOWN: the test link stays on
  if(NEW.demo&&new URLSearchParams(location.search).has('captain'))p.set('captain',new URLSearchParams(location.search).get('captain'));   // DEMO: a harder Captain to try
  {const q=new URLSearchParams(location.search);for(const k of ['new','old'])if(q.has(k))p.set(k,[...new Set([...(p.get(k)||'').split(','),...q.get(k).split(',')])].filter(Boolean).join(','));}   // a test link keeps its switches from the title into the game and through every portal
  carryScheme(p);   // WASD: a ?wasd test link stays on
  return '?'+p.toString();
}
// Use the saved ID, not the last-selected hero, and consume the arrival flag.
export function arrivingHero(params,zoneId){
  if(!params.has('travel'))return null;
  const url=new URL(location.href);url.searchParams.delete('travel');
  history.replaceState(null,'',url);
  const h=loadHero(params.get('travel'));
  return h&&zoneForHero(h)===zoneId?h:null;
}
// Hero creation and Continue/Choose Hero use the same route as a portal.
export function routeHero(h,zoneId){
  const dest=zoneForHero(h);
  if(dest===zoneId)return 'here';
  h.zone=dest;
  if(!saveHero(h))return 'failed';
  leave(destinationOf(dest)?.name);location.replace(travelURL(dest,h.id));return 'leaving';
}

const demo=()=>globalThis.tfDemo?.();   // DEMO: G.demo (js/demo/index.js)
export function createTravel({zone,base,circles,walkable,collide,groundY,player,hero,quickHero,saveTo,pause,unpause,stop,toast}){
  const $=id=>document.getElementById(id);
  const panel=$('travelPanel'),cards=$('travelCards');
  let open=false,leaving=false,armed=true,arena=null,arenaCtx=null,arenaPiece=null;
  const portals=()=>[...zone.pieces.filter(p=>p.type==='zonePortal'),...(arenaPiece&&opened?[arenaPiece]:[])];
  function close(){
    if(!open||leaving)return;open=false;panel.classList.remove('on');unpause();
  }
  $('travelCancel').onclick=close;
  addEventListener('keydown',e=>{
    if((open||leaving)&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
  },true);

  // A fixed-destination portal offers its route; the hub's choose portal has all routes.
  function status(dest,portal){ // OPENWORLD: current zone and unlit routes are omitted
    if(portal.destination!=='choose'&&dest.id!==portal.destination)return 'Choose at the town portal';
    return '';
  }
  function show(portal){
    if(open||leaving||asking?.on)return;const h=hero();if(!h)return;
    if(coop.gate){armed=false;coop.gate.ask(COOP.zone);return;}   // TOGETHER IN TOWN: both are asked, the Keep is the place for two
    stop();pause();open=true;armed=false;
    render(portal,h);
    panel.classList.add('on');(cards.querySelector('button:not(:disabled)')||$('travelCancel')).focus();
    sfx('uiOpen|pickup');
  }
  // SCALING: a small Normal / Hard row under the cards. The pick is saved on the hero (hero.scaling.tier); a zone
  // plays it only where it is unlocked (beat that zone's boss once), so each card says which tier you'd get there.
  function tierRow(portal,h){
    let row=$('travelTier');
    if(!row){row=document.createElement('div');row.id='travelTier';row.setAttribute('role','group');row.setAttribute('aria-label','Difficulty');cards.after(row);}
    if(NEW.storyMode){const s=scalingState(h);drawTiers(row,{hero:h,now:s.tier,pick(id){s.tier=id;sfx('uiClick|pickup');render(portal,h);}});return;}   // STORY
    row.replaceChildren();const lab=document.createElement('span');lab.textContent='Difficulty';row.append(lab);
    const s=scalingState(h);
    for(const id of TIER_IDS){const b=document.createElement('button');b.type='button';b.textContent=TIERS[id].name;
      const ok=TIERS[id].unlock==='always'||anyTierUnlocked(h,id);b.disabled=!ok;b.className=s.tier===id?'on':'';
      b.setAttribute('aria-pressed',s.tier===id);b.title=ok?TIERS[id].blurb||'':'Beat a zone\'s boss to unlock '+TIERS[id].name+' there';
      b.onclick=()=>{s.tier=id;sfx('uiClick|pickup');render(portal,h);};row.append(b);}
  }
  function render(portal,h){
    cards.replaceChildren();
    for(const dest of DESTINATIONS){
      if(dest.boat/* ISLAND */||dest.pass/* BLOOM */||!isUnlocked(dest.id,h)||dest.id===zone.id)continue;if(NEW.demo&&demo()&&!demo().allows(dest.id))continue;   // DEMO // OPENWORLD: list only discovered routes
      const reason=status(dest,portal),button=document.createElement('button');
      button.type='button';button.className='travelCard '+dest.id;
      button.disabled=!!reason;
      const icon=document.createElement('span');icon.className='travelIcon';icon.innerHTML=drawIcon(dest.icon);icon.setAttribute('aria-hidden','true');
      const text=document.createElement('span');text.className='travelText';
      const title=document.createElement('b');title.textContent=dest.name;
      const line=document.createElement('small');line.textContent=dest.line;
      const state=document.createElement('span');state.className='travelState';state.textContent=reason||'Unlocked · Travel'+tierNote(dest.id,h);
      text.append(title,line,state);button.append(icon,text);
      button.onclick=()=>enter(dest.id);cards.append(button);
    }
    tierRow(portal,h);
  }
  // SCALING: ' · Hard' when the card's zone plays above Normal, or why it doesn't.
  function tierNote(id,h){
    if(id===TOWN_ID||id===VALE_ROUTE.id&&tierFor(h,id)===DEFAULT_TIER)return ''; // OPENWORLD: no dungeon tier hint for the Vale
    const want=h.scaling?.tier||DEFAULT_TIER,got=tierFor(h,id);
    if(got!==DEFAULT_TIER)return ' · '+TIERS[got].name;
    return want!==DEFAULT_TIER&&!tierUnlocked(h,want,id)?' · '+TIERS[want].name+': beat its boss':'';
  }
  // READY: alone, a dungeon asks once before he goes in. false = he is not on his way (yet)
  let asking=null;
  function enter(id){
    if(!NEW.readyCheck||coop.on||!DOORS.some(d=>d.id===id)||leaving||!hero()||id===zone.id||!isUnlocked(id,hero())||NEW.demo&&demo()&&!demo().allows(id))return api.go(id);
    asking??=createReady({sfx});if(asking.on)return false;const dest=destinationOf(id),W=wordsFor(id,dest.name),was=open;
    stop();pause();if(was)panel.classList.remove('on');
    asking.show({title:W.title,text:W.alone,yes(){asking.close();if(!api.go(id)){open=false;unpause();}},no(){asking.close();if(was)panel.classList.add('on');else unpause();}});
    return false;
  }
  function go(id){
    if(leaving||!hero()||id===zone.id||!(destinationOf(id)?.boat?boatHere(zone.id):isUnlocked(id,hero())))return false;   // ISLAND
    if(NEW.demo&&demo()&&!demo().allows(id)){toast(demo().why(id));return false;}   // DEMO: doors that lead out of it say so
    // Save before starting the animation; a failed write leaves the player here.
    if(!quickHero()&&!saveTo(id)){toast('Could not save your hero. Travel cancelled.');return false;}
    leaving=true;stop();pause();panel.classList.remove('on');open=false;
    {const t=id===TOWN_ID||destinationOf(id).boat?DEFAULT_TIER:tierFor(hero(),id);leave(destinationOf(id).name+(t!==DEFAULT_TIER?', '+TIERS[t].name:''));}   // SCALING · LOADING SCREEN: comes back here and stays until the new place is ready
    sfx('pickup');dispatchEvent(new Event('tf-leave'));
    const url=travelURL(id,quickHero()?null:hero().id);
    setTimeout(()=>location.replace(url),650);
    return true;
  }
  // on foot out of a place, to an address of its own (NEWKEEP: through the big gate)
  function walkOut(name,url){
    if(leaving)return false;leaving=true;stop();pause();leave(name);dispatchEvent(new Event('tf-leave'));setTimeout(()=>location.replace(url),650);return true;
  }
  // EVERSHORE: a saved hero walks from one place into the next and comes out at a spot of its land (js/evershore/stand.js reads hero.arrive)
  function road(id,spot=null){
    const h=hero(),d=destinationOf(id);if(leaving||!h||!d||id===zone.id)return false;const was=h.arrive;h.arrive=spot;
    if(!saveTo(id)){h.arrive=was;toast('Could not save your hero.');return false;}
    leaving=true;stop();pause();leave(d.name);dispatchEvent(new Event('tf-leave'));setTimeout(()=>location.replace(travelURL(id,h.id)),650);return true;
  }
  function poll(){
    if(NEW.evershore)return;
    if(open||leaving||!hero()||asking?.on||coop.gate?.on)return;
    const p=player.position;
    const near=portals().find(q=>Math.hypot(p.x-q.x,p.z-q.z)<1.4*(q.scale||1)&&Math.abs(p.y-groundY(p.x,p.z))<1);
    if(!near){armed=true;return;}
    if(!armed)return;
    if(near.destination!=='choose'&&!destinationOf(near.destination)){armed=false;toast('This portal has no known destination.');return;}
    if($('win').style.display==='grid')return;
    show(near);
  }
  // The victory portal is built once when a boss zone loads, tiny and under the ground with its light at zero.
  // Building it at the moment the boss died caused a hitch: its new point light made the browser recompile every
  // lit material in the scene, plus new shapes, shaders and a painted label. Now opening it only moves it and switches it on.
  let opened=false,arenaLight=null,arenaRoot=null;
  function prepareArena(){
    if(arena)return;
    arenaPiece={type:'zonePortal',x:0,z:0,destination:TOWN_ID,label:'Applebell Green'};
    arena=new THREE.Group();base.scene.add(arena);
    arenaCtx=newZoneContext(zone,{...base,scene:arena,heightAt:()=>0});
    buildPiece(arenaCtx,arenaPiece);
    arenaRoot=arena.children[0];
    arena.traverse(o=>{if(o.isPointLight)arenaLight=o;});
    stash();
  }
  function stash(){
    // drawn every frame (so the GPU has it ready), but shrunk and buried below the start point
    opened=false;arenaPiece.x=arenaPiece.z=1e6;
    const [sx,sz]=zone.playerStart||[0,0];
    arenaRoot.position.set(sx,groundY(sx,sz)-3,sz);arenaRoot.scale.setScalar(.01);
    if(arenaLight)arenaLight.intensity=0;
  }
  if(zone.bossSpawn&&zone.kind!=='town')prepareArena();
  function addArena(x,z,quiet=false){   // quiet: DEMO, a portal that is simply there
    if(!arena)prepareArena();
    if(opened)return;
    // Offset from the boss's loot. Try several directions so columns/walls never
    // leave an inaccessible portal. The fixed fallback is the open central dais.
    const candidates=[[x+4,z],[x-4,z],[x,z+4],[x,z-4],[0,-7],[0,4]];
    const safe=([a,b])=>{
      if(zone.size&&(Math.abs(a)>zone.size-2.8||Math.abs(b)>zone.size-2.8))return false;
      if(Math.hypot(a-player.position.x,b-player.position.z)<2.5)return false;
      return [[0,0],[-1.7,0],[1.7,0],[0,1.7],[0,-1.7]].every(([dx,dz])=>{
        const q={x:a+dx,z:b+dz};if(!walkable(q.x,q.z))return false;
        const before={...q};collide(q,.55);return Math.hypot(q.x-before.x,q.z-before.z)<.04;
      });
    };
    // If scenery blocks every offset, open it right where the boss fell: that spot is always reachable.
    const [px,pz]=quiet?[x,z]:candidates.find(safe)||[x,z];
    arenaPiece.x=px;arenaPiece.z=pz;
    arenaRoot.position.set(px,groundY(px,pz)||0,pz);arenaRoot.scale.setScalar(1);
    // the plinth colliders were made at (0,0): move them to the portal
    for(const c of arenaCtx.circles){c.x0??=c.x;c.z0??=c.z;c.x=c.x0+px;c.z=c.z0+pz;if(!circles.includes(c))circles.push(c);}
    opened=true;
    if(!quiet)toast('A portal home to Applebell Green has opened.');
  }
  function reset(){
    armed=true;open=false;panel.classList.remove('on');
    if(!arena||!opened)return;
    for(const c of arenaCtx.circles){const i=circles.indexOf(c);if(i>=0)circles.splice(i,1);}
    stash();
  }
  function tick(t){if(arenaCtx&&opened)for(const f of Object.values(arenaCtx.handles))if(typeof f==='function')f(t);}
  // where the victory portal home stands (null until it opens): the boss chest keeps clear of it
  const arenaSpot=()=>opened&&arenaPiece?[arenaPiece.x,arenaPiece.z]:null;
  const api={poll,go,road,walkOut,enter,addArena,reset,tick,arenaSpot,get asking(){return asking?.on?asking:null;}};return api;
}
