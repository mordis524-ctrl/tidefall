// EVERY LIVING FLAME of The Unfinished: along his sword, on his cape, out of his furnace, on his helmet, and on the floor where his sword has
// been. Tongues of fire are born where the fire is, rise, bend and die, so a swing leaves a burning trail behind it all by itself. All of them,
// and the sparks between them, are ONE draw. Two more: the light the sword and he throw on the floor. Looks only.
//   update(dt, e, skin)   once per frame      lay(points, o)   a stretch of floor that burns: points = () => [x, z], o = { rate, size, seconds }
import * as THREE from 'three';
import { NOISE } from '../fx/lookKit.js';
import { UNFIN_LOOK as LOOK } from '../data/unfinished.js';
import { graphics } from '../graphics/preferences.js';

const N = 640, F = LOOK.fire, V = a => new THREE.Vector3(...a);
export function unfinishedBlaze({ scene, groundY }) {
  let made = null, next = 0, t = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), was = { hilt: new THREE.Vector3(), tip: new THREE.Vector3(), on: false }, owe = {}, floors = [];
  const life = new Float32Array(N), age = new Float32Array(N).fill(9), vel = new Float32Array(N * 3);
  function build() {
    if (made) return made; const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 1, 1, 1).translate(0, .5, 0); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
    const at = (n, k) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); x.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, x); return x; }, pos = at('iPos', 3), dat = at('iDat', 4), dir = at('iDir', 3); g.instanceCount = N;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { t: { value: 0 }, A: { value: V(F.deep) }, B: { value: V(F.low) }, C: { value: V(F.mid) }, D: { value: V(F.hot) } },
      // iDat: size, how long, how far through its life (0 to 1, below 0 = not there), kind + random part (0.x = a tongue of fire, 1.x = a spark, 2.x = smoke)
      vertexShader: `attribute vec3 iPos,iDir; attribute vec4 iDat; varying vec2 q; varying float k,s,kind; void main(){ q=vec2(position.x,position.y); k=iDat.z; kind=floor(iDat.w); s=fract(iDat.w);
        vec4 c=viewMatrix*vec4(iPos,1.); vec2 up=(viewMatrix*vec4(iDir,0.)).xy; float l=length(up); up=l>.001?up/l:vec2(0.,1.); vec2 rt=vec2(up.y,-up.x);
        float w=iDat.x, h=iDat.y; if(kind>.5&&kind<1.5){ c.xy+=rt*position.x*w+up*(position.y*2.-1.)*h; } else c.xy+=rt*position.x*w*(s<.44?.62:1.05)+up*(position.y-.16)*h*mix(.55,1.,min(l*1.6,1.))*(1.-.45*k*k);
        gl_Position=iDat.z<0.?vec4(0.,0.,9.,1.):projectionMatrix*c; }`,
      fragmentShader: `varying vec2 q; varying float k,s,kind; uniform float t; uniform vec3 A,B,C,D; ${NOISE} void main(){ vec3 c; float a;
        if(kind<.5){ // a tongue: round at the foot, torn at the tip, every one different
          float y=q.y, warp=(n(vec2(y*2.4-t*2.3,s*50.))-.5)*.95*y+(n(vec2(y*6.-t*4.4,s*31.+9.))-.5)*.36*y, d=-1.; float many=s<.44?1.:s<.74?2.:3.;
          for(float i=0.;i<3.;i++){ if(i>=many) break; float z=h(vec2(floor(s*997.),i+1.)), mid=many<1.5?0.:(i-(many-1.)*.5)*(many<2.5?.62:.52)+.12*(z-.5), tall=many<1.5?1.:.34+.66*z, yy=y/tall, xx=q.x+warp*(.7+.6*z)-mid*(1.-.25*yy); float w=(many<1.5?.62:.44)*sqrt(clamp(yy*4.5+.12,0.,1.))*(1.-pow(min(yy,1.),1.35+.8*z)); d=max(d,yy>1.?-1.:w-abs(xx)); }
          float nn=n(vec2((q.x+warp)*4.+s*30.,y*4.4-t*4.2+s*9.)); d-=.26*(nn-.40)*(.25+y); d-=smoothstep(.42,1.,k)*.42; if(d<0.) discard;
          float core=clamp(d*2.1+.32*(1.-y)-.26*y-.62*k+.14*(nn-.5)-.02,0.,1.); c=core<.15?mix(A,B,smoothstep(.0,.15,core)*.6):core<.38?B:core<.68?C:D; a=smoothstep(0.,.03,d)*(1.-smoothstep(.82,1.,k))*smoothstep(-.02,.06,y)*.95; }
        else if(kind<1.5){ float r=length(vec2(q.x,q.y*2.-1.)); a=smoothstep(1.,.35,r)*(1.-k*k); c=mix(C,D,smoothstep(.6,.1,r)); }
        else { float y=q.y*2.-1., r=length(vec2(q.x,y)); float nn=n(vec2(q.x*2.2+s*20.,y*2.2-t*.8)); a=smoothstep(1.,.3,r+.55*(nn-.4))*.62*(1.-k)*smoothstep(0.,.15,k); c=mix(vec3(.020,.013,.034),vec3(.085,.06,.11),smoothstep(.3,.8,nn+.3*y)); }
        if(a<.01) discard; gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 7; scene.add(m);
    // light on the floor: soft, warm, never white
    const glow = () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: V(F.low) }, d: { value: V(F.mid) } }, vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform float k; uniform vec3 c,d; void main(){ float r=length(q), a=pow(max(0.,1.-r),1.7); gl_FragColor=vec4(mix(c,d,a*.7)*a*k,1.);
      #include <colorspace_fragment>
      }` })); o.frustumCulled = false; o.renderOrder = 1; scene.add(o); return o; };
    return made = { m, pos, dat, dir, u: m.material.uniforms, blade: glow(), him: glow() };
  }
  // one tongue (kind 0), spark (1) or puff of smoke (2). s = size, v = how it moves, sec = how long it lives
  function born(x, y, z, s, vx, vy, vz, sec, kind = 0, tall = 2.1) {
    const i = next; next = (next + 1) % N; const { pos, dat, dir } = made; age[i] = 0; life[i] = sec * (.75 + Math.random() * .5); pos.setXYZ(i, x, y, z); vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
    const q = kind === 1 ? s : s * (.5 + Math.random() ** 2 * 1.35); dat.setXYZW(i, q, kind === 1 ? s * (1 + Math.min(3, Math.hypot(vx, vy, vz) * .22)) : kind === 2 ? q : q * tall * (.75 + Math.random() * .55), 0, kind + Math.random() * .98); dir.setXYZ(i, vx * .5, vy + .6, vz * .5);
  }
  const owes = (key, rate, dt) => { const n = (owe[key] || 0) + rate * dt * (graphics.high ? 1 : .6), k = Math.floor(n); owe[key] = n - k; return Math.min(k, 40); }, R = v => (Math.random() * 2 - 1) * v;
  function lay(points, o) { floors.push({ points, t: 0, rate: 30, size: .5, seconds: 3, after: 0, ...o }); return floors.at(-1); }
  const bone = (e, n) => e.mdl?.body.getObjectByName(n);
  function burnHim(dt, e, skin) {
    const v = skin.now, live = skin.live, sword = bone(e, 'prop_sword'), k = skin.blaze * skin.liveB, seen = e.g.visible;
    if (sword && sword.visible && seen && k > .02) {   // the blade: from the guard to the tip, between where it was and where it is
      p0.set(0, .20, 0); p1.set(0, .73, 0); sword.localToWorld(p0); sword.localToWorld(p1); if (!was.on) { was.hilt.copy(p0); was.tip.copy(p1); was.on = true; } const fast = was.tip.distanceTo(p1) / Math.max(dt, .004), run = Math.min(fast * 3.2, 95), n = owes('blade', (62 + 60 * k) * Math.min(1, k * 2.2) + run * k, dt), vx = (p1.x - was.tip.x) / Math.max(dt, .004), vy = (p1.y - was.tip.y) / Math.max(dt, .004), vz = (p1.z - was.tip.z) / Math.max(dt, .004);
      for (let i = 0; i < n; i++) { const u = Math.random() ** .85, w = Math.random(); a.lerpVectors(was.hilt, p0, w); b.lerpVectors(was.tip, p1, w); a.lerp(b, u); const s = (.20 + .19 * k) * (1.15 - .35 * u); born(a.x + R(.06), a.y - .06 + R(.05), a.z + R(.06), s, vx * .05 * u, 1.3 + 1.5 * k + vy * .03, vz * .05 * u, .26 + .18 * k); }
      for (let i = owes('spark', (6 + run * .5) * k, dt); i > 0; i--) { a.lerpVectors(p0, p1, Math.random()); born(a.x, a.y, a.z, .035 + Math.random() * .03, vx * .12 + R(1.2), 1.6 + Math.random() * 2, vz * .12 + R(1.2), .7, 1); }
      was.hilt.copy(p0); was.tip.copy(p1); made.blade.visible = true; const y = groundY(p1.x, p1.z), mx = (p0.x + p1.x * 2) / 3, mz = (p0.z + p1.z * 2) / 3; made.blade.position.set(mx, y + .10, mz); const far = 2.2 + 1.2 * k; made.blade.scale.set(far, 1, far); made.blade.material.uniforms.k.value = (.26 + .30 * k) * Math.max(.15, 1 - (Math.min(p0.y, p1.y) - y) / 7) * (.92 + .08 * Math.sin(t * 17));
    } else { was.on = false; made.blade.visible = false; }
    made.him.visible = seen && live > .02; made.him.position.set(e.g.position.x, groundY(e.g.position.x, e.g.position.z) + .09, e.g.position.z); { const f = 2.6 + 1.5 * v.heat; made.him.scale.set(f, 1, f); made.him.material.uniforms.k.value = live * (.10 + .34 * v.heat + .15 * Math.max(0, v.chest - .6)); }
    if (!seen || live < .05) return;
    // the cape: fire along its torn edge and up the cloth
    if (v.cape > .02) for (let i = owes('cape', v.cape > 1 ? 90 * Math.max(0, 1 - (v.cape - 1) / 2.4) : 12 + 105 * v.cape, dt); i > 0; i--) { const c = Math.random() * 2.98, c0 = Math.floor(c), s = Math.random() < .68 ? 4 : 3 - (Math.random() < .3 ? 1 : 0), A = bone(e, `k${c0}${s}`), B = bone(e, `k${c0 + 1}${s}`), A0 = bone(e, `k${c0}${s - 1}`); if (!A || !B || !A0) break; A.getWorldPosition(a); B.getWorldPosition(b); A0.getWorldPosition(p0); const u = c - c0, dn = s === 4 ? .75 + R(.35) : Math.random(); p0.subVectors(a, p0); a.lerp(b, u).addScaledVector(p0, dn); born(a.x + R(.08), a.y - .05, a.z + R(.08), .17 + .24 * Math.min(1, v.cape), R(.35), 1.2 + 1.5 * Math.min(1, v.cape), R(.35), .42 + .28 * Math.min(1, v.cape)); }
    // the furnace: licks out between the doors
    const ch = Math.max(0, v.chest - .55 + v.doors * .006); if (ch > .02) { const c = bone(e, 'chest'); if (c) for (let i = owes('chest', Math.min(70, 16 * ch + v.doors * (v.doors > 90 ? .30 : .10)), dt); i > 0; i--) { a.set(R(.11), .16 + R(.10), .17); c.localToWorld(a); b.set(0, .3, 1).transformDirection(c.matrixWorld); born(a.x, a.y - .15, a.z, .13 + .10 * ch, b.x * 1.5, .9 + .6 * ch, b.z * 1.5, .30); } }
    // the crown, and his spiked shoulder
    if (v.crown > .02) { const h = bone(e, 'head'), sh = bone(e, 'shL'); if (h) for (let i = owes('crown', 46 * v.crown, dt); i > 0; i--) { const an = Math.random() * 6.283; a.set(Math.sin(an) * .085, .17 + Math.random() * .10, -.02 + Math.cos(an) * .09); if (Math.random() < .3) a.set((Math.random() < .5 ? 1 : -1) * (.10 + Math.random() * .12), .22 + Math.random() * .09, -.06); h.localToWorld(a); born(a.x, a.y, a.z, .13 + .14 * v.crown, R(.2), 1.5 + 1.1 * v.crown, R(.2), .40); } if (sh) for (let i = owes('shoulder', 20 * v.crown, dt); i > 0; i--) { a.set(.14 + R(.12), .16 + Math.random() * .15, R(.12)); sh.localToWorld(a); born(a.x, a.y, a.z, .12 + .12 * v.crown, R(.2), 1.5, R(.2), .38); } }
    // the stump, while the plate is gone
    const pl = bone(e, 'plate'); if (pl && pl.scale.x < .5) { const s = bone(e, 'armR'); if (s) for (let i = owes('stump', 34, dt); i > 0; i--) { s.getWorldPosition(a); born(a.x + R(.2), a.y + .05 + R(.15), a.z + R(.2), .19, R(.2), 1.6, R(.2), .40); } }
    // embers drift off him
    for (let i = owes('ember', 3 + 16 * v.heat, dt); i > 0; i--) { a.set(e.g.position.x + R(1), e.g.position.y + 1 + Math.random() * 4, e.g.position.z + R(1)); born(a.x, a.y, a.z, .03 + Math.random() * .035, R(.6), 1 + Math.random() * 1.4, R(.6), 1.5, 1); }
  }
  function update(dt, e, skin) {
    t += dt; if (!made) { if (!e) return; build(); } const { pos, dat } = made; made.u.t.value = t; let any = floors.length > 0;
    for (let i = 0; i < N; i++) { if (age[i] > life[i]) { if (dat.getZ(i) >= 0) dat.setZ(i, -1); continue; } any = true; age[i] += dt; const j = i * 3, kind = Math.floor(dat.getW(i)); if (kind === 1) { vel[j + 1] -= 1.4 * dt; } vel[j] *= 1 - 2.2 * dt; vel[j + 2] *= 1 - 2.2 * dt; pos.setXYZ(i, pos.getX(i) + vel[j] * dt, pos.getY(i) + vel[j + 1] * dt, pos.getZ(i) + vel[j + 2] * dt); dat.setZ(i, Math.min(1, age[i] / life[i])); }
    for (let i = floors.length - 1; i >= 0; i--) { const s = floors[i]; s.t += dt; if (s.t > s.seconds + s.after) { floors.splice(i, 1); continue; } if (s.t < s.after) continue; const u = (s.t - s.after) / s.seconds, k = Math.min(1, (s.t - s.after) * 5) * (1 - Math.max(0, u - .72) / .28); s.owe = (s.owe || 0) + s.rate * k * dt * (graphics.high ? 1 : .6); while (s.owe > 1) { s.owe--; const p = s.points(s.t - s.after); if (!p) continue; const big = Math.random() < .22 ? 1.55 : 1; born(p[0] + R(.10), groundY(p[0], p[1]) + .05, p[1] + R(.10), s.size * big * (.6 + .4 * k), R(.25), 1.0 + s.size * 1.6 * big, R(.25), .46 + .2 * big); if (Math.random() < .10) born(p[0], groundY(p[0], p[1]) + .4, p[1], .035, R(.8), 1.8 + Math.random() * 1.5, R(.8), 1, 1); } }
    if (e && !e.gone) burnHim(dt, e, skin); else { made.blade.visible = made.him.visible = false; was.on = false; }
    made.m.visible = any || !!e; for (const n of ['iPos', 'iDat', 'iDir']) made.m.geometry.attributes[n].needsUpdate = true;
  }
  // a puff: n flames, sparks or smoke from one place
  function puff(x, y, z, n, o = {}) { build(); const { size = .4, speed = 2.4, up = 2, sec = .6, kind = 0, wide = .4 } = o; for (let i = 0; i < n; i++) { const g = Math.random() * 6.283, v = speed * (.4 + Math.random() * .8); born(x + R(wide), y + R(wide * .6), z + R(wide), size, Math.sin(g) * v, up * (.5 + Math.random()), Math.cos(g) * v, sec, kind); } }
  function warm() { build(); const all = [made.m, made.blade, made.him]; for (const o of all) o.visible = true; for (const o of [made.blade, made.him]) o.position.set(0, -60, 0); born(0, -60, 0, .1, 0, 0, 0, 1); return () => { for (const o of all) o.visible = false; }; }
  function clear() { floors.length = 0; age.fill(9); was.on = false; if (made) { for (let i = 0; i < N; i++) made.dat.setZ(i, -1); made.dat.needsUpdate = true; made.blade.visible = made.him.visible = false; } }
  return { update, lay, puff, warm, clear, floors, get parts() { return made; } };
}
// On top of the clip: the doors of the furnace stand open more with every phase, and the plate is not on his shoulder while it flies. Careful:
// three.js writes a bone only when its clip changes it: `base` = the bone as the clip left it, `mine` = what this function made of it.
const kept = new WeakMap(), add = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
export const pose = (doors, plate) => e => {
  const b = e.mdl?.body; if (!b) return; for (const [n, k] of [['doorL', 1], ['doorR', -1]]) { const o = b.getObjectByName(n); if (!o) continue; let m = kept.get(o); if (!m) kept.set(o, m = { base: o.quaternion.clone(), mine: new THREE.Quaternion(9, 9, 9, 9) }); if (!o.quaternion.equals(m.mine)) m.base.copy(o.quaternion);
    const has = 2 * Math.asin(Math.min(1, Math.abs(m.base.y))), want = doors() * Math.PI / 180; o.quaternion.copy(m.base); if (want > has) o.quaternion.multiply(add.setFromAxisAngle(UP, k * (want - has))); m.mine.copy(o.quaternion); }
  const p = b.getObjectByName('plate'); if (p) p.scale.setScalar(plate() ? 1 : .001);
};
