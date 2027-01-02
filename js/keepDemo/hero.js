// THE HERO OF THE SMALL DEMO (KEEPDEMO, js/data/keepDemo.js): what he starts with, and where he left off. He is never one of the saved heroes of the game: a drawer of its own, in this browser only.
import { KEEP_DEMO as K } from '../data/keepDemo.js';
import { RAR, SLOTS, WEAPON } from '../data/items.js';
import { fitSockets } from '../stones/stoneRules.js';

const copy = o => JSON.parse(JSON.stringify(o)), KEEP = ['lvl', 'xp', 'next', 'gold', 'pots', 'inv', 'eq', 'swords', 'loot', 'overflow'];
let past = null; try { const s = JSON.parse(localStorage.getItem(K.save)); if (s?.v === 1 && s.run && s.hero) past = s; } catch { /* storage blocked, or not ours: a new start */ }
let run = past?.run || null, erased = false;
export const score = { time: past?.time || 0, falls: past?.falls || 0, over: !!past?.over };
export const returning = !!past;
/** the test hero of ?play becomes the hero of the demo (js/game/boot.js) */
export function dress(h) {
  h.name = 'Nolan'; h.learned = { v: 1, all: true }; h.pots = K.potions; const s = K.sword;
  h.eq = { ...h.eq, weapon: fitSockets({ name: s.name, rar: s.rar, slot: 'weapon', icon: SLOTS.weapon.i, hands: 1, bare: true, ilvl: s.level, stats: { dmg: Math.round((WEAPON.damage.base + s.level * WEAPON.damage.perLevel) * RAR[s.rar].m), as: 0 }, marks: [] }) };
  if (past) Object.assign(h, copy(past.hero)); return h;
}
// js/runs/mapGame.js: which rooms are done and which doors are open
export const lastRun = () => past && !erased ? copy(past.run) : null;
export function keepRun(r) { run = copy(r); }
export function keep(hero) { if (erased || !run || !hero) return; try { localStorage.setItem(K.save, JSON.stringify({ v: 1, run, hero: Object.fromEntries(KEEP.map(k => [k, hero[k]])), ...score })); } catch { /* this visit only */ } }
export function startOver() { erased = true; try { localStorage.removeItem(K.save); } catch { /* nothing was kept */ } location.reload(); }
