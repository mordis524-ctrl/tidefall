// EQUIP RULES: which gear slot an item goes in, what it pushes out, hand rules and gear stats.
// Pure game rules (no DOM, no 3D), so a future co-op server can run them too.
// eq = the hero's equipped gear: { weapon, off, head, ..., ring, ring2 (if rings count 2), ear }.
// Numbers to tune live in js/data/items.js (HANDS, OFFHAND) and js/data/classes.js (offhand, powers).
import {SLOTS,SHEET,TWO_HANDED,OFFHAND,HANDS,PET_POWERS,POWER_NAMES} from './data/items.js';
import {CLASSES} from './data/classes.js';
import {CLASS_PATHS} from './data/classPaths.js';

// The gear keys for one slot: ring count 2 gives ['ring','ring2'].
export function slotKeys(slot){const n=SLOTS[slot]?.count||1;return Array.from({length:n},(_,i)=>i?slot+(i+1):slot);}
// Every gear key on one side of the character sheet (L, R or B), in order.
export const sheetKeys=side=>SHEET[side].flatMap(slotKeys);
export function keyLabel(key){const m=/^([a-z]+)(\d+)$/.exec(key);return m?SLOTS[m[1]].n+' '+m[2]:SLOTS[key].n;}

const endsWith=(name,base)=>name===base||name?.endsWith(' '+base);
export function twoHanded(it){return !!it&&it.slot==='weapon'&&(it.hands===2||(!it.hands&&TWO_HANDED.some(b=>endsWith(it.name,b))));}
export function handsText(it){return it.slot==='weapon'?(twoHanded(it)?'Two-handed':'One-handed'):it.slot==='off'?OFFHAND[it.kind]?.n||'Off-hand':'';}

// All powers the hero has right now: from the class, the main class path, equipped gear and the active pet.
export function powers(hero,eq){
  const p=new Set(CLASSES[hero?.cls]?.powers||[]);
  const path=CLASS_PATHS[hero?.cls]?.[hero?.classProgress?.primary];
  for(const x of path?.powers||[])p.add(x);
  for(const it of Object.values(eq||{}))for(const x of it?.powers||[])p.add(x);
  for(const x of PET_POWERS[hero?.pets?.active]||[])p.add(x);
  return p;
}
const clsName=hero=>CLASSES[hero?.cls]?.name||'Your class';
// null when the hero may hold this item in that hand, otherwise the reason (shown as a toast).
function offProblem(hero,P,it){
  if(it.slot==='off'){const k=OFFHAND[it.kind];return (CLASSES[hero?.cls]?.offhand||[]).includes(it.kind)?null:`${clsName(hero)}s can't use ${k?k.n.toLowerCase()+'s':'that'}`;}
  if(twoHanded(it))return P.has('titanGrip')?null:`A two-handed weapon in the off-hand needs ${POWER_NAMES.titanGrip}`;
  return P.has('dualWield')||P.has('titanGrip')?null:`${clsName(hero)}s can't dual wield`;
}
// Can this item go on the hero at all? (null = yes) Used for the tooltip's red line.
export function cantUse(hero,eq,it){return it.slot==='off'?offProblem(hero,powers(hero,eq),it):null;}

// Work out equipping `it`. Changes nothing; returns {key, eq (the new gear), out (items that come off), note} or {error}.
// wantOff = put a weapon in the off-hand (Shift+click). A weapon also goes there by itself when the main hand is full,
// the off-hand is empty and the hero is allowed to dual wield it.
export function planEquip(hero,eq,it,wantOff=false){
  const P=powers(hero,eq);let key;
  if(it.slot==='off'){const e=offProblem(hero,P,it);if(e)return {error:e};key='off';}
  else if(it.slot==='weapon'){
    const ok=!offProblem(hero,P,it);
    const mainLocks=twoHanded(eq.weapon)&&!P.has('titanGrip');
    if(wantOff){if(!ok)return {error:offProblem(hero,P,it)};key='off';}
    else key=ok&&eq.weapon&&!eq.off&&!mainLocks?'off':'weapon';
  }
  else{const ks=slotKeys(it.slot);key=ks.find(k=>!eq[k])||ks[0];}
  const next={...eq},out=[];let note='';
  if(next[key])out.push(next[key]);
  next[key]=it;
  // two-handed weapons use both hands unless the hero has Titan's Grip
  if(!P.has('titanGrip')){
    if(key==='weapon'&&twoHanded(it)&&next.off){note=`${next.off.name} went to your bag: ${it.name} needs both hands`;out.push(next.off);delete next.off;}
    else if(key==='off'&&twoHanded(next.weapon)){note=`${next.weapon.name} went to your bag: two-handed weapons need both hands`;out.push(next.weapon);delete next.weapon;}
  }
  return {key,eq:next,out,note};
}

// Take off anything the hero may no longer hold (lost a power, changed path, fewer ring slots...). Changes eq; returns the items taken off.
export function settle(hero,eq){
  const out=[];
  for(const slot of Object.keys(SLOTS)){const ks=slotKeys(slot);
    for(const k of Object.keys(eq))if(k!==slot&&k.startsWith(slot)&&/^\d+$/.test(k.slice(slot.length))&&!ks.includes(k)){out.push(eq[k]);delete eq[k];}}
  const P=powers(hero,eq);
  if(eq.off&&offProblem(hero,P,eq.off)){out.push(eq.off);delete eq.off;}
  if(eq.off&&twoHanded(eq.weapon)&&!P.has('titanGrip')){out.push(eq.off);delete eq.off;}
  return out;
}

// Total stats from gear, with the hand rules: an off-hand weapon gives HANDS.offHandWeapon of its stats,
// and with Titan's Grip two two-handers each give HANDS.titanGrip of theirs.
const roundStat={dmg:v=>Math.round(v),hp:v=>Math.round(v),crit:v=>Math.round(v*100)/100,ms:v=>Math.round(v*100)/100,regen:v=>Math.round(v*10)/10};
export function gearStats(hero,eq){
  const g={dmg:0,hp:0,crit:0,ms:0,regen:0};
  const titan=twoHanded(eq.weapon)&&twoHanded(eq.off)&&powers(hero,eq).has('titanGrip');
  for(const [k,it] of Object.entries(eq)){if(!it)continue;
    const share=titan&&(k==='weapon'||k==='off')?HANDS.titanGrip:k==='off'&&it.slot==='weapon'?HANDS.offHandWeapon:1;
    for(const s in it.stats)if(s in g)g[s]+=share===1?it.stats[s]:roundStat[s](it.stats[s]*share);}
  for(const s in g)g[s]=roundStat[s](g[s]);
  return g;
}
