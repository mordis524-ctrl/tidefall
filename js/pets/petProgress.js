import { PETS, PET_RULES as rules } from '../data/pets.js';
import { AMETHYSTBOUND_RAVEN as raven } from '../data/petEvolutions.js';
import { FRUIT } from '../data/fruitDrops.js';

export const stages = id => id==='raven' ? [raven.hatchling.name,raven.final.name] : PETS[id]?.stages || [id,id];
export const activePet = h => h?.pets?.owned.find(o=>o.id===h.pets.active);
const count = n => Number.isSafeInteger(n) && n>0 ? n : 0;

export function normalizePet(entry) {
  const pet = typeof entry==='string' ? {id:entry} : entry;
  pet.lvl=Math.min(rules.levelCap,count(pet.lvl)||1);
  pet.hearts=Math.min(rules.hearts,count(pet.hearts));
  pet.xp=count(pet.xp);
  pet.evolved=pet.evolved===true;
  pet.form=pet.evolved && pet.form==='adult'?'adult':'hatchling';
  pet.name ||= stages(pet.id)[0];
  addXp(pet,0);
  return pet;
}
export function addXp(pet,xp) {
  if(!pet)return 0;
  const before=pet.lvl;
  pet.xp+=count(xp);
  while(pet.lvl<rules.levelCap && pet.xp>=rules.xpPerLevel){
    pet.xp-=rules.xpPerLevel;
    pet.lvl++;
  }
  if(pet.lvl===rules.levelCap)pet.xp=0;
  return pet.lvl-before;
}
export const canEvolve = p => p.evolved || (p.lvl>=rules.evolveLevel && p.hearts>=rules.hearts);
export function changeForm(p){
  if(!canEvolve(p))return false;
  p.evolved=true;
  p.form=p.form==='adult'?'hatchling':'adult';
  const names=stages(p.id);
  if(names.includes(p.name))p.name=names[Number(p.form==='adult')];
  return true;
}
export const rollFruit=(boss,random=Math.random)=>boss?FRUIT.boss:random()<FRUIT.chance?FRUIT.amount:0;
export function rewardKill(h,boss,random){
  const pet=activePet(h);
  if(pet && boss)pet.hearts=Math.min(rules.hearts,pet.hearts+1);
  const fruit=rollFruit(boss,random);
  h.fruit+=fruit;
  return fruit;
}
export function feed(h,p){
  if(!h.pets.owned.includes(p)||h.fruit<FRUIT.cost||p.lvl>=rules.levelCap)return false;
  h.fruit-=FRUIT.cost;
  addXp(p,FRUIT.xp);
  return true;
}
