// BACKGROUND PEOPLE from free packs: six bodies, one file of moves for all of them, colors from js/data/packPeople.js. Looks only.
//   const folk = await createPackPeople({ scene, people: [{ look: 'oldman', set: 0, at: [x, z], face: 0 }] });
//   folk.list[0].play('stand' | 'arms' | 'walk' | 'stroll' | 'talk')      folk.update(dt)      folk.dispose()
// alive: true gives more bones to bend (poses, looking around): js/town/bodies.js. See docs/PACKS.md, docs/TOWNS.md.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { outlineSkinned, toonOf } from '../core.js'; import { PACK_PEOPLE, PARTS, PEOPLE_FOLDER, PEOPLE_MOVES } from '../data/packPeople.js';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), files = new Map(), looks = new Map(), paints = new Map(), HALF = .62;     // HALF: how bright the paint is on average (people.py)
const file = f => files.get(f) || files.set(f, loader.loadAsync(f)).get(f);

// One body in one set of colors. Shape and paint are the same for everybody with that body; a new set of colors is only 14 numbers for the shader.
// The file's second picture says which part of the clothes a spot belongs to (PARTS), read without smoothing.
const body3 = look => looks.get(look) || looks.set(look, file(PEOPLE_FOLDER + look + '.glb').then(g => { let tall = 1, mesh; g.scene.traverse(o => { if (o.userData.tall) tall = o.userData.tall; if (o.isMesh) mesh = o; }); const { map, emissiveMap: parts } = mesh.material;
  parts.colorSpace = T.NoColorSpace; parts.minFilter = parts.magFilter = T.NearestFilter; parts.generateMipmaps = false; parts.needsUpdate = true; map.anisotropy = 4; return { root: g.scene, tall, map, parts }; })).get(look);
export async function packBody(look, set = 0) {
  const src = await body3(look), key = look + '|' + set; if (!paints.has(key)) {
    const pal = PACK_PEOPLE[look].sets[set], rgb = PARTS.map(p => p === 'eyes' ? new T.Color(1, 1, 1) : new T.Color(pal[p] || '#b09a80').multiplyScalar(1 / HALF)), m = toonOf(new T.MeshStandardMaterial({ map: src.map })); m.emissiveMap = src.map; m.emissive.set('#3c3c3c');
    m.onBeforeCompile = s => { s.uniforms.packPal = { value: rgb }; s.uniforms.packParts = { value: src.parts }; s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 packPal[${PARTS.length}];uniform sampler2D packParts;vec3 packTint;`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n packTint=packPal[int(min(texture2D(packParts,vMapUv).r*255.0+.5,${PARTS.length - 1}.0))];diffuseColor.rgb*=packTint;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=packTint;'); };
    m.customProgramCacheKey = () => 'packPeople'; paints.set(key, m); }
  const root = clone(src.root); root.traverse(o => { if (o.isMesh) { o.material = paints.get(key); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); return { root, tall: src.tall };
}
// The moves fit every body: turns of the bones as they are, the hips as high as this body's legs are long.
export async function packMoves(url = PEOPLE_MOVES) { const g = await file(url); return { clips: g.animations, hips: g.scene.getObjectByName('pelvis').position.clone() }; }
export function fitMoves(root, { clips, hips }) {
  const p = root.getObjectByName('pelvis').position, k = p.length() / hips.length(), out = {};
  for (const c of clips) { const f = c.clone(); for (const t of f.tracks) if (t.name.endsWith('.position')) { t.values = t.values.slice(); for (let i = 0; i < t.values.length; i++) t.values[i] *= k; } out[f.name] = f; } return out;
}
const Q = new T.Quaternion(), P = new T.Quaternion(), R0 = new T.Quaternion(), AX = new T.Vector3(), LEAN = [.45, .35, .2, .25, -1];
// turn a bone around one of his own three directions (x = his side, y = up, z = where he looks)
function turn(b, axis, a) { b.parent.getWorldQuaternion(P); Q.setFromAxisAngle(axis.applyQuaternion(R0), a); b.quaternion.premultiply(P.clone().invert().multiply(Q).multiply(P)); b.updateMatrixWorld(true); }
export async function createPackPeople({ scene, people, ink = true }) {
  const moves = await packMoves(), list = await Promise.all(people.map(async p => {
    const def = PACK_PEOPLE[p.look], src = await packBody(p.look, p.set || 0), root = new T.Group(), body = src.root; body.scale.multiplyScalar(src.tall * (p.size || 1)); root.add(body); if (ink) outlineSkinned(body);
    root.position.set(p.at?.[0] || 0, p.y || 0, p.at?.[1] || 0); root.rotation.y = p.face || 0; scene.add(root);
    const mixer = new T.AnimationMixer(body), clips = fitMoves(body, moves), bones = ['spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'].map(n => body.getObjectByName(n)), legs = ['thigh_l', 'thigh_r', 'foot_l', 'foot_r'].map(n => body.getObjectByName(n)), arms = p.alive ? ['upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'calf_l', 'calf_r'].map(n => body.getObjectByName(n)) : [], bent = [...(def.stoop || p.alive ? bones : []), ...legs, ...arms]; let now = null, name = '', still = 1;
    if (p.head) bones[4].scale.setScalar(p.head);          // TOWNS: children have bigger heads
    const me = { def, root, body, mixer, bones: { chest: bones[2], neck: bones[3], head: bones[4], legs, arms }, after: null /* TOWNS: (turn) => bends more bones after the clip, js/town/poses.js */, get doing() { return name; },
      play(n, soft = .3) { if (n === 'walk') n = def.walk; if (n === name || !clips[n]) return me; const a = mixer.clipAction(clips[n]); a.reset().setEffectiveTimeScale(def.pace * (p.pace || 1)).setEffectiveWeight(1).play(); if (now) now.crossFadeTo(a, soft, false); else a.time = Math.random() * clips[n].duration; now = a; name = n; return me; },
      // The mixer leaves a bone alone when its turn has not changed. So every bone we bend goes back to where the mixer had it first.
      update(dt) {
        for (const b of bent) if (b.userData.was) b.quaternion.copy(b.userData.was); mixer.update(dt); for (const b of bent) (b.userData.was ??= new T.Quaternion()).copy(b.quaternion);
        body.updateMatrixWorld(true); root.getWorldQuaternion(R0); still += ((/walk|stroll/.test(name) ? 0 : 1) - still) * Math.min(1, dt * 5);
        if (def.stoop) bones.forEach((b, i) => turn(b, AX.set(1, 0, 0), def.stoop * Math.PI / 180 * LEAN[i]));
        const c = (def.legs || 0) * Math.PI / 180 * (me.sitting ? 0 : still); legs.forEach((b, i) => turn(b, AX.set(0, 0, 1), c * (i < 2 ? 1 : -1) * (i % 2 ? 1 : -1)));
        me.after?.((b, x, y, z, a) => turn(b, AX.set(x, y, z), a));
      } };
    return me.play(p.do || def.idle);
  }));
  return { list, update(dt) { for (const m of list) m.update(dt); }, dispose() { for (const m of list) { m.mixer.stopAllAction(); m.root.removeFromParent(); } } };
}
