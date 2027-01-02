// THE WAVE OF THE NEW WARRIOR'S SLASH: he rips the blade up from the ground, and a low, bright crest runs out in front of him as far as the hit reaches, with a
// little dust at its foot. Small on purpose (the owner, Dec 25: "a little bit of a shockwave ... just a little bit, like in front"). Drawing only.
// Colors and sizes: `riseWave` in js/data/animations.js.
import * as T from 'three'; import { flySlashFx } from './flySlashFx.js';

const clamp = k => Math.min(1, Math.max(0, k)), out = k => 1 - (1 - clamp(k)) ** 2.6, tint = (c, g = 1) => new T.Color(...c).multiplyScalar(g);
// a curved wall, 1 m from its middle: bright at the foot, thin at the top, pointed at both ends. rows = [height, how far in, color, how solid]
function wall(group, span, rows, order) {
  const n = 40, pos = [], col = [], idx = []; rows.forEach(([y, back, c, a], r) => { for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(Math.PI * u) ** .7, ang = (u - .5) * span, d = 1 - back - .10 * (1 - w); pos.push(Math.sin(ang) * d, y * w, Math.cos(ang) * d); col.push(c.r, c.g, c.b, a * Math.min(1, w * 1.6)); if (i && r) { const j = r * (n + 1) + i, k = j - n - 1; idx.push(k - 1, k, j, k - 1, j, j - 1); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.renderOrder = order; group.add(m); return m;
}
function riseWave({ group, s, texture }) {
  const body = tint(s.color, s.glow), edge = tint(s.edge, s.glow), H = s.tall;
  const front = wall(group, s.span, [[0, .05, body, .3], [.10 * H, .01, edge, .8], [.30 * H, 0, edge, 1], [.52 * H, .04, body, .6], [H, .13, body, 0]], 4), echo = wall(group, s.span * .74, [[.01, .04, body, 0], [.02, 0, edge, .7], [.3 * H, .03, body, .4], [.62 * H, .08, body, 0]], 3), low = wall(group, s.span * .96, [[.03, .55, body, 0], [.03, .16, body, .30], [.03, 0, edge, .55]], 2);
  const dust = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: texture, color: tint(s.dust), transparent: true, depthWrite: false, side: T.DoubleSide }), s.dustCount), pose = new T.Object3D(); dust.frustumCulled = false; group.add(dust);
  return k => {
    const go = out(k / .8), r = s.start + (s.radius - s.start) * go, fade = 1 - clamp((k - .35) / .6) ** 1.4, back = s.start + (s.radius - s.start) * out((k - .12) / .85) * .8;
    front.scale.set(r, Math.min(1, .35 + k * 5) * (1 - .45 * k), r); front.material.opacity = fade; echo.scale.set(back, 1 - .5 * k, back); echo.material.opacity = fade * .7 * clamp((k - .1) * 8); low.scale.set(r, 1, r); low.material.opacity = fade * .8;
    dust.material.opacity = s.dustOpacity * Math.min(1, k * 5) * (1 - k);
    for (let i = 0; i < s.dustCount; i++) { const u = (i + .5) / s.dustCount, a = (u - .5) * s.span * .92, d = r * (.90 + .09 * Math.sin(i * 7.3)); pose.position.set(Math.sin(a) * d, .10 + (.30 + .18 * Math.sin(i * 4.1)) * k, Math.cos(a) * d); pose.rotation.set(-.25, a + Math.PI, i * 2.4, 'YXZ'); pose.scale.setScalar(s.dustSize * (.55 + k * (1 + .3 * Math.sin(i * 3.3)))); pose.updateMatrix(); dust.setMatrixAt(i, pose.matrix); }
    dust.instanceMatrix.needsUpdate = true;
  };
}
export const riseFx = { riseWave, ...flySlashFx };
