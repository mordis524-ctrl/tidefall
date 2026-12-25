// The big things of the Dandledown that are not alive: the gray stand-in on Millstone Hill (the real windmill comes later), the arch of rock called
// the Eyebrow, and the sealed way down to the crystal cavern. Only the ENTRANCE exists: there is nothing behind it yet.
import * as THREE from 'three';
import { sculpt, glow } from './kit.js';
import { pot, ramp } from './flora.js';
import { seeThrough } from '../looks.js';
import { rockPaint } from './rocks.js';
import { createBeds, note, puff } from './sounds.js';
import { FLORA as F, CAVERN as K } from '../../data/land/bloomColors.js';
import { HOLLOW, MILL } from '../../data/land/bloomland.js';
import { NEW } from '../../data/newLooks.js';

export function createPlaces({ land, H, root, env }) {
  // ---------- the stand-in: a plain gray shape as big as the windmill will be ----------
  const G = ['#8c9096', '#a4a8ae', '#b8bcc2'], mill = sculpt(o => { o.rod(G, 5.2, 3.5, 21, 0, 10.5, 0, { n: 20 }); o.rod(G, 4.1, .4, 4.6, 0, 23.3, 0, { n: 20 }); o.rod(G, .5, .5, 3.4, 0, 20.4, 4.2, { turn: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5; o.box(G, 2.5, 12.5, .3, Math.sin(a) * 7, 20.4 + Math.cos(a) * 7, 5.9, { turn: [0, 0, -a], r: .1 }); } }, { ink: .07 });
  mill.position.set(MILL[0], H.groundAt(...MILL) - .2, MILL[1]); mill.name = 'millStandIn'; if (!NEW.windmill) root.add(mill);   // the real one: mill.js, switch `windmill`
  // ---------- the Eyebrow: one bow of rock with a grass path on its back ----------
  const soft = { value: 0 };
  for (const b of H.bridges) { if (b.made) continue;      // SQUEEZE: the ledge brings its own rock
    const a = pot(), N = 44, W = 24, yaw = [b.uz, -b.ux], long = b.long + 5;
    for (let k = 0; k <= N; k++) { const s = -2.5 + long * k / N, t = Math.min(1, Math.max(0, s / b.long)), cx = b.a[0] + b.ux * s, cz = b.a[1] + b.uz * s, top = b.height(cx, cz), deep = 1.7 + 6.2 * Math.abs(t * 2 - 1) ** 2.6, w = b.w / 2 + .5 + .25 * Math.sin(s * .9) + 1.6 * Math.abs(t * 2 - 1) ** 3;
      for (let i = 0; i <= W; i++) { const q = i / W * Math.PI * 2, x = Math.cos(q), y = Math.sin(q), out = w * Math.sign(x) * Math.abs(x) ** .55, up = y > 0 ? .02 - .10 * Math.abs(x) : -deep * Math.abs(y) ** .8, h = top + up, wob = .16 * Math.sin(s * 1.7 + i * 2.1); const c = y > .25 ? (Math.abs(x) < .62 ? ramp(['#d8984c', '#f0b868', '#f8cc84'], .5 + .3 * Math.sin(s * 2.1 + i * 3)) : ramp(F.hat, .4 + .3 * Math.sin(s * 1.9 + i * 2))) : ramp(F.rock, .5 + .45 * Math.sin(h * 1.7 + s * .12) + .06 * y); a.v(cx + yaw[0] * (out + wob), h, cz + yaw[1] * (out + wob), c); } }
    for (let k = 0; k < N; k++) for (let i = 0; i < W; i++) { const p = k * (W + 1) + i; a.idx.push(p, p + W + 1, p + 1, p + 1, p + W + 1, p + W + 2); }
    const g = a.done(); g.computeVertexNormals(); const m = new THREE.Mesh(g, seeThrough(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { soft })); m.castShadow = m.receiveShadow = true; m.userData.painted = true; m.name = 'eyebrow'; root.add(m);
  }
  // ---------- the sealed way down ----------
  const at = [HOLLOW[0] + 1, HOLLOW[1] - 9.4], y = LEVEL(H, HOLLOW), cave = new THREE.Group(); cave.position.set(at[0], y, at[1]); cave.name = 'cavernGate'; cave.rotation.x = -.26; cave.scale.setScalar(1.08);
  const rock = sculpt(o => {                                                    // the mouth: a ring of leaning stones round a dark hole
    for (let i = 0; i < 9; i++) { const a = -1.62 + i / 8 * 3.24, r = 5.1, s = 1.9 + .5 * Math.sin(i * 2.3); o.box(F.rock, s, 2.9 + .5 * Math.cos(i * 3), 3.4, Math.sin(a) * r, 1.2 + Math.cos(a) * r * 1.02, -.6 + .3 * Math.sin(i * 5), { turn: [.05 * i % .2, .2 * Math.sin(i * 4), -a], r: .5 }); }
    o.rod(['#1c1238', '#2c1c58'], 4.6, 4.6, .6, 0, 1.5, -1.3, { turn: [Math.PI / 2, 0, 0], n: 28 });
    for (let i = 0; i < 4; i++) o.box(['#c8685c', '#ffc090', '#ffecd0'], 8.6 - i * .9, .34, 1.1, 0, -.1 + i * .22, 2.6 - i * .85, { r: .12 });      // worn steps that lead to it
  }, { ink: 0 });
  { const o = rock.children[0], A = o.geometry.attributes, K = new Float32Array(A.color.count * 4); for (let i = 0; i < A.color.count; i++) { const dark = A.color.getX(i) + A.color.getY(i) < .05, up = A.normal.getY(i); K.set([dark ? .12 : .62 + .38 * Math.min(1, Math.max(0, up + .6)), !dark && up > .55 && A.position.getY(i) > 3 ? 1 : 0, 0, 1], i * 4); } o.geometry.setAttribute('color', new THREE.BufferAttribute(K, 4)); o.material = rockPaint(land, .42); }          // the same rock as the cliffs around it
  // the seal: a round door of old crystal, its veins run in one long spiral
  const seal = new THREE.Mesh(new THREE.CircleGeometry(3.75, 48), new THREE.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 }, near: { value: 0 }, ring: { value: 0 }, a: { value: new THREE.Color(K.deep) }, b: { value: new THREE.Color(K.body) }, c: { value: new THREE.Color(K.light) } },
    vertexShader: 'varying vec2 u; void main(){ u=position.xy/3.75; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t,near,ring; uniform vec3 a,b,c; void main(){ float r=length(u),q=atan(u.y,u.x)/6.28318; float facet=abs(fract(q*9.+floor(r*4.)*.37)-.5)*2.,step_=fract(r*4.); vec3 k=mix(a,b,.25+.45*facet*(1.-r*.4)+.16*step_); k*=.75+.35*smoothstep(-1.,1.,u.y+u.x*.4);
      float s=fract(r*2.6-q-t*.03),vein=smoothstep(.075,.0,abs(s-.5)*.42); float run=.5+.5*sin(q*6.28318+r*16.-t*1.7); k+=c*vein*(.35+.75*run)*(.55+.8*near); float seam=smoothstep(.018,.0,abs(r-.30))+smoothstep(.016,.0,abs(r-.62)); k+=c*seam*(.5+.4*sin(t*1.1)); k+=c*.9*smoothstep(.10,.0,abs(r-ring*1.15))*step(.001,ring)*(1.-ring); k=mix(k,b*1.1+c*.35,smoothstep(.17,.13,r)*(.7+.3*sin(t*1.7))); gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}` }));
  seal.position.set(0, 2.9, .06); seal.userData.painted = true;
  const GEMS = [[-8.4, 5.4, 2.3], [-10.6, 10.2, 1.5], [-7.4, 14.6, 1.0], [-9.4, 18.4, 1.9], [8.0, 6.2, 1.7], [10.4, 9.6, 2.5], [8.6, 14.0, 1.2], [10.0, 18.6, 2.0], [-4.6, 22.2, 1.1], [5.6, 22.0, 1.3]];
  // OPENCAM: the gate leans back, and everything on it leaned along: out in the hollow the crystals hung up to six meters over the grass. Nobody saw that from above.
  // `foot` = how high something has to stand on the leaning gate to touch the real ground
  const tip = Math.sin(.26), flat = Math.cos(.26), foot = NEW.openCamera ? (x, z, deep) => { let v = 0; for (let i = 0; i < 4; i++) v = ((H.groundAt(at[0] + 1.08 * x, at[1] + 1.08 * (z * flat - v * tip)) - deep - y) / 1.08 - z * tip) / flat; return v; } : (x, z, deep) => -deep;
  const gems = sculpt(o => { const C = K.crystal; for (const [r, h, x, yy, z, tx, tz] of [[.62, 3.6, -4.9, -.3, 1.3, .12, .30], [.42, 2.3, -5.9, -.3, 1.9, .2, .55], [.36, 1.5, -4.1, -.3, 2.2, .3, .12], [.7, 4.3, 5, -.3, .9, .08, -.26], [.45, 2.6, 6, -.3, 1.6, .2, -.5], [.32, 1.4, 4.2, -.3, 2.2, .3, -.1], [.5, 2.6, -2.9, 6.6, .2, .3, .45], [.62, 3.4, 0, 7.2, 0, .22, -.05], [.46, 2.4, 2.8, 6.7, .2, .3, -.5], [.3, 1.4, -1.5, 7.2, .5, .45, .25], [.3, 1.3, 1.6, 7.3, .5, .5, -.3]]) o.crystal(C, r, h, x, yy < 0 ? foot(x, z, .3) : yy, z, { turn: [tx, r * 9, tz], lit: 1, dark: .3 });
    for (const [x, z, big] of GEMS) for (let k = 0; k < 7; k++) { const q = k * 2.4 + x, out = k ? .22 + .13 * k : 0, h = k ? big * (.72 - .075 * k) : big; o.crystal(C, (k ? .10 : .15) + big * .065 * (1 - k * .09), h, x + Math.sin(q) * out * (.6 + big * .3), foot(x + Math.sin(q) * out * (.6 + big * .3), z + Math.cos(q) * out * (.6 + big * .3), .14), z + Math.cos(q) * out * (.6 + big * .3), { turn: [Math.cos(q) * (k ? .34 + .05 * k : .06), q, -Math.sin(q) * (k ? .34 + .05 * k : .05)], lit: 1, dark: .3 }); } });          // families: a tall one with its small ones leaning away from it
  const halo = glow(K.body, 15, { strength: .7 }), pool = glow(K.body, 17, { flat: true, strength: .7 }); halo.position.set(0, 3.4, 1.4); pool.position.set(0, .16, 5.4); cave.add(rock, seal, gems, halo, pool); for (const [x, z, big] of GEMS) { const g = glow(K.body, 3 + big * 2.2, { flat: true, strength: .55 }); g.position.set(x, NEW.openCamera ? foot(x, z, -.12) : .12, z); if (NEW.openCamera) g.rotation.x = .26; cave.add(g); } root.add(cave);          // each family of crystals lights the grass round it
  // rays that climb out of the seams
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(11, 13, 1, 1).translate(0, 6.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: seal.material.uniforms.t, c: { value: new THREE.Color(K.light) }, b: { value: new THREE.Color(K.body) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float t; uniform vec3 c,b; void main(){ float x=(u.x-.5)*(1.6-.8*u.y),r=.5+.5*sin(x*23.+t*.4),q=.5+.5*sin(x*41.-t*.27+2.); float a=pow(r*q,1.6)*smoothstep(.5,.1,abs(u.x-.5))*pow(1.-u.y,1.5)*smoothstep(0.,.12,u.y); gl_FragColor=vec4(mix(b,c,r)*a*.30,1.);\n#include <colorspace_fragment>\n}` })); rays.position.set(0, .2, 1.1); rays.renderOrder = 7; cave.add(rays);

  // from far away: gold dust turns over the knoll as long as the lion is there
  const dust = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffc93c', transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }), 46), lionAt = land.bosses[0].at, lionY = H.groundAt(...lionAt), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E4 = new THREE.Euler(), V4 = new THREE.Vector3(), S4 = new THREE.Vector3(), shine = glow('#ffc02c', 24, { strength: .22 }); dust.frustumCulled = false; dust.userData.painted = true; dust.renderOrder = 6; shine.position.set(lionAt[0], lionY + 9, lionAt[1]); root.add(dust, shine);
  const wet = (x, z) => { let m = Math.max(0, Math.hypot(x - land.lake.at[0], z - land.lake.at[1]) - land.lake.r) + 12; for (const [a, b] of land.brook) m = Math.min(m, Math.hypot(a - x, b - z)); return Math.max(Math.max(0, 1 - m / 22) * .5, Math.max(0, 1 - Math.hypot(x - 66, z + 30) / 48)); };
  const beds = createBeds(), U = seal.material.uniforms; let tall = 0, wide = 0, knock = 0, away = true, chime = 2;
  return {
    soft, cave, mill,
    update(dt, t, p) {
      const d = Math.hypot(p.x - at[0], p.z - at[1] - 2), close = Math.max(0, 1 - d / 44); beds.update(dt, Math.min(1, Math.max(0, H.groundAt(p.x, p.z) / 34)), close, wet(p.x, p.z));
      U.near.value += (Math.max(0, 1 - d / 12) - U.near.value) * Math.min(1, dt * 2); chime -= dt; if (chime < 0 && close > .35) { chime = 1.6 + Math.random() * 3; note([659, 784, 988, 1175, 1319][Math.random() * 5 | 0], { dur: 2.2, peak: .035 * close }); }
      tall += (THREE.MathUtils.smoothstep(30 - Math.hypot(p.x - 62, p.z + 18), 0, 16) * THREE.MathUtils.smoothstep(p.z, -33, -26) - tall) * Math.min(1, dt * 2);
      wide += (THREE.MathUtils.smoothstep(24 - d, 0, 12) - wide) * Math.min(1, dt * 2);
      if (d < 3.4 && away && knock <= 0) { away = false; knock = 1; puff({ dur: 1.4, peak: .2, from: 160, to: 60 }); for (const [i, f] of [220, 330, 440, 660, 880].entries()) note(f, { dur: 3, peak: .09, delay: .5 + i * .16 }); env.shake(.25); env.toast('Something behind the door hums your note back. It stays shut.'); } if (d > 9) away = true;
      if (knock > 0) knock -= dt / 2.4; U.ring.value = knock > 0 ? 1 - knock : 0;
    },
    frameScale() { return 1 + .35 * Math.max(wide, tall); }, lookout: () => 4 * wide + 6 * tall,
    frame(cam, dt, t) {
      const here = !env.hero()?.worldBosses?.clockmane, d = Math.hypot(cam.position.x - lionAt[0], cam.position.z - lionAt[1]), k = here ? THREE.MathUtils.smoothstep(d, 34, 70) : 0; dust.visible = shine.visible = k > 0;
      if (k) { shine.material.opacity = k * .55; for (let i = 0; i < 46; i++) { const u = (t * .05 + i / 46) % 1, a = i * 2.4 + t * .5 + u * 5, r = 4 + 7 * u; dust.setMatrixAt(i, M4.compose(V4.set(lionAt[0] + Math.sin(a) * r, lionY + 3 + u * 26, lionAt[1] + Math.cos(a) * r), Q4.setFromEuler(E4.set(t + i, i, t * .7)), S4.setScalar(k * (1.1 + i % 3 * .5) * Math.sin(u * Math.PI)))); } dust.instanceMatrix.needsUpdate = true; }
      U.t.value = t; halo.material.opacity = .75 + .25 * Math.sin(t * 1.1); gems.scale.setScalar(1); pool.material.opacity = .7 + .3 * Math.sin(t * 1.1 + .4); },
  };
}
const LEVEL = (H, [x, z]) => H.groundAt(x, z - 4);
