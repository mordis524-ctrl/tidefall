// COMBO LOOKS: the big hit of a basic-attack combo, and the twinkle on the weapon just before it. Drawing only.
// Colors, sizes and shake come from js/data/combos.js; the looks are listed in js/data/animations.js
// (comboFinisher, comboGlint). Nothing lies flat on the ground: flat circles there belong to enemy attacks.
import * as T from 'three';
import { batch, ease, frac, paint, sat, star, tint } from './bossFx.js';
import { graphics } from '../graphics/preferences.js';

const TILT = -.93;   // leans flat shapes back to face the game camera
const soft = () => graphics.reduceFlash ? .6 : 1;
const linear = hex => new T.Color(hex).toArray();
const ink = s => linear(s.outline || '#30101c');

// A comic-book slash: hard bands of color inside a dark outline, always pointed at both ends.
// update(tail, head, alpha): the slash fills the arc from tail to head (0..1 along the span).
function crescent(group, { radius, span, width, bands }) {
  const steps = 36, n = steps + 1, pos = new Float32Array(bands.length * n * 6), col = [], idx = [];
  bands.forEach(([, , c], b) => {
    for (let i = 0; i < n; i++) {
      col.push(c.r, c.g, c.b, c.r, c.g, c.b);
      if (i) { const j = (b * n + i) * 2; idx.push(j - 2, j, j + 1, j - 2, j + 1, j - 1); }
    }
  });
  const geo = new T.BufferGeometry(), at = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', at); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  const mesh = paint(group, geo, undefined, { vertexColors: true, side: T.DoubleSide });
  mesh.renderOrder = 4;
  return (tail, head, alpha) => {
    mesh.visible = alpha > .01 && head - tail > .01;
    if (!mesh.visible) return;
    mesh.material.opacity = alpha;
    bands.forEach(([from, to], b) => {
      for (let i = 0; i < n; i++) {
        const u = i / steps, a = (tail + (head - tail) * u - .5) * span;
        const w = width * Math.sin(Math.PI * u ** 1.5) ** .8, inner = radius - w;
        for (const [j, v] of [[0, from], [1, to]]) {
          const r = inner + w * v, p = ((b * n + i) * 2 + j) * 3;
          pos[p] = Math.sin(a) * r; pos[p + 1] = 0; pos[p + 2] = Math.cos(a) * r;
        }
      }
    });
    at.needsUpdate = true;
  };
}

