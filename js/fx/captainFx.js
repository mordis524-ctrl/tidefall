// THE DROWNED CAPTAIN'S LOOKS: sea green and lantern gold. Built on the shared boss helpers in js/fx/bossFx.js,
// so they match the Ice Giant's style. Every number lives in the look's settings (js/data/animations.js).
// Local +Z is the aim direction (the play() facing turns it). Everything belongs to the effect group, so the normal
// combatFx teardown frees it.
import * as T from 'three';
import { paint, batch, halo, rim, spray, mist, star, tint, sat, ease, pulse, frac, envelope } from './bossFx.js';

const tau = 2 * Math.PI;

// ---------- Tide Surge: a wall of water rolling along local +Z, from 0 to s.travel ----------
// The wall is a curling sheet (deep green at the foot, turquoise body, white crest), foam on top,
// spray off the front and a wet sheen left behind it.
function tideWave(ctx) {
  const { group, s, texture } = ctx;
  const nx = 72, ny = 10;
  const geo = new T.PlaneGeometry(s.width, 1, nx, ny);
  const pos = geo.attributes.position, base = pos.array.slice(), colors = [];
  const deep = tint(s.shadow), body = tint(s.color, s.glow), foam = tint(s.edge, s.glow), c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const v = base[i * 3 + 1] + .5;                     // 0 at the foot, 1 at the crest
    c.copy(deep).lerp(body, sat(v * 1.6)).lerp(foam, sat((v - .72) / .28) ** 1.5);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const sheet = paint(group, geo, 0xffffff, { vertexColors: true, side: T.DoubleSide, opacity: s.opacity });
  const crest = batch(group, star(), foam, s.count, { side: T.DoubleSide });
  const spume = batch(group, new T.PlaneGeometry(), tint(s.mistColor, s.glow), s.puffs, { map: texture, side: T.DoubleSide });
  const sheen = paint(group, new T.PlaneGeometry(s.width, 1).rotateX(-Math.PI / 2).translate(0, 0, -.5), tint(s.color, s.glow * .6),
    { blending: T.AdditiveBlending, side: T.DoubleSide });
  sheen.position.y = .09;
  return (k, t) => {
    const z = s.travel * k, alpha = envelope(k);
    const h = s.height * (.75 + .25 * Math.min(1, k * 5));
    // curl the sheet: the higher a vertex, the further forward it leans, with a rolling ripple along the wall
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], v = base[i * 3 + 1] + .5;
      const roll = .22 * Math.sin(x * .45 + t * 5.5) + .12 * Math.sin(x * 1.3 - t * 7);
      pos.array[i * 3 + 1] = v * h * (1 + roll * .5);
      pos.array[i * 3 + 2] = z + s.curl * v * v * h + roll * .35 * v;
    }
    pos.needsUpdate = true;
    sheet.material.opacity = s.opacity * alpha;
    crest(alpha, (o, i) => {
      const x = (frac(i * .618) - .5) * s.width, f = frac(i * .37 + t * 1.4);
      o.position.set(x, h * (1.02 + .35 * pulse(f)), z + s.curl * h + .3 + f * .9);
      o.rotation.set(-.9, 0, i + t * 3);
      o.scale.setScalar(s.size * pulse(f) * (1 + .6 * frac(i * .29)));
    });
    spume(alpha * .55, (o, i) => {
      const x = (frac(i * .41) - .5) * s.width, f = frac(i * .23 + t * .8);
      o.position.set(x, .3 + h * .55 * f, z + s.curl * h * .6 + .6 + f * 1.6);
      o.rotation.set(-.7, 0, i + t);
      o.scale.setScalar(s.puffSize * (.6 + .8 * f));
    });
    sheen.position.z = z; sheen.scale.z = Math.min(z, s.trail);
    sheen.material.opacity = .35 * alpha;
  };
}

