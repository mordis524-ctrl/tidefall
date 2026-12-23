// ULTIMATES: one drawing per ultimate, the light pulled in before it and the dark moment around it.
// Colors and sizes: js/data/animationsUltimates.js. Timing: js/data/ultimates.js. Drawing only, no rules.
// Every one leaves the middle open, so the hero and enemy warnings show through, and stays under 12 draws.
// s.strength: 1 = your own; less = the friend's, seen on your screen.
import * as T from 'three';
import { batch, ease, frac, paint, pulse, sat, star, tint } from './bossFx.js';
import { brush } from '../graphics/brush.js';
import { graphics } from '../graphics/preferences.js';
import { FLOOR, GLOW, SKY, WALL, BANNER, COLUMN, PETAL } from './ultimateShaders.js';
import { goldLine } from './warGlow.js';
import { bannerSign, cloudSign, spiritSign } from './ultimateSigns.js';

const TAU = Math.PI * 2, hash = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const soft = () => graphics.reduceFlash ? .55 : 1;
const V = c => new T.Vector3(...c), flat = g => g.rotateX(-Math.PI / 2);
const ADD = { blending: T.AdditiveBlending, toneMapped: false };

// ---------- painted surfaces ----------
// Light adds, paint covers: rgb is laid on top, alpha hides that much of what is below. All colors are screen colors.
function surface(group, geo, code, uniforms, order = 1) {
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: code.vertex, fragmentShader: GLOW + code.fragment,
    uniforms: { t: { value: 0 }, power: { value: 1 }, ink: { value: brush() }, ...uniforms } });
  const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; group.add(m); return m;
}
const colors = s => ({ mainC: { value: V(s.main) }, hot: { value: V(s.hot).multiplyScalar(soft()) }, dark: { value: V(s.dark ?? [0, 0, 0]) } });
// A painted circle on the floor. kind picks the picture (see FLOOR in js/fx/ultimateShaders.js).
function floor({ group, s, origin }, kind, size, more = {}) {
  const m = surface(group, flat(new T.PlaneGeometry(2, 2)), FLOOR, { kind: { value: kind }, R: { value: s.radius }, size: { value: size }, life: { value: s.duration },
    cue: { value: 0 }, beat: { value: 0 }, blood: { value: V(s.blood ?? s.hot) }, ...landUnder(origin, size), ...colors(s), ...more }, 2.2);
  m.position.y = .09; m.material.uniforms.power.value = s.strength; m.material.polygonOffset = true; m.material.polygonOffsetFactor = m.material.polygonOffsetUnits = -4;
  return m.material.uniforms;
}
// Cracks and scorch marks belong on solid ground: a small map of where the floor is around the spell, read by the picture.
let solid = () => true; const LAND = 26;
export const groundTest = f => { solid = f; };   // (x, z) => true where the floor carries someone (js/game/ultimates.js)
function landUnder(origin, size) {
  const px = new Uint8Array(LAND * LAND * 4);
  for (let j = 0; j < LAND; j++) for (let i = 0; i < LAND; i++) px.fill(solid(origin.x + ((i + .5) / LAND * 2 - 1) * size, origin.z + ((j + .5) / LAND * 2 - 1) * size) ? 255 : 0, (j * LAND + i) * 4, (j * LAND + i) * 4 + 4);
  const map = new T.DataTexture(px, LAND, LAND); map.magFilter = map.minFilter = T.LinearFilter; map.needsUpdate = true; return { land: { value: map } };
}
// A standing ring of light. flame: 0 = a wall of sound, 1 = tongues of ghost fire.
function wall({ group, s }, flame) {
  const m = surface(group, new T.CylinderGeometry(1, 1, 1, 72, 6, true).translate(0, .5, 0), WALL, { flame: { value: flame }, fade: { value: 1 }, lift: { value: 1 }, ...colors(s) }, 3);
  return (r, h, fade, t) => { m.visible = fade > .01; m.scale.set(Math.max(.01, r), Math.max(.01, h), Math.max(.01, r)); const u = m.material.uniforms; u.t.value = t; u.fade.value = fade * s.strength; };
}
// Dots of light with a brightness each.
function dots(group, map, count, size) {
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute('color', new T.BufferAttribute(col, 3).setUsage(T.DynamicDrawUsage));
  const m = new T.Points(geo, new T.PointsMaterial({ map, size, vertexColors: true, transparent: true, depthWrite: false, ...ADD })); m.frustumCulled = false; m.renderOrder = 4; group.add(m);
  return { set(i, x, y, z, c, b) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; col[i * 3] = c[0] * b; col[i * 3 + 1] = c[1] * b; col[i * 3 + 2] = c[2] * b; }, done() { geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; } };
}
function feel({ s, impact, origin }, at = origin) {
  if (!s.feel) return; const F = s.feel, k = s.strength;
  impact(k < 1 ? { ...F, hold: 0, punch: 0, flash: 0, light: F.light * k, shake: F.shake * .35 } : F, at);
}

