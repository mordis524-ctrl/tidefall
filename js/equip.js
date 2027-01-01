// EQUIP RULES: the hero has ONE gear slot, the weapon (Tidestones redesign, docs/design/REDESIGN.md).
// Pure game rules (no DOM, no 3D), so a future co-op server can run them too.
// eq = the hero's equipped gear: { weapon }. Weapon numbers live in js/data/items.js (WEAPON, SOCKETS), stone numbers in js/data/tidestones.js.
import {TWO_HANDED} from './data/items.js';
import {fitSockets,moveStones,stoneStats} from './stones/stoneRules.js';
import {DUAL} from './data/dualWield.js';   // DUAL: eq.left = the weapon in the left hand
import {canDual,fitsLeft,holdsTwo} from './dualRules.js';
import { NEW } from './data/newLooks.js';   // noStones

const endsWith=(name,base)=>name===base||name?.endsWith(' '+base);
export function twoHanded(it){return !!it&&it.slot==='weapon'&&(it.hands===2||(!it.hands&&TWO_HANDED.some(b=>endsWith(it.name,b))));}
export function handsText(it){return it.slot==='weapon'?(twoHanded(it)?'Two-handed':'One-handed'):'';}

// Equip `it` (a weapon from the bag). Changes eq and the items: the old weapon comes off (returned in out),
// and its Tidestones move into the new weapon's sockets in order (extras go to the hero's pouch).
// Returns {eq, out, note} or {error}.
export function equipWeapon(hero,eq,it){
  if(it?.slot!=='weapon')return {error:'Only weapons can be equipped'};
  fitSockets(it);const old=eq.weapon,out=old?[old]:[];
  let note='';const next={...eq,weapon:it};
  if(eq.left&&twoHanded(it)){out.push(eq.left);delete next.left;}   // DUAL: a weapon for both hands
  if(old?.stones?.some(Boolean)){const n=old.stones.filter(Boolean).length;moveStones(hero,old,it);
    const kept=it.stones.filter(Boolean).length;note=NEW.noStones?'':kept<n?`${kept} of ${n} Tidestones moved over · ${n-kept} went to your pouch`:`Your Tidestones moved to ${it.name}`;}
  if(out.length>1)note=DUAL.words.twoOut.replace('{name}',it.name).replace('{left}',eq.left.name)+(note?' '+note+'.':'');
  return {eq:next,out,note};
}
// DUAL: `it` goes in the left hand. Its stones stay asleep there, so none are moved into it. The right hand comes first: without one it takes that.
export function equipLeft(hero,eq,it){
  if(!canDual(hero)||it?.slot!=='weapon')return {error:'Only weapons can be equipped'};
  if(!eq.weapon)return equipWeapon(hero,eq,it);
  if(!fitsLeft(it))return {error:DUAL.words.two};
  const out=eq.left?[eq.left]:[];if(twoHanded(eq.weapon))return {error:eq.weapon.name+' needs both hands.'};
  fitSockets(it);if(it.stones?.some(Boolean))moveStones(hero,it,null);
  return {eq:{...eq,left:it},out,note:''};
}
export function unequipLeft(eq){if(!eq.left)return null;const next={...eq},it=next.left;delete next.left;return {eq:next,out:[it]};}
// The two weapons change places; the Tidestones stay in the right hand.
export function swapHands(hero,eq){if(!eq.left||!eq.weapon)return null;const a=eq.weapon,b=eq.left;fitSockets(b);const kept=a.stones?.filter(Boolean).length||0;moveStones(hero,a,b);
  const now=b.stones.filter(Boolean).length;return {eq:{...eq,weapon:b,left:a},out:[],note:now<kept&&!NEW.noStones?`${kept-now} Tidestone${kept-now>1?'s':''} went to your pouch`:''};}
// A hero who has always held a pair (the Rogue) starts with a real second one, as strong as the first: once, the first time she comes with two hands.
export function secondWeapon(hero,eq,starts){
  if(!DUAL.on||!hero||hero.twoWeapons||!starts||!eq.weapon||eq.left||twoHanded(eq.weapon))return null;
  hero.twoWeapons=1;const w=eq.weapon,base=starts.find(n=>endsWith(w.name,n))||starts[0];
  return eq.left=fitSockets({name:'Plain '+base,rar:'common',slot:'weapon',icon:w.icon,hands:1,ilvl:w.ilvl,stats:{dmg:w.stats?.dmg||1,as:w.stats?.as||0}});
}
// Take off the weapon: its stones go to the pouch (they live in the weapon you hold, not in the bag).
export function unequipWeapon(hero,eq){const it=eq.weapon;if(!it)return null;if(eq.left){moveStones(hero,it,eq.left=fitSockets(eq.left));const next={...eq,weapon:eq.left};delete next.left;return {eq:next,out:[it],kept:true};}/* DUAL: the left one takes over */moveStones(hero,it,null);const next={...eq};delete next.weapon;return {eq:next,out:[it]};}

// Anything that is not the weapon comes off (old saves; the save conversion normally handles it first). Changes eq; returns the items.
export function settle(hero,eq){
  const out=[];
  for(const k of Object.keys(eq))if(k!=='weapon'&&!(k==='left'&&canDual(hero)&&eq.left&&fitsLeft(eq.left)&&eq.weapon&&!twoHanded(eq.weapon))/* DUAL */){if(eq[k])out.push(eq[k]);delete eq[k];}
  if(eq.weapon)fitSockets(eq.weapon);
  return out;
}

// Total stats from the weapon and its stones. dmg/hp/crit/ms/regen add to the hero's base stats (recalc in js/main.js);
// as (attack speed), def (damage taken less), cdr, gold, heal are read where they apply.
const round=v=>Math.round(v*1000)/1000;
export function gearStats(hero,eq){
  const w=eq.weapon,s=stoneStats(w),two=holdsTwo(hero,eq);   // DUAL: the speed of both weapons, half and half; the left one's damage is in its own strikes
  return {dmg:Math.round(w?.stats?.dmg||0),as:round(two?((w.stats?.as||0)+(eq.left.stats?.as||0))/2:w?.stats?.as||0),hp:Math.round(s.hp),crit:round(s.crit),ms:round(s.ms),regen:0,
    def:round(s.def),cdr:round(s.cdr),gold:round(s.gold),heal:round(s.heal)};
}