// ---------- Ghost Ship: a phantom galleon rising out of the water, broadside toward local -Z ----------
// Its length runs along local X. Cannon flashes fire at s.fireTimes (seconds since the look started).
function hullShape(L, H) {
  const p = new T.Shape();
  p.moveTo(-L * .5, H * .55); p.quadraticCurveTo(-L * .46, -H * .15, -L * .3, -H * .5);
  p.lineTo(L * .32, -H * .5); p.quadraticCurveTo(L * .52, -H * .1, L * .56, H * .75);
  p.lineTo(L * .4, H * .6); p.lineTo(-L * .32, H * .6); p.lineTo(-L * .38, H * .95); p.lineTo(-L * .5, H * .95);
  p.closePath(); return p;
}
function sailShape(w, h, rag) {
  const p = new T.Shape();
  p.moveTo(-w / 2, 0); p.quadraticCurveTo(0, h * .08, w / 2, 0); p.lineTo(w * .46, -h);
  for (let i = 1; i < 7; i++) p.lineTo(w * .46 - i * w * .92 / 7, -h + (i % 2 ? rag : rag * .2));
  p.lineTo(-w * .46, -h); p.closePath(); return p;
}
function ghostShip(ctx) {
  const { group, s, texture } = ctx;
  const L = s.length, H = s.hullHeight, B = s.beam;
  const ship = new T.Group(); group.add(ship);
  const hullGeo = new T.ExtrudeGeometry(hullShape(L, H), { depth: B, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -B / 2);
  const hull = paint(ship, hullGeo, tint(s.shadow, 1).lerp(tint(s.color), .35), { side: T.DoubleSide, opacity: .7 });
  const edges = new T.LineSegments(new T.EdgesGeometry(hullGeo, 25), new T.LineBasicMaterial({ color: tint(s.color, s.glow * 1.3), transparent: true, depthWrite: false }));
  ship.add(edges);
  // ribs: glowing planks along the side facing the courtyard
  const ribs = batch(ship, new T.BoxGeometry(1, 1, 1), tint(s.color, s.glow), 9);
  const masts = [], sails = [];
  for (const [mx, mh] of [[-L * .26, s.mastHeight * .82], [L * .02, s.mastHeight], [L * .3, s.mastHeight * .78]]) {
    const m = paint(ship, new T.CylinderGeometry(.13, .2, mh, 6).translate(0, mh / 2, 0), tint(s.shadow, 1), { opacity: .8 });
    m.position.set(mx, H * .55, 0); masts.push(m);
    for (const [sy, sw] of [[mh * .95, L * .2], [mh * .6, L * .26]]) {
      const sail = paint(ship, new T.ShapeGeometry(sailShape(sw, mh * .3, mh * .07)), tint(s.sail, s.glow), { side: T.DoubleSide, opacity: .3, blending: T.AdditiveBlending });
      sail.position.set(mx, H * .55 + sy, .25); sails.push(sail);
    }
  }
  const glow = halo(ctx, s.color);
  // lanterns at bow and stern, gold
  const lamps = batch(ship, new T.PlaneGeometry(), tint(s.lantern, s.glow * 1.4), 3, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  // gun ports along the courtyard side (local -Z), flashing when they fire
  const ports = s.ports;
  const flashes = batch(ship, new T.PlaneGeometry(), tint(s.lantern, s.glow), ports, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  const smoke = batch(group, new T.PlaneGeometry(), tint(s.mistColor, s.glow), s.puffs, { map: texture, side: T.DoubleSide });
  const wisps = batch(ship, new T.PlaneGeometry(), tint(s.color, s.glow * 1.3), 16, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  const fires = (s.fireTimes || []).slice();
  return (k, t) => {
    const up = ease(sat(k / s.riseAt)), down = sat((k - s.sinkAt) / (1 - s.sinkAt));
    const sink = down * down;
    ship.position.set(0, -s.depthBelow * (1 - up) - s.depthBelow * sink + s.float + .25 * Math.sin(t * 1.3), 0);
    ship.rotation.set(.04 * Math.sin(t * .9), 0, .05 * Math.sin(t * 1.1) + .18 * sink);
    const a = Math.min(up, 1 - sink);
    hull.material.opacity = .72 * a; edges.material.opacity = .95 * a;
    masts.forEach(m => m.material.opacity = .75 * a);
    sails.forEach((sl, i) => { sl.material.opacity = .3 * a * (.8 + .2 * Math.sin(t * 2 + i)); sl.scale.x = 1 + .05 * Math.sin(t * 1.7 + i); });
    glow(L * .7, H, .3 * a);
    ribs(a * .8, (o, i) => { const x = (i / 8 - .5) * L * .74; o.position.set(x, H * .05, -B / 2 - .02); o.scale.set(.12, H * .9, .05); });
    lamps(a, (o, i) => { o.position.set([-L * .48, L * .5, L * .02][i], H * 1.15 + (i === 2 ? s.mastHeight * .5 : 0), 0); o.scale.setScalar(1.3 + .2 * Math.sin(t * 6 + i)); });
    // the most recent salvo's flash, fading over 0.35 s; ports fire left to right
    let since = 99; for (const ft of fires) if (t >= ft) since = Math.min(since, t - ft);
    flashes(since < .45 ? 1 - since / .45 : 0, (o, i) => {
      const x = (i / (ports - 1) - .5) * L * .7, lag = i * .03;
      const f = sat((since - lag) / .35);
      o.position.set(x, H * .1, -B / 2 - .6 - f * 1.4);
      o.scale.setScalar(f < 1 ? 1.4 + 2.2 * pulse(f) : .01);
    });
    smoke(a * .6, (o, i) => {
      const x = (frac(i * .618) - .5) * L * .8, f = frac(i * .31 + t * .35);
      o.position.set(x, ship.position.y + H * (.2 + f * 1.4), -B / 2 - 1 - f * 2.2);
      o.rotation.set(-.5, 0, i + t * .4);
      o.scale.setScalar(s.puffSize * (.5 + f) * (since < 1.2 ? 1.3 : .8));
    });
    wisps(a, (o, i) => {
      const f = frac(i * .37 + t * .6), x = (frac(i * .618) - .5) * L * .9;
      o.position.set(x, H * .6 + f * 2.5, (frac(i * .29) - .5) * B);
      o.scale.setScalar(.9 * pulse(f));
    });
  };
}

// ---------- Cannonball in flight: arcs from s.from (world point) to this look's origin over its duration ----------
function cannonShot(ctx) {
  const { group, s, origin, texture } = ctx;
  const from = new T.Vector3(s.from?.x ?? origin.x, s.from?.y ?? 4, s.from?.z ?? origin.z + 12).sub(origin);
  const ball = paint(group, new T.SphereGeometry(s.radius, 14, 10), tint(s.shadow, 1), { opacity: 1 });
  const fire = paint(group, new T.PlaneGeometry(), tint(s.color, s.glow * 1.4), { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  const trail = batch(group, new T.PlaneGeometry(), tint(s.color, s.glow), s.count, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  const at = k => new T.Vector3(from.x * (1 - k), from.y * (1 - k) + s.arc * 4 * k * (1 - k), from.z * (1 - k));
  return k => {
    const p = at(k);
    ball.position.copy(p); fire.position.copy(p); fire.rotation.x = -.9;
    fire.scale.setScalar(s.radius * 5 * (.85 + .15 * Math.sin(k * 60)));
    trail(1 - k * .3, (o, i) => {
      const back = sat(k - (i + 1) * .028), q = at(back);
      o.position.copy(q); o.rotation.set(-.9, 0, i);
      o.scale.setScalar(s.radius * 3.2 * (1 - i / s.count));
    });
  };
}

// ---------- Cannon blast: gold flash, green ghost fire, smoke and stone chips ----------
function cannonBlast(ctx) {
  const { s, shake, group, texture } = ctx;
  shake(s.shake, s.shakeDuration);
  const light = halo(ctx, s.lantern), ring = rim(ctx, s.radius), chips = spray(ctx);
  const flames = batch(group, new T.ConeGeometry(1, 1, 6).translate(0, .5, 0), tint(s.color, s.glow), s.flames);
  const smoke = mist({ ...ctx, s: { ...s, puffs: s.puffs } });
  const scorch = paint(group, new T.CircleGeometry(1, 32).rotateX(-Math.PI / 2), tint(s.shadow, 1), { opacity: .5 });
  scorch.position.y = .12;
  return (k, t) => {
    const burst = ease(sat(k / .35));
    light(s.radius * 3.2 * (1 + burst), .3, 1.4 * (1 - sat(k / .4)));
    ring(s.radius * (.3 + 1.1 * burst), 1 - k);
    chips(sat(k / .8));
    flames(1 - k, (o, i, a) => {
      const r = s.radius * .55 * burst * (.6 + .4 * frac(i * .37));
      o.position.set(r * Math.sin(a), 0, r * Math.cos(a));
      o.rotation.set(.35 * burst, a, 0, 'YXZ');
      const h = s.flameHeight * pulse(sat(k * 1.6)) * (.6 + .5 * frac(i * .53));
      o.scale.set(.32, h, .32);
    });
    smoke(s.radius * (.5 + ease(k)), s.lift * ease(k), t, pulse(k));
    scorch.scale.setScalar(s.radius * .8); scorch.material.opacity = .5 * (1 - k * k);
  };
}

// ---------- Tide splash: a sailor climbing out of a tide pool ----------
function tideSplash(ctx) {
  const { group, s } = ctx;
  const geo = new T.CylinderGeometry(1, 1.3, 1, 28, 6, true).translate(0, .5, 0);
  const pos = geo.attributes.position, colors = [], c = new T.Color();
  for (let i = 0; i < pos.count; i++) { const v = pos.getY(i); c.copy(tint(s.color, s.glow)).lerp(tint(s.edge, s.glow), v ** 2); colors.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const column = paint(group, geo, 0xffffff, { vertexColors: true, side: T.DoubleSide, blending: T.AdditiveBlending });
  const ring = rim(ctx, s.radius), drops = spray(ctx), light = halo(ctx);
  return k => {
    const up = pulse(sat(k / .7));
    column.scale.set(s.radius * (.55 + .3 * k), s.height * up, s.radius * (.55 + .3 * k));
    column.material.opacity = .55 * (1 - k);
    ring(s.radius * (.4 + 1.2 * ease(k)), 1 - k);
    drops(k);
    light(s.radius * 3, .2, .7 * (1 - k));
  };
}

export const captainFx = { tideWave, ghostShip, cannonShot, cannonBlast, tideSplash };
