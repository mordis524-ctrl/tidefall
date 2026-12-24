// RARES: looks only (no game rules). Colors and sizes come from RARE_LOOK in js/data/rares.js.
// A rare reads apart from an elite by: a tinted body that slowly breathes light, a glowing edge, a soft light column
// rising out of it (seen across the room), a pool of light under it, a pink name tag and health bar.
// An elite has: a flat colored outline, a backlight, a gold name tag with its trait words.
import * as THREE from 'three';
import { RARE_LOOK as L } from '../data/rares.js';

const col = c => new THREE.Color(c);

// ---------- the tinted, glowing body ----------
// Each rare gets its own copies of its materials (they pulse on their own). The copy keeps the model's look shaders
// (recolor, glow, fire, edge light) by calling the original's onBeforeCompile, then adds a soft edge light.
function rareMaterial(orig, U) {
  const ud = orig.userData; orig.userData = {};   // clone() deep-copies userData through JSON: keep it by reference instead
  const m = orig.clone(); orig.userData = ud; m.userData = { ...ud };
  const prev = orig.onBeforeCompile, key = orig.customProgramCacheKey();
  m.customProgramCacheKey = () => key + '|rare';
  m.onBeforeCompile = (sh, r) => {
    prev.call(orig, sh, r);
    Object.assign(sh.uniforms, { rareRim: U.rimCol, rareRimK: U.rimK, rareBody: U.body, rareTint: U.tint });
    // The tint runs after the model's own recolor (js/fx/enemyGlow.js), so it shows on recolored models too:
    // the body color times the texture's brightness, keeping its light and dark detail.
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rareRim,rareBody;uniform float rareRimK,rareTint;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  {float rl=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(diffuseColor.rgb,rareBody*min(rl*2.0,1.2),rareTint);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  {float rf=pow(1.0-clamp(abs(dot(normalize(vViewPosition),normal)),0.0,1.0),2.2);totalEmissiveRadiance+=rareRim*rf*rareRimK;}`);
  };
  const e = m.emissive, lum = (e.r + e.g + e.b) / 3;   // the model's own soft self-light, moved toward the rare color at the same brightness
  const base = e.clone().lerp(U.body.value.clone().multiplyScalar(lum), L.tint);
  m.needsUpdate = true;
  return { m, base };
}
export function tintBody(e) {
  const b = col(L.body), mx = Math.max(b.r, b.g, b.b, 1e-3);
  const U = { rimCol: { value: col(L.color) }, rimK: { value: L.rim[0] }, body: { value: b.multiplyScalar(1 / mx) }, tint: { value: L.tint } }, mats = [];
  e.g.traverse(o => {
    if (!o.isMesh || o.userData.ol || o.userData.rareFx) return;
    const one = m => {
      if (!m || !m.emissive || m.blending === THREE.AdditiveBlending) return m;
      const r = rareMaterial(m, U); mats.push(r); return r.m;
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  });
  return { U, mats, c: col(L.color) };
}
// pulse: 0..1
export function pulseBody(body, pulse) {
  const k = L.glow[0] + (L.glow[1] - L.glow[0]) * pulse;
  for (const { m, base } of body.mats) m.emissive.copy(body.c).multiplyScalar(k).add(base);
  body.U.rimK.value = L.rim[0] + (L.rim[1] - L.rim[0]) * pulse;
}
export function disposeBody(body) { for (const { m } of body.mats) m.dispose(); body.mats.length = 0; }

// ---------- the light column ----------
// An open cylinder, bright in the middle and soft at its edges (it faces the camera from any side), fading upward.
function beamMat(core, edge, opacity) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { core: { value: col(core) }, edge: { value: col(edge) }, a: { value: opacity } },
    vertexShader: `varying float vy,vf;void main(){vy=uv.y;vec4 mv=modelViewMatrix*vec4(position,1.0);vec3 n=normalize(normalMatrix*normal);
      vf=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 core,edge;uniform float a;varying float vy,vf;void main(){
      float up=pow(1.0-vy,1.6)*smoothstep(0.0,.12,vy);float f=pow(vf,2.0);
      gl_FragColor=vec4(mix(edge,core,f)*a*up*(.25+.75*f),1.0);}`,
  });
}
export function makeBeam(h = L.beam.height, w = L.beam.width, core = L.light, edge = L.color, a = L.beam.opacity) {
  const geo = new THREE.CylinderGeometry(w * .8, w, h, 24, 1, true).translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, beamMat(core, edge, a)); m.userData.rareFx = true; m.renderOrder = 3; m.frustumCulled = false;
  return m;
}
// a soft pool of light on the ground + a slow turning ring
export function makeGround(glowTex, size) {
  const g = new THREE.Group(); g.userData.rareFx = true;
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: glowTex, color: col(L.color), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  pool.scale.setScalar(2.6 * size); pool.position.y = .05;
  const ring = new THREE.Mesh(new THREE.RingGeometry(.78, .86, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: col(L.body), transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  ring.position.y = .08; ring.scale.setScalar(size);
  g.add(pool, ring); g.userData.pool = pool; g.userData.ring = ring;
  pool.userData.rareFx = ring.userData.rareFx = true;
  return g;
}

// ---------- name tag and health bar ----------
export function makeTag(name) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 96; const g = c.getContext('2d');
  g.textAlign = 'center'; g.lineJoin = 'round';
  let fs = 60; do { g.font = `bold ${fs}px Fraunces, Georgia, serif`; fs -= 2; } while (g.measureText(name).width > 600 && fs > 30);
  g.shadowColor = L.color; g.shadowBlur = 18; g.lineWidth = 11; g.strokeStyle = '#2a0b26'; g.strokeText(name, 320, 66);
  g.shadowBlur = 0; g.fillStyle = L.light; g.fillText(name, 320, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.userData.half = g.measureText(name).width / 640 * 1.65;   // MARKS: half as wide as the name (meters)
  sp.scale.set(3.3, .5, 1); sp.renderOrder = 12; sp.userData.rareFx = true; return sp;
}
export const barMaterial = () => new THREE.SpriteMaterial({ color: L.color, depthTest: false });

// ---------- spawn flare ----------
export function flare(ctx, x, z, h) {
  const { glowTex, groundY, burst, ringFx } = ctx, y = groundY(x, z), c = col(L.color), lt = col(L.light);
  burst(x, 1.2, z, c.clone().multiplyScalar(1.3), 36);
  ringFx(x, z, .4, 6.5, lt.clone(), .9, y + .12);
  ringFx(x, z, .3, 4, c.clone(), 1.1, y + .14);
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: lt.clone().multiplyScalar(1.4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  fl.position.set(x, y + h * .55, z); ctx.addFx(fl, .9, (f, k) => { const s = 2 + k * 10; fl.scale.set(s, s, 1); fl.material.opacity = (1 - k) * .95; });
  const col2 = makeBeam(L.beam.height * 1.3, L.beam.width * 2.2, L.light, L.color, 1.2); col2.position.set(x, y, z);
  ctx.addFx(col2, 1.3, (f, k) => { col2.scale.set(1 - k * .75, 1, 1 - k * .75); col2.material.uniforms.a.value = 1.2 * (1 - k); });
}

// ---------- the drop: beam, ground glow and rising motes where a rare's loot lands ----------
// BRIGHT SPOILS (js/items/markLooks.js): its gold lights should be seen, so a drop that lands at the same moment glows half as much
let dimFrom = -1e9; export const dimDrops = () => { dimFrom = performance.now(); };
export function makeDropMarker(ctx, x, z) {
  const { glowTex, groundY, burst, ringFx } = ctx, D = L.drop, y = groundY(x, z);
  const g = new THREE.Group(); g.position.set(x, y, z);
  const beam = makeBeam(D.height, .42, D.core, D.color, .6);
  const halo = makeBeam(D.height * .55, 1.1, D.color, D.halo, .45);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: glowTex, color: col(D.color), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  pool.scale.setScalar(3.2); pool.position.y = .06;
  const n = D.motes, pos = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) seed.push({ a: Math.random() * 6.28, r: .2 + Math.random() * .7, t: Math.random(), s: .6 + Math.random() * .8 });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTex, color: col(D.color).multiplyScalar(1.3), size: .32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  motes.frustumCulled = false;
  g.add(beam, halo, pool, motes);
  ctx.scene.add(g);
  burst(x, 1, z, col(D.color).multiplyScalar(1.4), 30);
  if (performance.now() - dimFrom > 900) {
    ringFx(x, z, .3, 5, col(D.color), .8, y + .1);
    ringFx(x, z, .2, 3.4, col(D.halo), 1, y + .12);
  }
  const mk = { g, beam, halo, pool, motes, seed, t: 0, fade: 1 };
  return mk;
}
// k = 0..1 how much it is still showing (fading out at the end)
export function updateDropMarker(mk, dt, t, show) {
  mk.t += dt; if (mk.t < .6 && performance.now() - dimFrom < 900) mk.dim = .5; mk.fade += ((show ? 1 : 0) - mk.fade) * Math.min(1, dt * 3);
  const intro = Math.max(.02, Math.min(1, mk.t * 2.5)), p = .5 + .5 * Math.sin(t * 3.2), dim = mk.dim || 1, f = mk.fade * intro * dim;
  mk.beam.material.uniforms.a.value = (.45 + .2 * p) * f + Math.max(0, 1 - mk.t * 1.5) * .7 * dim;
  mk.halo.material.uniforms.a.value = (.32 + .16 * p) * f;
  mk.beam.scale.set(1 + Math.max(0, 1 - mk.t * 2) * 1.5, intro, 1 + Math.max(0, 1 - mk.t * 2) * 1.5);
  mk.pool.material.opacity = (.32 + .2 * p) * f; mk.pool.scale.setScalar(3.2 + .4 * p);
  const pos = mk.motes.geometry.attributes.position.array;
  mk.seed.forEach((s, i) => { s.t = (s.t + dt * .35 * s.s) % 1; const a = s.a + s.t * 2.5;
    pos[i * 3] = Math.cos(a) * s.r; pos[i * 3 + 1] = .2 + s.t * 3.6; pos[i * 3 + 2] = Math.sin(a) * s.r; });
  mk.motes.geometry.attributes.position.needsUpdate = true;
  mk.motes.material.opacity = f;
}
export function disposeDropMarker(mk) {
  mk.g.parent?.remove(mk.g);
  mk.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
}
