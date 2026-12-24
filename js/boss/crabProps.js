// THE PEARL SHELLS: giant scallop shells that stand in the sand of his beach. Solid. No light gets through one, and light that stays on
// one gathers in the pearl (`charge`, 0 to 1). A barrel of a boss rolls right over them.
// Where they stand: ZONE.crabRoom ({ at, half, shells: [[x, z]] }) when the place has its own, else CRAB_ROOM in js/data/lighthouseCrab.js.
// All shells are drawn together (js/boss/oneMesh.js). Rules live in js/boss/lighthouseCrab.js.
import * as THREE from 'three';
import { toonOf } from '../core.js';
import { herd, merged } from './oneMesh.js';
import { NOISE } from '../fx/lookKit.js';
import { CRAB_LOOK as LOOK } from '../data/lighthouseCrab.js';

const RIBS = 11, SPAN = 1.32, C = h => new THREE.Color(h), mix = (a, b, k) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
const hash = (x, y) => { const v = Math.sin(x * 41.3 + y * 289.1) * 43758.5; return v - Math.floor(v); };
// one leaf of the shell: a fan of ribs around the hinge, hollow on one side. off = its thickness, H = its height
function leaf(H, off, seg = 66, rows = 16) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) { const u = i / seg, v = j / rows, a = (u * 2 - 1) * SPAN, rib = Math.cos(a / SPAN * Math.PI * RIBS), r = H * (.06 + .94 * v) * (1 + .035 * rib * v) * (1 - .10 * Math.abs(u * 2 - 1) ** 3), cup = -.30 * H * v * v + .20 * H * v + .035 * rib * H * v + off * (.4 + .6 * Math.sin(v * 3.1));
    pos.push(Math.sin(a) * r * .98, Math.cos(a) * r * .94, cup - .26 * H * Math.abs(u * 2 - 1) ** 2 * -.6 * v); uv.push(u, v); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; if (off < 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function shape(H) {
  const P = LOOK.pearl, S = LOOK.sand, p = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, C(v)])), sand = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, C(v)]));
  const polar = (x, y) => [Math.atan2(x, y / .94) / SPAN, Math.hypot(x, y) / H];
  // mother of pearl: bands of rose, mint and violet that run around the hinge, bright on the ribs
  const inside = (x, y) => { const [a, r] = polar(x, y), rib = .5 + .5 * Math.cos(a * Math.PI * RIBS), w = r * 3.1 + a * a * .8 + .25 * hash(Math.floor(a * 9), Math.floor(r * 7)), k = w % 1, band = [p.in2, p.in3, p.in4, p.in1][Math.floor(w) % 4], next = [p.in2, p.in3, p.in4, p.in1][(Math.floor(w) + 1) % 4]; let c = mix(band, next, k * k); c = mix(c, p.in1, (rib - .55) * 1.3); c = mix(c, p.in4, (1 - rib) ** 3 * .75); if (r < .16) c = mix(c, p.outDark, .5); return mix(c, p.out, (r - .93) * 9).toArray(); };
  const outside = (x, y) => { const [a, r] = polar(x, y), rib = .5 + .5 * Math.cos(a * Math.PI * RIBS), ring = (r * 6.5 + .3 * hash(Math.floor(a * 5), 3)) % 1; let c = mix(p.outDark, p.out, rib * 1.2); c = mix(c, p.outLight, Math.max(0, rib - .55) * 1.6 * (.4 + ring * .6)); c = mix(c, p.outDark, ring < .13 ? .55 : 0); return mix(c, sand.dark, (.22 - r) * 3).toArray(); };
  const parts = [], tilt = m => m.premultiply(new THREE.Matrix4().makeRotationX(-.14)), up = tilt(new THREE.Matrix4().makeTranslation(0, -.16, .05));
  parts.push([leaf(H, .05), inside, up], [leaf(H, -.06), outside, up]);
  // the two ears at the hinge, and the hump of sand it stands in, with small shells around it
  for (const s of [-1, 1]) parts.push([new THREE.CylinderGeometry(.14, .40, .5, 7).rotateZ(-s * .75), (x, y) => mix(p.outDark, p.out, y * 2).toArray(), new THREE.Matrix4().makeTranslation(s * .40, .22, 0)]);
  const foot = []; const hump = new THREE.SphereGeometry(1, 26, 9, 0, 6.2832, 0, 1.5708), q = hump.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getX(i), q.getZ(i)), k = 1 + .10 * Math.sin(a * 5) + .06 * Math.sin(a * 11); q.setXYZ(i, q.getX(i) * 1.42 * k, q.getY(i) * .26, q.getZ(i) * .92 * k); } hump.computeVertexNormals();
  foot.push([hump, (x, y, z) => mix(mix(sand.dark, sand.mid, y * 6), sand.light, (y - .13) * 7 + .25 * hash(Math.floor(x * 9), Math.floor(z * 9))).toArray()]);
  const cone = new THREE.ConeGeometry(.10, .24, 7), ball = new THREE.SphereGeometry(.10, 7, 5); for (let i = 0; i < 13; i++) { const a = i * 2.4 + .3, r = 1.0 + (i % 4) * .13; foot.push([i % 3 ? ball : cone, i % 3 === 1 ? P.in1 : i % 3 ? P.outLight : P.out, new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * r * 1.15, .07, Math.cos(a) * r * .85), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2 * (i % 3 ? 0 : 1), a, .6)), new THREE.Vector3(1, .62, 1).multiplyScalar(.7 + (i % 5) * .17))]); }
  return [parts, foot].map(parts => merged(parts.map(([g, c, m]) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return [g, c, m]; })));
}

