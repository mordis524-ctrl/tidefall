// MAGE SPLITS: what the six Awakenings of the Mage look like (rules js/mageTree.js, colors and sizes in js/data/animations.js).
// Every material here is set up exactly like one of js/combatFx.js, so no new shader program is ever built for them, and
// js/game/warmFight.js draws one of each under the loading screen. Sizes that change are scales, never shader text.
import * as THREE from 'three';

const tau = Math.PI * 2, clamp = x => Math.min(1, Math.max(0, x));
const tint = (c, glow = 1) => new THREE.Color(...c).multiplyScalar(glow);
const frac = x => x - Math.floor(x);
const ADD = { toneMapped: false, blending: THREE.AdditiveBlending };

function many(group, geometry, count, color, options) {
  const m = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, forceSinglePass: true, ...options }), count);
  m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m);
  const o = new THREE.Object3D();
  return (opacity, place) => {
    m.material.opacity = opacity;
    for (let i = 0; i < count; i++) { o.rotation.set(0, 0, 0); place(o, i, i * tau / count); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.instanceMatrix.needsUpdate = true;
  };
}
function glow({ group, texture }, color, y) {
  const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  l.position.y = y; group.add(l);
  return Object.assign((size, alpha) => { l.scale.setScalar(size); l.material.opacity = alpha; }, { sprite: l });
}
// a flat ring on the ground: soft inside, bright lip
function ring(group, s, width, y) {
  const g = new THREE.RingGeometry(1 - width, 1, 64, 4).rotateX(-Math.PI / 2), c = [];
  for (let j = 0; j <= 4; j++) { const q = tint(j === 3 ? s.edge : s.color, s.glow); for (let i = 0; i <= 64; i++) c.push(q.r, q.g, q.b, [0, .12, .4, 1, .05][j]); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, forceSinglePass: true, vertexColors: true, side: THREE.DoubleSide }));
  m.position.y = y; group.add(m); return m;
}

// Slow Fuse: a hot ember that beats faster and faster, with a ring closing in on it like a fuse running down.
function mageEmber(ctx) {
  const { group, s } = ctx; group.rotation.y = 0;
  const core = many(group, new THREE.IcosahedronGeometry(1, 1), 1, tint(s.edge, s.glow), { toneMapped: false, depthTest: false });   // never hidden in a crowd
  const light = glow(ctx, tint(s.color, s.glow), s.up); light.sprite.material.depthTest = false; group.children.forEach(m => { m.renderOrder = 6; });
  const chips = many(group, new THREE.OctahedronGeometry(), s.count, tint(s.edge, s.glow), {});
  const fuse = ring(group, s, .14, .16);
  return (k, t) => {
    const beat = .5 + .5 * Math.sin(tau * t * (2 + 7 * k)), size = s.size * (.75 + .55 * k + .5 * beat * (.4 + .6 * k));
    core(1, o => { o.position.y = s.up; o.rotation.set(t * 5, t * 7, 0); o.scale.setScalar(size); });
    light(size * 6.5, .55 + .45 * beat);
    chips(1, (o, i, a) => { const f = frac(t * 1.6 + i * .37); o.position.set(Math.sin(a + i) * f * s.size * 2.4, s.up + f * 1.1, Math.cos(a + i) * f * s.size * 2.4); o.scale.setScalar(s.size * .26 * (1 - f)); });
    fuse.scale.setScalar(s.radius * (1 - .8 * k)); fuse.material.opacity = .45 + .55 * k;
  };
}

// Ember Trail: a small bed of flames that stays, licking up, and burns down at the end.
function magePatch(ctx) {
  const { group, s } = ctx; group.rotation.y = 0;
  const bed = ring(group, s, .96, .1), light = glow(ctx, tint(s.color, s.glow), .35);
  const flames = many(group, new THREE.ConeGeometry(1, 1, 6), s.count, tint(s.color, s.glow), {});
  const tips = many(group, new THREE.ConeGeometry(1, 1, 6), s.count, tint(s.edge, s.glow), {});
  return (k, t) => {
    const a = Math.min(1, k * 12, (1 - k) * 5);
    const place = (w, h, y) => (o, i) => {
      const r = s.radius * .82 * Math.sqrt((i + .5) / s.count), q = i * 2.4, lick = .6 + .4 * Math.sin(t * (9 + i % 3 * 2) + i * 2.1);
      o.position.set(Math.sin(q) * r, y + s.length * h * lick * a * .5, Math.cos(q) * r); o.rotation.set(.12 * Math.sin(t * 7 + i), 0, .12 * Math.cos(t * 6 + i));
      o.scale.set(s.size * w * a, s.length * h * lick * a, s.size * w * a);
    };
    bed.scale.setScalar(s.radius); bed.material.opacity = .6 * a; light(s.radius * 2.6, .35 * a);
    flames(.85 * a, place(1, 1, .05)); tips(.95 * a, place(.5, .55, .08));
  };
}