// ---------- 1. the dark moment ----------
// The whole picture goes dark except around the hero, darkest right before the blow, and comes back softly.
function ultDusk({ group, s, focus, origin }) {
  const m = surface(group, new T.PlaneGeometry(2, 2), SKY, { shade: { value: V(s.color) }, spot: { value: new T.Vector3() }, dim: { value: 0 }, clear: { value: s.clear } }, 2.1);   // after the sea, the painted floors and the cave mist, before every ultimate
  m.material.depthTest = false; const u = m.material.uniforms, p = new T.Vector3(), end = s.duration - s.gather;
  m.onBeforeRender = (r, sc, cam) => { p.copy(focus ?? origin); p.y += .9; p.project(cam); u.spot.value.set(p.x, p.y, cam.aspect); };
  // s.again = when the last strike lands: the light goes out once more just before it
  return (_, t) => { const g = sat(t / (s.gather * .8)), after = t - s.gather, wait = s.again - after, twice = s.again > 0 ? (wait > 0 ? sat(1 - wait / .45) ** 2 : Math.exp(wait * 7)) * .75 : 0;
    u.dim.value = after < 0 ? s.dim * 1.18 * g * g : Math.min(.64, s.dim * (.62 + .56 * Math.exp(-after * 9) + twice)) * sat((end - after) / .5); };
}
// Streaks and a ring rush into the hero; a small sun lights up over the weapon hand.
function ultGather({ group, s, texture }) {
  group.rotation.y = 0; const c = new T.Color(...s.color).multiplyScalar(soft()), k0 = s.strength;
  const lines = batch(group, new T.BoxGeometry(1, 1, 1).translate(0, 0, .5), c, s.count, ADD, 3);
  const ring = paint(group, flat(new T.RingGeometry(.93, 1, 72)), c.clone(), { ...ADD, side: T.DoubleSide }); ring.position.y = .14; ring.renderOrder = 3;
  const sun = new T.Sprite(new T.SpriteMaterial({ map: texture, color: c.clone(), transparent: true, depthWrite: false, ...ADD })); sun.position.y = 1.9; sun.renderOrder = 4; group.add(sun);
  return (_, t) => {
    const k = sat(t / s.gather), out = sat((t - s.gather) / (s.duration - s.gather));
    lines(k0 * (1 - out) * sat(k * 5), (o, i, a) => {
      const f = sat(k * 1.5 - hash(i) * .5), r = s.radius * (1 - ease(f) * .93) * (.7 + .3 * hash(i + 9)), ang = a + hash(i + 3) * .4 + f * .9, long = 1.5 * pulse(f) + .02;
      o.position.set(Math.sin(ang) * r, .15 + (s.height * hash(i + 20) * (1 - f) + 1.55 * f), Math.cos(ang) * r); o.rotation.set(0, ang, 0); o.scale.set(.035 * pulse(f), .035 * pulse(f), long);
    });
    ring.scale.setScalar(s.radius * (1 - .86 * ease(k)) + .01); ring.material.opacity = .75 * k0 * k * (1 - out);
    sun.scale.setScalar(.3 + 3 * k * k + out * 2.4); sun.material.opacity = k0 * .8 * k * (1 - out);
  };
}

