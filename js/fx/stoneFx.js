// TIDESTONE LOOKS: what the stone procs look like. Rendering only; the rules are in js/stones/stoneCombat.js.
// Uses Animation Library looks (js/data/animations.js: fire, smoke, ice, bolt, wave) with smaller settings,
// plus one look of its own: a jagged lightning arc between two points (Storm, Thunderspin).
import * as THREE from 'three';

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
  const burn = p => play('fire', { origin: at(p, .2), overrides: { radius: .7, count: 7, size: .3, length: .7, lift: 1.3, duration: .4 } });
  const poison = p => play('smoke', { origin: at(p, .2), overrides: { color: [.04, .45, .02], edge: [.6, 2.2, .25], radius: .7, count: 6, size: .5, lift: 1.4, duration: .7, speed: 1 } });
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
  return { chain, burn, poison, freeze, wildfire, storm, shield, shieldPop, cannon, healWave, pull };
}
