// World builder: ground shape, collision, and building the current zone from its zone file using the world kit.
// The actual pieces live in js/kit.js; the layout lives in js/zones/*.js.
import { CREATOR } from './data/creator.js';   // CREATOR MODE is off
import {NEW} from './data/newLooks.js';import {DEMO} from './data/evershore.js';   // NEWVALE, EVERSHORE
import './data/tonightSwitches.js';   // the switches dangerMarks and duskGuardian
import * as THREE from 'three';
import { mapFor } from './data/mapWish.js';   // DUNGEON MAPS
// TRAVEL: hub lighting uses the existing shared lights.
import { scene, H, hemi, sun, sunDir } from './core.js';
import { preloadFoes } from './preloadFoes.js';
import { createViewCull } from './graphics/viewCull.js';   // SPEED: draw only what is on screen
import { buildZone, newZoneContext, boxUV } from './kit.js';
import { ICE_SHAPE } from './zones/iceCaverns.js';
// TRAVEL: the hilltop has a flat village green instead of a shoreline.
import { TOWN_SHAPE } from './zones/applebellGreen.js';
import { PRESETS, loadZone, copyOfPreset } from './zoneStore.js';
import { elsewhere } from './zones/lost.js';
import { open as landOpen } from './land/gate.js';   // LAND: only with the test link

// ================= ground shapes =================
const coastShore=x=>23+3.5*Math.sin(x*.07+.5)+1.5*Math.sin(x*.19+2);
function coastHeight(x,z){let h=0;const sz=coastShore(x);
  if(z>sz-4){const t=z-(sz-4);h=-Math.min(t*t*.06+t*.12,5);}
  h+=(Math.max(0,Math.abs(x)-38)*.3+Math.max(0,-z-34)*.3)*(1+.4*Math.sin(x*.13+z*.11));
  if(Math.max(Math.abs(x),Math.abs(z))>H+1)h+=.12*Math.sin(x*.35+z*.21)+.08*Math.sin(x*.9-z*.7);
  return h;}
// TRAVEL: town terrain, including in the creator.
const SHAPES={coast:{heightAt:coastHeight,shoreZ:coastShore},ice:{heightAt:ICE_SHAPE.heightAt,shoreZ:()=>999},town:{heightAt:TOWN_SHAPE.heightAt,shoreZ:()=>999}};
const waterOf=zone=>zone.waterY??-.35;

// ================= pick the zone =================
// ?zone=iceCaverns plays a built-in zone, ?zone=custom:<id> plays a zone made in the builder,
// ?edit=<id> or ?edit&zone=<preset> opens the builder (the builder builds the pieces itself).
const PARAMS=new URLSearchParams(location.search);
const TITLE=NEW.evershore&&!DEMO.zones[PARAMS.get('zone')];   // EVERSHORE: only its own places can be opened. Anything else is the title, in front of an empty shore
const EDIT=CREATOR&&PARAMS.has('edit');
// FINAL BOSSES: until his own room is built, a final boss tries his fight in the courtyard of his dungeon (?bossTest=<id>).
// One line per boss: the zone, and the pieces that stand in his way there ('*' = only near the middle).
const TEST_ROOMS={hush:['iceCaverns','iceArena','iceLantern*','frozenLantern*','crystalCluster*'],tollkeeper:['drownedKeep','keepFallenColumn','runeDais','harborLantern*','tidePool*']};
TEST_ROOMS.lighthouseCrab=['drownedKeep','keepFallenColumn','runeDais','harborLantern*','tidePool*'];   // LIGHTHOUSE CRAB: with ?zone= and for the bots
// a round floor of its own, and nothing of the zone's inside of it
const ROUND={unfinished:{r:16.2,keep:['caldera','motes','basaltRim','lavaFall']}};
TEST_ROOMS.unfinished=['emberDepths','forgeArch','brassPipes','crucible'];
const roundRoom=(id,z)=>{const R=ROUND[id];if(!R)return z;const alone=PARAMS.has('bossTest');   // alone = his test link: no way to other rooms
  return{...z,walk:Array.from({length:28},(_,i)=>[+(Math.sin(i/28*6.2832)*R.r).toFixed(2),+(Math.cos(i/28*6.2832)*R.r).toFixed(2)]),...(alone?{walkMore:undefined}:{}),playerStart:[0,8],bossSpawn:[0,-7.5],
    pieces:z.pieces.filter(p=>R.keep.includes(p.type)||(!/^run/i.test(p.type)||!alone)&&(p.x===undefined||Math.hypot(p.x,p.z)>R.r+1.5&&(!alone||Math.hypot(p.x,p.z)<34)))};};
