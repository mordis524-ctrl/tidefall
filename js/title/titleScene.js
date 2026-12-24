// TITLESCENE: the title screen. With the switch nightTitle on (js/data/newLooks.js) it shows the night title (js/title/night/);
// ?old=nightTitle brings back the dusk scene that is built in this file from the game's own kit:
// blossom trees with lanterns, glowing flowers, drifting petals and motes, sky lanterns rising over the water,
// painted cel clouds, stars and a crescent moon, and a lighthouse on its own rock sweeping its beam over the sea
// (js/title/lighthouse.js) whose beam glints across the water as it sweeps. Depth pieces (js/title/titleDepth.js): foam,
// spray and mist where the waterfall lands, dark soft-focus branches and grass at the frame edges, fireflies by the lens.
// The camera drifts slowly on its own in a long loop (no mouse lean: the owner found it disorienting).
//
// Wiring (both tagged TITLESCENE):
//   js/menus.js  calls titleBackdrop(true/false) as screens change, and disposeTitleScene() when a game starts.
//   js/main.js   calls titleFrame(renderer, dt) at the top of its frame loop; while it returns true the game world
//                is not updated or drawn (the backdrop covers it), so the menu only pays for one scene.
// It uses the game's one WebGL renderer (no second canvas) with its own small bloom pass.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';
import { bake } from './mergeStill.js';
import { NEW } from '../data/newLooks.js';
import { coverUntil, up as coverUp } from '../ui/loading.js';
import { buildNight } from './night/nightScene.js';   // NIGHT TITLE: the new title screen (?old=nightTitle brings this file's dusk back)
import { restShot } from './night/shot.js';
import { KIT } from '../kit.js';
import { toonOf, scene as gameScene } from '../core.js';
import { makeLighthouse } from './lighthouse.js';
import { makeButterfly } from '../fx/butterflyLook.js';
import { makeFallFoot, makeSpray, makeNearLayer, makeSparkTrail } from './titleDepth.js';
import { TITLE_NIGHT, NIGHT } from './titleNight.js';
import { U, FOG, makeSky, makeSea, makeCliff, makeWaterfall, makeMist, makeClouds, makePetals, makeMotes, makeSkyLanterns, makeFlowers, makeGrass, makeSeaMist, soft } from './titleArt.js';

const NIGHT_TITLE = !!NEW.nightTitle;
let want = false, S = null;            // S = the built scene (null until the title first shows)
if (NIGHT_TITLE) document.body.classList.add('nightTitle');   // css/titleScene.css: no panel, the logo up in the sky

// Show or hide the backdrop. Building waits for the next frame (it needs the renderer).
export function titleBackdrop(on) { want = !!on; document.body.classList.toggle('titleScene', want); if (want && !S && NIGHT_TITLE) coverUntil(titleShown); }

// LOADING SCREEN: true once the title is really on the canvas (or there is none to wait for)
let drawn = false;
export const titleShown = () => !want || drawn || document.body.classList.contains('titleLive');

// Called by the game loop every frame. Returns true when it drew the title (the game should skip its own frame).
export function titleFrame(renderer, dt) {
  if (!want) return false;
  try { if (!S) { S = (NIGHT_TITLE ? buildNight : build)(renderer); if (coverUp()) S.showAtOnce?.(); } }   // behind the loading screen it needs no slow fade of its own
  catch (err) { console.error('Title scene failed to build', err); want = false; document.body.classList.remove('titleScene', 'titleLive'); return false; }
  S.update(dt, renderer); drawn = !NIGHT_TITLE;
  return true;
}

