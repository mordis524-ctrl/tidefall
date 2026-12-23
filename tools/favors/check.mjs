// Checks js/data/favors.js and js/favors/rules.js without a browser: node tools/favors/check.mjs
import fs from 'fs';
import { FAVORS, RULES } from '../../js/data/favors.js';
import { FAVOR_LINES } from '../../js/data/lines/favors.js';
import * as R from '../../js/favors/rules.js';
import { QUESTS, CHOICES } from '../../js/data/quests/redmoon/index.js';
import { PEOPLE } from '../../js/data/people/redmoon.js';
let bad = 0, n = 0; const ok = (t, what) => { n++; if (!t) { bad++; console.log('  WRONG  ' + what); } };
const people = new Set(PEOPLE.map(p => p.id)), quests = new Map(QUESTS.map(q => [q.id, q]));
// every condition: words that exist, quests that exist, answers that can be given
function look(w, id, where) {
  if (!w) return; for (const [k, v] of Object.entries(w)) {
    if (k === 'any' || k === 'all') v.forEach(x => look(x, id, where)); else if (k === 'not') [].concat(v).forEach(x => look(x, id, where));
    else if (k === 'picked') { const c = CHOICES[v[0]]; ok(c, `${id} ${where}: no choice ${v[0]}`); if (c && v[1] !== undefined) ok(c.answers.includes(v[1]), `${id} ${where}: ${v[0]} has no answer ${v[1]}`); }
    else if (k === 'quest') { if (FAVORS[id].soon === v[0]) { if (quests.has(v[0])) console.log(`  note   ${id}: ${v[0]} is written now, take "soon" away`); } else ok(quests.has(v[0]), `${id} ${where}: no quest ${v[0]}`); }
  }
}
const best = new Set(), orders = new Set();
for (const [id, F] of Object.entries(FAVORS)) {
  look(F.needs, id, 'needs'); look(F.lost?.when, id, 'lost'); look(F.lostLater?.when, id, 'lostLater');
  ok(!best.has(F.best), `${id}: another favor is also best at ${F.best}`); best.add(F.best); ok(!orders.has(F.order), `${id}: order used twice`); orders.add(F.order);
  for (const w of F.who) ok(people.has(w), `${id}: nobody called ${w}`);
  ok(F.answers.length && !F.answers.at(-1).when, `${id}: the last answer must fit everybody`);
  ok(F.itself ? F.cooldown >= 300 : F.cooldown >= 90 && F.cooldown <= 180, `${id}: cooldown ${F.cooldown}`); ok(F.power.dmg === undefined || F.power.dmg <= 2.6, `${id}: more damage than an ultimate`);
  for (const f of ['js/favors/looks/' + id + '.js']) ok(fs.existsSync(new URL('../../' + f, import.meta.url)), 'missing ' + f);
  for (const a of F.answers) { look(a.when, id, 'answer ' + a.id);
    const f = R.withAnswer(id, a), t = R.words(f); ok(!/[{}]|undefined|NaN/.test(t), `${id}.${a.id}: "${t}"`);
    ok(FAVOR_LINES[id]?.arrive[a.id]?.length > 1, `${id}.${a.id}: no lines in js/data/lines/favors.js`); for (const k of Object.keys(FAVOR_LINES[id].arrive)) ok(F.answers.some(x => x.id === k), `${id}: lines for ${k}, but no such answer`);
    for (const s of [f.line, a.why, t, f.sees, F.sum, F.hint, F.name]) if (s) { ok(!/ferry/i.test(s), `${id}: says ferry`); ok(!/\p{Extended_Pictographic}/u.test(s), `${id}: emoji`); ok(!/['"]/.test(s), `${id}: straight quotes in ${s}`); ok(!/—/.test(s), `${id}: long dash in ${s}`); }
    if (F.itself) continue; ok(f.seconds <= 14, `${id}: too long`);
  }
}
// ---- the rules ----
const H = () => ({ story: { picks: {} }, quests: {}, playTime: 100 }), end = (h, q) => { h.quests[q] = { out: 'done', step: null }; return h; };
let h = H(); ok(!R.unlocked(h).length, 'a new hero has no favors'); ok(!R.worn(h).length, 'and wears none');
end(h, 'redmoon.steps'); h.story.picks['redmoon.knife'] = 'mine'; ok(R.unlocked(h).join() === 'lightsOn', 'main quest 1 gives Lights On');
ok(R.news(h).join() === 'lightsOn' && R.worn(h).join() === 'lightsOn', 'the first one is taken along'); ok(!R.news(h).length, 'told once'); ok(R.favorOf(h, 'lightsOn').answer === 'mine', 'the answer comes from the story');
end(h, 'redmoon.nobodyMissesIt'); h.story.picks['redmoon.tansy'] = 'told'; ok(R.standing(h, 'nobodyMissesIt') === 'lost', 'telling costs it'); ok(!R.wear(h, 'nobodyMissesIt'), 'a lost one can’t be worn');
end(h, 'redmoon.knot'); ok(R.standing(h, 'nobodyMissesIt') === 'have' && R.favorOf(h, 'nobodyMissesIt').answer === 'told', 'she forgives you later');
ok(!R.wear(h, 'nobodyMissesIt', {}, true), 'not in a fight'); ok(R.wear(h, 'nobodyMissesIt') && R.worn(h).join() === 'nobodyMissesIt', 'one place: the new one takes it');
h.guilds = { thieves: { rank: 3 } }; R.wear(h, 'lightsOn'); ok(R.worn(h).length === 2, 'two places after guild rank 3'); R.wear(h, 'lightsOn'); ok(R.worn(h).join() === 'nobodyMissesIt', 'again = put back');
{ const a = R.favorOf(h, 'lightsOn').line; R.said(h, 'lightsOn'); ok(R.favorOf(h, 'lightsOn').line !== a, 'they take turns with their lines'); } ok(R.offerOf(h, 'lightsOn').text.includes('wasn’t your knife') && R.lostOf('nobodyMissesIt').text, 'offers fit the answer');
const c = R.createClock(); ok(c.ready(h, 'lightsOn'), 'ready at first'); c.tick(.1, true); c.used(h, 'lightsOn'); ok(!c.ready(h, 'lightsOn'), 'used'); for (let i = 0; i < 100; i++) c.tick(.1, false); c.tick(.1, true); ok(!c.ready(h, 'lightsOn'), 'a new fight too soon doesn’t help');
for (let i = 0; i < 500; i++) c.tick(.1, false); ok(!c.ready(h, 'lightsOn'), 'still resting'); ok(c.tick(.1, true) && c.ready(h, 'lightsOn'), 'the next fight brings it back');
c.used(h, 'notTonight'); c.clear(); ok(!c.ready(h, 'notTonight'), 'a long rest is saved with the hero'); h.playTime += 601; ok(c.ready(h, 'notTonight'), 'and ends after ten minutes of play');
ok(JSON.parse(JSON.stringify(h.favors)).worn.length === 1, 'saves as plain data'); ok(RULES.near > 0, 'numbers');
console.log(bad ? `${bad} of ${n} checks failed` : `All ${n} favor checks passed`); process.exit(bad ? 1 : 0);
