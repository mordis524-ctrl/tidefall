// EVERY LIVING FLAME of The Unfinished: along his sword, on his cape, out of his furnace, on his helmet, and on the floor where his sword has
// been. Every flame holds on to what burns (the blade, the cloth, the floor) and streams out behind it when it moves. Flames that touch melt into
// one fire. All of them, and the sparks between them, are ONE draw. Two more: the light the sword and he throw on the floor. Looks only.
//   update(dt, e, skin)   once per frame      lay(points, o)   a stretch of floor that burns: points = () => [x, z], o = { rate, size, seconds }
import * as THREE from 'three';
import { NOISE } from '../fx/lookKit.js';
import { UNFIN_LOOK as LOOK } from '../data/unfinished.js';
import { HERO_SPOT } from '../fx/unfinishedFx.js';
import { graphics } from '../graphics/preferences.js';

const N = 460, CELLS = 8, F = LOOK.fire, V = a => new THREE.Vector3(...a);
const LAYERS = 4;   // halo, red, orange, hot core. ALL halos are drawn first, then all reds, ...: flames that touch melt into one fire
// Eight painted flames in one picture, each one a hill of heat: 0 at its rim, 1 in its core. The shader cuts the hill at four heights.
// t = [where its foot is, how wide, how tall, how far it leans, how much it curls]
const FLAMES = [
  [[0, .50, .97, .30, .10]], [[-.12, .42, .96, -.26, .13], [.30, .30, .62, .34, .06]], [[.05, .40, .93, .16, .16], [-.36, .30, .70, -.22, .05], [.40, .26, .52, .24, .05]],
  [[-.05, .46, .88, .52, -.16], [-.42, .24, .46, -.12, .04]], [[-.46, .30, .56, -.10, .05], [-.10, .36, .84, .08, .09], [.28, .32, .66, .20, .06], [.56, .22, .42, .14, .04]], [[.02, .32, .98, -.14, .22], [.20, .30, .50, .30, .05]],
  [[-.30, .34, .92, .34, .12], [.30, .34, .74, -.12, .08]], [[-.55, .26, .40, .06, .04], [-.24, .32, .62, -.06, .05], [.12, .32, .78, .14, .07], [.48, .28, .50, .08, .04]],
];
function paintFlames() {
  const W = 96, H = 160, d = new Uint8Array(W * CELLS * H), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  FLAMES.forEach((list, c) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + .5) / W * 2.2 - 1.1, y = (j + .5) / H; let cold = 1; for (const [x0, w, h, lean, curl] of list) { const u = y / h; if (u >= 1) continue; const mid = x0 + lean * u ** 1.5 + curl * Math.sin(u * 5.2 + x0 * 7) * u, wide = w * (1 - u) ** .62 * (.70 + .30 * ss(0, .20, u)) * (1 + .12 * Math.sin(u * 9 + x0 * 11)); const m = Math.max(0, 1 - Math.abs(x - mid) / Math.max(.004, wide)); cold *= 1 - Math.min(1, m * (1.05 - .42 * u)); }
    { const m = Math.max(0, 1 - Math.hypot(x / .74, (y - .11) / .15)); cold *= 1 - m * .42; }   // one bed that joins their feet
    d[j * W * CELLS + c * W + i] = Math.round(255 * Math.min(1, (1 - cold) * ss(0, .10, y) * ss(1.1, .9, Math.abs(x)))); } });
  const t = new THREE.DataTexture(d, W * CELLS, H, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export function unfinishedBlaze({ scene, groundY }) {
  let made = null, next = 0, t = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), rush = new THREE.Vector3(), was = { tip: new THREE.Vector3(), on: false }, owe = {}, floors = [], q0 = new THREE.Vector3(), d0 = new THREE.Vector3();
  // one entry per flame. kind: 0 a flame, 1 a spark, 2 smoke, 3 a flame that stands on the floor. root = moves it with what burns
  const life = new Float32Array(N), age = new Float32Array(N).fill(9), P = new Float32Array(N * 3), vel = new Float32Array(N * 3), D = new Float32Array(N * 3), S = new Float32Array(N * 3), kinds = new Uint8Array(N), roots = new Array(N).fill(null), tallK = new Float32Array(N).fill(1);
  function build() {
    if (made) return made; const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 1, 1, 1).translate(0, .5, 0); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
    const at = (n, k) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(N * LAYERS * k), k); x.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, x); return x; }, pos = at('iPos', 3), dat = at('iDat', 4), dir = at('iDir', 4); g.instanceCount = 0;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { heroAt: HERO_SPOT, t: { value: 0 }, tex: { value: paintFlames() }, A: { value: V(F.deep) }, B: { value: V(F.low) }, C: { value: V(F.mid) }, D: { value: V(F.hot) }, E: { value: V(F.core) } },
      // iDat: width, height, how far through its life, kind + random part. iDir: which way it burns, layer
      vertexShader: `attribute vec3 iPos; attribute vec4 iDat,iDir; uniform vec3 heroAt; varying vec2 q; varying float k,s,kind,lay,free; void main(){ free=iDat.w<3.?1.:.12+.88*smoothstep(.7,1.6,length(iPos.xz-heroAt.xz));   // fire on the floor is thin around the hero: nobody is ever hidden by it
        q=position.xy; k=iDat.z; kind=floor(iDat.w); s=fract(iDat.w); lay=iDir.w;
        vec4 c=viewMatrix*vec4(iPos,1.); vec2 up=(viewMatrix*vec4(iDir.xyz,0.)).xy; float l=length(up); up=l>.001?up/l:vec2(0.,1.); vec2 rt=vec2(up.y,-up.x); float w=iDat.x, h=iDat.y;
        if(kind>.5&&kind<2.5){ c.xy+=rt*position.x*w+up*(position.y*2.-1.)*h; } else { float grow=smoothstep(0.,.22,k)*(1.-.30*k); c.xy+=rt*position.x*w*(.7+.3*grow)+up*(position.y-.09)*h*grow*mix(.6,1.,min(l*1.4,1.)); }
        gl_Position=projectionMatrix*c;
        // its foot reaches into what it burns on: for the depth only it stands a little nearer, so the floor never cuts it off straight
        vec4 n=projectionMatrix*(c+vec4(0.,0.,kind>2.5?.62:.16,0.)); gl_Position.z=n.z/n.w*gl_Position.w; }`,
      fragmentShader: `varying vec2 q; varying float k,s,kind,lay,free; uniform float t; uniform sampler2D tex; uniform vec3 A,B,C,D,E; ${NOISE} void main(){ vec3 c; float a;
        if(kind<.5||kind>2.5){ float y=q.y, id=floor(s*16.), cell=floor(id*.5), flip=mod(id,2.)*2.-1.; float x=q.x*flip+(sin(y*5.5-t*8.5+s*41.)*.11+sin(y*12.-t*15.+s*83.)*.045)*y;
          float h=texture2D(tex,vec2((clamp(x/2.2+.5,.01,.99)+cell)/8.,y)).r; h-=(.10+.62*smoothstep(.30,1.,k))*smoothstep(.18,1.,y*.75+k*.55);   // it burns off from its tips
          float foot=smoothstep(.0,kind>2.5?.20:.17,y-.24*q.x*q.x);
          if(lay<.5){ c=A; a=smoothstep(.0,.16,h)*.60; } else if(lay<1.5){ c=B; a=smoothstep(.09,.14,h); } else if(lay<2.5){ c=mix(C,D,smoothstep(.56,.94,h)); a=smoothstep(.36,.43,h); } else { c=mix(D,E,smoothstep(.88,1.,h)); a=smoothstep(.80,.88,h); }
          a*=foot*free*(1.-smoothstep(.86,1.,k)); }
        else if(kind<1.5){ float r=length(vec2(q.x,q.y*2.-1.)); a=smoothstep(1.,.35,r)*(1.-k*k); c=mix(C,D,smoothstep(.6,.1,r)); }
        else { float y=q.y*2.-1., r=length(vec2(q.x,y)); float nn=n(vec2(q.x*2.2+s*20.,y*2.2-t*.8)); a=smoothstep(1.,.3,r+.55*(nn-.4))*.62*(1.-k)*smoothstep(0.,.15,k); c=mix(vec3(.020,.013,.034),vec3(.085,.06,.11),smoothstep(.3,.8,nn+.3*y)); }
        if(a<.01) discard; gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 7; scene.add(m);
    // light on the floor: soft, warm, never white
    const glow = () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: V(F.low) }, d: { value: V(F.mid) } }, vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform float k; uniform vec3 c,d; void main(){ float r=length(q), a=pow(max(0.,1.-r),1.7); gl_FragColor=vec4(mix(c,d,a*.7)*a*k,1.);
      #include <colorspace_fragment>
      }` })); o.frustumCulled = false; o.renderOrder = 1; scene.add(o); return o; };
    return made = { m, g, pos, dat, dir, u: m.material.uniforms, blade: glow(), him: glow() };
  }
  // s = size, v = how it moves, sec = how long it lives, tall = height for its width, root(place, direction) = called every frame
  function born(x, y, z, s, vx, vy, vz, sec, kind = 0, tall = 2.3, root = null) {
    const i = next, j = i * 3; next = (next + 1) % N; age[i] = 0; life[i] = sec * (.75 + Math.random() * .5); kinds[i] = kind; roots[i] = root; tallK[i] = 1; P[j] = x; P[j + 1] = y; P[j + 2] = z; vel[j] = vx; vel[j + 1] = vy; vel[j + 2] = vz;
    const flame = kind === 0 || kind === 3, q = flame ? s * (.78 + Math.random() ** 2.2 * 1.45) : s; S[j] = q; S[j + 1] = kind === 1 ? s * (1 + Math.min(3, Math.hypot(vx, vy, vz) * .22)) : flame ? q * tall * (.75 + Math.random() * .55) : q; S[j + 2] = Math.random() * .98; D[j] = vx * .5 + (flame ? R(.22) : 0); D[j + 1] = vy + .6; D[j + 2] = vz * .5;
  }
  function hold(i) { const j = i * 3; q0.set(P[j], P[j + 1], P[j + 2]); d0.set(D[j], D[j + 1], D[j + 2]); tallK[i] = roots[i](q0, d0) || 1; P[j] = q0.x; P[j + 1] = q0.y; P[j + 2] = q0.z; D[j] = d0.x; D[j + 1] = d0.y; D[j + 2] = d0.z; }
  // everything alive, sorted into its layers: smoke, the four layers of fire, sparks
  function fill() {
    const { g, pos, dat, dir } = made; let n = 0; const put = (i, lay) => { const j = i * 3, o = n * 3, w = n * 4; n++; pos.array[o] = P[j]; pos.array[o + 1] = P[j + 1]; pos.array[o + 2] = P[j + 2]; dat.array[w] = S[j]; dat.array[w + 1] = S[j + 1] * tallK[i]; dat.array[w + 2] = Math.min(1, age[i] / life[i]); dat.array[w + 3] = kinds[i] + S[j + 2]; dir.array[w] = D[j]; dir.array[w + 1] = D[j + 1]; dir.array[w + 2] = D[j + 2]; dir.array[w + 3] = lay; };
    for (let pass = -1; pass <= LAYERS; pass++) for (let i = 0; i < N; i++) { if (age[i] > life[i]) continue; const k = kinds[i]; if (pass < 0 ? k === 2 : pass === LAYERS ? k === 1 : k === 0 || k === 3) put(i, pass); }
    g.instanceCount = n; for (const x of [pos, dat, dir]) { x.clearUpdateRanges(); x.addUpdateRange(0, n * x.itemSize); x.needsUpdate = true; }
  }
  const owes = (key, rate, dt) => { const n = (owe[key] || 0) + rate * dt * (graphics.high ? 1 : .6), k = Math.floor(n); owe[key] = n - k; return Math.min(k, 40); }, R = v => (Math.random() * 2 - 1) * v;
  function lay(points, o) { floors.push({ points, t: 0, rate: 30, size: .5, seconds: 3, after: 0, ...o }); return floors.at(-1); }
  const bone = (e, n) => e.mdl?.body.getObjectByName(n);
  function burnHim(dt, e, skin) {
    const v = skin.now, live = skin.live, sword = bone(e, 'prop_sword'), k = Math.min(1.05, skin.blaze) * skin.liveB, seen = e.g.visible;
    if (sword && sword.visible && seen && k > .02) {   // both edges of the blade burn. The flames hold on to it: in a swing they stream out behind it
      p0.set(0, .20, 0); p1.set(0, .73, 0); sword.localToWorld(p0); sword.localToWorld(p1); if (!was.on) { was.tip.copy(p1); was.on = true; rush.set(0, 0, 0); } a.subVectors(p1, was.tip).divideScalar(Math.max(dt, .004)); rush.lerp(a, Math.min(1, dt * 22)); const fast = Math.min(40, rush.length());
      const quick = fast > 9 ? .5 : 1;   // in the blow itself the steel must be seen: less and smaller fire, all of it behind the edge
      for (let i = owes('blade', (34 + 58 * k) * quick, dt); i > 0; i--) { const u = Math.random() ** .85, side = (Math.random() < .5 ? -1 : 1) * (.022 + .02 * (1 - u)), y = .20 + .54 * u; born(0, 0, 0, (.20 + .17 * k) * (1.15 - .35 * u) * (quick < 1 ? .6 : 1), 0, 1, 0, (.30 + .16 * k) * (quick < 1 ? .6 : 1), 0, 2.3, (p, d) => { p.set(side, y, 0); sword.localToWorld(p); d.set(-rush.x * .11 * u, 1 - rush.y * .06 * u, -rush.z * .11 * u); return 1 + Math.min(1.1, fast * .045 * u); }); }
      for (let i = owes('spark', (6 + fast * 1.6) * k, dt); i > 0; i--) { a.lerpVectors(p0, p1, Math.random()); born(a.x, a.y, a.z, .035 + Math.random() * .03, rush.x * .12 + R(1.2), 1.6 + Math.random() * 2, rush.z * .12 + R(1.2), .7, 1); }
      was.tip.copy(p1); made.blade.visible = true; const y = groundY(p1.x, p1.z), mx = (p0.x + p1.x * 2) / 3, mz = (p0.z + p1.z * 2) / 3; made.blade.position.set(mx, y + .10, mz); const far = 2.2 + 1.2 * k; made.blade.scale.set(far, 1, far); made.blade.material.uniforms.k.value = (.26 + .30 * k) * Math.max(.15, 1 - (Math.min(p0.y, p1.y) - y) / 7) * (.92 + .08 * Math.sin(t * 17));
    } else { was.on = false; made.blade.visible = false; }
    made.him.visible = seen && live > .02; made.him.position.set(e.g.position.x, groundY(e.g.position.x, e.g.position.z) + .09, e.g.position.z); { const f = 2.6 + 1.5 * v.heat + 2.2 * skin.roar; made.him.scale.set(f, 1, f); made.him.material.uniforms.k.value = live * (.75 * skin.roar + .22 + .24 * v.heat + .15 * Math.max(0, v.chest - .6)); }
    if (!seen || live < .05) return;
    const on = (o, x, y, z, fx = 0, fz = 0) => (p, d) => { p.set(x, y, z).applyMatrix4(o.matrixWorld); d.set(fx, 1, fz); return 1; };   // holds on to a spot on a bone
    // the cape: fire along its torn edge and up the cloth. It moves with the cloth
    if (v.cape > .02) for (let i = owes('cape', v.cape > 1 ? 80 * Math.max(0, 1 - (v.cape - 1) / 2.4) : 16 + 84 * v.cape, dt); i > 0; i--) { const c = Math.random() * 2.98, c0 = Math.floor(c), s = Math.random() < .72 - .22 * Math.min(1, v.cape) ? 4 : 3 - Math.floor(Math.random() * 2.2 * Math.min(1, v.cape)), A = bone(e, `k${c0}${s}`), B = bone(e, `k${c0 + 1}${s}`), A0 = bone(e, `k${c0}${s - 1}`), B0 = bone(e, `k${c0 + 1}${s - 1}`); if (!A || !B || !A0 || !B0) break; const u = c - c0, dn = s === 4 ? .62 + Math.random() * .30 : Math.random(), K = Math.min(1, v.cape);
      born(0, 0, 0, .22 + .27 * K, 0, 1, 0, .46 + .26 * K, 0, 2.5, (p, d) => { p.setFromMatrixPosition(A.matrixWorld).lerp(a.setFromMatrixPosition(B.matrixWorld), u); b.setFromMatrixPosition(A0.matrixWorld).lerp(a.setFromMatrixPosition(B0.matrixWorld), u); d.subVectors(p, b); p.addScaledVector(d, dn); d.multiplyScalar(-.35); d.y = 1; return 1; }); }
    // the furnace: licks out between the doors
    const ch = Math.max(0, v.chest - .55 + v.doors * .006) + skin.roar * .8; if (ch > .02) { const c = bone(e, 'chest'); if (c) for (let i = owes('chest', Math.min(46, 12 * ch + v.doors * .08) + 30 * skin.roar, dt); i > 0; i--) { b.set(0, .3, 1).transformDirection(c.matrixWorld); born(0, 0, 0, .15 + .09 * ch + .15 * skin.roar, 0, 1, 0, .34, 0, 2.0, on(c, R(.11), .20 + Math.random() * .08, .16, b.x * .5, b.z * .5)); } }
    // the crown burns BEHIND his helmet and between the horns: his face stays free. And his spiked shoulder
    if (v.crown > .02) { const h = bone(e, 'head'), sh = bone(e, 'shL'); if (h) for (let i = owes('crown', 30 * v.crown, dt); i > 0; i--) born(0, 0, 0, .20 + .17 * v.crown, 0, 1, 0, .48, 0, 2.7, on(h, R(.085), .10 + Math.random() * .08, -.11 - Math.random() * .03)); if (sh) for (let i = owes('shoulder', 17 * v.crown, dt); i > 0; i--) born(0, 0, 0, .17 + .12 * v.crown, 0, 1, 0, .42, 0, 2.2, on(sh, .13 + R(.11), .10 + Math.random() * .06, -.04 + R(.10))); }
    // the stump, while the plate is gone
    const pl = bone(e, 'plate'); if (pl && pl.scale.x < .5) { const s = bone(e, 'armR'); if (s) for (let i = owes('stump', 24, dt); i > 0; i--) born(0, 0, 0, .26, 0, 1, 0, .42, 0, 2.1, on(s, R(.05), .02 + R(.03), R(.05))); }
    // embers drift off him
    for (let i = owes('ember', 3 + 16 * v.heat, dt); i > 0; i--) { a.set(e.g.position.x + R(1), e.g.position.y + 1 + Math.random() * 4, e.g.position.z + R(1)); born(a.x, a.y, a.z, .03 + Math.random() * .035, R(.6), 1 + Math.random() * 1.4, R(.6), 1.5, 1); }
  }
  function update(dt, e, skin) {
    t += dt; if (!made) { if (!e) return; build(); } made.u.t.value = t; let any = floors.length > 0;
    for (let i = floors.length - 1; i >= 0; i--) { const s = floors[i]; s.t += dt; if (s.t > s.seconds + s.after) { floors.splice(i, 1); continue; } if (s.t < s.after) continue; const u = (s.t - s.after) / s.seconds, k = Math.min(1, (s.t - s.after) * 5) * (1 - Math.max(0, u - .72) / .28); s.owe = (s.owe || 0) + s.rate * k * dt * (graphics.high ? 1 : .6); while (s.owe > 1) { s.owe--; const p = s.points(s.t - s.after); if (!p) continue; born(p[0] + R(.10), groundY(p[0], p[1]) + .05, p[1] + R(.10), s.size * 1.15 * (.6 + .4 * k), R(.12), .10, R(.12), .62, 3, 2.0); if (Math.random() < .12) born(p[0], groundY(p[0], p[1]) + .4, p[1], .035, R(.8), 1.8 + Math.random() * 1.5, R(.8), 1, 1); } }
    if (e && !e.gone) burnHim(dt, e, skin); else { made.blade.visible = made.him.visible = false; was.on = false; }
    for (let i = 0; i < N; i++) { if (age[i] > life[i]) { roots[i] = null; continue; } any = true; age[i] += dt; const j = i * 3; if (roots[i]) { hold(i); continue; }
      if (kinds[i] === 1) vel[j + 1] -= 1.4 * dt; const drag = 1 - (kinds[i] === 0 ? 3.4 : 2.2) * dt; vel[j] *= drag; vel[j + 2] *= drag; P[j] += vel[j] * dt; P[j + 1] += vel[j + 1] * dt; P[j + 2] += vel[j + 2] * dt; }
    fill(); made.m.visible = any;
  }
  // a puff: n flames, sparks or smoke from one place
  function puff(x, y, z, n, o = {}) { build(); const { size = .4, speed = 2.4, up = 2, sec = .6, kind = 0, wide = .4 } = o, calm = kind === 0 ? .72 : 1; for (let i = 0; i < n; i++) { const g = Math.random() * 6.283, v = speed * (.4 + Math.random() * .8) * calm; born(x + R(wide), y + R(wide * .6), z + R(wide), size, Math.sin(g) * v, up * (.5 + Math.random()) * calm, Math.cos(g) * v, sec, kind); } }
  // n flames that hold on to something for as long as they live: root(place, direction)
  function cling(n, size, sec, root, kind = 0) { build(); for (let i = 0; i < n; i++) born(0, -99, 0, size, 0, 1, 0, sec, kind, 2.3, root(i)); }
  // a ring of flames that leans outward: where something heavy came down
  function ring(x, z, r, n, size, sec) { const y = groundY(x, z) + .08; cling(n, size, sec, i => { const g = (i + Math.random() * .7) / n * 6.283, q = r * (.82 + Math.random() * .30), s = Math.sin(g), c = Math.cos(g); return (p, d) => { p.set(x + s * q, y, z + c * q); d.set(s * .75, 1, c * .75); return 1; }; }, 3); }
  // after his clip has moved him in this frame: the fire goes along at once, never a frame behind the blade
  function settle(e) { if (!made || !e?.g) return; e.g.updateMatrixWorld(true); for (let i = 0; i < N; i++) if (roots[i] && age[i] <= life[i]) hold(i); fill(); }
  function warm() { build(); const all = [made.m, made.blade, made.him]; for (const o of all) o.visible = true; for (const o of [made.blade, made.him]) o.position.set(0, -60, 0); born(0, -60, 0, .1, 0, 0, 0, 1); fill(); return () => { for (const o of all) o.visible = false; }; }
  function clear() { floors.length = 0; age.fill(9); roots.fill(null); was.on = false; if (made) { made.g.instanceCount = 0; made.blade.visible = made.him.visible = false; } }
  return { update, lay, puff, cling, ring, settle, warm, clear, floors, get parts() { return made; } };
}
// On top of the clip: the doors of the furnace stand open more with every phase, and the plate is not on his shoulder while it flies. Careful:
// three.js writes a bone only when its clip changes it: `base` = the bone as the clip left it, `mine` = what this function made of it.
const kept = new WeakMap(), add = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
export const pose = (doors, plate) => e => {
  const b = e.mdl?.body; if (!b) return; for (const [n, k] of [['doorL', 1], ['doorR', -1]]) { const o = b.getObjectByName(n); if (!o) continue; let m = kept.get(o); if (!m) kept.set(o, m = { base: o.quaternion.clone(), mine: new THREE.Quaternion(9, 9, 9, 9) }); if (!o.quaternion.equals(m.mine)) m.base.copy(o.quaternion);
    const has = 2 * Math.asin(Math.min(1, Math.abs(m.base.y))), want = doors() * Math.PI / 180; o.quaternion.copy(m.base); if (want > has) o.quaternion.multiply(add.setFromAxisAngle(UP, k * (want - has))); m.mine.copy(o.quaternion); }
  const p = b.getObjectByName('plate'); if (p) p.scale.setScalar(plate() ? 1 : .001);
};