// A spiky star in three flat layers (outline, color, heart), one draw.
function starburst(group, points, layers) {
  const pos = [], col = [];
  layers.forEach(([size, c], l) => {
    const rim = i => {
      const a = i * Math.PI / points, spike = i % 2 ? .5 : .82 + .3 * frac(i * .618);
      return [Math.sin(a) * spike * size, Math.cos(a) * spike * size, l * .012];
    };
    for (let i = 0; i < points * 2; i++) { pos.push(0, 0, l * .012, ...rim(i + 1), ...rim(i)); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const mesh = paint(group, geo, undefined, { vertexColors: true, side: T.DoubleSide, depthTest: false });
  mesh.renderOrder = 7;
  return mesh;
}

function comboFinisher(ctx) {
  const { group, s, origin, facing, sparks, impact } = ctx, dim = soft();
  const dark = tint(ink(s)), main = tint(s.color, s.glow * dim), gold = tint(s.edge, s.glow * dim), hot = tint(s.paintGlow ?? s.edge, s.glow * dim);
  const target = s.target ?? { x: origin.x + Math.sin(facing) * 1.8, z: origin.z + Math.cos(facing) * 1.8 };
  const hitAt = new T.Vector3(target.x, origin.y, target.z);
  group.rotation.y = 0;

  // two crossing slashes around the hero, one per hand: crimson first, gold right behind it the other way
  const arms = [[1, .24, s.radius, .3, [[0, .1, dark], [.1, .5, main], [.5, .74, gold], [.74, .92, hot], [.92, 1, dark]]],
    [-1, -.3, s.radius * .8, .22, [[0, .12, dark], [.12, .62, gold], [.62, .88, hot], [.88, 1, dark]]]].map(([way, lean, radius, thick, bands], i) => {
    const aim = new T.Group(), blade = new T.Group();
    aim.rotation.y = facing; aim.position.y = 1 + i * .12; blade.rotation.z = lean; blade.scale.x = way;
    aim.add(blade); group.add(aim);
    return { draw: crescent(blade, { radius, span: 3.7, width: radius * thick, bands }), delay: i * .045 };
  });

  // on the enemy: a star, a ring that bursts open around it (upright, facing the camera) and flying streaks
  const face = new T.Group(); face.position.set(target.x - origin.x, 1.15, target.z - origin.z); face.rotation.x = TILT; group.add(face);
  const boom = starburst(face, 9, [[1.2, dark], [1, gold], [.56, hot]]);
  const ring = paint(face, new T.RingGeometry(.86, 1, 56), gold, { side: T.DoubleSide, depthTest: false }); ring.renderOrder = 5;
  const streaks = batch(face, star(), hot, 12, { side: T.DoubleSide, depthTest: false }, 6);
  // little stars tossed up and tumbling down, crimson and gold like arena confetti
  const count = graphics.high ? 9 : 4;
  const toss = [main, gold].map((c, j) => batch(face, star(5), c, count, { side: T.DoubleSide }, 6 + j));

  sparks(hitAt, { count: graphics.high ? s.sparkCount : 8, color: gold.toArray(), height: 1.1, size: .5, duration: .6, gravity: 11, speed: [2.5, 6.5] });
  impact(s, hitAt);

  return (k, t) => {
    for (const { draw, delay } of arms) {
      const q = sat((t - delay) / (s.duration * .8 - delay));
      draw(ease(sat((q - .3) / .7)) * .96, ease(q * 2.6), 1 - q ** 5);
    }
    const pop = sat(t / .06), gone = sat((t - .16) / .18);
    boom.scale.setScalar(Math.max(.001, s.starSize * (.35 + .65 * pop) * (1 - gone ** 2) * (1 + .1 * Math.sin(pop * Math.PI))));
    boom.rotation.z = .25 - t * .8; boom.visible = gone < 1;
    const r = sat(t / .32);
    ring.scale.setScalar(.4 + (s.ringSize - .4) * ease(r)); ring.material.opacity = (1 - r) ** 1.3;
    streaks(r < 1 ? 1 - r ** 3 : 0, (p, i, a) => {
      const d = s.ringSize * (.5 + .75 * ease(r)) * (.85 + .3 * frac(i * .618));
      p.position.set(Math.sin(a) * d, Math.cos(a) * d, .02); p.rotation.set(0, 0, -a);
      p.scale.set(.1 * (1 - r), .55 * (1 - r * .6), 1);
    });
    toss.forEach((draw, j) => draw(1 - k ** 4, (p, i, a) => {
      const w = a + j * .35, out = s.ringSize * (.55 + .7 * frac(i * .618 + j * .3)) * ease(k * 1.3);
      p.position.set(Math.sin(w) * out, Math.cos(w) * out * .8 + 1.1 * Math.sin(Math.PI * k) - 1.3 * k * k, .05);
      p.rotation.set(0, 0, k * (i % 2 ? 9 : -9) + i); p.scale.setScalar(.17 * (1 - k * k));
    }));
  };
}

// A four-point twinkle that rides on the weapon tip: the next hit is the big one.
function comboGlint({ group, s }) {
  group.rotation.y = 0;
  const face = new T.Group(); face.rotation.x = TILT; group.add(face);
  const layer = (size, color, order) => { const m = paint(face, star(), color, { side: T.DoubleSide, depthTest: false }); m.scale.setScalar(size); m.renderOrder = order; return m; };
  layer(1.22, tint(ink(s)), 6); layer(1, tint(s.edge, s.glow * soft()), 7); layer(.55, tint(s.paintGlow ?? s.edge, s.glow * soft()), 8);
  return k => { face.scale.setScalar(Math.max(.001, s.size * Math.sin(Math.PI * sat(k)) ** .7)); face.rotation.z = -.5 + k * 1.4; };
}

export const comboFx = { comboFinisher, comboGlint };
