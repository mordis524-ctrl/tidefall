// ULTIMATES: one drawing per ultimate, the light pulled in before it and the dark moment around it.
// Colors and sizes: js/data/animationsUltimates.js. Timing: js/data/ultimates.js. Drawing only, no rules.
// Every one leaves the middle open, so the hero and enemy warnings show through, and stays under 12 draws.
// s.strength: 1 = your own; less = the friend's, seen on your screen.
import * as T from 'three';
import { batch, ease, frac, paint, pulse, sat, star, tint } from './bossFx.js';
import { brush } from '../graphics/brush.js';
import { graphics } from '../graphics/preferences.js';
import { FLOOR, GLOW, SKY, WALL, BANNER, COLUMN, PETAL, SLASH, TAIL } from './ultimateShaders.js';
import { boneArm, facetStar, ribbons, starArrow } from './ultimateShapes.js';
import { goldLine } from './warGlow.js';
import { bannerSign, cloudSign, spiritSign } from './ultimateSigns.js';

const TAU = Math.PI * 2, hash = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
// Zones without a painted look (js/data/zoneLooks.js: Ice Caverns, Ember Depths) glow much more by themselves, so the whites are held back there.
let zoneLight = 1; export const lightOf = k => { zoneLight = k; }, lightNow = () => zoneLight;
const soft = () => (graphics.reduceFlash ? .55 : 1) * zoneLight, whites = calm => (graphics.reduceFlash ? calm : 1) * zoneLight;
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
  const under = landUnder(origin, size), m = surface(group, flat(new T.PlaneGeometry(2, 2)), FLOOR, { kind: { value: kind }, R: { value: s.radius }, size: { value: size }, life: { value: s.duration },
    cue: { value: 0 }, beat: { value: 0 }, blood: { value: V(s.blood ?? s.hot) }, ...under, ...colors(s), ...more }, 2.2);
  m.material.addEventListener('dispose', () => under.land.value.dispose());
  m.position.y = .09; m.material.uniforms.power.value = s.strength; m.material.polygonOffset = true; m.material.polygonOffsetFactor = m.material.polygonOffsetUnits = -4;
  return m.material.uniforms;
}
// Cracks and scorch marks belong on solid ground: a small map of where the floor is around the spell, read by the picture.
let solid = () => true; const LAND = 34;
export const groundTest = f => { solid = f; };   // (x, z) => true where the floor carries someone (js/game/ultimates.js)
function landUnder(origin, size) {
  const px = new Uint8Array(LAND * LAND * 4);
  for (let j = 0; j < LAND; j++) for (let i = 0; i < LAND; i++) px.fill(solid(origin.x + ((i + .5) / LAND * 2 - 1) * size, origin.z + ((j + .5) / LAND * 2 - 1) * size) ? 255 : 0, (j * LAND + i) * 4, (j * LAND + i) * 4 + 4);
  const map = new T.DataTexture(px, LAND, LAND); map.magFilter = map.minFilter = T.LinearFilter; map.needsUpdate = true; return { land: { value: map } };
}
// A standing ring of light. flame: 0 = a wall of sound, 1 = tongues of ghost fire. ground = the floor picture it runs over: where that
// has no floor under it, the wall stops too.
function wall({ group, s }, flame, ground) {
  const m = surface(group, new T.CylinderGeometry(1, 1, 1, 72, 6, true).translate(0, .5, 0), WALL, { flame: { value: flame }, fade: { value: 1 }, share: { value: 0 }, land: ground.land, ...colors(s) }, 3);
  return (r, h, fade, t) => { m.visible = fade > .01; m.scale.set(Math.max(.01, r), Math.max(.01, h), Math.max(.01, r)); const u = m.material.uniforms; u.t.value = t; u.share.value = r / ground.size.value; u.fade.value = fade * s.strength; };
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
    sun.scale.setScalar(.3 + 2.2 * k * k + out); sun.material.opacity = k0 * .38 * k * (1 - out);
  };
}

