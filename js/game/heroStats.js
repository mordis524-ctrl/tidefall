// The hero's numbers: basic attack data, recalc from class, weapon, Tidestones, souls and tree.
import { rng } from '../core.js';
import { addSoulStats } from '../souls/soulState.js';
import { modelFor } from '../data/gear.js';
import { ARMS } from '../data/newLooks.js';
import { NAMED, RAR, SLOTS, TWO_HANDED, WEAPON } from '../data/items.js';
import { namedWeapon } from '../stones/weaponDrops.js';
import { CLASSES } from '../data/classes.js';
import { gearStats } from '../equip.js';
import { fitSockets } from '../stones/stoneRules.js';
import { stoneTestKit } from '../stones/testKit.js';
import { testBag } from '../testBag.js';
import { TREASURE } from '../data/treasure.js';
import { heroBase } from '../heroStats.js';
import { coop } from '../coop/state.js';   // CO-OP
import { canDual, holdsTwo, leftShare } from '../dualRules.js';   // DUAL
import { DUAL } from '../data/dualWield.js';
import { G, GRIP, PARAMS, enemies, heroModel, marks, player, renderInv, st, stones, toast, treeCombat } from './index.js';

// ================= items (one definition each, data-driven) =================
// STONES: weapons are made in js/stones/weaponDrops.js (one weapon slot, sockets by rarity).
// TEST SHORTCUT ?gear=Runeblade: equips that weapon (by base name) on the throwaway Tester hero (to see models in hand).
export function testGear(){if(PARAMS.get('gear')==='all'){const all=testBag(G.hero,rng);st.eq.weapon=all.shift();st.inv.length=0;st.inv.push(...all.slice(0,TREASURE.bagSize));recalc();renderInv();return;}   // ?gear=all: every weapon of the class in the Bag (js/data/testBag.js)
  const name=(PARAMS.get('gear')||'').split(',').map(s=>s.trim()).find(n=>SLOTS.weapon.names.includes(n)||Object.values(ARMS).some(a=>a.item===n)||Object.values(NAMED).some(a=>a.name===n));
  if(name)st.eq.weapon=fitSockets({name,rar:'rare',slot:'weapon',icon:SLOTS.weapon.i,hands:TWO_HANDED.includes(name)?2:1,stats:{dmg:1,as:0}});
  // THE OWNER'S OWN WEAPONS (later rows with `metal`): no rarity yet, so no colored rim hides the steel. A pair fills both hands of whoever can hold two.
  {const own=name&&Object.values(ARMS).find(a=>a.metal&&a.item===name);if(own){Object.assign(st.eq.weapon,{rar:'common',stats:{dmg:Math.round((WEAPON.damage.base+WEAPON.damage.perLevel*(G.hero.lvl||1))*RAR.rare.m),as:0}});if(own.pair&&canDual(G.hero)){G.hero.twoWeapons=1;st.eq.left=JSON.parse(JSON.stringify(st.eq.weapon));}}}
  {const id=Object.keys(NAMED).find(k=>NAMED[k].name===name);if(id)st.eq.weapon=namedWeapon(id,G.hero.lvl||1,rng,CLASSES[G.hero.cls]?.weapons?.[0]);}   // the real orange, with its power
  if(PARAMS.has('stones')){stoneTestKit(G.hero,st,PARAMS.get('stones'),{kinds:CLASSES[G.hero.cls]?.weapons,rng});globalThis.tfStones={combat:stones,st,hero:()=>G.hero,enemies,player};}   // ?stones / ?stones=wildfire: test Tidestones
  recalc();renderInv();}
// BASIC ATTACK: range, speed and (for casters) the projectile come from the hero's class (basicAttack in js/data/classes.js).
const farther=new Map();
export const basicAttack=()=>{const B=CLASSES[G.hero?.cls||'warrior']?.basicAttack||CLASSES.warrior.basicAttack;if(!marks.has('longReach'))return B;   // TIDEMARKS: Long Reach
  if(!farther.has(B))farther.set(B,{...B,rangeM:B.rangeM*marks.reach(),hitRangeM:B.hitRangeM*marks.reach()});return farther.get(B);};
// STONES: the weapon is the only gear (no armor look); gearStats adds the socketed Tidestones (js/equip.js).
// DUAL: a form that learns it (Gladiator) hears about it once
function twoHere(){const can=canDual(G.hero);if(can&&!G.hero.twoWeapons&&!CLASSES[G.hero.cls]?.powers?.includes('dualWield')){G.hero.twoWeapons=1;toast(DUAL.words.learn);}return can;}
export function recalc(){if(!GRIP)heroModel.setGear({weapon:modelFor(st.eq.weapon?.name,st.eq.weapon?.shape),rar:st.eq.weapon?.rar,off:holdsTwo(G.hero,st.eq)?modelFor(st.eq.left.name,st.eq.left.shape):modelFor(st.eq.off?.name),...(twoHere()&&{dual:true,offRar:st.eq.left?.rar})/* DUAL */});recalcStats();}
// BALANCE: the hero's own stats come from class + level + form (js/data/classStats.js via js/heroStats.js), worked out
// fresh every time (old saves' stored dmg/maxHp are replaced). Gear, Tidestones and souls go on top (st.gb).
// Extra fields: st.base (class part), st.critMul, st.as (class + weapon attack speed), st.dr (class armor), st.healBonus, st.petMul.
export function recalcStats(){const b=heroBase(coop.lift>G.hero?.lvl?{...G.hero,lvl:coop.lift}:G.hero)/* CO-OP: the lower one fights with the higher one's strength (js/data/coop.js demo) */,g=gearStats(G.hero,st.eq),r3=v=>Math.round(v*1000)/1000;st.base=b;
  st.dmg=b.dmg;st.maxHp=b.maxHp;st.gb={dmg:0,hp:0,crit:0,ms:0,regen:0};   // BALANCE: soul % stats read the hero's base from st
  addSoulStats(g,st);   // SOULS: altar stats ride along with gear stats (st.gb keeps track)
  st.dmg=b.dmg+g.dmg;st.maxHp=b.maxHp+g.hp;st.crit=r3(b.crit+g.crit);st.ms=r3(b.ms+g.ms);st.regen=Math.round((b.regen+g.regen)*10)/10;st.gb=g;
  st.critMul=b.critMul;st.as=r3(b.as+(g.as||0));st.dr=b.dr;st.healBonus=b.heal;st.petMul=b.pet;
  st.maxHp=Math.round(st.maxHp*treeCombat.statMul('hpPct'));st.dmg=Math.round(st.dmg*treeCombat.statMul('dmgPct'));   // SKILLTREE: Thick Hide, Heavy Hands
  // DUAL: abilities are softer, basic strikes are not; how hard the left hand hits next to the right one
  if(holdsTwo(G.hero,st.eq)){st.two=true;st.leftK=leftShare(b.dmg,st.eq);st.dmg=Math.round(st.dmg*DUAL.ability);st.basicMul=1/DUAL.ability;}else{st.two=false;st.leftK=st.basicMul=1;}
  st.hp=Math.min(st.hp,st.maxHp);}
