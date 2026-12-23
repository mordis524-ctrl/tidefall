// THE ICE CAVERNS' MOVING PARTS IN GRAY: the Ice Giant while he hunts, the walls he breaks, thin ice and its holes, sleds, the shy imps on the
// Quiet Stair, the hole he sinks into, the last door. Told what to show by js/runs/iceRooms.js. Colors: js/data/mapLooks.js.
import * as T from 'three';
import { glowTex, toonRamp } from '../core.js';
import { MAP_LOOKS } from '../data/mapLooks.js';
import { grayDoor } from './mapDoor.js';
const C = MAP_LOOKS.ice, cold = new T.Color(1.2, 1.9, 2.4);

export function createIceLooks({ scene, layout: L, groundY, burst, ringFx, realDoor, actor }) {
  const mats = {}, toon = c => mats[c] ??= new T.MeshToonMaterial({ color: c, gradientMap: toonRamp }), light = c => mats['!' + c] ??= new T.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (g, m, x, y, z, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!m.isMeshToonMaterial; o.userData.painted = true; to.add(o); return o; };
  const clear = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false }), flat = (r, n = 32, r0 = 0) => (r0 ? new T.RingGeometry(r0, r, n) : new T.CircleGeometry(r, n)).rotateX(-Math.PI / 2), box = (a, b, c) => new T.BoxGeometry(a, b, c);
  const glow = (x, y, z, c, s, op = 0) => add(new T.PlaneGeometry(s, s).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), x, y, z);
  const group = (x, y, z, to = scene) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g; };
  let P = null, walls = {}, holes = [], sleds = [], imps = [], door = null, cacheWall, egg, ring, broken, marks = [], cracks = [], time = 0, passT = -1;

  // ---------- him ----------
  let e = null, cueT = null; const giant = {
    get e() { return e ??= actor(); },
    show(p, yaw) { const g = this.e.g; g.visible = true; g.scale.setScalar(1); e.lift = 0; e.leaps = false; g.position.set(p.x, groundY(p.x, p.z), p.z); e.face = yaw; e.mv = false; },
    walk(p, yaw, moving) { if (!e || !e.g.visible) this.show(p, yaw); e.g.position.x = p.x; e.g.position.z = p.z; e.face = yaw; e.mv = moving; },
    swing(p, yaw, to, r, warn) { this.walk(p, yaw, false); e.cue = { move: 'W', hitIn: warn }; const y = groundY(to.x, to.z) + .07, o = add(flat(r, 40, r - .16), clear('#ff8a4a', .95), to.x, y, to.z), f = add(flat(r, 40), clear('#ff5a3a', .28), to.x, y - .01, to.z); marks.push({ o, f, t: 0, warn }); },
    roar() { if (e) { e.cue = { move: 'roar', hitIn: .6 }; e.mv = false; } }, leap() { if (e) { e.leaps = true; e.mv = false; e.cue = { move: 'R', hitIn: .5 }; burst(e.g.position.x, .5, e.g.position.z, cold, 20); } },
    hide() { if (e) e.g.visible = false; },
    pose(dt) { if (!e?.g.visible) return; if (e.leaps) e.lift = (e.lift || 0) + dt * 14; actor.pose(e, dt); },
  };
  // a piece of ice wall with cracks in it. It bursts when he comes through
  function icewall(x, y, z, w, h, yaw, hint) { const g = group(x, y, z); g.rotation.y = yaw; for (let i = 0; i < 5; i++) { const k = (i - 2) * w / 5; add(new T.DodecahedronGeometry(w * .19 + (i % 2) * .16), toon(i % 2 ? C.ice : C.glass), k, h * .32 + (i % 3) * .3, (i % 2) * .2, g).scale.set(1, h * .62, .8); } if (hint) for (let i = 0; i < 5; i++) { const s = add(box(.09, .75, .06), light('#eaffff'), Math.sin(i * 2.3) * .28, .55 + i * .5, .95, g); s.rotation.z = i % 2 ? .6 : -.5; } return g; }
  function build(spots) {
    P = spots; const r = L.by.knocking, z = r.c[1] - r.rz - .1;
    for (const k of ['in', 'den', 'out']) { const { x } = P.wall(k); walls[k] = { g: icewall(x, r.y, z, 4.2, 2.8, 0, k === 'den'), hole: k === 'den' ? null : add(box(3.6, 2.5, .3), new T.MeshBasicMaterial({ color: '#0d1838' }), x, r.y + 1.25, z + .1) }; if (walls[k].hole) walls[k].hole.visible = false; }
    { const h = P.hole; cacheWall = icewall(h.x, h.y, h.z, 4.4, 3, Math.atan2(h.ux, h.uz) + Math.PI, true); }
    // ---- thin ice: you can see it. A hole when somebody heavy went through ----
    holes = P.thin.map(p => { const R = L.map.thin.r, y = L.by.wide.y; const web = group(p.x, y + .05, p.z); add(flat(R, 26), clear(C.thin, .34), 0, 0, 0, web); add(flat(R, 26, R - .1), clear('#ffffff', .6), 0, .01, 0, web); for (let i = 0; i < 6; i++) { const s = add(new T.PlaneGeometry(.06, R * .8).rotateX(-Math.PI / 2), clear('#ffffff', .75), Math.sin(i * 1.05) * R * .45, .012, Math.cos(i * 1.05) * R * .45, web); s.rotation.y = i * 1.05 + (i % 2 ? .25 : -.2); } const open = group(p.x, y + .06, p.z); add(flat(R * .96, 12), new T.MeshBasicMaterial({ color: '#0a1f48' }), 0, 0, 0, open); for (let i = 0; i < 7; i++) add(box(.7, .16, .5), toon(C.ice), Math.sin(i * .9) * R * .92, .05, Math.cos(i * .9) * R * .92, open).rotation.y = i * 1.9; open.visible = false; return { web, open }; });
    // ---- five loaded sleds, each on its rope ----
    sleds = P.ropes.map((p, k) => { const y = L.by.slope.y, g = group(p.x, y, p.z - 1.4); for (const s of [-.8, .8]) add(box(.16, .2, 2.6), toon(C.dark), s, .12, 0, g); add(box(2, .16, 2.2), toon(C.wood), 0, .32, 0, g); for (let i = 0; i < 4; i++) add(box(.85, .7, .85), toon(i % 2 ? C.prop : C.wood), i % 2 ? .45 : -.45, .75 + (i > 2 ? .3 : 0), i < 2 ? -.5 : .5, g).rotation.y = i * .2; const rope = group(p.x, y, p.z); add(box(.14, .9, .14), toon(C.wood), 0, .45, 0, rope); add(box(.07, .07, 1.2), toon('#d8c49a'), 0, .6, -.5, rope); const m = glow(p.x, y + .06, p.z, C.lamp, 2.8, .45); return { g, rope, m, z0: p.z - 1.4, off: 0 }; });
    // ---- somebody small ----
    { const { x, z } = P.egg, y = groundY(x, z); egg = group(x, y, z); add(new T.SphereGeometry(.42, 16, 12), toon('#cfe0ff'), 0, .5, 0, egg).scale.y = 1.3; add(new T.TorusGeometry(.62, .2, 8, 18).rotateX(Math.PI / 2), toon('#e6eefc'), 0, .16, 0, egg); egg.glow = glow(x, y + .06, z, '#8fd0ff', 4.4, .5); }
    { const { x, z } = P.stand, y = groundY(x, z); ring = add(flat(1.3, 48, 1.12), clear('#8fc4ff', 0), x, y + .34, z); }
    // ---- shy imps behind the pillars of the Quiet Stair ----
    imps = [[-4.4, 5.4], [4.4, 1.6], [-4.4, -2.2], [4.4, -6]].map(([dx, dz], i) => { const c = L.by.stair.c, x = c[0] + dx + (dx < 0 ? 1.2 : -1.2), z = c[1] + dz + .5, g = group(x, groundY(x, z), z); add(new T.SphereGeometry(.34, 14, 10), toon('#bfe0ff'), 0, .78, 0, g); add(new T.CylinderGeometry(.26, .34, .45, 10), toon(C.wall), 0, .26, 0, g); for (const s of [-.12, .12]) add(new T.SphereGeometry(.05, 8, 6), light('#1a2550'), s, .82, .31, g); const arm = add(box(.09, .42, .09), toon(C.wall), .02, .56, .38, g); arm.visible = i === 1; return { g, x, z, back: dx < 0 ? -2.1 : 2.1, k: 0 }; });
    // ---- 8 what is left where he went down ----
    broken = group(0, .06, 0); add(flat(3.4, 14), new T.MeshBasicMaterial({ color: '#0a1f48' }), 0, 0, 0, broken); for (let i = 0; i < 11; i++) add(box(1.3, .3, .9), toon(i % 2 ? C.ice : C.high), Math.sin(i * .571) * 3.3, .08, Math.cos(i * .571) * 3.3, broken).rotation.set(.2, i * 1.7, .12); broken.visible = false;
    if (!realDoor) door = grayDoor({ scene, groundY, gate: P.door, colors: { ...C, bell: C.ice, eyes: '#dff6ff' } });
  }
  const smash = k => { const w = walls[k]; if (!w) return; if (w.g.visible) for (let i = -1; i < 2; i++) burst(w.g.position.x + i * 1.2, 1.6, w.g.position.z + .6, cold, 26); w.g.visible = false; if (w.hole) w.hole.visible = true; };
  function flag(name, v, quiet, S) {
    const [what, k] = name.split(':'); if (what === 'hole') { holes[k].web.visible = !v; holes[k].open.visible = !!v; if (v && !quiet) burst(P.thin[k].x, .6, P.thin[k].z, cold, 30); }
    else if (what === 'egg') egg.visible = egg.glow.visible = !v; else if (what === 'knock' && v && quiet && S?.flags.out) { smash('in'); smash(S.flags.out); }
    else if (what === 'still' && !quiet) { ringFx(P.stand.x, P.stand.z, .4, 4, cold, 1.4); burst(P.stand.x, 1, P.stand.z, cold, 26); } else if (what === 'sled' && v && quiet) { sleds[k].g.visible = sleds[k].rope.visible = sleds[k].m.visible = false; }
  }
  return {
    build, flag, giant, smash: k => smash(k), dust(p) { burst(p.x, 2.2, p.z + .5, new T.Color(1, 1.3, 1.6), 16); }, pass() { passT = 0; },
    crack(p, r) { const y = groundY(p.x, p.z) + .05, g = group(p.x, y, p.z); for (let i = 0; i < 7; i++) { const s = add(new T.PlaneGeometry(.12, r * .8).rotateX(-Math.PI / 2), clear('#eafcff', .8), Math.sin(i * .9) * r * .42, 0, Math.cos(i * .9) * r * .42, g); s.rotation.y = i * .9 + (i % 2 ? .3 : -.25); } cracks.push({ g, t: 0 }); ringFx(p.x, p.z, .5, r * 1.2, cold, .5); burst(p.x, .4, p.z, cold, 22); },
    sled(k, z) { const s = sleds[k]; s.rope.visible = s.m.visible = false; s.g.position.z = z; s.g.visible = true; }, sledEnd(k) { const s = sleds[k]; burst(s.g.position.x, .8, s.g.position.z, cold, 24); s.g.visible = false; },
    sink(p, k) { broken.visible = true; broken.position.x = p.x; broken.position.z = p.z; broken.scale.setScalar(Math.max(.05, k)); },
    reset(S) { const f = S?.flags || {}; for (const k in walls) { walls[k].g.visible = true; if (walls[k].hole) walls[k].hole.visible = false; } if (f.out) { smash('in'); smash(f.out); } if (S?.open.denway) walls.den.g.visible = false; holes.forEach((h, k) => { h.web.visible = !f['hole:' + k]; h.open.visible = !!f['hole:' + k]; }); sleds.forEach((s, k) => { const on = !f['sled:' + k]; s.g.visible = s.rope.visible = s.m.visible = on; s.g.position.z = s.z0; }); egg.visible = egg.glow.visible = !f.egg; broken.visible = !!f.mini; for (const m of marks) scene.remove(m.o, m.f); marks = []; },
    frame(dt, t, S, w) {
      time = t; giant.pose(dt);
      for (let i = marks.length - 1; i >= 0; i--) { const m = marks[i]; m.t += dt; m.f.scale.setScalar(Math.max(.05, Math.min(1, m.t / m.warn))); if (m.t > m.warn + .05) { scene.remove(m.o, m.f); marks.splice(i, 1); } }
      for (let i = cracks.length - 1; i >= 0; i--) { const c = cracks[i]; c.t += dt; const a = Math.max(0, 1 - c.t / 5); c.g.children.forEach(o => { o.material.opacity = .8 * a; }); if (!a) { scene.remove(c.g); cracks.splice(i, 1); } }
      if (cacheWall.visible && S.open.cacheway) { cacheWall.visible = false; for (let i = -1; i < 2; i++) burst(cacheWall.position.x, 1.6, cacheWall.position.z + i, cold, 24); } else if (!S.open.cacheway) cacheWall.visible = true;
      // somebody large behind the wall of the first room, once
      if (passT >= 0) { passT += dt; const m = L.by.mouth, k = passT / 5; if (k > 1) { passT = -1; giant.hide(); } else { const x = m.c[0] - 13 + k * 26, z = m.c[1] - m.rz - 3.6; giant.walk({ x, z }, Math.PI / 2, true); const g = giant.e.g; g.position.y = m.y - 1.2; e.under = true; } }
      ring.material.opacity = Math.min(1, w.hold / L.map.stand.seconds) * .9; ring.scale.setScalar(1.6 - .6 * Math.min(1, w.hold / L.map.stand.seconds));
      egg.position.y += Math.sin(t * 2) * .0015; for (const q of imps) { const near = Math.hypot(w.hero.x - q.x, w.hero.z - q.z) < 5.4 ? 1 : 0; q.k += (near - q.k) * Math.min(1, dt * 4); q.g.position.x = q.x + q.back * q.k; q.g.rotation.y = Math.atan2(w.hero.x - q.g.position.x, w.hero.z - q.g.position.z); }
      door?.move(S.open.final && S.st[L.by.end.i] !== 'active', dt);
    },
  };
}
