// node tools/check-butterfly.mjs : whom the butterfly warns about (js/butterfly/warnRules.js) and that the distance is safe. No browser.
import { NEW } from '../js/data/tonightSwitches.js'; NEW.duskGuardian = true;
import { KEEPS_AWAY, SAYS, WARN } from '../js/data/butterflyFriend.js';
import { PLACES, SECRET } from '../js/data/bossMarks.js';
import { giants, giantRules } from '../js/data/valeGiants.js';
import { redmoonGiants } from '../js/data/land/redmoonGiants.js';
import { bloomGiants } from '../js/data/land/bloomGiants.js';
import { ORREN_PLACE } from '../js/data/duskGuardian.js';
import * as UP from '../js/data/abilityUpgrades.js';
import { CLASSES } from '../js/data/classes.js';
import { MINION_RULES } from '../js/data/minions.js';
import * as W from '../js/butterfly/warnRules.js';
let bad = 0; const ok = (yes, what) => { console.log(yes ? 'ok  ' : 'BAD ', what); if (!yes) bad++; };
const foe = (type, def, x = 20, more = {}) => ({ type, def, dead: 0, g: { position: { x, y: 0, z: 0 } }, ...more }), me = { x: 0, z: 0 }, fresh = () => { const h = {}; W.openFlutter(h); return h; };
const brass = giants.find(g => g.id === 'brasscap'), him = x => foe('basaltBrute', { name: brass.name, level: brass.level }, x);
ok(W.whom([him(24)], fresh(), 10, me)?.id === 'brasscap', 'a boss far too strong at 24 meters: warned');
ok(!W.whom([him(26)], fresh(), 10, me), 'at 26 meters: not yet');
ok(!W.whom([him(20)], fresh(), brass.level - 5, me) && W.whom([him(20)], fresh(), brass.level - 6, me), '5 levels above the hero is only risky: silent. 6 is warned');
{ const h = fresh(), w = W.whom([him(20)], h, 10, me), l = W.lineFor(h.flutter, false); W.warned(h.flutter, w.id, l); ok(l.first && !W.whom([him(20)], h, 10, me), 'the first time is the small story, and the same boss never twice');
  const n = SAYS.short.map(() => { const s = W.lineFor(h.flutter, false); W.warned(h.flutter, 'x' + h.flutter.n, s); return s.parts.join(' '); }); ok(new Set(n).size === n.length && n[0] === 'Watch out.' && n[1] === 'Danger!', 'then short lines that change: ' + n.join(' / ')); const saved = JSON.parse(JSON.stringify(h)); W.openFlutter(saved); ok(!W.whom([him(20)], saved, 10, me), 'and it is still known after saving'); }
ok(SAYS.first.parts.join(' ') === 'This one’s far too tough for you right now. I’ll keep an eye out for more like it.', 'the owner’s words, exactly');
{ const h = fresh(); ok(!W.whom([him(20)], h, 10, me, { busy: true }) && W.whom([him(16)], h, 10, me, { busy: true }) && !W.lineFor(h.flutter, true).first, 'in a fight it waits, closer than 17 meters it is short and the story moment is kept'); }
for (const id of SECRET) ok(!W.whom([foe(id, { name: id, level: 40, boss: true }, 10)], fresh(), 1, me), id + ' is never given away');
for (const g of redmoonGiants) ok(!W.whom([foe('x', { name: g.name, level: g.level }, 10, { brain: { state: 'asleep', spec: g } })], fresh(), 1, me), g.name + ' looks like a part of the land: silent');
ok(PLACES.filter(p => p.rises && !p.min).every(p => !W.whom([foe(p.id, { name: p.name, level: 12, boss: true }, 10)], fresh(), 10, me)), 'dungeon bosses stand at your level: silent');
{ const h = fresh(); h.worldBosses = { brasscap: 1 }; ok(!W.whom([him(20)], h, 10, me), 'somebody you have beaten: silent'); }
for (const junk of [null, 7, [], { warned: 5, n: 'x' }]) { const h = { flutter: junk }; W.openFlutter(h); ok(h.flutter.warned && h.flutter.n === 0, 'a broken save (' + JSON.stringify(junk) + ') breaks nothing'); }
// ---------- how far everybody reaches ----------
const woken = [...giants.map(() => giantRules.notice), ...redmoonGiants.map(g => Math.max(g.wake, g.trick?.near || 0)), ...bloomGiants.map(g => g.wake), ORREN_PLACE.near + 4.3];
ok(Math.max(...woken) < WARN.at - 5, 'nobody notices a hero from farther than ' + Math.max(...woken) + ' m');
let far = 0, who = ''; const seen = new Set(); (function walk(o, path, name) { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); const reach = (o.rangeM ?? o.castRangeM ?? 0) + (o.radiusM ?? o.splashRadiusM ?? 0) + (o.hitRadiusM ?? 0); if (reach > far) { far = reach; who = o.name || o.id || path; } for (const k in o) walk(o[k], path + '.' + k, name); })({ ...UP, CLASSES }, '', '');
ok(far < WARN.at, `the longest ability with its blast reaches ${far.toFixed(1)} m (${who})`); ok(MINION_RULES.leashM < WARN.at, 'minions turn back at ' + MINION_RULES.leashM + ' m');
ok(KEEPS_AWAY.redmoon?.length, 'the places it keeps away from are listed');
console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
