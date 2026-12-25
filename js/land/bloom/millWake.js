// THE MOMENT THE WINDMILL WAKES UP. The brake lets go, the shutters open one after the other like eyes, birds leave, the vines tear, the wheel
// moves a little and falls back. Then the wind comes in from the clouds and the eight sails open one by one, like a dandelion in the morning.
// Times and pictures: WAKE in js/data/land/bloomMill.js. Any key or click after the first second goes straight to the end.
import * as THREE from 'three';
import { audioContext, softOut } from '../../audio.js';
import { pot, stream } from './flora.js';
import { note, puff } from './sounds.js';
import { WAKE as W, MILL_LOOK as K, MILL_TURN as TURN, MILL_WORDS as WORDS } from '../../data/land/bloomMill.js';

const S = Math.sin, C = Math.cos, TAU = Math.PI * 2, sat = v => Math.min(1, Math.max(0, v)), ease = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, over = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
export function createWake(mill, own) {
  const { land, H, root, env, lift } = own, { X, Y, Z } = mill, r = stream(77); let t = -1, done = new Set(), base = 0, shot = 0, v = 0;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), col = new THREE.Color(), B = mill.BIG, HUB = () => mill.info.hub.map(v => v * B);
  const flat = (geo, n, name) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, vertexColors: true }), n); m.frustumCulled = false; m.userData.painted = true; m.name = 'mill:' + name; for (let i = 0; i < n; i++) { m.setMatrixAt(i, M4.makeScale(0, 0, 0)); m.setColorAt(i, col.set('#fff')); } root.add(m); return m; };
  const white = new THREE.Color('#ffffff'), leafGeo = (() => { const b = pot(), g = new THREE.Color('#b8b8b8'), a = [b.v(0, 0, -.5, g), b.v(.24, .06, 0, white), b.v(0, 0, .55, white), b.v(-.24, .06, 0, g), b.v(0, -.05, 0, white)]; b.idx.push(a[0], a[1], a[4], a[1], a[2], a[4], a[2], a[3], a[4], a[3], a[0], a[4]); return b.done(); })();
  // birds: two wings on a small body
  const birdGeo = (() => { const b = pot(), w = new THREE.Color(K.birds[0]), d = new THREE.Color(K.birds[1]), a = [b.v(0, 0, .42, d), b.v(0, .03, -.12, w), b.v(.75, 0, -.28, d), b.v(-.75, 0, -.28, d), b.v(0, 0, -.5, d), b.v(.16, .02, .1, w), b.v(-.16, .02, .1, w)]; b.idx.push(a[0], a[5], a[1], a[0], a[1], a[6], a[5], a[2], a[1], a[6], a[1], a[3], a[1], a[4], a[0]); return b.done(); })();
  const N = 260, bits = flat(leafGeo, N, 'bits'), bit = Array.from({ length: N }, () => ({ k: 9 })), BN = 22, birds = flat(birdGeo, BN, 'birds'), bird = Array.from({ length: BN }, (_, i) => ({ i, a: r() * TAU, d: 2 + r() * 11, s: .75 + r() * .5, late: r() * .9 })); let next = 0;
  // long soft lines of wind, drawn like a brush would
  const GN = 26, gust = (() => { const g = new THREE.InstancedBufferGeometry(), pos = [], idx = [], n = 40; for (let i = 0; i <= n; i++) pos.push(i / n, -1, 0, i / n, 1, 0); for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const s = new Float32Array(GN * 4); for (let i = 0; i < GN * 4; i++) s[i] = r(); g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = GN;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, much: { value: 0 }, c: { value: new THREE.Color(K.gust) } },
      vertexShader: `attribute vec4 seed; uniform float t,much; varying vec2 u; varying float k; void main(){ float life=fract(t*(.10+.05*seed.w)+seed.x),s=life*1.5-.25+position.x*.20; vec3 p=vec3(mix(-34.,34.,seed.y)+7.*sin(s*3.+seed.w*6.),2.5+27.*seed.z*seed.z+2.4*sin(s*7.+seed.y*9.),mix(52.,-46.,s)); float curl=smoothstep(.62,.80,position.x)*step(.55,seed.w); p.y+=curl*2.2*sin(position.x*20.); p.z-=curl*1.6*(1.-cos(position.x*20.));
        vec4 v=modelViewMatrix*vec4(p,1.); float w=.05+.07*seed.w; v.y+=position.y*w*sin(3.1416*position.x); u=vec2(position.x,position.y); k=much*smoothstep(0.,.12,life)*smoothstep(1.,.8,life); gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 u; varying float k; uniform vec3 c; void main(){ float a=k*sin(3.1416*u.x)*smoothstep(1.,.4,abs(u.y)); if(a<.01) discard; gl_FragColor=vec4(c,a*.62);\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 8; m.userData.painted = true; m.position.set(X, Y, Z); m.scale.setScalar(B); m.name = 'mill:gust'; root.add(m); return m; })();
  // seeds that rise out of the whole land when the wind has reached it
  const RN = 420, rise = (() => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = new Float32Array(RN * 4); for (let i = 0; i < RN; i++) { const a = r() * TAU, d = 9 + 78 * Math.sqrt(r()), x = X + S(a) * d, z = Z + C(a) * d; at.set([x, H.groundAt(x, z), z, r()], i * 4); } g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4)); g.instanceCount = RN;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { k: { value: -1 }, c: { value: new THREE.Vector2(X, Z) } },
      vertexShader: `attribute vec4 at; uniform float k; uniform vec2 c; varying vec2 u; varying float o; void main(){ float d=distance(at.xz,c),q=k-d*.035-at.w*.9; vec3 p=at.xyz; p.y+=.4+max(0.,q)*(2.1+1.8*at.w); p.x+=sin(q*1.3+at.w*40.)*.9; p.z-=max(0.,q)*max(0.,q)*.55; vec4 v=modelViewMatrix*vec4(p,1.); float s=.55+.75*at.w*at.w,r=sin(q*1.1+at.w*30.)*.5; vec2 a=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy; v.xy+=a*s; u=position.xy*2.; o=smoothstep(0.,.35,q)*smoothstep(7.,4.6,q); gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 u; varying float o; void main(){ if(o<.01) discard; vec2 p=u-vec2(0.,.15); float d=length(p),a=atan(p.x,p.y); float f=smoothstep(.62,.95,cos(a*11.)*.5+.5)*smoothstep(.80,.55,d)*smoothstep(-.45,.1,p.y); f=max(f,smoothstep(.12,.03,abs(d-.70))*smoothstep(.25,.8,cos(a*11.)*.5+.5)*smoothstep(-.3,.1,p.y)); f=max(f,.55*smoothstep(.75,.0,d)*smoothstep(-.4,.2,p.y)); float seed=smoothstep(.15,.09,length((u+vec2(0.,.72))*vec2(1.6,.8))); f=max(f,max(seed,smoothstep(.06,.02,abs(u.x))*step(u.y,.15)*step(-.7,u.y)*.8)); vec3 c=mix(vec3(1.,.985,.92),vec3(.85,.52,.18),seed); gl_FragColor=vec4(c,f*o);\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 7; m.userData.painted = true; m.name = 'mill:rise'; root.add(m); return m; })();

  // ---------- sounds: wood that gives way, cloth, and a chord that grows with every sail ----------
  function creak(k = 1, dur = .9, f0 = 95) { const ctx = audioContext(), o = softOut(); if (!ctx || !o) return; const n = ctx.currentTime, w = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(); w.type = 'sawtooth'; w.frequency.setValueAtTime(f0, n); for (let i = 1; i <= 7; i++) w.frequency.linearRampToValueAtTime(f0 * (.8 + .5 * Math.random() + i * .04), n + dur * i / 7); b.type = 'bandpass'; b.frequency.value = 620; b.Q.value = 5; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.20 * k, n + .06); g.gain.setValueAtTime(.16 * k, n + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, n + dur); w.connect(b).connect(g).connect(o); w.start(n); w.stop(n + dur + .05); }
  const thud = (k = 1) => { note(64, { dur: .5, peak: .34 * k, type: 'triangle', slide: .55 }); puff({ dur: .35, peak: .26 * k, from: 420, to: 90 }); };
  const crack = d => { puff({ dur: .09, peak: .30, from: 2600, to: 700, delay: d }); note(180, { dur: .10, peak: .12, type: 'square', delay: d, slide: .5 }); };
  const flap = i => { puff({ dur: .42, peak: .34, from: 260, to: 1300 }); puff({ dur: .16, peak: .24, from: 900, to: 300, delay: .20 }); const f = [262, 330, 392, 494, 523, 659, 784, 1047][i]; note(f, { dur: 2.6, peak: .13, delay: .12, soft: .03 }); note(f / 2, { dur: 2.2, peak: .08, delay: .12, soft: .05 }); };
  // ---------- small things that fly ----------
  function spill(n, at, { pal = K.leaves, up = 2, wide = 1.4, size = 1, wind = 0 } = {}) { for (let i = 0; i < n; i++) { const b = bit[next = (next + 1) % N]; Object.assign(b, { k: 0, life: 1.7 + r() * 1.6, x: at[0] + (r() - .5) * wide, y: at[1] + (r() - .5) * wide, z: at[2] + (r() - .5) * wide, vx: (r() - .5) * 4, vy: up * (.3 + r()), vz: (r() - .3) * 3.4, s: size * (.45 + r() * .6), a: r() * TAU, wind }); bits.setColorAt(next, col.set(pal[r() * pal.length | 0])); } bits.instanceColor.needsUpdate = true; }
  const world = (d, k) => { const a = k / 8 * TAU + mill.state.angle, h = HUB(); d *= B; return [X + h[0] + S(a) * d, Y + h[1] + C(a) * d, Z + h[2] + .6]; };   // a place on sail k, d meters from the middle
  const once = (id, at, fn) => { if (t >= at && !done.has(id)) { done.add(id); fn(); } };
  const skip = e => { if (t > 1 && t < W.end - 1.2 && !e.repeat) { if (e.type === 'keydown' && /^(F\d+|Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return; finish(true); } };
  const listen = on => { for (const k of ['keydown', 'pointerdown']) (on ? addEventListener : removeEventListener)(k, skip, true); };
  function start() { if (t >= 0 || mill.state.awake) return; t = 0; done = new Set(); base = mill.state.angle; shot = 0; v = 0; listen(true); }
  function finish(cut) {
    listen(false); t = -1; const s = mill.state; s.awake = true; s.speed = Math.max(s.speed, TURN.speed); mill.lids(1); mill.light(1); mill.vines(-.2); mill.brake(1); mill.fill(1); for (let i = 0; i < 8; i++) mill.sail(i, 1); gust.material.uniforms.much.value = .5;
    const h = env.hero(); if (h) { (h.bloom ??= {}).mill = 1; env.save(); } env.st.frozen = 0; env.st.invuln = .6; own.views.look(null, { seconds: cut ? .5 : 1.7 }); if (cut || !done.has('title')) env.banner(WORDS.awake);
  }
  let ph = 0;
  return {
    start, creak, playing: () => t >= 0, stop() { if (t >= 0) finish(true); },
    update(dt, now, p) {
      if (t < 0) return; t += dt; const s = mill.state; env.st.frozen = .25; env.st.invuln = Math.max(env.st.invuln || 0, 1);
      while (shot < W.shots.length && t >= W.shots[shot].t) { const q = W.shots[shot++], f = a => [X + a[0] * B, Y + a[1] * B, Z + a[2] * B]; own.views.look({ from: f(q.from), to: f(q.to), seconds: q.seconds }); }
      // the brake
      mill.brake(ease(sat((t - W.pull) / .9)) + .06 * S(t * 30) * sat(1 - Math.abs(t - W.thud) * 3)); once('pull', W.pull, () => creak(1, 1.0, 80)); once('thud', W.thud, () => { thud(1.2); env.shake(.35); spill(26, [X + 5 * B, Y + 6.6 * B, Z + 5 * B], { pal: [K.dust], up: -.6, wide: 7, size: .5 }); });
      // the eyes: one opens a little and shuts again, then both
      const [a, b, c] = W.lids; mill.lids(Math.max(.34 * S(Math.PI * sat((t - a) / .55)), over(sat((t - c) / .5))), 0); mill.lids(Math.max(.22 * S(Math.PI * sat((t - b) / .5)), over(sat((t - c - .22) / .5))), 1); mill.light(sat((t - a) / .3) * (.35 + .2 * S(t * 21) * (t < c ? 1 : 0)) + .65 * sat((t - c) / .6));
      once('lid1', a, () => { creak(.4, .4, 210); note(196, { dur: 1.2, peak: .09, soft: .05 }); }); once('lid2', c, () => { creak(.4, .35, 240); note(294, { dur: 1.8, peak: .11, soft: .05 }); note(440, { dur: 1.8, peak: .07, delay: .22, soft: .05 }); });
      once('birds', W.birds, () => { for (let i = 0; i < 9; i++) puff({ dur: .09, peak: .12, from: 1500, to: 800, delay: i * .07 + r() * .04 }); for (let i = 0; i < 5; i++) note(2100 + r() * 900, { dur: .10, peak: .05, delay: .15 + i * .13, slide: 1.35 }); });
      // the wheel: it strains against the vines, breaks loose, falls back, waits. Then the wind has it
      if (t < W.turn) { const q = t < W.strain ? 0 : t < W.snap ? .035 * ease(sat((t - W.strain) / (W.snap - W.strain))) * (1 + .5 * S(t * 26)) : t < W.back ? .035 + .30 * out(sat((t - W.snap) / .75)) : .335 * (.5 + .5 * C(Math.PI * sat((t - W.back) / .85))) * (1 - 0) ; s.angle = base + q; s.speed = 0; }
      else { v = Math.min(1, (t - W.turn) / 5); s.speed = TURN.speed * 1.75 * ease(v); s.angle += s.speed * dt; }
      once('strain', W.strain, () => { creak(1, 1.3, 70); env.shake(.12); }); once('snap', W.snap, () => { for (let i = 0; i < 7; i++) crack(i * .085 + r() * .04); thud(.8); env.shake(.4); for (const [k, d] of [[3, 10], [4, 13], [5, 11], [4, 8], [3, 6]]) spill(16, world(d, k), { wide: 2.4 }); for (let i = 0; i < 5; i++) spill(9, [X + S(i * 1.3 - 2.6) * 5 * B, Y + (4 + i * 2.4) * B, Z + 4.4 * B], { wide: 2 }); });
      mill.vines(t < W.snap ? 1 : 1 - 1.2 * ease(sat((t - W.snap) / 2.3)));
      once('back', W.back + .35, () => { creak(.7, .8, 60); });
      once('wind', W.wind, () => { puff({ dur: 5.5, peak: .30, from: 170, to: 720 }); puff({ dur: 3.0, peak: .18, from: 500, to: 1600, delay: .5 }); });
      const windy = ease(sat((t - W.wind) / 1.6)); gust.material.uniforms.much.value = windy * (1 - .5 * sat((t - W.sweep - 2) / 2)); 
      if (t > W.wind && t < W.sweep + 2) { ph += dt * 26; while (ph > 1) { ph--; spill(1, [X + (r() - .5) * 60, Y + 3 + 32 * r(), Z + 26 + 16 * r()], { pal: K.petals, up: 1, wide: 2, size: .8, wind: 1 }); } }
      // the sails open, from the one on top around the wheel
      for (let i = 0; i < 8; i++) { const at = W.bloom + i * W.each; mill.sail(i, t < at ? 0 : over(sat((t - at) / .62))); once('sail' + i, at, () => { flap(i); spill(14, world(9, i), { pal: K.petals, up: 2.4, wide: 5, size: .9, wind: .6 }); env.shake(.06); }); } mill.fill(sat((t - W.bloom) / 4) * (1 + .35 * S(t * 1.9)));
      rise.material.uniforms.k.value = t - W.sweep + .9; once('sweep', W.sweep, () => { for (const [f, d] of [[131, 0], [196, .05], [262, .1], [392, .18], [523, .28], [659, .4], [1047, .6]]) note(f, { dur: 5, peak: .10, delay: d, soft: .5 }); }); once('title', W.title, () => env.banner(WORDS.awake));
      if (t >= W.end) finish(false);
    },
    frame(cam, dt, now) {
      gust.material.uniforms.t.value = now; gust.visible = gust.material.uniforms.much.value > .01; rise.visible = rise.material.uniforms.k.value > 0 && rise.material.uniforms.k.value < 13; if (t < 0 && rise.visible) rise.material.uniforms.k.value += dt;
      let any = false; for (let i = 0; i < N; i++) { const b = bit[i]; if (b.k > (b.life || 0)) continue; any = true; b.k += dt; b.vy -= dt * (b.wind ? .5 : 3.2); b.vx *= 1 - dt * .9; b.vy *= 1 - dt * .7; b.vz += (b.wind ? -11 * b.wind : 0) * dt; b.x += b.vx * dt + S(b.k * 3 + b.a) * dt * .9; b.y += b.vy * dt; b.z += b.vz * dt; const k = b.k / b.life, z = b.k > b.life ? 0 : b.s * sat(k * 8) * sat((1 - k) * 4); bits.setMatrixAt(i, M4.compose(P.set(b.x, b.y, b.z), Q.setFromEuler(E.set(b.a + b.k * 2.4, b.a * 2 + b.k * 1.7, S(b.k * 4 + b.a))), Sc.setScalar(z))); } if (any) bits.instanceMatrix.needsUpdate = true; bits.visible = any;
      // the birds sleep on the wheel until it moves
      const h = mill.info && HUB(); if (!h) return; const off = t < 0 ? (mill.state.awake ? 99 : 0) : Math.max(0, t - W.birds); birds.visible = off < 9; if (birds.visible) { for (const b of bird) { const k = b.i % 8, q = Math.max(0, off - b.late), a = k / 8 * TAU + mill.state.angle, side = b.i % 2 ? 1 : -1, d = (4 + b.d * .85) * B, up = Math.abs(S(a)) * .35 + .2; let x = h[0] + S(a) * d, y = h[1] + C(a) * d + up, z = h[2] + .1; const fly = q > 0; if (fly) { x += side * q * (3.4 + b.s * 2) + S(q * 2 + b.a) * 1.2; y += q * (3.2 - q * .12) + S(q * 3 + b.a) * .5; z += q * (1 + b.s * 3) * (b.i % 3 ? 1 : -1); } const yaw = fly ? Math.atan2(side * 4, (b.i % 3 ? 3 : -3)) : side * 1.2 + b.a; birds.setMatrixAt(b.i, M4.compose(P.set(X + x, Y + y, Z + z), Q.setFromEuler(E.set(fly ? -.3 : 0, yaw, 0)), Sc.set(fly ? b.s * (.55 + .5 * Math.abs(S(q * 17 + b.a))) : b.s * .28, b.s, b.s * .9))); } birds.instanceMatrix.needsUpdate = true; }
    },
  };
}
