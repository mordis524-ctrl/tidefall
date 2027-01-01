// THE NEW MINNOW, the row to look at (?minnowShow in Hoist): she stands between the new Nolan and Nell in the real village. Key 9 = her next motion, 8 = other colors, 7 = bracelet on and off.
// A test, nothing of the game: it is only fetched when the link asks for it.
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from '../models.js';
import { dyeMap, dyeReady, lookMaterial, markHead } from './dye.js';
import { actorMaterial } from '../graphics/actors.js';
import { createSoulBody } from '../soulDemo/soulBody.js';
import { SOUL_BODIES } from '../data/soulBodies.js';
import { createMinnowBody } from './minnowBody.js';
import { MINNOW_SEAT } from '../data/minnowLook.js';
import { toonOf } from '../core.js';

const GAP = 1.15, AHEAD = 4.6, ASIDE = -1.9/* so the hero doesn't stand in front of them */, NOLAN = -1, NELL = 1, wait = ms => new Promise(r => setTimeout(r, ms));
const DO = [['stand', 'Standing'], ['walk', 'Walking'], ['run', 'Running'], ['talk', 'Talking'], ['wave', 'Waving'], ['sit', 'Sitting'], ['sleep', 'Sleeping']], ROUND = { walk: [1.15, 1.35], run: [4.0, 2.5] };          // meters a second, how big her circle is
const COLORS = [[{}, 'Her own colors'], [{ hair: '#6b3f22', eyes: '#4a7fc0', dress: '#8a5fb0', ribbon: '#40265c', edge: '#40265c' }, 'Brown hair, blue eyes, purple dress'], [{ hair: '#a8442a', eyes: '#6f9a3a', dress: '#d9b25a', ribbon: '#8c3a2c', edge: '#8c3a2c' }, 'Red hair, green eyes, yellow dress'], [{ hair: '#2c2a33', eyes: '#8a5a32', dress: '#c9566a', ribbon: '#f0e2c8', edge: '#7c2a3c' }, 'Black hair, brown eyes, red dress']];
export function createMinnowShow({ scene, player, free = () => true }) {
  const spot = new THREE.Vector3(), her = createMinnowBody({ scene }), wood = (g, c) => { const m = new THREE.Mesh(g, toonOf(new THREE.MeshStandardMaterial({ color: c }))); m.visible = false; m.castShadow = m.receiveShadow = true; scene.add(m); return m; }; let nell = null, nolan = null, here = false, placed = false, face = 0, now = 0, tint = 0, on = true, way = 0;
  const stool = wood(new THREE.CylinderGeometry(.24, .21, MINNOW_SEAT - .03, 18).translate(0, (MINNOW_SEAT - .03) / 2, 0), '#8a5f3c'), mat = wood(new THREE.BoxGeometry(1.05, .03, 2.0).translate(0, .015, 0), '#c8a06a');
  async function hero() {
    const key = 'heroNolan'; needModel(key); while (!MODELS[key].ready && !MODELS[key].failed) await wait(60); dyeMap(key); while (!dyeReady(key)) await wait(60); markHead(MODELS[key]);
    const b = spawnModel(key), idle = b.acts.idle || b.acts.run, g = new THREE.Group(); for (const a of new Set(Object.values(b.acts))) if (a !== idle) a.stop(); idle.enabled = true; idle.setEffectiveWeight(1); idle.play();
    b.body.traverse(o => { if (!o.isMesh || o.userData.ol) return; o.castShadow = true; if (o.isSkinnedMesh) { o.material = lookMaterial(o.material, {}, dyeMap(key)); actorMaterial(o.material, 'hero'); } }); g.add(b.body); scene.add(g); nolan = { g, b };
  }
  const loaded = Promise.all([hero(), createSoulBody(SOUL_BODIES.nell, { scene }).then(b => { nell = b; }), (async () => { while (!her.ready()) await wait(60); })()]).then(() => { here = true; }).catch(e => { console.warn('minnow show:', e.message); });
  const bar = document.createElement('div'), sign = document.createElement('div'), more = document.createElement('div'); bar.style.cssText = 'position:fixed;left:16px;top:36%;width:260px;z-index:60;display:none;text-align:center;font:700 16px Nunito,sans-serif;color:#fff;text-shadow:0 1px 3px #000';
  sign.style.cssText = 'font:700 20px Nunito,sans-serif;padding:12px 16px;border-radius:12px;border:2px solid #f3d38a;color:#fff;background:#22314dee;margin:0 auto 6px'; bar.append(sign, more); document.body.append(bar);
  function say() {
    const n = DO[now][0]; sign.textContent = `${DO[now][1]}. Press 9 for the next one`; more.textContent = `New Nolan, new Minnow, Nell. 8 = colors (${COLORS[tint][1]}). 7 = bracelet ${on ? 'off' : 'on'}`; stool.visible = n === 'sit'; mat.visible = n === 'sleep'; way = 0;
    her.play(n === 'sit' ? 'sitDown' : n, { speed: ROUND[n]?.[0], soft: n === 'sleep' || her.doing === 'sleep' ? 0 : .28 });
  }
  const next = () => { if (here) { now = (now + 1) % DO.length; say(); } }, colors = () => { if (here) { tint = (tint + 1) % COLORS.length; her.colors(COLORS[tint][0]); say(); } }, shells = () => { if (here) { on = !on; her.bracelet(on); say(); } };
  addEventListener('keydown', e => { if (e.repeat || /INPUT|TEXTAREA/.test(e.target?.tagName)) return; if (e.code === 'Digit9') next(); else if (e.code === 'Digit8') colors(); else if (e.code === 'Digit7') shells(); });
  function place() { face = player.rotation.y; const s = Math.sin(face), c = Math.cos(face); spot.set(player.position.x + s * AHEAD - c * ASIDE, 0, player.position.z + c * AHEAD + s * ASIDE); placed = true; say(); bar.style.display = 'block'; }
  const at = (side, ahead = 0) => [spot.x - Math.cos(face) * GAP * side - Math.sin(face) * ahead, spot.z + Math.sin(face) * GAP * side - Math.cos(face) * ahead];          // side: minus = the player's left. ahead: toward the player
  return {
    ready: () => here, loaded, next, colors, shells, at, player, her, get nell() { return nell; }, get nolan() { return nolan; }, get doing() { return DO[now][0]; }, get spot() { return spot; },
    update(dt) {
      if (!here) return; if (!placed) { if (!free()) return; place(); } const look = face + Math.PI, n = DO[now][0], r = her.root;
      const [x, z] = at(NOLAN); nolan.g.position.set(x, 0, z); nolan.g.rotation.y = look; nolan.b.mixer.update(dt); const [nx, nz] = at(NELL); nell.step(dt, { x: nx, z: nz, y: 0, face: look, vx: 0, vz: 0, fight: false, down: false, a: 1, look: null, watch: false, hot: 0 });
      let [mx, mz] = at(0), turn = look; if (ROUND[n]) { const [v, size] = ROUND[n]; way += v * dt / size; const [cx, cz] = at(0, size); mx = cx + Math.sin(face + way) * size; mz = cz + Math.cos(face + way) * size; turn = face + way + Math.PI / 2; } else if (n === 'sleep') { [mx, mz] = at(0, .9); turn = look + Math.PI / 2; }
      r.position.set(mx, 0, mz); r.rotation.y = turn; stool.position.set(mx, 0, mz); mat.position.set(mx, 0, mz); mat.rotation.y = turn + Math.PI / 2; if (her.face) her.face.look = ['stand', 'talk', 'wave', 'sit'].includes(n) ? player : null; her.update(dt);
    },
  };
}