const testRoom=id=>{const [zone,...drop]=TEST_ROOMS[id],z=roundRoom(id,PRESETS[zone]);return{...z,boss:id,pieces:z.pieces.filter(p=>!drop.includes(p.type)&&!(drop.includes(p.type+'*')&&Math.hypot(p.x,p.z)<11))};};
function pickZone(){
  const zp=PARAMS.get('zone')||'';
  if(EDIT){const id=PARAMS.get('edit');return (id&&loadZone(id))||copyOfPreset(PRESETS[zp]?zp:'drownedKeep');}
  // BOSS TEST MODE: ?bossTest=iceTroll opens the zone that boss lives in (unless ?zone= picks one).
  if(!zp&&TEST_ROOMS[PARAMS.get('bossTest')])return testRoom(PARAMS.get('bossTest'));
  if(!zp&&PARAMS.get('bossTest')){const z=Object.values(PRESETS).find(p=>p.boss===PARAMS.get('bossTest'));if(z)return z;}
  if(CREATOR&&zp.startsWith('custom:')){const z=loadZone(zp.slice(7));if(z)return z;}
  return PRESETS[zp]||(zp?PRESETS.applebellGreen:null)||PRESETS.drownedKeep;   // zp = a name nobody knows, from a saved hero or two players: the town
}
const VESPER=!EDIT&&PARAMS.get('bossTest')==='vesperlock'&&!PARAMS.get('zone');   // VESPERLOCK: his test link opens the Vale at his door
const DUSK=!EDIT&&PARAMS.get('bossTest')==='orren'&&!PARAMS.get('zone');   // THE GUARDIAN: his test link opens the Vale in the castle court
const CRAB=!EDIT&&PARAMS.get('bossTest')==='lighthouseCrab'&&!PARAMS.get('zone');   // LIGHTHOUSE CRAB: his test link opens a beach at night
const NEW_LAND=PARAMS.get('zone')==='newBellwake'&&NEW.newBellwake;   // NEWVALE: the redesigned Bellwake Vale, only with its switch
// A PLACE THAT ISN'T OPEN: never the old Keep by accident (js/zones/lost.js)
{const zp=PARAMS.get('zone'),known=!!PRESETS[zp]||zp==='bellwake'||zp==='bloomland'||zp==='custom'||!!zp?.startsWith('custom:')||NEW_LAND||landOpen||!!NEW.homeIsland&&zp==='homeIsland'||!!NEW.fireIsland&&/^fire(Island|Foot)$/.test(zp||'')||!!NEW.hoist&&zp==='hoist'||!!NEW.soulDemo&&zp==='soulArena',
  to=TITLE?null:elsewhere(PARAMS,known);if(to){location.replace(location.pathname+to);await new Promise(()=>{});}}
