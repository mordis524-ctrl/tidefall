// The slash of a two-handed weapon: a painted ribbon laid along the way the blade or hammer head really went (js/looks/twoHands.js).
//   const t = heavyTrail(body, pivot, hold);  t.update(dt, cutting, color);  t.tip  // where the weapon's far end is (world)
// Two sheets: one from the blade's middle to its tip, and a narrow one across it at the tip, so an overhead swing shows from above too.
// White-hot right behind the edge, the color of the weapon's rarity after it, thin and gone at the tail. One draw, only while it cuts.
import * as THREE from 'three';
import { TWO } from '../data/twoHands.js';

const N = 72, STEPS = 6, V = () => new THREE.Vector3();
const VERT = 'attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// u.x = age (0 = at the weapon, 1 = gone), u.y = 0 at the inner side, 1 at the tip
const FRAG = `uniform vec3 col;varying vec2 u;void main(){float a=clamp(u.x,0.,1.),r=u.y,inner=.12+.62*a;
  float body=smoothstep(inner,inner+.3,r)*(1.-smoothstep(.93,1.,r));
  float hot=smoothstep(.55,.9,r)*(1.-smoothstep(.0,.55,a)),rim=smoothstep(.8,.9,r)*(1.-smoothstep(.94,1.,r));
  float streak=.93+.07*sin(r*31.+a*4.);vec3 c=mix(col*(.72+.35*r)*streak,vec3(1.18,1.15,1.05),clamp(hot*.85+rim*(1.-a)*.55,0.,1.));
  float A=body*pow(1.-a,1.25)*.9;if(A<.012)discard;gl_FragColor=vec4(c,A);}`;

// SPEED: every weapon brings a new trail, but never a new paint: a finished one is handed on, with everything the browser has built for it
const spare = [], paintOf = () => spare.pop() || new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color() } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide });
// one empty trail to draw behind the loading screen (js/graphics/warmArms.js)
export function trailSample() {
  const geo = new THREE.BufferGeometry(), mat = paintOf(), mesh = new THREE.Mesh(geo, mat); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); geo.setAttribute('q', new THREE.BufferAttribute(new Float32Array(6), 2));
  mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.userData.ol = mesh.userData.painted = true; return { mesh, done() { mesh.removeFromParent(); geo.dispose(); spare.push(mat); } };
}

export function heavyTrail(body, pivot, hold) {
  const pos = new Float32Array(N * 15), q = new Float32Array(N * 10), idx = []; for (const [j, k] of [[2, 3], [4, 3], [0, 1]]) for (let i = 0; i < N - 1; i++) { const a = i * 5; idx.push(a + j, a + k, a + 5 + j, a + k, a + 5 + k, a + 5 + j); }   // sheet after sheet, or they cut teeth into each other
  const geo = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage), Q = new THREE.BufferAttribute(q, 2).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', P); geo.setAttribute('q', Q); geo.setIndex(idx);
  const mat = paintOf();
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'heavySlash'; mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = false; mesh.raycast = () => {}; mesh.userData.ol = mesh.userData.stageKeep = true;
  let scene = null, was = null, warmed = false, gone = false; const list = [], tip = V(), grip = V(), dir = V(), a = V(), b = V(), s = V(), n = V(), u = V(), [lo, hi] = hold.cut;   // list: newest first { in, out, age }
  return {
    tip,
    update(dt, cutting, color) {
      if (!scene) { let o = body; while (o.parent) o = o.parent; if (!o.isScene) return; scene = o; scene.add(mesh); }
      pivot.updateWorldMatrix(true, false); const m = body.getWorldScale(s).x;
      pivot.getWorldPosition(grip); if (hold.up) grip.y += hold.up();/* OPENCAM: how high he is off the ground right now */ dir.set(0, 1, 0).transformDirection(pivot.matrixWorld); tip.copy(grip).addScaledVector(dir, hi * m);
      for (const h of list) h.age += dt;
      if (cutting && was && dt > 0) for (let i = 1; i <= STEPS; i++) {   // the arc between two frames, not a straight line
        const k = i / STEPS; a.copy(was.grip).lerp(grip, k); b.copy(was.dir).lerp(dir, k).normalize();
        list.unshift({ in: a.clone().addScaledVector(b, lo * m), out: a.clone().addScaledVector(b, hi * m), age: dt * (1 - k) });
      }
      if (hold.soft && cutting) for (let r = 0; r < 3; r++) for (let i = 1; i < Math.min(list.length - 1, STEPS * 2 + 1); i++) for (const k of ['in', 'out']) list[i][k].lerp(a.copy(list[i - 1][k]).add(list[i + 1][k]).multiplyScalar(.5), .5);   // DUAL: a quick cut has few frames, round off its corners
      if (cutting || was) was = { grip: grip.clone(), dir: dir.clone() };
      while (list.length > N || (list.length && list.at(-1).age > TWO.slash.life)) list.pop();
      if (!warmed) { warmed = mesh.visible = true; return; }   // drawn once, empty, so the first swing doesn't stutter
      mesh.visible = list.length > 2; if (!mesh.visible) return;
      mat.uniforms.col.value.set(color).multiplyScalar(1.05); 
      const last = list.length - 1;
      list.forEach((h, i) => {
        const g = Math.min(1, Math.max(h.age / TWO.slash.life, (i / last) ** 2.2)), p = list[Math.max(0, i - 1)].out, r = list[Math.min(last, i + 1)].out;
        n.copy(p).sub(r).cross(u.copy(h.out).sub(h.in)); if (n.lengthSq() > 1e-9) n.setLength(.2 * m * (1 - g * .8) * Math.min(1, i / 9)); u.copy(h.in).lerp(h.out, .9);
        pos.set([h.in.x, h.in.y, h.in.z, h.out.x, h.out.y, h.out.z, u.x + n.x, u.y + n.y, u.z + n.z, u.x, u.y, u.z, u.x - n.x, u.y - n.y, u.z - n.z], i * 15); q.set([g, 0, g, 1, g, .1, g, .82, g, .1], i * 10);
      });
      for (let i = last + 1; i < N; i++) { pos.copyWithin(i * 15, last * 15, last * 15 + 15); q.copyWithin(i * 10, last * 10, last * 10 + 10); }
      P.needsUpdate = Q.needsUpdate = true;
    },
    dispose() { if (gone) return; gone = true; mesh.removeFromParent(); geo.dispose(); spare.push(mat); },
  };
}
