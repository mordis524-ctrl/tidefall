// HORDES: the test room (numbers and mixes: js/data/hordes.js). ?play&zone=drownedKeep&horde plays it in the zone's boss arena, without a boss.
import { $, rng } from '../core.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { ZONE } from '../world.js';
import { HORDE, HORDES } from '../data/hordes.js';
import { G, PARAMS, SPAWNS, banner, burst, elites, enemies, makeEnemy, player, poof, runTreasure, safeSpot } from './index.js';

const surges = PARAMS.has('horde') && HORDES[ZONE.id];
export const horde = surges ? (() => {
  const total = surges.flat().reduce((n, p) => n + Object.values(p.foes).reduce((a, b) => a + b, 0), 0), share = HORDE.pays / total;
  let n = -1, t = 0, wait = 2, packs = [], line = [], drip = 0, over = false;
  const alive = () => enemies.filter(e => !e.dead).length;
  // where a pack comes in: the side the hero is furthest from, or one of the others that isn't right beside him
  function side(from) {
    const by = SPAWNS.map(s => [Math.hypot(s[0] - player.position.x, s[1] - player.position.z), s]).sort((a, b) => b[0] - a[0]);
    if (from === 'far') return by[0][1]; const ok = by.slice(1).filter(b => b[0] > 7); return (ok.length ? ok[Math.floor(rng() * ok.length)] : by[1])[1];
  }
  function send(p) {
    const at = side(p.from), list = Object.entries(p.foes).flatMap(([type, k]) => Array(k).fill(type)); let el = p.elites || 0;
    for (const type of list) line.push({ type, x: at[0], z: at[1], elite: el-- > 0 });
    poof(at[0], at[1], 1.4); G.shake = Math.max(G.shake, .18);
  }
  function spawn(q) {
    const [x, z] = safeSpot(q.x, q.z, 3, 2.4); makeEnemy(q.type, x, z); const e = enemies.at(-1); if (q.elite) elites.makeElite(e);
    e.max = e.hp = Math.max(1, Math.round(e.max * HORDE.soft.hp)); if (!q.elite) { e.def.dmg = Math.max(1, Math.round(e.def.dmg * HORDE.soft.dmg)); if (e.def.specialScale) e.def.specialScale *= HORDE.soft.dmg; }
    e.def.xp = Math.max(1, Math.round(e.def.xp * share)); burst(x, .6, z, new THREE.Color(2.4, .9, .3), 5);
  }
  function surge(i) { n = i; t = 0; packs = surges[i].map(p => ({ ...p })); sfx('wave'); banner(HORDE.words[i] || '', '', 1.8); $('wave').textContent = `Horde ${i + 1} / ${surges.length}`; }
  return {
    total, share, get at() { return { surge: n, over, waiting: line.length + packs.length, alive: alive() }; },   // for automated checks
    start() { n = -1; t = 0; wait = 2; packs = []; line = []; over = false; G.wave = HORDE.room; $('wave').textContent = 'Horde'; },
    counts() { const c = {}; for (const s of surges) { const k = {}; for (const p of s) for (const f in p.foes) k[f] = (k[f] || 0) + p.foes[f]; for (const f in k) c[f] = Math.max(c[f] || 0, k[f]); } return c; },   // bodies to have ready
    update(dt) {
      if (over) return; G.wave = HORDE.room;
      if (n < 0) { wait -= dt; if (wait <= 0) surge(0); return; }
      t += dt;
      while (packs.length && packs[0].at <= t) send(packs.shift());
      if (line.length) { drip -= dt; if (drip <= 0) { spawn(line.shift()); drip = HORDE.gap; } wait = HORDE.breath; return; }
      if (packs.length) { wait = HORDE.breath; return; }
      const left = alive();
      if (n < surges.length - 1) { if (left <= HORDE.next.left[n]) wait -= dt; if (wait <= 0 || t > HORDE.next.after) surge(n + 1); }
      else if (!left) { over = true; sfx('victory'); banner(HORDE.done, 'victory', 3); $('wave').textContent = 'Cleared'; runTreasure(HORDE.reward, player.position.x, player.position.z); }
    },
  };
})() : null;
globalThis.tfHorde = horde;   // for automated checks
