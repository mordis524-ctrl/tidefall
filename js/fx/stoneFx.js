// TIDESTONE LOOKS: what the stone procs look like. Rendering only; the rules are in js/stones/stoneCombat.js.
// Uses Animation Library looks (js/data/animations.js: fire, smoke, ice, bolt, wave) with smaller settings,
// plus one look of its own: a jagged lightning arc between two points (Storm, Thunderspin).
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js';
import { INK, createPaint } from './paintKit.js';

// play = combatFx play(id, {origin, overrides}); addFx(mesh, life, update) from js/main.js; player = the hero's Group.
export function createStoneFx({ play, addFx, groundY, player }) {
  const at = (p, y = 0) => new THREE.Vector3(p.x, groundY(p.x, p.z) + y, p.z);
  const core = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.4, 3.2), transparent: true, depthWrite: false, toneMapped: false });
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(.9, .45, 3), transparent: true, opacity: .45, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });

  function chain(a, b) {
    const A = at(a, 1.1), B = at(b, 1.1), n = 7, g = new THREE.Group(), box = new THREE.BoxGeometry(1, 1, 1);
    const mats = [core.clone(), glow.clone()], segs = [];
    for (let i = 0; i < n; i++) for (const [m, w] of [[mats[0], .06], [mats[1], .22]]) { const s = new THREE.Mesh(box, m); s.userData.w = w; g.add(s); segs.push(s); }
    const pts = Array.from({ length: n + 1 }, () => new THREE.Vector3());
    const jag = () => {
      for (let i = 0; i <= n; i++) {
        const k = i / n; pts[i].lerpVectors(A, B, k);
        if (i > 0 && i < n) pts[i].add(new THREE.Vector3((Math.random() - .5) * .7, (Math.random() - .5) * .6 + Math.sin(k * Math.PI) * .5, (Math.random() - .5) * .7));
      }
      segs.forEach((s, j) => {
        const i = j >> 1, p = pts[i], q = pts[i + 1], d = q.clone().sub(p), len = d.length();
        s.position.copy(p).addScaledVector(d, .5); s.scale.set(s.userData.w, len + s.userData.w, s.userData.w);
        s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      });
    };
    jag(); let flick = 0;
    addFx(g, .32, (f, k, dt) => { flick -= dt; if (flick <= 0) { flick = .05; jag(); } mats[0].opacity = 1 - k; mats[1].opacity = .45 * (1 - k); });
    play('bolt', { origin: at(b), overrides: { length: 1.4, count: 1, spread: .4, duration: .25, flashSize: 2, thickness: .05 } });
  }
  let burn = p => play('fire', { origin: at(p, .2), overrides: { radius: .7, count: 7, size: .3, length: .7, lift: 1.3, duration: .4 } });
  let poison = p => play('smoke', { origin: at(p, .2), overrides: { color: [.04, .45, .02], edge: [.6, 2.2, .25], radius: .7, count: 6, size: .5, lift: 1.4, duration: .7, speed: 1 } });
  const freeze = p => play('ice', { origin: at(p), overrides: { radius: 1.1, count: 9, length: 1.7, lift: .9, duration: 1.1 } });
  const wildfire = (p, r) => play('fire', { origin: at(p), overrides: { radius: r, count: 22, duration: .7 } });
  const storm = p => play('bolt', { origin: at(p), overrides: { length: 9, count: 2, flashSize: 4 } });

  // SECOND VERSES. A ghost cannonball drops out of the air; a healing wave runs out; the sea pulls at one enemy.
  function cannon(p) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.42, 18, 12), glow.clone()), core2 = new THREE.Mesh(new THREE.SphereGeometry(.3, 18, 12), core.clone()), g = new THREE.Group();
    ball.material.color.set(.1, .8, .95); ball.material.opacity = .7; core2.material.color.set(.45, 1.25, 1.3); core2.material.opacity = .9; g.add(ball, core2);
    addFx(g, .34, (f, k) => { g.position.copy(at(p, 7 * (1 - k * k) + .3)); g.position.x -= 3 * (1 - k); g.scale.set(1, 1 + .5 * k, 1); });
    setTimeout(() => { play('impact', { origin: at(p), overrides: { radius: 2.4, count: 10, color: [.1, 1.2, 1.4], shardLength: .8 } }); play('smoke', { origin: at(p, .2), overrides: { color: [.02, .16, .2], edge: [.2, 1.3, 1.5], radius: 1.4, count: 9, size: .8, duration: .8 } }); }, 330);
  }
  const healWave = (p, r) => { play('wave', { origin: at(p), overrides: { color: [.15, 1.6, 1.5], radius: r, count: 2, duration: .8 } }); play('heal', { origin: at(p), overrides: { color: [.2, 1.5, 1.6], edge: [1, 2.4, 2.2], radius: 1.6 } }); };
  const pull = p => play('tideWave', { origin: at(p), overrides: { radius: 1.6, duration: .4 } });

  // Undertow's water shield: a soft blue bubble that follows the hero until it pops.
  let bubble = null;
  function shield(on) {
    if (NEW.statusLooks) { if (on) play('wave', { origin: at(player.position), overrides: { color: [.2, 1.3, 2.6], radius: 2, count: 1, duration: .6 } }); return; }   // STATUS: the shell is js/status/pieces.js
    if (!on) { if (bubble) bubble.userData.off = true; return; }
    if (bubble && !bubble.userData.off) return;
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, 1.3, 2.4), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const s = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 18), m); bubble = s;
    let life = 0;
    addFx(s, 9999, (f, k, dt) => {
      life += dt; s.position.set(player.position.x, player.position.y + 1, player.position.z);
      const fade = s.userData.off ? Math.max(0, m.opacity - dt * 2) : Math.min(.28, life * .8);
      m.opacity = fade * (.85 + .15 * Math.sin(life * 5)); s.scale.setScalar(1 + .04 * Math.sin(life * 3));
      if (s.userData.off && m.opacity <= .001) f.life = 0;
    });
    play('wave', { origin: at(player.position), overrides: { color: [.2, 1.3, 2.6], radius: 2, count: 1, duration: .6 } });
  }
  function shieldPop() {
    shield(false);
    play('wave', { origin: at(player.position), overrides: { color: [.2, 1.3, 2.6], radius: 4, count: 2, duration: .7 } });
    play('potion', { origin: at(player.position), overrides: { color: [.3, 1.4, 2.6] } });
  }
  if (NEW.statusLooks) burn = poison = () => {};   // STATUS: flames and bubbles stay on the body as long as it lasts (js/status/pieces.js)
  const looks = { chain, burn, poison, freeze, wildfire, storm, shield, shieldPop, cannon, healWave, pull };
  return NEW.markLooks ? { ...looks, ...painted({ addFx, groundY, player, play, at, shield }) } : looks;
}