// ---------- 2. War Cry ----------
function ultWarCry(ctx) {
  const { group, s, texture } = ctx, B = s.banner, k0 = s.strength; group.rotation.y = 0; feel(ctx);
  const ground = floor(ctx, 0, s.radius * 1.12), front = wall(ctx, 0), echo = wall(ctx, 0);
  const cloth = surface(group, new T.PlaneGeometry(1, 1, 14, 22), BANNER, { sign: { value: bannerSign() }, cloth: { value: V(B.cloth) }, trim: { value: V(B.trim) }, glow: { value: V(B.sign).multiplyScalar(soft()) },
    span: { value: new T.Vector2(B.width, B.height) }, up: { value: 0 }, gone: { value: 0 } }, 3.5);
  cloth.position.set(0, .05, -B.back); cloth.material.uniforms.power.value = k0;
  const dust = batch(group, new T.PlaneGeometry(), new T.Color(1, .66, .36), s.dust, { map: texture, toneMapped: false }, 3);
  const chips = batch(group, new T.OctahedronGeometry(), new T.Color(.42, .22, .16), s.chips, {}, 3);
  const embers = dots(group, texture, s.embers, .34), sun = new T.Sprite(new T.SpriteMaterial({ map: texture, color: new T.Color(2.4, 1.6, .7).multiplyScalar(soft()), transparent: true, depthWrite: false, ...ADD }));
  sun.position.y = 1.2; group.add(sun);
  return (k, t) => {
    const go = ease(t / s.spread), R = s.radius; ground.t.value = t; ground.cue.value = go;
    front(R * go, s.wall * (1 - .55 * go), 1 - sat((t - .2) / .42), t); const g2 = ease((t - .13) / s.spread); echo(R * .86 * g2, s.wall * .62 * (1 - .5 * g2), t < .13 ? 0 : .7 * (1 - sat((t - .33) / .42)), t + 3);
    const u = cloth.material.uniforms; u.t.value = t; u.up.value = ease(t / B.rise); u.gone.value = sat((t - B.leave) / (s.duration - B.leave));
    dust(.55 * k0 * (1 - sat(t / 1.1)) * sat(t * 9), (o, i, a) => { const r = R * ease(t / .8) * (.8 + .16 * hash(i)); o.position.set(Math.sin(a) * r, .35 + t * .6, Math.cos(a) * r); o.rotation.set(-.9, 0, i); o.scale.setScalar(s.dustSize * (.6 + t)); });
    const c = sat(t / .95); chips(c < 1 ? k0 : 0, (o, i, a) => { const v = hash(i), r = R * (.2 + .75 * v) * ease(c * 1.2), h = (1 + 2.3 * hash(i + 5)) * 4 * c * (1 - c); o.position.set(Math.sin(a + v) * r, h + .05, Math.cos(a + v) * r); o.rotation.set(a + c * 9, a, c * 6); o.scale.set(s.chip, s.chip * (1 + v * 1.6), s.chip).multiplyScalar(1 - c ** 4); });
    for (let i = 0; i < s.embers; i++) { const v = hash(i), f = frac(v + t * (.35 + .3 * hash(i + 7))), r = R * Math.sqrt(hash(i + 2)) * .92, a = i * 2.4 + t * .4; embers.set(i, Math.sin(a) * r, .1 + f * (2 + 3 * v), Math.cos(a) * r, [1.7, .95, .3], k0 * pulse(f) * sat(t * 4 - r / R) * (1 - sat((k - .6) / .4)) * .9); } embers.done();
    sun.scale.setScalar(3 + 9 * sat(t / .2)); sun.material.opacity = .85 * k0 * (1 - sat(t / .24));
  };
}

