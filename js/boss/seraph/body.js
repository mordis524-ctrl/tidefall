// THE WINGED ONE'S BODY: the model, her paint and light, and the cloak. Drawing and physics only: nothing here hurts anybody.
//   const b = await seraphBody(scene, renderer, size);  scene.add(b.root);  each frame: b.mixer.update(dt); b.update(dt)
//   b.glow = { eyes, gem, blades, wings }   0 = out, 1 = as usual, 2 and more = white-hot        b.hit = 1 lights her up for a moment
//   b.tip('L') where a blade ends, b.sock('chest') where a bone is (world)
import * as T from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SERAPH } from '../../data/seraph.js';
import { STRIPS, cloakMesh } from './cloak.js';
const DIR = new URL('../../../assets/models/seraph/', import.meta.url).href, V = () => new T.Vector3(), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
let kept = null;
async function files() {
  const tex = async n => { const t = await new T.TextureLoader().loadAsync(DIR + n); t.flipY = false; t.anisotropy = 8; return t; };      // none of these is a color picture
  const [glb, info, bp, bn, wp, wn, cloth] = await Promise.all([new GLTFLoader().loadAsync(DIR + 'seraph.glb'), fetch(DIR + 'seraph.json').then(r => r.json()), ...['body_paint', 'body_normal', 'wing_paint', 'wing_normal', 'cloak'].map(n => tex(n + '.webp'))]); return { glb, info, bp, bn, wp, wn, cloth };
}
export const loadSeraph = () => kept ??= files();
// the light she carries with her: a violet sky, a pale moon behind her, rose from below
let env = null;
function dusk(renderer, sky) {
  if (env) return env; const s = new T.Scene(), g = new T.SphereGeometry(20, 32, 20), c = [], p = g.attributes.position, [a, b, d] = sky.map(x => new T.Color(x)), k = new T.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 20; k.copy(a).lerp(b, clamp(y * .9 + .2)); if (y < 0) k.lerp(d, clamp(-y * 1.8)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const lamp = (color, power, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp('#cfe0ff', 12, 7, 4, -9, 11, -8); lamp('#9fc4ff', 7, 2, 10, 13, 6, -5); lamp('#ffe0c0', 7, 6, 4, 6, 13, 9); lamp('#ff5fa0', 4, 9, 2, -6, -4, 9); lamp('#b9a8ff', 5, 2, 9, -13, 4, 6); lamp('#8fb0ff', 4, 7, 6, 4, 4, 14);
  const m = new T.PMREMGenerator(renderer); env = m.fromScene(s, .02).texture; m.dispose(); return env;
}
const list = a => a.map(x => new T.Color(x)), RAMP = 'vec3 ramp4(vec3 c[4],float t){t=clamp(t,0.,1.)*3.;vec3 a=sqrt(c[0]),b=sqrt(c[1]),d=sqrt(c[2]),e=sqrt(c[3]);vec3 r=t<1.?mix(a,b,t):t<2.?mix(b,d,t-1.):mix(d,e,t-2.);return r*r;}';
function shared() { const c = SERAPH.colors; return { uArmor: { value: list(c.armor) }, uGold: { value: list(c.gold) }, uDark: { value: list(c.feather.map(f => f[0])) }, uMid: { value: list(c.feather.map(f => f[1])) }, uPale: { value: list(c.feather.map(f => f[2])) }, uCloth: { value: list(c.cloth) }, uHem: { value: new T.Color(c.hem) }, uGlow: { value: new T.Color(c.glow) }, uWhite: { value: new T.Color(c.white) }, uRim: { value: new T.Color(c.rim) }, uRimAt: { value: new T.Vector3(-.35, .55, -.75).normalize() }, uRimK: { value: 1 }, uHeat: { value: new T.Vector4(1, 1, 1, 1) }, uHit: { value: 0 }, uTime: { value: 0 }, uGem: { value: new T.Vector4() }, uHead: { value: new T.Vector4() }, uFade: { value: 1 } }; }
const HEAD = `uniform vec3 uArmor[4],uGold[4],uDark[4],uMid[4],uPale[4],uCloth[4],uHem,uGlow,uWhite,uRim,uRimAt;uniform float uRimK,uHit,uTime;uniform vec4 uHeat;varying float vPart;varying vec3 vWp;float gGold,gGlow,gOut,gLight,gAo;${RAMP}
vec3 heat(float k){k=max(k,0.);return uGlow*min(k,1.)*1.25+uWhite*pow(clamp(k-.55,0.,2.),1.5)*1.5;}`;
const RIMS = `vec3 vN=normalize(normal),vE=normalize(vViewPosition),rl=normalize((viewMatrix*vec4(uRimAt,0.)).xyz);float fr=pow(1.-clamp(abs(dot(vN,vE)),0.,1.),2.4);`;
// kind: 0 her armor, 1 her wings
function paintOf(kind, map, normal, u, renderer) {
  const m = new T.MeshStandardMaterial({ map, normalMap: normal, side: T.DoubleSide, metalness: 1, roughness: 1, envMap: dusk(renderer, SERAPH.colors.sky), envMapIntensity: kind ? .55 : 1.15 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPart;varying vec3 vWp;uniform vec4 uGem,uHead;').replace('#include <project_vertex>', '#include <project_vertex>\nvPart=distance(position,uHead.xyz)<uHead.w?1.:distance(position,uGem.xyz)<uGem.w?2.:0.;vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <map_fragment>', kind ? `vec3 pt=texture2D(map,vMapUv).rgb;gLight=pt.r;gOut=pt.g;gGlow=pt.b;gGold=0.;float o3=smoothstep(.04,1.,gOut);vec3 fc[4];fc[0]=ramp4(uDark,o3);fc[1]=mix(fc[0],ramp4(uMid,o3),.7);fc[2]=ramp4(uMid,o3);fc[3]=ramp4(uPale,o3);diffuseColor.rgb=ramp4(fc,gLight*1.08);`
        : `vec3 pt=texture2D(map,vMapUv).rgb;gLight=pt.r;gGold=smoothstep(.12,.75,pt.g);gGlow=pt.b;gOut=0.;diffuseColor.rgb=mix(ramp4(uArmor,gLight*1.05),ramp4(uGold,gLight*.95+.12),gGold);`)
      .replace('#include <metalnessmap_fragment>', kind ? 'float metalnessFactor=.05;' : 'float metalnessFactor=mix(.62,.88,gGold)*(1.-gGlow);')
      .replace('#include <roughnessmap_fragment>', kind ? 'float roughnessFactor=.58-.16*gLight;' : 'float roughnessFactor=mix(.50,.30,gGold)-.12*(gLight-.5);')
      .replace('#include <normal_fragment_maps>', 'vec3 mn=texture2D(normalMap,vNormalMapUv).xyz;gAo=mn.z;mn.xy=mn.xy*2.-1.;mn.z=sqrt(max(1.-dot(mn.xy,mn.xy),.04));normal=normalize(tbn*mn);')
      .replace('#include <aomap_fragment>', 'float ao=mix(.14,1.,gAo);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(.5,1.,gAo);reflectedLight.directSpecular*=mix(.25,1.,gAo);')
      .replace('#include <emissivemap_fragment>', RIMS + `totalEmissiveRadiance+=uRim*fr*smoothstep(-.25,.75,dot(vN,rl))*mix(.2,1.,gAo)*uRimK*${kind ? '.45' : '1.35'};
        totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.16,.10,.22),vec3(.62,.62,.80),clamp(dot(vN,normalize((viewMatrix*vec4(.1,1.,.35,0.)).xyz))*.6+.4,0.,1.))*mix(.3,1.,gAo)*${kind ? '.80' : '.92'};
        ${kind ? 'float tipk=smoothstep(.45,1.,gOut);totalEmissiveRadiance+=mix(diffuseColor.rgb,uGlow,.35)*tipk*(.25+.75*gLight)*.55*uHeat.w+heat(gGlow*1.6*uHeat.w-.15)*.35*tipk+uGlow*max(uHeat.w-1.,0.)*(.15+tipk)*gLight*.9;'
        : 'float on=vPart>1.5?uHeat.y:vPart>.5?uHeat.x:uHeat.z;float hot=gGlow*on;totalEmissiveRadiance*=1.-clamp(gGlow*1.4,0.,1.)*.8;totalEmissiveRadiance+=heat(hot*(vPart>1.5?.72:vPart>.5?1.45:.85))*step(.03,gGlow);'}
        totalEmissiveRadiance+=mix(uGlow,uWhite,.5)*uHit*(.10+fr*.9);`); };
  m.customProgramCacheKey = () => 'seraph' + kind; return m;
}
function clothOf(map, u, renderer) {
  const m = new T.MeshStandardMaterial({ map, alphaTest: .5, side: T.DoubleSide, roughness: .92, metalness: 0, envMap: dusk(renderer, SERAPH.colors.sky), envMapIntensity: .8 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPart;varying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvPart=0.;vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <map_fragment>', 'vec4 pt=texture2D(map,vMapUv);gLight=pt.r;gAo=1.;diffuseColor.a*=pt.a;float down=vMapUv.y;diffuseColor.rgb=ramp4(uCloth,gLight*.62+down*down*.30);')
      .replace('#include <emissivemap_fragment>', RIMS + 'totalEmissiveRadiance+=mix(uRim,uGlow,.4)*fr*smoothstep(-.4,.8,dot(vN,rl))*.35*uRimK;totalEmissiveRadiance+=diffuseColor.rgb*(.42+.3*gLight);totalEmissiveRadiance+=uHem*pt.g*down*down*.55*uHeat.w;'); };
  m.customProgramCacheKey = () => 'seraphCloth'; return m;
}

const LIMBS = [['thighL', 'shinL', .19], ['shinL', 'footL', .16], ['thighR', 'shinR', .19], ['shinR', 'footR', .16]];
export async function seraphBody(scene, renderer, size = 1) {
  const f = await loadSeraph(), P = f.info.points, root = new T.Group(); root.name = 'seraph'; root.scale.setScalar(size); const model = SkeletonUtils.clone(f.glb.scene); root.add(model); const u = shared(); u.uGem.value.set(0, 3.55, .40, .42); u.uHead.value.set(P.head[0], P.head[1] + .2, P.head[2], .55);
  const bones = {}, meshes = {}; model.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isMesh) meshes[o.material.name] = o; });
  const mats = { body: paintOf(0, f.bp, f.bn, u, renderer), wing: paintOf(1, f.wp, f.wn, u, renderer) }; for (const k in meshes) { const m = meshes[k]; m.material = mats[k]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }
  const cape = cloakMesh(clothOf(f.cloth, u, renderer), size); cape.mesh.name = 'seraphCloak'; scene.add(cape.mesh);     // the cloak lives in the world, not on her: that is why it comes late
  const bind = {}; meshes.body.skeleton.bones.forEach((b, i) => { bind[b.name] = meshes.body.skeleton.boneInverses[i]; }); const m4 = new T.Matrix4(), a = V(), c = V(), d = V(), bars = [], was = V(), vel = V();
  const carried = (bone, p, to = V()) => to.fromArray(p).applyMatrix4(m4.multiplyMatrices(bones[bone].matrixWorld, bind[bone])), sock = (n, to = V()) => to.setFromMatrixPosition(bones[n].matrixWorld);
  const bar = (n1, n2, r) => { sock(n1, a); sock(n2, c); bars.push([a.x, a.y, a.z, c.x, c.y, c.z, r * size]); };
  const B = { root, model, bones, meshes, cape, mixer: new T.AnimationMixer(model), acts: {}, info: f.info, uniforms: u, glow: { eyes: 1, gem: 1, blades: 1, wings: 1 }, hit: 0, wind: [...SERAPH.cloak.wind], time: 0, sock, carried, tip: (s, to = V()) => carried('sword' + s, f.info.blade[s], to) };
  for (const k of f.glb.animations) B.acts[k.name] = B.mixer.clipAction(k);
  // when she moves faster than cloth can follow (a dive), most of the way is given to it, so that it never comes off her back
  const last = V(), nowAt = V(); let known = false; function carry(dt) { sock('hips', nowAt); if (known && dt > 0) { d.subVectors(nowAt, last); const v = d.length() / dt, k = clamp((v - 5) / 9) * .88; if (k > 0) { const { p, q } = cape.cloth; for (let i = 0; i < p.length; i += 3) { p[i] += d.x * k; q[i] += d.x * k; p[i + 1] += d.y * k; q[i + 1] += d.y * k; p[i + 2] += d.z * k; q[i + 2] += d.z * k; } } } last.copy(nowAt); known = true; }
  function hang() {
    root.updateWorldMatrix(true, true); const { top, out } = cape.cloth; STRIPS.forEach((o, s) => { carried(o.bone, o.a, a); carried(o.bone, o.b, c); for (let k = 0; k < 3; k++) { d.lerpVectors(a, c, k / 2); top.set([d.x, d.y, d.z], (s * 3 + k) * 3); } d.set(c.z - a.z, 0, a.x - c.x).normalize().negate(); sock('hips', was); const mx = (a.x + c.x) / 2 - was.x, mz = (a.z + c.z) / 2 - was.z; if (d.x * mx + d.z * mz < 0) d.negate(); out.set([d.x, 0, d.z], s * 3); });
    bars.length = 0; bar('hips', 'chest', .29); for (const [x, y, r] of LIMBS) bar(x, y, r);
  }
  // hang the cloak where it would rest, without swinging
  B.settle = () => { hang(); cape.cloth.fresh = true; for (let i = 0; i < 220; i++) cape.cloth.step(1 / 120, B.wind, bars, .03); cape.draw(); };
  B.update = dt => { B.time += dt; root.updateWorldMatrix(true, true); carry(dt); hang(); cape.cloth.update(dt, B.wind, bars); cape.draw(); const g = B.glow, p = 1 + .07 * Math.sin(B.time * 2.1); u.uHeat.value.set(g.eyes * p, g.gem * p, g.blades, g.wings); u.uHit.value = B.hit; B.hit = Math.max(0, B.hit - dt * 5); u.uTime.value = B.time; };
  const FEATHER = [SERAPH.colors.feather, SERAPH.colors.fury].map(f => [0, 1, 2].map(k => f.map(c => new T.Color(c[k])))), slots = [u.uDark, u.uMid, u.uPale]; B.fury = 0; let shown = 0;   // fury: 0 = blue and rose, 1 = black and blood
  B.burn = dt => { shown += (B.fury - shown) * Math.min(1, dt * 2.5); slots.forEach((s, k) => s.value.forEach((c, i) => c.lerpColors(FEATHER[0][k][i], FEATHER[1][k][i], shown))); };
  B.triangles = () => { let n = 0; for (const o of [...Object.values(meshes), cape.mesh]) n += o.geometry.index.count / 3; return n; };
  B.dispose = () => { root.removeFromParent(); cape.dispose(); cape.mesh.material.dispose(); mats.body.dispose(); mats.wing.dispose(); };
  return B;
}
