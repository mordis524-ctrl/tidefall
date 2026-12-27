// Heroes and runs: load, save, clear, restart, travel between zones.
import { saveHero } from '../save.js';
import { TOWN_ID, createTravel, routeHero } from '../travel.js';
import { toTitle } from '../menus.js';
import { enter } from '../zoneTitle/zoneTitle.js';
import { NEW } from '../data/newLooks.js';
import { MARBLES, marble } from '../data/newScreens.js';   // SCREENS
import { $, scene } from '../core.js';
import { giveBody } from '../enemyPool.js';
import { createPetFollow } from '../pets/petFollow.js';
import { activePet } from '../pets/petProgress.js';
import { grantAll, petState } from '../pets/eggs.js';
import { setBonusPet } from '../pets/petBonuses.js';
import { PET_ORDER } from '../data/eggDrops.js';
import { grantAllSouls, refreshBonuses } from '../souls/soulState.js';
import { BASE, ZONE, circles, collide, groundY, walkable } from '../world.js';
import { claimOverflow } from '../treasure.js';
import { loadout } from '../skills.js';
import { resetStreak } from '../comboRules.js';
import { MAX_LEVEL, convertXp } from '../scaling.js';
import { skillIconUrl } from '../data/skillTree.js';
import { bossChest, G, IS_TOWN, P, PARAMS, START_ROOM, START_WAVE, arrows, clearAim, coins, companion, dungeon, horde, elites, enemies, engine, 
  gLoot, looks, marks, minions, player, pots, rares, removeGround, renderInv, resetBoss, settleGear, souls, st, stones, 
  toast, toggleInv, treeCombat, clearUltimate, clearStatuses, clearStatusLooks, updPots, learning } from './index.js';

// ================= heroes, saving, runs =================
export const petFollow=createPetFollow({scene,getPlayer:()=>player,groundY:(x,z)=>groundY(x,z)});
// The pet that is out: shows beside the hero and its small bonus applies (see pets/petBonuses.js).
export function setActivePet(id){if(id!==petFollow.current())companion.shield=0;petFollow.setPet(id,activePet(G.hero)?.form);setBonusPet(id);}

const HERO_KEYS=['lvl','xp','next','gold','dmg','maxHp','crit','ms','regen','gb','pots','inv','eq','kills','hasLW'];
// Hero colors: armor (body+helmet), trim (belt, shoulder pads, sword guard), cape + plume.
function applyColors(c){if(!c)return;P.body.material.color.set(c.armor);P.belt.material.color.set(c.trim);P.cape.material.color.set(c.cape);P.crest.material.color.set(c.cape);}
// look = { body:'m'|'f', outfit, hair } picks and recolors the Meshy hero model
export function applyLook(h){looks.apply(h);if(h.colors)applyColors(h.colors);}   // LOOKS: model from the class form (js/data/classLines.js)
// TRAVEL: only real heroes record the current preset.
// ABILITY BAR PICTURES: each ability's `icon` in js/data/abilityUpgrades.js is a file in assets/icons/.
export function setBarIcons(){for(const k of ['Q','W','E','R','S']){const a=G.kit[k],img=$('a'+k)?.querySelector('img');if(!img||!a)continue;img.src=NEW.newScreens&&MARBLES.has(a.icon||(k==='S'?'dodge':''))?marble(a.icon||'dodge'):/* SCREENS */a.skillIcon?skillIconUrl(a.skillIcon):a.icon?'assets/icons/'+a.icon+'.png':img.src;img.classList.toggle('painted',!!a.skillIcon);}learning.paint();/* UNLOCK: the locked slots */}   // SKILLTREE: the owner's painted icons (an Awakening shows its own)
export function applyHero(h){G.hero=h;souls.setHero(h);if(PARAMS.get('souls')==='all'){grantAllSouls(h,PARAMS.get('altar'));refreshBonuses(h);}   // SOULS: altar bonuses (?souls=all fills the altar too; &altar=captain picks the center) // SOULFIX:
  G.kit=loadout(h);setBarIcons();if(!G.quickHero)G.hero.zone=ZONE.id;for(const k of HERO_KEYS)st[k]=JSON.parse(JSON.stringify(h[k]));{const c=convertXp(st.lvl,st.xp,st.next);if(st.next!==c.next){st.xp=c.xp;st.next=c.next;}if(st.lvl>=MAX_LEVEL)st.xp=st.next;}/* SCALING: old saves keep their bar share on the new curve */settleGear();applyLook(h);if(PARAMS.get('pets')==='all')grantAll(h,PET_ORDER);{const ps=petState(h);if(ps.active&&!ps.owned.some(o=>o.id===ps.active))ps.active=null;setActivePet(ps.active);}
  $('heroName').textContent=h.name;$('gold').textContent=st.gold+' gold';$('lvl').textContent='Lv '+st.lvl;updPots();renderInv();
  if(h.marksNote){delete h.marksNote;G.saveSoon=true;setTimeout(()=>toast('Your weapons woke up. Colored ones have Tidemarks now, see your Bag.'),5200);}   // TIDEMARKS: once, after old weapons changed
  // STONES: one-time message after the save conversion (js/stones/migrate.js)
  if(h.stonesNote){const n=h.stonesNote;delete h.stonesNote;G.saveSoon=true;setTimeout(()=>{toast(`Armor is gone: your ${n.pieces} piece${n.pieces>1?'s':''} became ${n.gold} gold${n.stones?' and '+n.stones+' Tidestone'+(n.stones>1?'s':'')+(n.set?' (set in your weapon, see Bag)':' (Bag › Tidestones)'):''}`);G.toastT=7;},1800);}}
