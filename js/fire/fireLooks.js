// FIRE LOOKS: moving fire for the Ember Depths enemies and the Forge Tyrant (rendering only, no game rules).
//  - Flames, embers, sparks and fireballs are particles in ONE shared Points cloud (one draw call for every enemy).
//  - "Hot" texels (bright orange/yellow lava cracks painted in a model's texture) get their own glow map that pulses.
// Each enemy's look is data: `fire` on its entry in js/data/enemies.js:
//   fire: { hot: { color, lo, hi, speed },             // pulsing glow on the painted lava (lo..hi strength)
//           emit: [ { kind: 'flame'|'embers'|'drip', bone?, at: [x, y, z], rate?, size?, spread? , when? } ],
//           fireball: { bone, at, size } }              // a fireball forms in the hand while the enemy aims (ranged)
//   bone: part of a bone name ('Head', 'Spine2', 'RightHand'); at: meters from the bone (or from the model's feet), in
//   the enemy's facing (x right, y up, z forward). when: 'move' | 'still' | 'always' (default 'always').
// createFireLooks(scene) -> { attach(e), update(dt, time, enemies), burst(x, y, z, n, kind) }
import { dots } from '../graphics/dots.js';   // PHOTO
import * as THREE from 'three';
import { crowd } from '../graphics/actors.js';   // HERO MARK
import { MODELS } from '../models.js';

const MAX = 2400;
// particle presets: life (s), rise speed (m/s), size (m) start->end, color start->end (HDR, the game blooms), jitter
const KIND = {
  flame: { life: [.32, .55], up: [1.3, 2.1], size: [.46, .08], c0: [2.6, 1.35, .32], c1: [1.9, .32, .05], jit: .22, drag: 1.5 },
  embers: { life: [.9, 1.8], up: [.6, 1.3], size: [.07, .02], c0: [3.4, 1.7, .4], c1: [1.6, .3, .05], jit: .5, drag: .3 },
  drip: { life: [.35, .6], up: [-1.2, -.4], size: [.08, .03], c0: [3.4, 1.9, .5], c1: [1.8, .35, .05], jit: .35, drag: .2, grav: -6 },
  sparks: { life: [.35, .7], up: [2.5, 5], size: [.1, .03], c0: [3.6, 2.4, .9], c1: [2.2, .5, .1], jit: 3.2, drag: .6, grav: -9 },
  fireball: { life: [.18, .3], up: [.2, .6], size: [.5, .14], c0: [3.6, 2.6, 1], c1: [2.6, .7, .12], jit: .12, drag: 2 },
  // NEW LOOKS: trails of the water ball, the icicle and the rose glass dart (js/fx/enemyShots.js)
  water: { life: [.25, .5], up: [-.2, .8], size: [.2, .05], c0: [.45, 1.5, 2.2], c1: [.05, .4, 1], jit: .35, drag: .6, grav: -5 },
  frost: { life: [.3, .6], up: [-.1, .3], size: [.17, .03], c0: [1.2, 1.8, 2.4], c1: [.25, .55, 1.3], jit: .2, drag: 1.5 },
  rose: { life: [.25, .5], up: [0, .4], size: [.17, .03], c0: [2.4, .8, 1.3], c1: [1.1, .12, .5], jit: .2, drag: 1.5 },
};
const RATE = { flame: 30, embers: 6, drip: 9, fireball: 60 };

