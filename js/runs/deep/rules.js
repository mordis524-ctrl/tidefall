// WHAT THE ROOMS OF THE NEW DROWNED KEEP DO (switch `newKeep`): which door opens when, the altar, the Captain at his table, and the big gate behind which one is outside again. The director is
// js/runs/mapDirector.js, the map js/data/dungeons/newKeep.js. The riddles, the blacksmith and the stories come in step 3. The same outside as js/runs/keepRooms.js.
import { createSeaGate } from './seaGate.js';
import { NEW } from '../../data/newLooks.js';
import { createSeat } from './seat.js';
import { ON as SWORD } from '../../tessSword/rules.js'; import { createHank } from '../../tessSword/hank.js';   // TESSSWORD: Hank in his cell

export function deepRules(D, looks, game) {
  const { map: M, layout: L, hooks, by, say } = D, hyp = Math.hypot, near = (h, [x, z], d) => hyp(h.x - x, h.z - z) < d, done = (S, id) => S.st[by[id].i] === 'cleared';
  let stood = 0, told = 0, left = false; const hank = SWORD && looks?.deep ? createHank({ deep: looks.deep, layout: L, game, sfx: (n, o) => hooks.sfx(n, o) }) : null; if (hank) looks.deep.solids.push(hank.solid, ...hank.box ? [hank.box] : []);
  function host(dt, S, heroes) {
    const lock = done(S, 'lock'), table = done(S, 'table');
    if (lock || table) S.open.way4 = 1;                    // who came down past the Lookout finds the gate open and can go up to the Lock
    if (lock && table) S.open.way5 = S.open.way6 = 1; else if (heroes.some(h => ['chapel', 'sChap'].includes(L.roomAt(h.x, h.z)?.id)) && done(S, 'lock')) S.open.way5 = 1;          // out of the cellar: up to the Captain, never past him
    if (table) S.open.Table = S.open.look2 = 1; if (done(S, 'end')) S.open.final = 1;          // the fight is over: the doors stay open. Before it only the button opens them (`things`)
    if (done(S, 'end')) S.flags.home = 1;                  // the last one fell: the big gate at the water
    if (!S.open.altar) { stood = heroes.some(h => L.roomAt(h.x, h.z)?.id === 'chapel' && near(h, M.altar.at, M.altar.reach + .4)) ? stood + dt : 0; if (stood > 1) S.open.altar = 1; }
  }
  // his loot lies on the floor already (js/game/bossSpoils.js)
  function flag(name, v, quiet) {
    if (name === 'home') { looks?.gate(!!v, quiet); if (v && !quiet) setTimeout(() => { hooks.sfx('gateOpen'); hooks.shake(.25); hooks.toast(say.home); }, 3200); return; }
    if (name !== 'mini' || !v || quiet) return; hooks.toast(say.mini); hooks.potions(0, 0);
  }
  function frame(dt, t, S) {
    looks?.frame?.(dt, t, S); game?.spoils.update(dt); hank?.update(dt, S); const h = D.me(); if (left || !looks || hooks.busy()) return; told -= dt;
    if (looks.out(h)) { left = true; hooks.wayOut(); if (NEW.keepDemo) left = false; /* KEEPDEMO: only a page, he may stay */ } else if (!S.flags.home && told <= 0 && looks.atGate(h)) { told = 8; hooks.toast(say.gateShut); }
  }
  // what one can use here: the doors of the two bosses, and with a saved hero the way back outside, up in the tower
  const may = (S, id) => id !== 'final' || done(S, 'lock') && done(S, 'table') && done(S, 'ropes') && !!D.last();
  function* things() {
    const S = D.S, h = D.me(); if (!S || hooks.busy()) return; if (hank) yield* hank.things(); for (const q of M.press) { if (S.open[q.id] || S.st[by[q.room].i] !== 'ahead' || !may(S, q.id)) continue; const g = L.gates.find(g => g.path.id === q.id); if (hyp(h.x - g.x, h.z - g.z) < M.pressFar && Math.abs(L.me.y - g.y) < 3) yield { x: g.x, z: g.z, up: 1.7, far: M.pressFar, first: true, text: say.press, run() { S.open[q.id] = 1; } }; }
    for (const r of L.rooms) if (r.def.chest && !S.flags['chest:' + r.id] && (!r.def.lock || S.st[r.i] === 'cleared')) { const x = r.c[0] + r.def.chest[0], z = r.c[1] + r.def.chest[1]; if (hyp(h.x - x, h.z - z) < 2.8 && Math.abs(L.me.y - r.y) < 2) yield { x, z, up: 1.4, far: 2.8, first: true, text: say.chest, run() { S.flags['chest:' + r.id] = 1; } }; }
    if (hooks.leave && L.me.y > 44) { const t = M.wayUp;          // at the wall behind him, or his first jump would lead him out again
      yield { x: t[0], z: t[1], up: 1.4, far: 2.1, text: say.outside, run: () => hooks.leave() }; }
  }
  return { things, ready: may, host, flag, frame, level: () => -99, moveScale: () => 1, look: () => null, reset(S) { stood = 0; left = false; looks?.gate(!!S?.flags.home, true); game?.spoils.clear(); }, again(S) { stood = 0; for (const q of M.press) if (S.st[by[q.room].i] !== 'cleared') delete S.open[q.id]; } };
}
// the altar's slab slides aside when its way is open; the gate; the one in the chair
export function deepLooks({ deep, layout: L, game, sit }) {
  const a = deep.altar, home = a.position.clone(), turn = L.by.chapel.def.turn * Math.PI / 180, gate = createSeaGate({ deep, layout: L }), seat = createSeat({ deep, layout: L, game, sit }); let k = 0;
  return { deep, gate: (on, now) => gate.set(on, now), out: h => gate.through(h), atGate: h => gate.near(h),
    frame(dt, t, S) { k += ((S.open.altar ? 1 : 0) - k) * Math.min(1, dt * 1.6); a.position.x = home.x - Math.cos(turn) * 3.4 * k; a.position.z = home.z - Math.sin(turn) * 3.4 * k; gate.update(dt); seat.update(dt, S); } };
}
