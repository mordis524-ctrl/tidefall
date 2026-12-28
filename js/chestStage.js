// Renderer boundary for assets/models/ui/chest.glb. Keep the button as the
// interaction target, and return {element, open, dispose} from either renderer.
// The 3D chest (made in Meshy with a clean lid seam) draws in its own small canvas over the drawn chest; if the
// model or WebGL fails, the drawn SVG chest below stays. The lid is split off at SEAM and swings open on a hinge,
// with light in the best item's rarity color pouring out.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { icon } from './ui/icons.js';   // ICONS: reveal sparks
import { CHEST_PAINT as PAINT } from './data/chest.js';

const CHEST_URL = 'assets/models/ui/chest.glb?v=2';   // bump v when the chest file changes, so browsers fetch the new one
// SEAM: where the lid meets the base, as a share of the chest's height from the bottom (0 = floor, 1 = top).
// Triangles above it become the lid, which swings open on a hinge along the back edge.
export const SEAM = .62, OPEN_ANGLE = 1.95, OPEN_MS = 700;
let chestModel;   // Promise of the loaded scene, shared by every opening
export const loadChest = () =>   // RUNS: also used by the treasure-room chest (js/runs/runLooks.js)
  chestModel ??= new GLTFLoader().loadAsync(CHEST_URL).then(g => { repaint(g.scene); return g.scene; });
// CHEST PAINT: pink to walnut, gold to old brass (js/data/chest.js). Once, when the file arrives.
function repaint(scene) {
  const ramp = list => { const c = list.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), out = new Uint8Array(256 * 3); for (let i = 0; i < 256; i++) { const t = i / 255 * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)), f = t - k; for (let n = 0; n < 3; n++) out[i * 3 + n] = c[k][n] + (c[k + 1][n] - c[k][n]) * f; } return out; };
  const wood = ramp(PAINT.wood), metal = ramp(PAINT.metal), gem = [1, 3, 5].map(i => parseInt(PAINT.gem.slice(i, i + 2), 16)), done = new Map();
  scene.traverse(o => {
    const map = o.material?.map; if (!map?.image) return; if (done.has(map)) { o.material.map = done.get(map); return; }
    const c = document.createElement('canvas'), w = c.width = map.image.width, h = c.height = map.image.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(map.image, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const R = p[i], G = p[i + 1], B = p[i + 2];
      if (G > R + 25) { for (let n = 0; n < 3; n++) p[i + n] = gem[n]; continue; }
      const pink = Math.max(0, Math.min(1, (B - G) / 40 + .5)), a = Math.min(255, Math.round((R * .75 + B * .25) * .95)) * 3, b = Math.min(255, Math.round((R * .6 + G * .4) * 1.05)) * 3;          // wood is dark in the picture, and stays dark
      for (let n = 0; n < 3; n++) p[i + n] = wood[a + n] * pink + metal[b + n] * (1 - pink);
    }
    g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.anisotropy = 4; t.channel = map.channel; o.material.map = t; done.set(map, t); map.dispose();
  });
}

// Split one mesh into base and lid by triangle center height (model space).
export function splitAtSeam(mesh, seamY) {   // RUNS: exported for the treasure-room chest
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  const pos = g.attributes.position, keep = { base: [], lid: [] };
  for (let i = 0; i < pos.count; i += 3) {
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    (y > seamY ? keep.lid : keep.base).push(i);
  }
  const part = list => {
    const out = new THREE.BufferGeometry();
    for (const [name, attr] of Object.entries(g.attributes)) {
      const n = attr.itemSize, arr = new attr.array.constructor(list.length * 3 * n);
      list.forEach((i, k) => { for (let v = 0; v < 3; v++) for (let c = 0; c < n; c++) arr[(k * 3 + v) * n + c] = attr.array[(i + v) * n + c]; });
      out.setAttribute(name, new THREE.BufferAttribute(arr, n, attr.normalized));
    }
    return out;
  };
  return { base: part(keep.base), lid: part(keep.lid) };
}

// Soft round light used for the glow that pours out when the lid opens.
function glowSprite(color) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, '#ffffff'); r.addColorStop(.25, color); r.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = r; x.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  return s;
}

