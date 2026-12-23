// THE LAVA THAT CLIMBS (a dungeon map's rule, numbers in the map file under `lava`). Rules only, no drawing.
// A course is a list of rooms and ways. Every spot on it has a distance from the start of the course (`far`): in a way, how far along it lies; in
// a room, how far it is from the door the lava comes in by, so it spreads out in a round front. Lava lies where head - tail < far <= head.
// The host sets the goals (S.flags['lava:<id>'] = [goal, moving 0/1, where the head was then]); every browser moves the head by itself.
export function createLava(M, L) {
  const courses = Object.entries(M.courses).map(([id, C]) => {
    const areas = []; let s0 = 0, from = L.paths.find(p => p.id === C.enter), into = null;
    for (const name of C.on) {
      const room = L.by[name], way = room ? null : L.paths.find(p => p.id === name);
      if (room) { const p = from, end = p.to === room.i ? p.sb : p.sa, m = p.at(end); into = { x: m.x, z: m.z }; const len = Math.max(...room.poly.map(([x, z]) => Math.hypot(x - into.x, z - into.z))); areas.push({ name, room, mouth: into, s0, len }); s0 += len; }
      else { areas.push({ name, way, s0, len: way.sb - way.sa }); s0 += way.sb - way.sa; from = way; }
    }
    const at = ([name, k]) => { const a = areas.find(a => a.name === name); return a.s0 + a.len * k; };
    return { id, areas, length: s0, head: -1, goal: -1, go: false, at };
  });
  const areaOf = (c, x, z) => { const r = L.roomAt(x, z); if (r) return c.areas.find(a => a.room === r); const p = L.pathAt(x, z); return p && c.areas.find(a => a.way === p); };
  const farOf = (a, x, z) => a.s0 + (a.room ? Math.hypot(x - a.mouth.x, z - a.mouth.z) : Math.max(0, Math.min(a.len, a.way.along(x, z) - a.way.sa)));
  return {
    courses,
    // how hot a spot is: 0 = no lava, 1 = lava
    at(x, z) { for (const c of courses) { if (c.head <= 0) continue; const a = areaOf(c, x, z); if (!a) continue; const f = farOf(a, x, z); if (f <= c.head && f > c.head - M.tail) return 1; } return 0; },
    // host: which goals count now, and does it have to wait?
    think(flags, reached, wait) {
      for (const c of courses) {
        let goal = -1; for (const [what, g] of Object.entries(M.courses[c.id].goals)) if (reached(what)) goal = Math.max(goal, c.at(g));
        if (goal < 0) continue; const go = !wait && c.head < goal - .01 ? 1 : 0, old = flags['lava:' + c.id];
        if (!old || Math.abs(old[0] - goal) > .01 || old[1] !== go) flags['lava:' + c.id] = [+goal.toFixed(2), go, +Math.max(0, c.head).toFixed(2)];
      }
    },
    // every browser: a flag changed. Too far apart (just joined): jump there
    told(id, v, quiet) { const c = courses.find(c => c.id === id); if (!c || !v) return; c.goal = v[0]; c.go = !!v[1]; if (quiet || Math.abs(c.head - v[2]) > 3 || c.head < 0) c.head = v[2]; },
    move(dt) { for (const c of courses) if (c.go && c.head < c.goal) c.head = Math.min(c.goal, c.head + M.speed * dt); },
    get moving() { return courses.some(c => c.go && c.head < c.goal - .05); },
    reset() { for (const c of courses) { c.head = c.goal = -1; c.go = false; } },
  };
}
