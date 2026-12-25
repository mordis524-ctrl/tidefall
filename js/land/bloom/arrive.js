// COMING OUT INTO THE DANDLEDOWN (switch `squeeze`): the other half of the pass, and the first look over the land. See squeeze.js, numbers bloomSqueeze.js.
import * as THREE from 'three';
import { loadRock, wayOf, createLead, createDraft, createGleam, rush, chord, bare, REVEAL as V, LEAD, AIRS } from './squeeze.js';
import { PASS as WAY } from '../../data/land/bloomland.js';
import { PASS, takeNote, hasNote } from '../../data/land/bloomPass.js';

const sat = v => Math.min(1, Math.max(0, v)), ease = k => k * k * (3 - 2 * k);
export function createArrival(own) {
  const { land, H, root, env, lift } = own, way = wayOf(WAY), y = (x, z) => H.groundAt(x, z), rock = loadRock('dandle', root, own.M), lead = createLead(env, way, y), params = new URLSearchParams(location.search);
  land.bare = (x, z) => { if (z < 106 || z > 152 || x < -40 || x > 30) return false; const [s, d] = way.find(x, z); return d > (s > 36 ? 3.4 + (s - 36) * .9 : 2.35); };      // no tufts where the rock stands (cover.js)
  const draft = createDraft(root, way, y, { from: 5, to: 40, n: 60 }), mouth = way.at(38), gleam = createGleam(root, mouth, y(...mouth), { w: 12, h: 13 }); let began = false, t = -1, blow = 0, told = false, sweeping = false;
  const eye = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), start = { e: new THREE.Vector3(), l: new THREE.Vector3() }, test = params.get('spot') === 'arrive', early = test || hasNote(PASS.first);
  if (early) { lead.snap(LEAD.dandle.from); bare(true); }      // while the loading screen leaves, the camera already stands in the crack
  // ---------- petals of the first gust: they fly past the camera and out over the land ----------
  const N = 150, geo = (() => { const g = new THREE.PlaneGeometry(1, 1, 4, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) * 2, v = P.getY(i) * 2, w = .56 * Math.sqrt(Math.max(0, 1 - v * v * .98)) * (1 + .28 * v); P.setXYZ(i, u * w * .5, v * .5 - .06 * (v > .9 ? 1 - Math.abs(u) : 0), .26 * v * v + .20 * u * u * w); } return g; })(), burst = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), N), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Z = new THREE.Vector3(), col = new THREE.Color(), bit = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  burst.frustumCulled = false; burst.userData.painted = true; burst.name = 'squeeze:burst'; for (let i = 0; i < N; i++) { burst.setMatrixAt(i, M4.makeScale(0, 0, 0)); burst.setColorAt(i, col.set(AIRS.petals[i % 4])); } root.add(burst);
  const skip = e => { if (t > .4 && t < V.end && !(e.type === 'keydown' && (e.repeat || /^(F\d+|Shift|Control|Alt|Meta|Tab)$/.test(e.key)))) done(); }, listen = on => { for (const k of ['keydown', 'pointerdown']) (on ? addEventListener : removeEventListener)(k, skip, true); };
  function begin() { began = true; const note = takeNote(PASS.first), first = !env.hero()?.bloom?.arrived || params.has('flight'); if (!note && !test) { if (early) { lead.let(); bare(false); } return; } const p = way.at(LEAD.dandle.from); env.travelTo(...p); env.player.rotation.y = Math.PI; sweeping = first; lead.snap(); lead.start(1, first ? LEAD.dandle.stand : LEAD.dandle.to); lead.snap(); }
  const lean = (e, l) => { const q = ease(sat((lead.s - 30) / 5)); e.x -= .8 * q; l.x += 1.0 * q; };      // toward the left wall, so that the windmill stays in sight past the right one
  // two dark bars and the name of the land, as in the game's other films (css/travel.css)
  const ui = document.createElement('div'), big = document.createElement('h1'); ui.className = 'comingOut'; ui.append(document.createElement('i'), document.createElement('i'), big); big.textContent = land.name; const sign = on => { if (on) { document.body.append(ui); void ui.offsetWidth; } ui.classList.toggle('on', on); if (!on) { big.classList.remove('on'); setTimeout(() => { if (!ui.classList.contains('on')) ui.remove(); }, 1200); } };
  function done() { listen(false); if (t < 0) return; t = -1; sweeping = false; own.views.drive(null); lead.stop(); env.st.frozen = 0; env.st.invuln = .6; const h = env.hero(); if (h) { (h.bloom ??= {}).arrived = 1; env.save(); } sign(false); told = true; own.views.look({ from: [eye.x, eye.y, eye.z], to: [look.x, look.y, look.z], cut: true }); own.views.look(null, { seconds: 1.6 }); }
  function show(on) { for (const m of rock.over) m.visible = on; }
  return {
    ready: () => rock.ready || rock.failed, waiting: () => !(rock.ready || rock.failed), lead,
    frameScale: () => { const z = env.player.position.z; return z > 88 && z < 118 && Math.abs(env.player.position.x + 7) < 14 ? 1 + .16 * ease(sat((z - 90) / 10)) * ease(sat((118 - z) / 6)) : 1; }, pace: () => lead.on && t < 0 ? LEAD.pace : 1,
    update(dt, now, p) {
      if (!began) { if (!own.views || !(rock.ready || rock.failed)) return; begin(); } lead.update(dt, p); draft.update(now);
      if (p.z > 107 && p.z < 150) { const [s, d] = way.find(p.x, p.z); if (s > 1 && s < 37 && d > 1.75 && d < 6) { const c = way.at(s), k = 1.75 / d; p.x = c[0] + (p.x - c[0]) * k; p.z = c[1] + (p.z - c[1]) * k; } }      // the rock stands closer than the slope behind it
      if (lead.on && !sweeping && lead.s > LEAD.dandle.rise) lead.let(); if (!lead.on && t < 0) lead.let();
      if (sweeping && t < 0 && lead.s > V.at) { t = 0; blow = .001; listen(true); lead.low(); const [e, l] = lead.low(); lean(e, l); start.e.copy(e); start.l.copy(l); rush(); sign(true); }
      if (t >= 0) { t += dt; env.st.invuln = Math.max(env.st.invuln || 0, .5); env.st.led = performance.now() + 900; if (!lead.on) env.st.frozen = .2; if (t > V.title && !told) { told = true; big.classList.add('on'); chord(); } if (t > V.title + 4.4) big.classList.remove('on'); if (t > V.end) done(); }
      if (blow) { blow += dt; if (blow > 9) blow = 0; }
    },
    frame(cam, dt, now) {
      const views = own.views, low = lead.mix, near = env.player.position.z > 88; gleam.mesh.visible = low > .02 && lead.s < 41; gleam.u.k.value = .85 * low * sat((41 - lead.s) / 6); gleam.u.t.value = now; draft.mesh.visible = near; show(low > .45 || t >= 0);
      burst.visible = blow > 0; if (blow) { for (let i = 0; i < N; i++) { const [u, v, w, z] = bit[i], q = blow * (1.2 + .5 * w) - z * 1.6, on = q > 0 ? Math.min(1, q * 3) * sat((8.6 - blow) / 1.5) : 0; P.set(-8 + (u - .5) * 9 * (1 + q * .5) + 2 * Math.sin(q * 1.3 + i), 15.6 + v * 5 + q * (1.4 + 1.6 * u) + .8 * Math.sin(q * 2 + i), 119 - q * (9 + 6 * w)); burst.setMatrixAt(i, M4.compose(P, Q.setFromEuler(E.set(i + q * 2.6, i * 2 + q * 1.8, Math.sin(q * 3 + i))), Z.setScalar(on * (.17 + .17 * z) * sat((P.distanceTo(eye) - 3.5) / 5)))); } burst.instanceMatrix.needsUpdate = true; }
      if (t < 0 && low <= 0) { if (this.held) { views.drive(null); this.held = false; } return; } if (views.filming()) return;
      let k = 0; if (t < 0) { const [e, l] = lead.low(); lean(e, l); eye.copy(e); look.copy(l); k = 1 - low; }
      else { const K = [{ t: 0 }, ...V.keys]; let i = 1; while (i < K.length - 1 && t > K[i].t) i++; const q = sat((t - K[i - 1].t) / (K[i].t - K[i - 1].t)), at = (n, w) => n < 1 ? (w ? start.l : start.e) : a.clone().fromArray(K[Math.min(n, K.length - 1)][w ? 'look' : 'eye']), spline = (o, w) => { const p0 = at(i - 2, w), p1 = at(i - 1, w), p2 = at(i, w), p3 = at(i + 1, w); for (const c of ['x', 'y', 'z']) { const [m0, m1] = [i > 1 ? (p2[c] - p0[c]) * .5 : (p2[c] - p1[c]) * .6, i < K.length - 1 ? (p3[c] - p1[c]) * .5 : 0]; o[c] = (2 * q ** 3 - 3 * q * q + 1) * p1[c] + (q ** 3 - 2 * q * q + q) * m0 + (3 * q * q - 2 * q ** 3) * p2[c] + (q ** 3 - q * q) * m1; } }; spline(eye, 0); spline(look, 1); eye.y = Math.max(eye.y, H.groundAt(eye.x, eye.z) + 1.4); }
      const d = b.copy(look).sub(eye), flat = Math.hypot(d.x, d.z); this.held = true; views.drive({ x: eye.x, y: eye.y, z: eye.z, yaw: Math.atan2(d.x, -d.z) * 57.29578, up: Math.atan2(d.y, flat) * 57.29578 }, k);
    },
    reset() { if (t >= 0) done(); },
  };
}
