// THE CRESCENT OFF NOLAN'S BLADE (switch `flySlash`): a slanted blade of light with a hard, white front edge and a thick, blue back, two thin ghosts behind it, streaks of wind, and a line of light and dust on the ground below.
// It flies along +z of its group; js/abilityEngine.js moves the group. When it is used up or hits a wall it opens a little and is gone. Drawing only.
import * as T from 'three';
const clamp = k => Math.min(1, Math.max(0, k)), out = k => 1 - (1 - clamp(k)) ** 2.4, tint = (c, g = 1) => new T.Color(...c).multiplyScalar(g);
const paint = (more = {}) => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, ...more });
const sheet = (pos, col, idx, mat) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx); const m = new T.Mesh(g, mat); m.frustumCulled = false; return m; };
// A crescent, its tips pointing back: across it runs a lens, thin and white in front, thick in the middle, gone at the back. rows = [how far back (share of its depth), how high, color, how solid]
function crescent(half, span, deep, rows, mat) {
  const n = 44, pos = [], col = [], idx = [], R = half / Math.sin(span / 2);
  rows.forEach(([back, high, c, a], r) => { for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, w = Math.cos(u * Math.PI / 2) ** .62, an = u * span / 2, d = R - back * deep * w; pos.push(Math.sin(an) * d, high * w, Math.cos(an) * d - R); col.push(c.r, c.g, c.b, a * Math.min(1, w * 2.2)); if (i && r) { const j = r * (n + 1) + i, k = j - n - 1; idx.push(k - 1, k, j, k - 1, j, j - 1); } } });
  return sheet(pos, col, idx, mat);
}
function flyCrescent({ group, s, actor, texture }) {
  const edge = tint(s.edge, s.glow), body = tint(s.color, s.glow), deepBlue = tint(s.color, s.glow * .55), blade = new T.Group(), half = s.wide / 2, h = s.thick; blade.position.y = s.height; blade.rotation.set(s.nose, 0, s.slant, 'ZXY'); group.add(blade);
  const main = crescent(half, s.span, s.deep, [[1, 0, body, 0], [.62, h * .55, body, .5], [.26, h, body, .92], [.09, h * .5, edge, 1], [0, 0, edge, 1], [.09, -h * .5, edge, 1], [.26, -h, deepBlue, .92], [.62, -h * .55, body, .5], [1, 0, body, 0]], paint()); main.renderOrder = 6; blade.add(main);
  const ghosts = [1, 2].map(i => { const m = crescent(half * (1 - .07 * i), s.span * .94, s.deep * .5, [[1, 0, body, 0], [.3, 0, body, .55], [0, 0, edge, .7]], paint()); m.renderOrder = 5; blade.add(m); return m; });
  // wind: thin needles of light that trail behind, along the whole blade
  const pos = [], col = [], idx = [], R = half / Math.sin(s.span / 2); for (let i = 0; i < s.streaks; i++) { const u = (i + .5) / s.streaks * 2 - 1, an = u * s.span / 2, x = Math.sin(an) * R, z = Math.cos(an) * R - R - .1, l = s.tail * (.55 + .45 * Math.abs(Math.sin(i * 5.7))) * Math.cos(u * 1.2), w = .016 + .018 * Math.abs(Math.sin(i * 3.1)), y = (Math.sin(i * 9.3)) * .07, q = pos.length / 3; pos.push(x - w, y, z, x + w, y, z, x * .93, y, z - l); for (const a of [.75, .75, 0]) col.push(body.r, body.g, body.b, a); idx.push(q, q + 1, q + 2); }
  const wind = sheet(pos, col, idx, paint()); wind.renderOrder = 4; blade.add(wind);
  // on the ground: a line of light below it, and dust that stays behind
  const line = sheet([-.20, .05, -s.tail * 1.1, .20, .05, -s.tail * 1.1, -.34, .05, -.25, .34, .05, -.25, 0, .05, .25], [body.r, body.g, body.b, 0, body.r, body.g, body.b, 0, body.r, body.g, body.b, .30, body.r, body.g, body.b, .30, edge.r, edge.g, edge.b, .5], [0, 1, 2, 1, 3, 2, 2, 3, 4], paint()); line.renderOrder = 2; group.add(line);
  const dust = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: texture, color: tint(s.dust), transparent: true, depthWrite: false, side: T.DoubleSide }), s.dustCount), pose = new T.Object3D(); dust.frustumCulled = false; group.add(dust);
  let gone = -1;
  return (k, t) => {
    if (gone < 0 && (actor?.done || t > s.flies)) gone = t; const end = gone < 0 ? 0 : clamp((t - gone) / s.linger), on = out(t / .07), fade = (1 - end) ** 1.5, size = (.45 + .55 * on) * (1 + .5 * t + .22 * end);
    blade.scale.set(size, size * (1 - .6 * end), size); main.material.opacity = fade; ghosts.forEach((m, i) => { m.position.z = -(i + 1) * s.apart * on * (1 + end); m.material.opacity = fade * (.62 - .24 * i) * on; }); wind.material.opacity = fade * on; wind.scale.z = .3 + .7 * on; line.material.opacity = fade * on;
    dust.material.opacity = s.dustOpacity * on * fade; for (let i = 0; i < s.dustCount; i++) { const life = (t * 3.1 + i / s.dustCount) % 1, side = Math.sin(i * 7.7) * .45; pose.position.set(side * (1 + life), .12 + .32 * life, -.2 - life * s.tail * 1.5); pose.rotation.set(-.3, 0, i * 2.4, 'YXZ'); pose.scale.setScalar(s.dustSize * (.35 + life * .9) * (1 - life * life)); pose.updateMatrix(); dust.setMatrixAt(i, pose.matrix); } dust.instanceMatrix.needsUpdate = true;
  };
}
export const flySlashFx = { flyCrescent };
