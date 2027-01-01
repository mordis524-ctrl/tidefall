// THE DROWNED KEEP IN PHOTO MODE: its rooms fill up by themselves here. In the game enemies and bosses only come when a fight starts, and in photo mode none ever does.
//   const keep = createKeep({ game, L, at })       L = the building (js/runs/deep/floors.js), at = where the camera is, true heights
//   keep.step()      fills the rooms near the camera and empties those far away      keep.holds = (x, z) => true: somebody there is being looked at, leave him
//   keep.kinds(room) what one meets there, out of the room's own waves and groups      keep.boss(type) how the boss of a room comes and goes (js/photo/acts/bosses.js)
import { KEEP } from '../data/photoActs.js';
import { giveBody } from '../enemyPool.js';

export function createKeep({ game, L, at }) {
  const { G, enemies, ZONE } = game, map = ZONE.map, full = new Map(), bosses = {}; let now = null, wait = 0;
  const kinds = r => { const n = new Map(), add = (mix, k = 1) => { for (const t in mix || {}) n.set(t, Math.max(n.get(t) || 0, mix[t] * k)); }; for (const w of [...(r.def.waves || []).flat(), ...(r.def.groups || []).flat()]) { add(w.mix); add(w.plus); add(w.eliteMix); } return [...n].sort((a, b) => b[1] - a[1]).map(q => q[0]); };
  const list = r => { const k = kinds(r), out = [...k]; for (let i = 0; out.length < KEEP.most && i < k.length * (KEEP.each - 1); i++) out.push(k[i % k.length]); return out.slice(0, KEEP.most); };
  const floor = (x, z) => L.lowest(x, z), good = (r, x, z) => { const s = floor(x, z); return !!s && s.kind === 'room' && Math.abs(s.h(x, z) - r.y) < 1.3 && L.clear(x, z, s.h(x, z)) > 1.1 && !game.circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .9 && !(Math.abs((c.y ?? r.y) - r.y) > 4)); };
  function spots(r, n) {          // around the middle of the room, from the middle outward, nobody too close to the next
    const out = []; for (let d = 2.4; d < 13 && out.length < n; d += 1.1) for (let i = 0; i < 9 && out.length < n; i++) { const a = i * 2.399 + d * 1.7, x = r.c[0] + Math.sin(a) * d, z = r.c[1] + Math.cos(a) * d; if (good(r, x, z) && out.every(q => Math.hypot(q[0] - x, q[1] - z) > KEEP.apart)) out.push([x, z]); } return out;
  }
  function still(e, face) { e.calm = { step: () => false, group: [e], camp: {}, deaf: 1e9, seenHp: e.hp }; e.spawn = 1; e.g.scale.setScalar(1); e.face = e.g.rotation.y = face; for (const c of e.g.children) if (c.isSprite) c.visible = false; }
  function remove(e) { const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); game.clearAim(e); e.g.removeFromParent(); if (e.pooled) giveBody(e); e.dead ||= 1; }
  function fill(r) { const who = list(r), put = spots(r, who.length), mine = []; G.wave = r.def.level || 1; put.forEach(([x, z], i) => { game.makeEnemy(who[i], x, z); const e = enemies.at(-1); still(e, Math.atan2(r.c[0] - x, r.c[1] - z) + (i % 3 - 1) * .5); mine.push(e); }); full.set(r, mine); }
  function empty(r) { for (const e of full.get(r)) remove(e); full.delete(r); }

  // ---------- the two bosses: whoever is closer stands there. The game knows one boss at a time ----------
  for (const r of L.rooms) if (r.def.boss) { const last = !!r.def.last, type = last ? map.last.boss : 'captain', from = last ? ZONE.lastSpawn : ZONE.deep.L.by.table.def.seat, stand = last ? ZONE.lastSpawn : [r.c[0] + KEEP.captain[0], r.c[1] + KEEP.captain[1]], face = 0; bosses[type] = { r, type, from, stand, face, sits: !last }; }          // sits: the Captain sits in his chair by himself (js/runs/deep/seat.js), and the real one comes when he is clicked
  function come(b) { G.wave = b.r.def.level || 4; game.spawnBoss(true, { type: b.type, at: b.stand }); const e = G.boss; still(e, b.face); e.cue = null; e.roar = 0; now = b; return e; }
  function go() { const e = G.boss; game.resetBoss(); if (e) remove(e); now = null; }
  const away = r => { const a = at(); return [Math.max(0, Math.hypot(a[0] - r.c[0], a[1] - r.c[1]) - Math.max(r.rx || 10, r.rz || 10) * .6), Math.abs(a[2] - r.y - 3)]; };

  const api = {
    kinds: list, holds: null,
    boss: type => { const b = bosses[type]; return b && { game, stand: [...b.stand, b.face], start: b.from, spawn: () => come(b), gone: () => go() }; },
    step(dt) {
      if ((wait -= dt) > 0) return; wait = .3; const mine = r => !!api.holds?.(r);
      for (const r of L.rooms) { if (r.def.boss || !kinds(r).length) continue; const [d, h] = away(r), is = full.has(r); if (!is && d < KEEP.near && h < KEEP.high) { fill(r); return; } if (is && (d > KEEP.gone || h > KEEP.high * 1.6) && !mine(r)) empty(r); }
      if (Object.values(bosses).some(b => mine(b.r))) return; let best = null, least = KEEP.bossNear; for (const b of Object.values(bosses)) { const [d, h] = away(b.r), q = d + h * 1.2; if (q < least) { least = q; best = b; } } if (best && best !== now) { if (now) go(); if (!best.sits) come(best); }
    },
    // who can be clicked before he is there, and the view from the jump list
    get stands() { return Object.values(bosses).filter(b => b.sits && G.boss?.type !== b.type).map(b => ({ x: b.from[0], z: b.from[1], high: 3.1, r: 1.1, come: () => { if (now) go(); return come(b); } })); },
    view: r => Object.values(bosses).some(b => b.r === r && b.sits) ? KEEP.table : null,
    get rooms() { return full; }, get now() { return now; },
  };
  return api;
}
