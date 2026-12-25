// node tools/check-peace.mjs : creatures who are left in peace (js/peace/peace.js, js/data/wanderers.js, js/abilityEngine.js). No browser.
import * as P from '../js/peace/peace.js';
import { HERDS, PEACE, WANDER_FOES } from '../js/data/wanderers.js';
import { ENEMIES } from '../js/data/enemies.js';
import { createAbilityEngine } from '../js/abilityEngine.js';
import { pickInReach } from '../js/controls/reach.js';
import { giants, giantRules } from '../js/data/valeGiants.js';
import { camps, stand, posts, fields } from '../js/zones/bellwake.js';
let bad = 0; const ok = (yes, what) => { console.log(yes ? 'ok  ' : 'BAD ', what); if (!yes) bad++; };
const mk = (x, z = 0) => ({ def: { ...ENEMIES.tiptoe }, g: { position: { x, y: 0, z }, children: [{ isSprite: true, visible: true }] }, hp: 100, max: 100, spd: 3, spawn: 1, dead: 0 });
const herd = () => { const h = { foes: [mk(4), mk(6), mk(8)] }; for (const e of h.foes) P.settle(e, h, () => false); return h; };
ok(Object.keys(WANDER_FOES).every(k => ENEMIES[k]?.peaceful && ENEMIES[k].hp > 0 && ENEMIES[k].dmg > 0 && ENEMIES[k].xp > 0), 'both are in the list of enemies, with health, damage and experience');
{ const h = herd(), e = h.foes[0]; ok(e.calm && e.peace && !e.g.children[0].visible, 'at peace: no fight for the rest of the game, no health bar'); ok(P.struck(e, true) === false && e.peace, 'a helper’s hit (minion, pet, spark) doesn’t count and doesn’t wake its temper');
  let told = 0; P.onRouse(() => told++); ok(P.struck(e, false) && h.foes.every(o => !o.peace && !o.calm) && told === 1, 'a hero’s hit counts, and the whole herd fights back; co-op is told once'); ok(P.struck(e, true), 'from then on helpers may join in'); }
{ const h = herd(); ok(pickInReach(h.foes, { x: 0, z: 0 }, { x: 4, z: 0 }, 20, 20) === null, 'holding the mouse button never picks one'); }
const run = (a, aim, shyAll = true) => { const h = herd(), hit = new Set(), en = createAbilityEngine({ targets: () => h.foes.map(e => ({ ref: e, x: e.g.position.x, z: e.g.position.z, r: .4, shy: shyAll })), alive: () => true, hit: r => hit.add(h.foes.indexOf(r)), solid: () => false, look() {}, sound() {}, canStand: () => true, moveCaster() {}, slow() {} }); en.cast({ damageMultiplier: 1, rangeM: 12, look: {}, ...a }, { x: 0, z: 0, dmg: 10, level: 1 }, aim); for (let i = 0; i < 90; i++) en.update(1 / 30); return [...hit].sort().join(); };
ok(run({ effect: 'projectileSplash', basic: true }, { x: 11, z: 0 }) === '', 'a basic shot at somebody behind them flies past');
ok(run({ effect: 'projectileSplash', basic: true }, { x: 4, z: 0 }, false) === '0', 'a basic shot at the one he picked himself hits');
ok(run({ effect: 'projectileSplash' }, { x: 11, z: 0 }) === '' && run({ effect: 'projectileSplash' }, { x: 4, z: 0 }) === '0', 'a Firebolt flies past, unless he points right at one');
ok(run({ effect: 'projectileSplash', splashRadiusM: 3 }, { x: 4, z: 0 }).length > 1 && run({ effect: 'radialDamageSlow', radiusM: 7 }, { x: 0, z: 0 }) === '0,1', 'area attacks hit whoever stands in them');
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
for (const h of HERDS.list) ok(stand(...h.at) && camps.every(c => D([c.x, c.z], h.at) > h.r + fields.notice - 2) && giants.every(g => D(g.at, h.at) > h.r + giantRules.notice + 3) && posts.every(p => D(p, h.at) > 12), `${h.n} x ${h.kind} at ${h.at}: dry ground, clear of camps, world bosses and bells`);
ok(PEACE.select.words === 'Click again to attack', 'the words under the name');
console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
