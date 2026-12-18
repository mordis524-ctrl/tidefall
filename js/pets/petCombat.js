import { PETS,PET_DAMAGE_SHARE } from '../data/pets.js';
import { RAVEN_HUNT_PROPOSAL } from '../data/hardPets.js';
import { CLASSES } from '../data/classes.js';

export function ability(pet,damage){
  const a=(PETS[pet.id]||RAVEN_HUNT_PROPOSAL.proposedStats).active;
  let amount=a.power+a.perLevel*(pet.lvl-1);
  if(a.effect==='damage'){
    const basic=CLASSES.warrior.basicAttack;
    amount=Math.min(amount,Math.floor(damage*basic.damageMultiplier/basic.intervalSeconds*a.cd*PET_DAMAGE_SHARE));
  }
  return {...a,amount};
}
export function describeActive(pet,damage){
  const a=ability(pet,damage);
  return `${a.name} · ${a.amount} ${a.effect==='collectGold'?'coin pickups':a.effect} · ${a.range} m / ${a.cd}s`;
}
// Candidates carry distances from the owner. No scene objects or input required.
export function petAction(state,pet,dt,stats,enemies,coins){
  state.cooldown=Math.max(0,(state.cooldown||0)-dt);
  if(!pet||state.cooldown)return;
  const a=ability(pet,stats.dmg);
  const near=list=>list.filter(x=>x.distance<=a.range).sort((x,y)=>x.distance-y.distance);
  const targets=near(a.effect==='collectGold'?coins:enemies);
  if(!targets.length || (a.effect==='heal' && stats.hp>=stats.maxHp))return;
  state.cooldown=a.cd;
  if(a.effect==='shield')state.shield=a.amount;
  return {...a,targets:targets.slice(0,a.effect==='collectGold'?a.amount:1)};
}
export function absorb(state,damage){
  const blocked=Math.min(state.shield||0,damage);
  state.shield=(state.shield||0)-blocked;
  return damage-blocked;
}
