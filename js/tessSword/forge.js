// AT THE COLD FORGE (switch `tessSword`), in Hoist: the ore out of the sky lies beside Tess, and while she works on it the picture goes dark and one only hears her small hammer. Words and numbers: js/data/tessSword.js.
//   const forge = createForge({ root, H, at, sfx }); forge.story(hero, event, town) is called by js/land/hoist/tales.js
import * as THREE from 'three';
import { FORGE as F, QUEST } from '../data/tessSword.js';
import { has, settle } from './rules.js';
export function createForge({ root, H, at, yaw = 0, sfx }) {
  const g = new THREE.IcosahedronGeometry(F.size, 1), p = g.attributes.position, col = [], c = new THREE.Color(), v = new THREE.Vector3(), dice = (a, b, d) => { const s = Math.sin(a * 41.3 + b * 78.2 + d * 23.7) * 43758.5; return s - Math.floor(s); };          // no index: every corner moves with its place, so it stays closed
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .34 * (dice(+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)) - .45); p.setXYZ(i, v.x * k * 1.45, v.y * k * .8, v.z * k); }
  for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, n = i / 3; c.set(x > F.size * .3 ? F.burnt[n % 2] : n % 11 === 4 ? F.colors[2] : F.colors[0]).lerp(new THREE.Color(F.colors[3]), x > F.size * .3 ? 0 : Math.max(0, Math.min(1, .5 - y / F.size * .8 + .18 * (n % 3 - 1)))); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const ore = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: F.glow, flatShading: true })); ore.castShadow = true; ore.userData.painted = true; ore.name = 'nv:skyOre'; ore.position.set(at[0], H.groundAt(...at) + F.up, at[1]); ore.rotation.set(.1, yaw + F.turn, .06); root.add(ore);
  let busy = false, dark = null;
  async function work(town) {
    if (busy) return; busy = true; const m = await import('../game/index.js'), G = m.G; if (!dark) { dark = document.createElement('div'); dark.style.cssText = 'position:fixed;inset:0;z-index:60;background:#070a18;opacity:0;pointer-events:none;transition:opacity .7s'; document.body.append(dark); void dark.offsetWidth; }
    town.hush = true; G.paused = true; G.running = false; dark.style.opacity = 1; const wait = s => new Promise(r => setTimeout(r, s * 1000)); await wait(.9); for (const s of F.taps) { sfx('clinkHigh', { volume: .55, pitch: .82 + .1 * (s * 7 % 1) }); await wait(s); } await wait(.5); ore.visible = false;
    dark.style.opacity = 0; await wait(.6); G.paused = false; G.running = !!G.hero && !m.st.dead; town.hush = false; busy = false; town.quests?.tell([{ type: 'scene', id: 'hw.sword', quest: QUEST }]);
  }
  return { get busy() { return busy; }, story(hero, e, town) { if (!e) settle(hero); const q = hero.quests?.[QUEST]; town.sober = !hero.scaling?.beaten?.drownedKeep?.length; if (!busy) ore.visible = !has(hero, 'made') && q?.step !== 'sword'; if (e?.type === 'step' && e.quest === QUEST && e.step === 'sword') setTimeout(() => work(town), 60); } };
}
