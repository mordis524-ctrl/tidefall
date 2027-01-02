// WATER MENUS, the picture. Draws with the game's own renderer (no second canvas). js/menuWater/index.js says what; the numbers are in js/data/menuLooks.js.
//   const d = createDraw(look);   d.want(land, title)   fetch the pictures      d.warm(renderer)   build everything behind the loading screen
//   d.draw(renderer, state)   state = { time, a, b, turn: [x, y, reach, running], drops, land, shade, calm }      d.grab(renderer)   keep what is on the screen now, as the mirror
import * as THREE from 'three';
import { COPY, DROPS, RINGS, VERTEX, WATER } from './shaders.js';
import { createFloats } from './floats.js';

const loader = new THREE.TextureLoader(), rgb = hex => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3(n >> 16 & 255, n >> 8 & 255, n & 255).divideScalar(255); };
const gray = () => { const t = new THREE.DataTexture(new Uint8Array([90, 150, 190, 255]), 1, 1); t.needsUpdate = true; return t; };
export function createDraw(look) {
  const cam = new THREE.Camera(), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const none = gray(), shared = { R: { value: new THREE.Vector2(1, 1) }, T: { value: 0 }, L: { value: 1 }, turn: { value: new THREE.Vector4() }, A: { value: 0 }, B: { value: 0 }, shore: { value: .7 } };
  const ringU = { ...shared, D: { value: 1 }, drop: { value: Array.from({ length: DROPS }, () => new THREE.Vector4()) }, many: { value: 0 } };
  const ringRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const waterU = { ...shared, D: { value: 1 }, pTitle: { value: none }, pLand: { value: none }, rings: { value: ringRT.texture }, titleSize: { value: new THREE.Vector2(...look.title.size) }, landSize: { value: new THREE.Vector2(1, 1) }, upside: { value: 0 }, keep: { value: look.title.keep }, shade: { value: .6 }, deepA: { value: rgb(look.deep[0]) }, deepB: { value: rgb(look.deep[1]) } };
  const make = (fragmentShader, uniforms, more) => { const m = new THREE.Mesh(tri, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...more })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return s; };
  const ringScene = make(RINGS, ringU, { blending: THREE.NoBlending }), waterScene = make(WATER, waterU, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  // the last picture of the game, small and with its blurred steps (a copied screen has none of its own)
  const copyU = { map: { value: none }, lift: { value: 1 } }, copyScene = make(COPY, copyU, { blending: THREE.NoBlending }), mirrorRT = new THREE.WebGLRenderTarget(1024, 576, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping }); let kept = false;
  const floats = createFloats(look);

  // ---------- pictures ----------
  const pics = {}, size = new THREE.Vector2(); let shot = null;
  function fetch(url) {
    if (!url) return null; if (pics[url]) return pics[url]; const p = pics[url] = { tex: null, failed: false };
    loader.load(url, t => { t.flipY = false; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; p.tex = t; }, undefined, () => { p.failed = true; }); return p;
  }
  const urlOf = land => look.lands[land]?.picture, clean = r => { const a = r.autoClear, t = r.getRenderTarget(); r.autoClear = false; return () => { r.setRenderTarget(t); r.autoClear = a; }; };
  const has = land => !!fetch(urlOf(land))?.tex;
  let floor = null;
  return {
    want(land, title) { fetch(urlOf(land)); if (title) fetch(look.title.picture); },
    /** is everything here that this screen needs? A picture that failed to load is not waited for */
    ready(land, title) { const ok = p => !p || p.tex || p.failed; return ok(fetch(urlOf(land))) && (!title || ok(fetch(look.title.picture))); },
    has,
    /** the land has no picture of its own: what is on the screen right now becomes the mirror */
    grab(r) {
      r.getDrawingBufferSize(size); if (shot && (shot.image.width !== size.x || shot.image.height !== size.y)) { shot.dispose(); shot = null; }
      if (!shot) { shot = new THREE.FramebufferTexture(size.x, size.y); shot.minFilter = shot.magFilter = THREE.LinearFilter; }
      const back = clean(r); r.setRenderTarget(null); r.copyFramebufferToTexture(shot); copyU.map.value = shot; r.setRenderTarget(mirrorRT); r.render(copyScene, cam); kept = true; back();
    },
    get shot() { return shot; },
    draw(r, s) {
      const back = clean(r); r.setRenderTarget(null); r.getDrawingBufferSize(size); const W = s.W, H = s.H, w = Math.max(2, Math.ceil(W / 3)), h = Math.max(2, Math.ceil(H / 3));
      if (ringRT.width !== w || ringRT.height !== h) ringRT.setSize(w, h);
      shared.R.value.set(W, H); shared.T.value = s.calm ? 3 : s.time % 3600; shared.L.value = s.L; shared.turn.value.set(...s.turn); shared.A.value = s.a; shared.B.value = s.b; shared.shore.value = s.shore;
      ringU.D.value = w / W; waterU.D.value = size.x / W; waterU.shade.value = s.shade;
      const list = s.drops; ringU.many.value = Math.min(DROPS, list.length); list.slice(-DROPS).forEach((d, i) => ringU.drop.value[i].set(d.x, d.y, s.time - d.t, d.power));
      const title = fetch(look.title.picture === undefined || (s.a !== 1 && s.b !== 1) ? null : look.title.picture), land = fetch(urlOf(s.land)); waterU.pTitle.value = title?.tex || none;
      const mirror = land?.tex || (kept ? mirrorRT.texture : none); waterU.pLand.value = mirror; waterU.upside.value = mirror === mirrorRT.texture ? 1 : 0; waterU.landSize.value.set(mirror.image.width, mirror.image.height);
      r.setRenderTarget(ringRT); r.render(ringScene, cam); r.setRenderTarget(null); r.render(waterScene, cam);
      floats.draw(r, cam, s); s.over?.(r); back();
    },
    step(dt, s) { floats.step(dt, s); }, scatter: (box, s) => floats.scatter(box(), s),
    /** behind the loading screen: every program built, every picture on the graphics card */
    warm(r, s) {
      for (const p of Object.values(pics)) if (p.tex && !p.sent) { r.initTexture(p.tex); p.sent = true; }
      if (floor) return; floor = new THREE.WebGLRenderTarget(4, 4); const back = clean(r); r.setRenderTarget(floor); r.render(copyScene, cam); r.render(ringScene, cam); r.render(waterScene, cam); floats.draw(r, cam, { ...s, W: 4, H: 4, show: 1, kind: 'seed' }); s.over?.(r); back();
    },
    freePictures(keep = []) { for (const u in pics) if (!keep.includes(u) && pics[u].tex) { pics[u].tex.dispose(); delete pics[u]; } if (shot) { shot.dispose(); shot = null; } },
  };
}
