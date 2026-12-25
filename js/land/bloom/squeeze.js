// SQUEEZING THROUGH: the rock of the pass, the hero who runs on by himself, and a camera that sinks behind him between the walls. The load hides in
// the darkest part of the crack. The first time he comes out on the other side, the camera flies on over the whole land. Numbers: bloomSqueeze.js.
// A click or a key ends the flight at once. Way back or in a hurry: everything is the same without the flight.
import * as THREE from 'three';
import { LEAD, REVEAL, AIRS, GATE } from '../../data/land/bloomSqueeze.js';
import { note, puff } from './sounds.js';

const sat = v => Math.min(1, Math.max(0, v)), ease = k => k * k * (3 - 2 * k), S = Math.sin, C = Math.cos;
// ---------- the way as a line one can walk along: at(s) -> [x, z], find(x, z) -> s ----------
export function wayOf(P) {
  const Q = []; for (let i = 0; i < P.length - 1; i++) { const p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (let k = 0; k < 24; k++) { const t = k / 24; Q.push([0, 1].map(c => .5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t ** 3))); } } Q.push(P.at(-1).slice(0, 2));
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const long = L.at(-1), end = (a, b, s) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + (b[0] - a[0]) / d * s, b[1] + (b[1] - a[1]) / d * s]; };
  const at = s => { if (s <= 0) return end(Q[4], Q[0], -s); if (s >= long) return end(Q.at(-5), Q.at(-1), s - long); let i = 1; while (L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [0, 1].map(c => Q[i - 1][c] + (Q[i][c] - Q[i - 1][c]) * t); };
  const find = (x, z) => { let m = 1e9, s = 0; for (let i = 0; i < Q.length; i++) { const d = Math.hypot(Q[i][0] - x, Q[i][1] - z); if (d < m) { m = d; s = L[i]; } } return [s, m]; };
  return { at, find, long };
}
// while he is led, the bars and buttons are away (css/travel.css)
export const bare = on => document.body.classList.toggle('led', on);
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
export { REVEAL, LEAD, AIRS, GATE };
export { loadRock, openRock } from './crag.js';
