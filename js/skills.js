import {attackScale} from './data/creatorStats.js';
import {ABILITIES, ABILITY_RANK_RULES as ranks} from './data/abilityUpgrades.js';
import {CLASSES} from './data/classes.js';
import {LINE_RULES,formOf} from './data/classLines.js';
import {chooseBranch} from './looks/heroLooks.js';
import {treePoints,treeSpent,clampTree,trimTree,abilityMods} from './skillTree.js';   // SKILLTREE: Awakenings, Apex, passives
import {isOpen} from './abilityUnlocks.js';   // UNLOCK
import {SKILL_ICONS} from './data/skillTree.js';

export const slots={...CLASSES.warrior.loadout,S:'dodge'};
// The four ability keys for this hero's class (plus Space = dodge). Giving a class another ability is a loadout edit in classes.js.
// KIT HOOK: a class form (js/data/classLines.js) can swap keys with `kit`, e.g. { R: 'gladiatorUlt', Q: 'brutalCleave' }.
export const slotsFor=h=>({...(CLASSES[h?.cls]||CLASSES.warrior).loadout,...formOf(h).kit,S:'dodge'});
// SKILLTREE (Dec 20): points come from js/skillTree.js (1 per level from 2 to 40, +1 per first zone boss); ranks,
// Awakenings, Apexes and passives all spend from the same pool. Anything the hero can no longer hold (level, class change)
// is dropped and its points come back by themselves.
export function syncSkills(h){
  const p=h.classProgress??={};
  p.ranks??={};
  // js/equip.js reads branch powers from classProgress.primary (js/data/classPaths.js shim); the branch lives in hero.line.
  p.primary=h.line?.branch||null;p.secondary=null;
  const slots=slotsFor(h),total=treePoints(h);
  for(const id of Object.keys(p.ranks))if(!Object.values(slots).includes(id))delete p.ranks[id];
  for(const id of Object.values(slots)){
    const n=p.ranks[id];
    p.ranks[id]=Number.isInteger(n)?Math.max(0,Math.min(n,ranks.maxRank,ranks.rankLevels.filter(l=>l<=h.lvl).length)):0;
  }
  clampTree(h,slots);
  let over=Object.values(p.ranks).reduce((a,n)=>a+n*ranks.pointPerRank,0)+treeSpent(h)-total;
  if(over>0)over=trimTree(h,over);
  for(const id of Object.values(slots).reverse())while(over>0&&p.ranks[id]>0){p.ranks[id]--;over--;}
  clampTree(h,slots);
  p.points=total-Object.values(p.ranks).reduce((a,n)=>a+n*ranks.pointPerRank,0)-treeSpent(h);
  return p;
}
export function values(h,id,rank=h.classProgress.ranks[id],withTree=true){
  const a=ABILITIES[id],result={...a.base};
  for(const patch of a.ranks.slice(0,rank))Object.assign(result,patch.set);
  // SKILLTREE: the Awakening and Apex write over (set) or add to (add) the ranked numbers
  const m=withTree&&abilityMods(h,id);
  if(m){Object.assign(result,m.set);for(const [k,v] of Object.entries(m.add))result[k]=(result[k]||0)+v;}
  for(const field of ['damageMultiplier','damageMultiplierPerTick']) {
    if(field in result)result[field]*=attackScale(id);
  }
  return result;
}
export function loadout(h){
  syncSkills(h);
  // id, effect, look and rank ride along so the game and the ability engine know what to run and how it looks.
  // SKILLTREE: tree = the Awakening/Apex fields the game reads where the effect happens (bleedFraction, pullRadiusM, ...);
  // skillIcon = the owner's painted icon (assets/icons/skills/), the Awakening's own once it is picked.
  return Object.fromEntries(Object.entries(slotsFor(h)).map(([k,id])=>{const m=abilityMods(h,id);
    return [k,{...values(h,id),id,name:m?.awakeningName||ABILITIES[id].name,icon:ABILITIES[id].icon,skillIcon:(m?.icon?.includes('/')?null:m?.icon)||SKILL_ICONS[id]||null/* MAGE SPLITS: not painted yet = the ability's own picture */,effect:ABILITIES[id].effect,look:ABILITIES[id].look,weight:ABILITIES[id].weight,rank:h.classProgress.ranks[id]||0,tree:m||null}];}));
}
export function rankUp(h,id){
  const p=syncSkills(h),rank=p.ranks[id];
  const slot=Object.entries(slotsFor(h)).find(([,v])=>v===id)?.[0];if(!slot||!isOpen(h,slot)||/* UNLOCK */rank>=ranks.maxRank||h.lvl<ranks.rankLevels[rank]||p.points<ranks.pointPerRank)return false;
  p.ranks[id]++;syncSkills(h);return true;
}
export function refund(h,town){
  if(!town)return false;
  h.classProgress.ranks={};h.classProgress.tree={aw:{},apex:{},pass:{}};syncSkills(h);return true;   // SKILLTREE: everything comes back
}
// Class branch pick (town only; first pick free, then gold). Old signature kept: choose(hero, branchId, unused, town).
export function choose(h,branch,_unused,town){return chooseBranch(h,branch,town);}
export function ward(pool,key,stats,a){
  if(a.selfHealDamageMultiplier>0){
    stats.hp=Math.min(stats.maxHp,stats.hp+Math.round(a.selfHealDamageMultiplier*stats.dmg));
  }
  const amount=Math.round(key==='E'?a.selfShieldDamageMultiplier*stats.dmg:a.allyShieldMaxHpFraction*stats.maxHp);
  if(!amount)return;
  const other=pool[key==='E'?'R':'E']?.shield||0;
  pool[key]={shield:Math.min(Math.round(stats.maxHp*LINE_RULES.shieldCap)-other,Math.max(amount,pool[key]?.shield||0)),time:a.shieldSeconds??a.allyShieldSeconds};
}
export function tickWards(pool,dt){
  for(const key in pool)if((pool[key].time-=dt)<=0)delete pool[key];
}
