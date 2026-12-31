// THE SOUL BOARD, everything that is drawn: the water, the souls on it, the threads, the camera. It is told what to show and keeps no rules.
//   const view = await createScene({ canvas, souls })      all pictures and programs are ready when it comes back (behind the loading screen)
//   view.show(state)            who is there, how clear, who comes along
//   view.look({ id, close, all }), view.frame(dt), view.size(w, h, dpr), view.pick(x, y), view.place(id) -> on the screen
import * as T from 'three';
import { DROP_PICTURE, FLAMES, FLAME_PICTURE, RAMP_AT } from '../data/soulBoard.js';
import { BODY_FRAG, BODY_VERT, DOT_FRAG, DOT_VERT, FLAME_FRAG, FLAME_VERT, POOL_FRAG, POOL_VERT, RINGS, SCREEN_VERT, THREAD_FRAG, THREAD_VERT, WATER_FRAG } from './shaders.js';
import { countOf } from './rules.js';

export const FLOAT = 1.02, RING = 1.9, TALL = 2.12;          // how high a flame hangs over the water, how big its picture is (the ring is half of that), how tall a body is
const FOV = 30, NAMES = Object.keys(FLAMES), CLEAR = [0, .46, .78, 1], DEEP = [.34, .27, .20, .12];          // by filled spots: how clear a person is, how deep under the water
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const shown = hex => { const c = new T.Color(hex); return new T.Vector3(...c.clone().convertLinearToSRGB().toArray()); };