// NIGHT TITLE: the one way in for the opening movie. End the movie with its camera on titleRest(width / height), then:
//   toTitle();  arriveAtTitle();          (toTitle is in js/menus.js)
// The live title takes over standing perfectly still on that same spot, the logo and the buttons fade in after `menuDelay`
// seconds, and the slow drift begins by itself. Call preloadTitle(renderer) while the movie plays so nothing has to load.
export const titleRest = restShot;     // (aspect) -> { position, quaternion, fov }
export function arriveAtTitle({ menuDelay = .6, menuFade = 1.6 } = {}) {
  S?.setTime?.(0); S?.showAtOnce?.();
  const b = document.body; b.style.setProperty('--menuDelay', menuDelay + 's'); b.style.setProperty('--menuFade', menuFade + 's');
  b.classList.remove('titleArrive'); void b.offsetWidth; b.classList.add('titleArrive');
  setTimeout(() => b.classList.remove('titleArrive'), (menuDelay + menuFade) * 1000 + 200);
}
export function preloadTitle(renderer) { if (!S) S = (NIGHT_TITLE ? buildNight : build)(renderer); return S.ready || Promise.resolve(); }

// Free everything the backdrop made (kept while menus are open; dropped once a game starts).
export function disposeTitleScene() {
  titleBackdrop(false);
  if (!S) return; S.dispose(); S = null;
}

// ------------------------------------------------------------------------------------------------ layout
const CASTLE = [24, -40];               // the keep's island (x, z)
const CLIFF_H = 13;
const LIGHT = [58, -46];                // the lighthouse's rock (x, z): right of the keep, against the bright horizon
const SUN = new THREE.Vector3(.1, .06, -1).normalize();
const MOON = new THREE.Vector3(.55, .3, -1).normalize();
const ISLES = [                          // x, z, top radius, height above the sea, seed, flare
  [CASTLE[0], CASTLE[1], 13, CLIFF_H, 3, 1.28],
  [-34, -96, 6, 8, 41, 1.4], [-78, -150, 11, 10, 52, 1.5], [70, -130, 9, 12, 61, 1.35],
  [-6, -64, 2.6, 3.2, 71, 1.5], [46, -72, 3.6, 5.5, 83, 1.4], [-48, -60, 3.2, 3.6, 97, 1.5],
];

