// NIGHT TITLE: the title screen's living picture. Castle, lighthouse, shores and the far boat are Blender pieces with their
// light baked in (models.js); the blossom trees are the game's own. Sky in sky.js, water in sea.js, grass in meadow.js,
// camera in shot.js, every color in look.js. js/title/titleScene.js shows, hides and frees it (switch: nightTitle).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { KIT } from '../../kit.js';
import { toonOf, scene as gameScene } from '../../core.js';
import { makeButterfly } from '../../fx/butterflyLook.js';
import { U, FOG, soft, makeWaterfall, makeMist, makePetals, makeMotes } from '../titleArt.js';
import { makeFallFoot, makeSparkTrail } from '../titleDepth.js';
import { bake } from '../mergeStill.js';
import { LOOK } from './look.js';
import { placeCamera } from './shot.js';
import { loadParts, paintMaterial, place } from './models.js';
import { makeSky, makeStars, makeMoon, makeClouds } from './sky.js';
import { makeSea } from './sea.js';
import { makeMeadow, makeFringe } from './meadow.js';
import { makeBeam } from './beam.js';
import { makeNoiseU } from './noise.js';
import { makeSmoke } from './smoke.js';
const screen = h => new THREE.Color(h).convertLinearToSRGB();

export function buildNight(renderer) {
  let live = null, dead = false, t = 0, w = 0, h = 0, atOnce = false, probe = null;
  const size = new THREE.Vector2(), body = document.body;
  // Nothing shows until every part is here and every shader is ready; the page's own night color covers it until then.
  const ready = loadParts().then(async parts => {
    if (dead) return; const s = compose(renderer, parts); resize(s, renderer);
    await s.warm(); if (dead) { s.dispose(); return; } live = s; t = 0;
  }).catch(err => { console.error('The night title could not load', err); });

  function resize(s, r) {
    r.getSize(size); w = size.x; h = size.y; s.composer.setPixelRatio(r.getPixelRatio()); s.composer.setSize(w, h); { const b = r.getDrawingBufferSize(new THREE.Vector2()); s.last.uniforms.resolution.value.set(1 / b.x, 1 / b.y); } s.cam.aspect = w / h; s.cam.updateProjectionMatrix(); placeCamera(s.cam, t); s.fitMoon(w / h);
    U.px.value = r.getDrawingBufferSize(new THREE.Vector2()).y / (2 * Math.tan(THREE.MathUtils.degToRad(s.cam.fov / 2)));
  }
  function update(dt, r) {
    if (!live) return;
    r.getSize(size); if (size.x !== w || size.y !== h) resize(live, r);
    t += dt; U.time.value = t; live.move(t, dt);
    if (probe) { r.info.autoReset = false; r.info.reset(); }
    live.draw(dt);
    if (probe) { probe({ calls: r.info.render.calls, triangles: r.info.render.triangles }); probe = null; r.info.autoReset = true; }
    if (!body.classList.contains('titleLive')) { if (atOnce) body.classList.add('titleAtOnce'); body.classList.add('titleLive'); }   // the cover fades away (css/titleScene.css)
  }
  return { update, ready, isReady: () => !!live, setTime(v) { t = v; }, showAtOnce() { atOnce = true; }, stats: () => new Promise(res => { probe = res; }),
    get scene() { return live?.scene; }, get cam() { return live?.cam; }, get bloom() { return live?.bloom; }, get composer() { return live?.composer; },
    dispose() { dead = true; body.classList.remove('titleLive', 'titleAtOnce'); live?.dispose(); live = null; } };
}

// In windows from 1.6 down to about 1.3 (width / height) the logo reaches towards the moon, so the moon stands further right and lower.
function moonFor(L, v, aspect) { const k = THREE.MathUtils.smoothstep(1.72 - aspect, 0, .3); return v.set(L.moonDir[0] + .030 * k, L.moonDir[1] - .012 * k, L.moonDir[2]).normalize(); }