// THE PAINTED ONES (switch markLooks): the same procs with painted flames, bolts, ice and water (js/fx/paintKit.js).
function painted({ addFx, groundY, player, play, at, shield }) {
  const { floor, pieces, trail, Y } = createPaint({ addFx, groundY }), { sin, cos, PI, min, max } = Math, TAU = PI * 2;
  const out = x => 1 - (1 - min(1, max(0, x))) ** 3, hump = x => sin(PI * min(1, max(0, x))), DEEP = [[.08, .03, .5], [.42, .2, 1.2]], CROWN = [[.3, .08, 1], [1.05, .85, 1.6]], ICE = [[.01, .1, .66], [.14, .66, 1.3]], BOLTS = ['boltA', 'boltB', 'boltC'], FLAMES = ['flameA', 'flameB', 'flameC'];
  // one thick bolt from an enemy to the next: it flickers between three drawings, a star of light at both ends
  function chain(a, b) {
    const A = at(a, 1.15), B = at(b, 1.15), d = [B.x - A.x, B.y - A.y, B.z - A.z], l = Math.hypot(...d) || 1, n = Math.max(1, Math.round(l / 2.3));
    pieces(n * 2 + 14, .5, (put, k, t) => {
      const step = Math.floor(t * 22), f = min(1, (1 - k) * 2.6);
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = A.x + d[0] * u, y = A.y + d[1] * u, z = A.z + d[2] * u;
        put('beam', x, y, z, 1.7, l / n, DEEP, { ax: d, a: .4 * f, glow: 1 }); put(BOLTS[(step + i) % 3], x, y, z, 1.45, l / n * 1.02, INK.bolt, { ax: (step + i) % 2 ? d : d.map(v => -v), a: f * 1.5 }); }
      for (const [p, s] of [[A, 1.1], [B, 1.9]]) { put('glow', p.x, p.y, p.z, s * 1.5, s * 1.5, DEEP, { a: .6 * (1 - k), glow: 1 }); put('burst', p.x, p.y, p.z, s * (.75 + .25 * sin(t * 50)), s * (.75 + .25 * sin(t * 50)), INK.bolt, { rot: step, a: f }); }
      for (let i = 0; i < 6; i++) { const w = i / 6 * TAU, r = .4 + 1.1 * out(k); put('crownBolt', B.x + sin(w) * r, B.y + cos(w) * r * .8, B.z, .3 * (1 - k), .42 * (1 - k), INK.bolt, { rot: -w, a: f }); }
    });
  }
  const flames = (p, r, n, life, big) => pieces(n * 2 + 13, life, (put, k, t) => {
    const heat = min(1, k * 7) * min(1, (1 - k) * 2.4), y = Y(p);
    put('glow', p.x, y + .6, p.z, r * 2.3, r * 2, INK.fire, { a: .75 * heat, glow: 1 });
    if (r > 1) for (let i = 0; i < 4; i++) { const w = i * 1.7 + .4, b = min(1, k * 1.3); put('puff', p.x + sin(w) * r * .5, y + .5 + 2 * b, p.z + cos(w) * r * .4 - .3, big * .75 * hump(b), big * .75 * hump(b), [[.16, .03, .06], [.62, .16, .08]], { a: .8, rot: w + k }); }
    for (let i = 0; i < n; i++) {                                    // back to front, the tall ones in the middle
      const row = i / (n - 1), w = i * 2.4, q = r * .82 * out(k * 2.6) * Math.sqrt(((i * .618) % 1)), x = p.x + sin(w) * q, z = p.z - q * .9 + 1.8 * q * row, tall = (1.25 - .55 * q / r) * (.86 + .16 * sin(t * 17 + i * 2.1)), h = big * tall * heat;
      put(FLAMES[(i + Math.floor(t * 9)) % 3], x, y + h * .47, z, h * .8, h, INK.fire, { a: heat * 3, rot: 0 });
    }
    for (let i = 0; i < 8; i++) { const w = i * .8 + .3, b = min(1, k * 1.5); put('ember', p.x + sin(w) * r * (.3 + .8 * b), y + .3 + (1.7 + .6 * (i % 3)) * b, p.z + cos(w) * r * (.3 + .6 * b), .22 * hump(b), .3 * hump(b), INK.fire, { a: 2 }); }
  });
  const burn = p => flames(p, .55, 4, .5, .85);
  // small ones come six at a time: few, big flames read better than many
  const wildfire = (p, r) => { floor(p, 'glow', INK.fire, r * 1.05, .95); flames(p, r * .85, r > 2 ? 11 : 5, .95, r > 2 ? 2.1 : 1.9); };
  // ice shoots up: deep blue crystals, tall in the middle, with frost creeping over the ground
  function freeze(p) {
    floor(p, 'burst', ICE, 1.7, .8); const y = Y(p);
    pieces(17, 1.25, (put, k, t) => {
      const g = out(k * 6), f = (1 - k) * 4; put('glow', p.x, y + .8, p.z, 3, 2.8, [[0, .05, .45], [.05, .4, 1.1]], { a: .55 * min(1, f), glow: 1 });
      for (let i = 0; i < 9; i++) { const row = i / 8, w = i * 2.4 + .5, q = i === 4 ? 0 : .5 + .32 * ((i * .618) % 1), x = p.x + sin(w) * q * 1.15, z = p.z - .62 + 1.25 * row, h = (1.75 - .85 * Math.abs(x - p.x)) * g * (.85 + .2 * ((i * .37) % 1)); put('ice', x, y + h * .44, z, h * .52, h, ICE, { rot: -(x - p.x) * .62, a: f }); }
      for (let i = 0; i < 6; i++) { const b = (t * .9 + i * .17) % 1, w = i * 1.05; put('star', p.x + sin(w) * (.6 + .5 * b), y + .3 + 1.7 * b, p.z + cos(w) * .6, .28 * hump(b), .28 * hump(b), INK.ice, { rot: t * 3, a: f }); }
    });
  }
  // lightning out of the sky, and small bolts standing in a crown over the hero for as long as the storm lasts
  let storming = 0;
  function crown() {
    if (storming > 0) { storming = 1.6; return; } storming = 1.6; let up = 0;
    pieces(24, 9, (put, k, t, dt, f) => {
      storming -= dt; up += ((storming > 0 ? 1 : 0) - up) * min(1, dt * 9); if (storming <= -.6) { storming = 0; f.life = 0; return; }
      const q = player.position, y = Y(q, 2.45), n = 7; put('glow', q.x, y + .1, q.z, 3.1 * up, 2.2 * up, DEEP, { a: .55 * up, glow: 1 });
      const ring = Array.from({ length: n }, (_, i) => { const w = i / n * TAU + t * .7; return [q.x + sin(w) * .82, y, q.z + cos(w) * .82, cos(w), i]; });
      const band = Array.from({ length: 13 }, (_, i) => { const w = i / 12 * TAU; return [q.x + sin(w) * .8, y - .22, q.z + cos(w) * .8]; });
      for (let i = 1; i < 13; i++) { const a = band[i - 1], b = band[i], e = [b[0] - a[0], 0, b[2] - a[2]]; put('beam', (a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, .22 * up, Math.hypot(...e) * 1.12, INK.gold, { ax: e, a: up }); }
      ring.sort((a, b) => a[3] - b[3]); for (const [x, yy, z, near, i] of ring) { const h = (.92 + .08 * sin(t * 30 + i * 4)) * up * (.86 + .14 * near); put('crownBolt', x, yy + .3 * h, z, .82 * h, 1.22 * h, CROWN, { a: up, rot: .12 * sin(t * 9 + i) }); }
    });
  }
  function storm(p) {
    crown(); const y = Y(p); floor(p, 'burst', INK.bolt, 1.9, .5);
    pieces(16, .5, (put, k, t) => { const f = min(1, (1 - k) * 2.6), step = Math.floor(t * 20), up = [.12, 1, 0];
      for (let i = 0; i < 3; i++) { const c = 1.6 + i * 3.1; put('beam', p.x + c * .12, y + c, p.z, 2.4, 3.1, DEEP, { ax: up, a: .4 * f, glow: 1 }); put(BOLTS[(step + i) % 3], p.x + c * .12, y + c, p.z, 1.9, 3.2, INK.bolt, { ax: up, a: f * 1.5 }); }
      put('glow', p.x, y + .5, p.z, 3, 2.6, DEEP, { a: .6 * f, glow: 1 }); put('burst', p.x, y + .45, p.z, 1.7 * f, 1.5 * f, INK.bolt, { rot: step, a: f });
      for (let i = 0; i < 7; i++) { const w = i / 7 * TAU, r = .5 + 1.4 * out(k); put('crownBolt', p.x + sin(w) * r, y + .3 + 1.1 * hump(k), p.z + cos(w) * r, .3 * (1 - k), .42 * (1 - k), INK.bolt, { rot: i + t * 5, a: f }); } });
  }
  // water: thrown up by a heavy thing, or drawn in from all around
  const splash = (p, r, n = 12, foam = 5) => pieces(n + 5, .75, (put, k) => { const y = Y(p);
    for (let i = 0; i < foam; i++) { const w = i / foam * TAU, s = r * .55 * hump(k * 1.1 + .1); put('puff', p.x + sin(w) * r * .4 * out(k), y + .35 + .5 * hump(k), p.z + cos(w) * r * .4 * out(k), s, s, INK.sea, { a: (1 - k) * 2, rot: w }); }
    for (let i = 0; i < n; i++) { const w = i / n * TAU, q = r * (.3 + .8 * out(k)), h = (1.5 + .7 * (i % 3)) * 4 * k * (1 - k); put('drop', p.x + sin(w) * q, y + .2 + h, p.z + cos(w) * q, .26 * (1 - k * .5), .46 * (1 - k * .5), INK.sea, { ax: [sin(w), 2.4 * (1 - 2 * k), cos(w)], a: (1 - k) * 4 }); } });
  const inward = (p, r, life, follow) => { floor(p, 'swirl', INK.sea, r, life, { follow });
    pieces(48, life, (put, k, t) => { const c = follow || p, e = min(1, k * 8) * min(1, (1 - k) * 4);
      for (let i = 0; i < 6; i++) { const u = (t * 1.15 + i / 6) % 1, pts = []; for (let j = 0; j <= 5; j++) { const v = max(0, u - .035 * (5 - j)), q = r * .95 * (1 - v) + .25, w = i / 6 * TAU + 3.4 * v; pts.push([c.x + sin(w) * q, Y(c, .3 + .45 * hump(v) + .8 * v * v), c.z + cos(w) * q]); } trail(put, pts, .42 * (.5 + .5 * hump(u)), INK.sea, e * hump(u) * 2); const h = pts[5]; put('drop', h[0], h[1] + .1, h[2], .26, .4, INK.sea, { a: e * hump(u) * 2, rot: u * 4 }); }
    }); };
  function cannon(p) {
    pieces(16, .34, (put, k) => { const c = u => [p.x - 3 * (1 - u), Y(p, 7 * (1 - u * u) + .35), p.z], pts = []; for (let i = 0; i <= 7; i++) pts.push(c(max(0, k - .3 * (1 - i / 7)))); trail(put, pts, 1, INK.sea, 1.3); const q = c(k); put('glow', ...q, 2.6, 2.6, INK.sea, { a: .8, glow: 1 }); put('ember', ...q, 1.15, 1.15, INK.sea); });
    let hit = 0; addFx(new THREE.Group(), .36, (f, k) => { if (k > .92 && !hit) { hit = 1; floor(p, 'burst', INK.sea, 2.6, .6); splash(p, 2.1); } });
  }
  const healWave = (p, r) => { floor(p, 'burst', INK.sea, r, .8); inward(p, min(4.6, r * .8), 1.15, player.position); splash(p, 1.5, 10, 0); };
  const pull = p => { inward(p, 1.7, .55); };
  function shieldPop() { shield(false); const p = { x: player.position.x, z: player.position.z }; floor(p, 'ripples', INK.sea, 3.6, .8); splash(p, 1.9, 14, 0); }
  return { chain, ...(NEW.statusLooks ? {} : { burn }), wildfire, freeze, storm, cannon, healWave, pull, shieldPop };
}
