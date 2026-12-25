// THE WINDMILL ON MILLSTONE HILL. Asleep: rolled sails, closed shutters, vines on the wheel. Awake: eight golden sails that turn in the wind.
// Every number, color and word: js/data/land/bloomMill.js. The moment it wakes: millWake.js. The model: tools/atelier/bloomland/mill.
// The whole mill opens cleanly above the hero's knees when he stands behind it, like a roof in a town. Nothing here is see-through.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OL_WIDTH, OUTLINE_COL } from '../../core.js';
import { glow } from './kit.js';
import { createWake } from './millWake.js';
import { createRopes } from './millRopes.js';
import { stream } from './flora.js';
import { MILL_LOOK as K, MILL_TURN as TURN, MILL_CUT as CUT, MILL_NEAR as NEAR, MILL_ROOM as ROOM, MILL_SHADE as SHADE, MILL_VIEW as VIEW, MILL_WORDS as WORDS } from '../../data/land/bloomMill.js';

const TAU = Math.PI * 2, sat = v => Math.min(1, Math.max(0, v)), ease = k => k * k * (3 - 2 * k), params = new URLSearchParams(globalThis.location?.search || '');
export function createMill(own) {
  const BIG = K.size, { land, H, root, scene, env, lift } = own, [X, Z] = land.mill.at, Y = H.groundAt(X, Z) - .12, mill = new THREE.Group(); mill.name = 'windmill'; mill.position.set(X, Y, Z); mill.scale.setScalar(BIG); root.add(mill);
  if (!land.overlooks.some(o => o.id === 'millUp')) land.overlooks.push({ id: 'millUp', ...VIEW });
  const cut = { value: 99 }, foot = { value: 0 }, time = { value: 0 }, dye = { value: 0 }, fall = { value: 0 }, down = { value: new THREE.Vector3(0, -1, 0) }, puffed = { value: 0 }, glass = { value: 0 }, smile = { value: 0 }, gaze = { value: new THREE.Vector2(.12, -.2) }, tint = { value: new THREE.Color(K.asleep.tint) }, gray = { value: K.asleep.gray };
  // ---------- paints: the baked picture under the land's own sun, and three small tricks in the shader ----------
  // cut: nothing above this height (from the foot of the mill)   sail: rolled <-> open   vine: how far along its stem it still holds on
  const code = {
    vHead: k => `uniform float tfFoot,tfTime,tfFull; varying float tfUp; ${k.sail ? 'attribute vec3 _furl; attribute float open; varying float tfOpen;' : ''} ${k.green ? 'attribute vec2 uv1;' : ''} ${k.fall ? 'uniform float tfFall; uniform vec3 tfDown;' : ''}\n`,
    green: `{ vec3 q=transformed; float w=tfTime*1.6+dot(position,vec3(.5,.7,.3)); q.x+=.10*uv.y*sin(w)+.045*uv1.x*sin(tfTime*2.7+uv1.y*6.28+position.y*.6); q.z+=.05*uv1.x*cos(tfTime*2.2+uv1.y*6.28+position.x*.6); transformed=q; }`,
    // torn vines on the wheel: they come loose from the sail and drop, the tips first
    fall: `{ vec3 p=transformed; float s=max(0.,tfFall-(1.-uv.x)*.20-uv1.y*.15-.22*step(2.2,length(position.xy))*mod(floor(atan(position.x,position.y)/.785398+8.5)*3.,4.)); if(s>0.){ float k=floor(atan(p.x,p.y)/.785398+.5)*.785398; vec3 a=length(p.xy)<2.2?vec3(0.):vec3(sin(k),cos(k),0.),q=p-a*dot(p,a); if(uv1.x>.01){ if(uv1.y>.5) p=vec3(0.,0.,-.4); else p+=vec3(sin(uv1.y*40.),cos(uv1.y*40.),.6)*min(s*1.1,1.1)+vec3(sin(s*5.+uv1.y*6.28),0.,cos(s*4.+uv1.y*6.28))*.3*s; } else p-=q*.72*min(1.,s*2.2)-vec3(.25*sin(dot(p,a)*1.3+s*3.),0.,1.3*min(s,1.)); if(uv1.x<.01||uv1.y<=.5) p+=tfDown*(8.*s*s); } transformed=p; }`,
    sail: `{ float o=open; vec3 p=mix(_furl,transformed,o); p.z+=(.30*sin(tfTime*2.3+position.y*.55+float(gl_InstanceID)*1.7)+.16*sin(tfTime*4.1+position.x*1.6+position.y))*o*smoothstep(0.,1.4,abs(position.x))*.55; p.z+=.55*tfFull*o*smoothstep(5.6,9.,position.y)*smoothstep(15.4,10.,position.y); transformed=p; tfOpen=o; }`,
  };
  const uniforms = { tfFoot: foot, tfCut: cut, tfTime: time, tfFull: puffed, tfDye: dye, tfTint: tint, tfGray: gray, tfFall: fall, tfDown: down };
  function teach(m, kind = {}) {
    const key = 'mill' + JSON.stringify(kind); m.customProgramCacheKey = () => key + m.type;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uniforms);
      const own = `${kind.sail ? code.sail : ''}${kind.green ? code.green : ''}${kind.fall ? code.fall : ''} { vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n w=instanceMatrix*w;\n#endif\n tfUp=(modelMatrix*w).y-tfFoot; }`;
      sh.vertexShader = code.vHead(kind) + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + own);
      sh.fragmentShader = `uniform float tfCut,tfDye,tfGray; uniform vec3 tfTint; varying float tfUp; ${kind.sail ? 'varying float tfOpen;' : ''}\n` + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n ${kind.keep ? '' : 'if(tfUp>tfCut) discard;'} ${kind.fall ? 'if(tfUp<-.6) discard;' : ''}`)
        .replace('#include <map_fragment>', `#include <map_fragment>\n ${kind.sail ? 'float tfOld=1.-tfOpen; vec3 tfPale=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),tfGray)*tfTint*1.25; diffuseColor.rgb=mix(diffuseColor.rgb*1.22,tfPale,tfOld);' : ''}`);
    }; return m;
  }
  const inkCache = new Map(), ink = (th, kind = {}) => { const id = th + JSON.stringify(kind); if (inkCache.has(id)) return inkCache.get(id); const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...uniforms, th: { value: th }, olW: OL_WIDTH, col: { value: OUTLINE_COL } },
    vertexShader: `uniform float th,olW; ${code.vHead(kind)} void main(){ vec3 transformed=position; ${kind.green ? code.green : ''}${kind.fall ? code.fall : ''} vec4 h=vec4(transformed,1.),g=vec4(transformed+normalize(normal)*th,1.);
      #ifdef USE_INSTANCING
        h=instanceMatrix*h; g=instanceMatrix*g;
      #endif
      tfUp=(modelMatrix*h).y-tfFoot; vec4 v=projectionMatrix*modelViewMatrix*h,w=projectionMatrix*modelViewMatrix*g; vec2 k=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.),d=(w.xy/w.w-v.xy/v.w)*k; float l=length(d); gl_Position=l>olW?vec4(v.xy+d/l/k*olW*v.w,w.zw*(v.w/w.w)):w; }`,
    fragmentShader: `uniform vec3 col; uniform float tfCut; varying float tfUp; void main(){ ${kind.keep ? '' : 'if(tfUp>tfCut) discard;'} ${kind.fall ? 'if(tfUp<-.6) discard;' : ''} gl_FragColor=vec4(col,1.); }` }); inkCache.set(id, m); return m; };

  // ---------- the parts ----------
  const lines = [], wheel = new THREE.Group(), turn = new THREE.Group(), lids = [], open = new Float32Array(8), M = new THREE.Matrix4(); let info = null, parts = null, lever = null, vane = null, sails = null, ropes = null, spur = null, runner = null, fire = null, failed = false, panes = null;
  const book = () => { const h = env.hero(); return h ? (h.bloom ??= {}) : {}; };
  const state = { awake: params.get('mill') === 'awake', ready: params.get('mill') === 'ready', speed: 0, angle: TURN.rest, gust: 0 };
  const door = glow('#ffc060', 9, { flat: true, strength: .16 }); door.position.set(0, .55, 7.2); door.material.opacity = 0; mill.add(door);
  const lights = [0, 1].map(() => { const l = glow(K.glass.lit, 4.4, { strength: .08 }); l.userData.k = 0; l.material.opacity = 0; l.material.depthTest = false; l.renderOrder = 9; mill.add(l); return l; });
  (async () => {
    const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); const [g, i] = await Promise.all([gl.loadAsync(K.file), fetch(K.info).then(r => r.json())]); info = i; parts = {};
    g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (!o.isMesh) return; const n = o.name.replace(/_\d+$/, ''); parts[n] = o; });
    const pics = new Map(), paint = (o, kind = {}, side = THREE.FrontSide) => { const id = (o.material.map?.uuid || '-') + JSON.stringify(kind) + side; if (!pics.has(id)) { const map = o.material.map; if (map) map.anisotropy = 4; pics.set(id, teach(new THREE.MeshLambertMaterial({ map, side, vertexColors: !!kind.green, color: new THREE.Color().setScalar(kind.green ? K.vines : kind.room ? ROOM.light : K.light) }), kind)); } return pics.get(id); };
    // shape as the file has it (it is stored small and stretched): bring it to meters once
    const shape = n => { const o = parts[n], q = o.geometry; if (!q.userData.real) { const w = o.matrixWorld; for (const a of ['position', 'normal']) { const A = q.attributes[a], v = new THREE.Vector3(), F = new Float32Array(A.count * 3); for (let k = 0; k < A.count; k++) { v.fromBufferAttribute(A, k); a === 'position' ? v.applyMatrix4(w) : v.transformDirection(w); v.toArray(F, k * 3); } q.setAttribute(a, new THREE.BufferAttribute(F, 3)); } q.computeBoundingSphere(); q.userData.real = true; } return q; };
    const add = (n, to, { kind, side, ink: line, cast = true } = {}) => { const m = new THREE.Mesh(shape(n), paint(parts[n], kind, side)); m.castShadow = cast; m.receiveShadow = true; m.userData.painted = true; m.name = 'mill:' + n; to.add(m); if (line) { const s = new THREE.Mesh(m.geometry, ink(line, kind)); s.userData.ol = s.userData.painted = true; s.raycast = () => {}; m.add(s); if (to === mill) lines.push(s); } return m; };
    add('Base', mill, { ink: K.ink.near }); { const q = add('Props', mill, { kind: { keep: 1 }, ink: K.ink.near }); lines.splice(lines.indexOf(q.children[0]), 1); } add('Tower', mill, { ink: K.ink.far, side: THREE.DoubleSide }); const floor = add('Floor', mill, { kind: { keep: 1, room: 1 }, cast: false }); floor.visible = false; parts.floor = floor;
    // what grows on it. Leaves get soft light as on a bush: their own direction counts half, the rest is up and out
    const bush = (n, wheel) => { const q = shape(n), A = q.attributes.position, N = q.attributes.normal, v = new THREE.Vector3(); for (let k = 0; k < A.count; k++) { const x = A.getX(k), z = A.getZ(k), d = Math.hypot(x, z) || 1; v.fromBufferAttribute(N, k).multiplyScalar(.62); if (wheel) v.z += .45; else { v.x += x / d * .34; v.z += z / d * .34 + .12; } v.y += .48; v.normalize(); N.setXYZ(k, v.x, v.y, v.z); } };
    bush('Vines'); bush('Coils', true); const depth = kind => teach(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), kind), G = { green: 1 }, FALL = { green: 1, fall: 1 }, shadeG = depth(G), shadeF = depth(FALL);
    for (const [n, to, kind, dark] of [['Vines', mill, G, shadeG], ['VinesStem', mill, G, shadeG], ['Coils', turn, FALL, shadeF], ['CoilsStem', turn, FALL, shadeF]]) { const m = add(n, to, { kind, side: THREE.DoubleSide, ink: n.endsWith('Stem') ? K.ink.near : 0, cast: !n.endsWith('Stem') }); m.customDepthMaterial = dark; parts[n] = m; }
    ropes = createRopes(info, { paint: paint(parts.Vines, G, THREE.DoubleSide), shade: shadeG, ink: ink(K.ink.near, G) }, stream); mill.add(ropes.root);
    // the machine in the miller's room: it runs while the mill is awake
    spur = new THREE.Group(); spur.position.set(...info.spur); add('Spur', spur, { kind: { keep: 1, room: 1 }, cast: false }); runner = new THREE.Group(); runner.position.set(...info.runner); add('Runner', runner, { kind: { keep: 1, room: 1 }, cast: false }); mill.add(spur, runner); fire = glow(ROOM.glow, 5, { strength: .7 }); fire.position.set(...info.stove); mill.add(fire); spur.visible = runner.visible = fire.visible = false;
    wheel.position.set(...info.hub); wheel.rotation.x = -info.tilt; wheel.add(turn); mill.add(wheel); add('Hub', turn, { side: THREE.DoubleSide, ink: K.ink.far });
    const eight = (n, kind, line) => { const q = shape(n).clone(), m = new THREE.InstancedMesh(q, paint(parts[n], kind || undefined, kind ? THREE.DoubleSide : THREE.FrontSide), 8); for (let k = 0; k < 8; k++) m.setMatrixAt(k, M.makeRotationZ(-k / 8 * TAU)); m.castShadow = m.receiveShadow = true; m.userData.painted = true; m.frustumCulled = false; m.name = 'mill:' + n; turn.add(m); if (line) { const s = new THREE.InstancedMesh(q, ink(line), 8); s.instanceMatrix = m.instanceMatrix; s.userData.ol = s.userData.painted = true; s.frustumCulled = false; s.raycast = () => {}; turn.add(s); } return m; };
    eight('Frame', null, K.ink.near); sails = eight('Sail', { sail: 1 }); { const f = sails.geometry.attributes._furl; if (f.normalized || !(f.array instanceof Float32Array)) { const F = new Float32Array(f.count * 3); for (let k = 0; k < f.count; k++) F.set([f.getX(k), f.getY(k), f.getZ(k)], k * 3); sails.geometry.setAttribute('_furl', new THREE.BufferAttribute(F, 3)); } }
    sails.geometry.setAttribute('open', new THREE.InstancedBufferAttribute(open, 1)); sails.customDepthMaterial = teach(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), { sail: 1 });
    for (const [i, e] of info.eyes.entries()) { const h = new THREE.Group(); h.position.set(...e.at); h.rotation.set(e.lean || 0, e.yaw, 0, 'YXZ'); h.scale.z = .46; const roll = new THREE.Group(); h.add(roll); mill.add(h); add(i ? 'LidR' : 'LidL', roll, { side: THREE.DoubleSide }); lids.push(roll); lights[i].position.set(e.at[0] + Math.sin(e.yaw) * .7, e.at[1], e.at[2] + Math.cos(e.yaw) * .7); }
    { const m = new THREE.ShaderMaterial({ uniforms: { ...uniforms, k: glass, a: { value: new THREE.Color(K.glass.dark) }, b: { value: new THREE.Color(K.glass.lit).multiplyScalar(K.glass.shine) }, c: { value: new THREE.Color(K.glass.heart).multiplyScalar(K.glass.shine) }, e: { value: info.eyes.map(e => new THREE.Vector3(...e.at)) }, f: { value: new THREE.Color(K.glass.pupil) }, yaw: { value: Math.abs(info.eyes[1].yaw) }, big: { value: 1.12 / info.glass }, see: gaze, joy: smile }, vertexShader: 'varying vec3 p; varying float up; uniform float tfFoot; void main(){ p=position; up=(modelMatrix*vec4(position,1.)).y-tfFoot; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; varying float up; uniform float k,tfCut; uniform vec2 see; uniform float joy,yaw,big; uniform vec3 a,b,c,f,e[2]; void main(){ if(up>tfCut) discard; float s0=step(distance(p,e[1]),distance(p,e[0])); vec3 g=mix(e[0],e[1],s0); float w0=mix(-yaw,yaw,s0); vec3 l=p-g; vec2 o=vec2(l.x*cos(w0)-l.z*sin(w0),l.y)*big; float far=step(1.6,length(l)); vec2 w=o-see; float d=length(w)+far*.4; vec3 q=mix(c,b,smoothstep(.05,.62,d)); q=mix(q,b*vec3(.80,.42,.30),smoothstep(.55,1.12,d)); q*=.94+.06*sin(p.y*9.+p.x*4.); if(far<.5){ float an=atan(w.x,w.y); q*=1.-.20*smoothstep(.62,.40,d)*(.5+.5*sin(an*23.+sin(an*7.)*2.))*smoothstep(.36,.44,d); q*=mix(1.,.52,smoothstep(.15,1.05,o.y)); q=mix(q,vec3(1.,.95,.84),.42*smoothstep(.05,.0,abs(length(o-vec2(.10,-.12))-.86)-.02)*smoothstep(-.1,.5,-o.x*.7+o.y*.7)*step(0.,o.y)); q=mix(q,vec3(.20,.07,.09),.62*smoothstep(.030,.018,min(abs(o.x),abs(o.y)))*smoothstep(.56,.70,d)); float ring=smoothstep(.62,.54,d)*smoothstep(.40,.48,d); q=mix(q,b*vec3(.82,.36,.16),ring*.55); q=mix(q,f,smoothstep(.40,.34,length(w*vec2(1.08,.94)))*.96); q=mix(q,vec3(1.,.97,.88),smoothstep(.13,.09,length(w-vec2(-.15,.17)))); q=mix(q,vec3(1.,.90,.70),.8*smoothstep(.07,.04,length(w-vec2(.14,-.14)))); } if(far<.5){ float low=o.y+1.02-joy*(.46-.42*o.x*o.x); q=mix(vec3(.80,.40,.28)*(.85+.3*smoothstep(-.6,.0,low)),q,smoothstep(-.02,.02,low)); q=mix(q,vec3(.86,.50,.10),joy*smoothstep(.07,.045,abs(low-.03))); } vec3 z=a; if(far<.5){ float y0=-.44*sqrt(max(0.,1.2-o.x*o.x)); z=mix(z*.45,vec3(.74,.30,.20)*(.92+.16*sin((o.y-y0)*34.))*smoothstep(-1.5,-.7,o.y),smoothstep(.05,.09,y0-o.y)); } gl_FragColor=vec4(mix(z,q,k),1.);\n#include <colorspace_fragment>\n}' }); panes = new THREE.Mesh(shape('Panes'), m); } panes.userData.painted = true; mill.add(panes);
    lever = new THREE.Group(); lever.position.set(...info.lever); add('Lever', lever, { kind: { keep: 1 }, ink: K.ink.near }); mill.add(lever); vane = new THREE.Group(); vane.position.set(...info.vane); add('Vane', vane, { ink: K.ink.near }); mill.add(vane);
    api.joy(0); if (state.awake || book().mill) wakeNow();
  })().catch(e => { failed = true; console.warn('windmill:', e); });

  // ---------- what the waking changes, by hand from millWake.js ----------
  const api = {
    gaze(x, y) { gaze.value.set(x, y); }, joy(k) { smile.value = k; lids.forEach((l, i) => { l.parent.rotation.z = (i ? -1 : 1) * (.09 - .05 * k); }); }, /* the shutters hang a little at their outer ends: kind and sleepy. The other way round it looks angry */ state, mill, wheel, turn, BIG, get lever() { return lever; }, get info() { return info; }, X, Y, Z,
    lids(k, i = -1) { lids.forEach((l, j) => { if (i < 0 || i === j) l.rotation.x = -1.15 * k; }); },               // 0 asleep, 1 wide open
    light(k) { glass.value = k; lights.forEach(l => { l.userData.k = k; }); door.material.opacity = k * .8; },
    fall(s) { fall.value = s; for (const n of ['Coils', 'CoilsStem']) if (parts?.[n]) { parts[n].visible = s < 1.9; for (const c of parts[n].children) c.visible = !s; } },            // seconds since the vines on the wheel came loose, 0 = they hold
    get ropes() { return ropes; }, strain: 0, slow: 1, get opened() { return hidden > .3; },
    sail(i, k) { open[i] = k; if (sails) sails.geometry.attributes.open.needsUpdate = true; }, fill(k) { puffed.value = k; },
    brake(k) { if (lever) lever.rotation.z = -.42 + .95 * k; },
  };
  function wakeNow() { state.awake = true; state.speed = TURN.speed; api.lids(1); api.light(1); api.fall(9); ropes.settle(true); for (let i = 0; i < 8; i++) api.sail(i, 1); api.fill(1); api.brake(1); }
  const wake = createWake(api, own); api.brake(0);

  // is the mill between the camera and the hero? a line from his chest to the eye, against the tower, the gallery and the wheel's nose
  const eye = new THREE.Vector3(), behind = (p, cam) => {
    const hx = (p.x - X) / BIG, hz = (p.z - Z) / BIG, hy = (lift.heroY - Y + 1) / BIG; if (Math.hypot(hx, hz) > 22 || own.views?.far > .02 || hy > 9) return false; cam.getWorldPosition(eye); const cx = (eye.x - X) / BIG, cy = (eye.y + lift.base - Y) / BIG, cz = (eye.z - Z) / BIG;
    for (let i = 0; i <= 14; i++) { const t = i / 14, x = hx + (cx - hx) * t, y = hy + (cy - hy) * t, z = hz + (cz - hz) * t, d = Math.hypot(x, z); if (y < 27 && d < (y < 6 ? 5.6 : y < 8.6 ? 7.7 : y < 19 ? 4.9 : 5)) return true; } return false;
  };
  // ---------- the sails' shadow: worked out exactly, for every spot of the hill, from where the sun's ray crosses the wheel ----------
  const shade = (() => { const sun = own.sunDir.clone().normalize(), h = [-.401, 21.45, 5.75].map(v => v * BIG), cx = X + h[0] - sun.x / sun.y * h[1], cz = Z + h[2] - sun.z / sun.y * h[1], R = 26 * BIG / 1.3, n = 60, pos = [], idx = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = cx + (i / n * 2 - 1) * R, z = cz + (j / n * 2 - 1) * R; pos.push(x, H.groundAt(x, z) + SHADE.lift, z); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const u = { sun: { value: sun }, hub: { value: new THREE.Vector3(X + h[0], Y + h[1], Z + h[2]) }, tilt: { value: .12217 }, turn: { value: 0 }, open: { value: 0 }, big: { value: BIG }, c: { value: new THREE.Color(SHADE.color) }, much: { value: SHADE.much } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, uniforms: u, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; uniform vec3 sun,hub,c; uniform float tilt,turn,open,big,much; void main(){ vec3 n=vec3(0.,sin(tilt),cos(tilt)),q=p-hub; float t=-dot(q,n)/dot(sun,n); if(t<0.) discard; q=(q+sun*t)/big; vec2 w=vec2(q.x,q.y*cos(tilt)-q.z*sin(tilt)); float a=atan(w.x,w.y)-turn,s=6.28318/8.; a=mod(a+s*.5,s)-s*.5; float r=length(w),x=r*sin(a),z=r*cos(a),k=clamp((z-5.55)/9.5,0.,1.); float e=sin(3.14159*pow(min(1.,k*.93+.035),1.35))*step(5.55,z)*step(z,15.05); float f=.07+t*.0018; float side=x<0.?1.75:3.85,sail=smoothstep(f,-f,abs(x)-side*e)*open,rim=smoothstep(.10+f,.02,abs(abs(x)-side*e))*step(.02,e); sail=max(sail,rim*.8); sail=max(sail,smoothstep(.22+f,.12,abs(x))*step(.4,z)*step(z,15.)); sail=max(sail,smoothstep(1.2+f,1.1,r)); gl_FragColor=vec4(mix(vec3(1.),c,sail*much),1.); }` })); m.renderOrder = 5; m.userData.painted = true; m.name = 'mill:shade'; m.frustumCulled = false; root.add(m); return { m, u }; })();
  let near = 0, room = 0, hidden = 0, told = 0, lean = 0, last = null; mill.updateWorldMatrix(true, false);
  return {
    mill: api, ready: () => failed || !!sails, waiting: () => !failed && !sails, warm: () => [],
    update(dt, t, p) {
      if (!sails) return; time.value = t; told = Math.max(0, told - dt); wake.update(dt, t, p);
      if (state.awake && !wake.playing()) { const want = TURN.speed + TURN.gust * Math.sin(t * .23) * Math.sin(t * .37 + 1); state.speed += (want - state.speed) * Math.min(1, dt * .6); state.angle += state.speed * dt; }
      turn.rotation.z = -state.angle; sails.castShadow = open[0] < .5; shade.u.turn.value = state.angle; shade.u.open.value = open.reduce((a, b) => a + b, 0) / 8; { const d = Math.hypot(p.x - X, p.z - Z); let w = ease(sat((NEAR.from - d) / (NEAR.from - NEAR.to))) * ease(sat((p.z - Z + 1) / 5.5)); if (w && env.enemies?.some(e => !e.dead && !e.calm && Math.hypot(e.g.position.x - p.x, e.g.position.z - p.z) < 17)) w *= NEAR.calm; near += (w - near) * Math.min(1, dt * NEAR.ease); if (near < .001) near = 0; }
      { const close = Math.hypot(p.x - X, p.z - Z) < 60; down.value.set(Math.sin(state.angle), -Math.cos(state.angle), 0); ropes.update(dt * api.slow, state.angle, api.strain, close); } if (spur.visible) { spur.rotation.y = state.angle * 1.6; runner.rotation.y = -state.angle * 1.6 * 26 / 9; } vane.rotation.y = .35 * Math.sin(t * .31) + .12 * Math.sin(t * 1.3) + (state.awake ? .1 * Math.sin(t * 3.1) : 0);
      // the brake by the door: lean on it for a moment
      const L = info.lever, d = Math.hypot(p.x - X - L[0] * BIG, p.z - Z - L[2] * BIG - .4); if (wake.playing() || state.awake) { lean = 0; return; }
      if (d < 2.1) { lean += dt; if (lean > .55) { if (state.ready) { lean = 0; env.toast(WORDS.push); wake.start(); } else if (!told) { told = 8; env.toast(WORDS.stuck); wake.creak(.5); lever.userData.k = 1; } } } else lean = 0;
      if (lever.userData.k > 0) { lever.userData.k -= dt * 1.6; api.brake(.10 * Math.max(0, Math.sin(lever.userData.k * 9)) * Math.max(0, lever.userData.k)); }
    },
    // a click on the mill itself: walk to the foot of its wall, not to the land far behind it
    clickAt(p) { if (near < .3) return false; const h = env.player.position, dx = p.x - h.x, dz = p.z - h.z, L = Math.hypot(dx, dz) || 1; for (let d = 0; d < L; d += .5) if (Math.hypot(h.x + dx / L * d - X, h.z + dz / L * d - Z) < 7.6) { if (d > .5) p.set(h.x + dx / L * d, p.y, h.z + dz / L * d); break; } return false; },
    // the game's own camera (js/game/view.js): p = where it wants to stand, off = from the spot it looks at to itself. The mouse uses the same camera, so clicks stay true
    sway(p, off) {
      const h = env.player.position, z = Math.min(1.25, Math.max(.75, off.y / 12.5)); if (hidden > 0) { const k = ease(hidden); off.multiplyScalar(1 + (ROOM.wide - 1) * k); p.copy(h).setY(0).add(off); p.z += ROOM.south * k; p.x += Math.max(-7, Math.min(7, (X - h.x) * ROOM.side)) * k; }
      if (near > 0) { const k = near, D = Math.PI / 180, L = 16, c = NEAR.high * z, gap = Math.max(0, h.z - Z - 5), rise = Y + (NEAR.roof + (NEAR.hub - NEAR.roof) * sat((gap - 6) / 9)) * BIG - lift.heroY - c, want = (NEAR.hero + NEAR.top) * D; let lo = NEAR.least, hi = NEAR.most; for (let i = 0; i < 12; i++) { const b = (lo + hi) / 2; Math.atan(rise / (b + gap)) + Math.atan(c / b) > want ? lo = b : hi = b; } const back = hi, u = Math.atan(rise / (back + gap)) - NEAR.top * D; p.x += Math.max(-9, Math.min(9, (X - h.x) * NEAR.side)) * k; p.y += (c - p.y) * k; p.z += (h.z + back - p.z) * k; off.x *= 1 - k; off.y += (1 - Math.sin(u) * L - off.y) * k; off.z += (Math.cos(u) * L - off.z) * k; }
    },
    frame(cam, dt, t) {
      if (!sails) return; const h = behind(env.player.position, cam) ? 1 : 0; if (own.views?.far > .02) hidden = 0; hidden += Math.sign(h - hidden) * Math.min(Math.abs(h - hidden), dt / CUT.seconds); cut.value = hidden <= 0 ? 99 : 40 + (CUT.low - 40) * ease(hidden); parts.floor.visible = spur.visible = runner.visible = fire.visible = hidden > .4; fire.material.opacity = .8 + .12 * Math.sin(t * 9) + .08 * Math.sin(t * 23); if (near > .01) land.look.ao *= 1 - near; for (const l of lines) l.visible = hidden < .4; foot.value = Y - lift.base;
      shade.m.visible = Math.hypot(env.player.position.x - X, env.player.position.z - Z) < 75 || own.views?.far > .02; { const [a, b, c] = cam.position.toArray(), d = Math.hypot(a - X, b + lift.base - Y - 18, c - Z), far = sat((d - 16) / 16); for (const [i, l] of lights.entries()) { const w = i ? .5 : -.5, face = ((a - X) * Math.sin(w) + (c - Z) * Math.cos(w)) / Math.max(1, d), on = far * sat((face - .12) * 3); l.visible = hidden < .5 && on > 0; l.material.opacity = l.userData.k * on; }      /* its eyes shine through the cloth of the sails, only toward the side they look at */ } wake.frame(cam, dt, t);
    },
    reset() { wake.stop(); }, act: id => id === 'mill:wake' && (wake.start(), true),
  };
}