// ---------- 2. War Cry ----------
function ultWarCry(ctx) {
  const { group, s, texture } = ctx, B = s.banner, k0 = s.strength; group.rotation.y = 0; feel(ctx);
  const ground = floor(ctx, 0, s.radius * 1.12), front = wall(ctx, 0, ground), echo = wall(ctx, 0, ground);
  const cloth = surface(group, new T.PlaneGeometry(1, 1, 14, 22), BANNER, { sign: { value: bannerSign() }, cloth: { value: V(B.cloth) }, trim: { value: V(B.trim) }, glow: { value: V(B.sign).multiplyScalar(soft()) },
    span: { value: new T.Vector2(B.width, B.height) }, up: { value: 0 }, gone: { value: 0 } }, 3.5);
  cloth.position.set(0, .05, -B.back); cloth.material.uniforms.power.value = k0;
  const dust = batch(group, new T.PlaneGeometry(), new T.Color(1, .66, .36), s.dust, { map: texture, toneMapped: false }, 3);
  const chips = batch(group, new T.OctahedronGeometry(), new T.Color(.42, .22, .16), s.chips, {}, 3);
  const embers = dots(group, texture, s.embers, .34), sun = new T.Sprite(new T.SpriteMaterial({ map: texture, color: new T.Color(1.5, .8, .16).multiplyScalar(soft()), transparent: true, depthWrite: false, ...ADD }));
  sun.position.set(0, .7, -1.1); group.add(sun);   // behind him: he stands in front of the light instead of inside it
  const onFloor = (x, z) => solid(ctx.origin.x + x, ctx.origin.z + z), dusty = Array.from({ length: s.dust }, (_, i) => { const a = i * TAU / s.dust; return onFloor(Math.sin(a) * s.radius * .85, Math.cos(a) * s.radius * .85); });
  return (k, t) => {
    const go = ease(t / s.spread), R = s.radius; ground.t.value = t; ground.cue.value = go;
    front(R * go, s.wall * (1 - .55 * go), sat(go * 2.2 - .25) * (1 - sat((t - .2) / .42)), t); const g2 = ease((t - .13) / s.spread); echo(R * .86 * g2, s.wall * .62 * (1 - .5 * g2), t < .13 ? 0 : .7 * (1 - sat((t - .33) / .42)), t + 3);
    const u = cloth.material.uniforms; u.t.value = t; u.up.value = ease(t / B.rise); u.gone.value = sat((t - B.leave) / (s.duration - B.leave));
    dust(.55 * k0 * (1 - sat(t / 1.1)) * sat(t * 9), (o, i, a) => { const r = R * ease(t / .8) * (.8 + .16 * hash(i)); o.position.set(Math.sin(a) * r, .35 + t * .6, Math.cos(a) * r); o.rotation.set(-.9, 0, i); o.scale.setScalar(dusty[i] ? s.dustSize * (.6 + t) : 0); });
    const c = sat(t / .95); chips(c < 1 ? k0 : 0, (o, i, a) => { const v = hash(i), r = R * (.2 + .75 * v) * ease(c * 1.2), h = (1 + 2.3 * hash(i + 5)) * 4 * c * (1 - c); o.position.set(Math.sin(a + v) * r, h + .05, Math.cos(a + v) * r); o.rotation.set(a + c * 9, a, c * 6); o.scale.set(s.chip, s.chip * (1 + v * 1.6), s.chip).multiplyScalar(1 - c ** 4); });
    for (let i = 0; i < s.embers; i++) { const v = hash(i), f = frac(v + t * (.35 + .3 * hash(i + 7))), r = R * Math.sqrt(hash(i + 2)) * .92, a = i * 2.4 + t * .4; embers.set(i, Math.sin(a) * r, .1 + f * (2 + 3 * v), Math.cos(a) * r, [1.7, .95, .3], k0 * pulse(f) * sat(t * 4 - r / R) * (1 - sat((k - .6) / .4)) * .9); } embers.done();
    sun.scale.setScalar(2.4 + 4 * sat(t / .2)); sun.material.opacity = .5 * k0 * (1 - sat(t / .24));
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
function strikes(ctx, column) {
  const { group, s, texture } = ctx, at = s.at?.length ? s.at : [[(hash(1) - .5) * s.radius, (hash(2) - .5) * s.radius]], k0 = s.strength; group.rotation.y = 0;
  const paths = at.map(([x, z]) => { const l = Math.hypot(x, z) || 1, r = Math.max(l, s.radius * .62); return { a: [x / l * r * .96, s.height > 6 ? 5 : s.height, z / l * r * .96], b: [x, .1, z], bend: s.bend }; });
  // the floor joins them up: lightning crawls from each one to the next
  for (let i = 1; i < at.length; i++) paths.push({ a: [at[i - 1][0], .22, at[i - 1][1]], b: [at[i][0], .22, at[i][1]], bend: .55, flat: true, thick: .75 });
  const calm = whites(.8), bolts = ribbons(group, paths.length, 9, { edge: s.edge, light: s.light, heart: s.heart.map(v => v * calm) }, 5);   // the white heart stays with Reduced flashes on, only softer
  const pops = batch(group, flat(new T.PlaneGeometry()), new T.Color(...s.light), at.length, { map: texture, toneMapped: false }, 3), stars = batch(group, star(), new T.Color(...s.heart).multiplyScalar(calm), at.length, { side: T.DoubleSide, toneMapped: false }, 6);
  const end = column ? stormEnd(ctx) : null; let hit = false;
  return (_, t) => {
    const age = t - s.lead; if (age >= 0 && !hit) { hit = true; feel(ctx); }
    const a = age < 0 ? .3 : Math.max(0, 1 - age / .3) ** .7 * (.85 + .15 * Math.cos(age * 70));
    bolts(paths, s.width * (age < 0 ? .5 : 1 + .5 * Math.exp(-age * 20)), a * k0, 1 + Math.floor(t / .055));
    const f = sat(age / .3); pops(k0 * (age < 0 ? 0 : (1 - f) * .7), (o, i) => { o.position.set(at[i][0], .16, at[i][1]); o.scale.setScalar(1.6 + 2 * f); });
    stars(k0 * (age < 0 ? 0 : 1 - f), (o, i) => { o.position.set(at[i][0], .95, at[i][1]); o.rotation.set(-.93, 0, i + t * 2, 'YXZ'); o.scale.setScalar((.4 + .8 * ease(f * 2)) * (1 - f * .5)); });
    end?.(age);
  };
}
function stormEnd(ctx) {
  const { group, s } = ctx, k0 = s.strength, ground = floor(ctx, 3, s.radius * 1.15); ground.life.value = s.duration - s.lead;
  const W = 3.6, beam = surface(group, new T.PlaneGeometry(W * 2, 1).translate(0, .5, 0), COLUMN, { fade: { value: 0 }, tall: { value: s.height }, wide: { value: W }, seed: { value: 1 }, ...colors(s) }, 5), u = beam.material.uniforms;
  u.hot.value.set(...s.heart).multiplyScalar(whites(.85)); beam.scale.y = s.height; beam.position.z = .3;
  return age => { const on = age < 0 ? 0 : 1, k = sat(age / .6); ground.t.value = Math.max(0, age); ground.cue.value = on * ease(age / .34); ground.power.value = k0 * on;
    beam.visible = on && k < 1; u.t.value = age; u.seed.value = 1 + Math.floor(Math.max(0, age) / .07); u.fade.value = k0 * (1 - k ** 3) * (age > .25 ? .8 + .2 * Math.cos(age * 80) : 1); beam.scale.x = 1.25 - .55 * ease(age / .5); };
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
  const n = s.ghosts, dashes = Array.from({ length: n }, (_, i) => { const a = i * 2.2 + .5, c = Math.cos(a), q = Math.sin(a), side = (i % 2 ? 1 : -1) * R * (.16 + .42 * hash(i + 40)), off = solid(origin.x + c * side, origin.z - q * side) ? side : -side, half = Math.sqrt(R * R - off * off) * .97;   // a straight line across the circle, a bit off the middle
    return { a, x0: c * off - q * half, z0: -q * off - c * half, x1: c * off + q * half, z1: -q * off + c * half, at: i * (last - s.dash - .04) / (n - 1) }; });
  // nobody runs on water: a dash starts and ends where the floor does (a very short one keeps its middle)
  for (const D of dashes) { const x = (D.x0 + D.x1) / 2, z = (D.z0 + D.z1) / 2, reach = (tx, tz) => { let f = 1; while (f > .3 && !solid(origin.x + x + (tx - x) * f, origin.z + z + (tz - z) * f)) f -= .07; return [x + (tx - x) * f, z + (tz - z) * f]; }; [D.x0, D.z0] = reach(D.x0, D.z0); [D.x1, D.z1] = reach(D.x1, D.z1); }
  const ghosts = ghostTeam(group, s, n);
  // one brush stroke per ghost, drawn along its dash
  const mould = surface(group, new T.PlaneGeometry(1, 1, 1, 14).translate(0, .5, 0).rotateX(Math.PI / 2), SLASH, { blood: { value: V(s.blood) }, beat: { value: 0 }, ...colors(s) }, 4), lines = new T.InstancedMesh(mould.geometry, mould.material, n), o = new T.Object3D();
  group.remove(mould); lines.frustumCulled = false; lines.renderOrder = 4; group.add(lines); const stroke = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(T.DynamicDrawUsage); lines.geometry.setAttribute('stroke', stroke); lines.instanceMatrix.setUsage(T.DynamicDrawUsage); const L = lines.material.uniforms;
  return (_, t) => {
    const end = t - last; ground.t.value = t; ground.cue.value = ease(t / .22); ground.beat.value = end < 0 ? 0 : Math.exp(-end * 3.2); ground.power.value = k0;
    L.beat.value = end < 0 ? 0 : 1; L.power.value = k0 * (end < 0 ? .95 : (1 - sat(end / .55)) ** 1.5);
    dashes.forEach((D, i) => {
      const f = sat((t - D.at) / s.dash), g = ghosts[i], live = t >= D.at && f < 1, e = f * f * (3 - 2 * f); g?.show(live);
      if (live && g) { here.set(origin.x + D.x0 + (D.x1 - D.x0) * e, origin.y, origin.z + D.z0 + (D.z1 - D.z0) * e); tip.set(.55, D.a, 0); g.at.compose(here, spin.setFromEuler(tip), one.setScalar(s.ghostSize)); g.mat.opacity = k0 * pulse(f) ** .5; }
      const w = s.line * (.8 + .4 * hash(i + 70)) * (end < 0 ? 1 : 1 + .7 * Math.exp(-end * 7)); o.position.set(D.x0, .75, D.z0); o.rotation.set(0, D.a, 0); o.scale.set(w, 1, Math.hypot(D.x1 - D.x0, D.z1 - D.z0)); o.updateMatrix(); lines.setMatrixAt(i, o.matrix); stroke.setXY(i, t < D.at ? 0 : Math.max(.02, e), i);
    }); lines.instanceMatrix.needsUpdate = stroke.needsUpdate = true;
  };
}
// Crossed cuts on every enemy: short strokes of the same brush, fat in the middle and pointed at both ends.
function brushCut() { const q = new T.Shape(); q.moveTo(0, -1); q.quadraticCurveTo(1.5, .05, .12, 1); q.quadraticCurveTo(.35, .1, 0, -1); return new T.ShapeGeometry(q, 8).translate(-.4, 0, 0); }
function cuts(ctx, final) {
  const { group, s, sparks, origin } = ctx, at = s.at ?? [[0, 0]], k0 = s.strength; group.rotation.y = 0; if (at.length || final) feel(ctx);
  const blades = batch(group, brushCut(), tint(s.main, soft()), Math.max(1, at.length) * 2, { side: T.DoubleSide, depthTest: false, toneMapped: false }, 6), heart = final ? batch(group, brushCut(), tint(s.hot, soft()), Math.max(1, at.length) * 2, { side: T.DoubleSide, depthTest: false, toneMapped: false }, 7) : null;
  if (final && graphics.high) at.slice(0, 5).forEach(([x, z]) => sparks({ x: origin.x + x, z: origin.z + z }, { count: Math.ceil(s.sparks / Math.min(5, at.length)), color: [2.4 * k0, .25, .35], height: 1, size: .34, duration: .6, gravity: 10, speed: [2, 6] }));
  return k => {
    const f = ease(k * 1.6), a = 1 - k ** 2;
    const lay = (wide, long) => (o, i) => { const e = at[i >> 1], v = hash((i >> 1) + (e[0] * 10 | 0)); o.position.set(e[0], 1, e[1]); o.rotation.set(-.93, 0, v * .9 + (i % 2 ? .8 : -.8), 'YXZ'); o.scale.set(wide * s.size * (1 - k * .8), s.size * long * (.45 + .55 * f), 1); };
    blades(at.length ? a * k0 : 0, lay(.34, .78)); heart?.(at.length ? a * k0 : 0, lay(.13, .6));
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
  const flower = surface(group, petalGeo(list.length, i => list[i]), PETAL, { open: { value: 0 }, grow: { value: 0 }, late: { value: 0 }, clearUp: { value: 0 }, low: { value: [s.leaf[0], s.petal[0], s.inner[0]].map(V) }, high: { value: [s.leaf[1], s.petal[1], s.inner[1]].map(V) }, hot: { value: V(s.hot).multiplyScalar(soft()) } }, 2.5);
  flower.material.depthWrite = true; flower.material.blending = T.NormalBlending; flower.material.uniforms.power.value = k0;
  const ground = floor(ctx, 5, R * 1.25), ring = wall({ group, s: { ...s, main: [1, .5, .72], hot: [1.3, 1.05, .8] } }, 0, ground);
  const loose = batch(group, petalLeaf(), new T.Color(1, .5, .74), graphics.high ? s.loose : 18, { side: T.DoubleSide, toneMapped: false }, 5), pollen = dots(group, texture, s.pollen, .3);
  const heart = new T.Sprite(new T.SpriteMaterial({ map: texture, color: new T.Color(2, 1.45, .6).multiplyScalar(soft()), transparent: true, depthWrite: false, ...ADD })); heart.position.y = .8; group.add(heart);
  return (k, t) => {
    const age = t - s.open, open = age < 0 ? .16 * sat(t / s.open) : .16 + .84 * ease(age / .3), late = sat((age - .75) / (s.duration - s.open - .75)); if (age >= 0 && !hit) { hit = true; feel(ctx); }
    const u = flower.material.uniforms; u.t.value = t; u.grow.value = ease(t / (s.open * .85)); u.open.value = open; u.late.value = late; u.clearUp.value = sat((age - .2) / .35);
    ground.t.value = t; ground.cue.value = ease(age / .4); ground.power.value = k0; ring(R * ease(age / .42), 1.3, age < 0 ? 0 : 1 - sat((age - .1) / .42), t);
    heart.scale.setScalar(1.4 + 2 * sat(t / s.open) + 4.5 * pulse(sat(age / .4))); heart.material.opacity = k0 * (age < 0 ? .45 * sat(t * 3) : .14 + .5 * Math.exp(-age * 6)) * (1 - late);
    // the healing: loose petals sail in from the edge and up into the hero
    loose(age < .15 ? 0 : k0, (o, i) => { const v = hash(i), f = sat((age - .15 - v * .75) / 1.15), a = i * 2.4 + f * 2.6, r = R * (.55 + .4 * hash(i + 4)) * (1 - f) ** 1.3 + .12, y = .25 + 2.3 * Math.sin(Math.PI * Math.min(1, f * .86)) * (.5 + .6 * hash(i + 8)) + .6 * f; o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.set(f * 9 + i, a, f * 5); o.scale.setScalar(f <= 0 || f >= 1 ? 0 : .3 * (.7 + .6 * v) * pulse(f) ** .4); });
    for (let i = 0; i < s.pollen; i++) { const v = hash(i), f = frac(v + t * .45), r = R * Math.sqrt(hash(i + 7)) * .85, a = i * 2.4; pollen.set(i, Math.sin(a) * r, .2 + f * 3.4, Math.cos(a) * r, [1.35, 1.1, .45], k0 * pulse(f) * open * (1 - late)); } pollen.done();
  };
}
const petalLeaf = () => { const q = new T.Shape(); q.moveTo(0, -1); q.bezierCurveTo(.9, -.5, .75, .7, .12, 1); q.lineTo(0, .82); q.lineTo(-.12, 1); q.bezierCurveTo(-.75, .7, -.9, -.5, 0, -1); return new T.ShapeGeometry(q, 6); };

// ---------- 6. Star Volley ----------
// Everything falls the same slanted way; the arrows lie along it and turn their star to the camera.
const CAM = new T.Vector3(0, .8, .6);
function fallWay(slant) {
  const up = new T.Vector3(-slant, 1, -slant * .4).normalize(), x = up.clone().cross(CAM).normalize(), z = x.clone().cross(up).normalize();
  return { up, turn: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, up, z)) };
}
// A soft streak from the arrow back up the way it came: bright at the arrow, thin and green at the end.
function streak() {
  const g = new T.PlaneGeometry(1, 1, 2, 6).translate(0, .5, 0), p = g.attributes.position, uv = g.attributes.uv, c = [];
  for (let i = 0; i < p.count; i++) { const v = uv.getY(i), side = Math.abs(uv.getX(i) * 2 - 1); p.setX(i, p.getX(i) * (1 - v * .8)); c.push(1.2 - v * .95, .85 - v * .15, .2 + v * .2, (1 - side) * (1 - v) ** 1.2); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); return g;
}
const SOLID = { vertexColors: true, toneMapped: false, transparent: true, depthWrite: true, side: T.FrontSide };
function ultStars(ctx) {
  const { group, s, origin } = ctx, k0 = s.strength, T0 = s.duration + s.lead, R = s.radius, A = s.rain; s.duration = T0 + s.tail; group.rotation.y = 0;
  const ground = floor(ctx, 6, R * 1.12); ground.life.value = s.duration; const boom = (s.strikes - 1) * s.every + s.lead, way = fallWay(A.slant), n = graphics.high ? A.count : 14;
  const plan = Array.from({ length: n }, (_, i) => { const a = i * 2.4 + hash(i), r = R * Math.sqrt(hash(i + 50)) * .92, x = Math.sin(a) * r, z = Math.cos(a) * r; return { x, z, at: T0 * .92 * i / n + hash(i + 9) * .08, stays: i % 3 === 0 && r > 1.4 && solid(origin.x + x, origin.z + z), lean: new T.Quaternion().setFromAxisAngle(CAM, (hash(i + 5) - .5) * .5) }; });
  const arrows = batch(group, starArrow(), new T.Color(1, 1, 1), n, SOLID, 3.2), trails = batch(group, streak(), new T.Color(1, 1, 1).multiplyScalar(soft()), n, { vertexColors: true, side: T.DoubleSide, ...ADD }, 4), bits = batch(group, star(5), new T.Color(1.25, .8, .18), n * 5, { side: T.DoubleSide, toneMapped: false }, 5);
  return (_, t) => {
    ground.t.value = t; ground.cue.value = ease(t / .4) * (1 - sat((t - boom - .5) / 1)); ground.beat.value = t < boom ? 0 : t - boom; ground.power.value = k0;
    const leave = 1 - sat((t - s.duration + .45) / .4);
    arrows(1, (o, i) => { const P = plan[i], f = (t - P.at) / A.fall, h = A.height * (1 - Math.min(1, f)); o.position.set(P.x + way.up.x / way.up.y * h, h + .16, P.z + way.up.z / way.up.y * h); o.quaternion.copy(way.turn); if (f >= 1) { o.quaternion.premultiply(P.lean); const q = (t - P.at - A.fall) * 26; o.rotateZ(Math.sin(q) * .16 * Math.exp(-q * .14)); } o.scale.setScalar(f < 0 || (f >= 1 && !P.stays) ? 0 : A.size * (f >= 1 ? leave : 1)); });
    trails(k0, (o, i) => { const P = plan[i], f = (t - P.at) / A.fall, h = A.height * (1 - Math.min(1, f)), fade = f < 1 ? 1 : 1 - sat((f - 1) * 2.5); o.position.set(P.x + way.up.x / way.up.y * h, h + .3, P.z + way.up.z / way.up.y * h); o.quaternion.copy(way.turn); o.scale.set(f < 0 ? 0 : .42 * fade, f < 0 ? 0 : 3.4 * Math.min(1, f * 3) * fade, 1); });
    bits(k0, (o, j) => { const i = Math.floor(j / 5), P = plan[i], f = (t - P.at - A.fall) / .4, a = j * TAU / 5 + i, r = 1 * ease(f); o.position.set(P.x + Math.sin(a) * r, .25 + 2.2 * f * (1 - f), P.z + Math.cos(a) * r); o.rotation.set(-.93, 0, a + f * 5, 'YXZ'); o.scale.setScalar(f <= 0 || f >= 1 ? 0 : .17 * (1 - f * f)); });
  };
}
// One arrow for one enemy: it lands with the damage, a star of light opens and the arrow stays a moment.
function starArrowHit(ctx) {
  const { group, s } = ctx, k0 = s.strength, way = fallWay(s.slant); group.rotation.y = 0; let hit = false;
  const arrow = paint(group, starArrow(), new T.Color(1, 1, 1), SOLID), trail = paint(group, streak(), new T.Color(1, 1, 1).multiplyScalar(soft()), { vertexColors: true, side: T.DoubleSide, ...ADD }), pop = batch(group, star(5), new T.Color(1.3, .85, .2), 8, { side: T.DoubleSide, toneMapped: false }, 6);
  arrow.quaternion.copy(way.turn); trail.quaternion.copy(way.turn); trail.renderOrder = 4; arrow.scale.setScalar(s.size); arrow.renderOrder = 3.2;
  return (_, t) => {
    const f = t / s.fall, h = s.height * (1 - Math.min(1, f)), age = t - s.fall; if (age >= 0 && !hit) { hit = true; feel(ctx); }
    arrow.position.set(way.up.x / way.up.y * h, h + .5 * (1 - sat(f)) + .16, way.up.z / way.up.y * h); trail.position.copy(arrow.position); trail.visible = age < .12; trail.scale.set(.75, 5 * (1 - sat(age / .12)) + .01, 1); trail.material.opacity = k0; arrow.visible = age < .2;
    const b = sat(age / .4); pop(age < 0 || b >= 1 ? 0 : k0, (o, i, a) => { const r = 1.5 * ease(b); o.position.set(Math.sin(a) * r, .8 + 1.6 * b * (1 - b), Math.cos(a) * r); o.rotation.set(-.93, 0, a + b * 6, 'YXZ'); o.scale.setScalar(.27 * (1 - b * b)); });
  };
}
function starGiant(ctx) {
  const { group, s, texture } = ctx, k0 = s.strength, way = fallWay(s.slant), dim = soft(), pale = whites(.85); group.rotation.y = 0; let hit = false;
  const big = paint(group, facetStar({ heart: s.heart.map(v => v * pale), gold: s.color, deep: s.deep, ink: s.ink }), 0xffffff, SOLID), bits = batch(group, star(5), tint(s.edge), s.burst, { side: T.DoubleSide, toneMapped: false }, 5);
  const flame = surface(group, new T.PlaneGeometry(1, 1).translate(0, .5, 0), TAIL, { fade: { value: 0 }, ...colors({ main: s.color, hot: [1.3, .95, .35], dark: s.deep.map(v => v * .6) }) }, 4); flame.quaternion.copy(way.turn); big.renderOrder = 5.5;
  // the ring runs over the floor that ultStars has painted: ask for the same ground
  const under = landUnder(ctx.origin, s.radius * 1.12), front = wall(ctx, 0, { ...under, size: { value: s.radius * 1.12 } }); flame.material.addEventListener('dispose', () => under.land.value.dispose());
  const sun = new T.Sprite(new T.SpriteMaterial({ map: texture, color: tint(s.edge, .8 * dim), transparent: true, depthWrite: false, ...ADD })); group.add(sun);
  return (_, t) => {
    const f = t / s.lead, age = t - s.lead, h = s.height * (1 - sat(f) ** 1.6), sink = sat(age / .16); if (age >= 0 && !hit) { hit = true; feel(ctx); }
    big.visible = sink < 1; big.position.copy(way.up).multiplyScalar(h / way.up.y); big.position.y += .9; big.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), CAM); big.rotateZ(t * 4); big.scale.setScalar(s.size * (1 + sink * .5) * (1 - sink ** 3));
    flame.visible = sink < 1; flame.position.copy(big.position).addScaledVector(CAM, -.5); flame.scale.set(s.size * 2.5 * (1 - sink * .6), s.size * 5.6 * Math.min(1, f * 2.5) * (1 - sink), 1); flame.material.uniforms.t.value = t; flame.material.uniforms.fade.value = k0;
    front(s.radius * 1.05 * ease(age / .4), 2.2 * (1 - .5 * sat(age / .4)), age < 0 ? 0 : 1 - sat((age - .1) / .4), t);
    const b = sat(age / .95); bits(age < 0 || b >= 1 ? 0 : k0, (o, i, a) => { const r = s.radius * .85 * ease(b) * (.65 + .35 * hash(i)); o.position.set(Math.sin(a) * r, .3 + (1.4 + 1.8 * hash(i + 3)) * 4 * b * (1 - b), Math.cos(a) * r); o.rotation.set(-.93, 0, a + b * 8, 'YXZ'); o.scale.setScalar(.42 * (1 - b * b)); });
    sun.visible = age >= 0 && age < .3; sun.scale.setScalar(3 + 5 * sat(age / .18)); sun.position.set(0, .8, 0); sun.material.opacity = .7 * k0 * (1 - sat(age / .3));
  };
}

