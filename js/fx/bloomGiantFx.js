// LOOKS that belong to the two giants of the Dandledown (js/boss/clockmane.js, js/boss/pickMeNot.js). Drawing only: nothing here hurts anybody.
// Everything is built once, when the giant appears, and only moved or hidden during the fight.
import * as T from 'three';
import { NEW } from '../data/newLooks.js';
import { softSeed, seedPaint } from './nearFoes.js';

const C = c => new T.Color(c);
let glowMap = null;
export const halo = () => glowMap ??= (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 1], [.12, .75], [.35, .28], [.7, .07], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); })();
export function light(scene, color) { const s = new T.Sprite(new T.SpriteMaterial({ map: halo(), color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); s.renderOrder = 6; scene.add(s); return s; }

// One tuft: a handful of dandelion seeds that fly together. Shape: brown pip, thin stalk, a star of down.
function tuftShape(n = 7) {
  const P = [], K = [], idx = [], add = (v, c) => { P.push(...v); K.push(c.r, c.g, c.b); return P.length / 3 - 1; }, white = C('#fffdf4'), warm = C('#ffe9b0'), pip = C('#8a4a22'), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), d = new T.Vector3(), v = new T.Vector3();
  for (let s = 0; s < n; s++) {
    const a = s * 2.4, h = s ? .35 + .5 * ((s * .37) % 1) : 1; d.set(Math.cos(a) * (1 - h), h, Math.sin(a) * (1 - h)).normalize(); q.setFromUnitVectors(up, d); const at = (x, y, z) => { v.set(x, y, z).applyQuaternion(q); return [v.x, v.y, v.z]; }, R = .42, y = .95;
    const c0 = add(at(0, y - .02, 0), warm); for (let i = 0; i < 9; i++) { const b = i / 9 * 6.283, w = .27; const l = add(at(Math.sin(b - w) * R * .6, y + .07, Math.cos(b - w) * R * .6), white), t = add(at(Math.sin(b) * R, y + .14, Math.cos(b) * R), white), r = add(at(Math.sin(b + w) * R * .6, y + .07, Math.cos(b + w) * R * .6), white); idx.push(c0, t, l, c0, r, t); }
    for (const [r0, r1, y0, y1, c] of [[.016, .016, .16, y, warm], [.05, .02, -.02, .2, pip]]) for (let i = 0; i < 3; i++) { const b = i / 3 * 6.283, e = (i + 1) / 3 * 6.283, p = [at(Math.sin(b) * r0, y0, Math.cos(b) * r0), at(Math.sin(e) * r0, y0, Math.cos(e) * r0), at(Math.sin(e) * r1, y1, Math.cos(e) * r1), at(Math.sin(b) * r1, y1, Math.cos(b) * r1)].map(o => add(o, c)); idx.push(p[0], p[1], p[2], p[0], p[2], p[3]); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(idx); return g;
}
// NEARFOES: the same handful out of the painted seeds of the small creatures: soft hairs in layers instead of cut paper. Brown pips stay what they were
function softTuft(n = 8) {
  const L = { pos: [], uv: [], col: [] }, q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), d = new T.Vector3(), v = new T.Vector3(), pip = [.30, .10, .04];
  for (let s = 0; s < n; s++) {
    const a = s * 2.4, h = s ? .30 + .55 * ((s * .37) % 1) : 1, long = .92 + .18 * ((s * .61) % 1); d.set(Math.cos(a) * (1 - h), h, Math.sin(a) * (1 - h)).normalize(); q.setFromUnitVectors(up, d); const at = (x, y, z) => { v.set(x, y, z).applyQuaternion(q); return [v.x, v.y, v.z]; };
    softSeed(L, at, { tall: 1.42 * long, wide: .37, r: .60, cup: .13, foot: [.86, .42, .16], hair: s % 3 ? [1, .95, .84] : [.96, .90, .98], shade: [.84, .70, .84] });
    for (let i = 0; i < 3; i++) { const b = i * 2.094, e = b + 2.094; for (const [x, y, z] of [[Math.sin(b) * .06, .12, Math.cos(b) * .06], [Math.sin(e) * .06, .12, Math.cos(e) * .06], [0, -.06, 0], [Math.sin(b) * .06, .12, Math.cos(b) * .06], [Math.sin(e) * .06, .12, Math.cos(e) * .06], [0, .26, 0]]) { L.pos.push(...at(x, y, z)); L.uv.push(536 / 1024, 728 / 1024); L.col.push(...pip); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L.pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(L.uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(L.col, 3)); return g;
}
export function createTufts(scene, [hx, hz], most = 13) {   // [hx, hz]: his home. A land with real heights lifts them all by the ground there
  const m = new T.InstancedMesh(NEW.nearFoes ? softTuft() : tuftShape(), NEW.nearFoes ? seedPaint('#f0e6d8') : new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false, color: '#f4f0e4' }), most), o = new T.Object3D(), live = []; m.frustumCulled = false; m.count = 1; o.scale.setScalar(.0001); o.updateMatrix(); m.setMatrixAt(0, o.matrix); m.position.set(hx, 0, hz); scene.add(m);
  // from [x,y,z] to [x,z] in `time` seconds, drifting up first · stay: seconds it stands in the ground afterwards
  return { live, add(from, to, time, { stay = .5, size = 1.6, rise = 4, land } = {}) { const t = { from, to, time, stay, size, rise, land, t: 0, spin: Math.random() * 6, down: false }; live.push(t); if (live.length > most) live.shift(); return t; },
    update(dt) {
      for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; s.t += dt; if (!s.down && s.t >= s.time) { s.down = true; s.land?.(s); } if (s.t > s.time + s.stay) live.splice(i, 1); }
      m.count = Math.max(1, live.length); if (!live.length) { o.scale.setScalar(.0001); o.updateMatrix(); m.setMatrixAt(0, o.matrix); }
      live.forEach((s, i) => { const k = Math.min(1, s.t / s.time), e = k * k * (3 - 2 * k), y = s.from[1] * (1 - k) ** 1.6 + Math.sin(k * Math.PI) * s.rise * (1 - .3 * k) + .1, sway = Math.sin(s.t * 3 + s.spin) * .35 * Math.sin(k * Math.PI), out = s.down ? Math.min(1, (s.time + s.stay - s.t) / .35) : Math.min(1, s.t * 5);
        o.position.set(s.from[0] + (s.to[0] - s.from[0]) * e + sway - m.position.x, y, s.from[2] + (s.to[1] - s.from[2]) * e + sway * .6 - m.position.z); o.rotation.set(sway * .8, s.spin + s.t * .9 * (s.down ? 0 : 1), sway * .5); o.scale.setScalar(Math.max(.0001, s.size * out)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.instanceMatrix.needsUpdate = true; },
    clear() { live.length = 0; }, dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose(); } };
}
// The dial: twelve strokes in a ring on the ground. `lit` of them burn, and a hand goes round while the hour strikes
export function createDial(scene, look, r = 9.5) {
  const u = { time: { value: 0 }, lit: { value: 0 }, a: { value: 0 }, hand: { value: -1 }, R: { value: r }, ink: { value: C(look.ink) }, dim: { value: C(look.dim) }, on: { value: C(look.lit) } }, R = r + 1.4;
  const m = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2, 24, 24).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float time,lit,a,hand,R;uniform vec3 ink,dim,on;
      void main(){float l=length(p),t=atan(p.x,-p.y)/6.28318;t=fract(t+1.);float h=t*12.,i=floor(h+.5),d=(h-i)*6.28318/12.*l;i=i<.5?12.:i;      // twelve o'clock is away from you, one is to its right
        float big=mod(i,3.)<.5?1.:0.,w=mix(.17,.30,big),in_=R-mix(1.1,1.7,big);float k=min(w-abs(d)*(1.+.25*(R-l)),min(l-in_,R-l));float ring=.07-abs(l-R-.55);
        float o=lit>=i-.01?1.:0.,pop=o*smoothstep(1.2,0.,lit-i)*.5;float s=smoothstep(.0,.07,k),bed=smoothstep(-.14,.0,k),rs=smoothstep(0.,.05,ring),rb=smoothstep(-.10,.0,ring);
        vec3 c=mix(ink,mix(dim,on,o),max(s,rs*.9));float al=max(bed*.62,max(s*mix(.42,.95,o),max(rb*.35,rs*.45)));
        if(hand>=0.){float ht=fract(t-hand+.5)-.5,x=abs(ht)*6.28318*l,hk=min(mix(.42,.05,l/R)-x,min(l-.9,R-.4-l));float hs=smoothstep(0.,.08,hk),hb=smoothstep(-.18,.0,hk),tr=smoothstep(-.12,0.,ht)*step(ht,0.)*step(l,R)*step(.9,l)*.30;c=mix(mix(c,on,tr*(1.-s)),mix(ink,on,hs),hb);al=max(max(al,tr),hb*.95);}
        c+=pop*vec3(.35,.3,.15);if(al*a<.01)discard;gl_FragColor=vec4(c,al*a);}` })); m.renderOrder = 1; m.frustumCulled = false; m.userData.painted = true; scene.add(m);
  let to = 0, first = 4;   // first: drawn (as nothing) in the pictures in which he appears, so its paint is ready long before it is needed
  return { mesh: m, at(x, z) { m.position.set(x, .07, z); }, show(on) { to = on ? 1 : 0; }, count(n) { u.lit.value = n; }, hand(k) { u.hand.value = k; }, get shown() { return to > 0; },
    update(dt) { u.time.value += dt; u.a.value += (to - u.a.value) * Math.min(1, dt * 3); m.visible = u.a.value > .01 || to > 0 || first-- > 0; }, dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
// Thorns that come up out of the ground, one after another
export function createThorns(scene, colors, [hx, hz], most = 150) {
  const g = new T.ConeGeometry(.34, 1.9, 6, 4), P = g.attributes.position, K = new Float32Array(P.count * 3), [lo, mid, hi] = colors.map(C), c = new T.Color(); g.translate(0, .8, 0);
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 1.75; P.setX(i, P.getX(i) + y * y * .42); y < .5 ? c.lerpColors(lo, mid, Math.max(0, y * 2)) : c.lerpColors(mid, hi, y * 2 - 1); K.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(K, 3)); g.computeVertexNormals();
  const m = new T.InstancedMesh(g, new T.MeshToonMaterial({ vertexColors: true }), most), o = new T.Object3D(), live = []; m.frustumCulled = false; m.castShadow = true; m.count = 1; m.position.set(hx, 0, hz); scene.add(m); o.scale.setScalar(.0001); o.updateMatrix(); m.setMatrixAt(0, o.matrix);
  return { live, add(x, z, wait, stay = .7, size = 1) { if (live.length < most) live.push({ x, z, t: -wait, stay, size: size * (.75 + Math.random() * .5), r: Math.random() * 6.28, tilt: (Math.random() - .5) * .5 }); },
    update(dt, up) { for (let i = live.length - 1; i >= 0; i--) { const s = live[i], was = s.t; s.t += dt; if (was < 0 && s.t >= 0) up?.(s); if (s.t > s.stay + .35) live.splice(i, 1); }
      m.count = Math.max(1, live.length); if (!live.length) { o.scale.setScalar(.0001); o.updateMatrix(); m.setMatrixAt(0, o.matrix); }
      live.forEach((s, i) => { const k = s.t < 0 ? 0 : s.t < .10 ? s.t / .10 * 1.15 : s.t < .18 ? 1.15 - (s.t - .10) / .08 * .15 : s.t > s.stay ? Math.max(0, 1 - (s.t - s.stay) / .35) : 1; o.position.set(s.x - m.position.x, 0, s.z - m.position.z); o.rotation.set(s.tilt, s.r, s.tilt * .6); o.scale.set(s.size, Math.max(.0001, s.size * k), s.size); if (k <= 0) o.scale.setScalar(.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.instanceMatrix.needsUpdate = true; },
    clear() { live.length = 0; }, dispose() { m.removeFromParent(); g.dispose(); m.material.dispose(); m.dispose(); } };
}
// Black pollen in the eyes: the edges of the picture go dark. A page element, so it costs the picture nothing
export function createDim() {
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;background:radial-gradient(ellipse at 50% 52%,rgba(20,4,14,0) 24%,rgba(16,3,12,.62) 66%,rgba(8,1,6,.92) 100%)'; document.body.append(d); let a = 0, to = 0;
  return { to(v) { to = v; }, update(dt) { a += (to - a) * Math.min(1, dt * 1.8); d.style.opacity = a < .004 ? 0 : a.toFixed(3); }, get now() { return a; }, dispose() { d.remove(); } };
}
// Under the feet of the hero for a moment, too small to see: every paint of the fight is drawn once, so none is built in the middle of it
export function warmPaints(G, hero, kinds = ['chip', 'drop', 'dust', 'leaf', 'wisp']) {
  const { marks, bits, shocks, pools } = G, x = hero.x, z = hero.z; marks.add({ shape: 'circle', x, z, r: .02, wind: .12 }); shocks.add(x, z, .001, .002, .1, '#ffffff', .01); const p = pools.add(x, z, .001, .1); p.pop = .1;
  for (const k of kinds) bits.spray(k, x, .05, z, 1, '#ffffff', { size: .0005, speed: 0, up: 0, pull: 0, life: .15, spread: 0 });
}
