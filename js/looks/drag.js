// A GIANT SWORD THAT DRAGS: while the new Warrior runs with one (stance 'big'), its tip touches the ground whatever its length, throws up a little dust and now and
// then a few sparks. The owner's idea (Dec 25), only for this body: `drag` on the hero's model in js/models.js. Looks only.
//   const d = createDrag(body, pivot, weapon);  d.update(dt, on, floor)      on = 0..1, how much he is running; floor = height of the ground under him
import * as THREE from 'three';
import { DRAG as D } from '../data/drag.js';

const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let art = null; const puff = () => { if (art) return art; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.55, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return art = new THREE.CanvasTexture(c); };
const at = V(), eye = V();
function cloud(count, map, blending, who = null) {          // who = the hero: his distance decides what lies in front of him
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 4), size = new Float32Array(count), geo = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['tone', col, 4], ['size', size, 1]]) geo.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { map: { value: map }, tall: { value: 600 }, him: { value: 8 } }, vertexShader: `attribute vec4 tone;attribute float size;varying vec4 c;uniform float tall,him;void main(){c=tone;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float away=length(p.xyz),w=size*tall/max(.4,away),h=tall/max(.1,projectionMatrix[1][1])*2.;gl_PointSize=min(w,h*${D.dust.most.toFixed(3)});c.a*=1.-smoothstep(${D.dust.near[0].toFixed(2)},${D.dust.near[1].toFixed(2)},him-away);if(p.z>-.4)c.a=0.;}`, fragmentShader: 'uniform sampler2D map;varying vec4 c;void main(){float a=texture2D(map,gl_PointCoord).a*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);}' });
  const mesh = new THREE.Points(geo, mat); mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.userData.ol = mesh.userData.stageKeep = true; mesh.name = 'dragDust'; const bits = Array.from({ length: count }, () => ({ t: 9, long: 1, p: V(), v: V(), big: 1 })); let next = 0;
  mesh.onBeforeRender = (r, s, cam) => { mat.uniforms.tall.value = r.domElement.height * cam.projectionMatrix.elements[5] * .5; if (who) mat.uniforms.him.value = at.setFromMatrixPosition(who.matrixWorld).distanceTo(eye.setFromMatrixPosition(cam.matrixWorld)); mat.uniformsNeedUpdate = true; };
  return { mesh, bits, add() { return bits[next = (next + 1) % count]; }, step(dt, tone, grow, fall) { let any = false; bits.forEach((b, i) => { b.t += dt; const k = b.t / b.long, on = k < 1; if (on) { any = true; b.v.y -= fall * dt; b.p.addScaledVector(b.v, dt); b.v.multiplyScalar(Math.exp(-dt * 2.2)); } b.p.toArray(pos, i * 3); size[i] = on ? b.big * (1 + grow * k) : 0; col.set([tone[0], tone[1], tone[2], on ? tone[3] * (1 - k) * Math.min(1, k * 8) : 0], i * 4); }); if (any) for (const n of ['position', 'tone', 'size']) geo.attributes[n].needsUpdate = true; mesh.visible = any || !mesh.userData.warm; mesh.userData.warm = true; }, gone() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); } };
}
const rgb = (hex, a) => [...new THREE.Color(hex).toArray(), a];
export function createDrag(body, pivot, weapon) {
  const long = weapon?.grip ? (.5 - weapon.grip[1]) * weapon.length : (weapon?.length || 1.3) * .8, hand = pivot.parent, dust = cloud(D.dust.count, puff(), THREE.NormalBlending, body), spark = cloud(D.spark.count, puff(), THREE.AdditiveBlending, body), dTone = rgb(D.dust.color, D.dust.opacity).map((v, i) => i < 3 ? v * D.dust.glow : v), sTone = rgb(D.spark.color, 1).map((v, i) => i < 3 ? v * D.spark.glow : v);
  const grip = V(), dir = V(), tip = V(), was = V(), side = V(), want = V(), turn = new THREE.Quaternion(), q = new THREE.Quaternion(); let scene = null, wait = 0, rest = 0, first = true;
  return {
    get tip() { return tip; },
    update(dt, on, floor) {
      if (!scene) { let o = body; while (o.parent) o = o.parent; if (!o.isScene) return; scene = o; scene.add(dust.mesh, spark.mesh); }
      pivot.updateWorldMatrix(true, false); const m = long * body.getWorldScale(side).x; pivot.getWorldPosition(grip); dir.set(0, 1, 0).transformDirection(pivot.matrixWorld);
      if (on > .02) {          // the tip is set down: the hand gives a little, never more than `give` degrees
        const now = Math.asin(clamp(dir.y, -1, 1)), to = Math.asin(clamp((floor + D.above - grip.y) / m, -1, 1)), a = clamp(to - now, -D.give, D.give) * on; side.set(-dir.z, 0, dir.x);
        if (side.lengthSq() > 1e-4) { turn.setFromAxisAngle(side.normalize(), a); hand.getWorldQuaternion(q); hand.parent.getWorldQuaternion(turn2).invert(); hand.quaternion.copy(turn2.multiply(turn).multiply(q)); hand.updateMatrixWorld(true); pivot.getWorldPosition(grip); dir.set(0, 1, 0).transformDirection(pivot.matrixWorld); }
      }
      tip.copy(grip).addScaledVector(dir, m); if (first) { was.copy(tip); first = false; } want.copy(tip).sub(was); const speed = want.length() / Math.max(dt, 1e-4);
      if (on > .8 && dt > 0 && tip.y < floor + D.touch && speed > 2 && speed < 30) {
        wait -= dt; rest -= dt; want.normalize();
        while (wait <= 0) { wait += D.dust.every; const b = dust.add(); b.t = 0; b.long = D.dust.seconds * (.7 + Math.random() * .6); b.big = D.dust.size * (.7 + Math.random() * .6); b.p.copy(tip).addScaledVector(want, -Math.random() * .12); b.p.y = floor + .04; b.v.set((Math.random() - .5) * .7, D.dust.up * (.6 + Math.random() * .8), (Math.random() - .5) * .7).addScaledVector(want, D.dust.follow); }
        if (rest <= 0) { rest = D.spark.rest[0] + Math.random() * (D.spark.rest[1] - D.spark.rest[0]); for (let i = 0; i < D.spark.burst; i++) { const b = spark.add(); b.t = 0; b.long = .18 + Math.random() * .22; b.big = D.spark.size * (.6 + Math.random() * .8); b.p.copy(tip); b.p.y = floor + .03; b.v.set((Math.random() - .5) * 2.2, .8 + Math.random() * 1.8, (Math.random() - .5) * 2.2).addScaledVector(want, -1.2); } }
      }
      was.copy(tip); dust.step(dt, dTone, D.dust.grow, 0); spark.step(dt, sTone, 0, 9);
    },
    gone() { dust.gone(); spark.gone(); },
  };
}
const turn2 = new THREE.Quaternion();
// SPEED: its paint for the loading screen (js/game/warmFight.js), so the first big sword he finds builds nothing
export const dragSample = () => { const d = cloud(1, puff(), THREE.NormalBlending); return { mesh: d.mesh, done: () => d.gone() }; };