// ---------- 7. Army of the Dead ----------
function ultArmy(ctx) {
  const { group, s, texture } = ctx, k0 = s.strength, R = s.radius + .7; group.rotation.y = 0; feel(ctx); s.radius = R;
  const ground = floor(ctx, 7, R * 1.12), fire = wall(ctx, 1, ground);
  const ghosts = batch(group, new T.PlaneGeometry(1, 1.5), new T.Color(...s.spirit), s.spirits, { map: spiritSign(), side: T.DoubleSide, toneMapped: false }, 5), chips = batch(group, new T.OctahedronGeometry(), new T.Color(.16, .24, .2), s.chips, {}, 3), motes = dots(group, texture, 50, .36);
  const sun = new T.Sprite(new T.SpriteMaterial({ map: texture, color: tint([.6, 2, 1.1], soft()), transparent: true, depthWrite: false, ...ADD })); sun.position.set(0, .6, -1); group.add(sun);
  // bony arms claw their way out along the rim, sway, and are pulled down again; only where there is floor to break
  const rim = Array.from({ length: s.arms }, (_, i) => { for (let j = 0; j < 5; j++) { const a = (i + .5) * TAU / s.arms + (j % 2 ? -.2 : .2) * j, r = R * (.9 - .06 * j), x = Math.sin(a) * r, z = Math.cos(a) * r; if (solid(ctx.origin.x + x, ctx.origin.z + z)) return { x, z, face: (hash(i + 3) - .5) * 1.1, at: .28 + i * .1, size: 1 + .3 * hash(i + 6) }; } return null; });
  const arms = batch(group, boneArm(), new T.Color(1, 1, 1), s.arms, SOLID, 3.2);
  return (k, t) => {
    arms(t > .25 ? 1 : 0, (o, i) => { const A = rim[i]; if (!A) { o.scale.setScalar(0); return; } const up = ease((t - A.at) / .42), down = sat((t - s.duration + .75) / .5), reach = Math.sin(t * 5 + i * 2); o.position.set(A.x, (up - 1 - down * down) * 1.55 * A.size + .1 * reach * up, A.z); o.rotation.set(-.12 + .16 * reach, A.face + .25 * Math.sin(t * 3 + i), .2 * Math.sin(t * 3.7 + i * 1.7), 'YXZ'); o.scale.setScalar(up <= 0 || down >= 1 ? 0 : s.armSize * A.size); });
    ground.t.value = t; ground.cue.value = ease(t / .4); ground.power.value = k0; const on = sat(t / .25) * (1 - sat((t - 1.5) / .8)); fire(R * (.55 + .45 * ease(t / .35)), s.wall * (.6 + .4 * on), on, t);
    ghosts(k0 * .9, (o, i, a) => { const f = sat((t - .12 - i * .09) / 1.5), ang = a + f * 3.4, r = R * (.78 - .3 * f); o.position.set(Math.sin(ang) * r, .2 + 5 * ease(f * .8) * f, Math.cos(ang) * r); o.rotation.set(-.75, .25 * Math.sin(f * 7 + i), .3 * Math.sin(f * 6 + i * 2), 'YXZ'); o.scale.setScalar(f <= 0 || f >= 1 ? 0 : 1.35 * pulse(f) ** .55); });
    const c = sat(t / .9); chips(c < 1 ? k0 : 0, (o, i, a) => { const v = hash(i), r = R * (.35 + .6 * v) * ease(c * 1.3), h = (.8 + 2.2 * hash(i + 5)) * 4 * c * (1 - c); o.position.set(Math.sin(a + v) * r, h, Math.cos(a + v) * r); o.rotation.set(a + c * 8, a, c * 5); o.scale.set(s.chip, s.chip * (1 + v), s.chip).multiplyScalar(1 - c ** 4); });
    for (let i = 0; i < 50; i++) { const v = hash(i), f = frac(v + t * .55), r = R * Math.sqrt(hash(i + 2)), a = i * 2.4 + t * .5; motes.set(i, Math.sin(a) * r, .1 + f * 3, Math.cos(a) * r, [.4, 1.5, .8], k0 * pulse(f) * (1 - sat((k - .6) / .4)) * sat(t * 4)); } motes.done();
    sun.scale.setScalar(2.4 + 5 * sat(t / .2)); sun.material.opacity = .55 * k0 * (1 - sat(t / .26));
  };
}

export const ultimateFx = { ultDusk, ultGather, ultWarCry, ultStorm, stormStrike: c => strikes(c, false), stormColumn: c => strikes(c, true), ultNight, nightCut: c => cuts(c, false), nightEnd: c => cuts(c, true), ultBloom, ultStars, starArrow: starArrowHit, starGiant, ultArmy };
