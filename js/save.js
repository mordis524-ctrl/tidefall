// SAVE SYSTEM: heroes are stored in the browser (localStorage) under one key.
// Each hero is plain data (JSON). Bump VERSION and add a step to migrate() if the format ever changes.
// Backups: exportSaves() downloads every hero as a file; importSaves(file) loads one back (merging by hero id).

import {CURRENCIES} from './data/treasure.js';
import { NEW } from './data/newLooks.js'; import { DEMO, HOME } from './data/evershore.js';   // EVERSHORE
const KEY = NEW.evershore ? DEMO.key : NEW.demo ? 'tf_demo_v1' : NEW.opening ? 'tf_opening_v1'/* OPENING: the same */ : 'tf_save_v1';   // DEMO: its heroes have a drawer of their own
const VERSION = 1;
export const MAX_HEROES = 8;

function blank() { return { version: VERSION, last: null, heroes: {} }; }
function read() {
  try { const raw = localStorage.getItem(KEY); return raw ? migrate(JSON.parse(raw)) : blank(); }
  catch (e) { console.warn('Save data unreadable, starting fresh', e); return blank(); }
}
function write(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
  catch (e) { console.warn('Could not save', e); return false; }
}
function migrate(db) {
  if (!db || typeof db !== 'object' || !db.heroes) return blank();
  // future: if (db.version < 2) { ...upgrade each hero... }
  db.version = VERSION;
  db.bosses??=[];
  for (const h of Object.values(db.heroes)){
    fillDefaults(h, db.bosses);   // SCALING: account boss kills seed old heroes' Hard unlocks
    h.currency.bossSigils=db.bossSigils??h.currency.bossSigils;
  }
  return db;
}

// Everything a hero carries between sessions. New systems add their own empty slot here.
export function newHero({ name, cls = 'warrior', body = 'm', outfit = 'adventurer', hair = null, hair2 = null }) {
  const now = Date.now();
  return fillDefaults({
    id: 'h' + now.toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    // TRAVEL: new heroes always begin in Applebell Green.
    zone: NEW.homeStart ? HOME.id /* HOMESTART */ : NEW.evershore ? DEMO.first : 'applebellGreen',
    name: (name || 'Hero').slice(0, 16), cls, body, outfit, hair, hair2, created: now, played: now, playTime: 0, titles: noTitles(),
  });
}
import {syncSkills,slotsFor} from './skills.js';
import {keepLearned} from './abilityUnlocks.js';   // UNLOCK: hero.learned
import {petState} from './pets/eggs.js';
import {migrateStones,migrateMarks} from './stones/migrate.js';   // STONES: one-time armor -> gold + Tidestones conversion
import {tidyBoard} from './soulBoard/rules.js';   // SOULBOARD: hero.soulBoard (who has joined, memories)
import {soulState} from './souls/soulState.js';   // SOULS: hero.souls defaults (owned, ranks, altar, essence, tokens, codex)
import {migrateLooks} from './looks/heroLooks.js';
import {noTitles,titlesState} from './zoneTitle/seen.js';   // ZONE TITLES: hero.titles = { v, seen }
import {storyState} from './story/facts.js';   // STORY
import {xpToNext,scalingState} from './scaling.js';   // SCALING: XP curve + hero.scaling (tier, bosses beaten per zone)
function fillDefaults(h, bosses = []) {
  const d = {
    cls: 'warrior', body: 'm', outfit: 'adventurer', hair: null, hair2: null, playTime: 0,
    // hero progress
    lvl: 1, xp: 0, next: xpToNext(1), gold: 0, dmg: 22, maxHp: 200, crit: .12, ms: 0, regen: 2,
    gb: { dmg: 0, hp: 0, crit: 0, ms: 0, regen: 0 }, pots: 2, inv: [], eq: {}, kills: 0, hasLW: false,
    // records
    bestWave: 0, bossKills: 0, fruit: 0,
    // TRAVEL: old heroes started in the Keep; preserve their previous base zone.
    zone: 'drownedKeep',
    // room for systems that are coming (kept empty until they exist)
    pets: { owned: [], active: null }, town: { buildings: {} }, cosmetics: { owned: [], wardrobe: {} },
    collection: {}, currency: { starseeds: 0, petals: 0 },
  };
  for (const k in d) if (h[k] === undefined) h[k] = d[k];
  // DOORS: the lamps in Bellwake Vale unlock dungeons per hero. Heroes from before the lamps (no doorLights yet) keep
  // what the old rule had opened for them: beating any boss opened the Ice Caverns and the Ember Depths.
  h.doorLights??=h.bossKills>0?{iceCaverns:true,emberDepths:true}:{};
  titlesState(h);   // ZONE TITLES: old heroes count every place they have been to
  storyState(h);   // STORY: what this hero answered, saw and heard (js/story/facts.js)
  h.currency??={};
  for(const id of Object.keys(CURRENCIES))h.currency[id]??=0;
  h.overflow??=[];
  migrateLooks(h);keepLearned(h,slotsFor(h));/* UNLOCK: before the ranks are tidied */petState(h);syncSkills(h);   // LOOKS: class lines, Keeper -> Summoner, dye/aura slots (js/looks/heroLooks.js)
  migrateStones(h);   // STONES
  migrateMarks(h);h.loot??={};   // TIDEMARKS: old weapons once; hero.loot[boss] = {wins, dry} (js/stones/weaponDrops.js bossLoot)
  if(NEW.soulBoard||h.soulBoard)h.soulBoard=tidyBoard(h.soulBoard);   // SOULBOARD
  soulState(h);   // SOULS: adds hero.souls to old and new heroes
  scalingState(h, bosses);   // SCALING: hero.scaling = { tier, beaten }
  return h;
}

export function listHeroes() { return Object.values(read().heroes).sort((a, b) => b.played - a.played); }
export function loadHero(id) { return read().heroes[id] || null; }
export function lastHero() { const db = read(); return db.last && db.heroes[db.last] ? db.heroes[db.last] : null; }
export const firstBoss=id=>!read().bosses?.includes(id);
export function saveHero(hero) {
  const db = read(); hero.played = Date.now();
  db.bosses??=[];
  if(hero.treasure&&!db.bosses.includes(hero.treasure.enemy))db.bosses.push(hero.treasure.enemy);
  if(hero.treasure?.id!==db.heroes[hero.id]?.treasure?.id && hero.treasure)db.bossSigils=hero.currency.bossSigils;
  hero.currency.bossSigils=db.bossSigils??0;
  db.heroes[hero.id] = hero; db.last = hero.id; return write(db);
}
export function deleteHero(id) { const db = read(); delete db.heroes[id]; if (db.last === id) db.last = null; return write(db); }

export function exportSaves() {
  const blob = new Blob([JSON.stringify(read(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'tidefall-save-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export async function importSaves(file) {
  const incoming = migrate(JSON.parse(await file.text()));
  const db = read(); let n = 0;
  for (const h of Object.values(incoming.heroes)) { db.heroes[h.id] = h; n++; }
  db.bosses=[...new Set([...(db.bosses||[]),...(incoming.bosses||[])])];
  db.bossSigils=Math.max(db.bossSigils||0,incoming.bossSigils||0);
  write(db); return n;
}
