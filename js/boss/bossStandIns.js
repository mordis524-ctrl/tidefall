// BOSS LOOKS: every visual a boss fight shows (ground warnings, spikes, icicles, the glacier, frozen block, gold shine...).
// Each call first plays the Animation Library look named in js/data/bossKits.js (ChatGPT's boss effects, js/fx/bossFx.js).
// If that look doesn't exist yet, it draws a simple stand-in here so the fight still reads clearly.
// Gameplay never depends on these: damage timing lives in the boss's own file. Looks only.
import { NEW } from '../data/newLooks.js';
import * as THREE from 'three';
import { ANIMATIONS } from '../data/animations.js';

const flat = g => g.rotateX(-Math.PI / 2);
const GEO = {
  disc: flat(new THREE.CircleGeometry(1, 48)),
  ring: flat(new THREE.RingGeometry(.93, 1, 64)),
  thinRing: flat(new THREE.RingGeometry(.975, 1, 96)),
  plane: flat(new THREE.PlaneGeometry(1, 1)).translate(0, 0, .5),   // starts at the origin, runs along +z
  spike: new THREE.ConeGeometry(.34, 2.3, 6).translate(0, 1.15, 0),
  icicle: new THREE.ConeGeometry(.3, 1.8, 6).rotateX(Math.PI).translate(0, .9, 0),
  chunk: new THREE.DodecahedronGeometry(1, 0),
  block: new THREE.IcosahedronGeometry(1, 0),
  glacier: new THREE.DodecahedronGeometry(1, 0),
  crust: flat(new THREE.RingGeometry(1, 60, 96, 1)),
};
const col = c => Array.isArray(c) ? new THREE.Color(c[0], c[1], c[2]) : new THREE.Color(c);
const basic = (c, opacity = 1, extra = {}) => new THREE.MeshBasicMaterial({ color: col(c), transparent: true, opacity,
  depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...extra });
const ice = (opacity = .75) => new THREE.MeshStandardMaterial({ color: '#bfe8ff', emissive: '#4fb6ff', emissiveIntensity: .55,
  roughness: .15, metalness: 0, transparent: true, opacity, flatShading: true });

