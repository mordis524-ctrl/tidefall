// BACKGROUND PEOPLE from free packs: six bodies, one file of moves for all of them, colors from js/data/packPeople.js. Looks only.
//   const folk = await createPackPeople({ scene, people: [{ look: 'oldman', set: 0, at: [x, z], face: 0 }] });
//   folk.list[0].play('stand' | 'arms' | 'walk' | 'stroll' | 'talk')      folk.update(dt)      folk.dispose()
// alive: true gives more bones to bend (poses, looking around): js/town/bodies.js. See docs/PACKS.md, docs/TOWNS.md.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { castPaint } from '../looks/castPaint.js'; import { camera, outlineSkinned, toonOf } from '../core.js'; import { PACK_PEOPLE, PARTS, PEOPLE_FOLDER, PEOPLE_MOVES } from '../data/packPeople.js'; import { bodyMotions, hasMotions } from './motions.js'; import { addFace } from '../looks/face.js'; import { FACES } from '../data/faces.js';
const X1 = new T.Vector3(1, 0, 0), loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), files = new Map(), looks = new Map(), paints = new Map(), HALF = .62;     // HALF: how bright the paint is on average (people.py)
const file = f => files.get(f) || files.set(f, loader.loadAsync(f)).get(f);

// A body with pieces (the townsman): all corners lie on the graphics card once, for everybody. What somebody wears is only a list of triangles, one for near and a light one for far away.
const clothes = new Map();
function dressed(look, set, { near, far, geo }) {
  const key = look + '|' + set, has = clothes.get(key); if (has) return has; const P = PACK_PEOPLE[look], on = [...P.ready, ...P.sets[set].wear], list = on.filter(p => !(p === 'collar' && on.includes('scarf'))).map(p => p === 'belt' && near.beltIn && !on.includes('vest') ? 'beltIn' : p);
  const cut = R => { const g = new T.BufferGeometry(), I = geo.index.array, n = list.reduce((a, p) => a + R[p][1], 0), out = new I.constructor(n); let k = 0; for (const p of list) { out.set(I.subarray(R[p][0], R[p][0] + R[p][1]), k); k += R[p][1]; } for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); g.setIndex(new T.BufferAttribute(out, 1)); g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere; return g; };
  const v = { near: cut(near), far: cut(far) }; clothes.set(key, v); return v;
}
// Another face from the same head: jaw, nose and brows have bones of their own, hats and beards go along.
function shape(body, own) {
  const f = own.face || {}, b = n => body.getObjectByName(n), h = b('Head'); if (!h) return; h.scale.set(f.wide || 1, f.tall || 1, 1); b('x_jaw')?.scale.set(f.jaw || 1, 1, 1 + ((f.chin || 1) - 1) * .12); b('x_nose')?.scale.set((f.nose || 1), 1 + ((f.nose || 1) - 1) * .5, 1 + ((f.nose || 1) - 1) * 1.6); if (f.brow && b('x_brow')) b('x_brow').position.y += f.brow / 100;
}
// He blinks, and his mouth moves while he talks.
function alive(body, look) {
  const real = FACES[look] && addFace(body, look); if (real) return (dt, talks, mood) => { real.talk = talks === true || Array.isArray(talks) ? talks : talks ? [Math.min(1, talks), 0] : false; if (mood) real.mood = mood; };          // FACEKIT: somebody with a face of her own (Tess): js/looks/face.js moves it
  const eyes = body.getObjectByName('x_eyes'), lids = body.getObjectByName('x_lids') /* the new townsman: lids come down over his eyes, the first one's eyes were pressed flat */, mouth = body.getObjectByName('x_mouth'); if (!(eyes || lids) || !mouth) return null; const y = mouth.position.y; lids?.scale.setScalar(.001); let t = Math.random() * 9, wait = 1 + Math.random() * 3, open = 0;
  return (dt, talks) => { t += dt; if ((wait -= dt) < -.16) wait = Math.random() < .15 ? .12 : 1.8 + Math.random() * 3.6; const k = wait < 0 ? Math.sin(Math.min(1, -wait / .16) * Math.PI) : 0; if (lids) { lids.scale.setScalar(k ? 1 : .001); lids.scale.y = Math.max(.001, k); } else eyes.scale.y = 1 - .93 * k;
    const want = typeof talks === 'number' ? talks /* BIGTALK: as far as the recording says */ : talks ? Math.max(0, Math.sin(t * 13.1) * .5 + Math.sin(t * 7.3 + 1) * .45 + .22) * (Math.sin(t * 1.7) > -.72 ? 1 : 0) : 0; open += (want - open) * Math.min(1, dt * 22); mouth.position.y = y - .0105 * open; };
}
// One body in one set of colors. Shape and paint are the same for everybody with that body; a new set of colors is only 14 numbers for the shader.
// The file's second picture says which part of the clothes a spot belongs to (PARTS), read without smoothing.
const body3 = look => looks.get(look) || looks.set(look, file(PEOPLE_FOLDER + look + '.glb').then(g => { let tall = 1, mesh; g.scene.traverse(o => { if (o.userData.tall) tall = o.userData.tall; if (o.isMesh) mesh = o; }); const { map, emissiveMap: parts } = mesh.material;
  parts.colorSpace = T.NoColorSpace; parts.minFilter = parts.magFilter = T.NearestFilter; parts.generateMipmaps = false; parts.needsUpdate = true; map.anisotropy = 4; return { root: g.scene, tall, map, parts, pieces: mesh.userData.wear && { near: mesh.userData.wear, far: mesh.userData.far, geo: mesh.geometry } }; })).get(look);
