// Checks which visits count as first (js/zoneTitle/seen.js), also for heroes saved before the titles.   node tools/check-titles.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { hasSeen, markSeen, noTitles, titlesState } from '../js/zoneTitle/seen.js';
import { ZONE_TITLES } from '../js/data/zoneTitles.js';
const fresh = { zone: 'applebellGreen', titles: noTitles() };
assert.equal(hasSeen(fresh, 'applebellGreen'), false, 'a new hero sees the big title of the town'); assert.equal(markSeen(fresh, 'applebellGreen'), true); assert.equal(hasSeen(fresh, 'applebellGreen'), true); assert.equal(markSeen(fresh, 'applebellGreen'), false); assert.equal(hasSeen(fresh, 'bellwake'), false);
const old = { zone: 'drownedKeep', worldMap: { bellwake: {} }, scaling: { beaten: { iceCaverns: ['normal'], emberDepths: [] } } };
for (const [z, want] of Object.entries({ applebellGreen: true, drownedKeep: true, bellwake: true, iceCaverns: true, emberDepths: false })) { assert.equal(hasSeen(old, z), want, z + ' straight from storage'); assert.equal(!!titlesState(structuredClone(old)).seen[z], want, z + ' after loading'); }
assert.equal(titlesState({}).seen.applebellGreen, true, 'an empty old save still loads');
const again = titlesState(old); again.seen.emberDepths = true; assert.equal(titlesState(JSON.parse(JSON.stringify(old))).seen.emberDepths, true, 'survives saving');
for (const id in ZONE_TITLES) for (const k of ['', '-light', '-small']) { const f = new URL(`../assets/art/titles/${id}${k}.webp`, import.meta.url); assert.ok(fs.existsSync(f), 'missing ' + f.pathname); assert.ok(fs.statSync(f).size < 420e3, 'too big ' + f.pathname); }
console.log('zone titles: all good');
