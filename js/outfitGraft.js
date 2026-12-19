// OUTFIT GRAFT: an armor outfit (a whole Meshy body, like the knight plate) wears the hero's OWN head and hands.
// Two copies of the hero stand in the same spot:
//   outfit body: the armored model, animated as usual, with its own head and hands cut away;
//   parts body:  the hero's normal model with everything cut away EXCEPT the head, neck and hands.
// The parts body plays the animations; the outfit copies its pose (createGraft), and the parts body's neck, head,
// forearms and hands are moved onto the outfit's, so the face, hair color, finger grips and held gear are the
// normal hero's. Steel cuffs hide the wrist seam, and a glove shader paints the bare hands as gloves.
// Used by js/heroModel.js. Nothing here owns game state.
import * as THREE from 'three';
import { toonOf, outline } from './core.js';
import { DYES } from './armorDye.js';

const HEAD = /^mixamorig(Head|HeadTop_End)$|^headfront$/;
const NECK = /^mixamorigNeck$/;
const HAND = /^mixamorig(Left|Right)Hand/;   // the hand and all its finger bones
// bones moved onto the outfit, parents before children
const GRAFT = ['Neck', 'Head', 'LeftForeArm', 'LeftHand', 'RightForeArm', 'RightHand'].map(n => 'mixamorig' + n);

// Per vertex: how much of its skin weight rides on the head/neck bones and on the hand bones.
function weightsOf(mesh) {
  const g = mesh.geometry, si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight'), bones = mesh.skeleton.bones;
  const head = new Float32Array(si.count), hand = new Float32Array(si.count), neck = new Float32Array(si.count);
  const isHead = bones.map(b => HEAD.test(b.name)), isHand = bones.map(b => HAND.test(b.name)), isNeck = bones.map(b => NECK.test(b.name));
  for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) {
    const b = si.getComponent(i, k), w = sw.getComponent(i, k);
    if (isHead[b]) head[i] += w; if (isHand[b]) hand[i] += w; if (isNeck[b]) neck[i] += w;
  }
  return { head, hand, neck };
}
// A copy of the geometry (attributes shared, not copied) keeping only the triangles keep(a, b, c) says yes to.
function cut(g, keep, extra) {
  const out = new THREE.BufferGeometry();
  for (const k in g.attributes) out.setAttribute(k, g.attributes[k]);
  for (const k in extra || {}) out.setAttribute(k, extra[k]);
  const src = g.index ? g.index.array : Array.from({ length: g.attributes.position.count }, (_, i) => i), idx = [];
  for (let t = 0; t < src.length; t += 3) if (keep(src[t], src[t + 1], src[t + 2])) idx.push(src[t], src[t + 1], src[t + 2]);
  out.setIndex(idx); out.boundingSphere = g.boundingSphere; out.boundingBox = g.boundingBox;
  return out;
}
// mode 'outfit': drop the head and hands (its neck and collar stay, so there is no hole around the hero's neck). mode 'parts': keep only head, neck and hands (+ aGlove for the shader).
// Cached per model definition, so every copy of the hero shares the cut geometry.
export function maskBody(def, root, mode) {
  const cache = def.graftCut || (def.graftCut = {}), map = cache[mode] || (cache[mode] = new Map());
  root.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const g = o.geometry; let c = map.get(g.uuid);
    if (!c && !o.userData.ol) {
      const { head, hand, neck } = weightsOf(o);
      if (mode === 'outfit') c = cut(g, (a, b, d) => (head[a] + head[b] + head[d]) / 3 < .5 && (hand[a] + hand[b] + hand[d]) / 3 < .5);
      else c = cut(g, (a, b, d) => Math.min(head[a] + neck[a] + hand[a], head[b] + neck[b] + hand[b], head[d] + neck[d] + hand[d]) > .5,
        { aGlove: new THREE.BufferAttribute(hand, 1) });
      map.set(g.uuid, c);
    }
    if (c) o.geometry = c;
  });
  // the outline shells share the original geometry: point them at the cut one too
  root.traverse(o => { if (o.isSkinnedMesh && o.userData.ol && map.has(o.geometry.uuid)) o.geometry = map.get(o.geometry.uuid); });
}

