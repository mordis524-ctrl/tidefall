// GATE TOPS (Dec 22): the carved tops of the dungeon gate posts, which stand right at the front of the screen. One look per dungeon,
// picked by `top.style` in GATE_LOOKS (js/data/runs.js), with every color from there too:
//   crystal  Ice Caverns: a cluster of ice crystals growing out of a carved frost collar
//   lantern  Drowned Keep: four broad stone petals curling in over one warm light
//   basalt   Ember Depths: a ring of broken basalt columns around a bowl of embers
// Post and top are ONE shape (corner colors do the painting), so all posts of a run are drawn in three goes: body, ink line, glow.
// No taller (3.66 m) and no wider at the walking height than the plain posts; the colliders are not touched.
// TO GO BACK to the plain six-sided caps: `gateTops: false` in js/data/newLooks.js, or add &old=gateTops to a game link.
import * as T from 'three';

const tau = Math.PI * 2;

// Collects small solids into one geometry. at = position, turn/lean = Euler angles, tone = [bottom color, top color].
function bench(hull = []) {
  const pos = [], nor = [], col = [], m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), w = new T.Vector3(), e = new T.Vector3(), a = new T.Color(), b = new T.Color(), c = new T.Color();
  return {
    add(geo, [x, y, z], tone, { turn = 0, lean = 0, scale = [1, 1, 1], ink = .036, bright = 1, smooth = false, cut = 0 } = {}) {
      // lean tips the piece away from the post's middle line (toward its `turn` direction); cut = how strongly the flat faces of an
      // unlit piece differ (0 = none), as if lit from the upper left
      q.setFromEuler(new T.Euler(lean, turn, 0, 'YXZ')); m.compose(new T.Vector3(x, y, z), q, new T.Vector3(...scale));
      let g = geo.index && !smooth ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m);
      if (!smooth) g.computeVertexNormals(); else if (g.index) g = g.toNonIndexed();
      const p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox();
      const lo = g.boundingBox.min.y, hi = g.boundingBox.max.y; a.set(tone[0]); b.set(tone[1] ?? tone[0]);
      // rounded normals for the ink line: the average over every corner that shares a place
      const round = new Map(), key = i => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      for (let i = 0; i < p.count; i++) { const k = key(i), r = round.get(k) || round.set(k, new T.Vector3()).get(k); r.add(v.fromBufferAttribute(n, i)); }
      for (let i = 0; i < p.count; i++) {
        if (i % 3 === 0) {      // leave out faces nobody can see: ones with no area, and flat undersides
          v.fromBufferAttribute(p, i + 1).sub(e.fromBufferAttribute(p, i)); w.fromBufferAttribute(p, i + 2).sub(e); v.cross(w); const area = v.length();
          if (area < 1e-6 || v.y / area < -.95) { i += 2; continue; }
        }
        pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
        const t = hi > lo ? (p.getY(i) - lo) / (hi - lo) : 1; c.copy(a).lerp(b, t).multiplyScalar(bright * (.86 + .2 * Math.max(0, n.getY(i))) * (1 + cut * (n.getX(i) * -.45 + n.getY(i) * .5 + n.getZ(i) * .35 - .25))); col.push(c.r, c.g, c.b);
        if (ink) { v.copy(round.get(key(i))).normalize().multiplyScalar(ink); hull.push(p.getX(i) + v.x, p.getY(i) + v.y, p.getZ(i) + v.z); }
      }
      g.dispose();
    },
    done() {
      const make = (list, extra) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list, 3)); if (extra) { g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); } return g; };
      return { solid: make(pos, true), ink: hull.length ? make(hull) : null };
    },
  };
}
const prism = (top, bottom, h, sides = 6) => new T.CylinderGeometry(top, bottom, h, sides);
const ring = pts => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 6);      // six-sided like the post; pts go up the outside, over the rim and down the inside
const round = (pts, n = 18) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n);
const shard = new T.LatheGeometry([[0, 0], [.8, 0], [1, .62], [0, 1]].map(([x, y]) => new T.Vector2(x, y)), 6);
// a curved stone petal: rows of [height, inner radius, outer radius, half its angle], bottom to top
function petal(rows, n = 4) {
  const at = (r, y, a) => [Math.sin(a) * r, y, Math.cos(a) * r], pos = [], quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  const loop = rows.map(([y, r0, r1, h]) => { const out = [], back = []; for (let i = 0; i <= n; i++) { const a = -h + 2 * h * i / n; out.push(at(r1, y, a)); back.unshift(at(r0, y, a)); } return [...out, ...back]; });
  for (let k = 1; k < loop.length; k++) for (let i = 0; i < loop[k].length; i++) { const j = (i + 1) % loop[k].length; quad(loop[k - 1][i], loop[k - 1][j], loop[k][j], loop[k][i]); }
  const top = loop.at(-1), m = top.length - 1; for (let i = 0; i < n; i++) quad(top[i], top[i + 1], top[m - i - 1], top[m - i]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return g;
}
const around = (n, r, f, from = 0) => { for (let i = 0; i < n; i++) { const a = from + i / n * tau; f(Math.sin(a) * r, Math.cos(a) * r, a, i); } };

// the shaft every post shares, with two carved grooves (the rune sits on its front, just under the collar)
function shaft(B, GL) {
  B.add(prism(.62, .7, 2.94), [0, 1.47, 0], [GL.top.foot || GL.post, GL.post], { ink: .042 });
  for (const y of [.34, 1.7]) B.add(prism(.665 + (y < 1 ? .05 : 0), .68 + (y < 1 ? .06 : 0), .13), [0, y, 0], [GL.top.trim, GL.top.trim], { ink: .02 });
}

const STYLES = {
  crystal(B, L, GL) {
    const t = GL.top;
    B.add(ring([[.6, 2.88], [.84, 3.02], [.88, 3.13], [.8, 3.2], [.6, 3.2], [.52, 3.06], [0, 3.06]]), [0, 0, 0], [t.collar, t.rim]);
    around(6, .735, (x, z, a) => B.add(shard, [x, 3.12, z], [t.rim, t.snow], { turn: a, lean: .2, scale: [.2, .24, .11], ink: .024 }));                    // carved frost points on the corners
    const hues = [t.blue, t.violet, t.mint];
    // the crystals shine by themselves (the cave is dark), each face a different strength
    L.add(shard, [0, 3.02, 0], [t.blue, t.tip], { scale: [.2, .6, .2], turn: .3, ink: .026, cut: .95 });
    around(6, .27, (x, z, a, i) => L.add(shard, [x, 3.0, z], [hues[i % 3], hues[i % 3]], { turn: a, lean: .55 + (i % 2) * .14, scale: [.15, .52 + (i % 3) * .05, .15], ink: .024, cut: .95 }), .4);
    around(5, .47, (x, z, a, i) => L.add(shard, [x, 3.02, z], [hues[(i + 1) % 3], t.tip], { turn: a, lean: .5, scale: [.075, .24, .075], ink: .016, cut: .8 }), .9);
    L.add(round([[.38, 3.075], [.5, 3.075]], 6), [0, 0, 0], [t.glow], { ink: 0, bright: 1.25 });
    around(6, .4, (x, z, a) => L.add(shard, [x, 3.07, z], [t.glow], { turn: a, lean: .3, scale: [.026, .17, .026], ink: 0, bright: 1.3 }), .92);
  },
  lantern(B, L, GL) {
    const t = GL.top;
    B.add(round([[.6, 2.88], [.82, 3.0], [.88, 3.08], [.86, 3.16], [.76, 3.16], [.7, 3.06], [0, 3.04]], 8), [0, 0, 0], [t.collar, t.rim]);
    B.add(round([[.76, 3.07], [0, 3.075]], 16), [0, 0, 0], [t.dark, t.dark], { ink: 0 });                                                              // the dark dish the light sits in
    // the light: one big flame-bright stone, pale in the middle and amber at its rim, with nothing across it
    L.add(round([[.5, 3.085], [.455, 3.12], [.4, 3.12]], 16), [0, 0, 0], [t.ember, t.ember], { ink: 0 });
    L.add(round([[.41, 3.12], [.37, 3.25], [.26, 3.36], [.12, 3.43], [0, 3.46]], 10), [0, 0, 0], [t.glowDeep, t.glow], { ink: .022, cut: .16, bright: 1.12 });
    // four broad stone petals curl up around it, lit warm on the inside
    around(4, 0, (x, z, a) => {
      B.add(petal([[3.06, .62, .84, .5], [3.2, .62, .875, .52], [3.4, .56, .835, .4], [3.54, .5, .72, .2], [3.61, .47, .56, .05]]), [0, 0, 0], [t.rim, t.light], { turn: a, ink: .034 });
      L.add(petal([[3.1, .59, .62, .42], [3.2, .59, .62, .44], [3.38, .54, .57, .32], [3.5, .485, .51, .14]]), [0, 0, 0], [t.glowDeep, t.ember], { turn: a, ink: 0 });
    }, tau / 8);
  },
  basalt(B, L, GL) {
    const t = GL.top, tall = [.36, .16, .27, .43, .2, .33, .12, .39, .24, .3];
    B.add(ring([[.6, 2.86], [.8, 2.98], [.84, 3.06], [.8, 3.12], [.5, 3.12], [.4, 3.02], [0, 3.02]]), [0, 0, 0], [t.collar, t.rim]);
    around(10, .665, (x, z, a, i) => { const h = tall[i], r = i % 3 === 1 ? .175 : .205;                                                               // broken columns, light on top where they snapped
      B.add(prism(r, r, .2 + h), [x, 3.05 + (h - .0) / 2, z], [t.collar, t.stone], { turn: a, ink: .028 });
      B.add(prism(r * .8, r * .86, .02), [x, 3.05 + h + .102, z], [t.stone, t.light], { turn: a, ink: 0 }); });
    B.add(round([[.44, 3.06], [.46, 3.23], [.36, 3.25], [.34, 3.08]], 16), [0, 0, 0], [t.ironDark, t.iron], { ink: .018 });                            // the bronze bowl
    L.add(round([[0, 3.16], [.36, 3.12]].reverse(), 16), [0, 0, 0], [t.glowDeep], { ink: 0 });
    around(7, .215, (x, z, a, i) => (i % 3 === 1 ? B : L).add(new T.IcosahedronGeometry(.125), [x, 3.18 + (i % 2) * .03, z], i % 3 === 1 ? [t.ironDark, t.stone] : [t.glowDeep, t.glow], { turn: a * 2, scale: [1, .8, 1.1], ink: 0 }));
    L.add(new T.IcosahedronGeometry(.16), [0, 3.27, 0], [t.glow, t.hot], { ink: 0, scale: [1, .9, 1] });
    around(5, .6, (x, z, a, i) => L.add(new T.BoxGeometry(.035, .22 + (i % 2) * .12, .05), [Math.sin(a) * .69, 2.84, Math.cos(a) * .69], [t.glowDeep, t.glow], { turn: a, ink: 0, lean: .32 }), .5);   // molten seams under the collar
  },
};

// One post with its carved top for a gate look, or null when the look has none (then the plain post and cap are used).
export function carvedPost(GL) {
  const style = GL.top && STYLES[GL.top.style]; if (!style) return null;
  const hull = [], body = bench(hull), light = bench(hull); shaft(body, GL); style(body, light, GL);   // one shared ink line
  const b = body.done(); return { solid: b.solid, ink: b.ink, glow: light.done().solid };
}