function chest3d(element, color) {
  const canvas = document.createElement('canvas'); canvas.className = 'chest3d';
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: false }); } catch { return null; }
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.26, .1, 30);
  cam.position.set(0, 1.5, 5.4); cam.lookAt(0, .1, 0);
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x4a2c66, 2));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2.5, 3.5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(color), 2.5); rim.position.set(-3, 2, -3); scene.add(rim);
  const inner = new THREE.PointLight(new THREE.Color(color), 0, 6); scene.add(inner);
  const pivot = new THREE.Group(); scene.add(pivot);
  const hinge = new THREE.Group(), beam = glowSprite(color);
  let live = true, start = performance.now(), opening = 0, raf = 0;
  loadChest().then(src => {
    if (!live) return;
    const m = src.clone(true);
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    const k = 2.1 / Math.max(size.x, size.y, size.z);   // about 2 units wide on screen
    const holder = new THREE.Group(); holder.scale.setScalar(k); holder.position.set(-mid.x * k, -box.min.y * k - .8, -mid.z * k);
    pivot.add(holder);
    m.updateMatrixWorld(true);
    m.traverse(o => {
      if (!o.isMesh) return;
      const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld);
      const tmp = new THREE.Mesh(geo, o.material), seamY = box.min.y + size.y * SEAM;
      const { base, lid } = splitAtSeam(tmp, seamY);
      const mat = o.material.clone(); mat.side = THREE.DoubleSide;
      // Wood color: Meshy painted it pink-purple; turn those parts (red and blue both above green) into dark walnut
      // so every rarity glow shows against it. Gold (red > green > blue) and the teal gem are left alone.
      mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; float pink = smoothstep(.0, .06, min(c.r, c.b) - c.g);
          float l = dot(c, vec3(.3,.59,.11));
          vec3 walnut = vec3(.36, .17, .08) * (.35 + 2.2 * l);
          diffuseColor.rgb = mix(c, walnut, pink); }`); };
      holder.add(new THREE.Mesh(base, mat));
      // Hinge along the back top edge of the base; the lid hangs from it.
      hinge.position.set(0, seamY, box.min.z); holder.add(hinge);
      const lidMesh = new THREE.Mesh(lid, mat); lidMesh.position.set(0, -seamY, -box.min.z); hinge.add(lidMesh);
      beam.position.set(mid.x, seamY + size.y * .05, mid.z); beam.scale.setScalar(size.x * .2); holder.add(beam);
      inner.position.set(0, (seamY - box.min.y) * k - .8 + .3, 0);
    });
    element.classList.add('has3d');
    const tick = now => {
      if (!live) return;
      const t = (now - start) / 1000, w = canvas.clientWidth, h = canvas.clientHeight;
      if (w && h && canvas.width !== Math.round(w * devicePixelRatio)) { renderer.setPixelRatio(devicePixelRatio); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (opening) {
        const p = Math.min(1, (now - opening) / OPEN_MS);
        const rattle = p < .35 ? Math.sin(p * 90) * .05 * (1 - p / .35) : 0;
        const lift = THREE.MathUtils.smoothstep(p, .3, 1);
        pivot.rotation.set(0, 0, rattle); pivot.position.y = .12 * lift;
        hinge.rotation.x = -OPEN_ANGLE * (1 - Math.pow(1 - lift, 3));   // lid swings back
        beam.material.opacity = .8 * lift; beam.scale.setScalar(size.x * (.3 + 1.1 * lift));
        inner.intensity = 2.5 * lift;
      } else {
        pivot.rotation.y = Math.sin(t * .7) * .3; pivot.position.y = Math.sin(t * 1.6) * .04;
        hinge.rotation.x = -.03 * (1 + Math.sin(t * 2.4));            // lid peeks a little: something is inside
        beam.material.opacity = .2 + .12 * Math.sin(t * 2.4); inner.intensity = .5 + .4 * Math.sin(t * 2.4);
      }
      renderer.render(scene, cam); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }).catch(err => console.warn('3D chest failed, using the drawn chest:', err));
  return {
    canvas,
    open() { opening = performance.now(); },
    dispose() { live = false; cancelAnimationFrame(raf); renderer.dispose(); renderer.forceContextLoss(); },
  };
}

export function createChest(color) {
  const element=document.createElement('button');
  element.className='coffer';
  element.setAttribute('aria-label','Open expedition chest');
  element.style.setProperty('--glint',color);
  element.innerHTML=`<svg viewBox="0 0 340 270" aria-hidden="true">
    <defs>
      <linearGradient id="brass" x2=".3" y2="1"><stop stop-color="#fff6aa"/><stop offset=".38" stop-color="#efac40"/><stop offset=".6" stop-color="#fff088"/><stop offset="1" stop-color="#a94e2c"/></linearGradient>
      <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#bf6577"/><stop offset=".32" stop-color="#7c3b61"/><stop offset="1" stop-color="#371f41"/></linearGradient>
    </defs>
    <ellipse cx="170" cy="235" rx="142" ry="20" fill="#130d25" opacity=".55"/>
    <g stroke="#381e37" stroke-width="6" stroke-linejoin="round">
      <path fill="url(#wood)" d="M42 129L61 83H279L298 129 287 224Q170 246 53 224Z"/>
      <path fill="var(--glint)" d="M42 129L61 83H279L298 129Z"/>
      <g class="lid">
        <path fill="url(#wood)" d="M34 131Q26 40 86 32Q170 22 254 32Q314 40 306 131Z"/>
        <path fill="none" stroke="#f2a066" d="M60 73Q170 59 280 73"/>
        <path fill="url(#brass)" d="M34 131Q26 40 86 32L114 29Q73 50 82 131ZM306 131Q314 40 254 32L226 29Q267 50 258 131Z"/>
        <path fill="url(#brass)" d="M31 110Q170 101 309 110V133H31Z"/>
      </g>
      <path fill="url(#wood)" d="M43 135H297L287 224Q170 246 53 224Z"/>
      <path fill="none" d="M51 171Q170 182 289 171M55 202Q170 217 286 202"/>
      <path fill="url(#brass)" d="M41 131H78L86 214H254L262 131H299L291 228Q170 249 49 228Z"/>
      <path fill="url(#brass)" d="M170 93L217 126 205 165 170 189 135 165 123 126Z"/>
      <path fill="var(--glint)" d="M170 110L196 135 170 167 144 135Z"/>
      <path fill="#fff" stroke="none" d="M168 118L173 134 188 136 173 140 168 152 164 140 153 136 164 132Z"/>
    </g></svg>${sparks()}`;
  const c3=chest3d(element,color);
  if(c3)element.prepend(c3.canvas);
  return {element,
    open(){element.classList.add('opening');element.disabled=true;c3?.open();},
    dispose(){c3?.dispose();element.remove();}};
}

export function sparks(){
  return '<span class="sparks" aria-hidden="true">'+Array.from({length:8},(_,i)=>
    `<i style="--angle:${i*45}deg">${icon('sparkle')}</i>`).join('')+'</span>';
}
