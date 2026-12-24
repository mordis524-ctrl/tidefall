// PET BATTLES: a pet that can act. Four bodies: Pip and Kip are the models the game already has (js/pets/meshyPets.js), Bud and Zip are
// sculpted for this (tools/atelier/pets/), in parts that turn by themselves. Everybody understands the same few words, `pose`:
//   x y z (off its place, in its own directions: z = toward the other pet) · yaw pitch roll (the whole body, turned at the feet) · tall (1 = as built,
//   less = squashed, the volume stays) · lid 0 wide awake .. 1 asleep · jaw 0..1 · nod turn tilt (the head) · cap 0..1 (Bud pulls it down) ·
//   wing (how hard Zip flies) · wag (tails) · arms · glow (light from inside) · curl 0..1 (rolled up, asleep)
//   const a = await createActor('bud'); scene.add(a.root); a.place([x,y,z], yaw); a.pose.jaw = 1; a.update(dt, eye)
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createMeshyPet } from '../pets/meshyPets.js';

export const REST = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, tall: 1, lid: 0, jaw: 0, nod: 0, turn: 0, tilt: 0, cap: 0, wing: 1, wag: 1, arms: 0, glow: 0, curl: 0, big: 1 };
// how each of them usually looks
const MANNER = { pip: { lid: 0, breath: 1.5, hop: .012 }, bud: { lid: .52, breath: .8, hop: 0 }, kip: { lid: 0, breath: 1.7, hop: .02 }, zip: { lid: .12, breath: 2, hop: 0 } };
export const SIZES = { pip: { eye: .8, wide: .36 }, bud: { eye: .82, wide: .46 }, kip: { eye: .64, wide: .46 }, zip: { eye: .72, wide: .38, up: .3 } };
const CLAY = { bud: 'assets/models/pets/battle/bud.glb', zip: 'assets/models/pets/battle/zip.glb' }, LIDS = { pip: 'assets/models/pets/battle/pip_lids.png', kip: 'assets/models/pets/battle/kip_lids.png' };
const loader = new GLTFLoader(), files = new Map(), pictures = new T.TextureLoader();
const soft = (() => { const t = new T.DataTexture(new Uint8Array([88, 104, 128, 172, 214, 238, 250, 255]), 8, 1, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
// light that every pet on the field shares: the moon behind them, and the color of the evening
export const mood = { rim: { value: new T.Color('#ff7a5c') }, rimDir: { value: new T.Vector3(.13, .33, .93).normalize() }, rimK: { value: .9 }, tint: { value: new T.Color('#ffffff') } };

function light(sh, own) {
  Object.assign(sh.uniforms, { tfRim: mood.rim, tfRimDir: mood.rimDir, tfRimK: mood.rimK, tfTint: mood.tint, tfGlow: own.glow, tfCoat: own.coat, tfLid: own.lid, tfLids: { value: own.lids || null } });
  sh.fragmentShader = `uniform vec3 tfRim,tfRimDir,tfTint;uniform float tfRimK,tfGlow,tfLid;uniform mat3 tfCoat;${own.lids ? 'uniform sampler2D tfLids;' : ''}\n` + sh.fragmentShader
    .replace('#include <map_fragment>', own.lids ? `#include <map_fragment>
      vec4 tfL=texture2D(tfLids,vMapUv);if(tfL.a>.05&&tfL.a>=1.02-tfLid*.75)diffuseColor.rgb=pow(tfL.rgb,vec3(2.2));` : '#include <map_fragment>')
    .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb=clamp(tfCoat*diffuseColor.rgb,0.,1.);')
    .replace('#include <emissivemap_fragment>', own.lids ? 'totalEmissiveRadiance*=diffuseColor.rgb;' : own.clay ? 'totalEmissiveRadiance+=diffuseColor.rgb*' + own.clay + ';' : '#include <emissivemap_fragment>')
    .replace('#include <opaque_fragment>', `
      vec3 tfN=normalize(normal),tfV=normalize(vViewPosition),tfD=normalize((viewMatrix*vec4(tfRimDir,0.)).xyz);float tfF=pow(1.-clamp(dot(tfN,tfV),0.,1.),2.4);
      outgoingLight+=tfRim*tfF*smoothstep(-.25,.75,dot(tfN,tfD))*tfRimK*1.5;outgoingLight*=tfTint;outgoingLight=mix(outgoingLight,outgoingLight*1.10+diffuseColor.rgb*vec3(.34,.24,.10)+vec3(.05,.03,.0),min(tfGlow,1.));
      #include <opaque_fragment>`);
}
const dress = (m, own) => { const was = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { was?.call(m, sh, r); light(sh, own); }; m.customProgramCacheKey = () => 'pet-actor' + (own.lids ? 1 : 0) + (own.clay || 0); return m; };
const LINE = `#include <project_vertex>\nvec4 olN=projectionMatrix*vec4(normalize(normalMatrix*objectNormal),0.);vec2 olA=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.),olD=olN.xy*olA;if(dot(olD,olD)>1e-8)gl_Position.xy+=normalize(olD)/olA*olW*gl_Position.w;`;

// another coat: the colors turned round the wheel, as bright as before
function coat(deg = 0) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return new T.Matrix3().set(.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .140, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072); }
async function clay(id, hue) {
  if (!files.has(id)) files.set(id, loader.loadAsync(CLAY[id])); const g = await files.get(id), inst = g.scene.clone(true), own = { glow: { value: 0 }, lid: { value: 0 }, coat: { value: coat(hue) }, clay: '.30' }, eyes = { ...own, clay: '.62' }, width = { value: .002 }, mats = [], P = {};
  const line = new T.MeshBasicMaterial({ color: id === 'bud' ? '#1c2a1e' : '#331238', side: T.BackSide }); line.onBeforeCompile = sh => { sh.uniforms.olW = width; sh.vertexShader = 'uniform float olW;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>').replace('#include <begin_vertex>', '#include <beginnormal_vertex>\n#include <begin_vertex>').replace('#include <project_vertex>', LINE); }; mats.push(line);
  const make = {
    skin: () => dress(new T.MeshToonMaterial({ vertexColors: true, gradientMap: soft }), own), eye: () => dress(new T.MeshToonMaterial({ vertexColors: true, gradientMap: soft }), eyes),
    leaf: () => dress(new T.MeshToonMaterial({ vertexColors: true, gradientMap: soft, side: T.DoubleSide }), own), glow: () => new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.35, 1.3, 1.2), toneMapped: false }),
    wing: () => { const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .74, side: T.DoubleSide, depthWrite: false }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float w=dot(outgoingLight,vec3(.33));outgoingLight=mix(outgoingLight*outgoingLight*1.05,outgoingLight,.35);diffuseColor.a*=.55+.45*smoothstep(.95,.55,w);\n#include <opaque_fragment>'); }; return m; },
  }, shared = {};
  const meshes = []; inst.traverse(o => { P[o.name] = o; o.userData.q = o.quaternion.clone(); o.userData.p = o.position.clone(); if (o.isMesh) meshes.push(o); });
  for (const o of meshes) { const n = o.material.name; if (!shared[n]) mats.push(shared[n] = make[n]?.() || make.skin()); o.material = shared[n]; o.castShadow = n !== 'wing'; o.raycast = () => {}; o.frustumCulled = false; if (n === 'wing') o.renderOrder = 5; if (n === 'skin') { const h = new T.Mesh(o.geometry, line); h.raycast = () => {}; h.frustumCulled = false; h.userData.ol = true; o.add(h); } }
  const turn = (n, x = 0, y = 0, z = 0) => { const o = P[n]; if (o) o.quaternion.copy(o.userData.q).multiply(Q.setFromEuler(E.set(x, y, z, 'YXZ'))); }, size = (n, x, y = x, z = x) => P[n]?.scale.set(x, y, z), move = (n, x = 0, y = 0, z = 0) => { const o = P[n]; if (o) o.position.copy(o.userData.p).add(V.set(x, y, z)); };
  const LID = id === 'bud' ? [-.95, 1.02] : [-1.0, 1.05];
  return { root: inst, own, parts: P, update(dt, t, p, eye, b) {
    width.value = Math.min(.0042, .0215 / Math.max(3, eye)); const lid = Math.max(p.lid, b.blink); own.glow.value = eyes.glow.value = p.glow;
    const L = LID[0] + (LID[1] - LID[0]) * lid; turn('lidL', L); turn('lidR', L); turn('head', p.nod + b.look[1], p.turn + b.look[0], p.tilt); turn('jaw', p.jaw * (id === 'bud' ? .62 : .5)); 
    if (id === 'bud') {
      const c = p.cap; turn('lowL', -lid * .12); turn('lowR', -lid * .12); move('cap', 0, -.15 * c, .05 * c); turn('cap', .10 * c, 0, 0); size('cap', 1 + .32 * c, 1 + .12 * c, 1 + .32 * c); move('bib', 0, -.11 * p.jaw, 0); move('gem', 0, -.11 * p.jaw, .01 * p.jaw); move('gemRim', 0, -.11 * p.jaw, .01 * p.jaw); size('throat', 1 + .22 * Math.max(0, b.breath) + p.jaw * .25); size('body', 1 + .018 * b.breath, 1 - .012 * b.breath, 1 + .018 * b.breath);
      turn('armL', -p.arms * 2.2, 0, p.arms * .5); turn('armR', -p.arms * 2.2, 0, -p.arms * .5); turn('legL', 0, p.curl * -.3); turn('legR', 0, p.curl * .3); move('head', 0, -.16 * p.curl, -.05 * p.curl);
    } else {
      const f = Math.sin(t * (18 + p.wing * 20)) * (.32 + .22 * p.wing), low = p.curl; const w = p.wing < .05 ? -.5 : f; turn('wingL', 0, 0, w * .9 + low * .5); turn('wingR', 0, 0, -w * .9 - low * .5); turn('winL', 0, 0, -w * .7); turn('winR', 0, 0, w * .7);
      const s = Math.sin(t * 2.1) * .10 * p.wag; turn('tail', -.06 + .05 * Math.sin(t * 1.7) + .35 * low, s); turn('feelerL', .10 * Math.sin(t * 3.1), 0, -.10 * Math.sin(t * 2.3) - low * .5); turn('feelerR', .10 * Math.sin(t * 2.8 + 1), 0, .10 * Math.sin(t * 2.6 + 2) + low * .5);
      for (const [n, s2] of [['armL', 1], ['armR', -1]]) turn(n, -p.arms * 1.5 + .06 * Math.sin(t * 2.6 + s2), 0, s2 * p.arms * .5); for (const [n, s2] of [['legL', 1], ['legR', -1]]) turn(n, .10 * Math.sin(t * 2.2 + s2 * 1.4)); size('ruff', 1 + .03 * b.breath);
    }
  }, dispose() { mats.forEach(m => m.dispose()); } };
}
const Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), PQ = new T.Quaternion(), RQ = new T.Quaternion();
async function meshy(id, hue) {
  const pet = await createMeshyPet(id), own = { glow: { value: 0 }, lid: { value: 0 }, coat: { value: coat(hue) }, lids: await pictures.loadAsync(LIDS[id]) }; own.lids.flipY = false; own.lids.generateMipmaps = false; own.lids.minFilter = T.LinearFilter;
  pet.root.traverse(o => { if (o.isMesh && !o.userData.ol) { dress(o.material, own); o.material.needsUpdate = true; } });
  const bones = { head: pet.root.getObjectByName('head'), neck: pet.root.getObjectByName('neck1'), tail: ['tail1', 'tail2', 'tail3', 'tail4'].map(n => pet.root.getObjectByName(n)).filter(Boolean) }, legs = ['L', 'R'].flatMap(s => [['frontUpr' + s, .85], ['frontLwr' + s, -2.35], ['rearUpr' + s, -1.0], ['rearLeg' + s + '_01', -1.0], ['rearLwr' + s, 2.1]].map(([n, k]) => [pet.root.getObjectByName(n), k])).filter(q => q[0]), all = [...legs.map(q => q[0]), bones.neck, bones.head, ...bones.tail], kept = all.map(() => new T.Quaternion()); let laid = false;
  const spin = (b, x, y, z) => { b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(PQ); pet.root.getWorldQuaternion(RQ); PQ.premultiply(RQ.invert()); /* in the pet's own directions */ Q.setFromEuler(E.set(x, y, z, 'YXZ')); b.quaternion.premultiply(PQ.clone().invert().multiply(Q).multiply(PQ)); };
  return { root: pet.root, own, parts: {}, update(dt, t, p, eye, b, at, moving) {
    if (laid) all.forEach((o, i) => o.quaternion.copy(kept[i])); pet.update(dt, moving, { eye: at }); all.forEach((o, i) => kept[i].copy(o.quaternion)); laid = true;
    own.glow.value = p.glow; own.lid.value = Math.max(p.lid, b.blink) > .02 ? .15 + Math.max(p.lid, b.blink) * .85 : 0; const k = p.curl;
    if (k > .01) for (const [o, a] of legs) spin(o, a * k, 0, 0);      // lying down: elbows back, paws forward, knees under the belly
    spin(bones.neck, p.nod * .45 + k * .55, p.turn * .45 + k * .5, p.tilt * .4); spin(bones.head, p.nod * .55 + k * .35, p.turn * .55 + k * .3, p.tilt * .6);
    bones.tail.forEach((o, i) => spin(o, 0, Math.sin(t * (3 + p.wag * 3) - i * .8) * .10 * (p.wag - 1) - k * (id === 'pip' ? .32 : .2), 0));
  }, dispose() { pet.dispose(); own.lids.dispose(); } };
}
export async function createActor(id, { hue = 0 } = {}) {
  const body = CLAY[id] ? await clay(id, hue) : await meshy(id, hue), root = new T.Group(), feet = new T.Group(), man = MANNER[id], pose = { ...REST, lid: man.lid }; root.name = 'actor:' + id; feet.add(body.root); root.add(feet);
  const home = new T.Vector3(); let yaw = 0, t = Math.random() * 20, next = 2 + Math.random() * 3, blink = 0, lx = 0, ly = 0, wx = 0, wy = 0, look = 1; const hover = id === 'zip' ? .30 : 0;
  const me = { id, root, feet, pose, home, own: body.own, parts: body.parts, manner: man, size: SIZES[id], moving: false, alive: true, get yaw() { return yaw; }, set yaw(v) { yaw = v; },
    place(p, y) { home.set(...p); yaw = y; },
    // a spot on the pet in the world: [side, height, toward the other]
    spot(x = 0, y = SIZES[id].eye, z = 0) { return feet.localToWorld(new T.Vector3(x, y + 0, z)).toArray(); },
    update(dt, eye) {
      t += dt; next -= dt; if (next < 0) { next = 1.8 + Math.random() * 4; blink = 1; } blink = Math.max(0, blink - dt * 6); if (Math.random() < dt * .5) { wx = (Math.random() - .5) * .5; wy = (Math.random() - .5) * .16; } const f = 1 - Math.exp(-dt * 4), quiet = 1 - pose.curl; lx += (wx * look - lx) * f; ly += (wy * look - ly) * f;
      const br = Math.sin(t * man.breath * (1 - pose.curl * .5)), s = Math.sin(yaw), c = Math.cos(yaw), up = hover * (1 - pose.curl) + (hover ? .05 * Math.sin(t * 2.3) * quiet : 0);
      root.position.set(home.x + pose.z * s + pose.x * c, home.y + pose.y + up, home.z + pose.z * c - pose.x * s); root.rotation.set(0, yaw + pose.yaw, 0); feet.rotation.set(pose.pitch, 0, pose.roll, 'YXZ');
      const h = pose.tall * (1 + .012 * br * (1 + pose.curl * 2)) * (1 - pose.curl * (id === 'bud' ? .16 : .1)), w = 1 / Math.sqrt(Math.max(.2, h)); feet.scale.set(w * pose.big, h * pose.big, w * pose.big); root.updateMatrixWorld(true);
      body.update(dt, t, pose, eye.distanceTo(root.position), { breath: br, blink: Math.sin(Math.min(1, blink) * Math.PI) * (pose.lid > .9 ? 0 : 1), look: [lx * quiet, ly * quiet] }, eye, me.moving);
    }, dispose() { body.dispose(); root.removeFromParent(); } };
  return me;
}
