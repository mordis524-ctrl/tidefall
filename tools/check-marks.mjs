// node tools/check-marks.mjs : the danger marks' rules (js/marks/markRules.js, js/data/bossMarks.js), without a browser.
import { GAPS, PLACES, SECRET, WORDS } from '../js/data/bossMarks.js';
import { NEW } from '../js/data/tonightSwitches.js';
import { ENEMIES } from '../js/data/enemies.js';
import { giants } from '../js/data/valeGiants.js';
import { redmoonGiants } from '../js/data/land/redmoonGiants.js';
import * as R from '../js/marks/markRules.js';
let bad = 0; const ok = (yes, what) => { console.log(yes ? 'ok  ' : 'BAD ', what); if (!yes) bad++; }, foe = (type, def, more = {}) => ({ type, def, dead: 0, ...more });

// every level against every level
let wrong = 0; for (let h = 1; h <= 40; h++) for (let f = 1; f <= 46; f++) { const g = f - h, want = g <= 2 ? 'fair' : g <= 5 ? 'risky' : 'crushing'; if (R.dangerOf(f, h) !== want) wrong++; }
ok(!wrong && GAPS.fair === 2 && GAPS.risky === 5, 'danger for all 1,840 pairs of levels (fair up to 2 above, risky 3 to 5, crushing from 6)');
ok(R.dangerOf(undefined, 5) === 'fair' && R.dangerOf(9, undefined) === 'crushing', 'a missing level breaks nothing');

// secrets
for (const id of SECRET) { const e = foe(id, { ...ENEMIES[id], level: 35 });
  ok(!PLACES.some(p => p.id === id), id + ' has no row in PLACES');
  ok(!R.awake({ ...e, entering: true }) && !R.awake({ ...e, staged: true }) && !R.awake({ ...e, awake: false }), id + ' gives nothing while he sleeps or is still getting up'); ok(R.awake(e) && R.bossId(e) === id, id + ' counts once he is up');
  const hero = { bossMarks: { [id]: { zone: 'bellwake', level: 35, was: 'crushing', healed: false } } };
  ok(!['bellwake', 'crabBeach', 'drownedKeep'].some(z => R.pinsFor(hero, z, 10).length), id + ' never comes onto the map from the save'); }
ok(R.isSecret(foe('x', { secret: true })) && R.bossId(foe('x', { secret: true, boss: true })) === 'x', '`secret: true` in a def makes any later boss a secret');
ok(!R.awake(foe('basaltBrute', {}, { brain: { state: 'asleep' } })) && !R.awake(foe('basaltBrute', {}, { brain: { state: 'stirring' } })) && R.awake(foe('basaltBrute', {}, { brain: { state: 'waking' } })), 'a sleeping giant is a ruin, a waking one is a boss');

// who is who
for (const g of giants) ok(R.bossId(foe(g.base, { name: g.name, level: g.level })) === g.id && R.levelNow(g.id, 5) === g.level, g.name + ' is found by name, level ' + g.level);
for (const g of redmoonGiants) ok(R.bossId(foe(g.base, { name: g.name, level: g.level })) === g.id && R.levelNow(g.id, 5) === g.level && R.placeOf(g.id).at === g.at, g.name + ' is found by name, level ' + g.level);
for (const p of PLACES) if (ENEMIES[p.id]?.boss) ok(ENEMIES[p.id].name === p.name, p.id + ' has the same name here and in enemies.js');
ok(R.bossId(foe('basaltBrute', { giantPart: true, name: 'The Longlegs Arch' })) === null && R.bossId(foe('sailor', { name: 'Drowned Sailor' })) === null, 'a giant’s foot and a sailor are no bosses');
ok(new Set(PLACES.map(p => p.id)).size === PLACES.length, 'every id only once');
const was = NEW.duskGuardian; NEW.duskGuardian = false; ok(!R.placeOf('orren') && R.bossId(foe('orren', { name: 'Orren, Keeper of Dusk', boss: true })) === null, 'Orren is nobody while his switch is off');
NEW.duskGuardian = true; ok(R.levelNow('orren', 12) === 30 && R.levelNow('orren', 36) === 36, 'Orren: level 30, or yours if you are above'); NEW.duskGuardian = was;
ok(R.levelNow('iceTroll', 1) === 10 && R.levelNow('iceTroll', 25) === 25 && R.levelNow('captain', 1) === 3, 'dungeon bosses rise with the hero, never below their floor');

