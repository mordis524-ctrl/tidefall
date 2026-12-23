// ITEMS IN 3D: the small see-through renderer both places use. Made when needed, thrown away completely afterwards.
//   makeStage(canvas) -> { renderer, scene, cam, dispose }   null when the browser can't give a drawing context
import * as THREE from 'three';
import { ITEM_LIGHT as L } from '../data/itemShow.js';
import { ADD } from './itemModels.js';

export function lightScene(scene) {
  scene.add(new THREE.HemisphereLight(L.sky, L.ground, L.fill));
  const key = new THREE.DirectionalLight(L.key, L.keyPower); key.position.set(...L.keyFrom); scene.add(key);
}
export function makeStage(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return null; }
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 40); lightScene(scene);
  return { renderer, scene, cam, dispose() { renderer.dispose(); renderer.forceContextLoss(); } };
}
// Swinging either side of the best face (js/data/itemShow.js sway). t = seconds since it settled: starts exactly on the face and eases in.
export const swayAt = (t, far, time, phase = 0) => { const k = Math.min(1, Math.max(0, t / 1.6)); return far * k * k * (3 - 2 * k) * Math.sin(t / time * 6.283 + phase); };

// soft light pictures, drawn once per stage
export function lightArt() {
  const make = (w, fn) => { const c = document.createElement('canvas'); c.width = c.height = w; fn(c.getContext('2d'), w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const soft = stops => (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [at, a] of stops) r.addColorStop(at, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, w, w); };
  const halo = make(128, soft([[0, 1], [.25, .62], [.55, .2], [.8, .05], [1, 0]]));
  const rays = make(512, (g, w) => {
    g.translate(w / 2, w / 2);
    for (let i = 0; i < 22; i++) {
      const long = .62 + .38 * Math.abs(Math.sin(i * 2.7)), half = .035 + .05 * Math.abs(Math.sin(i * 1.9 + 1)), R = w / 2 * long, k = g.createRadialGradient(0, 0, 0, 0, 0, R);
      k.addColorStop(0, 'rgba(255,255,255,.55)'); k.addColorStop(.35, 'rgba(255,255,255,.32)'); k.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.rotate(i / 22 * Math.PI * 2 + Math.sin(i * 5) * .1); g.filter = 'blur(2px)'; g.fillStyle = k; g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * half); g.lineTo(R, R * half); g.fill(); g.restore();
    }
  });
  return { halo, rays, dispose() { halo.dispose(); rays.dispose(); } };
}
export const lightSprite = (map, color, order = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ ...ADD, map, color, opacity: 0, depthTest: false })); s.renderOrder = order; return s; };
