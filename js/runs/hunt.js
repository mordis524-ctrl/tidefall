// THE HUNT (Ice Caverns map): the Ice Giant comes after you between his own fights. Rules only, no drawing. Numbers: `hunt` in the map file.
// The host moves him and says where he is (hooks.tell('hunt', [x, z, yaw, act, count])); the friend's browser follows a moment later.
// Every browser decides whether its OWN hero is hit. He never kills: a blow never takes the last `spare` of a hero's health.
//   act: 0 not here, 1 walks, 2 lifts his hammer, 3 roars or listens, 4 leaps away
const hyp = Math.hypot;

export function createHunt(M, L, { hooks, onSwing, onEnd }) {
  const H = { x: 0, z: 0, yaw: 0, act: 0, n: 0, t: 0, lift: 0 }; let swings = 0, lost = 0, all = 0, told = 0, first = true, at = null, seen = 0;
  const R = L.by.narrow, hall = R.hall, turn = (to, step) => { let d = (to - H.yaw) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; H.yaw += Math.sign(d) * Math.min(Math.abs(d), step); };
  const hidden = h => L.roomAt(h.x, h.z) === R && hall.along(h.x, h.z).off > R.def.half + .55;
  const go = act => { H.act = act; H.n++; H.t = 0; };
  // where he can follow: the Narrow, and back to the camp
  const mayGo = h => { const i = L.sideOf(h.x, h.z); return i === R.i || i === L.by.kettle.i; };
  function wayTo(h) {   // the next spot on his way to a hero
    const mine = L.roomAt(H.x, H.z), his = L.roomAt(h.x, h.z), crawl = L.paths.find(p => p.id === 'crawl');
    if (mine === R || (!mine && L.pathAt(H.x, H.z)?.id === 'gorge')) { const s = hall.along(H.x, H.z).s, a = his === R ? hall.along(h.x, h.z).s : L.sideOf(h.x, h.z) === R.i && hyp(h.x - L.by.cuts.c[0], h.z - L.by.cuts.c[1]) < 22 ? hall.length : -9; if (his === R && Math.abs(a - s) < 4) return h; if (a < 0 && s < 1.5) return crawl.at(crawl.length - 3); return hall.at(Math.max(0, Math.min(hall.length, s + Math.sign(a - s) * 2.5))); }
    if (mine === L.by.kettle) return his === R || L.pathAt(h.x, h.z) === crawl && !his ? crawl.at(crawl.sa) : h;
    const s = crawl.along(H.x, H.z), back = his === R ? 1 : -1; if (his !== R && his !== L.by.kettle) return h; return crawl.at(Math.max(0, Math.min(crawl.length, s + back * 2.4)));
  }
  return {
    get on() { return H.act > 0; }, state: H,
    start() { const p = hall.at(0); Object.assign(H, { x: p.x, z: p.z, yaw: Math.atan2(p.ux, p.uz), lift: 0 }); swings = lost = all = 0; at = null; go(3); H.t = 1.2; },
    // host, every frame. S = the shared state
    host(dt, heroes) {
      if (!H.act) return; H.t += dt; all += dt;
      if (H.act === 4) { if (H.t > 1.1) { H.act = 0; H.n++; onEnd(swings); } }
      else if (H.act === 3) { if (H.t >= M.rests) { if (swings >= M.swings || all > M.gives) go(4); else go(1); } }
      else if (H.act === 2) { if (H.t >= M.warn && at) { const p = at; at = null; swings++; onSwing(p, heroes.some(h => hyp(h.x - p.x, h.z - p.z) < M.reach)); } if (H.t >= M.warn + .5) { go(3); H.t = 0; } }
      else {
        const can = heroes.filter(h => mayGo(h) && !hidden(h)).sort((a, b) => hyp(a.x - H.x, a.z - H.z) - hyp(b.x - H.x, b.z - H.z)), h = can[0];
        if (!h) { if ((lost += dt) > M.lost) { swings = Math.max(swings, M.swings); go(3); hooks.lost(); } }
        else { lost = 0; const q = wayTo(h), dx = q.x - H.x, dz = q.z - H.z, l = hyp(dx, dz) || 1, s = Math.min(l, M.speed * dt); H.x += dx / l * s; H.z += dz / l * s; turn(Math.atan2(dx, dz), dt * 7);
          const d = hyp(h.x - H.x, h.z - H.z); if (d < M.reach * .95) { H.yaw = Math.atan2(h.x - H.x, h.z - H.z); at = { x: H.x + Math.sin(H.yaw) * 2.1, z: H.z + Math.cos(H.yaw) * 2.1 }; go(2); } }
        if (all > M.gives) go(4);
      }
      if ((told -= dt) <= 0 || H.n !== seen) { told = .12; seen = H.n; hooks.tell('hunt', [+H.x.toFixed(2), +H.z.toFixed(2), +H.yaw.toFixed(2), H.act, H.n]); }
    },
    // the friend: where the host says he is
    hear(v) { const jump = !H.act || first; first = false; H.to = v; if (jump) { H.x = v[0]; H.z = v[1]; H.yaw = v[2]; } if (v[4] !== H.n) { H.act = v[3]; H.n = v[4]; H.t = 0; } },
    follow(dt) { if (!H.act || !H.to) return; H.t += dt; const k = 1 - Math.exp(-dt * 9); H.x += (H.to[0] - H.x) * k; H.z += (H.to[1] - H.z) * k; turn(H.to[2], dt * 8); },
    // where the hammer comes down (both browsers)
    target() { return { x: H.x + Math.sin(H.yaw) * 2.1, z: H.z + Math.cos(H.yaw) * 2.1 }; }, hidden,
    reset() { H.act = 0; H.n++; H.lift = 0; H.to = null; first = true; swings = 0; at = null; },
  };
}
