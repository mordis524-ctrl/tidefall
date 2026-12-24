// MAGE SPLITS: checks the rules of the Mage's Awakenings and Apexes with a made-up world, no browser: node tools/check-splits.mjs
// Each version against the plain ability: one enemy standing still, and a pack. Then the odd cases and that nothing is left behind.
import assert from 'node:assert/strict';
import { NEW } from '../js/data/newLooks.js';
const OFF = process.argv.includes('--off'); NEW.mageSplits = !OFF;
const { AWAKENINGS, MAGE_SPLITS } = await import('../js/data/skillTree.js');
const { loadout, slotsFor, syncSkills } = await import('../js/skills.js');
const { learn } = await import('../js/skillTree.js');
const { createAbilityEngine } = await import('../js/abilityEngine.js');
const { ANIMATIONS } = await import('../js/data/animations.js');

const hero = (lvl = 30) => { const h = { cls: 'mage', lvl, classProgress: { ranks: { firebolt: 3, frostNova: 3, arcStep: 3 } } }; syncSkills(h); return h; };
if (OFF) {   // a hero saved with a pick, the switch off again: no pick, no error, the point is back, the plain ability
  const h = hero(), before = h.classProgress.points; h.classProgress.tree.aw.firebolt = 1; h.classProgress.tree.apex.firebolt = true;
  const kit = loadout(h); assert.equal(kit.Q.tree, null); assert.equal(kit.Q.name, 'Firebolt'); assert.equal(h.classProgress.points, before); assert.ok(!AWAKENINGS.firebolt); console.log('switch off: ok'); process.exit(0);
}
const pickKit = (id, j, apex) => {
  const h = hero(), slots = slotsFor(h);
  if (j != null) { assert.ok(learn(h, slots, { kind: 'awaken', id, j }), id + j); syncSkills(h); if (apex) assert.ok(learn(h, slots, { kind: 'apex', id, j }), 'apex ' + id + j); }
  return loadout(h)[{ firebolt: 'Q', frostNova: 'W', arcStep: 'E' }[id]];
};
const known = new Set(ANIMATIONS.map(a => a.id));
function world(foes) {
  const w = { hero: { x: 0, z: 0, dead: false }, log: [], looks: [], slows: [], frozen: [], sooner: 0, self: [], wall: () => false, stand: () => true, back: () => true };
  const list = foes.map((f, i) => ({ id: i, hp: 1e9, r: .45, taken: 0, ...f }));
  w.foes = list;
  w.engine = createAbilityEngine({
    targets: () => list.filter(f => f.hp > 0).map(f => ({ ref: f, x: f.x, z: f.z, r: f.r })), alive: f => f.hp > 0,
    hit: (f, amt) => { if (f.hp <= 0) return; assert.ok(Number.isFinite(amt)); f.taken += amt; f.hp -= amt; w.log.push([f.id, +amt.toFixed(3)]); },
    feel() {}, solid: (x, z) => w.wall(x, z), sound() {}, told() {}, ended() {},
    look: (id, o) => { if (!id) return; assert.ok(known.has(id), 'no look called ' + id); assert.ok(Number.isFinite(o.x) && Number.isFinite(o.z)); w.looks.push({ id, ...o }); },
    slow: (f, frac, sec) => w.slows.push([f.id, frac, sec]), canStand: (x, z) => w.stand(x, z), canReturn: (x, z) => w.back(x, z),
    moveCaster: (x, z) => { w.hero.x = x; w.hero.z = z; }, caster: () => ({ ...w.hero }), freeze: (f, s) => f.boss ? false : (w.frozen.push(f.id), true), sooner: (id, s) => { w.sooner += s; }, self: (id, o) => w.self.push([id, o]),
  });
  w.run = (sec, each) => { for (let t = 0; t < sec; t += 1 / 60) { each?.(t); w.engine.update(1 / 60); } };
  w.cast = (a, aim) => w.engine.cast(a, { x: w.hero.x, z: w.hero.z, dmg: 1, level: 4 }, aim);
  w.total = () => list.reduce((s, f) => s + f.taken, 0);
  w.open = () => w.looks.filter(l => l.follow && !l.follow.done).length;
  return w;
}
const ONE = { firebolt: [{ x: 0, z: 3 }], frostNova: [{ x: 0, z: 1.5 }], arcStep: [{ x: 0, z: 4 }] };
const PACK = { firebolt: [[0, 4], [1, 4.4], [-1, 4.4], [1.6, 5], [-1.6, 5], [0, 5.4]], frostNova: [[0, 2], [2, 0], [-2, 0], [0, -2], [1.5, 1.5], [-1.5, 1.5]], arcStep: [[0, 4], [1.5, 6.6], [-1.5, 6.8], [3, 8], [-3, 8], [0, 9]] };
const pack = id => PACK[id].map(([x, z]) => ({ x, z }));
const AIM = { firebolt: { x: 0, z: 6 }, frostNova: { x: 0, z: 2 }, arcStep: { x: 0, z: 4 } };
function measure(id, j, apex, foes) {
  const w = world(foes), a = pickKit(id, j, apex);
  assert.ok(w.cast(a, AIM[id]));
  if (a.tree?.awakening === 'wayBack') { assert.ok(w.engine.waiting(id) > 0, 'can be pressed again'); w.run(.5); assert.ok(w.engine.again(id)); assert.equal(w.engine.waiting(id), 0); assert.ok(Math.hypot(w.hero.x, w.hero.z) < 1e-6, 'back at the start'); }
  w.run(8); assert.equal(w.open(), 0, 'no look left open'); assert.equal(w.engine.waiting(id), 0); assert.equal(w.engine.guard(), 1);
  const n = w.log.length; w.run(3); assert.equal(w.log.length, n, 'nothing hits any more');
  return w;
}
console.log('damage of one cast, 1 = the hero\'s damage (rank 3)');
for (const id in MAGE_SPLITS) {
  const p1 = measure(id, null, false, ONE[id]).total(), p6 = measure(id, null, false, pack(id)).total();
  console.log(`${id.padEnd(16)} plain            one ${p1.toFixed(2)}          pack ${p6.toFixed(2)}`);
  MAGE_SPLITS[id].forEach((v, j) => { for (const apex of [false, true]) {
    const o1 = measure(id, j, apex, ONE[id]).total(), o6 = measure(id, j, apex, pack(id)).total();
    console.log(`  ${(apex ? '+ ' + v.apex.name : v.name).padEnd(30)} one ${o1.toFixed(2)} (${Math.round(o1 / p1 * 100)}%)   pack ${o6.toFixed(2)} (${Math.round(o6 / p6 * 100)}%)`);
    assert.ok(o1 <= p1 * 1.27, v.name + ' is too strong against one'); assert.ok(o1 >= p1 * .8, v.name + ' is too weak against one');
  } });
}
// cut short: cleared in the middle of everything, nothing goes on
for (const id in MAGE_SPLITS) for (const j of [0, 1]) for (const wait of [0, .1, .4, 1.3, 1.9]) {
  const w = world(pack(id)); w.cast(pickKit(id, j, true), AIM[id]); w.run(wait); w.engine.clear(); const n = w.log.length;
  assert.equal(w.open(), 0, id + j + ' leaves a look'); assert.equal(w.engine.waiting(id), 0); assert.equal(w.engine.guard(), 1); w.run(5); assert.equal(w.log.length, n, id + j + ' still hits');
}
{ // Slow Fuse: the enemy dies first and it still goes off there; an enemy that walks carries it; a wall and thin air hold it on the ground
  const a = pickKit('firebolt', 1, false); let w = world([{ x: 0, z: 3 }, { x: 0, z: 9 }]); w.cast(a, AIM.firebolt); w.run(.5); w.foes[0].hp = 0; w.run(2); assert.equal(w.looks.filter(l => l.id === 'fuseBlast').length, 1);
  w = world([{ x: 0, z: 3 }, { x: 0, z: 10 }]); w.cast(a, AIM.firebolt); w.run(.4); w.foes[0].z = 9; w.run(2); assert.ok(w.foes[1].taken > 0, 'the blast goes where the enemy went');
  w = world([]); w.wall = (x, z) => z > 4; w.cast(a, AIM.firebolt); w.run(3); assert.ok(Math.abs(w.looks.find(l => l.id === 'fuseBlast').z - 4) < .6);
  w = world([]); w.cast(a, AIM.firebolt); w.run(3); assert.ok(w.looks.find(l => l.id === 'fuseBlast').z > 10);
  // Pass It On: three more, once
  w = world(pack('firebolt')); w.cast(pickKit('firebolt', 1, true), AIM.firebolt); w.run(8); assert.equal(w.looks.filter(l => l.id === 'fuseEmberSmall').length, 3); }
{ // Deep Freeze: bosses get the slow; Shatter: one burst per frozen enemy that dies, no string of them
  const a = pickKit('frostNova', 0, true); let w = world([{ x: 0, z: 2, boss: true }, { x: 1, z: 1 }]); w.cast(a, AIM.frostNova); assert.deepEqual(w.frozen, [1]); assert.deepEqual(w.slows.map(s => s[0]), [0]);
  w = world(PACK.frostNova.map(([x, z]) => ({ x: x * .5, z: z * .5, hp: a.damageMultiplier + .2 }))); w.cast(a, AIM.frostNova); w.run(.1); w.foes[0].hp = 0; w.run(3); assert.equal(w.looks.filter(l => l.id === 'frostShatter').length, 1);
  assert.ok(w.foes.some((f, i) => i && f.hp <= 0), 'the burst killed others'); }
{ // Walking Winter: walks along, ends with the hero, never two at once; Snowed In only while it lasts
  const a = pickKit('frostNova', 1, true), w = world([{ x: 0, z: 10 }]); w.cast(a, AIM.frostNova); assert.equal(w.engine.guard(), .75); w.run(1, () => { w.hero.z = 9; }); assert.ok(w.foes[0].taken > 0);
  w.cast(a, AIM.frostNova); w.run(.05); assert.equal(w.open(), 1, 'one ring'); assert.equal(w.engine.guard(), .75); w.hero.dead = true; w.run(.05); assert.equal(w.open(), 0); assert.equal(w.engine.guard(), 1); }
{ // Way Back: over after 3 s, on death, when the hero is suddenly far away; a spot that no longer holds him
  const a = pickKit('arcStep', 0, true); let w = world([]);
  w.cast(a, AIM.arcStep); w.run(3.1); assert.equal(w.engine.again('arcStep'), false);
  w.cast(a, { x: 0, z: 40 }); w.run(.2); w.hero.dead = true; w.run(.05); assert.equal(w.engine.waiting('arcStep'), 0); w.hero.dead = false;
  w.cast(a, { x: 0, z: 40 }); w.run(.2); w.hero.x = 200; w.run(.05); assert.equal(w.engine.waiting('arcStep'), 0);
  w.hero = { x: 0, z: 0 }; w.cast(a, AIM.arcStep); w.run(.2); w.back = (x, z) => z > .9; w.engine.again('arcStep'); assert.ok(w.hero.z > .9 && w.hero.z < 1.3, 'the nearest spot that holds him');
  w.hero = { x: 0, z: 0 }; w.back = () => true; w.cast(a, AIM.arcStep); w.run(.2); w.back = () => false; const z = w.hero.z; assert.equal(w.engine.again('arcStep'), true); assert.equal(w.hero.z, z, 'he stays'); }
{ // Thunder Landing: four leaps at most, each enemy once; Quick Storm: half a second each, 2.5 at most
  const foes = Array.from({ length: 12 }, (_, i) => ({ x: (i % 4) * 1.2 - 1.8, z: 4 + Math.floor(i / 4) * 2.4 })), w = world(foes), a = pickKit('arcStep', 1, true); w.cast(a, AIM.arcStep); w.run(3);
  assert.equal(w.looks.filter(l => l.id === 'stormLeap').length, 4); assert.ok(w.log.every(([id], i) => w.log.findIndex(x => x[0] === id) === i), 'nobody twice'); assert.equal(w.sooner, 2.5); }
for (const id in MAGE_SPLITS) for (const v of MAGE_SPLITS[id]) for (const n of [v, v.apex]) assert.ok(n.id && n.name && n.text && n.icon && !/·/.test(n.text));
console.log('all good');
