// THE DROWNED KEEP'S MOVING PARTS IN GRAY: wheel and two basins, eleven ropes, bells that light when they ring, the coat, coins, the
// altar that slides, the great door. Told what to show by js/runs/keepRooms.js. Colors: js/data/mapLooks.js.
import * as T from 'three';
import { glowTex, toonRamp } from '../core.js';
import { MAP_GRAY as C } from '../data/mapLooks.js';
import { sheet, waterMat } from './mapLooks.js';

export function createKeepLooks({ scene, layout: L, groundY, burst, realDoor }) {
  const mats = {}, toon = c => mats[c] ??= new T.MeshToonMaterial({ color: c, gradientMap: toonRamp }), light = c => mats['!' + c] ??= new T.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (g, m, x, y, z, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = m.isMeshToonMaterial; o.userData.painted = true; to.add(o); return o; };
  const halo = (x, y, z, c, s, flat) => { const m = new T.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), o = add(new T.PlaneGeometry(s, s).rotateX(flat ? -Math.PI / 2 : -.7), m, x, y, z); return o; };
  let P = null, wheel = null, wheelTo = 0, basins = [], tower = null, ropes = [], bells = { sand: [], bells: [] }, coat = null, piles = [], coin = null, altar = null, slid = 0, slideTo = 0, hung = [], wetUp = false;
  const bellG = new T.ConeGeometry(1, 1.6, 12, 1, true), ringT = [];
  function bell(p, k, big) { const s = [.55, .8, 1.1][k] * (big ? 1 : .55), y = groundY(p.x, p.z), g = new T.Group(); g.position.set(p.x, y + (big ? 2.3 : .3) * (big ? 1 : 1), p.z); scene.add(g); add(bellG, mats.bell ??= new T.MeshToonMaterial({ color: C.bell, gradientMap: toonRamp, side: T.DoubleSide }), 0, big ? 0 : s * .5, 0, g).scale.setScalar(s * .7); if (big) { for (const e of [-1, 1]) add(new T.BoxGeometry(.14, 3.4, .14), toon(C.dark), p.x + e * 1, y + 1.7, p.z - .2); add(new T.BoxGeometry(2.3, .16, .16), toon(C.dark), p.x, y + 3.35, p.z - .2); }
    return { g, glow: halo(p.x, y + .1, p.z, '#ffd98a', big ? 4.6 : 3.4, true), up: halo(p.x, y + (big ? 2.2 : .7), p.z + .5, '#ffe6b0', big ? 2.6 : 2, false), t: 9 }; }

  function build(spots) {
    P = spots;
    { const { x, z } = P.wheel, y = groundY(x, z); wheel = new T.Group(); wheel.position.set(x, y + 1.05, z); scene.add(wheel); add(new T.TorusGeometry(.95, .11, 8, 24).rotateX(Math.PI / 2), toon(C.wood), 0, 0, 0, wheel); for (let i = 0; i < 4; i++) add(new T.BoxGeometry(2.3, .1, .13), toon(C.wood), 0, 0, 0, wheel).rotation.y = i * Math.PI / 4; add(new T.CylinderGeometry(.22, .34, 1.1, 8), toon(C.dark), x, y + .5, z);
      halo(x, y + .06, z, '#e0a040', 5, true).material.opacity = .5; }
    // two basins: the floor's shape cut down the middle
    { const r = L.by.lock, [cx, cz] = r.c, half = e => [[cx, cz + r.rz], [cx + e * (r.rx - 1.4), cz + r.rz], [cx + e * r.rx, cz + r.rz - 1.4], [cx + e * r.rx, cz - r.rz + 1.4], [cx + e * (r.rx - 1.4), cz - r.rz], [cx, cz - r.rz]]; basins = [-1, 1].map(e => { const m = waterMat(); return { m, o: sheet(scene, half(e), m) }; }); }
    { const m = waterMat(); tower = { m, o: sheet(scene, L.by.ropes.poly, m) }; }
    const rg = new T.CylinderGeometry(.055, .055, 6, 6), knot = new T.SphereGeometry(.17, 8, 6);
    ropes = P.ropes.map(r => { const y = groundY(r.x, r.z), g = new T.Group(); g.position.set(r.x, y, r.z); scene.add(g); const isWet = P.wet.has(r.k), m = toon(isWet ? C.wet : C.dry); add(rg, m, 0, 3.6, 0, g); add(knot, m, 0, .75, 0, g); add(new T.CylinderGeometry(.5, .5, .05, 16), toon(C.kerb), 0, .03, 0, g);
      const pool = halo(r.x, y + .08, r.z, isWet ? '#2f9fc4' : '#000000', 1.7, true); pool.material.opacity = isWet ? .4 : 0; const drops = isWet ? [0, 1, 2].map(i => add(knot, light(C.drip), 0, 1, 0, g)) : []; drops.forEach(d => d.scale.set(.3, .5, .3)); return { ...r, g, pool, drops, y: 0, pulled: 0 }; });
    bells.bells = P.bells.map((p, k) => bell(p, k, true)); bells.sand = P.sand.map((p, k) => bell(p, k, false));
    { const { x, z } = P.coat, y = groundY(x, z); coat = new T.Group(); coat.position.set(x, y, z); scene.add(coat); add(new T.BoxGeometry(.72, 1.15, .24), toon(C.coat), 0, 1.3, 0, coat); add(new T.BoxGeometry(.06, 1, .03), light(C.gold), 0, 1.3, .13, coat); add(new T.BoxGeometry(1.4, .06, .06), toon(C.dark), 0, 1.92, 0, coat); }
    hung = P.hung.map((p, i) => add(new T.BoxGeometry(.66, 1.1, .24), toon(i % 2 ? C.cloth : C.wall), p.x, groundY(p.x, p.z) + 1.2, p.z));
    { const g = new T.CylinderGeometry(.13, .13, .04, 10), m = mats.gold ??= new T.MeshToonMaterial({ color: C.gold, gradientMap: toonRamp, emissive: '#5a3a00' }); piles = P.piles.map((p, i) => { const o = new T.InstancedMesh(g, m, 14), q = new T.Object3D(), y = groundY(p.x, p.z); for (let k = 0; k < 14; k++) { const a = k * 2.4 + i, d = .32 * (1 - k / 16); q.position.set(p.x + Math.sin(a) * d, y + .06 + k * .022, p.z + Math.cos(a) * d); q.rotation.set(k % 3 * .16, a, 0); q.updateMatrix(); o.setMatrixAt(k, q.matrix); } o.userData.painted = true; scene.add(o); return o; });
      const h = P.hand; coin = add(g, m, h.x + 1.1, groundY(h.x + 1.1, h.z) + 1.18, h.z - .1); coin.scale.setScalar(1.5); halo(h.x, groundY(h.x, h.z) + .07, h.z, '#e0a040', 2.6, true).material.opacity = .45; }
    // the altar stands on the stair until the bells are rung
    { const p = L.paths.find(p => p.id === 'altar'), q = p.at(p.sa + .2); altar = new T.Group(); altar.position.set(q.x, L.by.chapel.y, q.z); scene.add(altar); add(new T.BoxGeometry(5, 1.3, 2.2), toon(C.wall), 0, .65, 0, altar); add(new T.BoxGeometry(5.4, .22, 2.6), toon(C.wallTop), 0, 1.36, 0, altar); add(new T.CylinderGeometry(.04, .04, 5, 6), toon(C.dry), 0, 3.4, 1.8, altar); }
    if (!realDoor) greatDoor(P.door);
  }
  // the great door in gray: too big for anyone you have met, and no handle
  let leaves = null;
  function greatDoor(g) {
    const o = new T.Group(); leaves = new T.Group(); o.add(leaves); o.position.set(g.x, groundY(g.x, g.z), g.z); o.rotation.y = Math.atan2(-g.ux, -g.uz); scene.add(o); const s = toon(C.wall), d = toon(C.dark);
    for (const e of [-1, 1]) { add(new T.BoxGeometry(1.3, 5.6, 1.5), s, e * 3.5, 2.8, 0, o); add(new T.BoxGeometry(2.8, 4.9, .4), toon(C.side), e * 1.42, 2.45, 0, leaves); for (let i = 0; i < 3; i++) add(new T.BoxGeometry(2.6, .16, .1), d, e * 1.42, 1 + i * 1.5, .24, leaves); add(new T.SphereGeometry(.3, 12, 8), light('#7fe0cf'), e * 1.42, 3.3, .2, leaves).scale.set(1, .5, .4); }
    add(new T.BoxGeometry(8.6, 1.1, 1.7), toon(C.wallTop), 0, 5.9, 0, o); add(new T.BoxGeometry(.07, 4.9, .44), d, 0, 2.45, 0, leaves); add(bellG, mats.bell, 0, 7.2, 0, o).scale.setScalar(1);
  }
  function flag(name, v, quiet) {
    const [what, n] = name.split(':');
    if (what === 'sprung') hung[+n].visible = false; else if (what === 'wheel') wheelTo = v ? Math.PI : 0; else if (what === 'rope') { const r = ropes[+n]; r.pulled = 1; if (!quiet) burst(r.x, 1, r.z, new T.Color(...(P.wet.has(r.k) ? [.5, 1.6, 2] : [1, .9, .7])), 12); }
    else if (what === 'drip') wetUp = !!v; else if (what === 'coat') { coat.visible = false; if (!quiet) burst(coat.position.x, 1.8, coat.position.z, new T.Color(.6, 2.2, 1.9), 30); }
    else if (what === 'rang' && !quiet) ring('bells', v[0]); else if (what === 'pile') { piles[+n].visible = false; } else if (what === 'coin') { coin.visible = true; if (!quiet) burst(coin.position.x, 1.8, coin.position.z, new T.Color(2.4, 1.7, .5), 14); }
  }
  function ring(set, k) { bells[set][k].t = 0; }
  return {
    build, flag, ring, hum() { bells.sand.forEach(b => { b.t = .3; }); },
    reset(S) { wheelTo = S?.flags.wheel ? Math.PI : 0; wetUp = false; slideTo = slid = 0; for (const r of ropes) r.pulled = 0; coat.visible = !S?.flags.coat; hung.forEach((o, i) => { o.visible = !S?.flags['sprung:' + i]; }); coin.visible = !!S?.flags.coin; piles.forEach((p, i) => { p.visible = !S?.flags['pile:' + i]; }); },
    frame(dt, t, S, w) {
      wheel.rotation.y += (wheelTo - wheel.rotation.y) * Math.min(1, dt * 3);
      basins.forEach((b, i) => { b.o.position.y = i ? w.east : w.west; b.o.visible = b.o.position.y > .02; b.m.uniforms.t.value = t; }); tower.o.position.y = w.up; tower.o.visible = w.up > .02; tower.m.uniforms.t.value = t;
      for (const r of ropes) { r.y += ((r.pulled ? -1 : 0) - r.y) * Math.min(1, dt * 5); r.g.position.y = groundY(r.x, r.z) + r.y * .5; r.drops.forEach((d, i) => { const k = (t * (wetUp ? 1.4 : .7) + i / 3) % 1; d.position.y = 2.6 * (1 - k * k); d.visible = !r.pulled && (wetUp || i === 0); }); if (r.drops.length) r.pool.material.opacity = r.pulled ? .1 : wetUp ? .8 : .4; }
      for (const set of [bells.sand, bells.bells]) for (const b of set) { b.t += dt; const k = Math.max(0, 1 - b.t / 1.3); b.glow.material.opacity = k * .9; b.up.material.opacity = k * .8; b.g.rotation.z = Math.sin(b.t * 14) * .3 * k; }
      if (leaves) { const y = S.open.final && S.st[L.by.end.i] !== 'active' ? -5.4 : 0; leaves.position.y += Math.sign(y - leaves.position.y) * Math.min(Math.abs(y - leaves.position.y), dt * 3); }
      slideTo = S.open.altar ? 1 : 0; slid += (slideTo - slid) * Math.min(1, dt * 1.4); altar.position.x = L.by.chapel.c[0] + slid * 5.6;
    },
  };
}
