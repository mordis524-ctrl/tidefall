// THE FIRST CRAB: a big Plunder Crab that only does what the lesson needs. He stands in the game's own list of enemies, so every class
// hits him with its real attacks, but he moves by this file alone (`staged`), and he never dies: he gives up when his rock breaks.
import * as T from 'three';
import { ENEMIES } from '../data/enemies.js';
import { MODELS, needModel } from '../models.js';
import { PLACES } from '../data/opening.js';
import { walkingRock, chip } from './rock.js';
import { createSand } from './sand.js';

const X = new T.Vector3(), V = new T.Vector3(), q = new T.Quaternion(), pq = new T.Quaternion(), wq = new T.Quaternion(), noRay = () => {};
const near = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-dt * rate));

// He left his barrel lid at home, so his face can be seen: the two pieces that belong to it are taken out of the list of triangles.
const bare = new WeakMap();
function withoutLid(m) {
  const g = m.geometry; if (bare.has(g)) return bare.get(g);
  const P = g.attributes.position, I = g.index, S = g.attributes.skinIndex, W = g.attributes.skinWeight, hand = m.skeleton.bones.findIndex(b => b.name === 'clawL'), ids = new Map(), up = [], of = [], find = x => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; };
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(4) + P.getY(i).toFixed(4) + P.getZ(i).toFixed(4); if (!ids.has(k)) { ids.set(k, up.length); up.push(up.length); } of[i] = ids.get(k); }
  for (let i = 0; i < I.count; i += 3) { const a = find(of[I.getX(i)]); up[find(of[I.getX(i + 1)])] = a; up[find(of[I.getX(i + 2)])] = a; }
  const part = new Map(); for (let i = 0; i < P.count; i++) { let w = 0, b = -1; for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > w) { w = W.getComponent(i, k); b = S.getComponent(i, k); } const r = find(of[i]), c = part.get(r) || { lid: true, z: 9 }; c.lid &&= b === hand; c.z = Math.min(c.z, P.getZ(i)); part.set(r, c); }
  const keep = []; for (let i = 0; i < I.count; i += 3) { const c = part.get(find(of[I.getX(i)])); if (!(c.lid && c.z > .7)) keep.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); }
  const o = new T.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(keep); if (g.attributes.color) { const c = g.attributes.color.clone(), eyes = m.skeleton.bones.map((b, i) => /^eye/.test(b.name) ? i : -1); for (let i = 0; i < c.count; i++) { if (eyes.includes(S.getX(i))) continue; const r = c.getX(i), l = r * .5 + c.getY(i) * .4 + c.getZ(i) * .1, k = Math.max(0, 1 - l * 3.2); if (k > 0) c.setXYZ(i, Math.min(1, r + .36 * k), c.getY(i) + .034 * k, c.getZ(i) + .026 * k); } o.setAttribute('color', c); }
  // round where he is round: every corner takes the middle of the faces that meet there; and a mark for the paint that may stay black (eye, patch)
  const J = o.index, N = g.attributes.normal, sum = new Float32Array(up.length * 3), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), nn = N.clone(), dark = new Float32Array(P.count), eye = m.skeleton.bones.map(b => /^eye/.test(b.name) ? 1 : 0);
  for (let i = 0; i < J.count; i += 3) { const a = J.getX(i), b = J.getX(i + 1), c = J.getX(i + 2); A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b).sub(A); C.fromBufferAttribute(P, c).sub(A); B.cross(C); for (const v of [a, b, c]) { const k = of[v] * 3; sum[k] += B.x; sum[k + 1] += B.y; sum[k + 2] += B.z; } }
  for (let i = 0; i < P.count; i++) { const k = of[i] * 3; A.set(sum[k], sum[k + 1], sum[k + 2]).normalize(); B.fromBufferAttribute(N, i); if (A.dot(B) > .30) nn.setXYZ(i, A.x, A.y, A.z); dark[i] = eye[S.getX(i)]; } o.setAttribute('normal', nn); o.setAttribute('aDark', new T.BufferAttribute(dark, 1));
   o.boundingBox = g.boundingBox; o.boundingSphere = g.boundingSphere; bare.set(g, o); return o;
}

