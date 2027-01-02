// EGGS: rolling drops, the hero's pet list, hatching and equipping. No screens here, only data.
// Hero save shape (hero.pets):
//   owned: [{ id, name }]   pets you have hatched
//   eggs:  [petId]          eggs found but not hatched yet
//   active: petId | null    the one that follows you
//   pity:  { petId: n }     eligible chances missed in a row (for the pity guarantee)
import {normalizePet, stages} from './petProgress.js';
import { NEW } from '../data/newLooks.js';   // KEEPDEMO
import { getDrops, PET_NAMES } from '../data/eggDrops.js';

export function petState(hero) {
  const p = hero.pets = hero.pets || {};
  if (!Array.isArray(p.owned)) p.owned = [];
  if (!Array.isArray(p.eggs)) p.eggs = [];
  if (p.active === undefined) p.active = null;
  if (!p.pity || typeof p.pity !== 'object') p.pity = {};
  p.owned = p.owned.filter(o=>o && (typeof o==='string'||o.id)).map(normalizePet);
  return p;
}
export const owns = (hero, id) => { const p = petState(hero); return p.owned.some(o => o.id === id) || p.eggs.includes(id); };

function matches(src, ev) {
  if (src.type !== ev.kind) return false;
  if (src.type === 'spin') return true;
  if (src.zone && src.zone !== 'any' && src.zone !== ev.zone) return false;
  if (src.type === 'mob' && src.enemy && src.enemy !== 'any' && src.enemy !== ev.enemy) return false;
  return true;
}

// ev = { kind: 'boss' | 'mob' | 'spin', zone, enemy }. Returns the pet ids whose eggs dropped (already added to hero.pets.eggs).
export function rollEggs(hero, ev, rnd = Math.random, rows = getDrops()) {
  const p = petState(hero), found = []; if (NEW.keepDemo) return found;   // KEEPDEMO: no pets there
  for (const row of rows) {
    if (owns(hero, row.pet) || found.includes(row.pet)) continue;
    if (!row.sources.some(s => matches(s, ev))) continue;
    const misses = p.pity[row.pet] || 0;
    const lucky = rnd() * 100 < row.chance;
    const guaranteed = row.pity > 0 && misses + 1 >= row.pity;
    if (lucky || guaranteed) { found.push(row.pet); p.eggs.push(row.pet); delete p.pity[row.pet]; }
    else p.pity[row.pet] = misses + 1;
  }
  return found;
}

export function hatch(hero, id, name) {
  const p = petState(hero), i = p.eggs.indexOf(id);
  if (i < 0) return null;
  p.eggs.splice(i, 1);
  const pet = normalizePet({id,name:(name||'').trim().slice(0,16)});
  p.owned.push(pet);
  return pet;
}
export function equip(hero, id) {
  const p = petState(hero);
  p.active = id && p.owned.some(o => o.id === id) ? id : null;
  return p.active;
}
export function rename(hero, id, name) {
  const pet = petState(hero).owned.find(o => o.id === id);
  if (pet) pet.name = (name || '').trim().slice(0, 16) || stages(id)[Number(pet.form==='adult')];
}
// For the private test link ?pets=all: own every pet (kept only if the hero is saved).
export function grantAll(hero, ids) {
  const p = petState(hero);
  for (const id of ids) if (!owns(hero, id)) p.owned.push(normalizePet({id}));
}
