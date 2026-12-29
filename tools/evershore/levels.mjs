// HOW LONG THE LEVELS OF THE DEMO TAKE, without a browser:   node tools/evershore/levels.mjs
// A fight = one camp of Halfstorm with more than one enemy. Counts them in the order of their level, the village's attack and the way up to the Keep. Numbers: XP_CURVE.demo and DEMO_FOES in js/data/scaling.js.
globalThis.location = { search: '?evershore' }; const root = new URL('../../', import.meta.url), get = p => import(new URL(p, root));
const { CAMPS } = await get('js/data/land/newvale/camps.js'), { ENEMIES } = await get('js/data/enemies.js'), { enemyStats, xpToNext } = await get('js/scaling.js'), { RAID } = await get('js/data/land/newvale/raid.js');
const paid = c => c.foes.reduce((s, f) => s + enemyStats(ENEMIES[f], c.level[0], 'normal', 1).xp, 0), low = CAMPS.filter(c => c.foes.length > 1 && c.level[0] <= 3), mean = low.reduce((s, c) => s + paid(c), 0) / low.length;
let sum = 0; const need = [0]; for (let l = 1; l < 9; l++) need.push(sum += xpToNext(l));
console.log(`a fight down here pays ${mean.toFixed(0)} XP on average (${low.length} camps up to level 3)`); for (let l = 2; l <= 5; l++) console.log(`level ${l}: after ${(need[l - 1] / mean).toFixed(1)} fights (without the attack on the village)`);
const four = need[3] / mean, after = need[3] + RAID.xp; let lvl = 1; while (need[lvl] <= after) lvl++; console.log(`the attack begins at level ${RAID.level} and pays ${RAID.xp}: afterwards level ${lvl}`);
const ok = four >= 12 && four <= 15 && lvl === 5; console.log(ok ? 'all good' : 'WRONG'); process.exit(ok ? 0 : 1);