// Glove look: hand pixels (aGlove) become leather in the dye's glove color, keeping the painted light and shade,
// with a little sheen on the knuckles. Chained onto any material (the hair recolor uses the same hooks).
export function gloveMaterial(mat, dyeId) {
  const dye = DYES[dyeId] || DYES.iron, key = mat.uuid + 'glove' + dyeId;
  if (gloveCache.has(key)) return gloveCache.get(key);
  const m = mat.clone(), col = new THREE.Color(dye.glove || '#4a3020'), trim = new THREE.Color(dye.metal);
  const prev = mat.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uGlove = { value: col }; sh.uniforms.uTrim = { value: trim };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlove;\nvarying float vGlove;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlove = aGlove;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uGlove; uniform vec3 uTrim;\nvarying float vGlove;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(.299, .587, .114));
        float g = smoothstep(.35, .75, vGlove);
        vec3 leather = uGlove * clamp(pow(lum / .55, 1.4), .35, 1.5);
        diffuseColor.rgb = mix(c, leather, g); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance *= 1. - .75 * smoothstep(.35, .75, vGlove);`);
  };
  m.customProgramCacheKey = () => (mat.customProgramCacheKey ? mat.customProgramCacheKey() : '') + 'glove';
  gloveCache.set(key, m); return m;
}
const gloveCache = new Map();

// The graft itself. driver = the hero's normal model (plays the animations), outfit = the armored model.
// Both roots must already stand in the same parent.
// 1. POSE COPY: every outfit bone takes the driver bone's world turn, plus a fixed twist worked out once from the two
//    resting poses (the rigs point their bones the same way but twist them differently). So the outfit runs, swings
//    and idles exactly like the normal hero. Its hips follow the driver's, scaled to the outfit's hip height.
// 2. HEAD AND HANDS: the driver's neck, head, forearms and hands are then moved to where the outfit's are (keeping
//    their own turn), so the hero's own face and fists sit on the armor.
export function createGraft(outfit, driver) {
  (outfit.parent || outfit).updateMatrixWorld(true);
  const wq = o => o.getWorldQuaternion(new THREE.Quaternion());
  const wp = o => o.getWorldPosition(new THREE.Vector3());
  const Y = new THREE.Vector3(0, 1, 0), bones = [];
  outfit.traverse(o => {   // parents come before children in a traverse
    if (!o.isBone) return; const d = driver.getObjectByName(o.name); if (!d) return;
    const dq = wq(d), oq = wq(o);
    // swing the driver's resting turn so its bone points where the outfit's does; what is left is the twist
    const swing = new THREE.Quaternion().setFromUnitVectors(Y.clone().applyQuaternion(dq), Y.clone().applyQuaternion(oq));
    const twist = swing.multiply(dq).invert().multiply(oq);
    bones.push({ o, d, twist });
  });
  const hips = bones.find(b => /Hips$/.test(b.o.name));
  const ground = outfit.parent.worldToLocal(wp(outfit)).y;
  const hipK = hips ? (outfit.parent.worldToLocal(wp(hips.o)).y - ground) / Math.max(.01, outfit.parent.worldToLocal(wp(hips.d)).y - ground) : 1;
  const pairs = [];
  for (const n of GRAFT) {
    const a = outfit.getObjectByName(n), b = driver.getObjectByName(n); if (a && b) pairs.push({ a, b });
  }
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), M = new THREE.Matrix4(), pq = new THREE.Quaternion();
  return {
    sync() {
      const root = outfit.parent; root.updateMatrixWorld(true);
      // 1. pose copy
      if (hips) {
        p.copy(wp(hips.d)); root.worldToLocal(p); p.y = ground + (p.y - ground) * hipK; root.localToWorld(p);
        hips.o.parent.worldToLocal(hips.o.position.copy(p));
      }
      for (const B of bones) {
        B.o.parent.getWorldQuaternion(pq);
        B.o.quaternion.copy(pq.invert().multiply(B.d.getWorldQuaternion(q)).multiply(B.twist));
        B.o.updateMatrixWorld(true);
      }
      // 2. head and hands onto the armor
      for (const { a, b } of pairs) {
        b.matrixWorld.decompose(p, q, s); p.copy(wp(a));
        M.compose(p, q, s);
        b.matrix.copy(b.parent.matrixWorld).invert().multiply(M);
        b.matrix.decompose(b.position, b.quaternion, b.scale);
        b.updateMatrixWorld(true);
      }
    },
  };
}

// STEEL CUFFS: a flared steel ring on each wrist, covering the seam between the armored forearm and the hero's hand.
// Glued to the parts body's hand bones (which follow the outfit's hands). Colored by the dye's metal.
const cuffGeo = (() => {
  const pts = [[.066, -.1], [.08, -.085], [.078, -.04], [.074, .0], [.07, .012], [.062, .015]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 20); g.computeVertexNormals(); return g;
})();
const cuffMats = new Map();
function cuffMat(dyeId) {
  if (cuffMats.has(dyeId)) return cuffMats.get(dyeId);
  const d = DYES[dyeId] || DYES.iron, c = new THREE.Color(d.metal);
  const m = toonOf(new THREE.MeshStandardMaterial({ color: c, emissive: c.clone().multiplyScalar(.25 + (d.glow || 0) * 2), side: THREE.DoubleSide }));
  cuffMats.set(dyeId, m); return m;
}
export function addCuffs(parts, dyeId) {
  parts.updateMatrixWorld(true);
  const rootScale = parts.getWorldScale(new THREE.Vector3()).x;
  for (const side of ['Left', 'Right']) {
    const hand = parts.getObjectByName('mixamorig' + side + 'Hand'); if (!hand) continue;
    const mid = parts.getObjectByName('mixamorig' + side + 'HandMiddle1');
    const cuff = new THREE.Mesh(cuffGeo, cuffMat(dyeId)); cuff.castShadow = true; cuff.userData.cuff = true;
    outline(cuff, .006);
    const pivot = new THREE.Group(); pivot.userData.cuff = true; pivot.add(cuff);
    pivot.scale.setScalar(rootScale / hand.getWorldScale(new THREE.Vector3()).x);
    // point the ring along the hand (wrist toward the middle finger) and size it to the hand
    if (mid) pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), mid.position.clone().normalize());
    hand.add(pivot);
  }
}
