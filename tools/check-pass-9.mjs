// Isolated design-data checks. Run: node tools/check-pass-9.mjs
// No DOM or runtime modification; tests structure/joins/limits, not combat balance.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CLASSES, CLASS_RULES } from '../js/data/classes.js';
import { ABILITIES, ABILITY_UPGRADES, ABILITY_RANK_RULES } from '../js/data/abilityUpgrades.js';
import { CLASS_PATHS, CLASS_PATH_RULES } from '../js/data/classPaths.js';
import { FARM_RULES, FARM_MATERIALS, FARM_CROPS, FARM_RECIPES } from '../js/data/farm.js';
import { HARD_PET_HUNTS, HARD_PET_RULES, RAVEN_HUNT_PROPOSAL } from '../js/data/hardPets.js';
import { CD } from '../js/data/abilities.js';
import { PETS } from '../js/data/pets.js';
import { PET_EVOLUTIONS, AMETHYSTBOUND_RAVEN } from '../js/data/petEvolutions.js';
import { PET_VARIANTS } from '../js/data/petVariants.js';
import { MESHY_PETS } from '../js/data/meshyPets.js';
import { DYES } from '../js/data/cosmetics.js';
import { BUILDINGS } from '../js/data/town.js';

const own = (obj, key) => Object.hasOwn(obj, key);
const integer = n => Number.isInteger(n) && n >= 0;
const slots = CLASS_RULES.primarySlots;
const used = new Set();
assert.deepEqual(Object.keys(CLASSES).sort(), Object.keys(CLASS_PATHS).sort());
assert.equal(CLASS_RULES.defaultClass, 'warrior');
assert.equal(CLASSES.warrior.status, 'live');
assert.equal(Object.values(CLASSES).filter(c => c.status === 'live').length, 1);
assert.deepEqual(Object.keys(CLASSES.warrior.loadout), slots);
assert.deepEqual(ABILITY_RANK_RULES.rankLevels, [4,10,18]);
assert.equal(CLASS_PATH_RULES.freeRepicksPerHero, 1);
assert.deepEqual(CLASS_PATH_RULES.unlockLevels, {primary:20,secondary:40});
assert.ok(CLASS_PATH_RULES.distinctPaths);
for (const id of CLASS_RULES.startingPetChoices) assert.ok(own(PETS,id), id);

function validFields(fields, tag) {
  for (const [key, value] of Object.entries(fields)) {
    assert.ok(Number.isFinite(value) && value >= 0, tag+': '+key);
    if (key.endsWith('Fraction')) assert.ok(value <= 1, tag+': '+key);
    if (['maxTargets','hits','volleys'].includes(key)) assert.ok(Number.isInteger(value) && value > 0, tag+': '+key);
  }
  if ('cooldownSeconds' in fields) assert.ok(fields.cooldownSeconds > 0, tag);
  if ('tickSeconds' in fields) assert.ok(fields.tickSeconds > 0, tag);
}
function atRank(a, rank) {
  return Object.assign({}, a.base, ...a.ranks.slice(0,rank).map(v=>v.set));
}
function applyPath(resolved, mods) {
  for (const {ability,field,add} of mods) resolved[ability][field] += add;
}
let combinations = 0;
for (const [classId, c] of Object.entries(CLASSES)) {
  assert.equal(Object.keys(c.loadout).length, slots.length);
  for (const slot of slots) {
    const id = c.loadout[slot];
    assert.ok(!used.has(id), 'duplicate loadout: '+id); used.add(id);
    assert.equal(ABILITIES[id]?.owner, classId); assert.equal(ABILITIES[id]?.slot, slot);
  }
  assert.ok(c.weapons.length && c.identity && c.role);
  validFields(c.startingStats, classId);
  const paths = CLASS_PATHS[classId];
  const pathIds = Object.keys(paths);
  assert.ok(pathIds.length >= 2 && pathIds.length <= 3);
  for (const [pathId, path] of Object.entries(paths)) {
    for (const tier of ['primary','secondary']) {
      assert.ok(path[tier].length, pathId);
      const refs = new Set();
      for (const m of path[tier]) {
        assert.ok(Object.values(c.loadout).includes(m.ability)||Object.values(CLASS_RULES.sharedSlots).includes(m.ability), pathId+' ability');
        assert.ok(own(ABILITIES[m.ability].base,m.field) && Number.isFinite(m.add), pathId+' field');
        assert.ok(!refs.has(m.ability+':'+m.field), pathId+' duplicate modifier'); refs.add(m.ability+':'+m.field);
        if(tier==='secondary') {
          const primary=path.primary.find(p=>p.ability===m.ability&&p.field===m.field);
          assert.ok(primary && Math.sign(primary.add)===Math.sign(m.add) && Math.abs(m.add)<=Math.abs(primary.add), pathId+' weak secondary');
        }
      }
    }
  }
  // Test every ordered primary/secondary pair, at each common rank (base through III).
  for (const first of pathIds) for (const second of pathIds) if(first!==second) {
    for (let rank=0;rank<=3;rank++) {
      const ids = [...Object.values(c.loadout), ...Object.values(CLASS_RULES.sharedSlots)];
      const resolved = Object.fromEntries(ids.map(id=>[id,atRank(ABILITIES[id],rank)]));
      applyPath(resolved,paths[first].primary); applyPath(resolved,paths[second].secondary);
      for(const [id,fields] of Object.entries(resolved))validFields(fields,classId+' '+first+' '+second+' '+id);
      combinations++;
    }
  }
}
for(const [slot,id] of Object.entries(CLASS_RULES.sharedSlots)){
 assert.equal(ABILITIES[id].owner,'shared');assert.equal(ABILITIES[id].slot,slot);used.add(id);
}
assert.deepEqual([...used].sort(),Object.keys(ABILITIES).sort());
for (const [id,a] of Object.entries(ABILITIES)) {
  assert.equal(a.ranks.length,3,id);assert.equal(ABILITY_UPGRADES[id],a.ranks);
  for (let i=0;i<3;i++) {
    const patch=a.ranks[i].set;
    assert.ok(Object.keys(patch).length,id);
    for(const [k,v] of Object.entries(patch)){assert.ok(own(a.base,k),id+': '+k);assert.notEqual(atRank(a,i)[k],v,id+': no-op rank');}
    validFields(atRank(a,i+1),id);
  }
  validFields(a.base,id);
  if(a.owner==='warrior'||a.owner==='shared')assert.equal(a.base.cooldownSeconds,CD[a.slot]);
}
assert.deepEqual(CLASSES.warrior.startingStats,{maxHp:200,dmg:22,crit:.12,ms:0,regen:2});
assert.equal(ABILITIES.warCry.base.selfDamageMultiplier,2);
assert.equal(ABILITIES.jumpAttack.base.crabFlipSeconds,3);
const earnedPoints=level=>Math.max(0,Math.floor((Math.min(level,ABILITY_RANK_RULES.lastPointLevel)-ABILITY_RANK_RULES.firstPointLevel)/ABILITY_RANK_RULES.pointPerLevels)+1);
assert.equal(earnedPoints(1),0);assert.equal(earnedPoints(20),10);assert.equal(earnedPoints(30),15);assert.equal(earnedPoints(40),20);

