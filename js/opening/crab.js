// THE FIRST CRAB: a big Plunder Crab that only does what the lesson needs. He stands in the game's own list of enemies, so every class
// hits him with its real attacks, but he moves by this file alone (`staged`), and he never dies: he gives up when his shell cracks.
import * as T from 'three';
import { ENEMIES } from '../data/enemies.js';
import { MODELS, needModel } from '../models.js';
import { toonOf } from '../core.js';
import { PLACES } from '../data/opening.js';

const X = new T.Vector3(), q = new T.Quaternion(), pq = new T.Quaternion(), wq = new T.Quaternion();
function starTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = i % 2 ? 11 : 26; x[i ? 'lineTo' : 'moveTo'](32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.closePath(); x.lineJoin = 'round'; x.strokeStyle = '#3a1c3c'; x.lineWidth = 9; x.stroke(); x.fillStyle = '#fff'; x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
export function createCrab({ scene, enemies, makeEnemy, player, walkable, groundY, sfx, burst, ringFx, poof, G, st }) {
  const C = PLACES.crab, HP = 1000; needModel('barrelCrab');
  const mark = new T.Group(), ringM = new T.MeshBasicMaterial({ color: '#ff5b3c', transparent: true, opacity: .95, depthWrite: false, toneMapped: false }), fillM = new T.MeshBasicMaterial({ color: '#ff5b3c', transparent: true, opacity: .46, depthWrite: false, toneMapped: false });
  const ring = new T.Mesh(new T.RingGeometry(.88, 1, 56).rotateX(-Math.PI / 2), ringM), fill = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), fillM); mark.add(ring, fill); mark.visible = false; mark.renderOrder = 4; for (const m of [ring, fill]) m.userData.painted = true; scene.add(mark);
  // where the claw went in: cracks in the sand and a heap round it, and stars over his head while he pulls
  const hole = new T.Group(), starMat = new T.SpriteMaterial({ map: starTex(), color: new T.Color(1.6, 1.35, .5), transparent: true, depthWrite: false, toneMapped: false }), stars = [0, 1, 2, 3].map(() => { const s = new T.Sprite(starMat); s.scale.setScalar(.55); s.visible = false; s.renderOrder = 12; scene.add(s); return s; }); hole.visible = false; scene.add(hole);
  { const crackM = new T.MeshBasicMaterial({ color: '#7a4a4e', transparent: true, opacity: .8, depthWrite: false }), pos = []; for (let i = 0; i < 9; i++) { let a = i / 9 * 6.283 + .3 * Math.sin(i * 5), x = Math.sin(a) * .3, z = Math.cos(a) * .3, w = .13; const L = 3 + i % 2; for (let k = 0; k < L; k++) { const b = a + .5 * Math.sin(i * 3 + k * 2.4), l = .42 + .12 * (i % 3), nx = x + Math.sin(b) * l, nz = z + Math.cos(b) * l, w2 = k === L - 1 ? 0 : w * .62, px = Math.cos(b), pz = -Math.sin(b); pos.push(x - px * w, 0, z - pz * w, nx + px * w2, 0, nz + pz * w2, x + px * w, 0, z + pz * w, x - px * w, 0, z - pz * w, nx - px * w2, 0, nz - pz * w2, nx + px * w2, 0, nz + pz * w2); x = nx; z = nz; w = w2; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); crackM.side = T.DoubleSide; const m = new T.Mesh(g, crackM); m.position.y = .06; m.userData.painted = true; hole.add(m);
    const heapM = toonOf(new T.MeshStandardMaterial({ color: '#e9bd8c', roughness: 1 })), hg = new T.IcosahedronGeometry(1, 1); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = .72 + .16 * Math.sin(i * 4), b = new T.Mesh(hg, heapM); b.position.set(Math.sin(a) * r, .02, Math.cos(a) * r); b.scale.set(.30 + .08 * (i % 3), .17 + .07 * (i % 2), .27); b.rotation.y = a; b.castShadow = b.receiveShadow = true; hole.add(b); } }
  let dizzy = false, e = null, solid = false, now = '', arm = 0, want = 0, armEase = 9, big = 1, last = HP, shown = 1, mood = 0, tilt = 0, bones = null, gone = false;
  // the rock on his back: to anybody watching he is one, until it breaks and the gold shows
  let rock = null; const bits = [], inkMat = new T.MeshBasicMaterial({ color: '#1a0f33', side: T.BackSide }), stoneMat = toonOf(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  const stone = (r, seed, n0 = 1) => { let geo = new T.IcosahedronGeometry(1, n0 === 1 ? 1 : 5); const a = geo.attributes.position, col = new Float32Array(a.count * 3), c = new T.Color(), n = new T.Vector3(), cut = [];
    for (let k = 0; k < 26; k++) { const y = 1 - 2 * (k + .5) / 26, q = Math.sqrt(1 - y * y), t = k * 2.4 + seed; cut.push([Math.cos(t) * q, y, Math.sin(t) * q, .84 + .13 * Math.abs(Math.sin(k * 5.3 + seed))]); }   // flat faces, as if it had been chipped
    const shape = v => { let f = 1.02; for (const [x, y, z, d] of cut) { const h = v.x * x + v.y * y + v.z * z; if (h * f > d) f = d / h; } return f; };
    for (let i = 0; i < a.count; i++) { n.fromBufferAttribute(a, i).normalize(); const f = n0 === 1 ? .85 + .15 * Math.sin(n.x * 5 + n.y * 7 + seed) : shape(n); a.setXYZ(i, n.x * f * r[0], n.y * f * r[1], n.z * f * r[2]); }
    geo.computeVertexNormals(); const no = geo.attributes.normal;
    for (let i = 0; i < a.count; i += 3) { n.set(0, 0, 0); let ny = 0; for (let j = 0; j < 3; j++) { n.x += a.getX(i + j) / r[0] / 3; n.y += a.getY(i + j) / r[1] / 3; n.z += a.getZ(i + j) / r[2] / 3; ny += no.getY(i + j) / 3; }
      const edge = .10 * Math.sin(n.x * 9 + seed) + .07 * Math.cos(n.z * 13), moss = n.y + edge; c.set(moss > .60 ? (ny > .8 ? '#6cc79a' : '#3f9e84') : moss > .54 ? '#2b6f70' : ny > .45 ? '#b7a6d8' : ny > -.1 ? '#8f7bb8' : '#665590'); for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3); }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); const m = new T.Mesh(geo, stoneMat); m.castShadow = true;
    const ink = new T.Mesh(geo, inkMat); ink.scale.setScalar(1.045); m.add(ink); return m; };
  function wearRock() { const s = bones.shell || bones.body; if (!s) return; e.g.updateMatrixWorld(true); rock = stone([1.06, 1.12, .98], 2, 5); const k = C.scale; e.g.add(rock); rock.position.set(0, 1.80 / k, -.22 / k); rock.scale.setScalar(1 / k); rock.updateMatrixWorld(true); s.attach(rock); }
  const api = { hits: 0, taken: 0, get on() { return !!e && !gone; }, get g() { return e?.g; }, get e() { return e; },
    ready: () => !!MODELS.barrelCrab?.ready,
    make(x, z, y = groundY(x, z)) {
      const def = { ...ENEMIES.crab, name: 'Crab', model: 'barrelCrab', rig: 'clips', flipY: 1.6, hp: HP, dmg: 0, xp: 0, size: 2, frontArmor: 0, kbMul: 0, steady: true, ownMoves: true, yields: () => { e.hp = 1; return true; } };
      makeEnemy('crab', x, z, def); e = enemies.at(-1); e.def.sculpt = { tall: 3.3, wide: 1.3 };/* a click anywhere on him is a click on him, not on the sand behind */ e.spawn = 1; e.staged = true; e.pooled = false; e.g.scale.setScalar(C.scale); e.g.position.set(x, y, z); for (const c of e.g.children) if (c.isSprite) c.visible = false;
      const B = {}; e.g.traverse(o => { if (o.isBone) B[o.name] = o; }); bones = B; api.play('idle'); wearRock(); return e; },
    play(name, speed = 1) { const A = e?.crabMdl?.acts; if (!A?.[name] || now === name) return; const n = A[name], o = A[now]; n.reset(); n.enabled = true; n.setEffectiveWeight(1); n.timeScale = speed; n.play(); if (o && o !== n) o.crossFadeTo(n, .22, false); now = name; },
    bars(on) { for (const c of e.g.children) if (c.isSprite) c.visible = on; solid = on; },
    // the big claw: 0 = rest, 1 = high up, -1 = down in the sand
    claw(v, speed = 9) { want = v; armEase = speed; }, flinch(k = 1) { mood = k; }, tilt(v) { tilt = v; },
    face(p, k = 1) { const w = Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z); let d = w - e.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); e.g.rotation.y += d * k; },
    mark(x, z, r, k) { mark.visible = k != null; if (k == null) return; mark.position.set(x, groundY(x, z) + .07, z); ring.scale.setScalar(r); fill.scale.setScalar(Math.max(.02, r * k)); ringM.opacity = .7 + .3 * Math.sin(G.t * 14); },
    stuck(on, x = 0, z = 0) { dizzy = on; for (const s of stars) s.visible = on; if (on) { hole.position.set(x, groundY(x, z), z); hole.scale.setScalar(.2); } hole.visible = on || hole.visible; if (!on) hole.userData.left = 2.5; },
    crack() { if (!rock) return; const at = rock.getWorldPosition(new T.Vector3()); rock.removeFromParent(); rock.geometry.dispose(); rock = null;
      for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, m = stone([.20 + .12 * (i % 3), .16 + .08 * (i % 2), .2], i); m.position.set(at.x + Math.sin(a) * .5, at.y + .3 * Math.cos(i * 2), at.z + Math.cos(a) * .5); scene.add(m); bits.push({ m, v: new T.Vector3(Math.sin(a) * (2.6 + i % 3), 4.5 + i % 4, Math.cos(a) * (2.6 + i % 2)), t: 0 }); } },
    health(v) { shown = v; },
    // where the big claw is, on the ground
    tip(out = new T.Vector3()) { (bones?.clawR || e.g).getWorldPosition(out); return out; },
    leave() { gone = true; solid = false; e.staged = true; const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); if (st.target === e) st.target = null; },
    remove() { api.stuck(false); if (e) { if (!gone) api.leave(); scene.remove(e.g); } scene.remove(mark); mark.visible = false; e = null; },
    update(dt) {
      for (let i = bits.length; i--;) { const b = bits[i], p = b.m.position; b.t += dt; b.v.y -= 15 * dt; p.addScaledVector(b.v, dt); const y = groundY(p.x, p.z) + .12; if (p.y < y) { p.y = y; b.v.y *= -.3; b.v.x *= .6; b.v.z *= .6; } else { b.m.rotation.x += dt * 6; b.m.rotation.z += dt * 4; } if (b.t > 2.2) b.m.scale.setScalar(Math.max(.001, 1 - (b.t - 2.2) / .5)); if (b.t > 2.7) { b.m.removeFromParent(); b.m.geometry.dispose(); bits.splice(i, 1); } }
      if (hole.visible) { const h = hole.scale.x; if (dizzy) hole.scale.setScalar(h + (1 - h) * (1 - Math.exp(-dt * 16))); else if ((hole.userData.left -= dt) < 0) { hole.scale.setScalar(h - dt * 2); if (h < .1) hole.visible = false; } }
      if (dizzy && e) stars.forEach((s, i) => { const a = G.t * 3.4 + i * 1.571, p = e.g.position; s.position.set(p.x + Math.cos(a) * 1.15, p.y + 3.55 + .12 * Math.sin(a * 2), p.z + Math.sin(a) * .7); });
      if (!e) return; const M = e.crabMdl; M?.mixer.update(dt); e.stun = 0; e.flip = 0; e.kb.set(0, 0, 0);
      if (e.hp < last) { api.hits++; api.taken += last - e.hp; mood = Math.max(mood, .7); } e.hp = last = HP; if (e.fg) { e.fg.scale.x += (Math.max(.02, shown) * e.bw - e.fg.scale.x) * (1 - Math.exp(-dt * 8)); }
      arm += (want - arm) * (1 - Math.exp(-dt * armEase)); mood = Math.max(0, mood - dt * 2.6); 
      // he is solid, but not one of the game's obstacles: those would stop arrows and spells from being aimed at him
      if (solid && !st.dodge) { const p = player.position, dx = p.x - e.g.position.x, dz = p.z - e.g.position.z, d = Math.hypot(dx, dz) || .01, r = C.solid + .3; if (d < r) { const x = e.g.position.x + dx / d * r, z = e.g.position.z + dz / d * r; if (walkable(x, z)) { p.x = x; p.z = z; } } }
      if (e.crab) { e.crab.rotation.x = -.16 * mood * Math.sin(Math.min(1, mood) * Math.PI) - .13 * Math.max(0, arm) + .10 * Math.max(0, -arm) + tilt; e.crab.position.z = -.16 * mood; }
      if (bones) { X.set(1, 0, 0).applyAxisAngle(T.Object3D.DEFAULT_UP, e.g.rotation.y); const up = arm > 0 ? arm : 0, dn = arm < 0 ? -arm : 0; turn(bones.arm1R, -1.15 * up + .50 * dn); turn(bones.arm2R, -.55 * up + .42 * dn); big += ((Math.abs(arm) > .1 ? 1.75 : 1.2) - big) * (1 - Math.exp(-dt * 6)); bones.clawR?.scale.setScalar(big); }
    } };
  function turn(b, a) { if (!b || Math.abs(a) < .002) return; b.updateWorldMatrix(true, false); b.getWorldQuaternion(wq); b.parent.getWorldQuaternion(pq); q.setFromAxisAngle(X, a); b.quaternion.copy(pq.invert()).multiply(q).multiply(wq); }
  return api;
}