let ZONE=TITLE?(await import('./evershore/titleZone.js')).titleZone:!EDIT&&NEW.soulDemo&&PARAMS.get('zone')==='soulArena'?(await import('./zones/soulArena.js')).SOUL_ARENA /* SOULDEMO: docs/SOUL_DEMO.md */:CRAB?(await import('./zones/crabBeach.js')).CRAB_BEACH:DUSK?{...(await import('./zones/bellwake.js')).vale,boss:'orren',bossSpawn:[49,-98.3]}:VESPER?{...(await import('./zones/bellwake.js')).vale,boss:'vesperlock',bossSpawn:[64,-64.5]}:!EDIT&&PARAMS.get('zone')==='bellwake' ? (await import('./zones/bellwake.js')).vale : !EDIT&&PARAMS.get('zone')==='bloomland' ? (await import('./zones/bloomland.js')).bloomland /* BLOOM: js/zones/bloomland.js */: !EDIT&&NEW_LAND?(await import('./zones/newBellwake.js')).newBellwake /* NEWVALE: docs/NEWBELLWAKE.md */: !EDIT&&NEW.homeIsland&&PARAMS.get('zone')==='homeIsland'?(await import('./zones/homeIsland.js')).homeIsland /* HOMEISLAND: docs/NORTHLAND.md */: !EDIT&&NEW.fireIsland&&/^fire(Island|Foot)$/.test(PARAMS.get('zone')||'')?(await import('./zones/fireIsland.js')).fireZone(PARAMS.get('zone')) /* FIREISLAND: docs/FIREISLAND.md */: !EDIT&&NEW.hoist&&PARAMS.get('zone')==='hoist'?(await import('./zones/hoist.js')).hoist /* HOIST: docs/HOIST.md */: !EDIT&&landOpen ? (await import('./zones/redmoon.js')).redmoon /* LAND: */ : pickZone(); // OPENWORLD: saved arrivals, Continue and quick play
// DUNGEON MAPS: &map=new = this dungeon as a real map (js/zones/maps/). Without it nothing of it is loaded.
if(!EDIT&&mapFor(ZONE.id)&&ZONE.run&&!['boss','bossTest','wave','lab','grip','pose'].some(k=>PARAMS.has(k)))ZONE=(await import('./zones/maps/index.js')).mapZone(ZONE,mapFor(ZONE.id))||ZONE;
if(!EDIT)preloadFoes(ZONE);   // SPEED: the enemies download while the world is being built
// TRAVEL: warm, welcoming town light; the combat lighting stays unchanged.
if(ZONE.kind==='town'){hemi.color.set('#fff3da');hemi.groundColor.set('#9585b5');hemi.intensity=1.42;sun.color.set('#ffda99');sun.intensity=2.24;scene.fog.color.set('#e9bbba');}
// CAVE: a zone with a walk polygon is flat ground (height 0) inside it and off-limits outside.
function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;}
// RUNS: a dungeon-run zone adds more floor polygons (rooms and corridors) in ZONE.walkMore; walkable = inside any of them.
const WALKS=ZONE.walk?[ZONE.walk,...(ZONE.walkMore||[])]:null;
SHAPES.cave={heightAt:(x,z)=>WALKS&&WALKS.some(P=>inPoly(x,z,P))?0:-1,shoreZ:()=>999};
// EDGE DISTANCE: how far a point is from the nearest edge of the walk polygon (Infinity when the zone has none). Enemies use it to keep off the banks.
// RUNS: with several floor polygons, the distance inside the floor is the largest distance among the polygons the point is in.
function edgeDist(x,z){if(!ZONE.walkMore||!WALKS)return edgeDist1(x,z,ZONE.walk);let best=-1,out=Infinity;for(const P of WALKS){const d=edgeDist1(x,z,P);if(inPoly(x,z,P))best=Math.max(best,d);else out=Math.min(out,d);}return best>=0?best:out;}
function edgeDist1(x,z,P){if(!P)return Infinity;let m=Infinity;for(let i=0,j=P.length-1;i<P.length;j=i++){const ax=P[j][0],az=P[j][1],bx=P[i][0],bz=P[i][1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l?((x-ax)*dx+(z-az)*dz)/l:0;t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<m)m=d;}return m;}
if(ZONE.openVale) SHAPES.bellwake={heightAt:()=>0,shoreZ:()=>999}; // OPENWORLD: shallow ford
if(ZONE.floorAt) SHAPES.island={heightAt:ZONE.floorAt,shoreZ:()=>999}; // ISLAND: js/island/shape.js
const WATER_Y=waterOf(ZONE);
const SHAPE=SHAPES[ZONE.shape]||SHAPES.coast;
// LEVEL SIZE: a bigger level stretches the ground shape sideways (hills keep their height).
const K=ZONE.scale||1;
// RUNS (Dec 20): a run in an open zone (no walk polygon: Drowned Keep, Ice Caverns) lays its rooms and corridors over the
// zone's own ground: inside them the ground is flat (height 0), the sea stays sea around them, and raised ground (the ice
// shelf) is carved into canyon walls that rise with the distance from the path (ZONE.runWall = rise per metre).
const RUN_POLYS=!ZONE.walk&&ZONE.walkMore||null;
function runHeight(x,z,h){if(!RUN_POLYS)return h;let d=Infinity;for(const P of RUN_POLYS){if(inPoly(x,z,P))return 0;if(h>0)d=Math.min(d,edgeDist1(x,z,P));}
  return h>0?Math.min(h,d*(ZONE.runWall||.8)):h;}
const heightAt=(x,z)=>runHeight(x,z,SHAPE.heightAt(x/K,z/K)),shoreZ=x=>SHAPE.shoreZ(x/K)*K;
const BASE={scene,heightAt,shoreZ,waterY:WATER_Y};
const built=EDIT?newZoneContext(ZONE,BASE):buildZone(ZONE,BASE);
if(!EDIT&&!ZONE.openVale&&!ZONE.deep/* NEWKEEP */&&!PARAMS.has('nocull')){let low=0;for(let x=-70;x<=70;x+=2)for(let z=-70;z<=70;z+=2)low=Math.min(low,heightAt(x,z));createViewCull(scene,sunDir,low-.5);}   // SPEED: the open world has its own (js/bellwake/)
const {boxes,circles,rubbleSpots}=built;
const {torches,banners,lanterns}=built.anim;
const hd=built.handles;
// Animated things the game loop moves. Fallbacks keep the game running in zones that don't have them.
const driftPetals=hd.driftPetals||(()=>{});
const rune=hd.rune||new THREE.Group(),runeLight=hd.runeLight||new THREE.PointLight();
const DOCK=hd.dock||{x0:0,x1:0,z0:0,z1:0};
const wreck=hd.wreck||new THREE.Group(),sail=hd.sail;
const water=hd.water,waterGeo=hd.waterGeo,wBase=hd.wBase;
const MOTES=hd.MOTES||0,moteGeo=hd.moteGeo,motePos=hd.motePos,moteSeed=hd.moteSeed,motes=hd.motes;
// Other animated zone pieces register a function in handles (for example the ice zone's snowfall).
const tickers=Object.entries(hd).filter(([k,v])=>typeof v==='function'&&k!=='driftPetals').map(([,v])=>v);
function zoneTick(t){for(const f of tickers)f(t);}

