// REAL METAL for the owner's own weapons (rows with `metal` in NEW_ARMS, js/data/newLooks.js): steel that mirrors a small painted sky, leather that
// doesn't, and runes, eyes and crystals with a light of their own. The other weapons keep the cartoon paint (toonOf in js/core.js).
// metal: { shine: how strongly it mirrors, glow: how bright the runes and crystals are, bumps: how deep the fine detail is }
// The sky is a plain picture, not a finished light map, so the cards and the Bag, which draw with a renderer of their own, can use it too.
import * as T from 'three';

let sky = null;
// what the steel mirrors: a cool bright sky, a warm line at the horizon, a dark violet ground and three soft windows. Bright next to dark is what makes metal look like metal.
function mirror() {
  if (sky) return sky; const W = 128, H = 64, a = new Float32Array(W * H * 4), S = (l, h, x) => { const t = Math.min(1, Math.max(0, (x - l) / (h - l))); return t * t * (3 - 2 * t); };
  const windows = [[.16, .74, .055, .17, [7.5, 7.2, 6.8]], [.47, .66, .03, .24, [4.2, 4.9, 6.4]], [.79, .78, .075, .10, [5.6, 5.4, 6.2]]];   // place across, height, half width, half height, light
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + .5) / W, v = (y + .5) / H, i = (y * W + x) * 4, up = S(.5, .95, v), low = S(.5, .18, v), line = Math.exp(-(((v - .515) / .035) ** 2));
    const c = [.30 + .34 * up, .34 + .42 * up, .48 + .62 * up].map((q, k) => q * (1 - low) + [.045, .032, .075][k] * low + [1.5, .95, .6][k] * line * .55);
    for (const [wu, wv, hu, hv, L] of windows) { let d = Math.abs(u - wu); d = Math.min(d, 1 - d); const k = (1 - S(hu * .55, hu, d)) * (1 - S(hv * .6, hv, Math.abs(v - wv))); for (let j = 0; j < 3; j++) c[j] += L[j] * k; }
    a[i] = c[0]; a[i + 1] = c[1]; a[i + 2] = c[2]; a[i + 3] = 1;
  }
  sky = new T.DataTexture(a, W, H, T.RGBAFormat, T.FloatType); sky.mapping = T.EquirectangularReflectionMapping; sky.colorSpace = T.LinearSRGBColorSpace; sky.minFilter = sky.magFilter = T.LinearFilter; sky.generateMipmaps = false; sky.needsUpdate = true; return sky;
}
export function metalOf(m, { shine = 1, glow = 1, bumps = 1 } = {}) {
  const o = new T.MeshStandardMaterial({ map: m.map, normalMap: m.normalMap, normalScale: new T.Vector2(bumps, bumps), roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap, roughness: 1, metalness: 1, aoMap: m.aoMap, aoMapIntensity: .9,
    emissiveMap: m.emissiveMap, emissive: new T.Color(1, 1, 1), emissiveIntensity: glow, envMap: mirror(), envMapIntensity: shine });
  for (const t of [m.map, m.normalMap]) if (t) t.anisotropy = 4;
  if (m.transparent) { o.transparent = true; o.opacity = m.opacity; o.depthWrite = false; o.emissiveIntensity = glow * .2; }   // glass: what is inside stays visible
  o.name = m.name; return o;
}
