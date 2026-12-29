// OPEN CAMERA IN THE NEW DROWNED KEEP (switch `newKeep`, docs/NEWKEEP.md): the same job as js/openCamera/keep.js, for a building with floors above each other.
// Heights come from ZONE.deep (js/zones/maps/newKeep.js, js/runs/deep/floors.js), the raising from js/land/lift.js. js/openCamera/index.js asks this file.
import { createLift } from '../land/lift.js';
import { sky, hemi, sun } from '../core.js';
import { DEEP_AIR, DEEP_STONE as LOOK } from '../data/deepLooks.js';
import { Color } from 'three';
import { KEEP, DEEP } from '../data/openCamera.js';
import { FALL } from '../data/openCombat.js';
import { blocks } from '../kit/deep/solids.js';
import { KNEE } from '../runs/deep/floors.js';
import { NEW } from '../data/newLooks.js';
const { createCrew } = NEW.keepCrew ? await import('../runs/deep/crew.js') : {};          // KEEPCREW

export function deepPlace(game) {
  const { ZONE, renderer, scene, player, st, dungeon, enemies, G } = game, { deep } = ZONE, { L, me } = deep, P = player.position, SH = L.shaft; deep.hero = P; let lift = null;
  // His height, asked by everybody. Put somewhere else (a door, a test, back after a fall) he has a new one at once: the one that was told (deep.hint), or the lowest floor there
  let height = me.y, seenX = P.x, seenZ = P.z; Object.defineProperty(me, 'y', { get() { const told = deep.hint, here = told && Math.hypot(told.x - P.x, told.z - P.z) < .4; if (here && Math.abs(told.y - height) > 1) { seenX = P.x; seenZ = P.z; height = told.y; deep.hint = null; if (lift) { lift.hero.h = height; lift.snap = true; } } else if (Math.abs(P.x - seenX) + Math.abs(P.z - seenZ) > 7) { seenX = P.x; seenZ = P.z; const q = deep.hint; height = q && Math.hypot(q.x - P.x, q.z - P.z) < 3 ? q.y : L.lowest(P.x, P.z)?.h(P.x, P.z) ?? height; if (lift) lift.hero.h = height; } return height; }, set(v) { height = v; seenX = P.x; seenZ = P.z; } });
  // ---------- the hero's own floor. Everything without a height of its own is seen from there ----------
  const from = () => me.y + (me.air ? .5 : 0), heightAt = (x, z) => L.heightFrom(x, z, me.y) ?? me.y;
  const S = .5, [X0, Z0, X1, Z1] = L.box, nx = Math.ceil((X1 - X0) / S) + 1, nz = Math.ceil((Z1 - Z0) / S) + 1, ground = new Float32Array(nx * nz);
  const texel = (i, j) => { const x = X0 + i * S, z = Z0 + j * S, s = L.pick(x, z, me.y, KNEE, 2.2); return s ? s.h(x, z) : me.y; };
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++) ground[k++] = texel(i, j);
  // who follows a walker: the hero by his real height, enemies on the lowest floor
  let own = true; function follow() {
    const hero = own, f = { x: 0, z: 0, h: null, under: false, bridge: null }; own = false;
    f.to = (x, z) => {
      if (!hero) { const s = L.lowest(x, z); f.x = x; f.z = z; f.h = s ? s.h(x, z) : f.h ?? 0; return f; }
      if (f.h === null) { f.h = me.y; const q = deep.hint; if (q && Math.hypot(q.x - x, q.z - z) < 3) f.h = q.y; deep.hint = null; }          // put somewhere else: the one who did it said how high
      const y = lift?.air ?? f.h, s = L.pick(x, z, y, lift?.air != null ? .5 : KNEE); f.x = x; f.z = z; if (s) f.h = s.h(x, z); me.y = lift?.air ?? f.h; me.air = lift?.air != null; if (!me.air && s) me.stand = s; return f;
    }; return f;
  }
  const HH = { x0: X0, z0: Z0, step: S, nx, nz, ground, bridges: [], heightAt, groundAt: heightAt, deckAt: () => null, follow, land: { water: -200 }, clearAt: (x, z) => L.clear(x, z, me.y, me.air ? .6 : KNEE) - .3 };
  lift = createLift({ renderer, scene, heights: HH, player, st }); sky.userData.tfSky = true; lift.addLand(deep.root);
  // the picture of the heights is painted again when he changes floors, only where there is more than one floor
  const areas = [[SH.at[0] - SH.r - 1, SH.at[1] - SH.r - 1, SH.at[0] + SH.r + 1, SH.at[1] + SH.r + 1], ...['lookout', 'crypt'].map(id => { const b = L.by[id].box; return [b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3]; }), (b => [b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3])(L.list.find(s => s.id === 'altar').box)].map(([a, b, c, d]) => { const i = Math.floor((a - X0) / S), j = Math.floor((b - Z0) / S); return { i, j, w: Math.ceil((c - X0) / S) - i, h: Math.ceil((d - Z0) / S) - j, mid: [(a + c) / 2, (b + d) / 2], r: Math.hypot(c - a, d - b) / 2 }; }); let painted = me.y;
  function repaint() { painted = me.y; for (const a of areas) { if (Math.hypot(a.mid[0] - P.x, a.mid[1] - P.z) > a.r + 30) { a.old = true; continue; } const px = new Float32Array(a.w * a.h * 2); let k = 0; for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++) { const y = texel(a.i + i, a.j + j); px[k++] = y; px[k++] = y; } lift.repaint(a.i, a.j, a.w, a.h, px); a.old = false; } }

  // ---------- the camera ----------
  const block = blocks(L), solid = (x, z, under, y) => Math.max(L.solid(x, z, y ?? from()), block(x, z, y ?? from())), ceiling = (x, z) => L.ceiling(x, z, me.y);
  const land = { solids: [], plants: [], start: ZONE.playerStart, farFog: null, dungeon: true };
  const vale = { lift, land, parts: [], foes: null, root: null, lookFar: false, pace: () => 1, clearSeat() {}, clickAt: () => false, views: null }; createCrew?.(game, vale);
  const looks = dungeon.looks, step = looks.update; looks.update = function (dt, t) { for (const p of vale.parts) p.update?.(dt); return step.call(this, dt, t); };
  const scale = dungeon.moveScale; dungeon.moveScale = () => (scale?.() ?? 1) * vale.pace();
  const again = dungeon.start; dungeon.start = (...a) => { for (const p of vale.parts) p.reset?.(); return again(...a); };
  // a shut gate throws him back to where he stood: at the height he had there
  const hold = dungeon.constrain; let good = me.y; dungeon.constrain = p => { if (p === P && lift.air != null) return; /* in the air nothing is decided: where he comes down counts (js/openCamera/jump.js, `allowed`) */ if (p === P) me.air = false; const x = p.x, z = p.z; hold(p); if (p !== P) return; if (p.x !== x || p.z !== z) { deep.hint = { x: p.x, z: p.z, y: good }; lift.hero.h = good; me.y = good; } else if (!me.air) good = lift.hero.h ?? good; };
  // may he be here at all? (he fell past a shut gate)
  // Where he may come down is settled when he leaves the ground: a room that shuts its gates while he falls into it is fine
  let may = null; const allowed = () => { const b = L.sideOf(P.x, P.z); return !may || b < 0 || may.has(b); }, leave = () => { const a = L.sideOf(P.x, P.z); may = a < 0 || !dungeon.passable ? null : L.reach(a, dungeon.passable); };

  // posts and pillars, and the columns the bosses raise: too thin to be a wall for the camera, but it may not stand in one of them
  const inside = (x, y, z) => { for (const [a, h, b, r] of LOOK.ship) if ((a - x) ** 2 + (h - y) ** 2 + (b - z) ** 2 < r * r) return true; /* KEEPDRESS */ for (const c of game.circles) if (c.r < 1.6 && y < me.y + DEEP.post && Math.abs(c.x - x) < 2.6 && Math.hypot(c.x - x, c.z - z) < c.r + .5) return true; for (const c of deep.solids) if (y < c.y + (c.tall || 1.4) && y > c.y - 1 && Math.abs(c.x - x) < 2 && Math.hypot(c.x - x, c.z - z) < c.r + .4) return true; return false; };

  // ---------- what isn't drawn: rooms behind closed walls ----------
  // from every room or way: itself, what it leads to, and what one sees through the next door
  const ways = L.paths.map(p => [p.id, L.rooms[p.from].id, L.rooms[p.to].id]), home = id => /^s[A-Z]/.test(id) || ['tower', 'landing', 'ropes'].includes(id) ? 'shaft' : id, isStair = id => /^way\d/.test(id), next = new Map();
  const tie = (a, b) => { if (a === b) return; for (const [u, v] of [[a, b], [b, a]]) { if (!next.has(u)) next.set(u, new Set()); next.get(u).add(v); } }; for (const [id, a, b] of ways) { if (isStair(id)) continue; const from = id === 'nookWay' ? 'look1' : id === 'behindWay' ? 'wet1' : home(a); tie(id, from); tie(id, home(b)); }
  const sees = new Map(); for (const id of next.keys()) { const seen = new Set([id]); let edge = [id]; for (let k = 0; k < DEEP.doors; k++) { const more = []; for (const a of edge) for (const b of next.get(a) || []) if (!seen.has(b)) { seen.add(b); more.push(b); } edge = more; } sees.set(id, seen); }
  const pieces = deep.root.children.map(o => ({ o, id: o.userData.deep?.startsWith('shaft') ? 'shaft' : home(o.userData.deep || 'shaft') })); let shown = '';
  function frame(cam) {
    const s = L.inShaft(cam.position.x, cam.position.z) ? 'shaft' : (q => q ? home(q.id) : shown)(L.pick(cam.position.x, cam.position.z, cam.position.y + lift.base - .3, .3)); if (s && s !== shown) { shown = s; const see = sees.get(isStair(s) ? 'shaft' : s); for (const p of pieces) p.o.visible = !see || p.id === 'all' || see.has(p.id); }
    for (const e of enemies) { if (e.dead) continue; const off = Math.hypot(e.g.position.x - cam.position.x, e.g.position.z - cam.position.z) > KEEP.foes; if (off && e.g.visible) { e.g.visible = false; e.farOff = true; } else if (!off && e.farOff) { e.farOff = false; e.g.visible = true; } }
  }
  // ---------- the light on everybody and the haze: how deep he is, or which hall he stands in ----------
  const mixAir = (a, b, k) => Object.fromEntries(Object.keys(a).map(q => [q, a[q]?.isColor ? a[q].clone().lerp(b[q], k) : a[q] + (b[q] - a[q]) * k])), ready_ = a => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'string' ? new Color(v) : v])), AIR = Object.fromEntries(Object.entries(DEEP_AIR).map(([k, v]) => [k, Array.isArray(v) ? v.map(([y, a]) => [y, ready_(a)]) : ready_(v)]));
  const inHeight = y => { const S = AIR.shaft; for (let i = 1; i < S.length; i++) if (y > S[i][0]) return i === 1 && y > S[0][0] ? S[0][1] : mixAir(S[i][1], S[i - 1][1], (y - S[i][0]) / (S[i - 1][0] - S[i][0])); return S.at(-1)[1]; };
  let now = null, goal = null, where = null, wait = 0; function air(dt) {
    if ((wait -= dt) <= 0 || !goal) { wait = .15; const s = L.pick(P.x, P.z, me.y), id = s?.id, far = Math.abs(me.y - (where ?? me.y)) > 12; where = me.y; goal = AIR[id] || (s?.kind === 'way' && !/^way/.test(id) && AIR.passage ? mixAir(inHeight(me.y), AIR.passage, .5) : inHeight(me.y)); if (!now || far) now = mixAir(goal, goal, 0); }
    const k = Math.min(1, dt * 1.8); for (const q in goal) if (goal[q].isColor) now[q].lerp(goal[q], k); else now[q] += (goal[q] - now[q]) * k;
    hemi.color.copy(now.sky); hemi.groundColor.copy(now.ground); hemi.intensity = now.strength; sun.color.copy(now.sun); sun.intensity = now.sunStrength; if (scene.fog) { scene.fog.color.copy(now.fog); scene.fog.density = now.density; }
  }
  let told = -1; const before = dt => { if (told === G.t) return; told = G.t; lift.update(dt); air(dt); if (Math.abs(me.y - painted) > 1 || areas.some(a => a.old && Math.hypot(a.mid[0] - P.x, a.mid[1] - P.z) < a.r + 25)) repaint(); };
  const ready = scene.onBeforeRender; scene.onBeforeRender = function (...a) { before(0); return ready.apply(this, a); };          // scenes with a camera of their own never ask `before`

  return { deep: true, vale, lift, before, frame, H: HH, land, solid, ceiling, dungeon: true, rig: { ...KEEP.rig, ...DEEP.rig, inside }, L, sea: -999, wet: () => false, allowed, fallsBack: far => far >= FALL.dead,
    leave, arrive(s) { deep.hint = { x: s.x, z: s.z, y: s.y }; }, look: () => Math.atan2(Math.sin(player.rotation.y), -Math.cos(player.rotation.y)) * 180 / Math.PI,
    hidden(eye, x, y, z) { const ey = eye.y + lift.base, dx = x - eye.x, dy = y - ey, dz = z - eye.z, l = Math.hypot(dx, dy, dz), n = Math.ceil(l / .5); for (let i = 1; i < n; i++) { const k = i / n, h = ey + dy * k; if (L.solid(eye.x + dx * k, eye.z + dz * k, h) > h) return true; } return false; } };
}
