// Dungeon runs: wires the room director in js/runs/ to the game, treasure-room loot.
import { say } from '../ui/say.js';   // SPEED
import { nameShown } from '../zoneTitle/zoneTitle.js';
import { $, R, camera, rng, scene } from '../core.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { ARENA, EDIT, ZONE, circles, groundY } from '../world.js';
import { ENEMIES } from '../data/enemies.js';
import { rollTidestone, stoneName } from '../data/tidestones.js';
import { giveStone } from '../stones/stoneRules.js';
import { chestGold, enemyLevel } from '../scaling.js';
import { ELITE_ROOM, RUNS } from '../data/runs.js';
import { NEW } from '../data/newLooks.js';
import { DEMO_ELITES } from '../data/demo/fights.js';
import { layoutRun } from '../runs/runLayout.js';
import { pickRun } from '../runs/runPicker.js';
import { createRunDirector } from '../runs/runDirector.js';
import { createRunLooks } from '../runs/runLooks.js';
import { coop } from '../coop/state.js';   // CO-OP
import * as game from './index.js';   // DUNGEON MAPS: handed to js/runs/mapGame.js
import { BOSS_TEST, G, bossScene, LAB, PARAMS, TIER, banner, bossType, burst, dropGold, dropPotion, elites, enemies, killEnemy, 
  makeEnemy, player, rares, ringFx, safeSpot, spawnBoss, st, toast } from './index.js';

// RUNS: a zone with a run (Ember Depths) plays its rooms instead of the endless waves; the director (js/runs/) owns the
// rules, main.js only lends it these hooks. ?wave=N, ?boss, ?bossTest and the Lab keep the old waves. ?room=3 starts in room 3, ?room=boss at the boss.
// SHUFFLE (Dec 21): the rooms come from the run's pool, picked by the zone's seed (js/runs/runPicker.js; the zone file used the same
// seed for its floors). ?seed=123 replays a layout; a zone saved from the builder before shuffling has no seed and plays the classic run.
const RUN_DEF=!ZONE.map&&!EDIT&&!LAB&&!BOSS_TEST&&!PARAMS.has('boss')&&!PARAMS.has('wave')&&!PARAMS.has('horde')/* HORDES */&&RUNS[ZONE.run]?pickRun(RUNS[ZONE.run],ZONE.runSeed??null):null;
export const START_ROOM=(()=>{const v=PARAMS.get('room');if(ZONE.map)return ZONE.startRoom(v);if(!RUN_DEF||!v)return 0;return v==='boss'?RUN_DEF.rooms.length-1:Math.max(0,(parseInt(v)||1)-1);})();
// SCALING: treasure-room gold follows the run's enemy level and tier (the last mob killed; no kill yet = the level a mob would spawn at)
export function runTreasure(L,x,z){const [g0,g1]=L.gold||[60,90],n=L.coins||10,foe=G.runFoe||{level:enemyLevel(st.lvl,ZONE.id),tier:TIER()},total=chestGold(R(g0,g1),foe.level,foe.tier,G.wave);   // SCALING: was x(1 + room x 10%) only
  for(let i=0;i<n;i++){const a=i/n*6.283,d=R(.5,1.7);dropGold(x+Math.cos(a)*d,z+Math.sin(a)*d,Math.max(1,Math.round(total/n)));}
  for(let i=0;i<(L.potions||0);i++)dropPotion(x+R(-1.4,1.4),z+R(.9,1.6));
  if(G.hero&&!NEW.noStones)for(let i=0;i<(L.stones||0);i++){const t=rollTidestone(rng,{source:'elite'});giveStone(G.hero,t);setTimeout(()=>{sfx('lootRare');toast('+ '+stoneName(t.stone,t.rank));},700+i*1000);}
  G.saveSoon=true;}
// ELITE ROOM: an enemy spawned in a run's elite room is a little softer than the same enemy elsewhere (numbers in js/data/runs.js).
export function soften(e){const m=NEW.demo?DEMO_ELITES[e.elite||e.rare?'elite':'normal']/* DEMO: a first-time player's first champions */:ELITE_ROOM[e.elite||e.rare?'elite':'normal'];
  e.max=e.hp=Math.max(1,Math.round(e.max*m.hp));e.def.dmg=Math.max(1,Math.round(e.def.dmg*m.dmg));if(e.def.specialScale)e.def.specialScale*=m.dmg;}
export const dungeon=ZONE.map?ZONE.playMap(game):RUN_DEF?(()=>{const layout=layoutRun(RUN_DEF),looks=createRunLooks({scene,layout,groundY,burst,ringFx,sfx,gateLook:RUN_DEF.gates});
  const d=createRunDirector({run:RUN_DEF,layout,arena:ARENA,/* LEVEL WALLS: the same arena as the walk fence (js/world.js) */colliders:circles,rng,looks,hooks:{
    heroPos:()=>player.position,
    teleport:(x,z,yaw)=>{const ox=camera.position.x-player.position.x,oz=camera.position.z-player.position.z;if(coop.on)[x,z]=coop.place(x,z,yaw);player.position.set(x,groundY(x,z),z);player.rotation.set(0,yaw,0);camera.position.x=x+ox;camera.position.z=z+oz;G.moving=false;st.target=null;},
    spawn:(type,x,z,o)=>{const sp=safeSpot(x,z,.4,.4);makeEnemy(type,sp[0],sp[1]);const e=enemies[enemies.length-1];if(o.elite)elites.makeElite(e);else if(!rares.maybe(e))elites.maybe(e);/* RARES: rare roll first, never both */if(o.room==='elite')soften(e);burst(sp[0],.6,sp[1],new THREE.Color(2.4,.9,.3),10);},
    alive:()=>enemies.filter(e=>!e.dead).length,setWave:n=>{G.wave=n;},
    named:()=>nameShown(ZONE.id),   // ZONE TITLES: the lettering instead of the plain banner
    banner:(t,c,dur)=>banner(t,c,dur),toast:t=>toast(t),sfx:n=>sfx(n),hud:t=>say($('wave'),t),
    bossName:()=>ENEMIES[bossType()]?.name,spawnBoss:()=>{if(!G.boss&&!G.bossBeaten)spawnBoss();},
    ...(coop.on?{party:()=>coop.heroes(),tell:(...a)=>coop.tell('room',...a),waiting:(...a)=>coop.waiting(...a),hold:()=>coop.hold()}:{}),   // CO-OP
    ...(bossScene.door?{door:{near:h=>bossScene.near(h),outside:()=>bossScene.outside(),yaw:()=>bossScene.yaw(),ready:on=>bossScene.ready(on),hide:()=>bossScene.hide(),open:f=>bossScene.openDoor(f)}}:{}),follows:coop.guest,   // BOSS DOOR
    treasure:(Rm,x,z)=>runTreasure(Rm.def.loot||{},x,z)}});
  d.looks=looks;
  globalThis.tfRun={info:()=>({...d.info(),seed:RUN_DEF.seed,rooms:RUN_DEF.rooms.map(r=>r.name||r.type)}),/* SHUFFLE: + seed and room names */layout,player,enemies,start:i=>d.start(i),   // for automated checks
    killAll:()=>{for(const e of enemies)if(!e.dead&&!e.def?.boss)killEnemy(e);},go:(x,z)=>{player.position.set(x,0,z);}};
  return d;})():null;