// ---------- 3. Stormfall ----------
function ultStorm(ctx) {
  const { group, s } = ctx, k0 = s.strength, T0 = s.duration; group.rotation.y = 0; const life = T0 + s.lead + s.tail; s.duration = life;
  const ground = floor(ctx, 1, s.radius * 1.12); ground.life.value = life;
  // painted thunderheads drift around the ring; they shrink away on the near side, so nobody hides under one
  const cloud = batch(group, new T.PlaneGeometry(1, .78), 0xffffff, s.puffs, { map: cloudSign(), side: T.DoubleSide, toneMapped: false }, 6), day = new T.Color(...s.cloud), lit = new T.Color(...s.cloudLight).multiplyScalar(soft()), sky = group.children.at(-1).material;
  const rain = batch(group, new T.BoxGeometry(1, 1, 1), tint(s.main, 1.5), graphics.high ? s.rain : 14, { ...ADD }, 3);
  return (_, t) => {
    const come = ease(t / .4), go = sat((t - T0 - .12) / .7), on = come * (1 - go), since = t < s.lead ? 9 : (t - s.lead) % s.every, beat = t > T0 + s.lead ? 0 : Math.exp(-since * 9);
    ground.t.value = t; ground.cue.value = come; ground.beat.value = beat * soft(); ground.power.value = k0; sky.color.copy(day).lerp(lit, beat);
    cloud(k0 * sat(come * 1.6) * (1 - go), (o, i, a) => { const v = hash(i), ang = a + t * .42 + v * .3, r = s.radius * (1.06 + .3 * v) * (1.35 - .35 * come + go * .3), z = Math.cos(ang), far = sat((.5 - z) / .5);
      o.position.set(Math.sin(ang) * r, s.height * (.85 + .4 * hash(i + 5)) - .25 * z, z * r); o.rotation.set(-.8, 0, .16 * Math.sin(t * 1.3 + i * 2)); o.scale.setScalar((3 + 2 * hash(i + 9)) * far * (.96 + .05 * Math.sin(t * 3 + i))); });
    rain(on * .5 * k0, (o, i) => { const f = frac(hash(i) + t * 1.9), r = s.radius * Math.sqrt(hash(i + 4)), a = i * 2.4; o.position.set(Math.sin(a) * r + .5 * (1 - f), s.height * (1 - f), Math.cos(a) * r); o.rotation.set(0, 0, .11); o.scale.set(.022, .62, .022); });
  };
}
// Crooked lines of light between points: thin white cores inside a wider colored glow.
function lightning({ group, s }, paths, steps) {
  const n = Math.max(1, paths.length) * steps, core = batch(group, new T.BoxGeometry(), tint(s.core, soft()), n, { toneMapped: false }, 5), glow = batch(group, new T.BoxGeometry(), tint(s.glow), n, { toneMapped: false }, 4);   // laid over the floor, not added to it: stays violet on ice and snow
  const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0); let pts = [];
  const bend = (P, j, seed, out) => { const f = j / steps, w = P.bend * Math.sin(Math.PI * Math.min(1, f * 1.02)); return out.set(P.a[0] + (P.b[0] - P.a[0]) * f + (hash(seed + j * 7.7) - .5) * 2 * w, P.a[1] + (P.b[1] - P.a[1]) * f + (P.flat ? 0 : (hash(seed + j * 3.1) - .5) * w), P.a[2] + (P.b[2] - P.a[2]) * f + (hash(seed + j * 5.3) - .5) * 2 * w); };
  return (alpha, seed, width) => {
    pts = paths.flatMap((P, i) => Array.from({ length: steps }, (_, j) => [P, j, seed * 17 + i * 31]));
    const lay = wide => (o, i) => { const q = pts[i]; if (!q) { o.scale.setScalar(0); return; } const [P, j, sd] = q; bend(P, j, sd, a); bend(P, j + 1, sd, b); d.subVectors(b, a); const L = d.length() || .001, w = width * wide * (P.thick ?? 1); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(up, d.divideScalar(L)); o.scale.set(w, L + w * .5, w); };
    core(alpha, lay(1)); glow(alpha * .42, lay(4));
  };
}
function strikes(ctx, column) {
  const { group, s, texture } = ctx, at = s.at?.length ? s.at : [[(hash(1) - .5) * s.radius, (hash(2) - .5) * s.radius]], k0 = s.strength; group.rotation.y = 0;
  const paths = at.flatMap(([x, z], i) => { const l = Math.hypot(x, z) || 1, r = Math.max(l, s.radius * .62); return [{ a: [x / l * r * .96, s.height > 6 ? 5 : s.height, z / l * r * .96], b: [x, .1, z], bend: s.bend }]; });
  // the floor joins them up: lightning crawls from each one to the next
  for (let i = 1; i < at.length; i++) paths.push({ a: [at[i - 1][0], .22, at[i - 1][1]], b: [at[i][0], .22, at[i][1]], bend: .55, flat: true, thick: .6 });
  const bolts = lightning(ctx, paths, 9);
  const pops = batch(group, flat(new T.PlaneGeometry()), tint(s.glow, 1.1), at.length, { map: texture, toneMapped: false }, 3), stars = batch(group, star(), tint(s.core, soft()), at.length, { side: T.DoubleSide, toneMapped: false }, 6);
  const end = column ? stormEnd(ctx) : null; let hit = false;
  return (_, t) => {
    const age = t - s.lead; if (age >= 0 && !hit) { hit = true; feel(ctx); }
    const a = age < 0 ? .25 : Math.max(0, 1 - age / .28) * (.75 + .25 * Math.cos(age * 70));
    bolts(a * k0, 1 + Math.floor(t / .055), s.width * (age < 0 ? .5 : 1 + .5 * Math.exp(-age * 20)));
    const f = sat(age / .3); pops(k0 * (age < 0 ? 0 : (1 - f) * .8), (o, i) => { o.position.set(at[i][0], .16, at[i][1]); o.scale.setScalar(1.6 + 2.2 * f); });
    stars(k0 * (age < 0 ? 0 : 1 - f), (o, i) => { o.position.set(at[i][0], .95, at[i][1]); o.rotation.set(-.93, 0, i + t * 2, 'YXZ'); o.scale.setScalar((.5 + 1.1 * ease(f * 2)) * (1 - f * .5)); });
    end?.(age);
  };
}
function stormEnd(ctx) {
  const { group, s } = ctx, k0 = s.strength, ground = floor(ctx, 3, s.radius * 1.15); ground.life.value = s.duration - s.lead;
  const beam = surface(group, new T.CylinderGeometry(1, 1, 1, 28, 8, true).translate(0, .5, 0), COLUMN, { fade: { value: 0 }, ...colors(s) }, 5);
  return age => { const on = age < 0 ? 0 : 1, k = sat(age / .55); ground.t.value = Math.max(0, age); ground.cue.value = on * ease(age / .34); ground.power.value = k0 * on;
    beam.visible = on && k < 1; beam.material.uniforms.t.value = age; beam.material.uniforms.fade.value = k0 * (1 - k * k); const w = s.column * (1.5 - .5 * ease(age / .08)) * (1 - .75 * ease(sat((age - .2) / .35))); beam.scale.set(w, s.height, w); };
}

