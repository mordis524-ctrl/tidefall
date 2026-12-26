// WHAT THE ROOMS OF THE NEW DROWNED KEEP DO, step 1 (switch `newKeep`): only which door opens when, and the altar. The director is js/runs/mapDirector.js, the
// map js/data/dungeons/newKeep.js. The riddles, chests and stories come in step 3. The same outside as js/runs/keepRooms.js.
export function deepRules(D, looks) {
  const { map: M, layout: L, hooks, by, say } = D, hyp = Math.hypot, near = (h, [x, z], d) => hyp(h.x - x, h.z - z) < d, done = (S, id) => S.st[by[id].i] === 'cleared';
  let stood = 0;
  function host(dt, S, heroes) {
    const lock = done(S, 'lock'), table = done(S, 'table');
    if (lock || table) S.open.way4 = 1;                    // who came down past the Lookout finds the gate open and can go up to the Lock
    if (lock && table) S.open.way5 = S.open.way6 = 1; else if (heroes.some(h => ['chapel', 'sChap'].includes(L.roomAt(h.x, h.z)?.id)) && done(S, 'lock')) S.open.way5 = 1;          // out of the cellar: up to the Captain, never past him
    if (lock && table && done(S, 'ropes') && D.last()) S.open.final = 1;
    if (!S.open.altar) { stood = heroes.some(h => L.roomAt(h.x, h.z)?.id === 'chapel' && near(h, M.altar.at, M.altar.reach + .4)) ? stood + dt : 0; if (stood > 1) S.open.altar = 1; }
  }
  function flag(name, v, quiet) {
    if (name !== 'mini' || !v) return; hooks.bossChest(...spot()); if (quiet) return; hooks.toast(say.mini); hooks.potions(0, 4);
  }
  const spot = () => [by.table.c[0] + 5, by.table.c[1] + 5];
  return { host, flag, frame(dt, t, S) { looks?.frame?.(dt, t, S); }, level: () => -99, moveScale: () => 1, look: () => null, reset() { stood = 0; }, again() { stood = 0; } };
}
// the altar's slab slides aside when its way is open
export function deepLooks({ deep, layout: L }) {
  const a = deep.altar, home = a.position.clone(), turn = L.by.chapel.def.turn * Math.PI / 180; let k = 0;
  return { frame(dt, t, S) { k += ((S.open.altar ? 1 : 0) - k) * Math.min(1, dt * 1.6); a.position.x = home.x - Math.cos(turn) * 3.4 * k; a.position.z = home.z - Math.sin(turn) * 3.4 * k; } };
}
