// BLUE ON DAY THREE (switch `dayThree`): he flies along a way, waits for whoever is too far behind, sits down, circles, and leaves. True heights, because he flies out over the sea. Numbers: BLUE in js/data/dayThree/story.js.
//   blue.at(x, y, z)   blue.go([[x, y, z], ...], speed) -> blue.busy until he is there   blue.lead(points, player) = ahead of the player, waiting   blue.sit(x, y, z)   blue.circle(center, radius, seconds)   blue.hide()
import * as THREE from 'three'; import { makeButterfly } from '../../fx/butterflyLook.js'; import { camera } from '../../core.js'; import { glow } from '../../land/bloom/kit.js'; import { BLUE as B } from '../../data/dayThree/story.js';
const S = Math.sin, C = Math.cos, wrap = a => Math.atan2(S(a), C(a));
export function createBlue({ root, H, player }) {
  const fly = makeButterfly({ size: B.size, glow: .45 }), spark = Object.assign(glow('#2f7dff', 1, { strength: 2 }), { name: 'day:blue far' }), p = new THREE.Vector3(), v = new THREE.Vector3(), goal = new THREE.Vector3(), d = new THREE.Vector3(), shown = new THREE.Vector3(), W = new THREE.Vector3(); let way = [], speed = B.speed, mode = 'still', t = 0, yaw = 0, ring = null, rest = 0, led = 0, grown = 1; spark.material.blending = THREE.NormalBlending; fly.root.name = 'day:blue'; fly.root.visible = false; fly.root.add(spark); fly.root.traverse(o => { if (o.material) o.material.fog = false; }); root.add(fly.root);          // no haze over him, or he is gone after 20 meters
  const floor = (x, z) => Math.max(.3, H.groundAt(x, z));
  const me = {
    root: fly.root, p: shown, get busy() { return mode === 'go' && way.length > 0 || mode === 'circle'; }, get mode() { return mode; }, get led() { return led; }, get waits() { return rest > 0; },
    at(x, y, z) { p.set(x, y, z); v.set(0, 0, 0); mode = 'still'; way = []; fly.root.visible = true; }, hide() { fly.root.visible = false; mode = 'still'; way = []; },
    go(list, s = B.speed) { way = list.map(q => new THREE.Vector3(...q)); speed = s; mode = 'go'; }, sit(x, y, z) { way = [new THREE.Vector3(x, y + .5, z), new THREE.Vector3(x, y, z)]; speed = 2.2; mode = 'sit'; }, circle(center, r, s) { ring = { c: center.clone(), r, s, t: 0, a: Math.atan2(p.x - center.x, p.z - center.z) }; mode = 'circle'; },
    lead(points) { way = points.map(([x, z]) => new THREE.Vector3(x, floor(x, z) + B.high, z)); mode = 'lead'; led = 0; rest = 0; },
    update(dt) {
      if (!fly.root.visible) return; t += dt; let want = 0, flap = 7;
      if (mode === 'lead' && way.length) {
        const P = player.position, far = Math.hypot(p.x - P.x, p.z - P.z), g = way[0]; rest = far > B.wait ? 1 : far < B.near + 1 ? 0 : rest; if (way.length === 1 && far < B.wait) rest = 0;
        // he doesn't get in front of a wall: always along the way, and he comes back a little to whoever stays behind
        if (rest) { goal.set(p.x + 1.2 * S(t * 1.4), floor(p.x, p.z) + B.high + .25 * S(t * 2), p.z + 1.2 * C(t * 1.1)); want = 1.1; } else { goal.copy(g); want = Math.max(2.2, Math.min(7.5, B.speed + (B.near - far) * 1.1)); if (Math.hypot(p.x - g.x, p.z - g.z) < 1.1) { way.shift(); led++; if (!way.length) mode = 'there'; } }
      } else if ((mode === 'go' || mode === 'sit') && way.length) { goal.copy(way[0]); want = speed; if (p.distanceTo(goal) < (way.length === 1 && mode === 'sit' ? .03 : Math.max(.25, speed * .12))) { way.shift(); if (!way.length && mode === 'sit') { mode = 'sits'; p.copy(goal); v.set(0, 0, 0); } } if (mode === 'sit') want = Math.min(speed, .25 + p.distanceTo(goal) * 2.4); }
      else if (mode === 'circle') { ring.t += dt; const k = Math.min(1, ring.t / ring.s), a = ring.a + k * Math.PI * 2; goal.set(ring.c.x + S(a) * ring.r, ring.c.y + .25 * S(k * 9), ring.c.z + C(a) * ring.r); want = Math.min(4.5, p.distanceTo(goal) * 6); if (k >= 1) mode = 'still'; }
      if (want) { d.copy(goal).sub(p); const l = d.length() || 1; d.multiplyScalar(Math.min(want, l / Math.max(dt, .001)) / l); v.lerp(d, 1 - Math.exp(-dt * (mode === 'circle' ? 9 : 3.2))); } else v.multiplyScalar(Math.exp(-dt * 5)); p.addScaledVector(v, dt); if (mode === 'lead' || mode === 'go' && p.y < 6) p.y = Math.max(p.y, H.groundAt(p.x, p.z) + .8);
      const sits = mode === 'sits', w = sits ? 0 : Math.min(1, mode === 'sit' ? p.distanceTo(goal) : 1) * B.sway; if (sits) flap = .45; shown.set(p.x + w * .5 * S(t * 2.1), p.y + w * (.42 * S(t * 3.3) + .2 * S(t * 5.7)), p.z + w * .5 * C(t * 1.7));
      const s = Math.hypot(v.x, v.z); if (s > .3) yaw += wrap(Math.atan2(v.x, v.z) + Math.PI - yaw) * Math.min(1, dt * 7); fly.root.position.copy(shown); fly.root.rotation.set(sits ? .12 : .30 + .15 * S(t * 3.3), yaw, sits ? 0 : .22 * S(t * 2.1), 'YXZ'); { const d = camera.position.distanceTo(W.setFromMatrixPosition(fly.root.matrixWorld)), k = Math.max(0, Math.min(1, (d - 9) / 14)); const wish = mode === 'go' && d > 9 ? Math.min(9, d / 5) : Math.max(1, Math.min(2, d / 8)), big = (grown += (wish - grown) * Math.min(1, dt * 1.5)); fly.root.scale.setScalar(big); spark.scale.setScalar((.3 + d * .03) / big); spark.material.opacity = .30 * k; fly.root.children.find(o => o.isSprite && o !== spark).visible = d < 14; }          // far away he is drawn bigger, with a little blue around him, or nobody could follow him
      fly.update(dt, { flap, open: sits ? .62 : .35 });
    },
  }; return me;
}