// ---------- 4. Nightfall ----------
// The ghosts are the hero's own body, drawn again somewhere else in the pose it has right now. js/game/ultimates.js says whose.
let bodies = { me: () => null, friend: () => null };
export const ghostsOf = b => { bodies = b; };
function ghostPaint(rgb) {
  const m = new T.MeshBasicMaterial({ color: new T.Color(...rgb), transparent: true, depthWrite: false, ...ADD });
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 ghostN;\n' + sh.vertexShader.replace('#include <project_vertex>', 'ghostN=normalize(transformedNormal);\n#include <project_vertex>');
    sh.fragmentShader = 'varying vec3 ghostN;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float edge=pow(1.-abs(normalize(ghostN).z),1.6);outgoingLight*=.2+1.5*edge;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'nightGhost'; return m;
}
function ghostTeam(group, s, count) {
  const body = (s.strength < 1 ? bodies.friend : bodies.me)(), src = []; body?.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol && o.visible) src.push(o); });
  const inv = new T.Matrix4(), list = [];
  for (let i = 0; i < count; i++) {
    const mat = ghostPaint(s.ghost), at = new T.Matrix4(), parts = src.slice(0, 2).map(o => {
      const g = new T.SkinnedMesh(o.geometry, mat); g.skeleton = o.skeleton; g.bindMatrix.copy(o.bindMatrix); g.userData.shared = true; g.frustumCulled = false; g.renderOrder = 5; g.castShadow = false; g.visible = false;
      g.updateMatrixWorld = () => {};   // placed by hand: the hero's bones, seen from the hero, put down where the ghost is
      g.onBeforeRender = () => { inv.copy(body.parent.matrixWorld).invert(); g.bindMatrixInverse.copy(inv); g.matrixWorld.copy(at); }; group.add(g); return g; });
    list.push({ mat, at, parts, show(on) { for (const g of parts) g.visible = on; } });
  }
  return list;
}
// One of each paint the hero's body wears during an ultimate, for the loading screen (js/game/warmFight.js).
export function warmUltimates(body) {
  let skin = null, line = null; body?.traverse(o => { if (o.isSkinnedMesh) { if (o.userData.ol) line ??= o; else skin ??= o; } });
  return [[skin, () => ghostPaint([1, 1, 1])], [line, () => goldLine({ edge: [1, .6, .1], width: 2 })]].filter(x => x[0]).map(([o, paint]) => { const m = o.clone(); m.material = paint(); m.castShadow = false; m.bind(o.skeleton, o.bindMatrix); return m; });
}
const spin = new T.Quaternion(), tip = new T.Euler(0, 0, 0, 'YXZ'), here = new T.Vector3(), one = new T.Vector3(1, 1, 1);
function ultNight(ctx) {
  const { group, s, origin } = ctx, k0 = s.strength, R = s.radius, T0 = s.duration, last = (s.strikes - 1) * s.every + (s.lead || 0); s.duration = last + s.tail; group.rotation.y = 0;
  const ground = floor(ctx, 4, R * 1.1); ground.life.value = s.duration;
  const n = s.ghosts, dashes = Array.from({ length: n }, (_, i) => { const a = i * 2.2 + .5, off = (hash(i + 40) - .5) * R * .95, c = Math.cos(a), q = Math.sin(a), half = Math.sqrt(R * R - off * off) * .97;   // a straight line across the circle, a bit off the middle
    return { a, x0: c * off - q * half, z0: -q * off - c * half, x1: c * off + q * half, z1: -q * off + c * half, at: i * (last - s.dash - .04) / (n - 1) }; });
  const ghosts = ghostTeam(group, s, n), cut = tint([1.05, 1.15, 1.6]), red = tint([2.6, .1, .26]).multiplyScalar(soft());
  const lines = paint(group, new T.PlaneGeometry(1, 1).translate(0, .5, 0).rotateX(Math.PI / 2), cut.clone(), { side: T.DoubleSide, ...ADD }, n), o = new T.Object3D(); lines.renderOrder = 4; lines.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return (_, t) => {
    const end = t - last; ground.t.value = t; ground.cue.value = ease(t / .22); ground.beat.value = end < 0 ? 0 : Math.exp(-end * 3.2); ground.power.value = k0;
    lines.material.color.copy(cut).lerp(red, end < 0 ? 0 : 1); lines.material.opacity = k0 * (end < 0 ? .8 : (1 - sat(end / .55)) ** 1.5);
    dashes.forEach((D, i) => {
      const f = sat((t - D.at) / s.dash), g = ghosts[i], live = t >= D.at && f < 1, e = f * f * (3 - 2 * f); g?.show(live);
      if (live && g) { here.set(origin.x + D.x0 + (D.x1 - D.x0) * e, origin.y, origin.z + D.z0 + (D.z1 - D.z0) * e); tip.set(.55, D.a, 0); g.at.compose(here, spin.setFromEuler(tip), one.setScalar(s.ghostSize)); g.mat.opacity = k0 * pulse(f) ** .5; }
      const L = Math.hypot(D.x1 - D.x0, D.z1 - D.z0) * e, w = s.line * (end < 0 ? 1 : 1 + 3.2 * Math.exp(-end * 7)); o.position.set(D.x0, .75, D.z0); o.rotation.set(0, D.a, 0); o.scale.set(t < D.at ? 0 : w, 1, Math.max(.001, L)); o.updateMatrix(); lines.setMatrixAt(i, o.matrix);
    }); lines.instanceMatrix.needsUpdate = true;
  };
}
// Crossed cuts on every enemy.
function cuts(ctx, final) {
  const { group, s, sparks, origin } = ctx, at = s.at ?? [[0, 0]], k0 = s.strength; group.rotation.y = 0; if (at.length || final) feel(ctx);
  const blades = batch(group, star(), tint(s.main, soft()), Math.max(1, at.length) * 2, { side: T.DoubleSide, depthTest: false, ...ADD }, 6), heart = final ? batch(group, star(), tint(s.hot, soft()), Math.max(1, at.length), { side: T.DoubleSide, depthTest: false, ...ADD }, 7) : null;
  if (final && graphics.high) at.slice(0, 5).forEach(([x, z]) => sparks({ x: origin.x + x, z: origin.z + z }, { count: Math.ceil(s.sparks / Math.min(5, at.length)), color: [2.4 * k0, .25, .35], height: 1, size: .34, duration: .6, gravity: 10, speed: [2, 6] }));
  return k => {
    const f = ease(k * 1.6), a = 1 - k ** 2;
    blades(at.length ? a * k0 : 0, (o, i) => { const e = at[i >> 1], v = hash(i + (e[0] * 10 | 0)); o.position.set(e[0], 1, e[1]); o.rotation.set(-.93, 0, v * .9 + (i % 2 ? .75 : -.75), 'YXZ'); o.scale.set(.09 * s.size * (1 - k), s.size * (.45 + .85 * f), 1); });
    heart?.(at.length ? a * k0 : 0, (o, i) => { const e = at[i]; o.position.set(e[0], 1.02, e[1]); o.rotation.set(-.93, 0, .4 + k, 'YXZ'); o.scale.setScalar(s.size * .42 * (1 - k)); });
  };
}

