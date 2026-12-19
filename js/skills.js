import {attackScale} from './data/creatorStats.js';
import {ABILITIES, ABILITY_RANK_RULES as ranks} from './data/abilityUpgrades.js';
import {CLASS_PATHS, CLASS_PATH_RULES as paths} from './data/classPaths.js';
import {CLASSES} from './data/classes.js';

export const slots={...CLASSES.warrior.loadout,S:'dodge'};
// The four ability keys for this hero's class (plus Space = dodge). Giving a class another ability is a loadout edit in classes.js.
export const slotsFor=h=>({...(CLASSES[h?.cls]||CLASSES.warrior).loadout,S:'dodge'});
export const tiers=Object.keys(paths.unlockLevels);
export function syncSkills(h){
  const p=h.classProgress??={};
  p.primary??=null;p.secondary??=null;p.freeRepicksUsed??=0;p.ranks??={};
  const earned=h.lvl<ranks.firstPointLevel?0:1+Math.floor((Math.min(h.lvl,ranks.lastPointLevel)-ranks.firstPointLevel)/ranks.pointPerLevels);
  p.points=earned;
  for(const id of Object.values(slotsFor(h))){
    const n=p.ranks[id];
    p.ranks[id]=Number.isInteger(n)?Math.max(0,Math.min(n,ranks.rankLevels.filter(l=>l<=h.lvl).length,Math.floor(p.points/ranks.pointPerRank))):0;
    p.points-=p.ranks[id]*ranks.pointPerRank;
  }
  return p;
}
export function values(h,id,rank=h.classProgress.ranks[id]){
  const a=ABILITIES[id],result={...a.base};
  for(const patch of a.ranks.slice(0,rank))Object.assign(result,patch.set);
  for(const tier of tiers){
    const path=CLASS_PATHS.warrior[h.classProgress[tier]];
    for(const m of path?.[tier]||[])if(m.ability===id)result[m.field]+=m.add;
  }
  for(const field of ['damageMultiplier','damageMultiplierPerTick']) {
    if(field in result)result[field]*=attackScale(id);
  }
  return result;
}
export function loadout(h){
  syncSkills(h);
  // id, effect, look and rank ride along so the game and the ability engine know what to run and how it looks.
  return Object.fromEntries(Object.entries(slotsFor(h)).map(([k,id])=>[k,{...values(h,id),id,name:ABILITIES[id].name,icon:ABILITIES[id].icon,effect:ABILITIES[id].effect,look:ABILITIES[id].look,rank:h.classProgress.ranks[id]||0}]));
}
export function rankUp(h,id){
  const p=syncSkills(h),rank=p.ranks[id];
  if(!Object.values(slotsFor(h)).includes(id)||rank>=ranks.maxRank||h.lvl<ranks.rankLevels[rank]||p.points<ranks.pointPerRank)return false;
  p.ranks[id]++;syncSkills(h);return true;
}
export function refund(h,town){
  if(!town)return false;
  h.classProgress.ranks={};syncSkills(h);return true;
}
export function quote(h,primary,secondary,town){
  const p=h.classProgress,next={primary,secondary};
  if(!town||!primary||primary===secondary)return null;
  const changed=tiers.filter(t=>next[t]!==p[t]);
  if(!changed.length||changed.some(t=>!Object.hasOwn(CLASS_PATHS.warrior,next[t])||h.lvl<paths.unlockLevels[t]))return null;
  const repick=changed.some(t=>p[t]);
  const free=repick&&p.freeRepicksUsed<paths.freeRepicksPerHero;
  const cost=repick&&!free?Math.max(...changed.map(t=>paths.repickGold[t])):0;
  return {primary,secondary,cost,free};
}
export function choose(h,primary,secondary,town){
  const q=quote(h,primary,secondary,town);
  if(!q||h.gold<q.cost)return false;
  h.gold-=q.cost;
  if(q.free)h.classProgress.freeRepicksUsed++;
  Object.assign(h.classProgress,{primary,secondary});
  return true;
}
export function ward(pool,key,stats,a){
  if(a.selfHealDamageMultiplier>0){
    stats.hp=Math.min(stats.maxHp,stats.hp+Math.round(a.selfHealDamageMultiplier*stats.dmg));
  }
  const amount=Math.round(key==='E'?a.selfShieldDamageMultiplier*stats.dmg:a.allyShieldMaxHpFraction*stats.maxHp);
  if(!amount)return;
  const other=pool[key==='E'?'R':'E']?.shield||0;
  pool[key]={shield:Math.min(Math.round(stats.maxHp*paths.shieldCap)-other,Math.max(amount,pool[key]?.shield||0)),time:a.shieldSeconds??a.allyShieldSeconds};
}
export function tickWards(pool,dt){
  for(const key in pool)if((pool[key].time-=dt)<=0)delete pool[key];
}