assert.ok(own(BUILDINGS,FARM_RULES.townBuildingId));
assert.equal(FARM_RULES.plots.rows*FARM_RULES.plots.columns,4);
assert.equal(FARM_RULES.seedsReturnedPerHarvest,FARM_RULES.plantingSeedsPerPlot);
for(const id of FARM_RULES.starterCropIds) assert.equal(FARM_CROPS[id].gardenTier,0);
const harvestIds=new Set();
for(const [id,crop] of Object.entries(FARM_CROPS)){
  assert.ok(integer(crop.growthSeconds)&&crop.growthSeconds>0,id);
  assert.ok(integer(crop.gardenTier)&&crop.gardenTier<=BUILDINGS.garden.tiers.length,id);
  assert.ok(crop.unlock.event && crop.seedSource.event,id);
  for(const [mat,count] of Object.entries(crop.harvest)){
    assert.ok(own(FARM_MATERIALS,mat)&&integer(count)&&count>0,id);harvestIds.add(mat);
  }
}
const consumed=new Set();
for(const [id,recipe] of Object.entries(FARM_RECIPES)){
  assert.ok(own(BUILDINGS,recipe.service),id);
  for(const [mat,count] of Object.entries(recipe.materials)){
    assert.ok(harvestIds.has(mat)&&integer(count)&&count>0,id);consumed.add(mat);
  }
  if(recipe.reward.type==='dyeUnlock')assert.ok(DYES.some(d=>d.id===recipe.reward.id),id);
  if(recipe.reward.type==='existingHealthPotion')assert.equal(recipe.onlyIfPotionCountBelow,5);
}
assert.deepEqual([...consumed].sort(),[...harvestIds].sort());

assert.ok(!HARD_PET_RULES.combatBonus && HARD_PET_RULES.prestigeDoesNotChangeCollectionTier);
for(const [id,hunt] of Object.entries(HARD_PET_HUNTS)){
  assert.ok(own(PETS,id)&&own(PET_EVOLUTIONS,id)&&own(MESHY_PETS,id),id);
  assert.ok(PET_VARIANTS[id].variants.some(v=>v.id===hunt.variantId&&v.tier==='standard'),id);
  assert.equal(hunt.requires.activePetId,id);
  assert.ok(hunt.requires.adultUnlocked && integer(hunt.requires.uniqueClears) && hunt.requires.uniqueClears>0,id);
  assert.ok((hunt.requires.uniqueClearsWithEffectiveActive||0)<=hunt.requires.uniqueClears,id);
}
assert.equal(RAVEN_HUNT_PROPOSAL.petId,AMETHYSTBOUND_RAVEN.id);
assert.ok(!RAVEN_HUNT_PROPOSAL.approved && !own(PETS,RAVEN_HUNT_PROPOSAL.petId));
assert.ok(own(MESHY_PETS,RAVEN_HUNT_PROPOSAL.visualId));
for(const modelId of [...Object.keys(HARD_PET_HUNTS),RAVEN_HUNT_PROPOSAL.visualId]) {
  assert.ok(existsSync(new URL('../'+MESHY_PETS[modelId].file,import.meta.url)),modelId);
}
assert.equal(RAVEN_HUNT_PROPOSAL.proposedStats.active.effect,'shield');
assert.equal(RAVEN_HUNT_PROPOSAL.acquisition.guaranteedOnEligibleClear,50);
const counts={classes:Object.keys(CLASSES).length,paths:Object.values(CLASS_PATHS).flatMap(Object.keys).length,abilities:Object.keys(ABILITIES).length,rankSteps:Object.values(ABILITIES).reduce((sum,a)=>sum+a.ranks.length,0),pathRankCombinations:combinations,crops:Object.keys(FARM_CROPS).length,recipes:Object.keys(FARM_RECIPES).length,petHunts:Object.keys(HARD_PET_HUNTS).length+1};
console.log('PASS 9 data validated:',counts);