export function heroSnapshot(){for(const k of HERO_KEYS)G.hero[k]=JSON.parse(JSON.stringify(st[k]));G.hero.bestWave=Math.max(G.hero.bestWave||0,G.wave);return G.hero;}
// TRAVEL: report failed saves so travel can cancel rather than lose progress.
export function saveNow(){if(!G.hero||G.quickHero)return true;heroSnapshot();const ok=saveHero(G.hero);G.saveT=15;G.saveSoon=false;return ok;}
// Clear the current run (enemies, loot on the ground, boss) but keep the hero.
export function clearRun(){clearStatuses();clearStatusLooks();/* STATUS: before the bodies go back to the pool */clearUltimate();stones.clear();marks.clear();treeCombat.clear();/* SKILLTREE *//* STONES */minions.clear();/* MINIONS */elites.clear();rares.clear();/* RARES */souls.clear();/* ELITES + SOULS */st.frozen=0;st.slowMul=1;G.wards={};companion.shield=companion.cooldown=0;resetBoss();st.dead=false;st.buff=0;st.invuln=0;for(const k in st.cd)st.cd[k]=0;st.spin=0;st.jump=null;st.dodge=null;st.target=null;st.potCd=0;st.hit=null;resetStreak(st.streak);/* COMBO */st.pick=null;
  for(const a of arrows)scene.remove(a.m);arrows.length=0;while(gLoot.length)removeGround(gLoot[0]);toggleInv(false);for(const q of pots)scene.remove(q.g);pots.length=0;
  for(const e of enemies){clearAim(e);scene.remove(e.g);giveBody(e);}enemies.length=0;for(const c of coins)scene.remove(c.m);coins.length=0;G.wave=START_WAVE-1;G.waveTimer=1.5;G.toSpawn=0;$('wave').textContent='Wave 1';
  player.position.set(ZONE.playerStart[0],0,ZONE.playerStart[1]);// TRAVEL: face north towards the expedition gate on arrival.
  G.vale?.reset(); // OPENWORLD: new expedition
  player.rotation.set(0,IS_TOWN?Math.PI:0,0);G.moving=false;$('dead').style.display='none';}
export function restartRun(){engine.clear();G.run={id:G.hero.id+'-'+Date.now(),gold:0,items:[],kills:0,test:G.quickHero,died:false};G.runFoe=null;/* SCALING */clearRun();if(dungeon)dungeon.start(G.demo?.room()??START_ROOM);horde?.start();/* HORDES *//* DEMO: you stand up at the door of the room you fell in *//* RUNS: back to the first room (or ?room=) */st.hp=st.maxHp;updPots();G.running=true;G.paused=false;saveNow();}
$('again').addEventListener('click',restartRun);
$('winAgain').addEventListener('click',restartRun);

// TRAVEL: a single controller owns portal detection, navigation, and the arena portal.
export const travel=createTravel({zone:ZONE,base:BASE,circles,walkable,collide,groundY,player,
  hero:()=>G.hero,quickHero:()=>G.quickHero,
  saveTo(id){collectOnLeave();const previous=G.hero.zone;G.hero.zone=id;if(saveNow())return true;G.hero.zone=previous;return false;},
  stop(){G.moving=false;G.held=false;st.target=null;st.pick=null;G.heroWalk=false;toggleInv(false);},
  pause(){G.running=false;G.paused=true;},
  unpause(){G.paused=false;G.running=!!G.hero&&!st.dead;},
  toast
});
$('wave').hidden=IS_TOWN;
$('winTown').onclick=()=>travel.go(TOWN_ID);
// BOSSCHEST: leaving through the portal without opening the boss treasure never loses it: the gear goes into the Bag
// for you (anything that doesn't fit waits behind the Bag's "Treasure waiting" button) and a note shows on arrival.
function collectOnLeave(){if(!G.hero?.treasure||G.hero.treasure.seen||!(G.bossBeaten||bossChest.waiting||ZONE.map?.drops))return;const n=G.hero.overflow?.length||0;
  if(n)claimOverflow(G.hero,st.inv);G.hero.treasure.seen=true;G.hero.lootNote={got:n-(G.hero.overflow?.length||0),left:G.hero.overflow?.length||0,gold:G.hero.treasure.gold||0};}
function lootNoteToast(h){const n=h.lootNote;if(!n)return;delete h.lootNote;G.saveSoon=true;
  setTimeout(()=>toast('Boss treasure collected: '+(n.got?n.got+' item'+(n.got===1?'':'s')+' in your Bag':'')+(n.got&&n.left?', ':'')+(n.left?n.left+' waiting (Bag is full)':'')+(!n.got&&!n.left?n.gold+' gold':'')),1800);}
export function playSaved(h){
  G.quickHero=false;
  const route=routeHero(h,ZONE.id);
  if(route==='here'){enter(ZONE.id,h);/* ZONE TITLES */applyHero(h);restartRun();looks.arrive(h,IS_TOWN);lootNoteToast(h);}   // LOOKS: branch reminder in town
  else if(route==='failed'){toTitle();toast('Could not save your hero. Please try again.');}
}
