// THE LIGHTHOUSE CRAB. Entrance: an old broken lighthouse on a beach at night, its lamp out. The lamp flickers, once, twice, and stays. The
// sand around the tower trembles and runs off, and the lighthouse stands up, because somebody lives in it. Death: two steps that don't
// hold him, one last time up toward his own light, then his legs slide apart, the tower leans, and the lamp burns down to a spark.
// Everything seen is his real body.   Tools: `S` in js/boss/entrance.js. Times in seconds (clips `rise` and `fall` in tools/blender-kit/boss_moves.py), metres.
import { crabSkin as skin } from '../../fx/crabSkin.js';
import { CRAB_LOOK, CRAB_UNIT } from '../../data/lighthouseCrab.js';

const DEEP = 1.05 * CRAB_UNIT, SAND = [.95, .82, .84];   // DEEP = how far he stands in the sand while he is only a lighthouse
// the hill of sand around the foot of the tower. It cracks open when he gets up and slides away
function hill(S) {
  const T = S.THREE, L = CRAB_LOOK.sand, g = new T.SphereGeometry(1, 60, 14, 0, 6.2832, 0, 1.5708), p = g.attributes.position, c = new Float32Array(p.count * 3), col = new T.Color(), a = new T.Color(L.light), b = new T.Color(L.mid), d = new T.Color(L.dark);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.atan2(x, z), k = 1 + .09 * Math.sin(q * 3 + 1) + .05 * Math.sin(q * 8) + .03 * Math.sin(q * 17), r = Math.hypot(x, z); p.setXYZ(i, x * k, y * (.80 + .16 * Math.sin(q * 5 + r * 4)) + .03 * Math.sin(q * 23 + r * 19), z * k); col.copy(d).lerp(b, y * 2.4).lerp(a, Math.max(0, y - .32) * 1.5 + (Math.sin(q * 13 + r * 21) > .55 ? .22 : 0)); col.toArray(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = S.add(new T.Mesh(g, new T.MeshToonMaterial({ vertexColors: true, transparent: true }))); m.receiveShadow = true; return m;
}
// sand that runs off the balcony, the claws and the roof: streaks of grains that fall, and puffs where they land
function runs(S, n = 420) {
  const T = S.THREE, m = S.add(new T.InstancedMesh(new T.SphereGeometry(.018, 5, 4), new T.MeshBasicMaterial({ color: new T.Color(.44, .33, .42) }), n)), q = new T.Object3D(); m.frustumCulled = false;
  return (t, from, to, top) => { for (let i = 0; i < n; i++) { const a = (i % 13) / 13 * 6.283 + .13 * Math.sin(i), r = .55 + (i % 4) * .42, u = (t * 1.5 + i * .381) % 1, on = t > from && t < to ? Math.min(1, (t - from) * 3, (to - t) * 2) : 0; q.position.set(S.at.x + Math.sin(a) * (r + .25 * u), S.y0 + Math.max(.03, top * (.45 + .55 * ((i * 7) % 10) / 10) - 5.2 * u * u), S.at.z + Math.cos(a) * (r + .25 * u)); q.scale.setScalar(on * (.7 + (i % 5) * .28)); q.scale.y *= 1.5 + 7 * u; q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.instanceMatrix.needsUpdate = true; };
}

export function enter(S) {
  const { THREE, sat, smooth, ease } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c], cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; };
  const mound = hill(S), sand = runs(S), puff = (n, y = .3) => S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(...SAND), n); if (S.first) S.cue('rise', 4.3); else S.cue('riseLate');
  return {
    camera: [
      // it stands well to one side: the hero looks at him from the front, and must not stand in the picture
      [0, ...cam(7.4, .75, 6.6, -.4, 2.6, 0)], [1.25, ...cam(6.0, .95, 5.4, -.2, 2.9, 0)],
      [1.8, ...cam(5.9, 1.0, 5.4, -.1, 2.7, 0)], [2.8, ...cam(8.0, 1.2, 6.6, 0, 2.4, 0)], [3.5, ...cam(8.4, 1.2, 6.9, 0, 2.3, 0)],
      [4.2, ...cam(10.2, 1.1, 8.2, .9, 1.75, -1.2)], [4.45, ...cam(10.7, 1.0, 8.6, 1.0, 1.45, -1.4)], [6, ...cam(11.2, 1.1, 8.9, 1.0, 1.45, -1.4)],   // far enough that he stands over his name
    ],
    events: [
      [.34, () => S.sfx('lampFlick')], [.80, () => S.sfx('lampFlick')], [1.22, () => { S.sfx('lampOn'); }], [1.34, () => { S.sfx('towerTurn'); S.shake(.10); puff(8); }], [1.50, () => S.sfx('sandRun')], [1.62, () => { S.sfx('towerTurn'); S.shake(.16); puff(20); }],
      [2.02, () => { S.sfx('crabRise'); S.shake(.34); puff(40, .5); }], [2.35, () => puff(30, 1.2)], [2.72, () => { S.sfx('crabThud'); S.shake(.3); puff(26); }], [3.3, () => { S.sfx('sandRun'); puff(24, 2.6); }], [3.62, () => { S.sfx('sandRun'); puff(18, 3); }],
      [4.24, () => { S.sfx('crabRoar'); S.shake(.4); skin.flash(1); }],
    ],
    update(t) {
      // wait, is that lighthouse moving? It looks out to sea, and turns to you: a jolt, nothing, another jolt
      const turn = -.95 * (1 - .40 * smooth((t - 1.34) / .11) - .60 * smooth((t - 1.62) / .20));
      const up = smooth((t - 1.98) / .72), open = smooth((t - 1.95) / 1.0); S.light(.60 + .40 * smooth((t - 3.6) / 1.4));
      S.put(0, 0, -DEEP * (1 - up) + (t > 1.5 && t < 2.6 ? .025 * Math.sin(t * 47) : 0), yaw + turn);
      // out, a spark, out, a spark, and then it holds
      const blip = (a, l, k) => t > a && t < a + l ? k * (S.still() ? .7 : .65 + .35 * Math.sin(t * 60)) : 0; skin.force(t < 1.2 ? Math.max(blip(.34, .13, .55), blip(.52, .06, .3), blip(.80, .22, .75)) : t < 4.2 ? .25 + .65 * ease((t - 1.2) / .5) : 1.25 - .4 * smooth((t - 4.4) / 1));
      mound.position.set(S.at.x, S.y0 - .06 - .75 * open, S.at.z); const w = 2.5 + 1.5 * open; mound.scale.set(w, 1.05 * (1 - .55 * open), w); mound.material.opacity = 1 - smooth((t - 2.7) / 1.0); mound.visible = t < 3.75; mound.rotation.y = .02 * Math.sin(t * 50) * sat((t - 1.3) * 3) * (1 - open);
      sand(t, 1.36, 3.95, 3.4 + 2.2 * up);
    },
    end() { skin.force(null); S.put(0, 0, 0, yaw); S.cue(null); },
  };
}

