// NEW TOWNSMEN, the row to look at (switch `newTownsmen`, only in Hoist): Nolan, Nell and four townspeople made of one body stand side by side in the real village.
// With `newTownswomen` four women made of the owner's townswoman stand between them.
// The key 9 changes what the townspeople do: stand, talk, wave, walk up and down. Nobody of the village changes. It is only fetched when a switch is on.
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from '../models.js';
import { dyeMap, dyeReady, lookMaterial, markHead } from './dye.js';
import { actorMaterial } from '../graphics/actors.js';
import { createSoulBody } from '../soulDemo/soulBody.js';
import { SOUL_BODIES } from '../data/soulBodies.js';
import { createBodies } from '../town/bodies.js';
import { NEW } from '../data/newLooks.js';

// where they stand, from his left to his right. set = their line in townsman2 and townswoman, js/data/packPeople.js. Nolan and Nell in the middle
const MEN = NEW.tessShow /* ?tessShow */ ? [['townswoman', 2, -1], ['tess', 0, 2], ['townsman2', 1, 3]] : NEW.wendellShow /* NEWWENDELL */ ? [['townswoman', 1, -1], ['wendell', 0, 2], ['townsman2', 1, 3]] : NEW.newTownswomen ? [['townswoman', 4, -4], ['townsman2', 1, -3], ['townswoman', 1, -2], ['townsman2', 3, -1], ['townsman2', 2, 2], ['townswoman', 2, 3], ['townsman2', 4, 4], ['townswoman', 3, 5]] : [['townsman2', 1, -2], ['townsman2', 3, -1], ['townsman2', 2, 2], ['townsman2', 4, 3]];
const NAMES = NEW.tessShow ? 'Baker, Nolan, Nell, Tess, dockhand' : NEW.wendellShow ? 'Market seller, Nolan, Nell, Old Wendell, dockhand' : NEW.newTownswomen ? 'Older woman, dockhand, market seller, farmer, Nolan, Nell, baker, net mender, shopkeeper, woman baker' : 'Dockhand, farmer, Nolan, Nell, baker, shopkeeper', NOLAN = 0, NELL = 1, GAP = NEW.newTownswomen ? .86 : 1.05, AHEAD = NEW.newTownswomen ? 5.2 : 4.6/* ten in a row fit into one look */, ASIDE = NEW.newTownswomen ? -2.95 : -3.4/* so the hero doesn't stand in front of them */, KEY = 'Digit9', WALK = 1.25, wait = ms => new Promise(r => setTimeout(r, ms));
const DO = [['', 'standing'], ['talk', 'talking'], ['wave', 'waving'], ['walk', 'walking up and down']];
export function createTownShow({ scene, player, free = () => true }) {
  const spot = new THREE.Vector3(); let nell = null, nolan = null, crew = null, ready = false, placed = false, face = 0, now = 0, clock = 0;
  async function hero() {
    const key = 'heroNolan'; needModel(key); while (!MODELS[key].ready && !MODELS[key].failed) await wait(60); dyeMap(key); while (!dyeReady(key)) await wait(60); markHead(MODELS[key]);
    const b = spawnModel(key), idle = b.acts.idle || b.acts.run, g = new THREE.Group(); for (const a of new Set(Object.values(b.acts))) if (a !== idle) a.stop(); idle.enabled = true; idle.setEffectiveWeight(1); idle.play();
    b.body.traverse(o => { if (!o.isMesh || o.userData.ol) return; o.castShadow = true; if (o.isSkinnedMesh) { o.material = lookMaterial(o.material, {}, dyeMap(key)); actorMaterial(o.material, 'hero'); } }); g.add(b.body); scene.add(g); nolan = { g, b };
  }
  const loaded = Promise.all([hero(), createSoulBody(SOUL_BODIES.nell, { scene }).then(b => { nell = b; }), createBodies({ scene, people: MEN.map(([look, set]) => ({ id: look + set, look, set })) }).then(b => { crew = b; })]).then(() => { ready = true; }).catch(e => { console.warn('town show:', e.message); });
  const bar = document.createElement('div'), sign = document.createElement('div'); bar.style.cssText = 'position:fixed;left:16px;top:38%;width:250px;z-index:60;display:none;text-align:center;font:700 16px Nunito,sans-serif;color:#fff;text-shadow:0 1px 3px #000';
  sign.style.cssText = 'font:700 18px Nunito,sans-serif;padding:12px 16px;border-radius:12px;border:2px solid #f3d38a;color:#fff;background:#22314dee;margin:0 auto 6px'; bar.append(sign, NAMES); document.body.append(bar);
  const say = () => { sign.textContent = `They are ${DO[now][1]}. Press 9 for the next one`; for (const m of crew.list) { const n = DO[now][0]; m.say(n === 'talk'); m.pose(n === 'wave' ? n : ''); m.walk(n === 'walk'); } }, next = () => { if (!ready) return; now = (now + 1) % DO.length; clock = 0; say(); };
  addEventListener('keydown', e => { if (e.code === KEY && !e.repeat && !/INPUT|TEXTAREA/.test(e.target?.tagName)) next(); });
  function place() { face = player.rotation.y; const s = Math.sin(face), c = Math.cos(face); spot.set(player.position.x + s * AHEAD - c * ASIDE, 0, player.position.z + c * AHEAD + s * ASIDE); placed = true; say(); bar.style.display = 'block'; }
  const at = (side, ahead = 0) => [spot.x - Math.cos(face) * GAP * side - Math.sin(face) * ahead, spot.z + Math.sin(face) * GAP * side - Math.cos(face) * ahead];          // side: minus = the player's left. ahead: toward the player
  return {
    ready: () => ready, loaded, next, at, player, get crew() { return crew; }, get nell() { return nell; }, fight: false, get doing() { return DO[now][0]; },
    update(dt) {
      if (!ready) return; if (!placed) { if (!free()) return; place(); } const look = face + Math.PI; clock += dt;
      const [x, z] = at(NOLAN); nolan.g.position.set(x, 0, z); nolan.g.rotation.y = look; nolan.b.mixer.update(dt);
      const [nx, nz] = at(NELL); nell.step(dt, { x: nx, z: nz, y: 0, face: look, vx: 0, vz: 0, fight: !!globalThis.tfTown?.fight, down: false, a: 1, look: null, watch: false, hot: 0 });
      crew.list.forEach((m, i) => {
        let go = 0, turn = 0; if (DO[now][0] === 'walk') { const LONG = 3.2, t = Math.max(0, clock - i * .5) * WALK / LONG, k = t % 2, e = Math.min(1, (k % 1) * LONG / .5); go = (k < 1 ? k : 2 - k) * LONG; turn = t < 1 ? 0 : k < 1 ? Math.PI * (1 - e) : Math.PI * e; m.walk(t > 0); }          // toward the player, around, and back
        const [mx, mz] = at(MEN[i][2], go); m.root.position.set(mx, 0, mz); m.root.rotation.y = look + turn;
      });
      crew.update(dt, player.position);
    },
  };
}
