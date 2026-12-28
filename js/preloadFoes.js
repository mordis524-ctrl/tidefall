// SPEED: starts downloading a zone's enemies the moment the zone is known (js/world.js), while the world itself is still
// being built. js/game/warmFight.js waits for them later and catches anything this list misses.
import { needModel } from './models.js';
import { modelOf } from './enemyPool.js';
import { ENEMIES, OLD_LOOKS } from './data/enemies.js';
import { preloadTitle } from './zoneTitle/zoneTitle.js';
import { RUNS } from './data/runs.js';
import { NEW, NEW_BOSS, NEW_GUARD, allFor } from './data/newLooks.js';

// models worn by the named foes of the open world
export const NAMED_MODELS = [
  ...Object.entries({ brasscap: 'basaltBrute', mistralune: 'frostColossus', orren: 'frostTitan' }).map(([k, base]) => NEW[k] ? NEW_BOSS[k].model : OLD_LOOKS[base].model),
  ...(NEW.castleGuards ? Object.values(NEW_GUARD).map(g => g.model) : [])];

export function preloadFoes(zone) {
  if (!new URLSearchParams(location.search).has('travel') && !document.getElementById('zoneTitle')) preloadTitle(zone.id);   // ZONE TITLES: a hero picked on the title screen may enter here
  if (zone.kind === 'town') return;
  if (zone.id === 'newBellwake' && NEW.valeLife && NEW.duskGuardian) needModel('bossOrrenDusk');   // VALELIFE
  if (zone.visitors) { for (const t of zone.visitors) for (const id of allFor(t, zone.id)) needModel(modelOf(id, ENEMIES[id])); return; }   // SPEED: a land with creatures of its own
  const types = new Set([zone.boss || 'captain', ...(zone.lastBoss ? [zone.lastBoss] : [])]);   // DUNGEON MAPS: lastBoss = behind the last door
  const run = RUNS[zone.run], rooms = run?.pool ? Object.values(run.pool).flat() : [];
  for (const r of rooms) for (const w of r.waves || []) for (const t of Object.keys({ ...w.mix, ...w.eliteMix })) types.add(t);
  if (zone.openVale) for (const t of ['sailor', 'archer', 'skeleton', 'crab', 'frostTitan']) types.add(t);
  for (const t of types) for (const id of allFor(t, zone.id)) if (ENEMIES[id]) needModel(modelOf(id, ENEMIES[id]));
  if (zone.openVale) NAMED_MODELS.forEach(needModel);
  if (zone.id === 'bellwake' && NEW.duskGuardian) needModel('bossOrrenDusk');   // THE GUARDIAN
}
