// RUNS: the run director owns a dungeon run's rules: which room you are in, sealing gates, spawning each room's
// waves inside that room, opening the way on when it is cleared, the treasure chest and starting the boss.
// No drawing here: every visual goes through `looks` (js/runs/runLooks.js) and every game action through `hooks`
// (main.js), so a server can run this later for co-op.
// CO-OP: hooks.party() = every hero still standing, hooks.tell(what, ...) = tell the friend's browser, whose own director
// only follows (follow(what, ...)): same gates, banners and chest, but no spawning and no deciding.
import { ROOM_TEXT } from '../data/runs.js';
import { inPoly, polyEdgeDist } from './runLayout.js';
import { NEW } from '../data/newLooks.js';   // noStones

export function createRunDirector({ run, layout, arena, hooks, looks, colliders, rng }) {
  const rooms = layout.rooms, gates = layout.gates, last = rooms.length - 1, before = last;   // rooms before the boss
  const party = () => hooks.party?.() || [hooks.heroPos()], tell = (...a) => hooks.tell?.(...a);
  let cur = 0, state = [], gateOpen = [], wait = 0, spawnT = 0, queue = [], wave = -1, waveT = 0, chest = null, bossT = -1, lastGood = null;
  // BOSS DOOR: hooks.door (js/game/bossScene.js) = the last gate is the boss door. It opens when everyone stands at it, as a scene.
  let doorFree = false, opening = false, cut = false, told = false;
  const D = hooks.door, freeDoor = quiet => { doorFree = true; D.ready(true); looks.hideGate(last - 1, true); if (!quiet) { looks.cleared(last - 1); hooks.sfx('doorReady'); } };
  function openDoor() { if (opening) return; opening = true; cut = false; if (!hooks.follows) tell('door'); D.open(() => { cut = true; goIn(); }); }
  function goIn() { if (!cut || (hooks.follows && !told)) return; opening = cut = told = false; doorFree = false; lastGood = null; looks.hideGate(last - 1, false); enter(last); if (!hooks.follows) tell('enter', last); const c = rooms[last].c; hooks.teleport(c[0], c[1] - 4, Math.PI); }

  // ---------- gates (colliders are a row of circles across the corridor, so any angle works) ----------
  const gateCircles = gates.map(g => { const out = []; for (let s = -g.w / 2 - .7; s <= g.w / 2 + .71; s += .7) out.push({ x: g.x + g.nx * s, z: g.z + g.nz * s, r: .5 }); return out; });
  function setGate(k, open, instant = false) {
    if (k < 0 || k >= gates.length || gateOpen[k] === open) return;
    gateOpen[k] = open;
    for (const c of gateCircles[k]) { const i = colliders.indexOf(c); if (open && i >= 0) colliders.splice(i, 1); if (!open && i < 0) colliders.push(c); }
    looks.gate(k, open, instant);
    if (!instant) hooks.sfx(open ? 'gateOpen' : 'gateShut');
  }

  // ---------- rooms ----------
  // a room with a name (def.name, e.g. 'The Sea Wall') shows it after its number
  const label = i => { const t = ROOM_TEXT[rooms[i].type]?.(i + 1, before, hooks.bossName?.()) || `Room ${i + 1}`, nm = rooms[i].def?.name; return nm && rooms[i].type !== 'boss' ? `${t} · ${nm}` : t; };
  function progress() { looks.progress(cur, state, rooms.map(r => r.type)); hooks.hud(rooms[cur].type === 'boss' ? 'Boss' : rooms[cur].type === 'treasure' ? 'Treasure' : `Room ${cur + 1} / ${before}`); }
  function enter(i, quiet = false) {
    cur = i; state[i] = 'active'; const R = rooms[i];
    looks.entered?.(i);                                            // ARROWS: the trail that led here fades
    hooks.setWave(R.def.level || i + 1);
    setGate(i - 1, false, quiet); setGate(i, false, quiet);        // seal behind and ahead
    if (R.type === 'treasure') {
      setGate(i - 1, true, quiet);                                   // nothing to fight: the way back stays open
      hooks.banner(label(i), '', 2.2); hooks.toast('A breather. Open the chest before the boss.');
      chest = { x: R.c[0] + R.toNext[0] * R.rz * .3, z: R.c[1] + R.toNext[1] * R.rz * .3, open: false, t: 0 };
      chest.col = { x: chest.x, z: chest.z, r: .85 }; colliders.push(chest.col);   // solid: you walk up to it, not into it
      looks.chest(chest.x, chest.z, Math.atan2(-R.toNext[0], -R.toNext[1]));
    } else if (R.type === 'boss') {
      if (D) bossT = .02; else { hooks.banner(label(i), '', 2.6); bossT = 2.4; }
    } else {
      const elite = R.type === 'elite';
      hooks.banner(label(i), '', elite ? 2.6 : 1.8);
      if (elite) { hooks.toast('Champions guard this hall: elites hit harder' + (NEW.noStones ? '.' : ' and drop Tidestones.')); looks.eliteWarn(R.c[0], R.c[1], Math.max(R.rx, R.rz)); }
      wave = -1; wait = elite ? 2.2 : 1; queue = [];
    }
    progress();
  }
  function cleared(i) {
    state[i] = 'cleared'; queue = []; wave = -1;
    if (D && i === last - 1) freeDoor(); else setGate(i, true);
    setGate(i - 1, true);
    hooks.banner(rooms[i].type === 'elite' ? 'Elites defeated!' : 'Room cleared', '', 1.6);
    if (!(D && i === last - 1)) looks.cleared(i);
    progress();
  }
  function startWave(i, w) {
    const W = rooms[i].def.waves[w];
    const picker = mix => { const types = Object.keys(mix), sum = types.reduce((a, t) => a + mix[t], 0);
      return () => { let r = rng() * sum; for (const t of types) { r -= mix[t]; if (r <= 0) return t; } return types[types.length - 1]; }; };
    // forced elites come first, picked from eliteMix (or the wave's own mix); the rest of the wave follows in random order
    const ne = Math.min(W.elites || 0, W.count), pe = picker(W.eliteMix || W.mix), pn = picker(W.mix);
    queue = [...Array.from({ length: ne }, () => ({ type: pe(), elite: true })), ...Array.from({ length: W.count - ne }, () => ({ type: pn(), elite: false }))];
    wave = w; waveT = 0; spawnT = 0;
  }
  function spawnOne(i, q) {
    const R = rooms[i], all = party();
    const far = R.spawns.filter(([x, z]) => all.every(h => Math.hypot(x - h.x, z - h.z) > 5.5)), pool = far.length ? far : R.spawns;
    const [x, z] = pool[Math.floor(rng() * pool.length)];
    hooks.spawn(q.type, x + (rng() - .5) * 1.6, z + (rng() - .5) * 1.6, { elite: q.elite, room: R.type });
  }

  // ---------- per frame ----------
  function update(dt) {
    const all = party();
    // walking into the next room (well inside its floor, past the gate)
    if (D && cur === last - 1 && doorFree && !opening && !hooks.follows) {
      const here = all.filter(h => D.near(h));
      if (all.length && here.length === all.length && !hooks.hold?.(here)) openDoor(); else if (here.length) hooks.waiting?.(here, dt);
    }
    if (!(D && cur === last - 1)) for (let i = cur + 1; i <= Math.min(last, cur + 1); i++) {
      if (state[i] !== 'ahead' || (state[cur] !== 'cleared' && rooms[cur].type !== 'treasure')) continue;
      if (rooms[cur].type === 'treasure' && !gateOpen[cur]) continue;
      const P = rooms[i].poly || arena;
      const inside = all.filter(h => inPoly(h.x, h.z, P) && polyEdgeDist(h.x, h.z, P) > (rooms[i].poly ? 1.8 : 2.5));
      if (all.length && inside.length === all.length && !hooks.hold?.(inside)) { enter(i); tell('enter', i); }
      else if (inside.length) hooks.waiting?.(inside, dt);   // CO-OP: the gate waits until everyone is through
    }
    const R = rooms[cur];
    if (R.type === 'fight' || R.type === 'elite' || R.type === 'horde') {
      if (state[cur] === 'active') {
        if (wait > 0) { wait -= dt; if (wait <= 0) startWave(cur, 0); }
        else if (wave >= 0) {
          waveT += dt;
          if (queue.length) { spawnT -= dt; if (spawnT <= 0) { spawnOne(cur, queue.shift()); spawnT = .32; } }
          else {
            const W = R.def.waves[wave], alive = hooks.alive();
            const more = wave + 1 < R.def.waves.length, next = W.next ?? 'clear';
            if (more && (next === 'clear' ? alive <= (W.left ?? 1) : waveT >= next)) { startWave(cur, wave + 1); if (rooms[cur].def.waves.length > 1) { const say = `Wave ${wave + 1} of ${rooms[cur].def.waves.length}`; hooks.toast(say); tell('say', say); } }
            else if (!more && alive === 0) { cleared(cur); tell('cleared', cur); }
          }
        }
      }
    } else if (R.type === 'treasure' && chest && !chest.open) {
      if (all.some(h => Math.hypot(h.x - chest.x, h.z - chest.z) < 2.1)) { openChest(); tell('chest'); }
    } else if (R.type === 'boss' && bossT > 0) {
      bossT -= dt; if (bossT <= 0) { bossT = -1; hooks.spawnBoss(); }
    }
  }
  function openChest() {
    const R = rooms[cur]; if (!chest || chest.open) return;
    chest.open = true; state[cur] = 'cleared';
    looks.chestOpen(); hooks.sfx('chestOpen');
    hooks.treasure(R, chest.x, chest.z);
    setTimeout(() => { if (rooms[cur] === R) { if (D && cur === last - 1) freeDoor(); else { setGate(cur, true); looks.cleared(cur); } hooks.banner(`The way to ${hooks.bossName?.() || 'the boss'} is open`, '', 2); progress(); } }, 1400);
  }
  // CO-OP: the host's director said this happened
  function follow(what, v) {
    if (what === 'door') openDoor(); else if (what === 'enter' && D && v === last) { told = true; if (!opening) { opening = true; cut = true; } goIn(); }
    else if (what === 'enter') enter(v); else if (what === 'cleared') cleared(v); else if (what === 'chest') openChest(); else if (what === 'say') hooks.toast(v);
  }
  // Keep the hero on the open side of every closed gate (also stops a jump or dodge through one).
  function constrain(p) {
    const bad = shutOut(p.x, p.z);
    if (bad && lastGood) { p.x = lastGood.x; p.z = lastGood.z; } else lastGood = { x: p.x, z: p.z };
  }
  // True when x,z is on the wrong side of a closed gate (outside the room the hero is fighting in). Minions left
  // behind when a room seals use it to jump in with the hero (js/minions/minionRules.js `blocked`).
  function shutOut(x, z) {
    const p = { x, z }; let bad = false;
    for (let k = 0; k < gates.length && !bad; k++) {
      if (gateOpen[k]) continue;
      const g = gates[k], d = (p.x - g.x) * g.ux + (p.z - g.z) * g.uz, side = Math.abs((p.x - g.x) * g.nx + (p.z - g.z) * g.nz);
      const want = cur <= k ? -1 : 1;                       // gate k: room k is on the -u side, room k + 1 on the +u side
      if (d * want < -.45 && side < g.w / 2 + 2 && Math.abs(d) < 12) bad = true;
      const wrongRoom = rooms[want < 0 ? k + 1 : k]; const P = wrongRoom.poly || arena;
      if (!bad && (want < 0 ? cur <= k : cur > k) && inPoly(p.x, p.z, P) && (wrongRoom !== rooms[cur])) bad = true;
    }
    return bad;
  }

  // Start (or restart) the run at room i (0-based): earlier rooms count as cleared, the hero stands at its door.
  // The boss room with a door: you start outside it. o.wait = it opens when you walk up to it, o.inside = no door (a friend who comes back)
  function start(i = 0, o = {}) {
    i = Math.max(0, Math.min(last, i)); opening = cut = told = doorFree = false;
    const door = D && i === last && !o.inside; if (D) { looks.hideGate(last - 1, i < last || door); if (i < last || door) D.ready(false); else D.hide(); }
    state = rooms.map((_, k) => k < i ? 'cleared' : 'ahead'); gateOpen = gates.map(() => null);
    for (let k = 0; k < gates.length; k++) setGate(k, k < i - 1, true);
    looks.reset(); if (chest?.col && colliders.includes(chest.col)) colliders.splice(colliders.indexOf(chest.col), 1); chest = null; bossT = -1; queue = []; wave = -1; lastGood = null;
    if (door) { cur = last - 1; state[cur] = 'cleared'; hooks.setWave(rooms[last].def.level || last + 1); const [x, z] = D.outside(); hooks.teleport(x, z, D.yaw()); freeDoor(true); progress(); if (!o.wait) openDoor(); return; }
    const R = rooms[i], [x, z] = R.entry || [R.c[0], R.c[1] - 4];
    hooks.teleport(x, z, R.toNext ? Math.atan2(R.toNext[0], R.toNext[1]) : Math.PI);
    if (i === 0) { looks.arrive(x, z); if (!hooks.named?.()) hooks.banner(run.name, '', 2); /* ZONE TITLES */ setTimeout(() => { if (cur === 0 && state[0] === 'active' && wave < 0) hooks.banner(label(0), '', 1.8); }, 2100); enter(0, true); wait = 2.6; }
    else enter(i, true);
  }
  return {
    start, update, constrain, shutOut, follow,
    won() { state[last] = 'cleared'; progress(); },   // the boss is down (main.js onBossDeath)
    // for tests and the HUD
    info: () => ({ cur, type: rooms[cur].type, state: [...state], gates: [...gateOpen], wave, queued: queue.length, chest: chest && { ...chest } }),
    rooms, gates,
  };
}
