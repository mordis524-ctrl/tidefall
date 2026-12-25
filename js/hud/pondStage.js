// GLASS TIDE: what the hero stands in while the Bag is open: the night pond (the whole background), the moon behind him and the
// big glass lily pad under his feet. Used by js/heroStage.js as `scenery`. Colors and sizes: POND in js/data/glassTide.js.
//   back()               the background texture for this window size
//   root                 the moon and the pad (shown and hidden by the stage)
//   place(p, camera, w)  every frame: p = his feet; w = how wide a pet standing alone is (null = the hero)
import * as THREE from 'three';
import { POND as P } from '../data/glassTide.js';
import { NEW } from '../data/newLooks.js';

const HERO = 1.9, load = f => { const im = new Image(); im.decoding = 'async'; im.src = P.art + f; return im; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

function moonTexture() {
  const S = 512, c = canvas(S, S), g = c.getContext('2d'), m = S / 2, r = S * .27;
  const halo = g.createRadialGradient(m, m, r * .9, m, m, m); halo.addColorStop(0, P.moonGlow + 'b0'); halo.addColorStop(.3, P.moonGlow + '4a'); halo.addColorStop(1, P.moonGlow + '00');
  g.fillStyle = halo; g.fillRect(0, 0, S, S);
  const disc = g.createRadialGradient(m - r * .25, m - r * .3, 0, m, m, r); disc.addColorStop(0, P.moon[0]); disc.addColorStop(.93, P.moon[1]); disc.addColorStop(1, P.moon[1] + '00');
  g.fillStyle = disc; g.beginPath(); g.arc(m, m, r, 0, 7); g.fill();
  return texture(c);
}
// The pad with rings running out over the water, and the soft shadow of whoever stands on it. 2 x 1; the pad is half the width.
function padTexture(im) {
  const W = 1720, H = 860, c = canvas(W, H), g = c.getContext('2d'), w = W / 2, h = w * im.naturalHeight / im.naturalWidth;
  g.strokeStyle = P.ring; g.lineWidth = 4;
  for (const [k, a] of [[1.2, .75], [1.45, .5], [1.72, .28]]) { g.globalAlpha = a; g.beginPath(); g.ellipse(W / 2, H / 2, w / 2 * k, h / 2 * k, 0, 0, 7); g.stroke(); }
  g.globalAlpha = 1; g.drawImage(im, W / 2 - w / 2, H / 2 - h / 2, w, h);
  g.save(); g.translate(W / 2, H / 2 - h * .02); g.scale(1, h / w); const s = g.createRadialGradient(0, 0, 0, 0, 0, w * .27); s.addColorStop(0, 'rgba(2,30,48,.62)'); s.addColorStop(.55, 'rgba(2,30,48,.36)'); s.addColorStop(1, 'rgba(2,30,48,0)'); g.fillStyle = s; g.fillRect(-w / 2, -w / 2, w, w); g.restore();
  return texture(c);
}

export function createPond() {
  const root = new THREE.Group(); root.name = 'pond'; root.visible = false;
  const plane = order => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = order; m.visible = false; m.frustumCulled = false; root.add(m); return m; };
  const moon = plane(-3), pad = plane(-2), v = new THREE.Vector3();
  let back = null, made = '', art = null, padArt = null;
  function fetchArt() {   // asked for a moment after the game starts, so the first Bag opens on a finished picture
    if (art) return; art = load(P.back); padArt = load(P.pad); art.onload = () => { made = ''; };
    padArt.onload = () => { pad.material.map = padTexture(padArt); pad.material.needsUpdate = true; pad.visible = true; };
    moon.material.map = moonTexture(); if (NEW.smallFixes) moon.material.needsUpdate = true;   /* its paint may have been built behind the loading screen, without a picture: then it stayed a white box */ moon.visible = true;
  }
  // stands `far` meters behind him but looks as if it were right where he is, so it can never cut into him
  const behind = (m, camera, x, y, z, w, h, far) => { v.set(x, y, z).sub(camera.position); const k = 1 + far / Math.max(.5, -v.z); m.position.copy(camera.position).addScaledVector(v, k); m.scale.set(w * k, h * k, 1); };
  return {
    root, fetchArt,
    back() {
      const key = innerWidth + 'x' + innerHeight; if (back && made === key) return back; made = key; fetchArt();
      const W = Math.min(1920, Math.round(innerWidth * Math.min(2, devicePixelRatio || 1))), H = Math.round(W * innerHeight / innerWidth), c = canvas(W, H), g = c.getContext('2d');
      const deep = g.createLinearGradient(0, 0, 0, H); P.deep.forEach((q, i) => deep.addColorStop(i / (P.deep.length - 1), q)); g.fillStyle = deep; g.fillRect(0, 0, W, H);
      if (art.complete && art.naturalWidth) { const k = Math.max(W / art.naturalWidth, H / art.naturalHeight), w = art.naturalWidth * k, h = art.naturalHeight * k; g.drawImage(art, (W - w) / 2, (H - h) / 2, w, h); }
      back?.dispose(); return back = texture(c);
    },
    place(p, camera, petWidth) {
      const size = petWidth ? petWidth * P.petPad / P.padWidth : HERO;   // everything grows and shrinks with who stands there
      const mw = size * P.moonSize / .27; behind(moon, camera, p.x, p.y + size * P.moonUp * .5, p.z, mw, mw, 2.4);
      const w = size * P.padWidth * 2; behind(pad, camera, p.x, p.y - size * P.padDrop, p.z, w, w / 2, 1.5);
    },
  };
}