function ramps() {
  const n = 64, d = new Uint8Array(n * NAMES.length * 4); NAMES.forEach((name, y) => { const r = FLAMES[name].ramp.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    for (let x = 0; x < n; x++) { const v = x / (n - 1); let i = 1; while (i < RAMP_AT.length - 1 && v > RAMP_AT[i]) i++; const k = (v - RAMP_AT[i - 1]) / (RAMP_AT[i] - RAMP_AT[i - 1]), o = (y * n + x) * 4; for (let c = 0; c < 3; c++) d[o + c] = r[i - 1][c] + (r[i][c] - r[i - 1][c]) * k; d[o + 3] = 255; } });
  const t = new T.DataTexture(d, n, NAMES.length); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

export async function createScene({ canvas, souls, base = '', high = false }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.NoToneMapping; r.setClearColor(0x02060b, 1);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 16 / 9, .1, 400), tl = new T.TextureLoader(), pic = async (u, srgb, pre) => { const t = await tl.loadAsync(base + u); t.premultiplyAlpha = !!pre; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 4; return t; };
  const uTime = { value: 0 }, uRing = { value: Array.from({ length: RINGS }, () => new T.Vector4(0, 0, 0, 0)) }, uEye = { value: V() }, shared = { uTime, uRing, uEye, uCalm: { value: 1 } };
  const [flameTex, dropTex] = await Promise.all([pic(FLAME_PICTURE), pic(DROP_PICTURE)]); flameTex.anisotropy = 1; const ramp = ramps();

  // ---------- night and water ----------
  const W = { ...shared, uUnProj: { value: new T.Matrix4() }, uCamW: { value: new T.Matrix4() }, uNight: { value: 1 }, uPx: { value: .001 }, uStarA: { value: V() }, uStarB: { value: V() }, uStarC: { value: V(1, 1, 1) }, uStarK: { value: 0 } };
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const water = new T.Mesh(tri, new T.ShaderMaterial({ uniforms: W, vertexShader: SCREEN_VERT, fragmentShader: WATER_FRAG, depthTest: false, depthWrite: false })); water.frustumCulled = false; water.renderOrder = -10; scene.add(water);

  // ---------- souls ----------
  const flat = new T.PlaneGeometry(1, 1), disc = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), list = new Map();
  const add = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor };
  const over = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
  async function make(s, i) {
    const [face, body, bump] = await Promise.all([pic(s.face, true), pic(s.body, true, true), pic(s.bump)]), F = FLAMES[s.color], col = new T.Color(F.glow), glow = shown(F.glow), g = new T.Group(), im = body.image, tall = TALL * (s.size || 1), wide = tall * im.width / im.height;
    g.position.set(s.at[0], 0, s.at[1]);
    const mb = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: BODY_VERT, fragmentShader: BODY_FRAG, uniforms: { ...shared, uMap: { value: body }, uBump: { value: bump }, uCol: { value: col }, uSize: { value: new T.Vector2(wide, tall) }, uClear: { value: 0 }, uNext: { value: 0 }, uFront: { value: 2 }, uSee: { value: 1 }, uFlame: { value: FLOAT }, uTop: { value: 0 }, uLod: { value: 0 } } });
    const mp = new T.ShaderMaterial({ ...add, vertexShader: POOL_VERT, fragmentShader: POOL_FRAG, uniforms: { ...shared, uCol: { value: glow }, uOn: { value: 1 }, uSeed: { value: (i * .37) % 1 }, uR: { value: 1.7 } } });
    const mf = new T.ShaderMaterial({ ...over, vertexShader: FLAME_VERT, fragmentShader: FLAME_FRAG, uniforms: { uTime, uFlame: { value: flameTex }, uFace: { value: face }, uRamp: { value: ramp }, uRow: { value: (NAMES.indexOf(s.color) + .5) / NAMES.length }, uTall: { value: 0 }, uLit: { value: 1 }, uHot: { value: 0 }, uDim: { value: 1 }, uGone: { value: 1 }, uSeed: { value: (i * .618) % 1 }, uPop: { value: .012 }, uShown: { value: 1 }, uCol: { value: col } } });
    const B = new T.Mesh(flat, mb), P = new T.Mesh(disc, mp), A = new T.Mesh(flat, mf); B.scale.set(wide, tall, 1); P.position.y = .001; g.add(B, P, A); g.visible = false; for (const m of [B, P, A]) m.frustumCulled = false; scene.add(g);
    list.set(s.id, { s, g, B, P, A, mb, mp, mf, tall, wide, x: s.at[0], z: s.at[1], on: false, lit: 1, face: 1, deep: DEEP[0], clear: 0, front: 2, next: 0, hot: 0, size: 1, dim: 1, see: 1, up: 0, raise: 0, full: 0, chosen: false, held: null });
  }
  await Promise.all(souls.map(make));
  { let i = 0; for (const o of [...list.values()].sort((a, b) => a.z - b.z)) { o.B.renderOrder = 1; o.P.renderOrder = 2; o.A.renderOrder = 20 + i++; } }

  // ---------- threads ----------
  const threads = []; const N = 36;
  for (const a of souls) for (const bid in a.with || {}) { const b = souls.find(s => s.id === bid); if (!b) continue;
    const geo = new T.BufferGeometry(), pos = [], next = [], side = [], q = [], idx = [], p0 = V(a.at[0], FLOAT - .1, a.at[1]), p1 = V(b.at[0], FLOAT - .1, b.at[1]), len = p0.distanceTo(p1), at = t => { const p = p0.clone().lerp(p1, t); p.y -= Math.sin(t * Math.PI) * len * .13; return p; };
    for (let i = 0; i <= N; i++) { const t = i / N, p = at(t), n = at(t + .01); for (const k of [-1, 1]) { pos.push(p.x, p.y, p.z); next.push(n.x, n.y, n.z); side.push(k); q.push(t); } if (i < N) { const o = i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('next', new T.Float32BufferAttribute(next, 3)); geo.setAttribute('side', new T.Float32BufferAttribute(side, 1)); geo.setAttribute('s', new T.Float32BufferAttribute(q, 1)); geo.setIndex(idx);
    const u = { uTime, uA: { value: shown(FLAMES[a.color].glow) }, uB: { value: shown(FLAMES[b.color].glow) }, uGrow: { value: 1 }, uOn: { value: 0 }, uKeep: { value: 0 }, uLen: { value: len }, uSeed: { value: threads.length * .29 % 1 }, uAspect: { value: 1.78 } }, mk = (flip, see) => { const m = new T.Mesh(geo, new T.ShaderMaterial({ ...add, side: T.DoubleSide, vertexShader: THREAD_VERT, fragmentShader: THREAD_FRAG, uniforms: { ...u, uFlip: { value: flip }, uSee: { value: see }, uWide: { value: .030 } } })); m.frustumCulled = false; m.renderOrder = flip > 0 ? 10 : 0; m.visible = false; scene.add(m); return m; };
    threads.push({ a: a.id, b: b.id, u, up: mk(1, 1), low: mk(-1, .30), grow: 1, on: 0, see: 1, wait: false, at }); }

  // ---------- sparks and drops: one cloud, always the same size ----------
  const MAX = 520, dots = [], cloudOf = order => { const D = { p: new Float32Array(MAX * 3), s: new Float32Array(MAX), k: new Float32Array(MAX), c: new Float32Array(MAX * 4) }, dg = new T.BufferGeometry();
  dg.setAttribute('position', new T.BufferAttribute(D.p, 3)); dg.setAttribute('size', new T.BufferAttribute(D.s, 1)); dg.setAttribute('kind', new T.BufferAttribute(D.k, 1)); dg.setAttribute('tint', new T.BufferAttribute(D.c, 4));
  const dm = new T.ShaderMaterial({ ...over, vertexShader: DOT_VERT, fragmentShader: DOT_FRAG, uniforms: { uScale: { value: 1000 }, uDrop: { value: dropTex } } }), cloud = new T.Points(dg, dm); cloud.frustumCulled = false; cloud.renderOrder = order; scene.add(cloud); return { D, dg, dm }; }, sparks = cloudOf(15), drops = cloudOf(400);
  const dot = o => { if (dots.length < MAX) dots.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 1, t: 0, size: .1, kind: 0, c: [1, 1, 1], a: 1, ...o }); return dots[dots.length - 1]; };

  // ---------- camera: `now` runs after `want` ----------
  const now = { x: 0, z: 0, y: 0, d: 9, p: .16, ox: 0 }, want = { ...now }; let size = [16, 9], first = true, mode = { id: null, close: false, zoom: 0 }, nudge = 0, night = 1, wantNight = 1, soft = 3.2, still = 0, drip = .2;
  const live = () => [...list.values()].filter(o => o.on);
  function pose(c) { const y = c.y + Math.sin(c.p) * c.d; cam.position.set(c.x, y, c.z + Math.cos(c.p) * c.d); cam.rotation.set(-c.p, 0, 0); cam.updateMatrixWorld(); }
  const tmp = V(), project = (x, y, z) => { tmp.set(x, y, z).project(cam); return [tmp.x, tmp.y]; };
  // The whole web in one picture: flat over the water while there are few, from above when there are many.
  function overall() {
    const l = live(); if (!l.length) return { x: 0, z: 0, y: 0, d: 10, p: .16, ox: 0 }; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const o of l) { x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); }
    // how steep one looks down: just enough that nobody stands in front of anybody else
    let need = 0; for (const a of l) for (const b of l) { const dz = b.z - a.z; if (dz > .4) need = Math.max(need, Math.min(.86, 2.12 / dz) * (1 - T.MathUtils.smoothstep(Math.abs(a.x - b.x), 1.5, 2.3))); }
    const pitch = Math.max(.15, Math.asin(need)), k = T.MathUtils.smoothstep(pitch, .15, .75), c = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: T.MathUtils.lerp(-.12, .55, k), d: 9, p: pitch, ox: 0 }, was = { p: cam.position.clone(), r: cam.rotation.clone() };
    cam.clearViewOffset(); cam.updateProjectionMatrix(); const A = size[0] / size[1], TOP = high ? .66 : .80/* high: the Bag's row of pages stands over it */, LOW = -.72, side = Math.tan(FOV / 2 * Math.PI / 180);
    // how much of the picture somebody takes: the flame above, below it the name, the drops and the hand; seen across the water, also half the person
    const reach = o => { const [x, y] = project(o.x, FLOAT, o.z), w = project(o.x + RING * (.5 + .09 * k), FLOAT, o.z)[0] - x, body = project(o.x, -1.85, o.z)[1]; return { x: Math.abs(x) + w, hi: y + w * A * 1.18, lo: Math.min(y - w * A * .84 - .15, k < .25 ? body : 9) }; };
    for (let turn = 0; turn < 7; turn++) { let a = 5, b = 90; for (let i = 0; i < 16; i++) { c.d = (a + b) / 2; pose(c); let x = 0, hi = -9, lo = 9; for (const o of l) { const q = reach(o); x = Math.max(x, q.x); hi = Math.max(hi, q.hi); lo = Math.min(lo, q.lo); } x > .95 || hi - lo > TOP - LOW ? a = c.d : b = c.d; } c.d = b; pose(c);
      let lo = 9, hi = -9; for (const o of l) { const q = reach(o); lo = Math.min(lo, q.lo); hi = Math.max(hi, q.hi); } const off = ((lo + hi) - (TOP + LOW)) / 2 * c.d * side; if (k < .25) c.y += off; else c.z -= off / Math.sin(c.p); }
    cam.position.copy(was.p); cam.rotation.copy(was.r); offset(); return c;
  }
  let whole = null, edge = null/* how far the outer souls reach */; const pan = { x: 0, z: 0 }/* what the zoomed picture looks at */, offset = () => { cam.setViewOffset(size[0], size[1], -now.ox * size[0], 0, size[0], size[1]); };
  function aim() {
    if (!whole) { whole = overall(); const l = live(); edge = l.length ? [Math.min(...l.map(o => o.x)), Math.max(...l.map(o => o.x)), Math.min(...l.map(o => o.z)), Math.max(...l.map(o => o.z))] : null; } const o = list.get(mode.id);
    if (mode.close && o) { Object.assign(want, { x: o.x, z: o.z, y: -.13 - (o.tall - TALL) * .3, d: 8.7 + (o.tall - TALL) * 2, p: .125, ox: -.205 }); return; }
    Object.assign(want, whole); if (o && mode.zoom > 0) { const near = { x: pan.x, z: pan.z + .3, y: .4, d: Math.min(whole.d, 15), p: Math.min(whole.p, .62), ox: 0 }; for (const k in near) want[k] = T.MathUtils.lerp(whole[k], near[k], mode.zoom); }
  }
  const api = {
    list, threads, cam, renderer: r, live, dot, now, want,
    // who is there and how far along they are. `quiet` = without waiting for a scene (a join or a memory shows those itself)
    show(st, quiet = true) {
      for (const [id, o] of list) { const on = st.joined.includes(id); if (on !== o.on) { o.on = on; o.g.visible = on; whole = null; } const n = countOf(st, id); o.count = n; o.held = st.left === id ? 'left' : st.right === id ? 'right' : null; if (quiet && o.front > 1.5) { o.clear = o.next = CLEAR[n]; o.deepTo = DEEP[n]; if (first) o.deep = DEEP[n]; } }
      for (const t of threads) { const on = list.get(t.a).on && list.get(t.b).on; t.up.visible = t.low.visible = on && !t.wait; t.both = on && list.get(t.a).held && list.get(t.b).held; }
    },
    // the zoomed picture looks at this soul        slide: it moves over the water by so many pixels, as far as there are souls, and says how many it really were
    centre(id) { const o = list.get(id); if (o) { pan.x = o.x; pan.z = o.z; } },
    slide(px, py) { if (!mode.zoom || mode.close || !edge || !(px || py)) return [0, 0]; const u = size[1] / (2 * Math.tan(FOV / 2 * Math.PI / 180) * want.d), v = u * Math.max(.3, Math.sin(want.p)), x = T.MathUtils.clamp(pan.x + px / u, edge[0], edge[1]), z = T.MathUtils.clamp(pan.z + py / v, edge[2], edge[3]), m = [(x - pan.x) * u, (z - pan.z) * v]; pan.x = x; pan.z = z; return m; },
    look(m) { Object.assign(mode, m); }, get mode() { return mode; }, snap() { aim(); Object.assign(now, want); },
    set night(v) { wantNight = v; }, set softness(v) { soft = v; }, nudge(v) { nudge = v; }, whole() { whole = null; },
    ring(x, z, w = 1) { let k = 0, old = -1; uRing.value.forEach((q, i) => { const a = q.w <= 0 ? 1e9 : q.z; if (a > old) { old = a; k = i; } }); uRing.value[k].set(x, z, 0, w); },
    star(a, b, c, k) { W.uStarA.value.copy(a); W.uStarB.value.copy(b); if (c) W.uStarC.value.copy(shown(c)); W.uStarK.value = k; },
    clearOf: n => CLEAR[n], deepOf: n => DEEP[n], glow: id => shown(FLAMES[list.get(id).s.color].glow).toArray(),
    size(w, h, dpr = 1) { size = [w, h]; r.setPixelRatio(Math.min(dpr, 1.75)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); whole = null; },
    // where something is on the page, in pixels; `up` = meters over the water
    ringOf(id) { const o = list.get(id), c = api.place(id), e = api.place(id, FLOAT, RING * .25 * o.size); return { x: c.x, y: c.y, r: e.x - c.x }; },
    place(id, up = FLOAT, dx = 0) { const o = list.get(id); if (!o) return null; const [x, y] = project(o.x + dx, up, o.z); return { x: (x * .5 + .5) * size[0], y: (.5 - y * .5) * size[1] }; },
    unproject(px, py, z) { tmp.set(px / size[0] * 2 - 1, 1 - py / size[1] * 2, .5).unproject(cam).sub(cam.position); const k = (z - cam.position.z) / tmp.z; return cam.position.clone().addScaledVector(tmp, k); },
    pick(px, py) { let best = null, bd = 1e9; for (const o of live()) { const c = api.place(o.s.id), e = api.place(o.s.id, FLOAT, RING * .36), d = Math.hypot(px - c.x, py - c.y), R = Math.max(26, e.x - c.x); if (d < R * 1.25 && d < bd) { bd = d; best = o.s.id; } } return best; },
    frame(dt) {
      uTime.value += dt; still += dt; night = ease(night, wantNight, 2.2, dt); W.uNight.value = night; for (const q of uRing.value) if (q.w > 0) { q.z += dt; if (q.z > 7) q.w = 0; }
      aim(); if (first) { Object.assign(now, want); first = false; } for (const k in now) now[k] = ease(now[k], want[k], soft, dt); nudge = ease(nudge, 0, 3, dt);
      offset(); const br = { ...now, x: now.x + Math.sin(still * .11) * .05, y: now.y + Math.sin(still * .17) * .03, d: now.d - nudge }; pose(br); uEye.value.copy(cam.position);
      W.uUnProj.value.copy(cam.projectionMatrixInverse); W.uCamW.value.copy(cam.matrixWorld); W.uPx.value = FOV * Math.PI / 180 / size[1] / 1; sparks.dm.uniforms.uScale.value = drops.dm.uniforms.uScale.value = r.getPixelRatio() * size[1] / (2 * Math.tan(FOV / 2 * Math.PI / 180));
      const from = T.MathUtils.smoothstep(now.p, .28, .62), lots = live().length; W.uCalm.value = 1 - .8 * from;          // 0 = seen across the water, 1 = from above
      for (const o of list.values()) { if (!o.on) continue; const me = o.s.id === mode.id;
        o.size = ease(o.size, mode.close ? 1 : (me ? 1.22 + from * .10 : o.held ? 1.08 : 1) * (1 + .12 * from), 9, dt); const away = mode.close && !me ? 0 : 1; o.dim = ease(o.dim, away, away ? 3.5 : 7, dt); o.see = ease(o.see, mode.close ? me ? 1 : 0 : me ? 1 : 1 - from * .52, 5, dt); o.hot = ease(o.hot, 0, 1.7, dt); o.deep = ease(o.deep, o.deepTo ?? DEEP[0], 1.8, dt); o.tallness = ease(o.tallness ?? 0, Math.min(1, (o.count === 3 ? .85 : o.count * .16) + (o.held ? .25 : 0)), 4, dt);
        const lit = o.lit, bob = Math.sin(uTime.value * .8 + o.x * 2.1) * .035; o.A.position.y = FLOAT + bob + o.raise; o.A.rotation.x = -now.p; const S = RING * (.94 + .06 * (o.count || 0) / 3) * o.size * (.55 + .45 * lit); o.A.scale.set(S, S, 1); o.A.position.y += (S - RING) * .04;
        const f = o.mf.uniforms; f.uLit.value = lit; f.uShown.value = o.face; f.uHot.value = o.hot; f.uGone.value = o.dim; f.uTall.value = Math.min(1, o.tallness + o.hot * .7);
        o.B.position.y = -o.deep - o.tall / 2; const b = o.mb.uniforms; b.uClear.value = o.clear; b.uNext.value = o.next; b.uFront.value = o.front; b.uSee.value = o.see * o.seeK ?? 1; b.uSee.value = o.see * (o.rise ?? 1); b.uFlame.value = FLOAT; b.uLod.value = 0;
        o.mp.uniforms.uOn.value = (o.dim * (.62 + .12 * (o.count || 0)) + o.hot * .9) * lit; }
      for (const t of threads) { if (!t.up.visible) continue; t.on = ease(t.on, t.both ? 1 : 0, 2.5, dt); const a = list.get(t.a), b = list.get(t.b), d = mode.close ? (a.s.id === mode.id || b.s.id === mode.id ? .5 : 0) : 1; t.see = ease(t.see, d, 5, dt); t.u.uGrow.value = t.grow; t.u.uKeep.value = ease(t.u.uKeep.value, mode.close ? a.s.id === mode.id ? 1 : -1 : 0, 6, dt); t.u.uOn.value = t.on; t.u.uAspect.value = cam.aspect; for (const m of [t.up, t.low]) m.material.uniforms.uWide.value = (.034 + .014 * t.on) * (size[1] < 800 ? 1.25 : 1) * T.MathUtils.lerp(1.15, .85, from); t.up.material.uniforms.uSee.value = t.see * (.8 + .3 * t.on); t.low.material.uniforms.uSee.value = t.see * .30 * (1 - from * .5); }
      if ((drip -= dt) < 0) { drip = 1.6 + Math.random() * 2.2; const l = live(), o = l[Math.random() * l.length | 0]; if (o && o.lit > .9) api.ring(o.x, o.z, .75); }          // now and then one of them touches the water
      // a few sparks rise off every flame
      if (dots.length < 300) for (const o of live()) if (o.lit > .8 && Math.random() < dt * (lots > 20 ? .7 : 2.2)) { const a = .5 + Math.random() * 2.1, c = api.glow(o.s.id); dot({ x: o.x + Math.cos(a) * RING * .24, y: FLOAT + Math.sin(a) * RING * .24 + .05, z: o.z + .02, vx: (Math.random() - .5) * .10, vy: .22 + Math.random() * .3, life: 1.2 + Math.random() * 1.4, size: .035 + Math.random() * .045, c, a: o.dim, sway: 1 }); }
      let n = 0; for (let i = dots.length - 1; i >= 0; i--) { const p = dots[i]; p.t += dt; if (p.t >= p.life || p.dead) { dots.splice(i, 1); continue; } p.vy -= p.g * dt; p.x += p.vx * dt + (p.sway ? Math.sin(p.t * 4 + i) * .06 * dt : 0); p.y += p.vy * dt; p.z += p.vz * dt; if (p.g && p.y < 0) { dots.splice(i, 1); continue; } }
      for (const C of [sparks, drops]) { const { D, dg } = C; n = 0; for (const p of dots) { if (!p.kind === (C === drops)) continue; const k = p.t / p.life, a = p.kind ? p.a : p.a * Math.min(1, k * 8) * (1 - k); D.p.set([p.x, p.y, p.z], n * 3); D.s[n] = p.size; D.k[n] = p.kind; D.c.set([...p.c, a], n * 4); n++; }
        dg.setDrawRange(0, n); for (const k in dg.attributes) dg.attributes[k].needsUpdate = true; } r.render(scene, cam);
    },
    dispose() { for (const o of list.values()) { for (const m of [o.mb, o.mp, o.mf]) { for (const u of [m.uniforms.uMap, m.uniforms.uBump, m.uniforms.uFace]) u?.value?.dispose(); m.dispose(); } } for (const t of threads) { t.up.geometry.dispose(); t.up.material.dispose(); t.low.material.dispose(); } flat.dispose(); disc.dispose(); tri.dispose(); for (const c of [sparks, drops]) { c.dg.dispose(); c.dm.dispose(); } water.material.dispose(); flameTex.dispose(); dropTex.dispose(); ramp.dispose(); r.dispose(); },
  };
  // Everything is built and every picture is on the graphics card before anybody sees it.
  for (const o of list.values()) o.g.visible = true; for (const t of threads) t.up.visible = t.low.visible = true; pose(now); r.compile(scene, cam); for (const o of list.values()) for (const u of [o.mb.uniforms.uMap, o.mb.uniforms.uBump, o.mf.uniforms.uFace]) r.initTexture(u.value); r.initTexture(flameTex); r.initTexture(ramp); r.render(scene, cam);          // one real picture, so that the first one he sees doesn't wait for anything
  for (const o of list.values()) o.g.visible = false; for (const t of threads) t.up.visible = t.low.visible = false;
  return api;
}
