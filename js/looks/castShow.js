// CAST LOOK, the row to compare (?castShow in Hoist): Nolan, Nell and Minnow stand side by side in the real village, and the key 9 changes Nolan and Minnow between before and after.
// A test, nothing of the game: it is only fetched when the link asks for it. The hero one steers always wears the new look.
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from '../models.js';
import { dyeMap, dyeReady, lookMaterial, markHead } from './dye.js';
import { actorMaterial } from '../graphics/actors.js';
import { createSoulBody } from '../soulDemo/soulBody.js';
import { SOUL_BODIES } from '../data/soulBodies.js';

const GAP = 1.15, AHEAD = 4.2, ASIDE = -1.9/* so he doesn't stand in front of them */, KEY = 'Digit9', wait = ms => new Promise(r => setTimeout(r, ms));
export function createCastShow({ scene, player, free = () => true }) {
  const row = new THREE.Group(), people = []; row.name = 'castShow'; scene.add(row); let nell = null, ready = false, fresh = true, placed = false, face = 0, clock = 0; const spot = new THREE.Vector3();
  async function stand(key, side, isNew) {
    needModel(key); while (!MODELS[key].ready && !MODELS[key].failed) await wait(60); const hero = /Nolan/.test(key), g = new THREE.Group(); if (hero) { dyeMap(key); while (!dyeReady(key)) await wait(60); markHead(MODELS[key]); }
    const b = spawnModel(key), idle = b.acts.idle || b.run; for (const a of new Set(Object.values(b.acts))) if (a !== idle) a.stop(); idle.enabled = true; idle.setEffectiveWeight(1); idle.play(); idle.time = 0;
    b.body.traverse(o => { if (!o.isMesh || o.userData.ol) return; o.castShadow = true; if (hero && o.isSkinnedMesh) { o.material = lookMaterial(o.material, {}, dyeMap(key)); actorMaterial(o.material, 'hero'); } }); g.add(b.body); row.add(g);
    // Minnow's own idle turns her around: she stays near the moment in which she looks ahead most
    let best = null; if (!hero) {
      let sk = null; b.body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) sk = o.skeleton; }); const parts = ['Head', 'Spine2'].map(n => sk.bones.findIndex(o => o.name.replace(':', '') === 'mixamorig' + n)).filter(n => n >= 0), m = new THREE.Matrix4(), v = new THREE.Vector3(); let top = -9; idle.paused = true;
      for (let i = 0; i < 60; i++) { idle.time = idle.getClip().duration * i / 60; b.mixer.update(0); b.body.updateMatrixWorld(true); let k = 0; for (const n of parts) k += v.set(0, 0, 1).transformDirection(m.multiplyMatrices(sk.bones[n].matrixWorld, sk.boneInverses[n])).z; if (k > top) { top = k; best = idle.time; } }
    }
    people.push({ g, b, side, isNew, idle, best });
  }
  const loaded = Promise.all([stand('before_heroNolan', -1, false), stand('heroNolan', -1, true), stand('before_minnow', 1, false), stand('minnow', 1, true), createSoulBody(SOUL_BODIES.nell, { scene }).then(b => { nell = b; })]).then(() => { ready = true; }).catch(e => { console.warn('cast show:', e.message); });
  const bar = document.createElement('div'), sign = document.createElement('div'); bar.id = 'castShow'; bar.style.cssText = 'position:fixed;left:16px;top:38%;width:250px;z-index:60;display:none;text-align:center;font:700 16px Nunito,sans-serif;color:#fff;text-shadow:0 1px 3px #000';
  sign.style.cssText = 'font:700 20px Nunito,sans-serif;padding:12px 16px;border-radius:12px;border:2px solid #f3d38a;color:#fff;background:#22314dee;margin:0 auto 6px'; bar.append(sign, 'Nolan, Nell, Minnow. The Nolan you steer always has the new look.'); document.body.append(bar);
  const say = () => { sign.textContent = fresh ? 'NEW look. Press 9 for the old one' : 'OLD look. Press 9 for the new one'; sign.style.borderColor = fresh ? '#8fe0a0' : '#f3a08a'; for (const p of people) p.g.visible = p.isNew === fresh; }, flip = () => { fresh = !fresh; say(); };
  addEventListener('keydown', e => { if (e.code === KEY && !e.repeat && !/INPUT|TEXTAREA/.test(e.target?.tagName)) flip(); });
  function place() {
    face = player.rotation.y; const s = Math.sin(face), c = Math.cos(face); spot.set(player.position.x + s * AHEAD - c * ASIDE, 0, player.position.z + c * AHEAD + s * ASIDE); placed = true; say(); bar.style.display = 'block';
  }
  const at = side => [spot.x - Math.cos(face) * GAP * side, spot.z + Math.sin(face) * GAP * side];          // side: -1 = the player's left
  return {
    ready: () => ready, loaded, flip, get fresh() { return fresh; }, at,
    update(dt) {
      if (!ready) return; if (!placed) { if (!free()) return; place(); } const look = face + Math.PI; clock += dt;
      for (const p of people) { const [x, z] = at(p.side); p.g.position.set(x, 0, z); p.g.rotation.y = look; if (p.best !== null) { p.idle.time = Math.max(0, p.best + .045 * Math.sin(clock * 1.3)); p.b.mixer.update(0); } else p.b.mixer.update(dt); }
      const [x, z] = at(0); nell.step(dt, { x, z, y: 0, face: look, vx: 0, vz: 0, fight: false, down: false, a: 1, look: null, watch: false, hot: 0 });
    },
  };
}