// ================= collision helpers =================
function onDock(x,z){return x>DOCK.x0&&x<DOCK.x1&&z>DOCK.z0&&z<DOCK.z1;}
// LEVEL WALLS (Dec 21): a zone with a run is walkable ONLY on its floors: every run room and corridor (ZONE.walkMore)
// plus the boss arena (ARENA: the zone's walk polygon, else ZONE.arena, else the square inside its walls, +/- size).
// Ice slopes, beaches, sea cliffs and the grass outside the keep are all off-limits, for the hero, enemies, minions,
// dashes, leaps and knockbacks alike (they all ask walkable). Rooms added to js/data/runs.js later are covered by this
// automatically, since the floor polygons come from the run layout. The builder (EDIT) keeps the old open rule.
const ARENA=ZONE.walk||ZONE.arena||(s=>[[-s,-s],[s,-s],[s,s],[-s,s]])((ZONE.size||H)*K);
const FENCE=!EDIT&&ZONE.run&&ZONE.walkMore?[ARENA,...ZONE.walkMore]:null;
const onFloor=(x,z)=>FENCE.some(P=>inPoly(x,z,P));
// TRAVEL: keep the town inside the landscaped hilltop.
function walkable(x,z,fx,fz,foe){if(ZONE.deep)return ZONE.deep.walk(x,z,fx,fz,foe);/* NEWKEEP: floors above each other */if(ZONE.openVale)return ZONE.openVale(x,z,fx,fz,foe);/* LAND: fx, fz = where a step on foot starts */ // OPENWORLD: outer reef
  if(ZONE.stand)return ZONE.stand(x,z);   // ISLAND: its own shore, rocks and dock
  if(ZONE.kind==='town'&&(Math.abs(x)>ZONE.size||Math.abs(z)>25*K))return false;if(Math.abs(x)>55*K||z<-55*K||z>200*K)return false;
  if(FENCE&&!onFloor(x,z))return false;
  return onDock(x,z)||heightAt(x,z)>-.45;}
function collide(p,r){for(const b of boxes){const cx=Math.max(b.x0,Math.min(p.x,b.x1)),cz=Math.max(b.z0,Math.min(p.z,b.z1));const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d<r){if(d<1e-4){const pen=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z];const k=pen.indexOf(Math.min(...pen));if(k===0)p.x=b.x0-r;else if(k===1)p.x=b.x1+r;else if(k===2)p.z=b.z0-r;else p.z=b.z1+r;}
      else{p.x=cx+dx/d*r;p.z=cz+dz/d*r;}}}
  for(const c of circles){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>1e-4){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m;}}ZONE.push?.(p,r);/* LAND: cliffs and houses */}
// Raised stones a boss room brings along (js/boss/tollProps.js): { x, z, r, h, edge } lifts whoever stands there, over a short slope at its rim
const raised=[];
const lifted=(x,z)=>{let y=0;for(const s of raised){const d=s.r-Math.hypot(x-s.x,z-s.z);if(d>0)y=Math.max(y,s.h*Math.min(1,d/s.edge));}return y;};
const floorY=(x,z)=>onDock(x,z)?.4:Math.max(heightAt(x,z),WATER_Y-.05)+.02;   // the floor itself, under the raised stones
const groundY=(x,z)=>floorY(x,z)+(raised.length?lifted(x,z):0);

export {raised,lifted,ARENA,ZONE,EDIT,BASE,zoneTick,shoreZ,heightAt,WATER_Y,boxes,circles,boxUV,rubbleSpots,driftPetals,rune,runeLight,lanterns,torches,banners,DOCK,wreck,sail,waterGeo,wBase,water,MOTES,moteGeo,motePos,moteSeed,motes,onDock,walkable,collide,groundY,floorY,edgeDist};
