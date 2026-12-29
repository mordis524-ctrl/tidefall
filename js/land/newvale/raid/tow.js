// THE HAULER'S ROPE with its hook, in the attack on Halfstorm's village: he swings it, throws it round Tess, pulls her off the wall and drags her by it. Drawing only; what happens when: catch.js and index.js.
//   tow.swing(e, turn, wide)  the hook circles over his hand      tow.fly(e, from, to, k, high)  it is on its way      tow.hold(e, pull 0..1)  it is round her: pull 1 = tight as a bar      tow.drop()  it falls off her and lies on the sand      tow.off()
//   Call one of them in every update, tow.frame(dt) draws it once the bodies stand right.      tow.hand(e) = his hand, tow.waist() = hers, both at true heights
// Everything is made behind the loading screen and waits deep under the sea.
import * as THREE from 'three';
import { Rope, ropePaint } from '../../../fx/hitchRope.js';
import { toonRamp } from '../../../core.js';
import { heightOn } from '../../lift.js';
const S = Math.sin, C = Math.cos, N = 26, HEMP = { deep: '#6b4424', red: '#c99a5c', lit: '#f0d29a' };
export function createTow({ root, H, rec }) {
  const paint = ropePaint(HEMP, { glow: .10 }), line = new Rope(N, 7, { turns: 26, material: paint }), loops = new Rope(46, 7, { turns: 24, material: paint }), hook = new THREE.Group(), iron = new THREE.MeshToonMaterial({ color: '#5a6378', gradientMap: toonRamp }); line.R.fill(.062); loops.R.fill(.058);
  // the hook: a shaft with an eye and three claws
  const add = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(g, iron); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.userData.painted = true; m.frustumCulled = false; return m; };
  hook.add(add(new THREE.CylinderGeometry(.05, .065, .5, 7), 0, 0, 0, Math.PI / 2), add(new THREE.TorusGeometry(.09, .03, 5, 9), 0, 0, -.32)); for (let i = 0; i < 3; i++) { const claw = new THREE.Group(); claw.rotation.z = i * Math.PI * 2 / 3; claw.add(add(new THREE.TorusGeometry(.17, .042, 6, 8, Math.PI * .95), 0, .17, .22, 0, Math.PI / 2, -Math.PI * .55), add(new THREE.ConeGeometry(.055, .16, 6), 0, .345, .15, -Math.PI * .62)); hook.add(claw); }
  for (const o of [line.mesh, loops.mesh, hook]) { o.name = 'nv:raidTow'; root.add(o); }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), v = new THREE.Vector3(), me = { tess: null, mode: 'off', rec }; let job = {}, clock = 0, sunk = 0, limp = null;
  const away = () => { line.mesh.position.y = loops.mesh.position.y = -300; hook.position.y = -300; }, set = (mode, o) => { me.mode = mode; job = o; line.mesh.position.y = 0; };
  // from p to q. sag = meters it hangs through, wave = how much it whips
  function lay(p, q, sag, wave = 0) { const L = Math.hypot(q.x - p.x, q.z - p.z) || 1, nx = (q.z - p.z) / L, nz = (p.x - q.x) / L; for (let i = 0; i < N; i++) { const k = i / (N - 1), h = 4 * k * (1 - k), w = wave * h * S(k * 13 - clock * 21), x = p.x + (q.x - p.x) * k + nx * w, z = p.z + (q.z - p.z) * k + nz * w; line.P[i * 3] = x; line.P[i * 3 + 1] = Math.max(p.y + (q.y - p.y) * k - sag * h + w * .5, H.groundAt(x, z) + .06); line.P[i * 3 + 2] = z; } line.build(); }
  const M = new THREE.Matrix4(), hers = () => { const o = me.tess.m.body; o.updateWorldMatrix(true, false); root.updateWorldMatrix(true, false); M.copy(root.matrixWorld).invert().multiply(o.matrixWorld); };          // the land itself is moved up and down while it is drawn, so everything is counted from it
  function round() { hers(); for (let i = 0; i < 46; i++) { const k = i / 45, w = k * Math.PI * 2 * 2.75; v.set(S(w) * (.30 + .02 * S(i)), .98 + .24 * k, C(w) * .25 + .02).applyMatrix4(M); loops.P[i * 3] = v.x; loops.P[i * 3 + 1] = v.y; loops.P[i * 3 + 2] = v.z; } loops.build(); loops.mesh.position.y = 0; }
  me.hand = e => { const f = me.rec(e), p = e.g.position; if (f?.B.hand) { f.B.hand.getWorldPosition(a); a.y += heightOn(p.x, p.z); } else a.set(p.x, heightOn(p.x, p.z) + 2, p.z); return a; };
  me.waist = () => { hers(); return b.set(0, 1.10, .30).applyMatrix4(M); };
  me.swing = (e, turn, wide) => set('swing', { e, turn, wide }); me.fly = (e, from, to, k, high) => set('fly', { e, from, to, k, high }); me.hold = (e, pull) => set('hold', { e, pull });
  me.drop = () => { if (me.mode === 'off') return; limp = { p: a.clone(), q: b.clone(), t: 0 }; set('limp', {}); }; me.off = () => { me.mode = 'off'; away(); };
  me.frame = dt => {
    clock += dt; if (me.mode === 'off' || !me.tess) return; if (me.mode !== 'hold') loops.mesh.position.y = -300;
    if (me.mode === 'swing') { const h = me.hand(job.e), w = job.turn, r = job.wide; hook.position.set(h.x + S(w) * r, h.y + .25 + .16 * S(w * .5), h.z + C(w) * r); hook.rotation.set(0, w + Math.PI / 2 * .4, 0, 'YXZ'); b.copy(hook.position); for (let i = 0; i < N; i++) { const k = i / (N - 1), u = w - (1 - k) * .75 * r; line.P[i * 3] = h.x + S(u) * r * k; line.P[i * 3 + 1] = h.y + (b.y - h.y) * k; line.P[i * 3 + 2] = h.z + C(u) * r * k; } line.build(); }
    else if (me.mode === 'fly') { const h = me.hand(job.e), { from: p, to: q, k, high } = job; hook.position.set(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k + high * 4 * k * (1 - k), p.z + (q.z - p.z) * k); hook.rotation.set(-.6 + 1.1 * k, Math.atan2(q.x - p.x, q.z - p.z), clock * 11, 'YXZ'); lay(h, b.copy(hook.position), .5 * k, .32 * (1 - k * .4)); }
    else if (me.mode === 'hold') { const h = me.hand(job.e).clone(), w = me.waist(); round(); const f = Math.atan2(h.x - w.x, h.z - w.z), s = 1 - job.pull; hook.position.set(w.x + S(f) * .05, w.y + .02, w.z + C(f) * .05); hook.rotation.set(.5, f + Math.PI / 2, .4, 'YXZ'); lay(h, w, s * .9, .02 + s * .12); }
    else if (me.mode === 'limp') { const L = limp; L.t += dt; for (const [o, r] of [[L.p, 1], [L.q, .7]]) o.y = Math.max(H.groundAt(o.x, o.z) + .07, o.y - dt * 6 * r * Math.min(1, .3 + L.t * 2)); lay(L.p, L.q, .5, 0); hook.position.set(L.q.x, L.q.y + .08, L.q.z); hook.rotation.set(0, 1, .5); if (L.t > 7) { line.mesh.position.y = -(L.t - 7) * .2; hook.position.y -= (L.t - 7) * .2; } if (L.t > 9) me.off(); }
  };
  line.P.fill(0); lay(new THREE.Vector3(), new THREE.Vector3(0, 0, 1), 0); loops.P.set(line.P); for (let i = N; i < 46; i++) { loops.P[i * 3 + 2] = i * .05; } loops.build(); away(); return me;
}