// ---------- 5. Wildheart Bloom ----------
// One petal, one unit long, standing up from the origin and facing +z. Where it bends, opens and flies is worked out on the graphics card.
function petalGeo(count, put) {
  const U = 9, W = 5, pos = [], uv = [], idx = []; for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) { pos.push(j / W * 2 - 1, i / U, 0); uv.push(j / W * 2 - 1, i / U); if (i && j) { const a = i * (W + 1) + j; idx.push(a - W - 2, a - 1, a, a - W - 2, a, a - W - 1); } }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.instanceCount = count;
  const who = [], shape = []; for (let i = 0; i < count; i++) { const p = put(i); who.push(p.angle, p.layer, p.delay, p.seed); shape.push(p.length, p.width, p.open, p.loose); }
  g.setAttribute('who', new T.InstancedBufferAttribute(new Float32Array(who), 4)); g.setAttribute('shape', new T.InstancedBufferAttribute(new Float32Array(shape), 4)); return g;
}
function ultBloom(ctx) {
  const { group, s, texture } = ctx, k0 = s.strength, R = s.radius; group.rotation.y = 0; let hit = false;
  const rows = [[9, .98, .3, 1.5, 0], [8, .8, .5, 1.24, 1], [7, .55, .42, .86, 2]], list = rows.flatMap(([n, len, w, open, layer]) => Array.from({ length: n }, (_, i) => ({ angle: (i + layer * .5) * TAU / n + (hash(i + layer * 9) - .5) * .16, layer, delay: hash(i * 3 + layer) * .3 + (2 - layer) * .05, seed: hash(i + layer * 20), length: R * len * (.94 + .12 * hash(i + 60)), width: R * len * w * .5, open, loose: layer ? 1 : 0 })));
  const flower = surface(group, petalGeo(list.length, i => list[i]), PETAL, { open: { value: 0 }, grow: { value: 0 }, late: { value: 0 }, low: { value: [s.leaf[0], s.petal[0], s.inner[0]].map(V) }, high: { value: [s.leaf[1], s.petal[1], s.inner[1]].map(V) }, hot: { value: V(s.hot).multiplyScalar(soft()) } }, 2.5);
  flower.material.depthWrite = true; flower.material.blending = T.NormalBlending; flower.material.uniforms.power.value = k0;
  const ground = floor(ctx, 5, R * 1.12), ring = wall({ group, s: { ...s, main: [1, .5, .72], hot: [1.3, 1.05, .8] } }, 0);
  const loose = batch(group, petalLeaf(), new T.Color(1, .5, .74), graphics.high ? s.loose : 18, { side: T.DoubleSide, toneMapped: false }, 5), pollen = dots(group, texture, s.pollen, .3);
  const heart = new T.Sprite(new T.SpriteMaterial({ map: texture, color: new T.Color(2, 1.45, .6).multiplyScalar(soft()), transparent: true, depthWrite: false, ...ADD })); heart.position.y = .8; group.add(heart);
  return (k, t) => {
    const age = t - s.open, open = age < 0 ? .16 * sat(t / s.open) : .16 + .84 * ease(age / .3), late = sat((age - .75) / (s.duration - s.open - .75)); if (age >= 0 && !hit) { hit = true; feel(ctx); }
    const u = flower.material.uniforms; u.t.value = t; u.grow.value = ease(t / (s.open * .85)); u.open.value = open; u.late.value = late;
    ground.t.value = t; ground.cue.value = ease(age / .4); ground.power.value = k0; ring(R * ease(age / .42), 1.3, age < 0 ? 0 : 1 - sat((age - .1) / .42), t);
    heart.scale.setScalar(1.4 + 2 * sat(t / s.open) + 8 * pulse(sat(age / .4))); heart.material.opacity = k0 * (age < 0 ? .45 * sat(t * 3) : .2 + .7 * Math.exp(-age * 6)) * (1 - late);
    // the healing: loose petals sail in from the edge and up into the hero
    loose(age < .15 ? 0 : k0, (o, i) => { const v = hash(i), f = sat((age - .15 - v * .75) / 1.15), a = i * 2.4 + f * 2.6, r = R * (.55 + .4 * hash(i + 4)) * (1 - f) ** 1.3 + .12, y = .25 + 2.3 * Math.sin(Math.PI * Math.min(1, f * .86)) * (.5 + .6 * hash(i + 8)) + .6 * f; o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.set(f * 9 + i, a, f * 5); o.scale.setScalar(f <= 0 || f >= 1 ? 0 : .3 * (.7 + .6 * v) * pulse(f) ** .4); });
    for (let i = 0; i < s.pollen; i++) { const v = hash(i), f = frac(v + t * .45), r = R * Math.sqrt(hash(i + 7)) * .85, a = i * 2.4; pollen.set(i, Math.sin(a) * r, .2 + f * 3.4, Math.cos(a) * r, [1.35, 1.1, .45], k0 * pulse(f) * open * (1 - late)); } pollen.done();
  };
}
const petalLeaf = () => { const q = new T.Shape(); q.moveTo(0, -1); q.bezierCurveTo(.9, -.5, .75, .7, .12, 1); q.lineTo(0, .82); q.lineTo(-.12, 1); q.bezierCurveTo(-.75, .7, -.9, -.5, 0, -1); return new T.ShapeGeometry(q, 6); };

