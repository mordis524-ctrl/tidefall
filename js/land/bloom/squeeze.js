// SQUEEZING THROUGH: the rock of the pass, the hero who runs on by himself, and a camera that sinks behind him between the walls. The load hides in
// the darkest part of the crack. The first time he comes out on the other side, the camera flies on over the whole land. Numbers: bloomSqueeze.js.
// A click or a key ends the flight at once. Way back or in a hurry: everything is the same without the flight.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ROCK, LEAD, REVEAL, AIRS } from '../../data/land/bloomSqueeze.js';
import { note, puff } from './sounds.js';
import { pot, ramp } from './flora.js';

const sat = v => Math.min(1, Math.max(0, v)), ease = k => k * k * (3 - 2 * k), S = Math.sin, C = Math.cos;
// ---------- the way as a line one can walk along: at(s) -> [x, z], find(x, z) -> s ----------
export function wayOf(P) {
  const Q = []; for (let i = 0; i < P.length - 1; i++) { const p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (let k = 0; k < 24; k++) { const t = k / 24; Q.push([0, 1].map(c => .5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t ** 3))); } } Q.push(P.at(-1).slice(0, 2));
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const long = L.at(-1), end = (a, b, s) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + (b[0] - a[0]) / d * s, b[1] + (b[1] - a[1]) / d * s]; };
  const at = s => { if (s <= 0) return end(Q[4], Q[0], -s); if (s >= long) return end(Q.at(-5), Q.at(-1), s - long); let i = 1; while (L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [0, 1].map(c => Q[i - 1][c] + (Q[i][c] - Q[i - 1][c]) * t); };
  const find = (x, z) => { let m = 1e9, s = 0; for (let i = 0; i < Q.length; i++) { const d = Math.hypot(Q[i][0] - x, Q[i][1] - z); if (d < m) { m = d; s = L[i]; } } return [s, m]; };
  return { at, find, long };
}
// ---------- the rock ----------
// moss and grass on it get their blades here: the baked picture alone is too coarse for them
function mossy(m) {
  m.customProgramCacheKey = () => 'tf-squeeze-moss'; m.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 tfAt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntfAt=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float far=length(vViewPosition), e=length(fwidth(normal)); diffuseColor.rgb*=1.+(.42*smoothstep(.10,.55,e)*(.55+.45*n2(tfAt.xz*2.3+tfAt.y))-.10*smoothstep(.02,.10,e)*(1.-smoothstep(.10,.3,e)))*smoothstep(26.,5.,far); }');
    sh.fragmentShader = `varying vec3 tfAt; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }\n` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c=diffuseColor.rgb; float green=smoothstep(1.02,1.35,c.g/max(.001,max(c.r,c.b))); vec2 q=tfAt.xz+tfAt.y*vec2(.3,.8); float b=n2(vec2(q.x*13.+2.5*n2(q*1.9),q.y*3.6)), t=n2(q*2.3+4.), f=n2(vec2(q.x*30.+3.*n2(q*3.),q.y*8.)); vec3 w=abs(normalize(cross(dFdx(tfAt),dFdy(tfAt)))); vec2 g=w.x>w.z?tfAt.zy:tfAt.xy; if(w.y>.75) g=tfAt.xz; float st=n2(vec2(g.x*2.2+n2(g*1.3)*1.5,g.y*11.)), fi=n2(g*17.), cr=abs(n2(g*1.9+7.)-.5), c2=abs(n2(g*4.6+2.5*n2(g*1.4)+31.)-.5), nearby=smoothstep(12.,4.,length(vViewPosition)), hair=max(smoothstep(.034,.006,cr)*smoothstep(.42,.60,n2(g*.7+3.)),.8*nearby*smoothstep(.030,.006,c2)*smoothstep(.50,.66,n2(g*1.1+9.))), lip=smoothstep(.075,.045,cr)*(1.-hair)*smoothstep(.42,.60,n2(g*.7+3.)); vec3 stone=c*(.80+.32*st+.18*fi+.26*(n2(g*vec2(38.,52.))-.4)*nearby+.20*(n2(g*vec2(7.,24.))-.5)*nearby+.16*lip)*(1.-.46*hair); diffuseColor.rgb=mix(stone,c,green); diffuseColor.rgb*=mix(1.,(.62+1.05*smoothstep(.2,.8,b))*(.82+.6*t)*(.85+.3*f),green); }`); };
}
// thin leaves are lit alike from both sides
const bothSides = m => { m.customProgramCacheKey = () => 'tf-squeeze-leaf'; m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal), nonPerturbedNormal=normal; if(length(vViewPosition)<2.9) discard;'); }; };
export function loadRock(which, parent, M) {
  const K = ROCK[which], group = new THREE.Group(), out = { group, over: [], ready: false, failed: false }; group.position.set(...K.at); group.name = 'squeezeRock'; parent.add(group);
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); gl.loadAsync(K.file).then(g => {
    let rock = null, green = null; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material, q = o.geometry;
      if (m.map) { if (!rock) { m.map.anisotropy = 4; rock = new THREE.MeshLambertMaterial({ map: m.map, normalMap: m.normalMap, color: new THREE.Color().setScalar(K.light) }); rock.normalScale.set(1.1, 1.1); mossy(rock); } }
      else green ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color().setScalar(K.green) }), bothSides(green);
      if (!m.map) { const N = q.attributes.normal, F = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) { const x = N.getX(i) * .45, y = Math.abs(N.getY(i)) * .4 + .75, z = N.getZ(i) * .45 + .2, l = Math.hypot(x, y, z); F.set([x / l, y / l, z / l], i * 3); } q.setAttribute('normal', new THREE.BufferAttribute(F, 3)); }
      const n = new THREE.Mesh(q, m.map ? rock : green); n.matrixAutoUpdate = false; n.matrix.copy(o.matrixWorld); n.castShadow = !!m.map; n.receiveShadow = true; n.userData.painted = true; n.name = 'squeeze:' + o.name; group.add(n); if (/^(Over|Hang)/.test(o.name)) { out.over.push(n); n.visible = false; } });
    if (!M) { out.ready = true; return; } return fetch(K.file.replace('.glb', '.json')).then(r => r.json()).then(L => { const loose = blossoms(L.filter(b => b[7]), M), firm = blossoms(L.filter(b => !b[7]), M); for (const b of loose) b.visible = false; out.over.push(...loose); group.add(...firm, ...loose); out.ready = true; });
  }).catch(e => { out.failed = true; console.warn('squeeze:', e); });
  return out;
}
// while he is led, the bars and buttons are away (css/travel.css)
export const bare = on => document.body.classList.toggle('led', on);
// the painted leaves and flowers of the land shrink away in front of the high camera; the low one goes right past them, so here they stay until it touches them
const near = new Map();
export function closeUp(m, a = 1.6, b = 3.4) { const id = m.uuid + a; if (near.has(id)) return near.get(id); const c = m.clone(), prior = m.onBeforeCompile, key = m.customProgramCacheKey(); c.customProgramCacheKey = () => key + '-close' + a; c.onBeforeCompile = (sh, r) => { prior.call(c, sh, r); sh.vertexShader = 'varying vec3 tfV;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfV=mvPosition.xyz;');
  sh.fragmentShader = 'varying vec3 tfV;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'if(abs(dot(normalize(cross(dFdx(tfV),dFdy(tfV))),normalize(tfV)))<.24) discard;      // a flower seen from its edge is a sliver\n#include <map_fragment>');
  sh.vertexShader = sh.vertexShader.replace('k*=smoothstep(5.,8.5,-c.z)', `k*=smoothstep(${a.toFixed(1)},${b.toFixed(1)},-c.z)`); }; near.set(id, c); return c; }
// painted blossoms in small heaps, wherever the rock has a place for them: [x, y, z, size, and the way it faces]. warm = how far the land has turned from pink to white and gold
function blossoms(L, M) {
  const heap = (P, v) => { const flat = [.62, .40, .50][v % 3], all = [22, 26, 18][v % 3]; const b = pot(); for (let i = 0; i < 9; i++) { const y = 1 - (i + .5) / 9 * 1.5, q = i * 2.39996 + 1, u = Math.sqrt(1 - y * y); b.card(u * C(q) * .26, y * .4 * flat - .06, u * S(q) * .26, .52, u * C(q), y + .3, u * S(q), q * 2, ramp(AIRS.inside, .1 + .4 * (y + .5)), 3); } for (let i = 0; i < all; i++) { const y = 1 - (i + .5) / all * 1.35, q = i * 2.39996, u = Math.sqrt(1 - y * y); const wob = 1 + .28 * S(q * 2 + v * 2) + .12 * S(i * 3.7); b.card(u * C(q) * .62 * wob, y * flat * (.85 + .3 * S(i * 2.3)), u * S(q) * .62 * wob, .50 + .20 * S(i * 5 + v), u * C(q), y + .5, u * S(q), q * 3, ramp(P, .30 + .62 * y), 3); } b.mid.fill(0); return b.done(); }, up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), at = new THREE.Vector3(), q = new THREE.Quaternion(), big = new THREE.Vector3(), m = new THREE.Matrix4();
  return AIRS.heaps.map((P, k) => { const cards = closeUp(M.cards, 2, 4.2), mine = L.filter((_, i) => (i * 7 + (i >> 2)) % AIRS.heaps.length === k), o = new THREE.InstancedMesh(heap(P, k), cards, mine.length); mine.forEach(([x, y, z, s, a, b, c], i) => o.setMatrixAt(i, m.compose(at.set(x, y - .12, z), q.setFromUnitVectors(up, n.set(a, b, c).normalize()), big.set(s * 3.1 * (.65 + .75 * ((i * 13) % 7) / 7), s * 2.6 * (.55 + .5 * ((i * 5) % 6) / 6), s * 3.1 * (.65 + .75 * ((i * 11) % 9) / 9))))); o.computeBoundingSphere(); o.userData.painted = true; o.name = 'squeeze:blossoms'; return o; });
}
// ---------- leading him through ----------
// env = the game's hands. way = wayOf(...), y(x, z) = height of the ground, dir = +1 toward the Dandledown
export function createLead(env, way, y) {
  let on = false, dir = 1, k = 0, want = 0, s = 0, goal = 0, t = 0; const eye = new THREE.Vector3(), look = new THREE.Vector3(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), smooth = { x: 0, z: 0, ready: false };
  function low() { const back = LEAD.back, a = way.at(s - back), b = way.at(s + LEAD.ahead), g = y(...way.at(Math.max(0, s - back * .5))); eye.set(a[0], g + LEAD.high, a[1]); look.set(b[0], g + LEAD.aim, b[1]); return [eye, look]; }
  return {
    get on() { return on; }, get s() { return s; }, get mix() { return ease(k); }, start(d, to) { bare(true); on = true; dir = d; goal = to; want = 1; t = 0; }, let() { if (want) bare(false); want = 0; }, stop() { if (want) bare(false); on = false; want = 0; }, snap(at) { k = want = 1; if (at) s = at; },
    update(dt, p) {
      const [at, off] = way.find(p.x, p.z); s = smooth.ready ? s + (at - s) * Math.min(1, dt * 9) : at; smooth.ready = true; k += Math.max(-dt / LEAD.up, Math.min(dt / LEAD.down, want - k)); if (!on) return; if (off > 7) { this.stop(); return; }      // somebody put him somewhere else
      t += dt;
      if ((goal - at) * dir < .3) { on = false; return; } const n = way.at(at + dir * 2.6); env.walkTo(n[0], n[1]); env.st.invuln = Math.max(env.st.invuln || 0, .3); env.st.led = performance.now() + 700; return off;
    },
    // the low picture, mixed with the game's own camera
    pose(cam, lift = 0) { if (k <= 0) return false; const [a, b] = low(); M.lookAt(a, b, up); q.setFromRotationMatrix(M); a.y -= lift; const e = ease(k); cam.position.lerp(a, e); cam.quaternion.slerp(q, e); return true; }, low,
  };
}
// ---------- seeds and petals that the wind carries along the way, toward whoever comes ----------
export function createDraft(parent, way, y, { from, to, n = 70 }) {
  const g = new THREE.InstancedBufferGeometry(), ph = new Float32Array(n * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('at', at); for (let i = 0; i < n * 4; i++) ph[i] = Math.random();
  g.instanceCount = n; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: `attribute vec4 at; varying vec2 u; varying float o; void main(){ vec4 v=modelViewMatrix*vec4(at.xyz,1.); float r=at.x*2.+at.z,s=.23; v.xy+=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy*s; u=position.xy*2.; o=at.w*smoothstep(3.,6.5,-v.z)*.9; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 u; varying float o; void main(){ vec2 p=u-vec2(0.,.15); float d=length(p),a=atan(p.x,p.y),f=smoothstep(.62,.95,cos(a*11.)*.5+.5)*smoothstep(.80,.55,d)*smoothstep(-.45,.1,p.y); f=max(f,.5*smoothstep(.75,.0,d)*smoothstep(-.4,.2,p.y)); float seed=smoothstep(.13,.08,length((u+vec2(0.,.80))*vec2(1.7,.8))); f=max(f*.9,smoothstep(.05,.02,abs(u.x))*step(-.75,u.y)*step(u.y,.15)); f=max(f,seed); gl_FragColor=vec4(mix(vec3(.98,.90,.74),vec3(.62,.34,.14),seed),f*o);\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 7; m.userData.painted = true; m.name = 'squeeze:draft'; parent.add(m);
  return { mesh: m, update(t) { for (let i = 0; i < n; i++) { const a = ph[i * 4], u = (t * (.05 + .05 * ph[i * 4 + 1]) + a) % 1, s = to + (from - to) * u, c = way.at(s), w = (ph[i * 4 + 2] - .5) * 4.2 + .5 * S(t * .8 + i), h = .6 + 3.6 * ph[i * 4 + 3] + .5 * S(t * .6 + i * 2); at.setXYZW(i, c[0] + w, y(...c) + h, c[1] + C(i) * .4, Math.min(1, u * 8) * Math.min(1, (1 - u) * 6)); } at.needsUpdate = true; } };
}
// light that stands at the end of the crack
export function createGleam(parent, [x, z], y, { w = 9, h = 13, turn = 0 } = {}) {
  const u = { k: { value: 1 }, t: { value: 0 }, c: { value: new THREE.Color(AIRS.light) } }, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, uniforms: u, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 u; uniform float k,t; uniform vec3 c; void main(){ float a=exp(-2.6*u.x*u.x)*smoothstep(-1.05,-.2,u.y)*smoothstep(1.,-.1,u.y),r=.8+.2*sin(u.x*9.+t*.3)*sin(u.x*23.-t*.2); gl_FragColor=vec4(c*a*r*k,1.);\n#include <colorspace_fragment>\n}' })); m.position.set(x, y - .4, z); m.rotation.y = turn; m.renderOrder = 6; m.userData.painted = true; m.name = 'squeeze:gleam'; parent.add(m); return { mesh: m, u };
}
export const rush = (k = 1) => { puff({ dur: 3.4 * k, peak: .26, from: 240, to: 900 }); puff({ dur: 1.8 * k, peak: .14, from: 700, to: 1900, delay: .3 }); };
export const chord = () => { for (const [f, d] of [[131, 0], [196, .06], [262, .12], [330, .2], [392, .3], [523, .45], [784, .7]]) note(f, { dur: 6, peak: .10, delay: d, soft: .6 }); };
export { REVEAL, LEAD, AIRS };