export function createFireLooks(scene) {
  const pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3), size = new Float32Array(MAX), alpha = new Float32Array(MAX);
  const P = Array.from({ length: MAX }, () => ({ on: false }));
  let head = 0;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uScale: { value: 1 }, dots, actorCrowd: crowd },
    vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA;
      uniform float uScale, dots; uniform vec4 actorCrowd;
      void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.);
        if (actorCrowd.w > .01) {   // HERO MARK: in a pile, flames never cover the hero, and a heap of them doesn't turn into one white cloud
          float off = length((mv.xy * actorCrowd.z / min(-.1, mv.z) - actorCrowd.xy) * vec2(1., .8)), all = length(mv.xyz - actorCrowd.xyz);
          vA *= mix(1., (mv.z > actorCrowd.z - .5 ? .06 + .94 * smoothstep(.55, 1.5, off) : .3 + .7 * smoothstep(.4, 1.3, off)) * (.5 + .5 * smoothstep(1.5, 4., all)), actorCrowd.w); }
        gl_PointSize = dots * size * uScale / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ vec2 p = gl_PointCoord * 2. - 1.; p.y = -p.y;
        // a soft teardrop: rounder at the bottom, pointed at the top
        float w = 1. - smoothstep(-.6, 1., p.y) * .55; float d = length(vec2(p.x / max(.25, w), p.y));
        float a = smoothstep(1., .15, d) * vA; if (a < .01) discard;
        gl_FragColor = vec4(vC * a, a); }`,
  });
  const cloud = new THREE.Points(geo, mat);
  cloud.frustumCulled = false; cloud.renderOrder = 5; scene.add(cloud);
  const R = (a, b) => a + Math.random() * (b - a);
  function spawn(kind, x, y, z, vx = 0, vz = 0, mul = 1) {
    const k = KIND[kind], p = P[head]; head = (head + 1) % MAX;
    p.on = true; p.k = k; p.t = 0; p.life = R(k.life[0], k.life[1]); p.x = x; p.y = y; p.z = z;
    p.vx = vx + R(-k.jit, k.jit); p.vy = R(k.up[0], k.up[1]); p.vz = vz + R(-k.jit, k.jit); p.mul = mul;
  }

  // ---- hot texels: a glow map with only the bright lava colors, shared by every copy of a model ----
  const hotCache = new Map();
  function hotMaterial(mat, key, hot) {
    const id = key + '|' + mat.uuid;
    if (hotCache.has(id)) return hotCache.get(id);
    let out = mat;
    const img = mat.map?.image;
    if (img && img.width) {
      const W = Math.min(512, img.width), H = Math.min(512, img.height), c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        const r = a[i], gg = a[i + 1], b = a[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        const sat = mx ? (mx - mn) / mx : 0;
        // hot = bright, saturated orange/yellow (red clearly above blue)
        const k = Math.max(0, Math.min(1, (r - 150) / 70)) * Math.max(0, Math.min(1, (sat - .35) / .3)) * (r > b + 60 ? 1 : 0);
        a[i] = 255 * k; a[i + 1] = 255 * k * Math.min(1, gg / Math.max(1, r) + .15); a[i + 2] = 40 * k; a[i + 3] = 255;
      }
      g.putImageData(d, 0, 0);
      const t = new THREE.CanvasTexture(c); t.flipY = mat.map.flipY; t.colorSpace = THREE.NoColorSpace;
      out = mat.clone();   // keeps the model's own soft self-light (emissiveMap = map) and adds the lava glow on top
      const u = { uHot: { value: t }, uHotCol: { value: new THREE.Color(hot.color || '#ff8a2a') }, uHotAmt: { value: 1 } };
      out.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uHot; uniform vec3 uHotCol; uniform float uHotAmt;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += texture2D(uHot, vMapUv).r * uHotCol * uHotAmt;');
      };
      out.customProgramCacheKey = () => 'fireHot';
      out.userData.hot = hot; out.userData.hotU = u;
    }
    hotCache.set(id, out); return out;
  }
  const hotMats = new Set();

  const tmp = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3();
  function boneOf(body, name) {
    if (!name) return null;
    if (name === '@body') return body;                                  // the model itself (code-moved enemies)
    if (name === '@weapon') return weaponTip(body);                       // the head of the held weapon (null while it loads)
    let b = null; body.traverse(o => { if (!b && (o.isBone || o.type === 'Bone') && o.name.toLowerCase().endsWith(name.toLowerCase())) b = o; });
    return b;
  }

  // the far end of the held weapon (a hammer's head): a marker made once, when the weapon model has loaded
  const box = new THREE.Box3(), inv = new THREE.Matrix4(), corner = new THREE.Vector3();
  function weaponTip(body) {
    let pivot = null; body.traverse(o => { if (!pivot && o.userData?.weapon && !o.userData.armor) pivot = o; });
    if (!pivot) return null;
    if (pivot.userData.tip) return pivot.userData.tip;
    let mesh = null; pivot.traverse(o => { if (!mesh && o.isMesh && !o.userData.ol) mesh = o; });
    if (!mesh) return null;
    body.updateMatrixWorld(true); inv.copy(pivot.matrixWorld).invert();
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const b = mesh.geometry.boundingBox, local = new THREE.Box3();
    for (let i = 0; i < 8; i++) { corner.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv); local.expandByPoint(corner); }
    const size = local.getSize(new THREE.Vector3()), c = local.getCenter(new THREE.Vector3());
    const ax = size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z';
    c[ax] = Math.abs(local.max[ax]) > Math.abs(local.min[ax]) ? local.max[ax] - size[ax] * .1 : local.min[ax] + size[ax] * .1;
    const tip = new THREE.Object3D(); tip.position.copy(c); pivot.add(tip); pivot.userData.tip = tip;
    return tip;
  }
  // anchor point in world space: a bone (or the model's feet) + an offset in the enemy's facing
  function anchor(e, em, out) {
    const g = e.g;
    if (em.boneObj) em.boneObj.getWorldPosition(out); else out.copy(g.position);
    const ry = g.rotation.y; fwd.set(Math.sin(ry), 0, Math.cos(ry)); right.set(Math.cos(ry), 0, -Math.sin(ry));
    const s = g.scale.x || 1, [ax, ay, az] = em.at || [0, 0, 0];
    out.addScaledVector(right, ax * s).addScaledVector(fwd, az * s); out.y += ay * s;
    return out;
  }

  const live = new Set(), trails = [];
  return {
    // set up one enemy's fire (call once, after its model exists)
    attach(e) {
      const F = e.def?.fire, body = e.mdl?.body;
      if (!F || !body || e.fire) return;
      const key = e.def.model;
      if (F.hot) body.traverse(o => {
        if (!o.isMesh || o.userData.ol || !o.material?.map || o.material.userData.hotU) return;   // SPEED: a reused body already glows
        o.material = hotMaterial(o.material, key, F.hot); if (o.material.userData.hotU) hotMats.add(o.material);
      });
      e.fire = { emit: (F.emit || []).map(em => ({ ...em, boneObj: boneOf(body, em.bone), acc: Math.random() })), body,
        ball: F.fireball ? { ...F.fireball, boneObj: boneOf(body, F.fireball.bone), acc: 0 } : null, swingPrev: 0 };
      live.add(e);
    },
    // a moving object trailing fire (a thrown fireball) until it leaves the scene
    follow(obj, kind = 'flame', rate = 70, size = .8) { trails.push({ obj, kind, rate, size, acc: 0 }); },
    // a burst of sparks (slams, hits)
    burst(x, y, z, n = 18, kind = 'sparks') { for (let i = 0; i < n; i++) spawn(kind, x, y, z); },
    update(dt, time, enemies) {
      // pulse the lava glow (shared per model; a gentle flicker on top of a slow breath)
      for (const m of hotMats) { const h = m.userData.hot; const s = h.speed ?? 2;
        m.userData.hotU.uHotAmt.value = (h.lo ?? .6) + ((h.hi ?? 1.6) - (h.lo ?? .6)) * (.5 + .35 * Math.sin(time * s) + .15 * Math.sin(time * s * 3.7 + 1.3)); }
      for (const e of live) {
        if (!e.g.parent || e.dead) { live.delete(e); continue; }
        const f = e.fire, scale = e.g.scale.x || 1;
        if (scale < .3) continue;   // still popping in
        for (const em of f.emit) if (em.bone && !em.boneObj) em.boneObj = boneOf(f.body, em.bone);   // e.g. a weapon still loading
        // a landed boss hit asks for sparks at the weapon head (js/fire/tyrantMotion.js sets e.fireBurst)
        if (e.fireBurst) { const tip = weaponTip(f.body); (tip || e.g).getWorldPosition(tmp);
          for (let n = 0; n < e.fireBurst; n++) this.burst(tmp.x, Math.max(e.g.position.y + .15, tmp.y), tmp.z, e.def.fire.sparksOnHit || 24); e.fireBurst = 0; }
        for (const em of f.emit) {
          if (em.bone && !em.boneObj) continue;
          const when = em.when || 'always';
          if ((when === 'move' && !e.mv) || (when === 'still' && e.mv)) continue;
          em.acc += dt * (em.rate ?? RATE[em.kind] ?? 10);
          if (em.acc < 1) continue;
          anchor(e, em, tmp);
          const sp = (em.spread ?? .12) * scale;
          while (em.acc >= 1) { em.acc -= 1; spawn(em.kind, tmp.x + R(-sp, sp), tmp.y + R(-sp, sp) * .5, tmp.z + R(-sp, sp), 0, 0, (em.size ?? 1) * scale); }
        }
        // ranged: a fireball grows in the hand while it aims
        if (f.ball && e.aim > 0) {
          f.ball.acc += dt * RATE.fireball;
          anchor(e, f.ball, tmp);
          const grow = Math.min(1, (1 - Math.max(0, e.aim) / (e.aimMax || 1)) + .25);
          while (f.ball.acc >= 1) { f.ball.acc -= 1; spawn('fireball', tmp.x, tmp.y, tmp.z, 0, 0, (f.ball.size ?? 1) * grow * scale); }
        }
        // heavy hits throw sparks off the ground in front
        const sw = e.swing || 0;
        if (e.def.fire.sparksOnHit && sw > f.swingPrev + .1) {
          const ry = e.g.rotation.y, r = (e.def.reach || 1.5) * .8;
          this.burst(e.g.position.x + Math.sin(ry) * r, e.g.position.y + .2, e.g.position.z + Math.cos(ry) * r, e.def.fire.sparksOnHit);
        }
        f.swingPrev = sw;
      }
      for (let i = trails.length - 1; i >= 0; i--) { const tr = trails[i];
        if (!tr.obj.parent) { trails.splice(i, 1); continue; }
        tr.acc += dt * tr.rate; tr.obj.getWorldPosition(tmp);
        while (tr.acc >= 1) { tr.acc -= 1; spawn(tr.kind, tmp.x, tmp.y, tmp.z, 0, 0, tr.size); } }
      // move and fade every particle, then write the buffers
      for (let i = 0; i < MAX; i++) {
        const p = P[i];
        if (!p.on) { alpha[i] = 0; size[i] = 0; continue; }
        p.t += dt; const u = p.t / p.life;
        if (u >= 1) { p.on = false; alpha[i] = 0; size[i] = 0; continue; }
        const k = p.k, dr = Math.max(0, 1 - k.drag * dt);
        p.vx *= dr; p.vz *= dr; p.vy = p.vy * (k.grav ? 1 : dr) + (k.grav || 0) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
        for (let c = 0; c < 3; c++) col[i * 3 + c] = k.c0[c] + (k.c1[c] - k.c0[c]) * u;
        size[i] = (k.size[0] + (k.size[1] - k.size[0]) * u) * p.mul;
        alpha[i] = Math.min(1, u * 8) * (1 - u * u);
      }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.size.needsUpdate = geo.attributes.alpha.needsUpdate = true;
      mat.uniforms.uScale.value = (window.innerHeight || 800) * 1.2;   // about the game camera's pixels per metre at 1 m
    },
    clear() { for (const p of P) p.on = false; head = 0; for (const e of live) for (const em of e.fire.emit) em.acc = .5; },   // SCENE VIEWER: no flame left over
    dispose() { scene.remove(cloud); geo.dispose(); mat.dispose(); },
  };
}
