// SKILL EFFECTS ARE LOOKS ONLY: every ability with a marbleLook is cast with its old and its new look, at every rank, at three ranges (at 9 m some reach nobody).
// Every hit, push, stun and slow must come at the same moment with the same number.   node tools/skills/same.mjs   (a second, no browser)
import { createAbilityEngine } from '../../js/abilityEngine.js'; import { ABILITIES } from '../../js/data/abilityUpgrades.js';
let bad = 0, n = 0;
function run(a, far) {
  const log = [], foes = Array.from({ length: 9 }, (_, i) => ({ x: (i % 3 - 1) * 1.1, z: far + i * .8, id: i })), looks = []; let t = 0;
  const e = createAbilityEngine({ targets: () => foes.map(f => ({ ref: f, x: f.x, z: f.z, r: .45 })), alive: () => true, hit: (r, ...x) => log.push([t.toFixed(4), 'hit', r.id, ...x]), slow: (r, ...x) => log.push([t.toFixed(4), 'slow', r.id, ...x]), feel: (...x) => log.push([t.toFixed(4), 'feel', ...x]), solid: () => false, canStand: () => true, look: id => id && looks.push(id), sound() {}, moveCaster() {} });
  e.cast(a, { x: 0, z: 0, dmg: 100, level: 1 }, { x: .2, z: far }); for (; t < 8; t += 1 / 60) e.update(1 / 60); return [JSON.stringify(log), log.length, looks];
}
for (const [id, a] of Object.entries(ABILITIES)) if (a.marbleLook) for (let rank = 0; rank <= a.ranks.length; rank++) for (const far of [2, 5, 9]) {
  const numbers = Object.assign({ id, ...a }, a.base, ...a.ranks.slice(0, rank).map(r => r.set)), old = run({ ...numbers }, far), now = run({ ...numbers, look: a.marbleLook }, far); n++;
  if (old[0] !== now[0] || (!old[1] && far < 9)) { bad++; console.log('WRONG', id, 'rank', rank, far, old[1], now[1]); } else if (far === 5 && !rank) console.log('ok   ', id, old[1], 'events, the same;', [...new Set(now[2])].join(', '));
}
console.log(bad ? bad + ' wrong' : `all good (${n} casts)`); process.exit(bad ? 1 : 0);
