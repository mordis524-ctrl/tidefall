// THE BIG PEOPLE's bodies (switch `bigTalk`, js/talk/stage/index.js): a second body for whoever can stand on the screen while people talk. He is held in one quiet moment of his own standing clip and only breathes, blinks, looks and
// moves his mouth to the recorded voice. No other motion. Who and how: CAST in js/data/talkStage.js.
//   const b = makeBody(CAST.hero)      b.ready()   b.root   b.body   b.say(sound, clock | null)   b.hush()   b.mood = ''   b.look = Vector3 | null   b.update(dt)      b.like(body) = wears the same paint as that body (the hero's hair and dyes)
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from '../../models.js'; import { dyeMap, dyeReady, lookMaterial, markHead } from '../../looks/dye.js'; import { actorMaterial } from '../../graphics/actors.js'; import { faceOf } from '../../looks/face.js'; import { handsOf } from '../../looks/handPose.js'; import { LOOSE_HAND } from '../../data/calm.js';
import { createMinnowBody } from '../../looks/minnowBody.js'; import { createPackPeople } from '../../packs/people.js'; import { LIPS, LIPS_FPS } from '../../data/lips.js'; import { BREATH as B } from '../../data/talkStage.js';
const RAD = Math.PI / 180, X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), p = new THREE.Quaternion(), v = new THREE.Vector3(), wait = ms => new Promise(r => setTimeout(r, ms));
const boneOf = (body, ...names) => { let f = null; body.traverse(o => { if (!f && o.isBone && names.includes(o.name.replace(/^mixamorig:?/, ''))) f = o; }); return f; };

// A breath: in a little quicker than out, and a short rest. 0..1
const breathe = u => { u %= 1; return u < .40 ? (1 - Math.cos(u / .40 * Math.PI)) / 2 : u < .88 ? (1 + Math.cos((u - .40) / .48 * Math.PI)) / 2 : 0; };
// The chest rises, the shoulders with it, the head stays where it was. Laid over the held pose, which comes back first
function createBreath(body, [long, deep], chin = 0) {
  const head = boneOf(body, 'Head'), chest = boneOf(body, 'Spine2', 'spine_03'), neck = boneOf(body, 'Neck', 'neck_01'), arms = [boneOf(body, 'LeftShoulder', 'clavicle_l'), boneOf(body, 'RightShoulder', 'clavicle_r')], all = [chest, neck, head, ...arms].filter(Boolean), kept = new Map(); let t = Math.random() * long;
  const spin = (o, r) => { o.parent.getWorldQuaternion(p); q.setFromAxisAngle(v.copy(X).applyQuaternion(body.getWorldQuaternion(new THREE.Quaternion())), r); o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p)); o.updateMatrixWorld(true); };
  const lift = (o, m) => { o.parent.getWorldQuaternion(p).invert(); const s = o.parent.getWorldScale(new THREE.Vector3()).x; o.position.add(v.set(0, m / s, 0).applyQuaternion(p)); o.updateMatrixWorld(true); };
  return { keep() { for (const o of all) kept.set(o, [o.quaternion.clone(), o.position.clone()]); }, back(places = false) { for (const [o, [a, b]] of kept) { if (!places) o.quaternion.copy(a); o.position.copy(b); } }, run(dt) { t += dt; const k = breathe(t / long) * deep; if (!chest) return; spin(chest, -B.chest * RAD * k); lift(chest, B.lift * k); for (const a of arms) if (a) lift(a, B.shoulders * k); if (neck) spin(neck, B.neck * RAD * k - chin * RAD * .5); if (head && chin) spin(head, -chin * RAD * .5); } };
}
// how far the mouth is open in that recording, for a body without lips of its own
const digit = (w, x) => { const i = Math.max(0, Math.floor(x)), at = k => k < w.length ? w.charCodeAt(k) - 48 : 0; return at(i) + (at(i + 1) - at(i)) * (x - i); };

