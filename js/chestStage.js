// Renderer boundary for assets/models/ui/chest.glb. Keep the button as the
// interaction target, and return {element, open, dispose} from either renderer.
// The 3D chest (Meshy "Legendary Chest") draws in its own small canvas over the drawn chest; if the model or
// WebGL fails, the drawn SVG chest below stays. Its stone texture is recolored by brightness: dark = deep purple,
// light raised trim = gold, and it glows in the best item's rarity color.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const CHEST_URL = 'assets/models/ui/chest.glb';
const PALETTE = { low: '#2a1542', mid: '#7b3fa0', high: '#e89a1c' };   // dark, middle, light (recolor of the stone)
let chestModel;   // Promise of the loaded scene, shared by every opening
const loadChest = () => chestModel ??= new GLTFLoader().loadAsync(CHEST_URL).then(g => g.scene);

function recolor(material, glow) {
  material.metalness = .25; material.roughness = .55; material.normalScale?.set(1.4, 1.4);
  material.onBeforeCompile = s => {
    s.uniforms.cLow = { value: new THREE.Color(PALETTE.low) };
    s.uniforms.cMid = { value: new THREE.Color(PALETTE.mid) };
    s.uniforms.cHigh = { value: new THREE.Color(PALETTE.high) };
    s.uniforms.cGlow = glow;
    s.vertexShader = 'varying vec3 vObj;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj = position;');
    // Gold parts by shape (model units, chest about 2 wide): wings and crest on top, corner posts, feet, front emblem.
    // Everything else is purple wood. The stone texture's brightness stays as painted detail.
    s.fragmentShader = 'uniform vec3 cLow,cMid,cHigh,cGlow;\nvarying vec3 vObj;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float l = smoothstep(.02, .35, dot(diffuseColor.rgb, vec3(.3,.59,.11)));
          float gold = max(max(smoothstep(.4, .48, vObj.y), smoothstep(.84, .9, abs(vObj.x))), max(smoothstep(-.7, -.76, vObj.y),
            smoothstep(.22, .17, abs(vObj.x)) * smoothstep(.5, .56, vObj.z) * step(-.5, vObj.y)));
          vec3 wood = mix(cLow, cMid, l);
          vec3 trim = cHigh * (.45 + .75 * l);
          diffuseColor.rgb = mix(wood, trim, gold); diffuseColor.a = 1.; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += cGlow;`);
  };
  material.needsUpdate = true;
}

function chest3d(element, color) {
  const canvas = document.createElement('canvas'); canvas.className = 'chest3d';
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: false }); } catch { return null; }
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.26, .1, 30);
  cam.position.set(0, 1.4, 5.6); cam.lookAt(0, .05, 0);
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x4a2c66, 1.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(2.5, 3.5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(color), 3); rim.position.set(-3, 2, -3); scene.add(rim);
  const pivot = new THREE.Group(); scene.add(pivot);
  const glow = { value: new THREE.Color(color).multiplyScalar(.03) };
  let live = true, start = performance.now(), opening = 0, raf = 0;
  loadChest().then(src => {
    if (!live) return;
    const m = src.clone(true);
    m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); recolor(o.material, glow); } });
    pivot.add(m); element.classList.add('has3d');
    const tick = now => {
      if (!live) return;
      const t = (now - start) / 1000, w = canvas.clientWidth, h = canvas.clientHeight;
      if (w && h && (canvas.width !== Math.round(w * devicePixelRatio))) { renderer.setPixelRatio(devicePixelRatio); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (opening) {
        const k = Math.min(1, (now - opening) / 700);
        pivot.rotation.z = Math.sin(k * 40) * .09 * (1 - k);                 // rattle
        pivot.scale.setScalar(1 + .28 * k * k); pivot.position.y = .3 * k;   // swell and rise
        glow.value.set(color).multiplyScalar(.06 + 1.4 * k * k);             // burst of rarity light
      } else {
        pivot.rotation.y = Math.sin(t * .7) * .35; pivot.position.y = Math.sin(t * 1.6) * .04;
        glow.value.set(color).multiplyScalar(.03 + .03 * (1 + Math.sin(t * 2.4)));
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
    `<i style="--angle:${i*45}deg">✦</i>`).join('')+'</span>';
}
