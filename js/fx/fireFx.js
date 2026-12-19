// THE FORGE TYRANT'S LOOKS: orange and molten gold. Built on the shared boss helpers (js/fx/bossFx.js).
// Magma Lob, meteors and splashes reuse the Captain's cannonball and blast drawings in fire colors (js/data/animations.js).
// Local +Z is the aim direction. Numbers live in each look's settings.
import * as T from 'three';
import { paint, batch, halo, rim, tint, sat, ease, pulse, frac, envelope } from './bossFx.js';

// ---------- Flame Sweep: a fan of fire roaring out of the boss along local +Z, sweeping across s.span ----------
function flameSweep(ctx) {
  const { group, s, texture } = ctx;
  const flames = batch(group, new T.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5), tint(s.color, s.glow), s.count);
  const cores = batch(group, new T.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5), tint(s.edge, s.glow), Math.ceil(s.count / 2));
  const embers = batch(group, new T.PlaneGeometry(), tint(s.edge, s.glow * 1.3), s.embers, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  const smoke = batch(group, new T.PlaneGeometry(), tint(s.shadow, 1), s.puffs, { map: texture, side: T.DoubleSide });
  const light = halo(ctx, s.color);
  // scorched fan on the ground
  const fan = paint(group, new T.CircleGeometry(1, 40, Math.PI / 2 - s.span / 2, s.span).rotateX(-Math.PI / 2).rotateY(Math.PI), tint(s.color, s.glow * .5),
    { blending: T.AdditiveBlending, side: T.DoubleSide });
  fan.position.y = .14;
  return (k, t) => {
    const reach = s.radius * ease(sat(k / .35)), alpha = envelope(k);
    light(s.radius * 1.4, .8, alpha * .9, s.radius * .45);
    fan.scale.setScalar(Math.max(.01, reach)); fan.material.opacity = .45 * alpha;
    const sweep = (k - .5) * s.span * .25;
    const place = (o, i, n, len, w) => {
      const u = (i + .5) / n, a = (u - .5) * s.span + sweep + .08 * Math.sin(t * 20 + i);
      const flick = .75 + .25 * Math.sin(t * 31 + i * 7);
      o.position.set(0, .7 + .3 * Math.sin(i * 3), 0);
      o.rotation.set(-.08, a, 0, 'YXZ');
      o.scale.set(w * flick, w * flick, reach * len * flick);
    };
    flames(alpha, (o, i) => place(o, i, s.count, 1, s.thickness));
    cores(alpha, (o, i) => place(o, i, Math.ceil(s.count / 2), .6, s.thickness * .55));
    embers(alpha, (o, i) => {
      const a = (frac(i * .618) - .5) * s.span, f = frac(i * .37 + t * 1.6), r = reach * f;
      o.position.set(Math.sin(a) * r, .5 + f * 2.2, Math.cos(a) * r); o.rotation.set(-.9, 0, i);
      o.scale.setScalar(s.size * (1 - f));
    });
    smoke(alpha * .5, (o, i) => {
      const a = (frac(i * .41) - .5) * s.span, f = frac(i * .23 + t * .7), r = reach * (.4 + .6 * f);
      o.position.set(Math.sin(a) * r, 1.4 + f * 2.5, Math.cos(a) * r); o.rotation.set(-.6, 0, i + t);
      o.scale.setScalar(s.puffSize * (.6 + f));
    });
  };
}

// ---------- Magma puddle: a glowing molten pool that bubbles and burns, then crusts over ----------
function magmaPuddle(ctx) {
  const { group, s, texture } = ctx;
  const geo = new T.CircleGeometry(1, 28);
  const pos = geo.attributes.position, colors = [], c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getY(i)), wob = 1 + .14 * Math.sin(Math.atan2(pos.getY(i), pos.getX(i)) * 5);
    pos.setXY(i, pos.getX(i) * wob, pos.getY(i) * wob);
    c.copy(tint(s.edge, s.glow)).lerp(tint(s.color, s.glow), sat(r * 1.3)).lerp(tint(s.shadow, 1), sat((r - .75) / .25));
    colors.push(c.r, c.g, c.b);
  }
  geo.rotateX(-Math.PI / 2); geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const pool = paint(group, geo, 0xffffff, { vertexColors: true });
  pool.position.y = .13;
  const crust = rim(ctx, s.radius, .15, s.shadow);
  const bubbles = batch(group, new T.SphereGeometry(1, 8, 6), tint(s.edge, s.glow), s.count);
  const flames = batch(group, new T.ConeGeometry(1, 1, 5).translate(0, .5, 0), tint(s.color, s.glow), s.flames);
  const light = halo(ctx);
  const glowSprites = batch(group, new T.PlaneGeometry(), tint(s.color, s.glow), 6, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  return (k, t) => {
    const grow = ease(sat(k / .08)), cool = sat((k - .78) / .22), heat = 1 - cool;
    pool.scale.setScalar(s.radius * grow); pool.material.opacity = .95 * (1 - cool * .6);
    pool.material.color.setScalar(.35 + .65 * heat);
    crust(s.radius * grow * 1.02, .8);
    light(s.radius * 2.6, .2, .75 * heat);
    bubbles(heat, (o, i) => {
      const f = frac(i * .37 + t * (.6 + frac(i * .53))), a = i * 2.4, r = s.radius * .7 * frac(i * .618);
      o.position.set(Math.sin(a) * r, .14, Math.cos(a) * r); o.scale.setScalar(s.size * pulse(f));
    });
    flames(heat, (o, i, a) => {
      const f = frac(i * .29 + t * 1.3), r = s.radius * (.3 + .5 * frac(i * .41));
      o.position.set(Math.sin(a) * r, .1, Math.cos(a) * r); o.rotation.set(0, a, 0);
      o.scale.set(.14, s.flameHeight * pulse(f), .14);
    });
    glowSprites(heat * .5, (o, i, a) => { o.position.set(Math.sin(a) * s.radius * .4, .4, Math.cos(a) * s.radius * .4); o.rotation.x = -1.2; o.scale.setScalar(s.radius * 1.1); });
  };
}

// ---------- Steam burst: hot steam venting upward (overheat, steam vents) ----------
function steamBurst(ctx) {
  const { group, s, texture } = ctx;
  const puffs = batch(group, new T.PlaneGeometry(), tint(s.color, s.glow), s.count, { map: texture, side: T.DoubleSide });
  const ring = rim(ctx, s.radius), light = halo(ctx, s.edge);
  return (k, t) => {
    ring(s.radius * (.4 + ease(k)), 1 - k);
    light(s.radius * 2, .3, .6 * (1 - k));
    puffs(1 - k * k, (o, i, a) => {
      const f = frac(i * .37 + k * 1.5), r = s.radius * (.2 + .6 * frac(i * .618)) * (1 + f);
      o.position.set(Math.sin(a) * r, s.height * f, Math.cos(a) * r);
      o.rotation.set(-.6, 0, i + t);
      o.scale.setScalar(s.size * (.6 + 1.4 * f));
    });
  };
}

export const fireFx = { flameSweep, magmaPuddle, steamBurst };