function build(renderer) {
  // ?night = the bright moonlit night version (all its colors in NIGHT, js/title/titleNight.js); N is null for the dusk
  const N = TITLE_NIGHT ? NIGHT : null;
  if (N) { FOG.fogCol.value.set(N.fog.color); FOG.fogDen.value = N.fog.density; }
  const moonDir = N ? new THREE.Vector3(...N.moonDir).normalize() : MOON;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(FOG.fogCol.value.clone(), FOG.fogDen.value);
  const cam = new THREE.PerspectiveCamera(42, 1, .3, 1400);
  const anim = { torches: [], banners: [], lanterns: [] }, handles = {};
  const ctxFor = root => ({ scene: root, boxes: [], circles: [], rubbleSpots: [], anim, handles, heightAt: () => 0, waterY: 0, size: 20, shoreZ: () => 99, scale: 1 });

  // ---------- sky, sea, clouds
  const sky = makeSky(SUN, moonDir, N?.sky); scene.add(sky);
  const seaBeam = { lhPos: { value: new THREE.Vector2(LIGHT[0], LIGHT[1]) }, beamAng: { value: 0 }, beamK: { value: 1 } };   // the beam's glint on the water
  scene.add(makeSea(N ? moonDir : SUN, seaBeam, N?.sea));   // at night the sea glitters under the moon
  if (N) scene.add(makeSeaMist(N.seaMist, seaBeam));   // low mist banks the beam lights up as it sweeps
  const clouds = makeClouds([
    [-.62, .045, 600, 150, 1, .0016], [-.2, .07, 620, 120, 2, .0012], [.12, .1, 640, 170, 3, .001],
    [.5, .05, 600, 140, 4, .0014], [-.95, .12, 640, 190, 5, .001], [.75, .16, 650, 150, 6, .0012], [-.4, .2, 660, 110, 7, .0018], [.3, .26, 680, 130, 8, .0009],
  ], N?.clouds);
  scene.add(clouds);

  // ---------- islands
  for (const [x, z, r, h, seed, flare] of ISLES) {
    const c = makeCliff({ radius: r, height: h + 2, seed, flare, sea: 2, grass: seed === 3 ? (N?.grass.keep || '#5fae6a') : (N?.grass.isles || '#6aa87a') });
    c.position.set(x, -2, z); c.rotation.y = seed; scene.add(c);
  }
  // the lighthouse on its own rock (js/title/lighthouse.js)
  { const c = makeCliff({ radius: 6.2, height: 6, seed: 29, flare: 1.5, sea: 2, grass: N?.grass.isles || '#6aa87a' }); c.position.set(LIGHT[0], -2, LIGHT[1]); c.rotation.y = 1.1; scene.add(c); }
  const lh = makeLighthouse({ x: LIGHT[0], z: LIGHT[1], top: 4.3, yaw: -.25, scale: 1.25, sea: seaBeam, look: N?.lighthouse }); scene.add(lh.group, lh.world);

  // ---------- the keep on its cliff
  const top = CLIFF_H + .35;
  const keep = new THREE.Group(); keep.position.set(CASTLE[0], top, CASTLE[1]); keep.rotation.y = -.35; scene.add(keep);
  const kctx = ctxFor(keep);
  const tower = (x, z, height, roof, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); keep.add(g); KIT.tower(ctxFor(g), { x: 0, z: 0, height, roof }); };
  tower(0, -3, 13, 'A', 1.3);                       // great keep
  tower(-9, 1.5, 8.5, 'B'); tower(9.5, 0, 10.5, 'A');
  tower(-5, -9.5, 10, 'B', .95); tower(6.5, -10, 8, 'B', .85);
  tower(-2.5, 6.6, 6.2, 'A', .62); tower(2.5, 6.6, 6.2, 'A', .62);   // gatehouse turrets
  KIT.gate(kctx, { x: 0, z: 6.4, width: 4.2, height: 4.4 });
  for (const x of [-7.4, -5, 5, 7.4]) KIT.wall(kctx, { x, z: 5.2, length: 2.42, height: 3.6 });
  for (const z of [-1.6, -4, -6.4]) { KIT.wall(kctx, { axis: 'z', x: -9.6, z, length: 2.42, height: 3.4 }); KIT.wall(kctx, { axis: 'z', x: 10, z, length: 2.42, height: 3.4 }); }
  KIT.banner(kctx, { x: -1.4, z: 7.9, color: '#2a8f96', glow: '#082a33' }); KIT.banner(kctx, { x: 1.4, z: 7.9, color: '#2a8f96', glow: '#082a33' });
  KIT.townLampPost(kctx, { x: -3.6, z: 8.6, yaw: 0 }); KIT.townLampPost(kctx, { x: 3.6, z: 8.6, yaw: Math.PI });
  { const t = new THREE.Group(); t.position.set(-6.5, 0, 9.5); t.scale.setScalar(.55); keep.add(t); KIT.blossomTree(ctxFor(t), { x: 0, z: 0, seed: 77, petals: 60, skipRng: 0, vines: false }); }
  { const t = new THREE.Group(); t.position.set(8.5, 0, 8.6); t.scale.setScalar(.5); keep.add(t); KIT.blossomTree(ctxFor(t), { x: 0, z: 0, seed: 91, petals: 60, skipRng: 0, vines: false }); }
  // lit windows and glowing runes: the keep is lived in
  const win = new THREE.MeshBasicMaterial({ color: new THREE.Color(...(N?.windows || [2.4, 1.55, .7])), toneMapped: false });
  const rune = new THREE.MeshBasicMaterial({ color: new THREE.Color(...(N?.runes || [.5, 2.2, 2.4])), toneMapped: false });
  keep.traverse(o => { if (o.isMesh && o.userData.part === 'windows') o.material = win; else if (o.isMesh && o.userData.part === 'runes') o.material = rune; });
  const gateI = N?.gateGlow || 40, gateGlow = new THREE.PointLight('#ffb066', gateI, 16, 2); gateGlow.position.set(0, 2.5, 9); keep.add(gateGlow);

  // waterfall off the keep's cliff, foaming into the sea
  const wa = Math.PI * .58, wr = 14.6;
  const wx = CASTLE[0] + Math.cos(wa) * wr, wz = CASTLE[1] + Math.sin(wa) * wr * 1;
  const fall = makeWaterfall({ x: wx, z: wz, top: top - .25, width: 3.2, out: [Math.cos(wa), 0, Math.sin(wa)], drop: top + .4, colors: N?.waterfall });
  scene.add(fall);
  const foot = [wx + Math.cos(wa) * 3.2, wz + Math.sin(wa) * 3.2];
  // where it lands: a churning foam pool with ripple rings, spray thrown up and out, and mist billowing off it
  scene.add(makeFallFoot(foot[0] - Math.cos(wa) * .6, foot[1] - Math.sin(wa) * .6, 4.4));
  scene.add(makeSpray(foot[0], foot[1], [Math.cos(wa), Math.sin(wa)], 150, 3.2));
  scene.add(makeMist(foot[0] + Math.cos(wa) * 1.2, foot[1] + Math.sin(wa) * 1.2, 34, 3.4));

  // ---------- foreground: two grassy headlands framing the view
  const FR = [23, 15], FL = [-13, 17];
  const fgR = makeCliff({ radius: 10, height: 5.4, seed: 13, flare: 1.15, sea: 2, grass: N?.grass.fgRight || '#62b46c' }); fgR.position.set(FR[0], -2, FR[1]); scene.add(fgR);
  const fgL = makeCliff({ radius: 12, height: 5, seed: 17, flare: 1.15, sea: 2, grass: N?.grass.fgLeft || '#5aa866' }); fgL.position.set(FL[0], -2, FL[1]); scene.add(fgL);
  const fgTop = 3.75, fgTopL = 3.35;
  { const t = new THREE.Group(); t.position.set(FR[0] + 4, fgTop, FR[1] - 1.5); t.rotation.y = 2.2; scene.add(t);   /* pushed right so the lighthouse stands clear */ KIT.blossomTree(ctxFor(t), { x: 0, z: 0, seed: 421, petals: 160, skipRng: 0, vines: false }); }
  { const t = new THREE.Group(); t.position.set(FL[0] + 3, fgTopL, FL[1] - 4); t.rotation.y = .4; t.scale.setScalar(.9); scene.add(t); KIT.blossomTree(ctxFor(t), { x: 0, z: 0, seed: 433, petals: 120, skipRng: 0, vines: false }); }
  { const g = new THREE.Group(); g.position.set(FR[0] - 6.5, fgTop, FR[1] + 4); scene.add(g); KIT.townLampPost(ctxFor(g), { x: 0, z: 0, yaw: -.8 }); }
  const onTop = (cx, cz, r, y) => rr => { const a = rr() * 6.28, d = Math.sqrt(rr()) * r; return [cx + Math.cos(a) * d, y, cz + Math.sin(a) * d]; };
  const placeFg = rr => (rr() < .55 ? onTop(FR[0], FR[1], 8.2, fgTop) : onTop(FL[0], FL[1], 9.8, fgTopL))(rr);
  scene.add(makeFlowers(150, placeFg)); scene.add(makeGrass(420, placeFg));
  scene.add(makeFlowers(70, onTop(CASTLE[0], CASTLE[1], 11.5, top), ['#5ff7ff', '#ff7ccf', '#ffd36a']));

  // ---------- life in the air
  const petals = makePetals(N?.petals.n || 220, [[-30, 0, -30], [80, 30, 62]], N?.petals)   /* stops short of the lens: no big blurry petal blobs */; scene.add(petals);
  const motes = makeMotes([
    { c: [CASTLE[0], top, CASTLE[1] + 4], r: 14, n: 60, color: '#ffd27a', h: 10 },
    { c: [FR[0] - 2, fgTop, FR[1]], r: 9, n: 40, color: '#ffc46a', h: 6 },
    { c: [foot[0], 0, foot[1]], r: 6, n: 26, color: '#7ff4ff', h: 6 },
    { c: [FL[0] + 2, fgTopL, FL[1]], r: 9, n: 30, color: '#9fe8ff', h: 5 },
    ...(N ? N.motes.map(m => ({ ...m, c: { fgRight: [FR[0] - 3, fgTop, FR[1]], fgLeft: [FL[0] + 2, fgTopL, FL[1]], keep: [CASTLE[0], top, CASTLE[1] + 4] }[m.at] })) : []),   // night fireflies
  ]); scene.add(motes);
  // the blue butterfly (the game's secret) drifting over the right headland's flowers, in a slow looping path
  const fly = makeButterfly({ size: N?.butterfly.size || 1.1, glow: N?.butterfly.glow || 1.4 }); scene.add(fly.root);
  // night: it lights the flowers under it in soft blue and leaves a short trail of sparks
  const flyLight = N ? new THREE.PointLight(N.butterfly.light, N.butterfly.lightI, N.butterfly.lightDist, 2) : null; if (flyLight) scene.add(flyLight);
  const flyTrail = N ? makeSparkTrail(N.butterfly.trailN, N.butterfly.trail) : null; if (flyTrail) scene.add(flyTrail.points);
  const FA = N?.butterfly.at || [-8.5, 2.3, 1.5];
  const flyAt = tt => { const a = tt * .32; return [FR[0] + FA[0] + Math.sin(a) * 2.6, fgTop + FA[1] + Math.sin(a * 2.3) * .45 + Math.sin(tt * 3.1) * .08, FR[1] + FA[2] + Math.sin(a * 2) * 1.4]; };
  const skyLanterns = makeSkyLanterns(N?.skyLanterns || 18, { x: [-40, 10], z: [-70, -10], y: [1, 40] }); scene.add(skyLanterns);

  // ---------- light: warm low sun, violet sky fill, pink rim from behind
  // (night: cool moonlight from the same angles, so the keep, cliffs and trees stay clearly readable)
  const NL = N?.light;
  const hemi = new THREE.HemisphereLight(NL?.hemiSky || '#c3a9ff', NL?.hemiGround || '#5b3a63', NL?.hemi || .95); scene.add(hemi);
  const key = new THREE.DirectionalLight(NL?.key || '#ffc9a0', NL?.keyI || 2.9); key.position.set(CASTLE[0] - 40, 46, CASTLE[1] + 52); key.target.position.set(CASTLE[0], 8, CASTLE[1]);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 10, far: 160 });
  key.shadow.bias = -.0006; key.shadow.normalBias = .04; scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(NL?.rim || '#ffa0b8', NL?.rimI || 1.6); rim.position.set(CASTLE[0] + 10, 12, CASTLE[1] - 90); scene.add(rim);

  // kit pieces come as standard materials; the game shows them cel shaded, so do the same here
  scene.traverse(o => { if (o.isMesh && o.material && !o.material.isShaderMaterial) o.material = toonOf(o.material); });
  // night: kit lamps and lanterns burn brighter (not the glowing flowers: they already glow) (copies: the toon materials are shared with the game world)
  if (N) {
    const own = new Set([win, rune]), skip = new Set([lh.group, fly.root]), done = new Map();
    scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.material || Array.isArray(o.material) || o.material.isShaderMaterial || own.has(o.material)) return;
      for (let p = o; p; p = p.parent) if (skip.has(p)) return;
      const m = o.material;
      if (!done.has(m)) {
        let b = null;
        if (m.isMeshBasicMaterial && m.toneMapped === false) { b = m.clone(); b.color.multiplyScalar(N.glowBoost); }
        else if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > .15) { b = m.clone(); b.emissiveIntensity *= N.glowBoost; }
        done.set(m, b);
      }
      if (done.get(m)) o.material = done.get(m);
    });
  }

  // still pieces share a handful of materials: merge them into a few big meshes (hundreds of draw calls -> dozens)
  const live = new Set([fly.root, ...(flyTrail ? [flyTrail.points] : []), ...lh.live, ...anim.banners.map(b => b.m), ...anim.torches.flatMap(tc => [tc.fl, tc.sp]), skyLanterns, clouds]);   // tree lanterns hang still here
  bake(scene, live);

  // ---------- the near layer: dark soft-focus branches and grass at the frame edges + fireflies by the lens (js/title/titleDepth.js).
  // Added after the bake and the toon pass on purpose: it is unlit and moves with the camera.
  const near = makeNearLayer(N?.near); scene.add(near.root);

  // ---------- post: own bloom pass on the shared renderer
  const size = renderer.getSize(new THREE.Vector2());
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  // The scene's colors were tuned drawing straight to the screen (kit materials tone map + encode in their shaders, the
  // hand-made shaders write their colors as is). To keep exactly that look under bloom, the composer's buffers are
  // flagged so three.js treats them like the screen (isXRRenderTarget: tone mapping + sRGB happen in each material, as
  // before), and the last pass is a plain copy instead of OutputPass (which would encode a second time and wash it out).
  for (const rt of [composer.renderTarget1, composer.renderTarget2]) { rt.isXRRenderTarget = true; rt.texture.colorSpace = renderer.outputColorSpace; }
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), N?.bloom.strength ?? .5, N?.bloom.radius ?? .45, N?.bloom.threshold ?? .95);   // glow on windows, lamps, the lighthouse, fireflies, foam
  composer.addPass(bloom); composer.addPass(new ShaderPass(CopyShader));
  let w = 0, h = 0;

  // ---------- camera: a slow looping drift across the view and a gentle push-in on open (no mouse lean).
  // One loop takes DRIFT seconds: the camera glides side to side on a flat ellipse (a little closer as it crosses the
  // middle) while its aim follows part of the way, so near things slide against far ones. Sine paths: it eases at the
  // ends and never jerks. The near layer lags the camera by NEAR_LAG of that drift (parallax at the frame edges).
  const base = new THREE.Vector3(-3, 9, 40), look = new THREE.Vector3(14, 11, -40);
  const DRIFT = 96, SWAY = 4.2, NEAR_LAG = .1;
  let t = 0, intro = 0, probe = null;
  const tmp = new THREE.Vector3(), drift = new THREE.Vector3();
  document.body.classList.add('titleLive');

  function update(dt, r) {
    t += dt; intro = Math.min(1, intro + dt / 5); U.time.value = t;
    r.getSize(size); if (size.x !== w || size.y !== h) { w = size.x; h = size.y; composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
      U.px.value = r.getDrawingBufferSize(tmp).y / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))); }   // point sprites keep their real size
    // wide screens see more; narrow ones pull back a bit so the keep stays in frame
    const back = Math.max(0, 1.6 - cam.aspect) * 22;
    const sway = SWAY * THREE.MathUtils.clamp((cam.aspect - 1.1) / .68, .45, 1);   // narrow screens drift less, so the lighthouse never leaves the frame
    const e = 1 - Math.pow(1 - intro, 3);
    const a = t / DRIFT * Math.PI * 2;
    drift.set(Math.sin(a) * sway, Math.sin(a * 2 + .6) * .4, -Math.cos(a * 2) * .9 + Math.cos(a) * .5);
    cam.position.set(base.x - back * .3, base.y + (1 - e) * 1.6, base.z + (1 - e) * 7 + back).add(drift);
    tmp.copy(look); tmp.x += Math.sin(a) * sway * .45 - back * .55; tmp.y += Math.sin(a * 2 + .6) * .25;
    cam.lookAt(tmp);
    near.root.position.copy(cam.position).addScaledVector(drift, -NEAR_LAG); near.root.quaternion.copy(cam.quaternion); near.update(t, cam);
    sky.position.copy(cam.position);
    clouds.userData.update(t, cam); skyLanterns.userData.update(t);
    lh.update(t, cam);
    { const p = flyAt(t), q = flyAt(t + .05); fly.root.position.set(...p); fly.root.rotation.y = Math.atan2(-(q[0] - p[0]), -(q[2] - p[2])); if (N) fly.root.rotation.x = N.butterfly.tilt; fly.update(dt, { flap: 7, open: .3 });
      if (flyLight) flyLight.position.set(p[0], p[1] - .6, p[2]); if (flyTrail) flyTrail.update(dt, p); }
    for (const tc of anim.torches) { const f = .75 + .25 * Math.sin(t * 13 + tc.ph) * Math.sin(t * 7.3 + tc.ph * 2); tc.l.intensity = 20 + f * 12; tc.fl.scale.set(1, .8 + f * .4, 1); tc.sp.material.opacity = .55 + f * .35; }
    for (const b of anim.banners) { const p = b.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = b.base[i * 3 + 1], x = b.base[i * 3]; p.array[i * 3 + 2] = b.base[i * 3 + 2] + Math.sin(t * 2.4 + y * 1.6 + x) * .14 * (-y / 2.8); } p.needsUpdate = true; }
    handles.driftFireflies?.(t);
    gateGlow.intensity = gateI * .9 + Math.sin(t * 3.1) * gateI * .1;
    const ex = r.toneMappingExposure, tm = r.toneMapping; r.toneMappingExposure = N?.exposure || 1; r.toneMapping = THREE.NeutralToneMapping;   // Neutral keeps the dusk colors rich
    if (probe) { r.info.autoReset = false; r.info.reset(); }
    composer.render(dt);
    if (probe) { probe({ calls: r.info.render.calls, triangles: r.info.render.triangles, points: r.info.render.points, programs: r.info.programs?.length, geometries: r.info.memory.geometries, textures: r.info.memory.textures }); probe = null; r.info.autoReset = true; }
    r.toneMappingExposure = ex; r.toneMapping = tm;
  }

  function dispose() {
    document.body.classList.remove('titleLive');
    // never free anything the game world is still using (kit pieces share some geometry, materials and textures)
    const keepSet = new Set();
    gameScene.traverse(o => { if (o.geometry) keepSet.add(o.geometry); for (const m of [].concat(o.material || [])) { keepSet.add(m); for (const k in m) if (m[k]?.isTexture) keepSet.add(m[k]); } });
    const free = new Set();
    scene.traverse(o => { if (o.geometry) free.add(o.geometry); for (const m of [].concat(o.material || [])) { free.add(m); for (const k in m) if (m[k]?.isTexture) free.add(m[k]); if (m.uniforms) for (const k in m.uniforms) if (m.uniforms[k].value?.isTexture) free.add(m.uniforms[k].value); } });
    for (const x of free) if (!keepSet.has(x) && x.dispose) x.dispose();
    composer.dispose(); bloom.dispose();
    scene.clear();
  }
  return { update, dispose, scene, cam, bloom, setTime(v) { t = v; intro = 1; }, stats: () => new Promise(res => { probe = res; }) };
}

// For automated checks: globalThis.tfTitle.state() -> { want, built }.
globalThis.tfTitle = { arrive: arriveAtTitle, rest: titleRest, ready: () => !!S && (!S.isReady || S.isReady()), state: () => ({ want, built: !!S }), cam: () => S?.cam, bloom: () => S?.bloom, composer: () => S?.composer, scene: () => S?.scene, setTime: v => S?.setTime(v), stats: () => S?.stats() };