export async function packBody(look, set = 0) {
  const src = await body3(look), key = look + '|' + set; if (!paints.has(key)) {
    const pal = PACK_PEOPLE[look].sets[set], rgb = PARTS.map(p => p === 'eyes' ? new T.Color(1, 1, 1) : new T.Color(pal[p] || '#b09a80').multiplyScalar(1 / HALF)), m = toonOf(new T.MeshStandardMaterial({ map: src.map, side: src.pieces ? T.DoubleSide : T.FrontSide })); m.emissiveMap = src.map; m.emissive.set('#3c3c3c');
    m.onBeforeCompile = s => { s.uniforms.packPal = { value: rgb }; s.uniforms.packParts = { value: src.parts }; s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 packPal[${PARTS.length}];uniform sampler2D packParts;vec3 packTint;`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n packTint=packPal[int(min(texture2D(packParts,vMapUv).r*255.0+.5,${PARTS.length - 1}.0))];diffuseColor.rgb*=packTint;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=packTint;'); };
    m.customProgramCacheKey = () => 'packPeople'; if (PACK_PEOPLE[look].cast) castPaint(m, look); /* CAST LOOK: Nell's paint */ paints.set(key, m); }
  const root = clone(src.root), geo = src.pieces && dressed(look, set, src.pieces); root.traverse(o => { if (o.isMesh) { if (geo) o.geometry = geo.near; o.material = paints.get(key); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); return { root, tall: src.tall, geo };
}
export const setOf = (look, set) => { const P = PACK_PEOPLE[look], s = P.sets[set] || P.sets[0]; return P.ready ? { ...P, ...s.how, own: s } : P; };
// The moves fit every body: turns of the bones as they are, the hips as high as this body's legs are long.
export async function packMoves(url = PEOPLE_MOVES) { const g = await file(url); return { clips: g.animations, hips: g.scene.getObjectByName('pelvis').position.clone() }; }
export function fitMoves(root, { clips, hips }, def = {}) {
  const p = root.getObjectByName('pelvis'), k = p.userData.hips || p.position.length() / hips.length(), out = {};
  for (const c of clips) { const f = c.clone(); for (const t of f.tracks) if (t.name.endsWith('.position')) { t.values = t.values.slice(); for (let i = 0; i < t.values.length; i++) t.values[i] *= k; } out[f.name] = f; if (def.mend || def.curl) soften(f, def); } return out;
}
// Only for the townsman: turns a few bones a little for a whole move (`mend`), and bends his fingers so he doesn't hold flat hands (`curl`).
const CURL = [14, 24, 16], MORE = { index: .8, middle: 1, ring: 1.15, pinky: 1.3 }, K0 = new T.Quaternion(), K1 = new T.Quaternion();
function soften(clip, { mend = {}, curl = {} }) {
  for (const t of clip.tracks) { if (!t.name.endsWith('.quaternion')) continue; const b = t.name.slice(0, -11), m = mend[clip.name]?.[b], f = /^(index|middle|ring|pinky)_0(\d)/.exec(b); if (m) K0.fromArray(m).normalize(); else if (f && curl[clip.name]) K0.setFromAxisAngle(X1, CURL[f[2] - 1] * MORE[f[1]] * curl[clip.name] * Math.PI / 180); else continue;
    t.values = t.values.slice(); for (let i = 0; i < t.values.length; i += 4) K1.fromArray(t.values, i).multiply(K0).toArray(t.values, i); }
}
const EYE = new T.Vector3(), Q = new T.Quaternion(), P = new T.Quaternion(), R0 = new T.Quaternion(), AX = new T.Vector3(), LEAN = [.45, .35, .2, .25, -1];
// turn a bone around one of his own three directions (x = his side, y = up, z = where he looks)
function turn(b, axis, a) { b.parent.getWorldQuaternion(P); Q.setFromAxisAngle(axis.applyQuaternion(R0), a); b.quaternion.premultiply(P.clone().invert().multiply(Q).multiply(P)); b.updateMatrixWorld(true); }
// AIM, for poses that must look the same whatever the clip does: point a bone at a direction (x = his side, y = up, z = where he looks), and turn a raised arm until the palm looks ahead.
const V0 = new T.Vector3(), V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), NONE = new T.Quaternion();
function worldTurn(b, q, k) { if (k < 1) q.slerp(NONE, 1 - k); b.parent.getWorldQuaternion(P); b.quaternion.premultiply(P.clone().invert().multiply(q).multiply(P)); b.updateMatrixWorld(true); }
function aim(b, to, x, y, z, k = 1) { V0.setFromMatrixPosition(to.matrixWorld).sub(V1.setFromMatrixPosition(b.matrixWorld)).normalize(); worldTurn(b, Q.setFromUnitVectors(V0, V2.set(x, y, z).normalize().applyQuaternion(R0)), k); }
function palm(b, hand, k = 1) {
  const s = hand.name.slice(-1), at = (n, v) => v.setFromMatrixPosition(hand.getObjectByName(n + '_01_' + s).matrixWorld); at('middle', V0).sub(V1.setFromMatrixPosition(hand.matrixWorld)).normalize(); at('index', V2).sub(at('pinky', V3)); V2.cross(V0); if (s === 'l') V2.negate();          // V0 along the fingers, V2 out of the palm
  V1.set(0, 0, 1).applyQuaternion(R0); V1.addScaledVector(V0, -V1.dot(V0)).normalize(); V2.addScaledVector(V0, -V2.dot(V0)).normalize(); worldTurn(b, Q.setFromAxisAngle(V0, Math.atan2(V3.crossVectors(V2, V1).dot(V0), V2.dot(V1)) * k), 1);
}
// A SKIRT has eight bones of its own (townswoman.py): x_skirt_f, _b, _l, _r (ahead, behind, left, right) from her hips, and the same with a 2 from her knees down. They hang straight down whatever her hips do, swing a little
// with her legs, and give way before a leg reaches the cloth. When both legs point ahead she sits: then the cloth lies on her lap, flat, and falls from her knees. Degrees, meters.
const SWING = { ahead: [.40, 15], behind: [.45, 6, 65 /* never more: a heel kicked up behind her doesn't throw the skirt over her back */], side: .8, sits: [42, 72], flat: .66, over: 1, knee: 6, wide: 7, bends: [18, 40], thick: .1, hip: .02 }, DEG = 180 / Math.PI, AZ = new T.Vector3(0, 0, 1), YUP = new T.Vector3(0, 1, 0), Q2 = new T.Quaternion();
function skirt(body) {
  const b = n => body.getObjectByName(n), S = ['f', 'b', 'l', 'r'].map(k => b('x_skirt_' + k)); if (!S[0]) return null; const low = ['f', 'b', 'l', 'r'].map(k => b('x_skirt_' + k + '2')), hips = S[0].parent, legs = ['l', 'r'].map(s => [b('thigh_' + s), b('calf_' + s), b('foot_' + s)]), back = new T.Quaternion(), inv = new T.Quaternion(), down = new T.Vector3(), rest = S.map((o, i) => low[i].position.distanceTo(o.position)), upright = new T.Vector3(0, 1, 0).applyQuaternion(hips.getWorldQuaternion(new T.Quaternion()).invert()) /* she stands at rest now */;
  const ahead = new T.Vector3(0, 0, 1).applyQuaternion(body.getWorldQuaternion(new T.Quaternion())).applyQuaternion(hips.getWorldQuaternion(new T.Quaternion()).invert()), L0 = new T.Quaternion();          // she dances: her hips turn all the way around, and her skirt with them (L0 = which way they look)
  const set = (o, x, z) => o.quaternion.copy(inv).multiply(L0).multiply(Q.setFromAxisAngle(X1, x / DEG)).multiply(Q2.setFromAxisAngle(AZ, z / DEG));
  let own = [0, 0];
  const kicked = (i, m) => Math.min(m, -Math.min(SWING.behind[2], own[i]) * T.MathUtils.smoothstep(own[i], 28, 42));          // a heel kicked up behind her takes that side of the cloth along
  return () => {          // R0: which way she looks
    hips.getWorldQuaternion(inv); V0.copy(ahead).applyQuaternion(inv).applyQuaternion(back.copy(R0).invert()); const yaw = V0.x * V0.x + V0.z * V0.z > .2 ? Math.atan2(V0.x, V0.z) : 0; L0.copy(R0).multiply(Q.setFromAxisAngle(YUP, yaw * T.MathUtils.smoothstep(Math.abs(yaw), .3, .75)));
    inv.invert(); back.copy(L0).invert(); let f = 0, r = 0, both = 180, lap = 0; const out = [0, 0]; own = [0, 0] /* how far each leg is behind her */;
    legs.forEach(([hip, knee, foot], i) => { V0.setFromMatrixPosition(hip.matrixWorld); let k = 0; for (const o of [foot, knee]) { V1.setFromMatrixPosition(o.matrixWorld).sub(V0).applyQuaternion(back); k = Math.atan2(V1.z, -V1.y) * DEG; f = Math.max(f, k); r = Math.max(r, -k); own[i] = Math.max(own[i], -k); } both = Math.min(both, k); lap = Math.max(lap, k + SWING.over); V1.setFromMatrixPosition(foot.matrixWorld).sub(V0).applyQuaternion(back); out[i] = Math.max(-8, Math.min(40, Math.atan2(i ? -V1.x : V1.x, Math.hypot(V1.y, V1.z)) * DEG - 6)) * SWING.side; });
    // she bends far over (MOTIONS): her belt tips forward and the cloth hangs from a lower place, so it is led over her knees from there
    let bow = 0; const tip = Math.acos(Math.max(-1, Math.min(1, V2.copy(upright).applyQuaternion(hips.getWorldQuaternion(Q)).y))) * DEG, much = Math.max(0, Math.min(1, (tip - SWING.bends[0]) / (SWING.bends[1] - SWING.bends[0]))); if (much) { V0.setFromMatrixPosition(S[0].matrixWorld); legs.forEach(([, knee], i) => { V2.setFromMatrixPosition(knee.matrixWorld); V1.copy(V2).sub(V0).applyQuaternion(back); if (V1.y < -.05) bow = Math.max(bow, Math.atan2(V1.z + SWING.thick, -V1.y) * DEG * much); V1.copy(V2).sub(V3.setFromMatrixPosition(S[2 + i].matrixWorld)).applyQuaternion(back); if (V1.y < -.05) out[i] = Math.max(out[i], Math.atan2((i ? -V1.x : V1.x) + SWING.hip, -V1.y) * DEG * much); }); }
    let sit = Math.max(0, Math.min(1, (both - SWING.sits[0]) / (SWING.sits[1] - SWING.sits[0]))); sit *= sit * (3 - 2 * sit); const mix = (a, b) => a + (b - a) * sit, A0 = Math.max(SWING.ahead[0] * f, f - SWING.ahead[1], bow), B0 = Math.min(SWING.behind[2], Math.max(SWING.behind[0] * r, r - SWING.behind[1])), m = (A0 - B0) / 2, up = [mix(A0, lap), mix(-B0, both), mix(kicked(0, m), both), mix(kicked(1, m), both)], side = [0, 0, mix(out[0], SWING.wide), -mix(out[1], SWING.wide)], flat = mix(1, SWING.flat);
    S.forEach((o, i) => { set(o, -up[i], side[i]); o.scale.z = flat; const l = low[i]; l.position.copy(o.position).add(down.set(0, -rest[i], 0).applyQuaternion(o.quaternion)); set(l, -mix(up[i], SWING.knee), side[i]); l.scale.z = flat; o.updateMatrixWorld(true); l.updateMatrixWorld(true); });
  };
}
// THE ENDS OF A ROPE BELT (Wendell) hang on one bone, x_rope: straight down whatever his hips do, a little late when he moves, and never into a leg that comes ahead. Sitting, they lie on his lap.
function rope(body) {
  const o = body.getObjectByName('x_rope'); if (!o) return null; const hips = o.parent, legs = ['l', 'r'].map(s => [body.getObjectByName('thigh_' + s), body.getObjectByName('calf_' + s)]), inv = new T.Quaternion(), back = new T.Quaternion(), at = new T.Vector3(), was = new T.Vector3(); let sx = 0, sz = 0, vx = 0, vz = 0, first = true;
  return dt => {
    hips.getWorldQuaternion(inv).invert(); back.copy(R0).invert(); let lift = 0; for (const [hip, knee] of legs) { V1.setFromMatrixPosition(knee.matrixWorld).sub(V0.setFromMatrixPosition(hip.matrixWorld)).applyQuaternion(back); lift = Math.max(lift, Math.atan2(V1.z, -V1.y)); }
    at.setFromMatrixPosition(o.matrixWorld); if (first || dt <= 0 || at.distanceTo(was) > .5) { first = false; was.copy(at); } const t = Math.min(dt, .05) || .016; V1.copy(at).sub(was).divideScalar(t).applyQuaternion(back); was.copy(at);          // a light pendulum: pulled down, slowed, pushed by how he moves
    const wantX = Math.max(-.35, Math.min(.35, V1.z * .12)), wantZ = Math.max(-.3, Math.min(.3, -V1.x * .5)); vx += ((wantX - sx) * 90 - vx * 9) * t; vz += ((wantZ - sz) * 90 - vz * 9) * t; sx += vx * t; sz += vz * t;
    const up = Math.max(-sx, lift > .9 ? lift : lift * .55 - .02, -.05); o.quaternion.copy(inv).multiply(R0).multiply(Q.setFromAxisAngle(X1, -up)).multiply(Q2.setFromAxisAngle(AZ, sz)); o.updateMatrixWorld(true);
  };
}
const fitted = new Map();          // the townsman's moves are fitted once for all of him
const UPRIGHT = new Set(['SitDown', 'SitIdle', 'StandUp', 'PickUp', 'KneelDown', 'KneelIdle', 'Sleep', 'GetUp']);          // MOTIONS: in these his hands lie on something, so nobody's stoop bends them into it
const bender = Object.assign((b, x, y, z, a) => turn(b, AX.set(x, y, z), a), { aim, palm });
export async function createPackPeople({ scene, people, ink = true, motions = false /* the Mixamo motions too, for bodies that have a file (js/packs/motions.js): Talk, SitDown, SitIdle, StandUp, PickUp, ... */ }) {
  const moves = await packMoves(), list = await Promise.all(people.map(async p => {
    const def = setOf(p.look, p.set || 0), self = def.own, src = await packBody(p.look, p.set || 0), root = new T.Group(), body = src.root, fat = self?.broad || 1; body.scale.multiplyScalar(src.tall * (p.size || 1) * (self?.size || 1)); body.scale.x *= fat; body.scale.z *= fat; root.add(body); if (self) shape(body, self); if (ink) outlineSkinned(body);
    root.position.set(p.at?.[0] || 0, p.y || 0, p.at?.[1] || 0); root.rotation.y = p.face || 0; scene.add(root);
    const mixer = new T.AnimationMixer(body), own5 = (def.ready && fitted.get(p.look)) || fitMoves(body, moves, def), more = motions && hasMotions(p.look) ? await bodyMotions(p.look, body).catch(e => { console.warn('motions:', e.message); return null; }) : null, clips = more ? { ...own5, ...more } : own5, bones = ['spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'].map(n => body.getObjectByName(n)), legs = ['thigh_l', 'thigh_r', 'foot_l', 'foot_r'].map(n => body.getObjectByName(n)), arms = p.alive ? ['upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'calf_l', 'calf_r', 'hand_l', 'hand_r'].map(n => body.getObjectByName(n)) : [], bent = [...(def.stoop || p.alive ? bones : []), ...legs, ...arms]; if (def.ready) fitted.set(p.look, own5); const face = alive(body, p.look), cloth = skirt(body), ends = rope(body), skins = []; body.traverse(o => { if (o.isSkinnedMesh) skins.push(o); }); let now = null, name = '', still = 1, light = false, straight = 0, own = 0;
    if (p.head) bones[4].scale.multiplyScalar(p.head);          // TOWNS: children have bigger heads
    const me = { def, root, body, mixer, bones: { chest: bones[2], neck: bones[3], head: bones[4], legs, arms }, after: null /* TOWNS: (turn) => bends more bones after the clip, js/town/poses.js */, get doing() { return name; },
      has: n => !!clips[n], long: n => clips[n].duration, motions: !!more, get action() { return now; },
      // once: to its end and stay there. back: the other way around, from its end. from: where in it he begins (seconds)
      play(n, soft = .3, { once = false, back = false, from = 0 } = {}) {
        if (n === 'walk') n = def.walk; if (n === name && !once || !clips[n]) return me; const a = mixer.clipAction(clips[n]), was = now; if (was === a) { a.paused = false; } else a.reset(); const pace = def.pace * (p.pace || 1); a.setLoop(once ? T.LoopOnce : T.LoopRepeat); a.clampWhenFinished = once; a.setEffectiveTimeScale(back ? -pace : pace).setEffectiveWeight(1).play();
        if (was && was !== a) { if (soft > 0) was.crossFadeTo(a, soft, false); else was.stop(); } if (once) a.time = back ? clips[n].duration : from; else if (!was) a.time = Math.random() * clips[n].duration; now = a; name = n; return me; },
      // The mixer leaves a bone alone when its turn has not changed. So every bone we bend goes back to where the mixer had it first.
      update(dt) {
        if (src.geo) { const d = EYE.setFromMatrixPosition(root.matrixWorld).distanceTo(camera.position), l = me.light ?? (light ? d > 13 : d > 15); if (l !== light) { light = l; for (const o of skins) o.geometry = l ? src.geo.far : src.geo.near; } }
        if (!light) face?.(dt, typeof me.speaks === 'number' ? me.speaks : me.speaks || name === 'talk');
        for (const b of bent) if (b.userData.was) b.quaternion.copy(b.userData.was); mixer.update(dt); for (const b of bent) (b.userData.was ??= new T.Quaternion()).copy(b.quaternion);
        body.updateMatrixWorld(true); body.getWorldQuaternion(R0) /* his body, not the spot he stands on: on a stool and at a box he turns on it (js/town/) */; still += ((/walk|stroll/.test(name) ? 0 : 1) - still) * Math.min(1, dt * 5);
        straight += ((UPRIGHT.has(name) ? 1 : 0) - straight) * Math.min(1, dt * 5); if (def.stoop && straight < .99) bones.forEach((b, i) => turn(b, AX.set(1, 0, 0), def.stoop * Math.PI / 180 * LEAN[i] * (1 - straight)));
        own += ((more?.[name] ? 1 : 0) - own) * Math.min(1, dt * 6); const c = (def.legs || 0) * Math.PI / 180 * (me.sitting ? 0 : still) * (1 - own) /* in a motion of his own his feet already stand right */; legs.forEach((b, i) => turn(b, AX.set(0, 0, 1), c * (i < 2 ? 1 : -1) * (i % 2 ? 1 : -1)));
        me.after?.(bender); cloth?.(); ends?.(dt);
      } };
    return me.play(p.do || def.idle);
  }));
  return { list, update(dt) { for (const m of list) m.update(dt); }, dispose() { for (const m of list) { m.mixer.stopAllAction(); m.root.removeFromParent(); } } };
}