// Walking Winter: two rings of snow turning against each other around the hero, a cold lip on the ground under them.
function mageWinter(ctx) {
  const { group, s, texture } = ctx; group.rotation.y = 0;
  const edge = ring(group, s, .16, .14), floor = ring(group, { ...s, edge: s.color }, .97, .12);   // a sheet of cold light under him
  const snow = many(group, new THREE.PlaneGeometry(), s.count, tint(s.edge, s.glow * 1.9), { map: texture, blending: THREE.AdditiveBlending });   // soft flakes
  const shards = many(group, new THREE.OctahedronGeometry(), s.shards, tint(s.color, s.glow), {});
  const streaks = many(group, new THREE.BoxGeometry(), s.streaks, tint(s.edge, s.glow), ADD);
  return (k, t) => {
    const a = Math.min(1, t * 4, (1 - k) * 8), R = s.radius * (.35 + .65 * a);
    edge.scale.setScalar(R); edge.material.opacity = .8 * a; floor.scale.setScalar(R); floor.material.opacity = .3 * a;
    snow(a, (o, i) => {
      const f = frac(i * .618), q = i * 2.399 + t * s.speed * (1.15 - .3 * f), r = R * (.8 + .22 * frac(i * .37));
      o.position.set(Math.sin(q) * r, .25 + 1.35 * frac(f + t * .16), Math.cos(q) * r); o.rotation.x = -.85; o.scale.setScalar(s.size * (.45 + .8 * frac(i * .73)));
    });
    shards(a, (o, i, q0) => { const q = q0 - t * s.speed * .55; o.position.set(Math.sin(q) * R * .97, .42 + .12 * Math.sin(t * 4 + i), Math.cos(q) * R * .97); o.rotation.set(.35, q, .5, 'YXZ'); o.scale.set(.13, .55, .13).multiplyScalar(.6 + .4 * a); });
    streaks(.5 * a, (o, i, q0) => { const q = q0 + t * s.speed * 1.3; o.position.set(Math.sin(q) * R * .9, .3 + .3 * (i % 3), Math.cos(q) * R * .9); o.rotation.y = q; o.scale.set(R * .2, .035, .05); });
  };
}

// Way Back: a spark of lightning that stands where the hero was, turning, with a ring that runs out with the time.
function mageSpark(ctx) {
  const { group, s } = ctx; group.rotation.y = 0;
  const light = glow(ctx, tint(s.color, s.glow), s.up), left = ring(group, s, .2, .15);
  const core = many(group, new THREE.OctahedronGeometry(), 2, tint(s.edge, s.glow), {});
  const arcs = many(group, new THREE.BoxGeometry(), s.count, tint(s.color, s.glow), ADD);
  return (k, t) => {
    const a = Math.min(1, t * 6, (1 - k) * 12), late = k > .7 ? .55 + .45 * Math.sin(t * 22) : 1;
    left.scale.setScalar(s.radius * (1 - .75 * k)); left.material.opacity = a * late;
    light(s.size * 6 * (1 + .1 * Math.sin(t * 17)), .8 * a * late);
    core(a, (o, i) => { o.position.y = s.up + .1 * Math.sin(t * 4); o.rotation.set(0, t * (i ? -5 : 4), i ? Math.PI / 2 : 0); o.scale.set(s.size * .42, s.size * (i ? .8 : 1.5), s.size * .42); });
    arcs(.9 * a * late, (o, i, q0) => { const n = Math.floor(t * 14) + i * 7, q = q0 + n * 1.7, r = s.radius * .55 * frac(n * .618); o.position.set(Math.sin(q) * r, .15 + s.up * 1.3 * frac(n * .37), Math.cos(q) * r); o.rotation.set(n, n * 2, n * 3); o.scale.set(.06, s.size * 1.3, .06); });
  };
}

// Lightning from one place to another along the ground: dx, dz = where it goes, seen from where it starts.
function mageLeap(ctx) {
  const { group, s } = ctx; group.rotation.y = 0;
  const len = Math.hypot(s.dx, s.dz) || 1, n = s.segments, ux = s.dx / len, uz = s.dz / len, paths = [], up = new THREE.Vector3(0, 1, 0);
  for (let b = 0; b < s.count; b++) {
    let from = new THREE.Vector3(0, s.height, 0);
    for (let j = 1; j <= n; j++) {
      const k = j / n, off = j === n ? 0 : s.spread * Math.sin(j * 11.3 + b * 4.1), to = new THREE.Vector3(s.dx * k - uz * off, s.height + s.arc * Math.sin(Math.PI * k) + (j === n ? 0 : s.spread * .6 * Math.cos(j * 7 + b * 3)), s.dz * k + ux * off);
      const axis = to.clone().sub(from); paths.push({ at: from.clone().lerp(to, .5), length: axis.length(), turn: new THREE.Quaternion().setFromUnitVectors(up, axis.normalize()) }); from = to;
    }
  }
  const core = many(group, new THREE.BoxGeometry(), paths.length, tint(s.edge, s.glow), {}), halo = many(group, new THREE.BoxGeometry(), paths.length, tint(s.color, s.glow), { blending: THREE.AdditiveBlending });
  const end = glow(ctx, tint(s.color, s.glow), s.height);
  const trace = w => (o, i) => { const p = paths[i]; o.position.copy(p.at); o.quaternion.copy(p.turn); o.scale.set(w, p.length + w, w); };
  return k => { const a = (1 - k) * (.75 + .25 * Math.cos(k * 30)); core(a, trace(s.thickness)); halo(a * .5, trace(s.thickness * 4)); end(s.flashSize, a * .7); };
}

// Pass It On: an ember hops from the blast to the next enemy.
function mageHop(ctx) {
  const { group, s } = ctx; group.rotation.y = 0;
  const bits = many(group, new THREE.IcosahedronGeometry(1, 0), s.count, tint(s.edge, s.glow), ADD);
  return k => bits(1 - k * k, (o, i) => { const f = clamp(k * 1.5 - i * .05); o.position.set(s.dx * f, .8 + s.arc * Math.sin(Math.PI * f), s.dz * f); o.scale.setScalar(s.size * (1 - i / s.count)); });
}

export const mageFx = { mageEmber, magePatch, mageWinter, mageSpark, mageLeap, mageHop };