// saves
const old = { name: 'Old', lvl: 12 }; ok(Object.keys(R.readBook(old)).length === 0 && !('bossMarks' in old), 'an old hero without the field reads as empty and is not touched');
ok(R.pinsFor(old, 'bellwake', 12).length === 0 && Object.keys(R.openBook(old)).length === 0, 'and gets an empty book');
for (const junk of [null, 7, 'x', [], [1]]) { const h = { bossMarks: junk }; ok(!Object.keys(R.openBook(h)).length, 'broken book ' + JSON.stringify(junk) + ' becomes empty'); }
{ const h = { bossMarks: { brasscap: { level: 'abc', was: 'nonsense' }, mistralune: null } }; R.openBook(h); ok(h.bossMarks.brasscap.level === 1 && h.bossMarks.brasscap.was === null && !h.bossMarks.mistralune, 'broken lines are mended or left out'); }

// seeing and healing: Brasscap is 26
{ const hero = { lvl: 12 }, b = R.openBook(hero); ok(R.see(b, 'brasscap', 'bellwake', 26, 12) && !R.see(b, 'brasscap', 'bellwake', 26, 12), 'seeing him is news once'); ok(b.brasscap.was === 'crushing' && R.stateOf(b.brasscap, 26, 12) === 'crushing', 'level 12: crushing');
  let times = 0, when = 0; const states = new Set(); for (let l = 12; l <= 40; l++) { const got = R.heal(b, l); if (got.length) { times += got.length; when = l; } states.add(R.stateOf(b.brasscap, 26, l)); }
  ok(times === 1 && when === 24, 'from 12 to 40 he heals once, at level 24'); ok([...states].join() === 'crushing,risky,ready', 'crushing, risky, ready');
  const again = JSON.parse(JSON.stringify(hero)); R.openBook(again); ok(!R.heal(again.bossMarks, 24).length && again.bossMarks.brasscap.healed, 'not again after saving and loading'); }
{ const b = {}; R.see(b, 'vinegar', 'redmoon', 20, 25); ok(b.vinegar.was === null && R.stateOf(b.vinegar, 20, 25) === 'fair' && !R.heal(b, 30).length, 'somebody who never was too strong stays white and has no moment'); }
{ const b = {}; R.see(b, 'mistralune', 'bellwake', 38, 34); R.see(b, 'mistralune', 'bellwake', 38, 20); ok(b.mistralune.was === 'crushing', 'the worst counts'); ok(!R.heal(b, 40, () => true).length && b.mistralune.healed, 'beaten already: healed without a moment'); }
{ const b = {}; for (const [id, z, l] of [['shepherd', 'redmoon', 40], ['vinegar', 'redmoon', 20], ['brasscap', 'bellwake', 26]]) R.see(b, id, z, l, 5); ok(R.heal(b, 40).map(h => h.id).join() === 'vinegar,brasscap,shepherd', 'several at once: the strongest last'); }

// the map
{ const hero = { lvl: 12, bossMarks: {} }; R.see(hero.bossMarks, 'brasscap', 'bellwake', 26, 12); const [a] = R.pinsFor(hero, 'bellwake', 12), [c] = R.pinsFor(hero, 'bellwake', 24);
  ok(a.detail === 'Lv 26. ' + WORDS.crushing && !a.seal.glows && c.seal.glows && c.seal.state === 'ready', 'a pin: ' + a.name + ', ' + a.detail + ', later: ' + c.detail); ok(!R.pinsFor(hero, 'redmoon', 12).length, 'only in his own land');
  hero.worldBosses = { brasscap: 2 }; ok(!R.pinsFor(hero, 'bellwake', 24).length, 'beaten in the Vale: the memorial stays, no second pin');
  R.see(hero.bossMarks, 'vinegar', 'redmoon', 20, 12); hero.worldBosses.vinegar = 2; const [v] = R.pinsFor(hero, 'redmoon', 24); ok(v.detail.includes('Beaten 2 times') && !v.seal.glows, 'beaten in Redmoon: ' + v.detail);
  R.see(hero.bossMarks, 'captain', 'drownedKeep', 12, 12); ok(!R.pinsFor(hero, 'drownedKeep', 12).length && R.pinsFor(hero, 'drownedKeep', 12, id => id === 'captain' ? [0, -13] : null)[0].at[1] === -13, 'a dungeon boss goes where today’s floor has his room'); }
ok(!JSON.stringify([WORDS, PLACES.map(p => p.name)]).match(/·|\p{Extended_Pictographic}/u), 'no dots and no emoji in the words');
console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
