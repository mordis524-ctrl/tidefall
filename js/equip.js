// EQUIP RULES: the hero has ONE gear slot, the weapon (Tidestones redesign, docs/design/REDESIGN.md).
// Pure game rules (no DOM, no 3D), so a future co-op server can run them too.
// eq = the hero's equipped gear: { weapon }. Weapon numbers live in js/data/items.js (WEAPON, SOCKETS), stone numbers in js/data/tidestones.js.
import {TWO_HANDED} from './data/items.js';
import {fitSockets,moveStones,stoneStats} from './stones/stoneRules.js';

const endsWith=(name,base)=>name===base||name?.endsWith(' '+base);
export function twoHanded(it){return !!it&&it.slot==='weapon'&&(it.hands===2||(!it.hands&&TWO_HANDED.some(b=>endsWith(it.name,b))));}
export function handsText(it){return it.slot==='weapon'?(twoHanded(it)?'Two-handed':'One-handed'):'';}

// Equip `it` (a weapon from the bag). Changes eq and the items: the old weapon comes off (returned in out),
// and its Tidestones move into the new weapon's sockets in order (extras go to the hero's pouch).
// Returns {eq, out, note} or {error}.
export function equipWeapon(hero,eq,it){
  if(it?.slot!=='weapon')return {error:'Only weapons can be equipped'};
  fitSockets(it);const old=eq.weapon,out=old?[old]:[];
  let note='';
  if(old?.stones?.some(Boolean)){const n=old.stones.filter(Boolean).length;moveStones(hero,old,it);
    const kept=it.stones.filter(Boolean).length;note=kept<n?`${kept} of ${n} Tidestones moved over · ${n-kept} went to your pouch`:`Your Tidestones moved to ${it.name}`;}
  return {eq:{...eq,weapon:it},out,note};
}
// Take off the weapon: its stones go to the pouch (they live in the weapon you hold, not in the bag).
export function unequipWeapon(hero,eq){const it=eq.weapon;if(!it)return null;moveStones(hero,it,null);const next={...eq};delete next.weapon;return {eq:next,out:[it]};}

// Anything that is not the weapon comes off (old saves; the save conversion normally handles it first). Changes eq; returns the items.
export function settle(hero,eq){
  const out=[];
  for(const k of Object.keys(eq))if(k!=='weapon'){if(eq[k])out.push(eq[k]);delete eq[k];}
  if(eq.weapon)fitSockets(eq.weapon);
  return out;
}

// Total stats from the weapon and its stones. dmg/hp/crit/ms/regen add to the hero's base stats (recalc in js/main.js);
// as (attack speed), def (damage taken less), cdr, gold, heal are read where they apply.
const round=v=>Math.round(v*1000)/1000;
export function gearStats(hero,eq){
  const w=eq.weapon,s=stoneStats(w);
  return {dmg:Math.round(w?.stats?.dmg||0),as:round(w?.stats?.as||0),hp:Math.round(s.hp),crit:round(s.crit),ms:round(s.ms),regen:0,
    def:round(s.def),cdr:round(s.cdr),gold:round(s.gold),heal:round(s.heal)};
}
