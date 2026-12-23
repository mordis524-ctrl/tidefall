// ENEMIES THAT LIVE IN A DUNGEON MAP (js/runs/mapDirector.js places them): they stand there before you come, mind their own business,
// notice you, and walk home when you leave their room. Rules only. The host runs this; the friend's browser sees the result.
// It uses the `calm` of the living camps: a calm enemy is no fight for pets, minions and doors, and `calm.step` moves it (js/bellwake/calm.js).
export const CAMP = { place: 27, remove: 46, notice: 7.5, look: .55, leash: 5, heal: .15 };
const hyp = Math.hypot;

export function createMapFoes({ layout, game }) {
  const { floorAt } = layout;
  const heroes = () => game.party();
  const nearest = e => { let d = Infinity, who = null; for (const h of heroes()) { const q = hyp(h.x - e.g.position.x, h.z - e.g.position.z); if (q < d) { d = q; who = h; } } return [d, who]; };
  const turn = (e, to, step) => { let d = (to - e.face) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; e.face += Math.sign(d) * Math.min(Math.abs(d), step); };
  function go(e, p, x, z, dt) {
    const o = e.g.position, dx = x - o.x, dz = z - o.z, l = hyp(dx, dz); if (l < .3) return false;
    const s = Math.min(l, e.spd * dt), u = o.x + dx / l * s, v = o.z + dz / l * s; if (!layout.stand(u, v)) return false;
    p.x = u; p.z = v; turn(e, Math.atan2(dx, dz), dt * 6); return true;
  }
  const calm = (e, step) => { e.baseSpd ??= e.spd; e.calm = { step }; e.face ??= e.g.rotation.y; e.engaged = false; e.seenHp = e.hp; };
  function wake(group, look) {
    group.foes.forEach((e, i) => { if (e.dead || !e.calm || e.perch) return; e.calm = null; e.face = null; e.engaged = true; e.spd = e.baseSpd; e.hold = Math.max(e.hold || 0, look + .12 * i); e.atk = Math.max(e.atk, e.def.ranged ? 1 + .3 * i : .5); });
    group.awake = true;
  }
  // around a fire, facing in; or in a line, looking down the way you come from
  function restStep(group, e, home, face, deaf = 0) {
    let back = deaf > 0;
    calm(e, (e, p, dt) => {
      deaf -= dt; if (e.hp < e.seenHp || e.stun > 0) { wake(group, .1); return false; }
      const [d] = nearest(e); if (deaf <= 0 && d < CAMP.notice) { wake(group, CAMP.look); return false; }
      if (back && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * CAMP.heal * dt); e.seenHp = e.hp;
      if (go(e, p, home[0], home[1], dt)) return true; if (back) { back = false; e.spd = e.baseSpd * .5; }
      turn(e, face + .5 * Math.sin(game.time() * .5 + home[0]), dt * 1.5); return false;
    });
  }
  const spotOf = (group, i, n) => { const a = i / n * 6.283 + .6; return group.def.job === 'guard' ? [group.x + (i - (n - 1) / 2) * 1.4, group.z] : [group.x + Math.sin(a) * 1.7, group.z + Math.cos(a) * 1.7]; };
  const faceOf = (group, home) => group.def.job === 'guard' ? group.face : Math.atan2(group.x - home[0], group.z - home[1]);

  // A gunner on a column out at sea. He comes up with the water and goes down with it, and never leaves his column.
  function perchStep(group, e, home) {
    e.perch = true;
    calm(e, (e, p, dt) => {
      p.x = home[0]; p.z = home[1]; const [d, who] = nearest(e); e.face = who ? Math.atan2(who.x - home[0], who.z - home[1]) : e.face;
      if (e.stun > 0) { if (e.aim > 0) { e.aim = 0; game.clearAim(e); } return false; }
      if (e.aim > 0) { e.aim -= dt; game.updAim(e); if (e.aim <= 0) game.fire(e); } else if (d < 9.5 && e.atk <= 0 && who && game.mayStart(e)) game.aim(e, who);
      return false;
    });
  }
  // A coat on a hook that isn't empty: it hangs still until somebody walks right past it.
  function coatStep(group, e, wakeAt) {
    e.def.speedy = 0; calm(e, (e, p, dt) => { const [d] = nearest(e); e.coat = true; if (d < wakeAt || e.hp < e.seenHp) { e.coat = false; e.calm = null; e.face = null; e.spd = e.baseSpd; e.atk = .5; e.hold = .45; group.awake = true; game.sprung(e); } return false; });
  }

  function place(group) {
    const def = group.def, n = group.left.length; group.foes = []; group.awake = false; group.placed = true;
    group.left.forEach((q, i) => {
      const home = def.spots ? [group.rx + def.spots[q.k][0], group.rz + def.spots[q.k][1]] : spotOf(group, i, n), e = game.make(q.type, home[0], home[1], { elite: q.elite, room: group.room, level: group.level }); if (!e) return; if (def.weak) { e.max = e.hp = Math.max(1, Math.round(e.max * def.weak)); }   // weak = share of the usual health
      e.mapGroup = group; e.mapSlot = q; e.spawn = def.job === 'perch' ? e.spawn : 1; if (e.spawn === 1) e.g.scale.setScalar(1);
      const face = faceOf(group, home); e.face = e.g.rotation.y = def.job === 'coat' ? 0 : face; group.foes.push(e);
      if (def.job === 'perch') perchStep(group, e, home); else if (def.job === 'coat') coatStep(group, e, group.wakeAt); else restStep(group, e, home, face);
    });
  }
  function drop(group) { for (const e of group.foes) if (!e.dead) game.remove(e); group.foes = []; group.placed = false; group.awake = false; }

  // high = the water is up (gunners only sit there then)
  function update(groups, dt, high) {
    for (const g of groups) {
      if (g.foes.length) { for (const e of g.foes) if (e.dead && !e.counted) { e.counted = true; g.left = g.left.filter(q => q !== e.mapSlot); } g.foes = g.foes.filter(e => !e.dead); }
      if (!g.left.length) { g.done = true; continue; }
      const d = Math.min(...heroes().map(h => hyp(h.x - g.x, h.z - g.z))), sea = g.def.job === 'perch';
      if (!g.placed) { if ((sea ? high && d < 34 : d < CAMP.place) && heroes().length) place(g); continue; }
      if (sea ? !high : d > CAMP.remove) { drop(g); continue; }
      if (g.awake && g.def.job !== 'perch') {   // everybody left the room: they give up and walk home
        const r = layout.rooms[g.room], out = heroes().length && heroes().every(h => { const P = r.poly; return !layout.inPoly(h.x, h.z, P) && layout.polyEdgeDist(h.x, h.z, P) > CAMP.leash; });
        if (out) { g.awake = false; const n = g.foes.length; g.foes.forEach((e, i) => { if (e.calm) return; if (e.aim > 0) { e.aim = 0; game.clearAim(e); } const home = g.def.spots ? [g.rx + g.def.spots[e.mapSlot.k][0], g.rz + g.def.spots[e.mapSlot.k][1]] : spotOf(g, i, n); restStep(g, e, home, faceOf(g, home), 2.5); e.spd = e.baseSpd * 1.1; }); }
      }
    }
  }
  return { update, wake, drop, place };
}