export function createCrab(g) {
  const { scene, enemies, makeEnemy, player, walkable, groundY, sfx, G, st } = g, C = PLACES.crab, HP = 1000; needModel('barrelCrab');
  const sand = createSand(g), rock = walkingRock(), broken = [];
  const skins = []; let e = null, bones = null, mdl = null, solid = false, dizzy = false, gone = false, now = '', last = HP, shown = 1, mood = 0, tilt = 0;
  // where every moving part is, and where it wants to be
  const at = { up: 0, arm: 0, left: 0, low: 0, eyes: 1, big: 1.2, blink: 0, lean: 0, gaze: 0 }, want = { up: 0, arm: 0, left: 0, low: 0, eyes: 1, lean: 0, gaze: 0 }, rate = { up: 5, arm: 9, left: 7, low: 4, eyes: 10, lean: 6, gaze: 9 }; let blinkIn = 2, look = null;
  // the game's own enemy, dressed for the part
  function wear() {
    const s = bones.shell || bones.body; e.g.updateMatrixWorld(true); e.g.add(rock.root); rock.root.position.set(0, 1.27, -.235); rock.root.scale.setScalar(.75); rock.root.rotation.set(-.10, .12, .04); rock.root.updateMatrixWorld(true); s.attach(rock.root); rock.root.visible = true;
    e.g.traverse(o => { if (o.isSkinnedMesh) { const less = withoutLid(o); if (less.index.count < o.geometry.index.count) o.geometry = less; }
      if (o.isSkinnedMesh && !o.userData.ol) { o.material = o.material.clone(); o.material.color.setRGB(...C.tint); o.material.emissive.setRGB(...C.glow); const was = o.material.onBeforeCompile, key = o.material.customProgramCacheKey?.() || ''; o.material.customProgramCacheKey = () => key + 'opCrab';
        o.material.onBeforeCompile = function (sh, r) { was?.call(this, sh, r); sh.vertexShader = 'attribute float aDark;varying float vPatch;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPatch=aDark;'); sh.fragmentShader = 'varying float vPatch;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{float l=dot(outgoingLight,vec3(.5,.4,.1)),e=pow(1.-max(0.,dot(normalize(normal),normalize(vViewPosition))),2.6);vec3 wine=vec3(.25,.018,.050)+outgoingLight*.9;outgoingLight=mix(outgoingLight,wine,(1.-vPatch)*(1.-smoothstep(.02,.17,l)));outgoingLight+=vec3(.20,.10,.42)*e*(1.-vPatch)*(1.-smoothstep(.1,.5,l));}
          #include <opaque_fragment>`); }; skins.push(o.material); } });
  }
  const api = {
    hits: 0, taken: 0, sand, rock, get on() { return !!e && !gone; }, get g() { return e?.g; }, get e() { return e; }, want, at, rate, ready: () => !!MODELS.barrelCrab?.ready,
    make(x, z, y = groundY(x, z)) {
      const def = { ...ENEMIES.crab, name: 'Crab', model: 'barrelCrab', rig: 'clips', flipY: 1.6, hp: HP, dmg: 0, xp: 0, size: 2, frontArmor: 0, kbMul: 0, steady: true, ownMoves: true, bigNumbers: true, yields: () => { e.hp = 1; return true; } };
      makeEnemy('crab', x, z, def); e = enemies.at(-1); e.def.sculpt = { tall: 3.4, wide: 1.4 };/* a click anywhere on him is a click on him, not on the sand behind */ gone = false; api.hits = api.taken = 0; last = HP; now = ''; e.spawn = 1; e.staged = true; e.pooled = false; e.g.scale.setScalar(C.scale); e.g.position.set(x, y, z); for (const c of e.g.children) if (c.isSprite) c.visible = false;
      mdl = e.crabMdl; const B = {}; e.g.traverse(o => { if (o.isBone) B[o.name] = o; }); bones = B; api.play('idle'); wear(); return e; },
    play(name, speed = 1) { const A = mdl?.acts; if (!A?.[name] || now === name) { if (A?.[name]) A[name].timeScale = speed; return; } const n = A[name], o = A[now]; n.reset(); n.enabled = true; n.setEffectiveWeight(1); n.timeScale = speed; n.play(); if (o && o !== n) o.crossFadeTo(n, .22, false); now = name; },
    glow(v) { for (const m of skins) m.emissive.setRGB(...C.glow).multiplyScalar(v); }, bars(on, own = on) { for (const c of e.g.children) if (c.isSprite) c.visible = own; solid = on; e.barGoal = 0; }, rear(v) { want.up = v; },
    // everything he can throw into the air, once, behind the loading screen: nothing has to be built in the fight
    warm(x, z) { const y = groundY(x, z), p = { x, y: y + 1, z }; sand.mark(x, z, 1, .5); sand.hole(x, z); sand.stars(x, y + 1.5, z); sand.puff(x, y, z, .5, 2); sand.slam(x, z, .3); sand.splash(x, z, .3, y); sand.drip(p, .5, 3); sand.coins(p, 3); throw_(p, .1, 1, 1, .1); rock.crack.value = .3; }, cool() { sand.mark(0, 0, 0, null); sand.fill(); rock.crack.value = 0; },
    // the big claw: 0 = rest, 1 = high up, -1 = down in the sand
    claw(v, speed = 9) { want.arm = v; rate.arm = speed; }, flinch(k = 1) { mood = k; }, tilt(v) { tilt = v; }, blink() { at.blink = 1; }, eyesOn(p) { look = p; },
    // a rock like any other: he sits under it, eyes in. rise() = he gets up
    hide() { want.low = at.low = 1; want.eyes = at.eyes = 0; want.arm = at.arm = 0; }, rise(speed = 3) { want.low = 0; rate.low = speed; },
    face(p, k = 1) { const w = Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z); let d = w - e.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); e.g.rotation.y += d * k; },
    mark: sand.mark,
    stuck(on, x = 0, z = 0) { dizzy = on; if (on) sand.hole(x, z); else sand.fill(); },
    // one hit = one piece of rock on the beach, and the cracks grow
    chip(n = 2) { rock.crack.value = Math.min(1, rock.crack.value + .13); const p = rock.root.getWorldPosition(V); for (let i = 0; i < n; i++) throw_(p, .10 + .07 * Math.random(), 2.2, 3.2, 1.3); },
    crack() { const p = rock.root.getWorldPosition(new T.Vector3()); rock.root.visible = false; rock.root.removeFromParent(); rock.crack.value = 0;
      for (let i = 0; i < 15; i++) throw_(p, .20 + .17 * ((i * .618) % 1), 2.6 + (i % 3), 4.2 + (i % 4), 3.4, i / 15 * 6.283); sand.coins(p); },
    health(v) { shown = v; }, tip(out = new T.Vector3()) { (bones?.clawR || e.g).getWorldPosition(out); return out; },
    leave() { gone = true; solid = false; e.staged = true; const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); if (st.target === e) st.target = null; },
    remove() { api.stuck(false); sand.mark(0, 0, 0, null); if (e) { if (!gone) api.leave(); scene.remove(e.g); } e = null; },
    update(dt) {
      sand.update(dt); tumble(dt); if (!e) return; mdl?.mixer.update(dt); e.stun = 0; e.flip = 0; e.kb.set(0, 0, 0); const p = e.g.position; if (dizzy) sand.stars(p.x, p.y + 4.0, p.z);
      if (e.hp < last) { api.hits++; api.taken += last - e.hp; mood = Math.max(mood, .8); api.onHit?.(); } e.hp = last = HP; if (e.fg) e.fg.scale.x = near(e.fg.scale.x, Math.max(.02, shown) * e.bw, 8, dt);
      for (const k in want) at[k] = near(at[k], want[k], rate[k], dt); mood = Math.max(0, mood - dt * 2.6); at.blink = Math.max(0, at.blink - dt * 5); if ((blinkIn -= dt) < 0) { blinkIn = 1.8 + 2.5 * Math.random(); at.blink = 1; }
      // he is solid, but not one of the game's obstacles: those would stop arrows and spells from being aimed at him
      if (solid && !st.dodge) { const h = player.position, dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz) || .01, r = C.solid + .3; if (d < r) { const x = p.x + dx / d * r, z = p.z + dz / d * r; if (walkable(x, z)) { h.x = x; h.z = z; } } }
      if (e.crab) { const m = Math.sin(Math.min(1, mood) * Math.PI); e.crab.rotation.x = -.18 * mood * m - .15 * Math.max(0, at.arm) + .12 * Math.max(0, -at.arm) + tilt + at.lean; e.crab.position.z = -.18 * mood; e.crab.position.y = -.60 * at.low + at.up; e.crab.scale.set(1 + .05 * m, 1 - .07 * m, 1 + .05 * m); }
      if (!bones) return; X.set(1, 0, 0).applyAxisAngle(T.Object3D.DEFAULT_UP, e.g.rotation.y); const up = Math.max(0, at.arm), dn = Math.max(0, -at.arm);
      turn(bones.arm1R, -1.15 * up + .50 * dn); turn(bones.arm2R, -.55 * up - .60 * dn); turn(bones.clawR, .50 * dn); turn(bones.arm1L, -.95 * at.left); turn(bones.arm2L, -.5 * at.left);
      at.big = near(at.big, 1.22 + .55 * Math.min(1, Math.abs(at.arm) * 1.4), 6, dt); bones.clawR?.scale.setScalar(at.big * (1 - .95 * at.low)); bones.clawL?.scale.setScalar(1.7 * (1 - .95 * at.low));
      const wide = Math.max(.02, at.eyes * 1.2); for (const k of ['eyeL', 'eyeR']) if (bones[k]) { bones[k].scale.set(wide, wide * (1 - .86 * Math.sin(Math.min(1, at.blink) * Math.PI)), wide); if (look) { bones[k].getWorldPosition(V); const w = Math.atan2(look.x - V.x, look.z - V.z) - e.g.rotation.y; bones[k].rotation.y = Math.max(-.7, Math.min(.7, Math.atan2(Math.sin(w), Math.cos(w)))); if (at.gaze > .01) turn(bones[k], at.gaze * (.62 - e.crab.rotation.x));/* gaze = he looks down at him; 0 = at the sky, where the game's camera is */ } }
    } };
  function turn(b, a) { if (!b || Math.abs(a) < .002) return; b.updateWorldMatrix(true, false); b.getWorldQuaternion(wq); b.parent.getWorldQuaternion(pq); q.setFromAxisAngle(X, a); b.quaternion.copy(pq.invert()).multiply(q).multiply(wq); }
  // ---- pieces of rock that fly, roll and lie there for a while ----
  const pool = []; for (let i = 0; i < 26; i++) { const s = i < 15 ? 1 : .8, m = chip([.95 * s, .62 * s, .74 * s], i % 5 * 1.7); m.visible = false; m.raycast = noRay; scene.add(m); pool.push(m); }
  function throw_(p, size, out, up, life, a = Math.random() * 6.283) { const m = pool.find(o => !o.visible); if (!m) return; m.visible = true; m.scale.setScalar(size); m.position.set(p.x + Math.sin(a) * .7, p.y + .3, p.z + Math.cos(a) * .7); broken.push({ m, size, v: new T.Vector3(Math.sin(a) * out, up, Math.cos(a) * out), w: 4 + 5 * Math.random(), t: 0, life }); }
  function tumble(dt) { for (let i = broken.length; i--;) { const b = broken[i], p = b.m.position; b.t += dt; b.v.y -= 15 * dt; p.addScaledVector(b.v, dt); const y = groundY(p.x, p.z) + b.size * .42; if (p.y < y) { p.y = y; if (b.v.y < -2.5) { sand.puff(p.x, y, p.z, b.size * 2.6, 3); } b.v.y *= -.32; b.v.x *= .6; b.v.z *= .6; b.w *= .5; } b.m.rotation.x += dt * b.w; b.m.rotation.z += dt * b.w * .7; if (b.t > b.life) b.m.scale.setScalar(Math.max(.001, b.size * (1 - (b.t - b.life) / .5))); if (b.t > b.life + .5) { b.m.visible = false; broken.splice(i, 1); } } }
  return api;
}
