// Fire looks, elites, rares and souls: one controller each, plus their test hooks.
import { OL_WIDTH, R, camera, glowTex, rng, scene, toonRamp } from '../core.js';
import { sfx } from '../audio.js';
import { createElites } from '../elites.js';
import { createRares } from '../rares/rares.js';
import { createSouls } from '../souls/souls.js';
import * as THREE from 'three';
import { spawnModel } from '../models.js';
import { ZONE, collide, groundY, heightAt, walkable } from '../world.js';
import { CLASSES } from '../data/classes.js';
import { makeWeapon } from '../stones/weaponDrops.js';
import { unlockAura } from '../looks/heroLooks.js';
import { rollTidestone, stoneName } from '../data/tidestones.js';
import { giveStone } from '../stones/stoneRules.js';
import { NEW } from '../data/newLooks.js';   // noStones
import { killGold } from '../scaling.js';
import { createFireLooks } from '../fire/fireLooks.js';
import { coop } from '../coop/state.js';   // CO-OP
import { waiting as swordWaits, hold as holdWeapon } from '../tessSword/rules.js';   // TESSSWORD
import { G, PARAMS, addFx, banner, burst, cast, damageEnemy, dropGold, dropItem, enemies, gLoot, hurtPlayer, killEnemy, 
  makeEnemy, num, player, ringFx, st, toast } from './index.js';

// ELITES + SOULS: one controller each (rules and looks in js/elites.js and js/souls/). Main.js only calls their marked hooks.
export const fireFx=createFireLooks(scene);   // FIRE
export const elites=createElites({scene,camera,glowTex,groundY,player,st,enemies,sfx,burst,ringFx,num,rng,addFx,toast,olWidth:OL_WIDTH,
  all:PARAMS.has('elite'),   // test shortcut ?elite: every normal wave spawn is an elite
  healed:(e,h)=>{if(coop.guest)coop.tellFoe('heal',e,h);},split:e=>{if(coop.host)coop.tellFoe('split',e,e.def.size,e.max);},   // CO-OP
  makeEnemy:(type,x,z)=>makeEnemy(type,x,z),hurt:d=>hurtPlayer(d),dropGold:(x,z,e)=>dropGold(x,z,killGold(e?.def?.level,e?.def?.tier,G.wave,rng())),/* SCALING: gold follows the enemy level */
  // ELITES + STONES: an elite kill can drop a Tidestone straight into the pouch
  onEliteStone:(e,x,z)=>{if(!G.hero||NEW.noStones)return;const t=rollTidestone(rng,{source:'elite'});giveStone(G.hero,t);sfx('lootRare');burst(x,1.2,z,new THREE.Color(1.2,.9,1.4),18);toast('+ '+stoneName(t.stone,t.rank));G.saveSoon=true;}});
// RARES: one controller (rules in js/rares/rareRules.js, looks in js/rares/rareLooks.js). ?rare: every normal wave spawn is a rare.
export const rares=createRares({scene,glowTex,groundY,enemies,sfx,burst,ringFx,rng,addFx,toast,
  all:PARAMS.has('rare'),off:PARAMS.has('elite')&&!PARAMS.has('rare'),   // ?elite alone: every spawn an elite, so no rares
  dropGold:(x,z,e)=>dropGold(x,z,killGold(e?.def?.level,e?.def?.tier,G.wave,rng())),/* SCALING: gold follows the enemy level */
  onRareStone:(e,x,z)=>{if(!G.hero||NEW.noStones)return;const t=rollTidestone(rng,{source:'elite'});giveStone(G.hero,t);toast('+ '+stoneName(t.stone,t.rank));G.saveSoon=true;},
  onRareWeapon:(e,rar,x,z)=>swordWaits(G.hero)?(holdWeapon(G.hero,makeWeapon(rng,{rar,kinds:CLASSES[G.hero?.cls||'warrior']?.weapons,level:e.def?.level||G.wave})),null)/* TESSSWORD */:dropItem(makeWeapon(rng,{rar,kinds:CLASSES[G.hero?.cls||'warrior']?.weapons,level:e.def?.level||G.wave}),x+R(-.4,.4),z+R(-.4,.4),true),   // quiet: the rare drop has its own sound
  itemOnGround:gi=>gLoot.includes(gi)});
globalThis.tfRares={rares,enemies,player,hero:()=>G.hero,gLoot:()=>gLoot.length,   // for automated checks
  list:()=>enemies.filter(e=>e.rare&&!e.dead).map(e=>({type:e.type,name:e.def.name,hp:e.hp,max:e.max,dmg:e.def.dmg,xp:e.def.xp,elite:!!e.elite})),
  kill:()=>{const e=enemies.find(e=>e.rare&&!e.dead);if(e)killEnemy(e);return !!e;},
  make:()=>{const e=enemies.find(e=>!e.dead&&!e.rare&&!e.elite&&!e.def?.boss);return e?rares.makeRare(e):false;},
  spawn:(type,x,z,kind)=>{makeEnemy(type,x,z);const e=enemies.at(-1);if(kind==='rare')rares.makeRare(e);else if(kind==='elite')elites.makeElite(e);return e.def.name;}};
export const souls=createSouls({scene,glowTex,groundY,player,st,enemies,sfx,burst,ringFx,num,rng,toast,banner,toonRamp,spawnModel,
  damageEnemy:(...a)=>damageEnemy(...a),shake:v=>{G.shake=Math.max(G.shake,v);},hero:()=>G.hero,
  lucky:PARAMS.get('souls')==='lucky',   // test shortcut ?souls=lucky: every soul chance x50
  // SOULS + LOOKS: a cosmetic soul unlocks its aura in the Wardrobe (unknown aura ids do nothing until that aura is built)
  unlockAura:(h,id)=>unlockAura(h,id),
  changed:()=>{G.saveSoon=true;}});
globalThis.tfWorld={walkable,collide,heightAt,groundY,zone:ZONE,camera,scene};   // LEVEL WALLS: for automated edge checks
globalThis.tfSouls={elites,souls,st,enemies,player,hero:()=>G.hero,hit:(e,a)=>damageEnemy(e,a,null),cast:k=>{st.cd[k]=0;cast(k);}};   // for automated checks
