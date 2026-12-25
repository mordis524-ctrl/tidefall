// AURAS: looping cosmetic looks around the hero (js/data/auras.js). Kept small and soft so they read from the
// overhead game camera without hiding the hero or enemy attacks. Colors stay under ~1.4 per channel so the bloom
// glows them instead of washing them white.
// Each draw works two ways:
//  - Animation Library preview (combatFx play): finite duration, fades in and out over k.
//  - Worn aura (js/looks/auras.js): settings.loop = true, runs forever on t (seconds) and fades in once.
// Every mesh belongs to the group, so the normal teardown frees it.
import { larks } from './orrenPaint.js';
import * as T from 'three';
import { paint, batch, tint, frac, pulse, star } from './bossFx.js';
import { glassPlane } from './vesperGlass.js';

const tau = 2 * Math.PI;
// overall strength: a worn aura fades in over its first second; a library preview fades in and out
const strength = (s, k, t) => s.loop ? Math.min(1, t * 1.2) : Math.min(1, k * 8, (1 - k) * 5);

// A petal: a soft teardrop, pale at the base and colored at the tip (vertex colors).
function petalGeo(base, tip) {
  const sh = new T.Shape();
  sh.moveTo(0, 0); sh.bezierCurveTo(.55, .25, .45, .8, 0, 1); sh.bezierCurveTo(-.45, .8, -.55, .25, 0, 0);
  const g = new T.ShapeGeometry(sh, 6).translate(0, -.5, 0);
  const p = g.attributes.position, c = [], col = new T.Color();
  for (let i = 0; i < p.count; i++) { col.copy(base).lerp(tip, Math.min(1, p.getY(i) + .5)); c.push(col.r, col.g, col.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
}

// ---------- Petal Drift: blossom petals ride a lazy spiral breeze up around the hero, with gold pollen glints ----------
function auraPetals({ group, s, texture }) {
  const petals = batch(group, petalGeo(tint(s.edge), tint(s.color, s.glow)), 0xffffff, s.count, { vertexColors: true, side: T.DoubleSide });
  const pollen = batch(group, new T.PlaneGeometry(1, 1), tint(s.sparkle, s.glow), s.sparkles,
    { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  return (k, t) => {
    const a = strength(s, k, t);
    petals(a * s.opacity, (o, i) => {
      const seed = frac(i * .618), life = frac(seed + t * s.speed / s.height * .9);   // 0 at the ground, 1 at the top
      const ang = i * 2.399 + t * s.speed * (.8 + .4 * seed) + life * 1.6;
      const r = s.radius * (.55 + .45 * seed + .2 * Math.sin(t * 1.3 + i));
      o.position.set(Math.sin(ang) * r, .15 + life * s.height, Math.cos(ang) * r);
      o.rotation.set(t * (1.1 + seed) + i, ang + Math.sin(t * 2 + i) * .8, Math.sin(t * 1.7 + i * 3) * 1.2);
      o.scale.setScalar(s.size * pulse(Math.min(1, life * 1.15)) * (.75 + .5 * frac(i * .37)));
    });
    pollen(a * .8, (o, i) => {
      const seed = frac(i * .414), life = frac(seed + t * .22);
      const ang = i * 1.7 - t * .5, r = s.radius * (.4 + .6 * frac(i * .29));
      o.position.set(Math.sin(ang) * r, .4 + life * s.height * .8, Math.cos(ang) * r);
      o.rotation.set(-1.1, 0, 0);
      o.scale.setScalar(s.sparkleSize * pulse(life) * (.6 + .4 * Math.sin(t * 6 + i * 2)));
    });
  };
}

// Rune glyphs drawn once into a small canvas atlas: a staff line with a few branches each (Elder-futhark-like).
let runeAtlas = null;
function runes(n) {
  if (runeAtlas) return runeAtlas;
  const cell = 64, cv = document.createElement('canvas'); cv.width = cell * n; cv.height = cell;
  const g = cv.getContext('2d'); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  const shapes = [   // [x1,y1,x2,y2] strokes in a 0..1 cell
    [[.5, .12, .5, .88], [.5, .3, .78, .14], [.5, .5, .78, .34]],
    [[.36, .12, .36, .88], [.36, .14, .7, .34], [.7, .34, .36, .52], [.36, .52, .7, .88]],
    [[.5, .12, .5, .88], [.24, .3, .5, .5], [.76, .3, .5, .5]],
    [[.3, .12, .3, .88], [.7, .12, .7, .88], [.3, .3, .7, .6], [.7, .3, .3, .6]],
    [[.5, .12, .5, .88], [.5, .45, .26, .2], [.5, .45, .74, .2], [.5, .62, .26, .86], [.5, .62, .74, .86]],
    [[.5, .1, .76, .36], [.76, .36, .5, .62], [.5, .62, .24, .36], [.24, .36, .5, .1], [.3, .9, .5, .62], [.7, .9, .5, .62]],
  ];
  for (let i = 0; i < n; i++) {
    for (const [w, a] of [[9, .35], [4, 1]]) {   // soft halo stroke, then the crisp line
      g.lineWidth = w; g.globalAlpha = a; g.beginPath();
      for (const [x1, y1, x2, y2] of shapes[i % shapes.length]) { g.moveTo((i + x1) * cell, y1 * cell); g.lineTo((i + x2) * cell, y2 * cell); }
      g.stroke();
    }
  }
  runeAtlas = new T.CanvasTexture(cv); runeAtlas.colorSpace = T.SRGBColorSpace;
  return runeAtlas;
}

// ---------- Rune Orbit: glowing runes circle the waist, with a thin turning rune ring at the feet ----------
function auraRunes({ group, s, texture }) {
  const atlas = runes(6), glyphs = [];
  for (let i = 0; i < s.count; i++) {
    const geo = new T.PlaneGeometry(1, 1), uv = geo.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + i % 6) / 6);
    const m = paint(group, geo, tint(s.color, s.glow), { map: atlas, blending: T.AdditiveBlending, side: T.DoubleSide });
    glyphs.push(m);
  }
  const ringGeo = new T.RingGeometry(s.ringRadius - s.ringWidth / 2, s.ringRadius + s.ringWidth / 2, 72).rotateX(-Math.PI / 2);
  const ring = paint(group, ringGeo, tint(s.edge, s.glow), { blending: T.AdditiveBlending, side: T.DoubleSide });
  ring.position.y = .04;
  const ticks = batch(group, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), tint(s.edge, s.glow), s.ticks,
    { blending: T.AdditiveBlending, side: T.DoubleSide });
  const motes = batch(group, new T.PlaneGeometry(1, 1), tint(s.color, s.glow), s.motes, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  return (k, t) => {
    const a = strength(s, k, t);
    glyphs.forEach((m, i) => {
      const ang = i * tau / s.count + t * s.speed;
      m.position.set(Math.sin(ang) * s.radius, s.height + Math.sin(t * 1.6 + i * 1.3) * .08, Math.cos(ang) * s.radius);
      m.rotation.set(0, ang + Math.PI / 2, 0);
      m.rotateX(-.55);   // tip the faces up toward the overhead camera
      m.scale.setScalar(s.size * (.9 + .1 * Math.sin(t * 3 + i)));
      m.material.opacity = a * s.opacity * (.7 + .3 * Math.sin(t * 2.3 + i * 2));
    });
    ring.material.opacity = a * .32;
    ticks(a * .5, (o, i) => {
      const ang = i * tau / s.ticks - t * s.speed * .6;
      o.position.set(Math.sin(ang) * s.ringRadius, .05, Math.cos(ang) * s.ringRadius);
      o.rotation.set(0, ang, 0);
      o.scale.set(s.ringWidth * 1.4, 1, i % 3 ? .08 : .2);
    });
    motes(a * .7, (o, i) => {
      const life = frac(i * .37 + t * .35), ang = i * 2.1 + t * s.speed;
      const r = s.radius * (.7 + .2 * frac(i * .53));
      o.position.set(Math.sin(ang) * r, .1 + life * s.height * 1.3, Math.cos(ang) * r);
      o.rotation.set(-1.1, 0, 0);
      o.scale.setScalar(.12 * pulse(life));
    });
  };
}

// ---------- Frost Breath: cold mist curls around the feet, snow sparkles twinkle and rise, a faint frost halo ----------
function auraFrost({ group, s, texture }) {
  const halo = paint(group, new T.CircleGeometry(s.radius * 1.15, 48).rotateX(-Math.PI / 2), tint(s.edge, s.glow * .5),
    { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  halo.position.y = .03;
  const mist = batch(group, new T.PlaneGeometry(1, 1), tint(s.color, s.glow), s.puffs, { map: texture, side: T.DoubleSide });
  const flakes = batch(group, star(4), tint(s.edge, s.glow), s.count, { blending: T.AdditiveBlending, side: T.DoubleSide });
  const breath = batch(group, new T.PlaneGeometry(1, 1), tint(s.color, s.glow), 4, { map: texture, side: T.DoubleSide });
  return (k, t) => {
    const a = strength(s, k, t);
    halo.material.opacity = a * (.14 + .04 * Math.sin(t * 1.4));
    mist(a * s.opacity, (o, i) => {
      const seed = frac(i * .618), life = frac(seed + t * .16);
      const ang = i * 2.4 + t * s.speed * (1 + seed * .5);
      const r = s.radius * (.5 + .55 * life);
      o.position.set(Math.sin(ang) * r, .12 + life * .45, Math.cos(ang) * r);
      o.rotation.set(-1.2, 0, ang);
      o.scale.setScalar(s.puffSize * (.5 + .8 * life) * pulse(life));
    });
    flakes(a * .9, (o, i) => {
      const seed = frac(i * .382), life = frac(seed + t * .2);
      const ang = i * 1.9 - t * .4, r = s.radius * (.35 + .65 * frac(i * .71));
      o.position.set(Math.sin(ang) * r, .1 + life * s.height, Math.cos(ang) * r);
      o.rotation.set(-1.1, 0, t * 2 + i);
      o.scale.setScalar(s.size * pulse(life) * (.5 + .5 * Math.max(0, Math.sin(t * 5 + i * 2.7))));
    });
    // little puffs of cold breath in front of the face every few seconds
    breath(a * .35, (o, i) => {
      const life = frac(t / s.breathEvery + i * .08);
      const show = life < .35 ? life / .35 : 0;
      o.position.set(0, s.breathHeight + show * .15, .25 + show * .35);
      o.rotation.set(-.7, 0, i);
      o.scale.setScalar(show > 0 ? .18 + show * .35 * (1 + i * .2) : 0);
    });
  };
}

// ---------- Homeward Wings: two leaves of stained glass, folded on the hero's back, that open on a dodge ----------
function auraWings({ group, s, texture }) {
  const w = s.width, h = s.tall, wings = [-1, 1].map(side => {
    const hinge = new T.Group(), m = glassPlane(w, h, `vec4 d=door(vec2(p.x+${(w / 2).toFixed(3)},p.y),${w.toFixed(3)},${h.toFixed(3)},t); c=d.rgb*(.92+.55*lit); c+=g_light*lit*.30; a=d.a*k;`, { lit: { value: 0 } }, { order: 4 });
    m.position.x = w / 2; hinge.add(m); hinge.scale.x = side; hinge.position.set(side * .07, s.height, -s.back); group.add(hinge); return { hinge, m, side };
  }), dust = batch(group, new T.PlaneGeometry(1, 1), tint(s.edge), s.motes, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  let open = 0, hold = 0, was = 0;
  return (k, t, dodging) => {
    const dt = Math.min(.05, Math.max(0, t - was)); was = t; if (!s.loop) dodging = t % 2.4 > 1.5; if (dodging) hold = .32; hold = Math.max(0, hold - dt); const want = hold > 0 ? 1 : 0; open += (want - open) * Math.min(1, dt * (want ? 22 : 5)); const on = strength(s, k, t), breath = .05 * Math.sin(t * 1.9);
    for (const { hinge, m, side } of wings) { hinge.rotation.y = side * (1.12 - .92 * open + breath) ; hinge.rotation.z = side * -(.10 + .42 * open); hinge.scale.set(side * (.72 + .62 * open), .80 + .46 * open, 1); const q = m.material.uniforms; q.k.value = on; q.t.value = t; q.lit.value = open; }
    dust(on * open, (o, i, a) => { const u = frac(t * .9 + i * .37); o.position.set(Math.sin(a * 3) * (.5 + .5 * u), .5 + 1.3 * frac(i * .618) + u * .3, -.4 - .7 * u); o.rotation.set(-.9, 0, 0); o.scale.setScalar(.16 * (1 - u)); });
  };
}

// THE DAWN CHORUS (js/data/duskGuardian.js): larks of light that circle you, each at its own pace. A dodge scatters them, then they come home
function auraLarks({ group, s }) {
  const m = larks(s.count, `float w=seat.x*6.2832+t*(1.1+.5*seat.y), r=${s.radius.toFixed(2)}*(.8+.45*seat.z)*(1.+open*1.6); at=vec3(sin(w)*r,${s.height.toFixed(2)}+(seat.w-.5)*1.1+.12*sin(t*2.3+seat.z*6.)+open*.7,cos(w)*r); dir=vec3(cos(w)+open*sin(w),.12*cos(t*2.3+seat.z*6.)+open*.4,-sin(w)+open*cos(w)); size=(.26+.10*seat.w)*on;`, { open: { value: 0 }, on: { value: 1 } }); group.add(m); let open = 0, hold = 0, was = 0;
  return (k, t, dodging) => { const dt = Math.min(.05, Math.max(0, t - was)); was = t; if (!s.loop) dodging = t % 2.4 > 1.7; if (dodging) hold = .3; hold = Math.max(0, hold - dt); open += ((hold > 0 ? 1 : 0) - open) * Math.min(1, dt * (hold > 0 ? 16 : 2.6)); const u = m.material.uniforms; u.t.value = t; u.open.value = open; u.on.value = strength(s, k, t); };
}
export const auraFx = { auraLarks, auraWings, auraPetals, auraRunes, auraFrost };