// ---------- 6. Star Volley ----------
function ultStars(ctx) {
  const { group, s } = ctx, k0 = s.strength, T0 = s.duration + s.lead; s.duration = T0 + s.tail; group.rotation.y = 0;
  const ground = floor(ctx, 6, s.radius * 1.12); ground.life.value = s.duration; const boom = (s.strikes - 1) * s.every + s.lead;
  ctx.play?.('starRain', { radius: s.radius, duration: T0 + .1, ...s.rain });
  return (_, t) => { ground.t.value = t; ground.cue.value = ease(t / .4) * (1 - sat((t - boom - .5) / 1)); ground.beat.value = t < boom ? 0 : t - boom; ground.power.value = k0; };
}
function fatStar() {
  const q = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .47 : 1; q[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const g = new T.ExtrudeGeometry(q, { depth: .2, bevelEnabled: true, bevelThickness: .16, bevelSize: .12, bevelSegments: 2 }); g.center(); return g;
}
function starGiant(ctx) {
  const { group, s, texture } = ctx, k0 = s.strength; group.rotation.y = 0; let hit = false;
  const geo = fatStar(), n = geo.attributes.normal, col = []; for (let i = 0; i < n.count; i++) { const c = Math.abs(n.getZ(i)) > .75 ? s.edge : s.color; col.push(...c.map(v => v * s.glow * soft())); } geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const big = paint(group, geo, 0xffffff, { vertexColors: true, toneMapped: false }), bits = batch(group, star(5), tint(s.edge, 1.15), s.burst, { side: T.DoubleSide, toneMapped: false }, 5); big.renderOrder = 5;
  const tail = dots(group, texture, 46, 2.1), front = wall(ctx, 0), sun = new T.Sprite(new T.SpriteMaterial({ map: texture, color: tint(s.edge, .9 * soft()), transparent: true, depthWrite: false, ...ADD })); sun.position.y = 1; group.add(sun);
  const path = f => { const h = s.height * (1 - f * f); return [-h * s.slant, h + .7, -h * s.slant * .4]; };
  return (_, t) => {
    const f = t / s.lead, age = t - s.lead; if (age >= 0 && !hit) { hit = true; feel(ctx); }
    const [x, y, z] = path(sat(f)), sink = sat(age / .16); big.visible = sink < 1; big.position.set(x, y, z); big.rotation.set(-1, 0, t * 5); big.scale.setScalar(s.size * (1 + sink * .7)); big.material.opacity = k0 * (1 - sink);
    for (let i = 0; i < 46; i++) { const b = f - i * .011, [a, h, c] = path(sat(b)), w = i * .012; tail.set(i, a + Math.sin(i * 2.3 + t * 9) * w, h + .1, c + Math.cos(i * 1.7) * w, [1.3, .62, .12], b < 0 || b > 1 ? 0 : k0 * (1 - i / 46) ** 1.3 * .5); } tail.done();
    front(s.radius * 1.05 * ease(age / .4), 2.2 * (1 - .5 * sat(age / .4)), age < 0 ? 0 : 1 - sat((age - .1) / .4), t);
    const b = sat(age / .95); bits(age < 0 || b >= 1 ? 0 : k0, (o, i, a) => { const r = s.radius * .85 * ease(b) * (.65 + .35 * hash(i)); o.position.set(Math.sin(a) * r, .3 + (1.4 + 1.8 * hash(i + 3)) * 4 * b * (1 - b), Math.cos(a) * r); o.rotation.set(-.93, 0, a + b * 8, 'YXZ'); o.scale.setScalar(.42 * (1 - b * b)); });
    sun.scale.setScalar(age < 0 ? 2.5 : 4 + 9 * sat(age / .18)); sun.position.set(age < 0 ? x : 0, age < 0 ? y : 1, age < 0 ? z : 0); sun.material.opacity = k0 * (age < 0 ? .5 : 1 - sat(age / .3));
  };
}

// ---------- 7. Army of the Dead ----------
function ultArmy(ctx) {
  const { group, s, texture } = ctx, k0 = s.strength, R = s.radius + .7; group.rotation.y = 0; feel(ctx); s.radius = R;
  const ground = floor(ctx, 7, R * 1.12), fire = wall(ctx, 1);
  const ghosts = batch(group, new T.PlaneGeometry(1, 1.5), tint(s.spirit, soft()), s.spirits, { map: spiritSign(), side: T.DoubleSide, ...ADD }, 5), chips = batch(group, new T.OctahedronGeometry(), new T.Color(.16, .24, .2), s.chips, {}, 3), motes = dots(group, texture, 50, .36);
  const sun = new T.Sprite(new T.SpriteMaterial({ map: texture, color: tint([.6, 2, 1.1], soft()), transparent: true, depthWrite: false, ...ADD })); sun.position.y = .8; group.add(sun);
  return (k, t) => {
    ground.t.value = t; ground.cue.value = ease(t / .4); ground.power.value = k0; const on = sat(t / .25) * (1 - sat((t - 1.5) / .8)); fire(R * (.55 + .45 * ease(t / .35)), s.wall * (.6 + .4 * on), on, t);
    ghosts(k0 * .9, (o, i, a) => { const f = sat((t - .12 - i * .09) / 1.5), ang = a + f * 3.4, r = R * (.78 - .3 * f); o.position.set(Math.sin(ang) * r, .2 + 5 * ease(f * .8) * f, Math.cos(ang) * r); o.rotation.set(-.75, .25 * Math.sin(f * 7 + i), .3 * Math.sin(f * 6 + i * 2), 'YXZ'); o.scale.setScalar(f <= 0 || f >= 1 ? 0 : 1.35 * pulse(f) ** .55); });
    const c = sat(t / .9); chips(c < 1 ? k0 : 0, (o, i, a) => { const v = hash(i), r = R * (.35 + .6 * v) * ease(c * 1.3), h = (.8 + 2.2 * hash(i + 5)) * 4 * c * (1 - c); o.position.set(Math.sin(a + v) * r, h, Math.cos(a + v) * r); o.rotation.set(a + c * 8, a, c * 5); o.scale.set(s.chip, s.chip * (1 + v), s.chip).multiplyScalar(1 - c ** 4); });
    for (let i = 0; i < 50; i++) { const v = hash(i), f = frac(v + t * .55), r = R * Math.sqrt(hash(i + 2)), a = i * 2.4 + t * .5; motes.set(i, Math.sin(a) * r, .1 + f * 3, Math.cos(a) * r, [.4, 1.5, .8], k0 * pulse(f) * (1 - sat((k - .6) / .4)) * sat(t * 4)); } motes.done();
    sun.scale.setScalar(3 + 8 * sat(t / .2)); sun.material.opacity = .8 * k0 * (1 - sat(t / .26));
  };
}

export const ultimateFx = { ultDusk, ultGather, ultWarCry, ultStorm, stormStrike: c => strikes(c, false), stormColumn: c => strikes(c, true), ultNight, nightCut: c => cuts(c, false), nightEnd: c => cuts(c, true), ultBloom, ultStars, starGiant, ultArmy };