function compose(renderer, parts) {
  const L = LOOK, P = parts.places, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1.6, .5, 1500);
  const moonDir = moonFor(L, new THREE.Vector3(), 1.78), fogC = screen(L.fog.color);
  FOG.fogCol.value.copy(fogC); FOG.fogDen.value = L.fog.density; scene.fog = new THREE.FogExp2(L.fog.color, L.fog.density);
  const shared = { ...makeNoiseU(), lamp: { value: new THREE.Vector3(...P.lamp) }, beamAng: { value: 0 }, beamK: { value: 1 }, fogC: { value: fogC }, fogL: { value: screen(L.fog.left) }, fogDen: { value: L.fog.density }, glowK: { value: L.glow }, mirrorK: { value: L.reflect }, wash: { value: new THREE.Vector3(...L.lamp.wash) } };

  // ---------- sky and water (drawn first, without depth), then what the water mirrors
  const sky = makeSky(parts.sky); scene.add(sky);
  const stars = makeStars(L, moonDir), moon = makeMoon(L, moonDir), clouds = makeClouds(L, parts.clouds, parts.sky), far = new THREE.Group(); far.add(stars, moon, clouds); scene.add(far);
  const sea = makeSea(L, shared, parts, parts.sky, moonDir); scene.add(sea);
  const mirror = paintMaterial(shared, { mirror: true }), paint = paintMaterial(shared);
  scene.add(place(parts.castle, mirror, -9), place(parts.lighthouse, mirror, -8));
  const boat = place(parts.boat, paint), boatMirror = place(parts.boat, mirror, -7), boatRest = parts.boat.matrix.clone(); scene.add(boatMirror, boat);

  // ---------- the painted pieces
  scene.add(place(parts.lighthouse, paint), place(parts.shores, paintMaterial(shared, { detail: parts.detail }), -1), place(parts.castle, paint), makeMeadow(L, shared, P.tufts), makeFringe(L, shared, P.fringe));

  // ---------- the blossom trees, as they are in the game
  const anim = { torches: [], banners: [], lanterns: [] };
  P.trees.forEach(([x, y, z, s], i) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = i ? .5 : 2.2; g.scale.setScalar(s); scene.add(g);
    KIT.blossomTree({ scene: g, boxes: [], circles: [], rubbleSpots: [], anim, handles: {}, heightAt: () => 0, waterY: 0, size: 20, shoreZ: () => 99, scale: 1 }, { x: 0, z: 0, seed: i ? 433 : 421, petals: 120, skipRng: 0, vines: false });
  });
  scene.traverse(o => { if (o.isPointLight) o.castShadow = false; if (o.isMesh && o.material && !o.material.isShaderMaterial) { o.material = toonOf(o.material); o.castShadow = o.receiveShadow = false; } });
  const tint = new Map(); scene.traverse(o => { if (o.isInstancedMesh && o.userData.part === 'leaves') { if (!tint.has(o.material)) { const m = o.material.clone(); m.color.set(L.treeTint); tint.set(o.material, m); } o.material = tint.get(o.material); } });
  const NL = L.light; scene.add(new THREE.HemisphereLight(NL.sky, NL.ground, NL.hemi));
  const key = new THREE.DirectionalLight(NL.key, NL.keyI); key.position.set(-30, 30, 30); const rim = new THREE.DirectionalLight(NL.rim, NL.rimI); rim.position.set(-20, 26, -60); scene.add(key, rim);
  bake(scene, new Set());

  // ---------- the lamp and its beam
  const beam = makeBeam(L.lamp, shared, P.lamp); scene.add(beam.group);
  const glow = (p, s, c, o) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: new THREE.Color(...c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, toneMapped: false, fog: false })); g.position.set(...p); g.scale.setScalar(s); scene.add(g); return g; };
  const boatGlow = glow(P.boatLamp, 4, [1.0, .42, .10], .8), boatGlow0 = P.boatLamp;

  // ---------- the waterfall
  const [fx, fy, fz, ox, oz] = P.fall, foot = [fx + ox * 3.4, fz + oz * 3.4];
  scene.add(makeWaterfall({ x: fx, z: fz, top: fy, width: 2.6, out: [ox, 0, oz], drop: fy, colors: L.fall }));
  { const f = makeFallFoot(foot[0], foot[1], 3.6); f.position.y = .06; scene.add(f); } scene.add(makeMist(foot[0] + ox, foot[1] + oz, 22, 2.8));

  scene.add(makeSmoke(P.chimney));

  // ---------- small life
  scene.add(makePetals(L.petals.n, [[-30, 0, -26], [62, 22, 46]], L.petals));
  const T = P.trees, spot = { right: [T[0][0] - 5, T[0][1], T[0][2]], left: [T[1][0] + 5, T[1][1], T[1][2]], castle: [12, 13, -52] };
  scene.add(makeMotes(L.flies.map(m => ({ ...m, c: spot[m.at] }))));
  const B = L.butterfly, fly = makeButterfly({ size: B.size, glow: B.glow }), trail = makeSparkTrail(B.trailN, B.trail); scene.add(fly.root, trail.points);
  const flyAt = q => { const a = q * .3; return [6.3 + Math.sin(a) * 1.5, 4.0 + Math.sin(a * 2.3) * .35 + Math.sin(q * 3.1) * .06, 18.6 + Math.sin(a * 2) * 1.1]; };

  // ---------- glow (the buffers are flagged like the screen, so each material keeps its own colors: see titleScene.js)
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  for (const rt of [composer.renderTarget1, composer.renderTarget2]) { rt.isXRRenderTarget = true; rt.texture.colorSpace = renderer.outputColorSpace; }
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), L.bloom.strength, L.bloom.radius, L.bloom.threshold); composer.addPass(bloom);
  const last = new ShaderPass(FXAAShader); composer.addPass(last);   // copies to the screen and smooths the edges

  let shape = 1.78;
  function fitMoon(aspect) {   // the glow and the path on the water follow the moon by themselves
    if (Math.abs(aspect - shape) < .01) return; shape = aspect; const old = moonDir.clone(); moonFor(L, moonDir, aspect); if (old.distanceTo(moonDir) < 1e-4) return;
    moon.position.setLength(1).copy(moonDir).multiplyScalar(moon.userData.r); moon.lookAt(0, 0, 0);
  }
  const bob = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(), back = new THREE.Matrix4().makeTranslation(-P.boat[0], 0, -P.boat[2]);
  function move(t, dt) {
    placeCamera(cam, t); sky.position.copy(cam.position); sky.rotation.y = stars.rotation.y = -Math.sin(t / L.stars.turnTime * Math.PI * 2) * L.stars.turn * Math.PI / 180;   // the stars wheel by, very slowly
    far.position.copy(cam.position); beam.update(t, cam);
    // the boat rocks on the swell
    e.set(.022 * Math.sin(t * .8), 0, .034 * Math.sin(t * 1.05 + 1)); bob.compose(at.set(P.boat[0], .06 * Math.sin(t * .95), P.boat[2]), q.setFromEuler(e), one).multiply(back);
    boat.matrix.multiplyMatrices(bob, boatRest); boatMirror.matrix.copy(boat.matrix); boat.matrixWorldNeedsUpdate = boatMirror.matrixWorldNeedsUpdate = true;
    boatGlow.position.set(...boatGlow0).applyMatrix4(bob); boatGlow.material.opacity = .72 + .1 * Math.sin(t * 2.7) + .06 * Math.sin(t * 7.1);
    const p = flyAt(t), n = flyAt(t + .05); fly.root.position.set(...p); fly.root.rotation.set(B.tilt, Math.atan2(-(n[0] - p[0]), -(n[2] - p[2])), 0); fly.update(dt, { flap: 5.5, open: .3 }); trail.update(dt, p);
  }
  function draw(dt) {
    const ex = renderer.toneMappingExposure, tm = renderer.toneMapping; renderer.toneMappingExposure = L.exposure; renderer.toneMapping = THREE.NeutralToneMapping;
    composer.render(dt); renderer.toneMappingExposure = ex; renderer.toneMapping = tm;
  }
  // get every shader ready before the first picture, so the title opens smoothly
  async function warm() {
    move(0, 0); const tm = renderer.toneMapping, rt = renderer.getRenderTarget(); renderer.toneMapping = THREE.NeutralToneMapping; renderer.setRenderTarget(composer.renderTarget1);
    const p = renderer.compileAsync(scene, cam); renderer.setRenderTarget(rt); renderer.toneMapping = tm; await Promise.race([p, new Promise(r => setTimeout(r, 6000))]);
  }
  function dispose() {
    const keep = new Set();   // never free what the game world still uses (the trees share some pieces with it)
    gameScene.traverse(o => { if (o.geometry) keep.add(o.geometry); for (const m of [].concat(o.material || [])) { keep.add(m); for (const k in m) if (m[k]?.isTexture) keep.add(m[k]); } });
    const free = new Set();
    scene.traverse(o => { if (o.geometry) free.add(o.geometry); for (const m of [].concat(o.material || [])) { free.add(m); for (const k in m) if (m[k]?.isTexture) free.add(m[k]); for (const k in m.uniforms || {}) if (m.uniforms[k].value?.isTexture) free.add(m.uniforms[k].value); } });
    for (const x of free) if (!keep.has(x)) x.dispose?.();
    for (const pass of composer.passes) pass.dispose?.(); composer.dispose(); scene.clear();
  }
  return { scene, cam, composer, last, fitMoon, bloom, move, draw, warm, dispose };
}
