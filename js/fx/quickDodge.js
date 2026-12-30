// THE QUICK DODGE: he drops into a lunge, turns to light for a moment and is somewhere else; shadows of him stay behind for a blink.
// Looks only. js/game/heroUpdate.js moves the hero exactly as before, this only bends his body, after his own animation (js/game/start.js).
//   const q = createQuickDodge({ ... }); q.start(dx, dz); q.after(dt)   every frame, after heroModel.update
import * as T from 'three';
import { QUICK, DASH } from '../data/quickDodge.js';
import { createPaint, paintSamplesOf } from './paintKit.js';

const BONES = /(Hips|Spine|Spine1|Spine2|UpLeg|(Left|Right)Leg|Foot|ToeBase)$/, ARMS = /(Shoulder|Arm|ForeArm)$/, ease = k => 1 - (1 - k) ** 3, clamp = k => Math.min(1, Math.max(0, k));
const shader = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { deep: { value: new T.Color() }, bright: { value: new T.Color() }, a: { value: 0 }, solid: { value: 0 }, push: { value: 1 }, flat_: { value: 0 } },
  vertexShader: `#include <common>
    #include <skinning_pars_vertex>
    uniform float push;varying vec3 vN,vV;void main(){
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    vec4 m=modelViewMatrix*vec4(transformed,1.);vN=normalMatrix*objectNormal;vV=-m.xyz;m.xyz*=push;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `uniform vec3 deep,bright;uniform float a,solid,flat_;varying vec3 vN,vV;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));float e=smoothstep(.25,.85,f);vec3 c=mix(mix(deep,bright,.35+.5*solid),mix(bright,vec3(1.6),.3*solid),e);if(flat_>.5){gl_FragColor=vec4(mix(deep,bright,.42+.6*smoothstep(.50,.85,f))*1.4,min(.95,a*1.15));}else gl_FragColor=vec4(c*(1.05+.5*solid),a*mix(.58+.36*solid,1.,e));
    #include <colorspace_fragment>
  }` });

export function createQuickDodge({ scene, player, heroModel, addFx, groundY, lineOf, st }) {
  const paint = createPaint({ addFx, groundY }), COL = {}; for (const k in QUICK) { const c = QUICK[k], v = (s, m) => { const x = new T.Color(s); return [x.r * m, x.g * m, x.b * m]; }; COL[k] = { ...c, D: new T.Color(c.deep), B: new T.Color(c.bright), ink: [v(c.deep, .8), v(c.core, 1.35)], line: [v(c.deep, 1.15), v(c.bright, 1.2)], C: new T.Color(c.core) }; }
  const depth = shader(); depth.colorWrite = false; depth.depthWrite = true;
  // ---- shadows: the same skin with a copy of the bones as they stood ----
  let body = null, ghosts = [], live = null, pose = null, warm = 0, inks = null;
  function copyOf(src) {
    const m = shader(), parts = []; src.traverse(o => { if (!o.isMesh || o.userData.ol || o.isInstancedMesh || !o.visible) return; let g; if (o.isSkinnedMesh) { g = new T.SkinnedMesh(o.geometry, m); const s = new T.Skeleton(o.skeleton.bones, o.skeleton.boneInverses); s.update = () => {}; s.computeBoneTexture(); g.bind(s, o.bindMatrix); g.normalizeSkinWeights = () => {}; } else if (/ShaderMaterial/.test(o.material?.type)) return; else g = new T.Mesh(o.geometry, m); g.matrixAutoUpdate = false; g.frustumCulled = false; g.renderOrder = 4; g.visible = false; g.userData.ol = g.userData.painted = true; g.raycast = () => {}; scene.add(g); parts.push([g, o]); });
    return { m, parts, t: 9, shown: false, put() { this.shown = true; for (const [g, o] of parts) { o.updateWorldMatrix(true, false); g.matrix.copy(o.matrixWorld); g.matrixWorldNeedsUpdate = true; g.visible = o.visible; if (o.isSkinnedMesh) { o.skeleton.update(); g.skeleton.boneMatrices.set(o.skeleton.boneMatrices); if (g.skeleton.boneTexture) g.skeleton.boneTexture.needsUpdate = true; } } }, hide() { this.shown = false; for (const [g] of parts) g.visible = false; },
      /* the Bag hides the world and shows again whatever stood there when it opened: a shadow that was over by then stayed for good, unseen, and cut the hero out of the picture (the owner, Dec 29) */ rest() { if (!this.shown) for (const [g] of parts) if (g.visible) g.visible = false; }, drop() { for (const [g] of parts) { scene.remove(g); if (g.isSkinnedMesh) g.skeleton.dispose(); } m.dispose(); } };
  }
  let worn = ''; const meshes = b => { let n = 0; b.traverse(o => { if (o.isMesh && !o.userData.ol) n++; }); return n; };
  function fit() { const b = heroModel.body; if (!b) return false; const n = heroModel.weaponId + '|' + meshes(b); if (b === body && n === worn) return true; for (const g of [...ghosts, ...(live ? [live] : [])]) g.drop(); if (b !== body) pose = null; body = b; worn = n; ghosts = Array.from({ length: DASH.ghosts }, () => { const g = copyOf(b); g.m.uniforms.flat_.value = 1; for (const [o] of g.parts) { const first = o.clone(); first.material = depth; first.renderOrder = 3.9; first.matrixAutoUpdate = true; first.userData = { ol: true, painted: true }; first.raycast = () => {}; if (o.isSkinnedMesh) first.bind(o.skeleton, o.bindMatrix); first.normalizeSkinWeights = () => {}; first.frustumCulled = false; first.position.set(0, 0, 0); first.quaternion.identity(); first.scale.set(1, 1, 1); first.visible = true; o.add(first); } return g; });/* his depth is drawn first, so only his outside shows: a clean see-through shape, never glass with his insides in it */ live = copyOf(b); live.m.uniforms.push.value = .992;/* a hand's width nearer to the camera than his own skin, or the two fight and it flickers */ warm = 3; return true; }
  // the longest stride of his own run: that is the lunge
  function lunge() {
    if (pose) return pose; const out = pose = new Map(); let clip = null; const acts = heroModel.runClip?.(); if (acts) clip = acts; if (!clip) return out; const feet = ['LeftFoot', 'RightFoot'].map(n => { let f = null; body.traverse(o => { if (!f && o.isBone && o.name.endsWith(n)) f = o; }); return f; });
    const all = []; body.traverse(o => { if (o.isBone) all.push(o); }); const was = all.map(o => o.quaternion.clone()), tracks = clip.tracks.filter(t => t.name.endsWith('.quaternion')).map(t => [all.find(o => o.name === t.name.slice(0, -11)), t.createInterpolant()]).filter(x => x[0]); let best = 0, far = -1, a = new T.Vector3(), b = new T.Vector3();
    const set = time => { for (const [o, i] of tracks) o.quaternion.fromArray(i.evaluate(time)); body.updateMatrixWorld(true); };
    if (feet[0] && feet[1]) for (let i = 0; i < 24; i++) { set(clip.duration * i / 24); const d = feet[0].getWorldPosition(a).distanceTo(feet[1].getWorldPosition(b)); if (d > far) { far = d; best = i; } } set(clip.duration * best / 24);
    for (const [o, i] of tracks) if (BONES.test(o.name) || ARMS.test(o.name)) out.set(o, i); out.at = clip.duration * best / 24; out.D = clip.duration; all.forEach((o, i) => o.quaternion.copy(was[i])); body.updateMatrixWorld(true); return out;
  }
  // ---- one dodge ----
  let run = null; const to = new T.Vector3(), q0 = new Map();
  // live = () => still going? Without it the game's own dodge (st.dodge) says so. DASHHIT: the dash up to an enemy wears the same look
  function start(dx, dz, seconds, speed, live_ = null, more = null) {          // more = DASHFEEL { ghost, stroke }
    if (!fit()) return; const c = COL[lineOf()] || COL.warrior, p = player.position, yaw = Math.atan2(dx, dz); let r = yaw - player.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); for (const g of ghosts) if (g.t > 1) g.hide(); run = { live: live_, long: more?.ghost || DASH.hitGhost, c, dx, dz, yaw, turn: r, T: seconds, D: seconds * speed, t: 0, n: 0, x0: p.x, z0: p.z, x: p.x, z: p.z, lead: 0, end: 0, next: 0, w: run?.w || 0 };
    const wide = live_ ? more?.stroke || DASH.hitWide : 1, y = groundY(p.x, p.z), { x, z } = p, sin = Math.sin, cos = Math.cos, R = Math.random, D = run.D, me = run;
    paint.floor({ x, z }, 'burst', c.ink, 1.5, .26, { strength: 1 });
    // two long strokes of light beside him, thin at the back; dust and small things that stay behind
    const side = [0, -1, 1].map((s, i) => [s * (.26 + .10 * R()), [.95, .40, 1.50][i] + .08 * R(), [2.1, .7, .9][i]]), bits = Array.from({ length: DASH.bits }, () => [R() * .85, (R() - .5) * .9, .35 + R() * 1.3, (R() - .5) * 1.6, .4 + R() * 1.1, R() * 6, .13 + .13 * R()]), dust = Array.from({ length: DASH.dust }, (_, i) => [i / DASH.dust * .8, (R() - .5) * .7, .20 + .2 * R(), R() * 6]);
    paint.pieces(39 + DASH.bits + DASH.dust, seconds + .24, (put, _, t) => {
      const head = me.gone ?? Math.hypot(me.x - me.x0, me.z - me.z0) + me.lead + .8, tail = Math.max(0, D * clamp((t - seconds * .30) / (seconds * .95)) * 1.02), off = clamp((t - seconds * .72) / (seconds * .30));
      for (const [s, h, l] of side) { const a = Math.min(head, tail), len = head - a; if (len > .05 && off < 1) paint.trail(put, Array.from({ length: 13 }, (_, i) => { const m = a + len * i / 12; return [x + dx * m + dz * s, y + h, z + dz * m - dx * s]; }), .13 * l * wide * (1 - off * .6), c.line, .85 * (1 - off), -1); }
      for (const [u, s, h, v, up, w, z0] of bits) { const born = u * seconds, k = (t - born) / .34; if (k <= 0 || k >= 1 || u * D > head) continue; const f = u * D - .5 * k; put(c.bit, x + dx * f + dz * (s + v * k * .4), y + h + up * k * .35, z + dz * f - dx * (s + v * k * .4), z0 * (1 - k * k), z0 * (1 - k * k), c.ink, { rot: w + k * 4, a: 1, glow: .35 }); }
      for (const [u, s, g, w] of dust) { const born = u * seconds, k = (t - born) / .42; if (k <= 0 || k >= 1 || u * D > head) continue; const f = u * D - .25 * k; put('puff', x + dx * f + dz * s, y + .10 + .22 * k, z + dz * f - dx * s, g * (.6 + .9 * k) * (1 - k ** 3), g * (.6 + .9 * k) * (1 - k ** 3), [[.50, .42, .48], [1.0, .95, .92]], { rot: w + k, a: .8 }); }
    });
  }
  const Q = new T.Quaternion(); function bend(w, k) { const L = lunge(); for (const [o, i] of L) { const q = Q.fromArray(i.evaluate((L.at + L.D * .5 * k) % L.D));/* half a stride of his own run: off the one foot, down onto the other */ if (ARMS.test(o.name) && heroModel.two) continue; const u = q0.get(o) || { from: new T.Quaternion(), to: new T.Quaternion(9, 9, 9, 9) }; q0.set(o, u); if (o.quaternion.equals(u.to)) o.quaternion.copy(u.from); u.from.copy(o.quaternion); o.quaternion.slerp(q, w); u.to.copy(o.quaternion); } }
  function rest() { if (!body) return; body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); if (body.userData.dashScale) { body.scale.copy(body.userData.dashScale); body.userData.dashScale = null; } for (const [o, u] of q0) if (o.quaternion.equals(u.to)) o.quaternion.copy(u.from); }
  function after(dt) {
    for (const g of ghosts) g.rest(); live?.rest(); depth.depthWrite = !!run || warm <= 0;   // drawn only to get ready: it must not hide anybody
    for (const g of ghosts) { if (g.t > 1) continue; g.t += dt / (g.long || DASH.ghostLife); if (g.t >= 1) { g.t = 9; g.hide(); } else g.m.uniforms.a.value = g.k * clamp((g.t - .06) / .16) * (1 - g.t) ** 1.2;/* he has to be gone from the spot first, or he would blink */ }
    if (!run) { if (fit() && warm > 0) { if (!inks) { inks = paintSamplesOf(); for (const o of inks) { o.position.y = -60; scene.add(o); } }/* the strokes on the floor and in the air too: the first dash hung for a moment (the owner, Dec 25). They stay, hidden, or the browser would forget them */ lunge(); for (const g of [...ghosts, live]) { g.put(); g.m.uniforms.a.value = .002; } if (--warm === 0) { for (const g of [...ghosts, live]) g.hide(); for (const o of inks) o.visible = false; } } return; }   // drawn once early, so nothing has to be built in a fight
    if (body !== heroModel.body || st.dead) { rest(); live?.hide(); run = null; return; }
    const r = run, on = r.live ? r.live() : !!st.dodge, p = player.position; r.t += dt; const k = clamp(r.t / r.T), moved = Math.hypot(p.x - r.x, p.z - r.z), free = !on || moved > r.D / r.T * dt * .55; r.x = p.x; r.z = p.z; if (!on) { r.end += dt; r.gone ??= Math.hypot(p.x - r.x0, p.z - r.z0); }
    if (r.live) { const q = r.yaw - player.rotation.y; r.turn = Math.atan2(Math.sin(q), Math.cos(q)); }/* the game turns him meanwhile */
    const back = clamp(r.end / (r.live ? DASH.intoHit : DASH.settle)), w = on ? clamp(r.t / .05) : 1 - ease(back), wall = r.lead > 0 && !free; r.lead = wall ? r.lead * .5 : on ? DASH.lead * Math.sin(Math.PI * Math.min(1, k * 1.02)) ** .8 * (1 - k * .5) : 0;
    // the way he faces is only a look: the game's own direction of the hero is not touched
    const yaw = r.turn * w, c = Math.cos(yaw), s = Math.sin(yaw), lean = DASH.lean * w * (on ? 1 - .35 * k : 1) - (on ? 0 : .30 * Math.sin(back * Math.PI));
    body.rotation.order = 'YXZ'; body.rotation.set(lean, yaw, 0); const ly = player.rotation.y; body.position.set((r.dx * Math.cos(ly) - r.dz * Math.sin(ly)) * r.lead - s * Math.sin(lean) * .55, -(DASH.sink * w * (.35 + 1.5 * Math.sin(Math.PI * Math.min(1, k * 1.1))) + (on ? 0 : .20 * Math.sin(Math.PI * Math.min(1, back * 1.3)))), (r.dx * Math.sin(ly) + r.dz * Math.cos(ly)) * r.lead - c * Math.sin(lean) * .55);
    body.userData.dashScale ??= body.scale.clone(); const S = body.userData.dashScale, e = DASH.stretch * w * (on ? Math.sin(k * Math.PI) : 0); body.scale.set(S.x * (1 - e * .5), S.y * (1 - e * .4), S.z * (1 + e)); bend(w * .94, k); body.updateMatrixWorld(true);
    // light: strongest at once, gone when he stands
    const glow = on ? r.c.flash * (1 - clamp((k - .30) / .70) ** 1.4 * .8) : r.c.flash * .2 * (1 - back) ** 2; live.m.uniforms.deep.value.copy(r.c.B); live.m.uniforms.bright.value.copy(r.c.C); live.m.uniforms.solid.value = r.c.flash; live.m.uniforms.a.value = glow; if (glow > .01) live.put(); else live.hide();
    if (on && r.n < ghosts.length && k >= r.next) { const g = ghosts[r.n]; g.m.uniforms.deep.value.copy(r.c.D); g.m.uniforms.bright.value.copy(r.c.B); g.m.uniforms.solid.value = .15; g.k = .95 - .06 * r.n; g.t = 0; g.long = r.live ? r.long : 0; g.m.uniforms.a.value = 0; g.put(); r.n++; r.next = r.n / ghosts.length; }
    if (!on && !r.landed) { r.landed = true; paint.floor({ x: p.x, z: p.z }, 'burst', [[.45, .30, .32], [1.0, .90, .80]], 1.25, .34, { strength: .8 }); }
    if (back >= 1) { rest(); live.hide(); run = null; }
  }
  return { start, after, get on() { return !!run; }, state: () => ({ a: live?.m.uniforms.a.value, run: !!run, ghosts: ghosts.filter(g => g.t < 1).length }) };
}