// lifted(x, z) = how high a raised stone stands there. SPEED: asked for up to 8,000 corners of a warning, and the floor itself is slow to ask
// floorY = the floor under raised stones (js/world.js `raised`), for looks played with { ground: true }
export function bossLooks({ scene, groundY, floorY = groundY, lifted = null, play, burst, ringFx, sfx, glowTex, colors, lights }) {
  const items = [];
  const has = id => !!id && ANIMATIONS.some(a => a.id === id);
  // Play the library look if it exists. Returns true when it did.
  function lib(id, x, z, o = {}) {
    if (!has(id)) return false;
    play(id, { origin: new THREE.Vector3(x, o.ground ? floorY(x, z) : groundY(x, z), z), facing: o.facing || 0, actor: o.actor, level: o.level || 1, overrides: o.overrides || {} });
    return true;
  }
  // Falling looks (icicleBurst, glacierDrop) land `fall` of the way through their duration: start them that much early.
  const lead = id => { const a = ANIMATIONS.find(x => x.id === id)?.settings; return a?.fall ? a.fall * a.duration : .35; };
  function add(obj, life, upd, onEnd) {
    if (obj) scene.add(obj);
    const it = { obj, life, t: 0, upd, onEnd, gone: false, remove() { it.t = it.life; } };
    items.push(it); return it;
  }
  function dispose(obj) {
    if (!obj) return; scene.remove(obj);
    obj.traverse(o => { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); } });
  }
  function update(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.t += dt; const k = Math.min(1, it.t / it.life);
      it.upd?.(k, it.t, dt);
      if (k >= 1) { items.splice(i, 1); it.onEnd?.(); dispose(it.obj); }
    }
  }
  function clear() { for (const it of items) dispose(it.obj); items.length = 0; mood.clear(); }
  const danger = colors?.danger || [.5, 1.6, 3.2], edgeC = colors?.edge || [2.4, 2.7, 3.2], safeC = colors?.safe || [2.6, 2.1, .9];
  const atGround = (o, x, z, lift = .06) => { o.position.set(x, groundY(x, z) + lift, z); return o; };

  // A warning that reaches over a raised stone (js/world.js `raised`) lies on top of it there. {} where the floor is flat.
  function draped(x, z, reach, ang = 0, mid = 0) {
    if (floorY === groundY) return {}; const c = Math.cos(ang), s = Math.sin(ang), up = (lx, lz) => { const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c; return lifted ? lifted(wx, wz) : groundY(wx, wz) - floorY(wx, wz); };
    let any = false; for (let i = 0; i < 40 && !any; i++) { const a = i * 2.4, r = reach * Math.sqrt((i + .5) / 40); any = up(Math.sin(a) * r, mid + Math.cos(a) * r) > .03; }
    return any ? { ground: true, drape: up } : {};
  }
  // ---- ground warnings: circle, line (a lane of the given width and length), filling up over `time` ----
  function warnCircle(id, x, z, r, time, level) {
    const on = draped(x, z, r + .5); if (lib(id, x, z, { level, ground: on.ground, overrides: { shape: 'circle', radius: r, duration: time, ...(on.drape && { drape: on.drape }) } })) return add(null, time);
    const g = atGround(new THREE.Group(), x, z);
    const under = new THREE.Mesh(GEO.disc, basic('#0b1430', .35)); under.scale.setScalar(r);
    const fill = new THREE.Mesh(GEO.disc, basic(danger, .3)); const rim = new THREE.Mesh(GEO.ring, basic(edgeC, .9)); rim.scale.setScalar(r);
    fill.position.y = rim.position.y = .01; g.add(under, fill, rim);
    return add(g, time, (k, t) => { fill.scale.setScalar(Math.max(.01, r * k)); fill.material.opacity = .25 + .3 * k; rim.material.opacity = .5 + .35 * Math.abs(Math.sin(t * 14)); });
  }
  function warnLine(id, x, z, ang, len, width, time, level) {
    const on = draped(x, z, len / 2, ang, len / 2); if (lib(id, x, z, { facing: ang, level, ground: on.ground, overrides: { shape: 'line', length: len, width, duration: time, ...(on.drape && { drape: on.drape }) } })) return add(null, time);
    const g = atGround(new THREE.Group(), x, z); g.rotation.y = ang;
    const under = new THREE.Mesh(GEO.plane, basic('#0b1430', .35)); under.scale.set(width, 1, len);
    const fill = new THREE.Mesh(GEO.plane, basic(danger, .5)); fill.position.y = .01;
    const edges = [-1, 1].map(s => { const m = new THREE.Mesh(GEO.plane, basic(edgeC, .8)); m.scale.set(.07, 1, len); m.position.set(s * width / 2, .02, 0); return m; });
    g.add(under, fill, ...edges);
    return add(g, time, (k, t) => { fill.scale.set(width * .96, 1, Math.max(.01, len * k)); edges.forEach(m => m.material.opacity = .5 + .35 * Math.abs(Math.sin(t * 14))); });
  }

  // ---- Spike Trail ----
  function creep(id, x, z, ang, len, time) {
    if (lib(id, x, z, { facing: ang, overrides: { length: len, duration: time } })) return;
    const g = atGround(new THREE.Group(), x, z, .08); g.rotation.y = ang;
    const m = new THREE.Mesh(GEO.plane, basic([.55, .95, 1.5], .6, { blending: THREE.AdditiveBlending })); m.scale.set(.35, 1, .01); g.add(m);
    add(g, time + .6, (k, t) => { const p = Math.min(1, t / time); m.scale.z = Math.max(.01, len * p); m.material.opacity = .65 * (t < time ? 1 : 1 - (t - time) / .6); });
  }
  function spike(id, x, z, level) {
    sfx('iceSpike');
    if (lib(id, x, z, { level })) return;
    const m = atGround(new THREE.Mesh(GEO.spike, ice(.8)), x, z, -.1); m.rotation.y = Math.random() * 6; m.rotation.z = (Math.random() - .5) * .3;
    add(m, .85, (k, t) => {
      const up = Math.min(1, t / .09), down = t > .55 ? (t - .55) / .3 : 0;
      m.scale.set(1 - down * .6, Math.max(.01, up * (1 - down)), 1 - down * .6);
    }, () => burst(x, .9, z, col([1.4, 2.2, 3]), 8));
  }

  // ---- Hammer Slam ----
  function runes(id, actor, time, level, anchor) {
    if (lib(id, actor.position.x, actor.position.z, { actor, level, overrides: anchor ? { duration: time, anchor } : { duration: time } })) return;
    const g = new THREE.Group(); const marks = [];
    for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col([1.2, 2.2, 3.2]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(.7); g.add(s); marks.push(s); }
    add(g, time, (k, t) => {
      g.position.set(actor.position.x, actor.position.y + 2.6, actor.position.z);
      marks.forEach((s, i) => { const a = t * 3 + i / 6 * Math.PI * 2; s.position.set(Math.cos(a) * 1.7, Math.sin(t * 4 + i) * .3, Math.sin(a) * 1.7); s.material.opacity = .4 + .6 * k; });
    });
  }
  function crack(id, x, z, r, level) {
    sfx('iceCrack');
    if (lib(id, x, z, { level, overrides: { radius: r } })) return;
    ringFx(x, z, .5, r, col([1.6, 2.4, 3.2]), .5);
    ringFx(x, z, .3, r * 1.25, col([2.2, 2.5, 3]), .7, .3);
    burst(x, .5, z, col([2, 2.4, 3]), 30);
    const g = atGround(new THREE.Group(), x, z, .05);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(GEO.plane, basic([1.6, 2.4, 3.2], .95)); m.rotation.y = i / 9 * Math.PI * 2 + Math.random() * .4; m.scale.set(.12, 1, .01); g.add(m); }
    add(g, 1.1, k => g.children.forEach((m, i) => { m.scale.z = r * (.6 + .4 * ((i * 37) % 10) / 10) * Math.min(1, k * 6); m.material.opacity = .95 * (1 - k); }));
  }
  function mistRing(id, x, z, speed, maxR, width, level) {
    sfx('frostMist');
    const life = maxR / speed;
    if (lib(id, x, z, { level, overrides: { speed, maxRadius: maxR } })) return;
    const g = atGround(new THREE.Group(), x, z, .05);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.4, 64, 1, true).translate(0, .7, 0), basic([.45, .7, 1], .45, { blending: THREE.AdditiveBlending }));
    const foot = new THREE.Mesh(GEO.ring, basic([.9, 1.3, 1.8], .8)); g.add(wall, foot);
    add(g, life, (k, t) => { const r = Math.max(.5, t * speed); wall.scale.set(r, 1, r); foot.scale.setScalar(r); wall.material.opacity = .45 * (1 - k * .6); foot.material.opacity = .8 * (1 - k * .5); },
      () => wall.geometry.dispose());
  }

  // ---- Icefall ----
  function icicle(ids, x, z, r, time, level) {
    if (!lib(ids.mark, x, z, { level, overrides: { radius: r, duration: time } })) {
      const g = atGround(new THREE.Group(), x, z);
      const shadow = new THREE.Mesh(GEO.disc, basic('#0a1028', .5)); const rim = new THREE.Mesh(GEO.ring, basic(edgeC, .95)); rim.scale.setScalar(r); rim.position.y = .01;
      g.add(shadow, rim);
      add(g, time, (k, t) => { shadow.scale.setScalar(Math.max(.01, r * k)); shadow.material.opacity = .25 + .4 * k; rim.material.opacity = .5 + .5 * Math.abs(Math.sin(t * 16)); });
    }
    // the icicle itself falls in during the last 0.35 s, then bursts
    const fall = has(ids.burst) ? lead(ids.burst) : .35;
    if (has(ids.burst)) add(null, Math.max(.01, time - fall), null, () => lib(ids.burst, x, z, { level }));
    else {
      const m = new THREE.Mesh(GEO.icicle, ice(.85));
      add(m, time, (k, t) => { const f = Math.max(0, (t - (time - fall)) / fall); m.visible = f > 0; m.position.set(x, groundY(x, z) + 14 * (1 - f), z); },
        () => { burst(x, .4, z, col([1.6, 2.3, 3]), 16); ringFx(x, z, .3, r * 1.1, col([1.8, 2.4, 3]), .4); });
    }
    add(null, Math.max(.01, time - .36), null, () => sfx('icicle'));
  }
  function chunk(id, x, z, r, life, level) {
    if (has(id)) { lib(id, x, z, { level, overrides: { duration: life, radius: r } }); return add(null, life); }
    const m = atGround(new THREE.Mesh(GEO.chunk, ice(.88)), x, z, r * .45); m.rotation.set(Math.random(), Math.random() * 6, Math.random());
    return add(m, life, k => { const s = r * (k > .8 ? 1 - (k - .8) / .2 * .7 : 1); m.scale.set(s, s * .8, s); m.material.emissiveIntensity = .4 + .3 * Math.sin(k * 30); });
  }

  // ---- Avalanche ----
  function glacier(ids, x, z, r, time, level) {
    if (ids.warn) warnCircle(ids.warn,x,z,r,time,level);  // GRAPHICS: optional local marker for other glaciers
    const fall = has(ids.glacier) ? lead(ids.glacier) : .45;
    if (has(ids.glacier)) { add(null, Math.max(.01, time - fall), null, () => lib(ids.glacier, x, z, { level })); return; }
    const m = new THREE.Mesh(GEO.glacier, ice(.85)); const S = [2.3, 1.9, 2.3]; m.scale.set(...S);
    add(m, time + .75, (k, t) => {
      const f = Math.min(1, Math.max(0, (t - (time - fall)) / fall)); m.visible = f > 0;
      m.position.set(x, groundY(x, z) + 1 + 18 * (1 - f), z); m.rotation.y = t * .3;
      if (t > time + .35) { const s = Math.max(.01, 1 - (t - time - .35) / .4); m.scale.set(S[0] * s, S[1] * s, S[2] * s); }
    }, () => burst(x, 2, z, col([1.6, 2.3, 3]), 30));
    add(null, time, null, () => { ringFx(x, z, 1, 22, col([1.6, 2.3, 3.2]), .9); ringFx(x, z, 1, 14, col([2.4, 2.6, 3]), .6, .4); burst(x, 1, z, col([2, 2.4, 3]), 40); });
  }
  function safeCircle(id, x, z, r, time, level) {
    if (lib(id, x, z, { level, overrides: { radius: r, duration: time } })) return;
    const g = atGround(new THREE.Group(), x, z, .07);
    const fill = new THREE.Mesh(GEO.disc, basic(safeC, .28)); fill.scale.setScalar(r);
    const rim = new THREE.Mesh(GEO.ring, basic(safeC, .95)); rim.scale.setScalar(r); rim.position.y = .01;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 3, 40, 1, true).translate(0, 1.5, 0), basic(safeC, .07, { blending: THREE.AdditiveBlending })); beam.scale.set(r, 1, r);
    g.add(fill, rim, beam);
    add(g, time + .3, (k, t) => { rim.material.opacity = .7 + .3 * Math.sin(t * 6); beam.material.opacity = .06 + .03 * Math.sin(t * 4); }, () => beam.geometry.dispose());
  }
  function frozen(id, actor, life) {
    sfx('freeze'); if (NEW.statusLooks) return;   // STATUS: the ice comes with the status (js/status/pieces.js)
    if (lib(id, actor.position.x, actor.position.z, { actor, overrides: { duration: life } })) return;
    const m = new THREE.Mesh(GEO.block, ice(.55)); m.scale.set(.9, 1.3, .9);
    add(m, life, (k, t) => { m.position.set(actor.position.x, actor.position.y + 1, actor.position.z); m.rotation.y = .4; },
      () => { sfx('shatter'); burst(actor.position.x, 1, actor.position.z, col([1.8, 2.4, 3]), 18); });
  }

  // ---- shared on every boss: gold free-hits shine and dizzy stars ----
  function shine(id, actor, life) {
    sfx('freeHits');
    if (lib(id, actor.position.x, actor.position.z, { actor, overrides: { duration: life } })) return add(null, life);
    const g = new THREE.Group(); const motes = [];
    const halo = new THREE.Mesh(GEO.ring, basic([2.8, 2.1, .7], .8)); halo.scale.setScalar(2.4); g.add(halo);
    for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col([2.8, 2.1, .7]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(.45); g.add(s); motes.push(s); }
    return add(g, life, (k, t) => {
      g.position.set(actor.position.x, actor.position.y + .08, actor.position.z);
      halo.material.opacity = (.45 + .35 * Math.sin(t * 7)) * (k > .85 ? (1 - k) / .15 : 1);
      motes.forEach((s, i) => { const a = i / 10 * Math.PI * 2 + t * 1.2; const y = ((t * .9 + i * .37) % 1); s.position.set(Math.cos(a) * 1.9, .4 + y * 4, Math.sin(a) * 1.9); s.material.opacity = (1 - y) * .9; });
    });
  }
  function dizzy(id, actor, life) {
    if (NEW.statusLooks) return;   // STATUS: whoever is stunned (e.stun) sees stars, bosses too
    if (lib(id, actor.position.x, actor.position.z, { actor, overrides: { duration: life } })) return;
    const g = new THREE.Group(); const stars = [];
    for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col([2.8, 2.5, 1.4]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(.5); g.add(s); stars.push(s); }
    add(g, life, (k, t) => { g.position.set(actor.position.x, actor.position.y + 5.4, actor.position.z); stars.forEach((s, i) => { const a = t * 4 + i / 5 * Math.PI * 2; s.position.set(Math.cos(a) * 1.1, Math.sin(a * 2) * .15, Math.sin(a) * 1.1); }); });
  }

  // ---- phase 3 blizzard crust: a ring from `inner` outward ----
  function crust(id) {
    let inner = 30, cx = 0, cz = 0, replay = 0, done = false;
    if (has(id)) {
      // one long look that reads the live radius every frame; replayed before it runs out
      const anchor = { get position() { return { x: cx, y: groundY(cx, cz), z: cz }; }, get done() { return done; } };
      return {
        set(x, z, r, dt) { cx = x; cz = z; inner = r; replay -= dt;
          if (replay <= 0) { replay = 58; lib(id, x, z, { actor: anchor, overrides: { innerRadius: () => inner, radius: 32, duration: 60 } }); } },
        remove() { done = true; },
      };
    }
    const m = new THREE.Mesh(GEO.crust, basic([1.7, 2.1, 2.6], 0)); scene.add(m);
    const edge = new THREE.Mesh(GEO.thinRing, basic([2.6, 2.8, 3.2], 0)); scene.add(edge);
    return {
      set(x, z, r, dt, alpha = 1) {
        const y = groundY(x, z) + .09; m.position.set(x, y, z); edge.position.set(x, y + .01, z);
        m.scale.set(r, 1, r); edge.scale.setScalar(r);
        m.material.opacity = .42 * alpha; edge.material.opacity = (.6 + .3 * Math.sin(performance.now() / 160)) * alpha;
      },
      remove() { dispose(m); dispose(edge); },
    };
  }

  // ---- arena mood: dims the arena lights toward a color (Icefall: soft blue dim, Avalanche: dark blue).
  // Ground warnings and safe circles ignore lighting, so they stay bright while the world darkens.
  const mood = (() => {
    let anim = null, base = null; const tint = new THREE.Color();
    const save = () => { if (!base && lights) base = { hemi: lights.hemi.intensity, sun: lights.sun.intensity, hc: lights.hemi.color.clone(), sc: lights.sun.color.clone() }; };
    const apply = v => { if (!base) return; lights.hemi.intensity = base.hemi * (1 - .55 * v); lights.sun.intensity = base.sun * (1 - .75 * v);
      lights.hemi.color.copy(base.hc).lerp(tint, v * .6); lights.sun.color.copy(base.sc).lerp(tint, v * .5); };
    return {
      play(id, color, strength, fadeIn, hold, fadeOut) {
        if (lib(id, 0, 0, { overrides: { color, strength, fadeIn, hold, fadeOut } })) return;
        save(); tint.setRGB(color[0], color[1], color[2]); anim = { t: 0, strength, fadeIn, hold, fadeOut };
      },
      update(dt) {
        if (!anim) return; anim.t += dt; const a = anim, t = a.t;
        const v = t < a.fadeIn ? t / a.fadeIn : t < a.fadeIn + a.hold ? 1 : Math.max(0, 1 - (t - a.fadeIn - a.hold) / a.fadeOut);
        apply(v * a.strength); if (t > a.fadeIn + a.hold + a.fadeOut) { apply(0); anim = null; }
      },
      clear() { anim = null; apply(0); },
    };
  })();

  return { has, play: lib, draped, update: dt => { update(dt); mood.update(dt); }, clear, add, warnCircle, warnLine, creep, spike, runes, crack, mistRing, icicle, chunk, glacier, safeCircle, frozen, shine, dizzy, crust, mood };
}