export function die(S) {
  const { THREE, smooth, ease, e } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c], cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; };
  const sand = runs(S, 160), puff = (n, y = .3, k = SAND) => S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(...k), n), hot = [1.4, .7, .2]; S.cue('fall', 7);
  return {
    camera: [
      [0, ...cam(8.4, 1.9, 7.0, 0, 2.7, 0)], [1.1, ...cam(7.6, 1.7, 6.6, 0, 2.6, 0)], [1.9, ...cam(6.8, 1.2, 6.2, 0, 3.0, 0)], [2.2, ...cam(6.8, 1.15, 6.2, 0, 3.1, 0)],
      [2.65, ...cam(7.0, 1.1, 6.6, -.2, 2.2, 0)], [4.2, ...cam(6.6, 1.0, 6.4, -.2, 2.0, 0)], [5.6, ...cam(6.1, .95, 6.2, -.2, 2.0, 0)], [7.2, ...cam(5.8, .95, 6.1, -.2, 2.0, 0)],   // the last picture still has all of him in it: tower, lamp, closed eyes, open claw
    ],
    events: [
      [.02, () => { S.sfx('crabHurt'); S.shake(.35); puff(26, 3, hot); }], [.56, () => { S.sfx('crabThud'); S.shake(.22); puff(16); }], [1.02, () => { S.sfx('crabThud'); S.shake(.22); puff(16); }], [1.1, () => puff(16, 4, hot)],
      [1.75, () => S.sfx('lampDraw')], [2.05, () => S.sfx('crabRoar')], [2.5, () => { S.sfx('towerFall'); S.shake(.6); puff(46, .4); puff(26, 3.4, hot); }], [2.72, () => { S.sfx('towerCrack'); S.shake(.25); puff(18, .3); }], [3.3, () => S.sfx('sandRun')], [4.75, () => S.sfx('lampFlick')], [5.35, () => S.sfx('lampFlick')], [6.0, () => S.sfx('lampDie')],
    ],
    update(t) {
      S.put(0, 0, 0, yaw); S.light(1 - .30 * smooth((t - 2.6) / 2.6)); sand(t, 2.5, 4.3, 4.4);
      const f = S.still() ? 1 : .72 + .28 * Math.sin(t * 34) * Math.sin(t * 7.3 + 1); skin.force(t < 1.7 ? .75 * f : t < 2.4 ? .75 + .75 * ease((t - 1.7) / .45) : t < 4.6 ? 1.5 - 1.0 * smooth((t - 2.45) / .5) - (t > 3 ? .12 * (1 - f) * 3 : 0) : t < 6 ? (.42 - .10 * smooth((t - 4.6) / 1.2)) * (Math.sin(t * 19) > -.45 ? 1 : .35) : .32 * (1 - ease((t - 6) / .55)) + .13);
    },
    end() { skin.force(null); e.g.visible = false; e.lift = 0; },
  };
}
