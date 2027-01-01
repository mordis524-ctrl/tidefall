// THE DIRECTOR OF A DUNGEON MAP (places and ways, js/runs/mapLayout.js). It has the same outside as js/runs/runDirector.js, which still runs
// the shuffled line of rooms: start, update, constrain, shutOut, follow, info, rooms, gates.
// Everything both players must agree on is in ONE plain object, S. The host changes S; `show` compares it with what this browser last
// showed and plays the difference (gates, banners, chests, water). So the friend's browser, a friend who comes back, and a hero who
// died all work the same way: they get S and show it.
//   S = { cur: room number, st: ['ahead' | 'seen' | 'active' | 'cleared'], open: { pathId: 1 }, tide: 'low' | 'warn' | 'high' | null, flags: { name: value } }
// What single rooms do is in a rules file (js/runs/keepRooms.js): { host(dt, S), frame(dt, t, S), flag(name, value, quiet), wet(x, z), still() ... }
import { createMapFoes } from './mapFoes.js';
import { createTide } from './tide.js';

function mulberry(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function createMapDirector({ map, layout, hooks, looks, colliders, rng, seed, makeRules }) {
  const { rooms, paths, gates, by } = layout, shown = layout.shown, say = map.say || {}, hyp = Math.hypot, copy = o => JSON.parse(JSON.stringify(o));
  const party = () => hooks.party(), me = () => hooks.heroPos(), host = () => !hooks.follows();
  let S = null, last = null, live = false, lastGood = null, wait = 0, wave = -1, queue = [], spawnT = 0, waves = [], groups = [], bossT = -1, told = '', named = -1, nameT = 0, gateOpen = [], lostT = new Map(), heroRoom = 0, farT = 0, outT = 0;
  const parentOf = i => rooms[i].def.parent ? by[rooms[i].def.parent].i : i;
  const tide = map.tide ? createTide(map.tide, layout.floorAt, (x, z) => { const r = layout.roomAt(x, z); return r?.def.dry ? rules.level?.(r, x, z) ?? -9 : null; }) : null;
  const G = { get S() { return S; }, map, layout, party, me, hooks, looks, tide, colliders, host, say, by, last: () => end,
    set(name, v = 1) { S.flags[name] = v; }, get: name => S.flags[name], open(id) { S.open[id] = 1; }, alive: i => hooks.foes().filter(e => !e.dead && e.place === i), spawn: (...a) => spawn(...a), clear: i => clear(i), waves: () => ({ wave, queued: queue.length, left: waves.length - 1 - wave }), time: hooks.time };
  const rules = makeRules ? makeRules(G) : {};
  // THE LAST FIGHT: only a map with somebody in `last` (js/data/dungeons/) has one. Its door opens when rules say S.open[<the way>] = 1
  const miniId = rooms.find(r => r.def.boss && !r.def.last)?.id;
  const end = rooms.find(r => r.def.last) || null, endWay = end && paths.find(p => p.to === end.i && p.def.opens === 'final'), D = end ? hooks.door : null; let coming = false;
  const foes = createMapFoes({ layout, game: { party, time: hooks.time, clearAim: hooks.clearAim, updAim: hooks.updAim, fire: hooks.fire, aim: hooks.aim, mayStart: hooks.mayStart, remove: hooks.remove, sprung: e => { hooks.splash(e.g.position.x, e.g.position.z); rules.sprung?.(e.mapSlot.k); },
    make: (type, x, z, o) => { hooks.setWave(o.level); const e = hooks.make(type, x, z, o); if (e) e.place = o.room; return e; } } });

  // ---------- gates ----------
  const circles = gates.map(g => { const out = []; for (let s = -g.w / 2 - .5; s <= g.w / 2 + .51; s += .6) out.push({ x: g.x + g.nx * s, z: g.z + g.nz * s, r: .5, y: layout.me ? g.y : undefined /* NEWKEEP: floors above each other, a door only stops whoever stands on its own */ }); return out; });
  const unlocked = p => !p.def.opens || !!S.open[p.id];
  const locked = p => [p.from, p.to].some(i => rooms[i].def.lock && S.st[i] === 'active');
  const byDoor = p => !!D && p === endWay;   // the real boss door: nobody walks through it, its scene takes you in
  const passable = p => p.gate == null || gateOpen[p.gate] !== false;
  function setGate(k, open, quiet) {
    if (gateOpen[k] === open) return; const first = gateOpen[k] === undefined; gateOpen[k] = open;
    for (const c of circles[k]) { const i = colliders.indexOf(c); if (open && i >= 0) colliders.splice(i, 1); if (!open && i < 0) colliders.push(c); }
    looks.gate(k, open, quiet || first); if (!quiet && !first && !gates[k].path.secret && hyp(me().x - gates[k].x, me().z - gates[k].z) < 30) hooks.sfx(open ? 'gateOpen' : 'gateShut');
  }

  // While the last one stands, a low iron rail shuts the mouth of the room: the way behind you is no dry place to wait in
  const mouth = endWay ? (() => { const q = endWay.at(endWay.sb), out = []; for (let s = -endWay.w / 2 - .4; s <= endWay.w / 2 + .41; s += .6) out.push({ x: q.x - q.uz * s, z: q.z + q.ux * s, r: .5 }); return out; })() : [];
  function shutMouth(on) { if (!endWay) return; for (const c of mouth) { const i = colliders.indexOf(c); if (!on && i >= 0) colliders.splice(i, 1); if (on && i < 0) colliders.push(c); } looks.rail?.(endWay, on); }

  // ---------- showing S ----------
  function show(quiet) {
    const was = last; last = copy(S);
    for (const g of gates) setGate(g.k, unlocked(g.path) && !locked(g.path) && !byDoor(g.path) && !rules.shut?.(g.path.id, S), quiet);
    if (D) { const inside = S.st[end.i] !== 'ahead'; looks.hideGate(endWay.gate, !inside); if (inside) D.hide(); else if (!S.flags.door) D.ready(!!S.open[endWay.id]); }
    if (end) { hooks.nextBoss(!!S.flags.mini); shutMouth(S.st[end.i] === 'active'); }
    looks.ways(p => unlocked(p) && !locked(p) && !p.secret, S);
    if (!was || quiet) { for (const k in S.flags) rules.flag?.(k, S.flags[k], true); chests(true); progress(); return; }
    for (const i in S.st) if (S.st[i] !== was.st[i]) {
      const r = rooms[i]; if (S.st[i] === 'active') { hooks.banner(r.def.name, '', 1.8); if (r.def.secret) hooks.toast(say.secret); }
      else if (S.st[i] === 'cleared' && r.def.lock && !r.def.boss) hooks.banner('Room cleared', '', 1.6);
    }
    for (const p of paths) if (S.open[p.id] && !was.open[p.id]) { if (say[p.id]) hooks.toast(say[p.id]); if (p.def.keep) hooks.keep(p.id); }
    if (D && S.flags.door && !was.flags.door) openEnd();
    if (S.tide !== was.tide) rules.tide?.(S.tide, was.tide);
    for (const k in S.flags) if (JSON.stringify(S.flags[k]) !== JSON.stringify(was.flags[k])) { rules.flag?.(k, S.flags[k], false); if (k.startsWith('chest:')) openChest(k.slice(6)); }
    if (S.cur !== was.cur || S.st.join() !== was.st.join()) progress();
  }
  function progress() { looks.progress(S.cur, shown.map(r => S.st[r.i] === 'cleared' ? 'cleared' : 'ahead'), shown.map(r => r.type)); hooks.hud(rooms[S.cur].def.boss ? 'Boss' : `Room ${S.cur + 1} / ${shown.length - 1}`); }
  // The real door (js/game/bossScene.js): hands on it, it swings open, black, and you stand inside. Both browsers play it for themselves.
  function openEnd() { if (coming) return; coming = true; D.open(() => { coming = false; putIn(); if (host()) { activate(end.i); bossT = .02; commit(); } }); }
  function putIn() { const g = gates[endWay.gate], p = endWay.at(Math.min(endWay.length, endWay.sb + 2.5)); lastGood = null; hooks.teleport(p.x, p.z, Math.atan2(g.ux, g.uz)); }
  function commit() { const now = JSON.stringify(S); if (now === told) return; told = now; show(false); hooks.keepRun?.(S); hooks.tell('map', S); }

  // ---------- chests: one per room that has `chest`, and what the room's rules add ----------
  const boxes = () => rooms.filter(r => r.def.chest);
  function chests(quiet) { for (const r of boxes()) { const x = r.c[0] + r.def.chest[0], z = r.c[1] + r.def.chest[1]; looks.chest(r.id, x, z, !!S.flags['chest:' + r.id], r.def.face); const c = r.box0 ??= { x, z, r: .85, y: layout.me ? r.y : undefined /* NEWKEEP: the chest under the altar stopped people in the chapel above it */ }; if (!colliders.includes(c)) colliders.push(c); } }
  function openChest(id) { const r = by[id], x = r.c[0] + r.def.chest[0], z = r.c[1] + r.def.chest[1]; looks.chestOpen(id); hooks.sfx('chestOpen'); hooks.treasure(r, x, z); }

  // ---------- a locked room ----------
  function activate(i) {
    const r = rooms[i]; S.st[i] = 'active'; S.cur = parentOf(i); wave = -1; queue = []; waves = r.def.waves ? r.def.waves[Math.floor(mulberry(seed + i * 77)() * r.def.waves.length)] : [];
    hooks.setWave(r.def.level || 1); if (r.def.boss) bossT = 1.3; else wait = 1.6; rules.start?.(r, S);
  }
  function pick(mix) { const T = Object.keys(mix), sum = T.reduce((a, t) => a + mix[t], 0); let r = rng() * sum; for (const t of T) { r -= mix[t]; if (r <= 0) return t; } return T[T.length - 1]; }
  function nextWave(i) {
    const W = waves[++wave], ne = W.elites || 0; queue = [];
    for (let k = 0; k < W.count; k++) queue.push({ type: pick(k < ne && W.eliteMix ? W.eliteMix : W.mix), elite: k < ne });
    for (const t in W.plus || {}) for (let k = 0; k < W.plus[t]; k++) queue.unshift({ type: t }); spawnT = 0;
  }
  function spawn(i, q) {
    const r = rooms[i], all = party(), far = r.spawns.filter(([x, z]) => all.every(h => hyp(x - h.x, z - h.z) > 5)), pool = far.length ? far : r.spawns, [x, z] = pool[Math.floor(rng() * pool.length)];
    hooks.setWave(r.def.level || 1); const e = hooks.make(q.type, x + (rng() - .5), z + (rng() - .5), { elite: q.elite, rare: true, softer: waves.some(w => w.elites) }); if (e) { e.place = i; hooks.splash(x, z); } return e;
  }
  function clear(i) {
    const r = rooms[i]; S.st[i] = 'cleared'; queue = []; wave = -1;
    for (const p of paths) if (p.def.opens === r.id) S.open[p.id] = 1; rules.cleared?.(r, S);
  }
  const doneRoom = i => S.st[i] === 'cleared';

  // ---------- every frame, host only ----------
  function update(dt) {
    if (!live) return; const all = party();
    // which rooms the heroes stand in
    for (const h of all) {
      const r = layout.roomAt(h.x, h.z); if (!r || r.closed) continue; const deep = layout.polyEdgeDist(h.x, h.z, r.poly);
      if (h === all[0] || h.me) heroRoom = r.i; if (deep < 1) continue;
      if (r.def.lock && S.st[r.i] === 'ahead') {
        const here = all.filter(o => layout.inPoly(o.x, o.z, r.poly) && layout.polyEdgeDist(o.x, o.z, r.poly) > 1.7);
        if (here.length === all.length && !hooks.hold?.(here)) activate(r.i); else if (here.length) hooks.waiting?.(here, dt); if (here.length) break;
      } else if (S.st[r.i] === 'ahead') { S.st[r.i] = r.def.groups ? 'seen' : 'cleared'; if (S.st[r.i] === 'cleared') clear(r.i); }
    }
    const act = rooms.findIndex((r, i) => S.st[i] === 'active');
    if (act < 0 && all.length) S.cur = parentOf(heroRoom); else if (act >= 0) S.cur = parentOf(act);
    // everybody stands at the last door, and it is open to them
    if (D && S.open[endWay.id] && S.st[end.i] === 'ahead' && !S.flags.door && all.length) { const here = all.filter(h => D.near(h)); if (here.length === all.length && !hooks.hold?.(here)) S.flags.door = 1; else if (here.length) hooks.waiting?.(here, dt); }
    // its waves
    if (act >= 0) {
      const r = rooms[act], mine = hooks.foes().filter(e => !e.dead && (e.place ??= act) === act);
      if (r.def.boss) { if (bossT > 0 && (bossT -= dt) <= 0) hooks.spawnBoss(r); }
      else if (wait > 0) { if ((wait -= dt) <= 0) nextWave(act); }
      else if (queue.length) { if ((spawnT -= dt) <= 0) { spawn(act, queue.shift()); spawnT = .32; } }
      else if (mine.length <= 1 && wave + 1 < waves.length) { nextWave(act); hooks.say(`Wave ${wave + 1} of ${waves.length}`); }
      else if (!mine.length && wave + 1 >= waves.length) clear(act);
      // nobody may keep a room shut from the wrong side of its walls
      for (const e of mine) { if (e.def.boss) continue; const p = e.g.position, bad = layout.sideOf(p.x, p.z) !== act || !layout.stand(p.x, p.z), t = bad ? (lostT.get(e) || 0) + dt : 0; lostT.set(e, t); if (t > 2.5) { const [x, z] = r.spawns[Math.floor(rng() * r.spawns.length)]; p.x = x; p.z = z; lostT.set(e, 0); } }
    }
    // the ones who live here
    foes.update(groups, dt, S.tide === 'high' && (tide?.level ?? 0) > 0);
    for (const r of rooms) if (S.st[r.i] === 'seen' && groups.every(g => g.room !== r.i || g.done || g.def.job === 'perch')) clear(r.i);
    // a way that opens from its far side only
    if ((farT -= dt) <= 0) { farT = .1; for (const p of paths) if (p.def.opens === 'far' && !S.open[p.id]) { const g = gates[p.gate]; if (all.some(h => layout.sideOf(h.x, h.z) === p.from && hyp(h.x - g.x, h.z - g.z) < 2.7)) S.open[p.id] = 1; } }
    if (tide) { if (!S.tide && S.st[by[map.tide.from].i] !== 'ahead') tide.start(S, 7); tide.clock(S, dt, all.some(h => map.tide.still.includes(rooms[parentOf(Math.max(0, layout.sideOf(h.x, h.z)))].id)) || !!S.flags.calm); }
    // chests
    if (!map.chestPress) for (const r of boxes()) if (!S.flags['chest:' + r.id] && (!r.def.lock || doneRoom(r.i))) { const x = r.c[0] + r.def.chest[0], z = r.c[1] + r.def.chest[1]; if (all.some(h => hyp(h.x - x, h.z - z) < 2.1)) S.flags['chest:' + r.id] = 1; }
    rules.host?.(dt, S, all); commit();
  }
  // every frame, every browser: the water, room names, things in the rooms
  function frame(dt, t) {
    looks.update(dt, t); if (!S) return; const h = me(), r = layout.roomAt(h.x, h.z);
    if (tide) { tide.move(S, dt); looks.water?.(tide.level, t); }
    if (r && !r.closed && r.i !== named && layout.polyEdgeDist(h.x, h.z, r.poly) > 1.2) { named = r.i; if (!r.def.lock || S.st[r.i] === 'cleared') hooks.banner(r.def.name, '', 1.8); }
    if ((nameT -= dt) <= 0) for (const g of gates) if (gateOpen[g.k] === false && !(g.path.def.opens === 'final' && rules.ready?.(S, g.path.id)) /* NEWKEEP: it waits for the button */ && !locked(g.path) && !g.path.secret && (g.path.def.hint || ['final', 'far', miniId].includes(g.path.def.opens))) {
      const near = hyp(h.x - g.x, h.z - g.z); if (near > (g.path.def.opens === 'final' ? 4.2 : 3)) continue; const side = layout.sideOf(h.x, h.z); if (g.path.def.opens !== 'final' && side !== (g.path.def.hint ? g.path.from : g.path.to)) continue;
      nameT = 6; hooks.toast(g.path.def.opens === 'final' ? say.shut : say[g.path.def.hint] || say.far); if (g.path.def.opens === 'final') hooks.sfx('lampOut'); break;
    }
    // a room's gates shut and this hero is on the wrong side of them (pulled along, thrown back): bring them in before the fight waits forever
    const act = S.st.indexOf('active'), out = act >= 0 && r?.i !== act && !coming && !hooks.busy?.() && shutFrom(act); outT = out ? outT + dt : 0;
    if (outT > 2) { outT = 0; const w = paths.find(p => p.to === act && p.gate != null) || paths.find(p => p.to === act), q = w.at(Math.min(w.length, w.sb + 2)); lastGood = null; hooks.teleport(q.x, q.z, Math.atan2(q.ux, q.uz)); }
    rules.frame?.(dt, t, S);
  }
  const shutFrom = i => { const h = me(), a = layout.sideOf(h.x, h.z); return a >= 0 && a !== i && !layout.reach(a, passable).has(i); };

  // ---------- holding heroes ----------
  // A closed gate can't be passed by a roll, a jump or a blink: you stay in the part of the map you can walk to.
  function constrain(p) {
    if (!S) return; const b = layout.sideOf(p.x, p.z); if (b < 0) return;
    if (lastGood) { const a = lastGood.i; if (a !== b && !layout.reach(a, passable).has(b)) { p.x = lastGood.x; p.z = lastGood.z; return; } lastGood.x = p.x; lastGood.z = p.z; lastGood.i = b; } else lastGood = { x: p.x, z: p.z, i: b };
  }
  function shutOut(x, z) { if (!S) return false; const a = layout.sideOf(me().x, me().z), b = layout.sideOf(x, z); return a >= 0 && b >= 0 && a !== b && !layout.reach(a, passable).has(b); }

  // ---------- starting, and starting a room again ----------
  function putAt(i) { const [ox, oz] = D && i === end.i ? D.outside() : [], e = ox === undefined ? layout.entry(i) : { x: ox, z: oz, yaw: D.yaw() }; lastGood = null; hooks.teleport(e.x, e.z, e.yaw, e.y /* NEWKEEP */); }
  function local() { wait = 0; wave = -1; queue = []; bossT = -1; lostT = new Map(); named = -1; }
  function fresh(i) {
    S = { cur: parentOf(i), st: rooms.map(() => 'ahead'), open: {}, tide: null, flags: {}, seed }; for (const id of hooks.kept()) if (paths.some(p => p.id === id && p.def.keep)) S.open[id] = 1;
    // started further in (a test link): everything before it is done
    for (const r of rooms) if (r.i < i && !r.def.secret) { S.st[r.i] = 'cleared'; for (const p of paths) if (p.def.opens === r.id) S.open[p.id] = 1; if (r.def.boss) S.flags.mini = 1; }
    if (i > 0) for (const p of paths) if (p.def.opens === 'far' && p.from < i && !rooms[p.from].def.secret && (p.def.keep || p.from + 1 < i)) S.open[p.id] = 1;
    tide?.reset(); if (tide && S.st[by[map.tide.from].i] !== 'ahead') tide.start(S, 12);
    // who is where today: the run's seed decides, so both players and a restart agree
    const r = mulberry(seed * 13 + 5); groups = []; for (const R of rooms) for (const entry of R.def.groups || []) { const def = Array.isArray(entry) ? entry[Math.floor(r() * entry.length)] : entry; groups.push(groupOf(R, def, r)); }
    const lead = groups.filter(g => g.def.job === 'camp' || g.def.job === 'guard'); if (lead.length) { const g = lead[Math.floor(r() * lead.length)]; g.left[0].elite = true; }
    // EVERSHORE: he closed the browser, or went outside for a while: what he did in here is still done, and he stands at the door of the room he was in
    const past = i === 0 && hooks.lastRun?.(); if (past) { rooms.forEach(R => { if (past.st[R.id] === 'cleared') S.st[R.i] = 'cleared'; }); Object.assign(S.open, past.open); Object.assign(S.flags, past.flags); delete S.flags.door; groups = groups.filter(g => S.st[g.room] !== 'cleared'); i = by[past.at]?.i ?? 0; S.cur = parentOf(i); }
    last = null; told = ''; local(); coming = false; looks.reset(); if (gateOpen.length) gateOpen = gateOpen.map(() => undefined); rules.reset?.(S); live = true; show(true); putAt(i); if (!host()) last = null;   // the friend's first news from the host is how things are, not what just happened
    if (i === 0) { const e = layout.entry(0); looks.arrive(e.x, e.z); hooks.banner(map.name, '', 2); named = 0; }
    if (host()) { told = JSON.stringify(S); hooks.tell('map', S); }
  }
  function groupOf(R, def, r) {
    const T = Object.keys(def.mix), sum = T.reduce((a, t) => a + def.mix[t], 0), left = [];
    for (let k = 0; k < def.count; k++) { let v = r() * sum, type = T[0]; for (const t of T) { v -= def.mix[t]; if (v <= 0) { type = t; break; } } left.push({ type, k, elite: k < (def.elite || 0) }); }
    return { room: R.i, level: R.def.level || 1, def, x: R.c[0] + def.at[0], z: R.c[1] + def.at[1], rx: R.c[0], rz: R.c[1], face: def.face ?? 0, left, foes: [], wakeAt: def.wake || map.coat?.wake || 3 };
  }
  // A hero died (or both did): back to the door of the room, what was opened stays open, and the ones who live here mend.
  function retry(i) {
    if (S.st[i] === 'active') S.st[i] = 'ahead'; for (const r of rooms) if (S.st[r.i] === 'active') S.st[r.i] = 'ahead';
    for (const g of groups) { g.foes = []; g.placed = g.awake = false; }
    coming = false; delete S.flags.door; local(); rules.again?.(S); if (tide && S.tide) tide.start(S, 10); show(true); putAt(i); if (host()) { told = ''; commit(); }
  }
  function start(i = 0, o = {}) {
    if (live && (o.wait || (i > 0 && i === S.cur) || o.keep)) { retry(o.wait ? S.cur : i); return; }
    i = Math.max(0, Math.min(rooms.length - 1, i)); fresh(i);
  }
  // for the map (js/map/) and the loading screen (js/game/warmFight.js): one plain list of what can turn up in each room
  const listed = shown.map(r => { const inside = rooms.filter(q => q === r || q.def.parent === r.id); return { ...r, def: { ...r.def, waves: inside.flatMap(q => [...(q.def.waves || []).flat(), ...(q.def.groups || []).flat().map(g => ({ count: g.count, mix: g.mix })), ...(q.def.waves || []).flat().filter(w => w.plus).map(w => ({ count: 1, mix: w.plus }))]) } }; });
  return {
    start, update, constrain, shutOut, frame, rooms: listed, gates, layout, foes, groups: () => groups,
    follow(what, v) { if (what === 'map') { if (!live) return; S = copy(v); show(!last); } else if (what === 'say') hooks.toast(v); else if (live) rules.hear?.(what, v); },
    tellAll() { hooks.tell('map', S); },
    // the mini-boss fell (js/game/bossFight.js). True = the dungeon goes on
    mini() { const i = rooms.findIndex(r => r.def.boss); if (i < 0) return false; if (end && S.st[end.i] !== 'ahead') { if (host()) { clear(end.i); commit(); } return false; } if (host()) { S.flags.mini = 1; clear(i); commit(); } return true; },
    won() {},
    last: () => end, moveScale: () => rules.moveScale?.(me()) ?? 1, look: (...a) => rules.look?.(...a),
    info: () => { const c = S && boxes().filter(r => !S.flags['chest:' + r.id]).map(r => ({ x: r.c[0] + r.def.chest[0], z: r.c[1] + r.def.chest[1], open: false })).sort((a, b) => hyp(a.x - me().x, a.z - me().z) - hyp(b.x - me().x, b.z - me().z))[0]; return { cur: S?.cur ?? 0, type: rooms[S?.cur ?? 0].type, state: S ? shown.map(r => r.i === S.cur && S.st.includes('active') ? 'active' : S.st[r.i]) : [], gates: [...gateOpen], wave, queued: queue.length, chest: c || null, S }; },
    passable, rules, things: () => rules.things?.() || [],
  };
}
