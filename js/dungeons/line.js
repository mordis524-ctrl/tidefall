// THE LINE: one red rope opens everything in the checkroom, and there's only so much of it. Pure rules, no page.
// Data and the why: js/data/dungeons/checkroom.js. Walked through on paper by tools/dungeons/check.mjs.
//   line.pull('a')     the rope goes on that hook. Not enough rope? The hook that has had it longest lets go. Returns what that changed: ['A', 'S1']
//   line.unhook('a')   takes it off again
//   line.open('A')     is that gate (or rolling shelf) open? Names are the same from both sides
export function createLine(ROOMS, { loops = 1 } = {}) {
  const hooks = new Map(), gates = new Map(), all = ROOMS.flatMap(r => r.gates.map(g => ({ ...g, room: r.id })));
  for (const g of all) { const id = g.same || g.id; if (!gates.has(id)) gates.set(id, { id, kind: g.kind, secret: g.secret, sides: [] }); gates.get(id).sides.push(g); }
  for (const r of ROOMS) for (const w of r.walls || []) gates.set(w.id, { id: w.id, kind: 'wall', room: r.id, sides: [] });
  const hall = ROOMS.flatMap(r => r.cleats).filter(c => c.hooked).map(c => c.id);
  for (const r of ROOMS) for (const c of r.cleats) {
    const g = c.hooked ? all.find(g => g.cleat?.split(' ').includes(c.id)) : all.find(g => g.cleat === c.id && g.kind !== 'latch');
    hooks.set(c.id, { ...c, room: r.id, of: c.same ? c.same.toUpperCase() : g ? g.same || g.id : c.id.toUpperCase() });
  }
  const S = { loops, held: [], hall: new Set(hall), open: new Set(), free: false };
  for (const g of gates.values()) if (g.kind === 'let' && !g.sides.some(s => s.frees)) S.held.push(g.id);         // shut from the start, because somebody hooked the rope there
  const last = [...gates.values()].find(g => g.sides.some(s => s.frees))?.id;
  function open(id) {
    const g = gates.get(id); if (!g) return false;
    if (g.id === last) return S.free; if (g.kind === 'latch') return S.free || S.open.has(id); if (g.kind === 'let') return S.free || !S.held.includes(id);
    return S.free || S.held.includes(id) || (g.kind === 'wall' && S.open.has('H0'));
  }
  const change = fn => { const was = [...gates.keys()].map(k => [k, open(k)]); fn(); return was.filter(([k, o]) => open(k) !== o).map(([k]) => k); };
  return {
    S, gates, hooks, open, last,
    held: hook => { const h = hooks.get(hook); return h.hooked ? S.hall.has(hook) : S.held.includes(h.of); },
    pull: hook => change(() => { const h = hooks.get(hook); if (h.hooked) { S.hall.add(hook); return; } S.held = [...S.held.filter(o => o !== h.of), h.of].slice(-S.loops); }),
    unhook: hook => change(() => { const h = hooks.get(hook); if (h.hooked) { S.hall.delete(hook); if (!S.hall.size) S.free = true; return; } S.held = S.held.filter(o => o !== h.of); }),
    latch: id => change(() => S.open.add(id)), more: n => { S.loops += n; },
    save: () => ({ loops: S.loops, held: [...S.held], hall: [...S.hall], open: [...S.open], free: S.free }),
    load(o) { if (!o) return; S.loops = o.loops; S.held = [...o.held]; S.hall = new Set(o.hall); S.open = new Set(o.open); S.free = o.free; },
  };
}
