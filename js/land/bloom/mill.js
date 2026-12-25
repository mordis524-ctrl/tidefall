// THE WINDMILL ON MILLSTONE HILL. Asleep: rolled sails, closed shutters, vines on the wheel. Awake: eight golden sails that turn in the wind.
// Every number, color and word: js/data/land/bloomMill.js. The moment it wakes: millWake.js. The model: tools/atelier/bloomland/mill.
// The whole mill opens cleanly above the hero's knees when he stands behind it, like a roof in a town. Nothing here is see-through.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OL_WIDTH, OUTLINE_COL } from '../../core.js';
import { glow } from './kit.js';
import { createWake } from './millWake.js';
import { MILL_LOOK as K, MILL_TURN as TURN, MILL_CUT as CUT, MILL_VIEW as VIEW, MILL_WORDS as WORDS } from '../../data/land/bloomMill.js';

const TAU = Math.PI * 2, sat = v => Math.min(1, Math.max(0, v)), ease = k => k * k * (3 - 2 * k), params = new URLSearchParams(globalThis.location?.search || '');
export function createMill(own) {
  const BIG = K.size, { land, H, root, scene, env, lift } = own, [X, Z] = land.mill.at, Y = H.groundAt(X, Z) - .12, mill = new THREE.Group(); mill.name = 'windmill'; mill.position.set(X, Y, Z); mill.scale.setScalar(BIG); root.add(mill);
  if (!land.overlooks.some(o => o.id === 'millUp')) land.overlooks.push({ id: 'millUp', ...VIEW });
  const cut = { value: 99 }, foot = { value: 0 }, time = { value: 0 }, dye = { value: 0 }, vine = { value: 1 }, puffed = { value: 0 }, tint = { value: new THREE.Color(K.asleep.tint) }, gray = { value: K.asleep.gray };
  // ---------- paints: the baked picture under the land's own sun, and three small tricks in the shader ----------
  // cut: nothing above this height (from the foot of the mill)   sail: rolled <-> open   vine: how far along its stem it still holds on
  const code = {
    vHead: k => `uniform float tfFoot,tfTime,tfFull; varying float tfUp; ${k.sail ? 'attribute vec3 _furl; attribute float open; varying float tfOpen;' : ''} ${k.vine ? 'varying float tfT; uniform float tfHold;' : ''}\n`,
    sail: `{ float o=open; vec3 p=mix(_furl,transformed,o); p.z+=(.30*sin(tfTime*2.3+position.y*.55+float(gl_InstanceID)*1.7)+.16*sin(tfTime*4.1+position.x*1.6+position.y))*o*smoothstep(0.,1.4,abs(position.x))*.55; p.z+=.55*tfFull*o*smoothstep(3.,8.,position.y)*smoothstep(15.2,9.,position.y); transformed=p; tfOpen=o; }`,
    vine: `{ tfT=uv.x; float gone=smoothstep(tfHold-.02,tfHold+.10,uv.x); transformed.y-=gone*gone*1.6; transformed.x+=.05*sin(tfTime*1.7+position.y*.8+position.x)*step(.05,uv.x); }`,
  };
  const uniforms = { tfFoot: foot, tfCut: cut, tfTime: time, tfFull: puffed, tfDye: dye, tfTint: tint, tfGray: gray, tfHold: vine };
  function teach(m, kind = {}) {
    const key = 'mill' + JSON.stringify(kind); m.customProgramCacheKey = () => key + m.type;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uniforms);
      const own = `${kind.sail ? code.sail : ''}${kind.vine ? code.vine : ''} { vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n w=instanceMatrix*w;\n#endif\n tfUp=(modelMatrix*w).y-tfFoot; }`;
      sh.vertexShader = code.vHead(kind) + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + own);
      sh.fragmentShader = `uniform float tfCut,tfDye,tfGray,tfHold; uniform vec3 tfTint; varying float tfUp; ${kind.sail ? 'varying float tfOpen;' : ''} ${kind.vine ? 'varying float tfT;' : ''}\n` + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n if(tfUp>tfCut) discard; ${kind.vine ? 'if(tfT>tfHold+.10) discard;' : ''}`)
        .replace('#include <map_fragment>', `#include <map_fragment>\n ${kind.sail ? 'float tfOld=1.-tfOpen; vec3 tfPale=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),tfGray)*tfTint*1.25; diffuseColor.rgb=mix(diffuseColor.rgb*1.22,tfPale,tfOld);' : ''}`);
    }; return m;
  }
  const inkCache = new Map(), ink = (th, kind = {}) => { const id = th + JSON.stringify(kind); if (inkCache.has(id)) return inkCache.get(id); const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...uniforms, th: { value: th }, olW: OL_WIDTH, col: { value: OUTLINE_COL } },
    vertexShader: `uniform float th,olW; ${code.vHead(kind)} void main(){ vec3 transformed=position; ${kind.vine ? code.vine : ''} vec4 h=vec4(transformed,1.),g=vec4(transformed+normalize(normal)*th,1.);
      #ifdef USE_INSTANCING
        h=instanceMatrix*h; g=instanceMatrix*g;
      #endif
      tfUp=(modelMatrix*h).y-tfFoot; vec4 v=projectionMatrix*modelViewMatrix*h,w=projectionMatrix*modelViewMatrix*g; vec2 k=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.),d=(w.xy/w.w-v.xy/v.w)*k; float l=length(d); gl_Position=l>olW?vec4(v.xy+d/l/k*olW*v.w,w.zw*(v.w/w.w)):w; }`,
    fragmentShader: `uniform vec3 col; uniform float tfCut,tfHold; varying float tfUp; ${kind.vine ? 'varying float tfT;' : ''} void main(){ if(tfUp>tfCut) discard; ${kind.vine ? 'if(tfT>tfHold+.10) discard;' : ''} gl_FragColor=vec4(col,1.); }` }); inkCache.set(id, m); return m; };

  // ---------- the parts ----------
  const lines = [], wheel = new THREE.Group(), turn = new THREE.Group(), lids = [], open = new Float32Array(8), M = new THREE.Matrix4(); let info = null, parts = null, lever = null, vane = null, sails = null, failed = false, panes = null;
  const book = () => { const h = env.hero(); return h ? (h.bloom ??= {}) : {}; };
  const state = { awake: params.get('mill') === 'awake', ready: params.get('mill') === 'ready', speed: 0, angle: TURN.rest, gust: 0 };
  const lights = [0, 1].map(() => { const l = glow(K.glass.lit, 5.5, { strength: .9 }); l.material.opacity = 0; mill.add(l); return l; });
  (async () => {
    const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); const [g, i] = await Promise.all([gl.loadAsync(K.file), fetch(K.info).then(r => r.json())]); info = i; parts = {};
    g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (!o.isMesh) return; const n = o.name.replace(/_\d+$/, ''); parts[n] = o; });
    const pics = new Map(), paint = (o, kind = {}, side = THREE.FrontSide) => { const id = (o.material.map?.uuid || '-') + JSON.stringify(kind) + side; if (!pics.has(id)) { const map = o.material.map; if (map) map.anisotropy = 4; pics.set(id, teach(new THREE.MeshLambertMaterial({ map, side, vertexColors: !!kind.vine, color: new THREE.Color().setScalar(kind.vine ? K.vines : K.light) }), kind)); } return pics.get(id); };
    // shape as the file has it (it is stored small and stretched): bring it to meters once
    const shape = n => { const o = parts[n], q = o.geometry; if (!q.userData.real) { const w = o.matrixWorld; for (const a of ['position', 'normal']) { const A = q.attributes[a], v = new THREE.Vector3(), F = new Float32Array(A.count * 3); for (let k = 0; k < A.count; k++) { v.fromBufferAttribute(A, k); a === 'position' ? v.applyMatrix4(w) : v.transformDirection(w); v.toArray(F, k * 3); } q.setAttribute(a, new THREE.BufferAttribute(F, 3)); } q.computeBoundingSphere(); q.userData.real = true; } return q; };
    const add = (n, to, { kind, side, ink: line, cast = true } = {}) => { const m = new THREE.Mesh(shape(n), paint(parts[n], kind, side)); m.castShadow = cast; m.receiveShadow = true; m.userData.painted = true; m.name = 'mill:' + n; to.add(m); if (line) { const s = new THREE.Mesh(m.geometry, ink(line, kind)); s.userData.ol = s.userData.painted = true; s.raycast = () => {}; m.add(s); if (to === mill) lines.push(s); } return m; };
    add('Base', mill, { ink: K.ink.near }); add('Tower', mill, { ink: K.ink.far, side: THREE.DoubleSide }); const floor = add('Floor', mill, { cast: false }); floor.visible = false; parts.floor = floor;
    { const q = shape('Vines'), A = q.attributes.position, N = q.attributes.normal, n = new THREE.Vector3(); for (let k = 0; k < A.count; k++) { const x = A.getX(k), z = A.getZ(k), d = Math.hypot(x, z) || 1; n.fromBufferAttribute(N, k).multiplyScalar(.45); n.x += x / d * .45; n.z += z / d * .45 + .15; n.y += .55; n.normalize(); N.setXYZ(k, n.x, n.y, n.z); } }      // soft light on the leaves, as on a bush
    const v = add('Vines', mill, { kind: { vine: 1 }, side: THREE.DoubleSide }); parts.vines = v; v.customDepthMaterial = teach(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), { vine: 1 });
    wheel.position.set(...info.hub); wheel.rotation.x = -info.tilt; wheel.add(turn); mill.add(wheel); add('Hub', turn, { side: THREE.DoubleSide, ink: K.ink.far });
    const eight = (n, kind, line) => { const q = shape(n).clone(), m = new THREE.InstancedMesh(q, paint(parts[n], kind || undefined, kind ? THREE.DoubleSide : THREE.FrontSide), 8); for (let k = 0; k < 8; k++) m.setMatrixAt(k, M.makeRotationZ(-k / 8 * TAU)); m.castShadow = m.receiveShadow = true; m.userData.painted = true; m.frustumCulled = false; m.name = 'mill:' + n; turn.add(m); if (line) { const s = new THREE.InstancedMesh(q, ink(line), 8); s.instanceMatrix = m.instanceMatrix; s.userData.ol = s.userData.painted = true; s.frustumCulled = false; s.raycast = () => {}; turn.add(s); } return m; };
    eight('Frame', null, K.ink.near); sails = eight('Sail', { sail: 1 }); { const f = sails.geometry.attributes._furl; if (f.normalized || !(f.array instanceof Float32Array)) { const F = new Float32Array(f.count * 3); for (let k = 0; k < f.count; k++) F.set([f.getX(k), f.getY(k), f.getZ(k)], k * 3); sails.geometry.setAttribute('_furl', new THREE.BufferAttribute(F, 3)); } }
    sails.geometry.setAttribute('open', new THREE.InstancedBufferAttribute(open, 1)); sails.customDepthMaterial = teach(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), { sail: 1 });
    for (const [i, e] of info.eyes.entries()) { const h = new THREE.Group(); h.position.set(...e.at); h.rotation.y = e.yaw; const roll = new THREE.Group(); h.add(roll); mill.add(h); add(i ? 'LidR' : 'LidL', roll, { side: THREE.DoubleSide, ink: K.ink.near }); lids.push(roll); lights[i].position.set(e.at[0] + Math.sin(e.yaw) * .7, e.at[1], e.at[2] + Math.cos(e.yaw) * .7); }
    panes = new THREE.Mesh(shape('Panes'), teach(new THREE.MeshBasicMaterial({ color: K.glass.dark, toneMapped: false }))); panes.userData.painted = true; mill.add(panes);
    lever = new THREE.Group(); lever.position.set(...info.lever); add('Lever', lever, { ink: K.ink.near }); mill.add(lever); vane = new THREE.Group(); vane.position.set(...info.vane); add('Vane', vane, { ink: K.ink.near }); mill.add(vane);
    if (state.awake || book().mill) wakeNow();
  })().catch(e => { failed = true; console.warn('windmill:', e); });

  // ---------- what the waking changes, by hand from millWake.js ----------
  const dark = new THREE.Color(K.glass.dark), lit = new THREE.Color(K.glass.lit).multiplyScalar(K.glass.shine);
  const api = {
    state, mill, wheel, turn, BIG, get lever() { return lever; }, get info() { return info; }, X, Y, Z,
    lids(k, i = -1) { lids.forEach((l, j) => { if (i < 0 || i === j) l.rotation.x = -1.5 * k; }); },                       // 0 shut, 1 wide open
    light(k) { panes?.material.color.copy(dark).lerp(lit, k); lights.forEach(l => { l.material.opacity = k; }); },
    vines(k) { vine.value = k; if (parts?.vines) parts.vines.visible = k > -.05; },                                             // 1 they hold, 0 they are gone
    sail(i, k) { open[i] = k; if (sails) sails.geometry.attributes.open.needsUpdate = true; }, fill(k) { puffed.value = k; },
    brake(k) { if (lever) lever.rotation.z = -.42 + .95 * k; },
  };
  function wakeNow() { state.awake = true; state.speed = TURN.speed; api.lids(1); api.light(1); api.vines(-.2); for (let i = 0; i < 8; i++) api.sail(i, 1); api.fill(1); api.brake(1); }
  const wake = createWake(api, own); api.brake(0);

  // is the mill between the camera and the hero? a line from his chest to the eye, against the tower, the gallery and the wheel's nose
  const eye = new THREE.Vector3(), behind = (p, cam) => {
    const hx = (p.x - X) / BIG, hz = (p.z - Z) / BIG, hy = (lift.heroY - Y + 1) / BIG; if (Math.hypot(hx, hz) > 22 || own.views?.far > .02 || hy > 9) return false; cam.getWorldPosition(eye); const cx = (eye.x - X) / BIG, cy = (eye.y + lift.base - Y) / BIG, cz = (eye.z - Z) / BIG;
    for (let i = 0; i <= 14; i++) { const t = i / 14, x = hx + (cx - hx) * t, y = hy + (cy - hy) * t, z = hz + (cz - hz) * t, d = Math.hypot(x, z); if (y < 27 && d < (y < 6 ? 5.6 : y < 8.6 ? 7.7 : y < 19 ? 4.9 : 5)) return true; } return false;
  };
  let hidden = 0, told = 0, lean = 0, last = null; mill.updateWorldMatrix(true, false);
  return {
    mill: api, ready: () => failed || !!sails, waiting: () => !failed && !sails, warm: () => [],
    update(dt, t, p) {
      if (!sails) return; time.value = t; told = Math.max(0, told - dt); wake.update(dt, t, p);
      if (state.awake && !wake.playing()) { const want = TURN.speed + TURN.gust * Math.sin(t * .23) * Math.sin(t * .37 + 1); state.speed += (want - state.speed) * Math.min(1, dt * .6); state.angle += state.speed * dt; }
      turn.rotation.z = -state.angle; vane.rotation.y = .35 * Math.sin(t * .31) + .12 * Math.sin(t * 1.3) + (state.awake ? .1 * Math.sin(t * 3.1) : 0);
      // the brake by the door: lean on it for a moment
      const L = info.lever, d = Math.hypot(p.x - X - L[0] * BIG, p.z - Z - L[2] * BIG - .4); if (wake.playing() || state.awake) { lean = 0; return; }
      if (d < 2.1) { lean += dt; if (lean > .55) { if (state.ready) { lean = 0; env.toast(WORDS.push); wake.start(); } else if (!told) { told = 8; env.toast(WORDS.stuck); wake.creak(.5); lever.userData.k = 1; } } } else lean = 0;
      if (lever.userData.k > 0) { lever.userData.k -= dt * 1.6; api.brake(.10 * Math.max(0, Math.sin(lever.userData.k * 9)) * Math.max(0, lever.userData.k)); }
    },
    frameScale() { return 1; }, lookout: () => 0,
    frame(cam, dt, t) {
      if (!sails) return; const h = behind(env.player.position, cam) ? 1 : 0; hidden += Math.sign(h - hidden) * Math.min(Math.abs(h - hidden), dt / CUT.seconds); cut.value = hidden <= 0 ? 99 : 40 + (CUT.low - 40) * ease(hidden); parts.floor.visible = hidden > .4; for (const l of lines) l.visible = hidden < .4; foot.value = Y - lift.base;
      for (const l of lights) l.visible = hidden < .5; wake.frame(cam, dt, t);
    },
    reset() { wake.stop(); }, act: id => id === 'mill:wake' && (wake.start(), true),
  };
}
