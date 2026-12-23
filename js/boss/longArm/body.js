// THE LONG ARM'S BODY: the model, its iron, and everything on him that moves by itself (chain, fist, heart, cloak, short chains).
// Drawing and physics only. The fight (js/boss/longArm/fight.js) says what the fist does and how hot he glows; nothing here hurts anybody.
//   const b = await longArmBody(scene, renderer);  scene.add(b.root);  each frame: b.mixer.update(dt); b.update(dt)
//   b.heat = { slit, stump, heart, chain (one number or a list per link), fist }  0 = dark iron, 1 = red, 2 = white
//   the fist is free (drags on the ground) or led: b.lead(fn), fn(seconds) -> { at: [x,y,z] the wrist, to: [x,y,z] where the knuckles point, rate: how fast it follows } or null; b.drop() lets go
//   b.grip 0 = a fist, 1 = open like a claw      b.phase(2) no fist, a longer chain with hooks in both hands
import * as T from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Rope, Strips, fixed } from './rope.js';
const DIR = new URL('../../../assets/models/blender/longarm/', import.meta.url).href;
export const LINK = .50, LINKS = 14;
const V = () => new T.Vector3(), UP = new T.Vector3(0, 1, 0), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
let kept = null;
async function files() {
  const tex = async (n, srgb) => { const t = await new T.TextureLoader().loadAsync(DIR + n); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const [glb, info, color, normal, metal, cloth] = await Promise.all([new GLTFLoader().loadAsync(DIR + 'long_arm.glb'), fetch(DIR + 'long_arm.json').then(r => r.json()), tex('color.webp', 1), tex('normal.webp'), tex('metal.webp'), tex('cloth.webp', 1)]); return { glb, info, color, normal, metal, cloth };
}
export const loadLongArm = () => kept ??= files();

// ---- the light he brings with him, so black iron has something to shine with: a cold sky, a pale moon behind him, embers below
let env = null;
function nightEnv(renderer) {
  if (env) return env; const s = new T.Scene(), g = new T.SphereGeometry(20, 32, 20), c = [], p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 20, z = p.getZ(i) / 20, x = p.getX(i) / 20, k = new T.Color('#0a0d22').lerp(new T.Color('#31457f'), clamp(y * .8 + .25)); if (y < -.05) k.lerp(new T.Color('#2a1020'), clamp(-y * 1.6)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const lamp = (color, power, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp('#bcd4ff', 13, 7, 4, -9, 10, -9); lamp('#8fb0ff', 7, 2, 9, 13, 5, -6); lamp('#ffe2c0', 5.5, 5, 3, 6, 12, 9); lamp('#ff5a2a', 3.5, 9, 2, -7, -3, 9); lamp('#c9b6ff', 5, 2, 8, -13, 3, 6); lamp('#7f9cff', 3.2, 6, 5, 4, 2.5, 14);
  const m = new T.PMREMGenerator(renderer); env = m.fromScene(s, .02).texture; m.dispose(); return env;
}
const HOT = `vec3 coal(float k){k=max(k,0.);return vec3(1.,.055,.012)*min(k,1.)*1.5+vec3(1.4,.50,.10)*pow(clamp(k-.55,0.,1.2),1.4)*1.6+vec3(1.,.95,.75)*pow(clamp(k-1.25,0.,1.),1.2)*2.6;}`;
function ironOf(f, renderer, own) {
  const m = new T.MeshStandardMaterial({ map: f.color, normalMap: f.normal, metalnessMap: f.metal, roughnessMap: f.metal, metalness: 1, roughness: 1, envMap: nightEnv(renderer), envMapIntensity: 1.5, normalScale: new T.Vector2(1, 1) });
  const u = m.userData.u = { uSlit: { value: new T.Vector4() }, uStump: { value: new T.Vector4() }, uHeart: { value: new T.Vector4() }, uHeat: { value: new T.Vector3(1, .8, 1) }, uLamp: { value: V() }, uFlare: { value: 0 }, uRim: { value: new T.Color('#7fa4ff') }, uRimAt: { value: new T.Vector3(-.35, .55, -.75).normalize() }, uRimK: { value: 1 }, uHit: { value: 0 }, uAll: { value: 0 }, uHush: { value: 0 }, ...own };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHeat;varying float vHeat;varying vec3 vWp;uniform vec4 uSlit,uStump,uHeart;uniform vec3 uHeat;')
      .replace('#include <project_vertex>', `#include <project_vertex>\nvHeat=0.;\n#ifdef USE_INSTANCING\nvHeat=aHeat;\n#else\nvHeat=distance(position,uStump.xyz)<uStump.w?uHeat.y:distance(position,uSlit.xyz)<uSlit.w?uHeat.x:distance(position,uHeart.xyz)<uHeart.w?uHeat.z:0.;\n#endif\nvec4 wp4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp4=instanceMatrix*wp4;\n#endif\nvWp=(modelMatrix*wp4).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vHeat;varying vec3 vWp;uniform vec3 uLamp,uRim,uRimAt;uniform float uFlare,uRimK,uHit,uAll,uHush;float gAo,gHot;${HOT}`)
      .replace('#include <metalnessmap_fragment>', 'vec4 mm=texture2D(metalnessMap,vMetalnessMapUv);float metalnessFactor=metalness*mm.r*.86;')                       // red = metal here (green stays roughness)
      .replace('#include <normal_fragment_maps>', 'vec3 mn=texture2D(normalMap,vNormalMapUv).xyz;gAo=mn.z;mn.xy=mn.xy*2.-1.;mn.xy*=normalScale;mn.z=sqrt(max(1.-dot(mn.xy,mn.xy),.04));normal=normalize(tbn*mn);')
      .replace('#include <aomap_fragment>', 'float ao=mix(.10,1.,gAo);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(.45,1.,gAo);reflectedLight.directSpecular*=mix(.25,1.,gAo);')
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,totalEmissiveRadiance,gHot);outgoingLight=mix(outgoingLight,outgoingLight*.42+totalEmissiveRadiance*.35,uHush*(1.-step(1.2,vHeat*mm.b*4.)));\n#include <opaque_fragment>')
      .replace('#include <emissivemap_fragment>', `float hm=mm.b;vec3 vN=normalize(normal),vE=normalize(vViewPosition);vec3 rl=normalize((viewMatrix*vec4(uRimAt,0.)).xyz);
        float fr=pow(1.-clamp(dot(vN,vE),0.,1.),2.6);totalEmissiveRadiance+=uRim*fr*smoothstep(-.25,.75,dot(vN,rl))*mix(.15,1.,gAo)*uRimK;
        vec3 toH=uLamp-vWp;float dh=length(toH);vec3 lh=(viewMatrix*vec4(toH/dh,0.)).xyz;totalEmissiveRadiance+=coal(.9)*(diffuseColor.rgb*1.6+.05)*uFlare*pow(clamp(dot(vN,lh)*.7+.3,0.,1.),1.7)/(.30+dh*dh*2.6)*mix(.3,1.,gAo);
        totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.10,.07,.14),vec3(.50,.55,.70),clamp(vN.z*.6+dot(vN,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz))*.45+.1,0.,1.))*mix(.25,1.,gAo)*.62*uRimK;
        gHot=clamp(hm*(vHeat+uAll)*1.6-.25,0.,1.);totalEmissiveRadiance*=1.-gHot;totalEmissiveRadiance+=coal(hm*(vHeat+uAll))*step(.004,hm)+vec3(1.,.55,.35)*uHit*(.10+fr*.9);`); };
  m.customProgramCacheKey = () => 'longarm'; return m;
}
function clothOf(f, u, renderer) {
  const m = new T.MeshStandardMaterial({ map: f.cloth, alphaTest: .45, side: T.DoubleSide, roughness: .95, metalness: 0, envMap: nightEnv(renderer), envMapIntensity: .9 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform vec3 uLamp,uRim,uRimAt;uniform float uFlare,uRimK;').replace('#include <emissivemap_fragment>', `vec3 vN=normalize(normal),vE=normalize(vViewPosition),rl=normalize((viewMatrix*vec4(uRimAt,0.)).xyz);float fr=pow(1.-clamp(abs(dot(vN,vE)),0.,1.),2.2);totalEmissiveRadiance+=mix(uRim,vec3(1.,.25,.2),.45)*fr*smoothstep(-.4,.8,dot(vN,rl))*.45*uRimK;float dh=distance(uLamp,vWp);totalEmissiveRadiance+=vec3(1.,.16,.05)*diffuseColor.rgb*uFlare*1.6/(.3+dh*dh);`); };
  m.customProgramCacheKey = () => 'longarmCloth'; return m;
}

// ---- the strips of the cloak: which bone holds them, where (metres, x = his left, y up, z = where he looks), how wide, how long
const CLOAK = [ // from the heavy shoulder
  { bone: 'pauldron', a: [-1.62, 3.60, -.40], b: [-1.34, 3.86, -.66], long: 2.9, width: .46, group: 1, joined: 4 }, { bone: 'pauldron', a: [-1.42, 3.84, -.62], b: [-1.04, 3.98, -.78], long: 3.7, width: .50, group: 1, joined: 5 }, { bone: 'chest', a: [-1.08, 3.98, -.74], b: [-.70, 3.96, -.76], long: 3.35, width: .48, group: 1, joined: 5 }, { bone: 'chest', a: [-.74, 3.98, -.70], b: [-.38, 3.88, -.66], long: 3.85, width: .46, group: 1, joined: 3 },
  // from the other one
  { bone: 'chest', a: [.62, 3.72, -.44], b: [.92, 3.70, -.46], long: 3.1, width: .40, group: 2, joined: 4 }, { bone: 'chest', a: [.90, 3.72, -.46], b: [1.22, 3.60, -.44], long: 3.5, width: .42, group: 2, joined: 4 }, { bone: 'capL', a: [1.20, 3.62, -.42], b: [1.46, 3.40, -.30], long: 2.6, width: .38, group: 2, joined: 2 },
  // in front, from the belt
  { bone: 'hips', a: [-.38, 2.26, .02], b: [-.16, 2.26, .10], long: 1.35, width: .27, group: 3, joined: 1 }, { bone: 'hips', a: [-.18, 2.27, .11], b: [.10, 2.27, .12], long: 1.85, width: .30, group: 3, joined: 1 }, { bone: 'hips', a: [.08, 2.26, .11], b: [.32, 2.24, .02], long: 1.15, width: .26, group: 3, joined: 1 },
  { bone: 'hips', a: [-.30, 2.2, -.62], b: [.22, 2.2, -.62], long: 1.7, width: .50, group: 4, joined: 0 }];
const LEGS = [['thighL', 'shinL', .17], ['shinL', 'footL', .20], ['thighR', 'shinR', .17], ['shinR', 'footR', .20]];

export async function longArmBody(scene, renderer) {
  const f = await loadLongArm(), P = f.info.points, root = new T.Group(); root.name = 'longArm';
  const model = SkeletonUtils.clone(f.glb.scene); root.add(model); const pos = n => new T.Vector3(...P[n]);
  const iron = ironOf(f, renderer), u = iron.userData.u, meshes = {}; u.uSlit.value.set(...P.sock_slit, .75); u.uStump.value.set(...P.sock_stump, .42); u.uHeart.value.set(...P.heart, .5);
  model.traverse(o => { if (o.isMesh) meshes[o.material.name] = o; }); const bones = {}; model.traverse(o => { if (o.isBone) bones[o.name] = o; });
  for (const k of ['iron', 'heart']) { const m = meshes[k]; m.material = iron; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }
  const plain = k => { const g = meshes[k].geometry.clone(); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); if (meshes[k]) meshes[k].removeFromParent(); return g; }, many = (g, n) => { const m = new T.InstancedMesh(g, iron, n); g.setAttribute('aHeat', new T.InstancedBufferAttribute(new Float32Array(n), 1)); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; return m; };
  const MOST = 36, big = many(plain('link'), MOST), small = many(plain('small'), 48), hooks = many(plain('hook'), 2), air = new T.Group(); air.name = 'longArmAir'; air.add(big, small, hooks); scene.add(air);       // these live in the world, not on him
  // what holds the links together when they are pulled apart: strings of white-hot iron
  const cords = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 7, 1, true).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(2.6, .62, .14), toneMapped: true }), MOST); cords.frustumCulled = false; cords.count = 0; air.add(cords);

  // the bones as he was sculpted: moving one means moving away from that
  let skin = meshes.iron.skeleton; const bind = {}; skin.bones.forEach((b, i) => bind[b.name] = skin.boneInverses[i].clone().invert());
  const world = new T.Matrix4(), inv = new T.Matrix4(), mA = new T.Matrix4(), mB = new T.Matrix4(), qA = new T.Quaternion(), qB = new T.Quaternion(), a = V(), b = V(), c = V(), d = V(), e = V(), one = new T.Vector3(1, 1, 1);
  const carried = (name, p, to = V()) => to.fromArray(p).applyMatrix4(mA.copy(bind[name]).invert()).applyMatrix4(bones[name].matrixWorld);   // where a point of the sculpture is now
  const sock = (n, to = V()) => to.setFromMatrixPosition(bones[n].matrixWorld);

  // ---- the chain and the fist: two heavy points, the eye at the wrist and the middle of the hand
  const N0 = LINKS, chain = new Rope(N0 + 1, LINK, { radius: .155, drag: .25, grip: 9, rounds: 18, gravity: 24 }), REACH = .98; chain.r[N0] = .30; chain.r[N0 + 1] = .54; chain.stiffAt = N0; chain.stiff = REACH;
  const HEAVY = .035; let lead = null, leadAge = 0, second = null; const fistUp = new T.Vector3(0, 1, 0), fistDir = V(), fistAt = V();
  const B = { root, model, air, bones, chain, iron, mixer: new T.AnimationMixer(model), acts: {}, info: f.info, heat: { slit: 1.45, stump: 1, heart: 1, chain: 0, fist: 0 }, grip: 0, cage: 0, out: 0 /* 1 = the heart has slid out of the open cage */, wind: [0, 0, -1.2], beat: 0, flare: .5, time: 0, hit: 0, phaseNow: 1, bones2: bind, sock, carried, fistAt, fistDir, touch: false, slide: 0, tight: 0 };
  for (const k of f.glb.animations) B.acts[k.name] = B.mixer.clipAction(k);
  // the second chain of phase two, from his left hand
  const chainL = new Rope(10, LINK, { radius: .155, drag: .25, grip: 9, rounds: 16, gravity: 24 }); chainL.w[10] = .12; chainL.r[10] = .2; B.chainL = chainL;
  // short chains on his back, and the heart on three more
  const backs = [['sock_bl', 9], ['sock_br', 11]].map(([s, n]) => ({ s, r: new Rope(n, .150, { radius: .05, drag: .7, rounds: 10, gravity: 20 }), n })); backs.forEach(o => { o.r.w[o.n] = .35; });
  const hold = ['sock_h1', 'sock_h2', 'sock_h3'], top = [.0, .22, .0], heartAt = V(), heartWas = V(), rest = hold.map(n => pos(n).distanceTo(pos('heart').add(new T.Vector3(...top)))); let hung = false;
  const cloak = new Strips(CLOAK, 11), tick = fixed(14), tick2 = fixed(14);

  // ---- the cloak's mesh: three points across become five, so the folds are round
  const ROWS = 11, NS = CLOAK.length, AC = 5, cg = new T.BufferGeometry(), cp = new Float32Array(NS * (ROWS + 1) * AC * 3), cuv = [], ci = [];
  for (let s = 0; s < NS; s++) for (let r = 0; r <= ROWS; r++) for (let k = 0; k < AC; k++) { cuv.push((s + .015 + k / (AC - 1) * .97) / NS, r / ROWS); if (r < ROWS && k < AC - 1) { const i = (s * (ROWS + 1) + r) * AC + k; ci.push(i, i + AC, i + 1, i + 1, i + AC, i + AC + 1); } }
  cg.setAttribute('position', new T.BufferAttribute(cp, 3).setUsage(T.DynamicDrawUsage)); cg.setAttribute('uv', new T.Float32BufferAttribute(cuv, 2)); cg.setAttribute('normal', new T.BufferAttribute(new Float32Array(cp.length), 3).setUsage(T.DynamicDrawUsage)); cg.setIndex(ci);
  const cape = new T.Mesh(cg, clothOf(f, u, renderer)); cape.castShadow = cape.receiveShadow = true; cape.frustumCulled = false; air.add(cape);
  function drawCloak() { const { p } = cloak; let o = 0; for (let s = 0; s < NS; s++) for (let r = 0; r <= ROWS; r++) { const i = cloak.id(s, r, 0) * 3; for (let k = 0; k < AC; k++) { const t = k / (AC - 1), w0 = (1 - t) * (1 - t), w1 = 2 * t * (1 - t), w2 = t * t; for (let x = 0; x < 3; x++) { const mid = p[i + 3 + x] * 2 - (p[i + x] + p[i + 6 + x]) / 2; cp[o++] = p[i + x] * w0 + mid * w1 + p[i + 6 + x] * w2; } } } cg.attributes.position.needsUpdate = true; cg.computeVertexNormals(); }

  // ---- links along a rope: each one a quarter turn from the last, carried along without twisting
  const ref = V();
  function lay(mesh, rope, from, n0, scale, heat, start, roll = .35) {
    let n = n0; const { p } = rope; ref.copy(start);
    for (let i = 0; i < from; i++) { a.fromArray(p, i * 3); b.fromArray(p, i * 3 + 3); d.subVectors(b, a); const L = d.length() || 1; d.divideScalar(L); ref.addScaledVector(d, -ref.dot(d)); if (ref.lengthSq() < 1e-4) ref.set(d.y, d.z, d.x).addScaledVector(d, -(d.y * d.x + d.z * d.y + d.x * d.z)); ref.normalize();
      c.crossVectors(d, ref); const t = roll + (i % 2) * Math.PI / 2, x = Math.cos(t), y = Math.sin(t); e.copy(ref).multiplyScalar(x).addScaledVector(c, y); c.crossVectors(e, d).negate(); mB.makeBasis(e, d, c.crossVectors(e, d)); mB.scale(one.setScalar(scale)); one.setScalar(1); mB.setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); mesh.setMatrixAt(n, mB); mesh.geometry.attributes.aHeat.array[n] = typeof heat === 'number' ? heat : heat[i] ?? 0; n++; }
    return n;
  }
  function cordsOf(rope, from, n0, heat) { let n = n0; if (rope.stretch < 1.03) return n; for (let i = 0; i < from; i++) { a.fromArray(rope.p, i * 3); b.fromArray(rope.p, i * 3 + 3); d.subVectors(b, a); const L = d.length() || 1; d.divideScalar(L); mB.lookAt(d, a.set(0, 0, 0), Math.abs(d.y) > .9 ? e.set(1, 0, 0) : UP); const r = .045 * Math.min(1, (rope.stretch - 1) * 6); mB.scale(e.set(r, r, L)); a.fromArray(rope.p, i * 3); mB.setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); cords.setMatrixAt(n++, mB); } return n; }

  // ---- put a bone somewhere in the world (its parent must be up to date)
  function setBone(name, M) { const o = bones[name]; mA.copy(o.parent.matrixWorld).invert().multiply(M); mA.decompose(o.position, o.quaternion, o.scale); o.matrix.copy(mA); o.matrixWorld.copy(M); }
  const moveOf = new T.Matrix4(), FP = pos('fist'), curl = new T.Matrix4(), turnAbout = (p, ax, ang) => curl.makeTranslation(p.x, p.y, p.z).multiply(mB.makeRotationAxis(ax, ang)).multiply(mA.makeTranslation(-p.x, -p.y, -p.z));
  const X = new T.Vector3(1, 0, 0), FING = [1, 2, 3, 4].map(n => ['a', 'b', 'c'].map(k => 'f' + n + k)), fingerM = new T.Matrix4(), palmM = new T.Matrix4();
  function drawFist() {
    const lost = B.wreck, E = lost ? lost.at.clone() : a.fromArray(chain.p, N0 * 3).clone(), K = lost ? lost.at.clone().add(lost.to) : b.fromArray(chain.p, N0 * 3 + 3).clone(); fistDir.subVectors(K, E).normalize();
    fistUp.addScaledVector(fistDir, -fistUp.dot(fistDir)); if (fistUp.lengthSq() < 1e-3) fistUp.set(0, 1, 0); fistUp.normalize(); fistAt.copy(E).addScaledVector(fistDir, .78);
    const side = c.crossVectors(fistUp, fistDir).normalize(); palmM.makeBasis(side, fistUp, fistDir); const gone = B.phaseNow > 1 && !lost ? .0001 : 1; moveOf.copy(palmM).scale(e.setScalar(gone)); moveOf.setPosition(E); moveOf.multiply(mB.makeTranslation(-FP.x, -FP.y, -FP.z)); one.setScalar(1);
    setBone('fist', mB.multiplyMatrices(moveOf, bind.fist).clone()); const g = B.grip, shake = B.shudder || 0;
    FING.forEach((F, i) => { fingerM.copy(moveOf); const w = [1.02, .95, .97, 1.05][i]; F.forEach((n, k) => { const ang = -g * [1.15, 1.30, .75][k] * w + Math.sin(B.time * 31 + i * 2 + k) * shake * .05; fingerM.multiply(turnAbout(pos(n), X, ang)); setBone(n, new T.Matrix4().multiplyMatrices(fingerM, bind[n])); }); });
    fingerM.copy(moveOf).multiply(turnAbout(pos('tha'), new T.Vector3(.35, 1, .1).normalize(), g * .85)); setBone('tha', new T.Matrix4().multiplyMatrices(fingerM, bind.tha)); fingerM.multiply(turnAbout(pos('thb'), new T.Vector3(.8, .7, 0).normalize(), -g * .7)); setBone('thb', new T.Matrix4().multiplyMatrices(fingerM, bind.thb));
  }

  B.lead = fn => { lead = fn; leadAge = 0; }; B.drop = () => { lead = null; }; B.leading = () => !!lead; B.leadHook = fn => { second = fn; };
  B.phase = n => { B.phaseNow = n; if (n > 1) { B.wreck = { at: V().fromArray(chain.p, N0 * 3), to: V().fromArray(chain.p, N0 * 3 + 3).sub(a.fromArray(chain.p, N0 * 3)) }; chain.r[N0] = .16; chain.r[N0 + 1] = .16; } else { B.wreck = null; chain.r[N0] = .30; chain.r[N0 + 1] = .54; } };
  // lays everything out where it would rest, without swinging: b.settle([[x, z], ...] ground points in his own space, last = the wrist, dir)
  B.settle = (path = [[-1.9, -.9], [-2.5, -1.5], [-3.3, -1.1], [-3.35, -.2]], wrist = [-2.75, .70, .85], dir = [.18, 0, 1]) => {
    root.updateMatrixWorld(true); const s = sock('sock_chain').clone(), pts = [s, ...path.map(([x, z]) => new T.Vector3(x, .16, z).applyMatrix4(root.matrixWorld)), new T.Vector3(...wrist).applyMatrix4(root.matrixWorld)]; pts.splice(1, 0, s.clone().lerp(pts[1], .55).setY(1.1)); const cv = new T.CatmullRomCurve3(pts, false, 'centripetal'); for (let i = 0; i <= N0; i++) { cv.getPointAt(i / N0, a); chain.put(i, a.x, a.y, a.z); }
    d.set(...dir).transformDirection(root.matrixWorld); a.copy(pts.at(-1)).addScaledVector(d, REACH); chain.put(N0 + 1, a.x, Math.max(.54, a.y - .1), a.z); fistUp.set(0, 1, 0); cloak.fresh = true; hung = false; for (const o of backs) { sock(o.s, a); for (let i = 0; i <= o.n; i++) o.r.put(i, a.x, a.y - i * .15, a.z - .02 * i); }
    sock('handL', a); for (let i = 0; i <= 10; i++) chainL.put(i, a.x + i * .1, Math.max(.16, a.y - i * .4), a.z + i * .12); chain.w.fill(1); chain.w[N0] = chain.w[N0 + 1] = HEAVY; B.update(0); for (let i = 0; i < 160; i++) step(1 / 120); draw(0);
  };
  const bars = [], bar = (n1, n2, r) => { sock(n1, a); sock(n2, b); bars.push([a.x, a.y, a.z, b.x, b.y, b.z, r]); };
  const spin = V(), s0 = V(), s1 = V(), pathNow = { at: V(), to: V() }; let from = V(), to = V(), hands = 0, handL0 = V(), handL1 = V(), sub = 0, subs = 1;
  function step(h) {
    B.time += h; const k = subs ? clamp(++sub / subs) : 1; s0.lerpVectors(from, to, k); chain.hold(0, s0.x, s0.y, s0.z);
    if (lead) { leadAge += h; const L = lead(leadAge, h); if (!L) lead = null; else { const p = chain.p, i = N0 * 3, k = L.rate ? 1 - Math.exp(-L.rate * h) : 1; a.fromArray(p, i); b.fromArray(p, i + 3); d.subVectors(b, a).normalize().lerp(e.set(...L.to).normalize(), k).normalize(); a.lerp(e.set(...L.at), k); b.copy(a).addScaledVector(d, REACH); b.y = Math.max(b.y, chain.r[N0 + 1]); chain.hold(N0, a.x, a.y, a.z); chain.hold(N0 + 1, b.x, b.y, b.z); if (L.up) fistUp.lerp(e.set(...L.up), .2); } }
    if (!lead) { chain.free(N0, B.phaseNow > 1 ? .10 : HEAVY); chain.free(N0 + 1, B.phaseNow > 1 ? .10 : HEAVY); fistUp.lerp(UP, h * 2.5); }
    const D = Math.hypot(chain.p[0] - chain.p[N0 * 3], chain.p[1] - chain.p[N0 * 3 + 1], chain.p[2] - chain.p[N0 * 3 + 2]), need = lead ? clamp(D / (N0 * LINK * .985), 1, 2.1) : 1 /* let go, the links close up again and haul the fist in */; chain.stretch += (need - chain.stretch) * (need > chain.stretch ? 1 : Math.min(1, h * (lead ? 5 : 2.2))); B.tight = clamp((D / (N0 * LINK) - .82) / .18);
    chain.step(h);
    for (const q of bars) if (q[7]) chain.avoid(q[0], q[1], q[2], q[3], q[4], q[5], q[6], 2);
    if (B.phaseNow > 1) { s1.lerpVectors(handL0, handL1, k); chainL.hold(0, s1.x, s1.y, s1.z); if (second) { const q = second(h); if (q) { chainL.hold(10, ...q); const D2 = Math.hypot(chainL.p[0] - q[0], chainL.p[1] - q[1], chainL.p[2] - q[2]), n2 = clamp(D2 / (10 * LINK * .985), 1, 2.4); chainL.stretch += (n2 - chainL.stretch) * (n2 > chainL.stretch ? 1 : h * 5); } else { second = null; chainL.free(10, .12); } } else chainL.stretch += (1 - chainL.stretch) * h * 5; chainL.step(h); }
  }
  let half = 0;
  function soft(h) {   // cloak, short chains and heart: half as often, nobody can tell
    const own = bars.length; cloak.step(h, B.wind, bars, B.time);
    for (const o of backs) { sock(o.s, a); o.r.hold(0, a.x, a.y, a.z); o.r.step(h); if (own) o.r.avoid(...bars[0].slice(0, 6), .40, 2); }
    // the heart: a pendulum on three chains that only pull
    if (B.heartHand) { heartWas.copy(heartAt); heartAt.lerp(B.heartHand, .2); return; }
    a.copy(heartAt); heartAt.multiplyScalar(1.985).addScaledVector(heartWas, -.985); heartAt.y -= 16 * h * h; heartWas.copy(a); const m = bones.chest.matrixWorld; for (let r = 0; r < 6; r++) hold.forEach((n, i) => { sock(n, b); c.copy(heartAt); c.y += .22; d.subVectors(c, b); const L = d.length(), R = rest[i] * (1.01 + 1.2 * B.out); if (L > R) heartAt.addScaledVector(d, -(L - R) / L * .5); });
    carried('chest', P.heart, b); if (B.out > .01) { d.set(0, -.22, .62).transformDirection(root.matrixWorld).multiplyScalar(.66 * B.out); b.add(d); heartAt.lerp(b, .06); } d.subVectors(heartAt, b); if (d.length() > .16) { d.setLength(.16); heartAt.copy(b).add(d); }
  }
  function draw(dt) {
    root.updateMatrixWorld(); // bones that hang
    const t = B.time, pulse = Math.pow(Math.max(0, Math.sin(t * B.rate)), 14) + .55 * Math.pow(Math.max(0, Math.sin(t * B.rate - .75)), 14); B.beat = pulse; const h = B.heat;
    mB.makeRotationFromQuaternion(bones.chest.getWorldQuaternion(qA).multiply(qB.setFromRotationMatrix(bind.chest).invert())); const hs = 1 + pulse * .10 + (B.swell || 0) * .5; moveOf.copy(mB).scale(e.setScalar(hs * (B.heartSize ?? 1) * (1 + .35 * B.out))); moveOf.setPosition(heartAt); moveOf.multiply(mA.makeTranslation(-P.heart[0], -P.heart[1], -P.heart[2])); setBone('heart', new T.Matrix4().multiplyMatrices(moveOf, bind.heart));
    drawFist();
    u.uHeat.value.set(h.slit, h.stump * (1 + .12 * Math.sin(t * 7.3) + .08 * Math.sin(t * 17)), h.heart * (.72 + .5 * pulse)); u.uLamp.value.copy(heartAt); u.uFlare.value = B.flare * (.6 + .6 * pulse); u.uHit.value = B.hit; B.hit = Math.max(0, B.hit - dt * 5);
    // chains
    a.setFromMatrixColumn(bones.upR.matrixWorld, 0); const s = a.clone().normalize(); let n = lay(big, chain, N0, 0, 1, h.chain, s), nc = cordsOf(chain, N0, 0); if (B.phaseNow > 1) { nc = cordsOf(chainL, 10, nc); n = lay(big, chainL, 10, n, 1, h.chainL ?? h.chain, s); } big.count = n; cords.count = nc; big.instanceMatrix.needsUpdate = big.geometry.attributes.aHeat.needsUpdate = cords.instanceMatrix.needsUpdate = true;
    n = 0; for (const o of backs) n = lay(small, o.r, o.n, n, 1.15, 0, s, .2); hold.forEach((k, i) => { sock(k, a); b.copy(heartAt); b.y += .20; tiny.p.set([a.x, a.y, a.z]); for (let j = 1; j <= 5; j++) { d.lerpVectors(a, b, j / 5); tiny.p.set([d.x, d.y - Math.sin(j / 5 * Math.PI) * .03, d.z], j * 3); } n = lay(small, tiny, 5, n, a.distanceTo(b) / 5 / .155, .0, s, .2 + i); }); small.count = n; small.instanceMatrix.needsUpdate = small.geometry.attributes.aHeat.needsUpdate = true;
    if (B.phaseNow > 1) { const hook = (rope, m, i, heat) => { a.fromArray(rope.p, m * 3 - 3); b.fromArray(rope.p, m * 3); d.subVectors(a, b).normalize(); e.set(d.y, -d.x, .3 * d.x).addScaledVector(d, -(d.y * d.x - d.x * d.y + .3 * d.x * d.z)); if (e.lengthSq() < 1e-3) e.set(1, 0, 0); e.normalize(); mB.makeBasis(e, d, c.crossVectors(e, d)); mB.scale(one.setScalar(1.25)); one.setScalar(1); mB.setPosition(b.addScaledVector(d, -.45)); hooks.setMatrixAt(i, mB); hooks.geometry.attributes.aHeat.array[i] = heat; }; hook(chain, N0, 0, h.fist); hook(chainL, 10, 1, h.fist); hooks.count = 2; hooks.instanceMatrix.needsUpdate = hooks.geometry.attributes.aHeat.needsUpdate = true; } else hooks.count = 0;
    drawCloak();
  }
  const tiny = new Rope(5, .1); B.rate = 3.1;
  B.update = dt => {
    root.updateMatrixWorld(true); to.copy(sock('sock_chain')); if (from.lengthSq() === 0 || from.distanceTo(to) > 6) from.copy(to); handL1.copy(sock('fingL1')); if (handL0.lengthSq() === 0) handL0.copy(handL1); if (!hung) { carried('chest', P.heart, heartAt); heartWas.copy(heartAt); hung = true; }
    CLOAK.forEach((o, s) => { carried(o.bone, o.a, a); carried(o.bone, o.b, b); for (let k = 0; k < 3; k++) { c.lerpVectors(a, b, k / 2); if (k === 1) { d.set(0, 0, s > 6 && s < 10 ? .05 : -.05).transformDirection(root.matrixWorld); c.addScaledVector(d, .05); } cloak.top.set([c.x, c.y, c.z], (s * 3 + k) * 3); } });
    bars.length = 0; bar('spine', 'neck', .46); for (const [x, y, r] of LEGS) bar(x, y, r); for (let i = 1; i < 5; i++) bars[i][7] = 1; bar('upL', 'foreL', .15); bar('foreL', 'handL', .16);
    subs = Math.max(1, Math.round(Math.min(dt, .25) / (1 / 120))); sub = 0; const n = tick(dt, h => { step(h); if (++half % 2 === 0) soft(h * 2); }); if (n) { from.copy(to); handL0.copy(handL1); }
    B.touch = !!chain.touch[N0 + 1]; B.slide = chain.speed(N0 + 1); draw(dt);
  };
  B.dispose = () => { root.removeFromParent(); air.removeFromParent(); cg.dispose(); iron.dispose(); cape.material.dispose(); for (const m of [big, small, hooks, cords]) m.dispose(); };
  B.uniforms = u; B.heartAt = heartAt; B.cloak = cloak; B.meshes = { big, small, hooks, cords, cape, iron: meshes.iron, heart: meshes.heart }; B.triangles = () => { let n = 0; for (const m of Object.values(B.meshes)) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); return Math.round(n); }; return B;
}
