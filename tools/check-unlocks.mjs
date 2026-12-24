// LEARNING YOUR ABILITIES: checks the rules and the pace without a browser: node tools/check-unlocks.mjs [runs=3000]
// The rules (new heroes, old saves, test heroes, every class) and where in a first run of the Drowned Keep each level comes.
import assert from 'node:assert/strict';
import { NEW } from '../js/data/newLooks.js';
NEW.abilityUnlocks = true;
const { OPENS, REMEMBER } = await import('../js/data/abilityUnlocks.js'), { isOpen, opensAt, opensNow, keepLearned, SLOTS } = await import('../js/abilityUnlocks.js');
const { CLASSES } = await import('../js/data/classes.js'), { slotsFor, syncSkills } = await import('../js/skills.js'), { RUNS } = await import('../js/data/runs.js');
const { pickRun } = await import('../js/runs/runPicker.js'), { ENEMIES } = await import('../js/data/enemies.js'), { ELITE_RULES } = await import('../js/data/elites.js'), S = await import('../js/scaling.js');

for (const cls in CLASSES) {
  const h = lvl => ({ cls, lvl }), open = x => SLOTS.filter(k => isOpen(x, k));
  assert.equal(open(h(1)).length, 1, cls + ' starts with one ability'); assert.equal(open(h(4)).length, 4, cls + ' has all four at 4'); assert.ok(isOpen(h(1), 'S'), 'the dodge is always there');
  assert.deepEqual([2, 3, 4].flatMap(l => opensNow(h(l), l)).sort(), SLOTS.filter(k => opensAt(cls, k) > 1).sort());
  assert.equal(opensAt(cls, 'R'), 4); for (const k of SLOTS) assert.ok(REMEMBER[CLASSES[cls].loadout[k]], 'words for ' + CLASSES[cls].loadout[k]);
  // an old hero under level 4 with points in E keeps E and nothing else; loading twice changes nothing; a new hero keeps nothing
  const old = { cls, lvl: 1, classProgress: { ranks: { [CLASSES[cls].loadout.E]: 1 } } }; keepLearned(old, slotsFor(old)); syncSkills(old); keepLearned(old, slotsFor(old));
  assert.deepEqual(open(old), ['Q', 'E']); assert.deepEqual(opensNow({ ...old, lvl: 3 }, 3).includes('E'), false);
  const fresh = h(1); keepLearned(fresh, slotsFor(fresh)); assert.deepEqual(open(fresh), ['Q']);
  assert.equal(open({ ...h(1), learned: { v: 1, all: true } }).length, 4);
}
NEW.abilityUnlocks = false; assert.equal(isOpen({ cls: 'mage', lvl: 1 }, 'R'), true); const was = [1, 2, 3, 4, 5].map(S.xpToNext); NEW.abilityUnlocks = true; const now = [1, 2, 3, 4, 5].map(S.xpToNext);
assert.deepEqual(was, [444, 576, 796, 1104, 1500]); assert.deepEqual(now.slice(3), was.slice(3), 'level 4 and up cost what they did');
console.log('rules ok. XP to the next level, levels 1 to 5:', now.join(' '), '(without the switch', was.join(' ') + ')');

// ---------- the pace: a first run, every enemy killed (the gates make sure of it), no elites or rares by luck ----------
const N = +process.argv[2] || 3000, pick = mix => { let t = 0; for (const k in mix) t += mix[k]; let r = Math.random() * t; for (const k in mix) if ((r -= mix[k]) <= 0) return k; };
const comes = {}, end = {}, before = {};
for (let s = 1; s <= N; s++) { let l = 1, xp = 0; const run = pickRun(RUNS.drownedKeep, s);
  for (const [i, r] of run.rooms.slice(0, -1).entries()) { const room = r.type === 'elite' ? 'elite room' : 'room ' + (i + 1);
    if (r.type === 'elite') before[l] = (before[l] || 0) + 1;
    for (const w of r.waves || []) for (let j = 0; j < w.count; j++) { const e = j < (w.elites || 0), d = ENEMIES[pick(e ? w.eliteMix || w.mix : w.mix)];
      xp += S.enemyStats(d, l).xp * (e ? ELITE_RULES.xp : 1); while (xp >= S.xpToNext(l)) { xp -= S.xpToNext(l); l++; const c = comes['level ' + l] ??= {}; c[room] = (c[room] || 0) + 1; } } }
  end[l] = (end[l] || 0) + 1; }
const pct = o => Object.entries(o).map(([k, n]) => `${k}: ${(100 * n / N).toFixed(1)}%`).join(', ');
for (const l in comes) console.log(l, 'comes in', pct(comes[l])); console.log('level at the elite room\'s door:', pct(before)); console.log('level at the Captain\'s door:', pct(end));
const late = Object.entries(end).filter(([l]) => +l < 4).reduce((a, [, n]) => a + n, 0); if (late) { console.log('FAIL:', late, 'runs reach the Captain below level 4'); process.exit(1); }