export function makeBody(D) {
  const root = new THREE.Group(); root.name = 'big:' + (D.look || D.body); let failed = false, soul = null, body = null, face = null, breath = null, own = null, line = null, mouth = null, t = 0, step = 0;
  const me = {
    root, mood: 'calm', look: null, get body() { return body; }, get own() { return own; }, ready: () => !!body || failed,
    // sound = a recorded line (js/data/lips.js), or a function that says how his mouth is right now: () => [open 0..1, shape -1 round .. 1 wide] | null
    say(sound, clock = null) { mouth = null; if (typeof sound === 'function') { line = null; face?.hush?.(); mouth = sound; return true; } if (!LIPS[sound]) return false; line = { w: LIPS[sound][0], clock, from: t }; if (face) { face.talk = false; face.say(sound, clock); } return true; },
    hush() { line = mouth = null; face?.hush?.(); if (face) face.talk = false; },
    like(other) { if (!other || !body || D.body !== 'nolan') return; const L = new Map(); other.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) L.set(o.name, o.material); }); body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol && L.has(o.name)) o.material = L.get(o.name); }); },
    update(dt) {
      if (!body) return; t += dt; if (soul) { soul(dt); if (face) { if (mouth) face.talk = mouth() || false; face.mood = me.mood; face.look = me.look; } return; } if (face) { if (mouth) face.talk = mouth() || false; face.mood = me.mood; face.look = me.look; breath.back(); body.updateMatrixWorld(true); breath.run(dt); return; }
      let open = 0; if (line) { const s = (line.clock ? +line.clock() || 0 : t - line.from) + .05, x = s * LIPS_FPS; if (x > line.w.length) line = null; else open = digit(line.w, x) / 9; } if (mouth) open = mouth()?.[0] || 0; own.speaks = open * 1.15; step = dt; breath.back(true); own.update(dt);          // a pack body: his own code blinks for him and moves his mouth as far as `speaks` says
    },
  };
  const make = {
    // a soul with a body of her own (js/soulDemo/soulBody.js): she breathes and her hair floats by itself
    async soul() {
      const [{ createSoulBody }, { SOUL_BODIES }] = await Promise.all([import('../../soulDemo/soulBody.js'), import('../../data/soulBodies.js')]), s = await createSoulBody(SOUL_BODIES[D.soul], { scene: root }), at = { x: 0, y: 0, z: 0, face: 0, vx: 0, vz: 0, fight: false, down: false, a: 1, look: null }; s.step(.016, at); s.oar.visible = false; soul = dt => { const r = root.rotation.y, p = root.position.clone(); root.rotation.y = 0; root.position.set(0, 0, 0); root.updateMatrixWorld(true); s.step(Math.min(dt, .05), at); s.oar.visible = false; root.rotation.y = r; root.position.copy(p); root.updateMatrixWorld(true); }; return s.root;
    },
    async nolan() {
      const key = 'heroNolan'; needModel(key); while (!MODELS[key].ready && !MODELS[key].failed) await wait(60); dyeMap(key); while (!dyeReady(key)) await wait(60); markHead(MODELS[key]); const m = spawnModel(key), idle = m.acts.idle || m.acts.run; m.mixer.stopAllAction(); idle.reset().setEffectiveWeight(1).play(); m.mixer.setTime(D.pose);
      m.body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) { o.material = lookMaterial(o.material, {}, dyeMap(key)); actorMaterial(o.material, 'hero'); } }); root.add(m.body); const h = handsOf(m.body); for (const s of ['Left', 'Right']) h[s]?.apply(LOOSE_HAND); return m.body;
    },
    async minnow() { const her = createMinnowBody({ scene: root }); own = her; while (!her.ready()) await wait(60); her.play('stand', { soft: 0, from: D.pose }); her.update(0); her.root.updateMatrixWorld(true); return her.body; },
    async pack() {
      const P = await createPackPeople({ scene: root, ink: false, motions: !!D.motions, people: [D.person ? { ...D.person, at: [0, 0], y: 0, face: 0, alive: true } : { look: D.look, set: D.set, alive: true }] }); own = P.list[0]; own.light = false; own.play(D.clip, 0); own.action.time = D.pose; own.action.setEffectiveTimeScale(0); if (faceOf(own.body)) own.update(0); /* a face of her own: from here on only her face and her breath move */ return own.body;
    },
  };
  make[D.body]().then(b => {
    b.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = true; } }); root.scale.setScalar(D.size); root.updateMatrixWorld(true); face = faceOf(b); if (face) face.always = true; breath = createBreath(b, D.breath, D.chin);
    breath.keep(); if (!face && own) own.after = () => breath.run(step); body = b; if (D.fit) { const h = boneOf(b, 'Head', 'head'); if (h) { const y = h.getWorldPosition(new THREE.Vector3()).y - root.position.y; D.up = (D.fit[0] - y) * D.fit[1]; } }
  }).catch(e => { failed = true; console.warn('big talk, ' + root.name + ':', e.message); });          // somebody who can't be made never holds up the loading screen: his talks go on without him
  return me;
}