export function crabProps({ scene, groundY, circles, burst, sfx, room, K }) {
  const T = K.shells, pose = new THREE.Object3D(), list = []; let herdOf = null, feet = null, bits = null, glow = null, built = false, t = 0;
  const dust = new THREE.Color(.95, .85, .9), pearl = new THREE.Color(.9, 1.0, 1.15), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  function build() {
    if (built) return; built = true; const spots = room().shells, n = spots.length, paint = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .7, vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0, side: THREE.DoubleSide }));
    const [leaves, foot] = shape(T.heightM); herdOf = herd(scene, leaves, paint, n, .028); feet = herd(scene, foot, paint, n, .02); bits = herd(scene, merged([[new THREE.TetrahedronGeometry(.3, 1).scale(1, .35, .8), (x, y) => (y > 0 ? C(LOOK.pearl.in2) : C(LOOK.pearl.out)).toArray()]]), paint, n * 10, .02); for (const m of bits.all) m.visible = false;
    // the light that gathers in a shell: over its hollow side, from the hinge up
    const g = leaf(T.heightM, .10, 44, 10).applyMatrix4(new THREE.Matrix4().makeRotationX(-.14).multiply(new THREE.Matrix4().makeTranslation(0, -.16, .05))), charge = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('charge', charge);
    const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { t: { value: 0 }, body: { value: new THREE.Color(...LOOK.beam.body) }, core: { value: new THREE.Color(...LOOK.beam.core) } },
      vertexShader: 'attribute float charge; varying vec2 q; varying float k,seed; void main(){ q=uv; k=charge; seed=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.21); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 q; varying float k,seed; uniform float t; uniform vec3 body,core; ${NOISE} void main(){ if(k<-.5) discard; float rib=.5+.5*cos((q.x*2.-1.)*3.1416*${RIBS}.), up=smoothstep(q.y-.10,q.y+.02,k*1.12), front=smoothstep(.10,.0,abs(q.y-k*1.06))*step(k,.98); float flow=n(vec2(q.x*13.,q.y*4.-t*3.));
        vec3 c=mix(body,core,clamp(up*(.25+.5*flow)+rib*.35+front,0.,1.)); float a=up*(.30+.32*rib+.22*flow)*(.45+.55*k)+front*.9; a+=smoothstep(.9,1.,k)*.35; a*=step(.01,k);
        // empty, a gleam of moonlight wanders over the pearl now and then: it is a mirror
        float gleam=smoothstep(.10,.0,abs(q.x*.8+q.y*.35-fract(t*.16+seed)*2.6+.6))*smoothstep(.15,.4,q.y)*(.35+.65*rib)*(1.-smoothstep(0.,.2,k)); c=mix(c,vec3(.80,.95,1.05),step(k,.01)+(1.-step(k,.01))*gleam); a=max(a,gleam*.55); gl_FragColor=vec4(c,clamp(a,0.,.95));
        #include <colorspace_fragment>
      }` }), n); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, zero); scene.add(m); glow = { m, charge };
    spots.forEach(([x, z], i) => list.push({ i, x, z, r: T.radiusM, gone: true, t: 0, charge: 0, turn: Math.atan2(room().at[0] - x, room().at[1] - z), y: groundY(x, z) - .02, own: LOOK.shells[i % LOOK.shells.length] }));
    list.forEach(s => herdOf.body.setColorAt(s.i, new THREE.Color(...s.own.tint)));   // same shape in one draw, but no two of the same color, width and lean
  }
  const place = (s, k, wob = 0) => { pose.position.set(s.x, s.y - (1 - k) * T.heightM * 1.1, s.z); pose.rotation.set(0, s.turn + wob, s.own.lean + wob * .6); pose.scale.set(s.own.wide, s.own.high, 1); pose.updateMatrix(); herdOf.put(s.i, pose.matrix); feet.put(s.i, pose.matrix); if (glow) { glow.m.setMatrixAt(s.i, pose.matrix); glow.m.instanceMatrix.needsUpdate = true; } };
  // they push up out of the sand (at the start, and again when a phase begins)
  function up(quiet) { build(); for (const s of list) { if (!s.gone) continue; s.gone = false; s.t = 0; s.charge = 0; s.up = false; s.collider = { x: s.x, z: s.z, r: s.r * .92 }; circles.push(s.collider); if (!quiet) { burst(s.x, .3, s.z, dust, 14); } } if (!quiet) sfx('shellRise'); }
  function shatter(s, soft) { if (!s || s.gone) return; s.gone = true; s.t = 0; s.fly = soft ? .7 : 1; s.charge = 0; const i = circles.indexOf(s.collider); if (i >= 0) circles.splice(i, 1); (herdOf.hide(s.i), feet.hide(s.i)); (herdOf.done(), feet.done()); glow.charge.array[s.i] = 0; glow.charge.needsUpdate = true; burst(s.x, 1, s.z, pearl, 24); burst(s.x, .4, s.z, dust, 14); sfx('shellBreak'); }
  function update(dt) {
    if (!built) return; t += dt; let moved = false, flying = false, lit = false;
    for (const s of list) { s.t += dt;
      if (!s.gone) { if (!s.up) { const u = Math.min(1, s.t / .8); place(s, 1 - (1 - u) ** 3, .05 * Math.sin(s.t * 38) * (1 - u)); s.up = u >= 1; moved = true; } else if (s.charge > .02) { place(s, 1, .02 * s.charge * Math.sin(t * 52)); moved = true; }
        if (glow.charge.array[s.i] !== s.charge) { glow.charge.array[s.i] = s.charge; glow.charge.needsUpdate = true; } lit = true; continue; }
      if (s.t < 1.5 && s.fly) { flying = true; for (let j = 0; j < 10; j++) { const a = j * 2.4 + s.turn, v = (1.5 + (j % 4) * .8) * s.fly, y = Math.max(.08, .4 + (j % 5) * .34 + (2.4 + (j % 3) * 1.2) * s.t - 8.5 * s.t * s.t), k = 1 - Math.max(0, (s.t - .95) / .55); pose.position.set(s.x + Math.sin(a) * v * Math.min(s.t, .8), s.y + y, s.z + Math.cos(a) * v * Math.min(s.t, .8)); pose.rotation.set(j + (y > .09 ? s.t * 7 : 0), j * 2, 0); pose.scale.setScalar(k * (.8 + (j % 3) * .5)); pose.updateMatrix(); bits.put(s.i * 10 + j, pose.matrix); } } else if (s.fly) { for (let j = 0; j < 10; j++) bits.hide(s.i * 10 + j); s.fly = 0; flying = true; } }
    if (moved) (herdOf.done(), feet.done()); if (flying) bits.done(); if (bits.body.visible !== flying) for (const m of bits.all) m.visible = flying; glow.m.visible = lit; glow.m.material.uniforms.t.value = t;
  }
  // is this spot in the shadow of a shell, seen from (ox, oz)? The shader in js/boss/crabLight.js draws the same shadow
  const covers = (ox, oz, x, z) => { const vx = x - ox, vz = z - oz, l2 = vx * vx + vz * vz || 1; return list.find(s => { if (s.gone) return false; const u = ((s.x - ox) * vx + (s.z - oz) * vz) / l2; return u > .04 && u < 1 && Math.hypot(s.x - ox - vx * u, s.z - oz - vz * u) < s.r; }) || null; };
  function clear() { for (const s of list) { const i = circles.indexOf(s.collider); if (i >= 0) circles.splice(i, 1); s.gone = true; s.charge = 0; s.fly = 0; s.t = 9; (herdOf.hide(s.i), feet.hide(s.i)); } herdOf && (herdOf.done(), feet.done()); if (bits) for (const m of bits.all) m.visible = false; if (glow) { glow.m.visible = false; glow.charge.array.fill(0); glow.charge.needsUpdate = true; } }
  function warm() { build(); const all = [...bits.all, glow.m]; for (const m of all) m.visible = true; pose.position.set(0, -40, 0); pose.scale.setScalar(.01); pose.updateMatrix(); herdOf.put(0, pose.matrix); feet.put(0, pose.matrix); bits.put(0, pose.matrix); glow.m.setMatrixAt(0, pose.matrix); glow.charge.array[0] = .5; (herdOf.done(), feet.done()); bits.done(); return () => { for (const m of all) m.visible = false; glow.charge.array[0] = 0; glow.charge.needsUpdate = true; for (const s of list) if (s.gone) (herdOf.hide(s.i), feet.hide(s.i)); else place(s, 1); bits.hide(0); (herdOf.done(), feet.done()); }; }
  return { build, up, shatter, update, covers, clear, warm, list };
}
