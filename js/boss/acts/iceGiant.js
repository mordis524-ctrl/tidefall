// THE FROST TROLL. Entrance: a dark shape stands inside a wall of ice. Three thuds from inside, each crack bigger. He bursts out and
// slams the hammer, and the crack runs right under your feet. Death: his own cold catches up with him. Frost climbs from his feet to
// his horns, he reaches out, freezes solid, and falls to pieces. Only the hammer stays standing.
import { pieces, floorCrack } from './shards.js';
import { chunk, trollPieces, tumble } from './props.js';

const COLD = [1.2, 1.9, 2.6];

// Swaps every paint on his body for one the scene owns, and puts it back.
function dress(S, make) {
  const was = []; S.e.mdl.body.traverse(o => { if (o.isMesh && o.material && !o.isInstancedMesh) { was.push([o, o.material]); const m = make(o); if (m) o.material = m; } });
  return () => { for (const [o, m] of was) o.material = m; was.length = 0; };
}

export function enter(S) {
  const { THREE, sat, smooth, ease, e } = S, first = S.first, col = new THREE.Color(...COLD), wall = [], R = (a, b) => a + Math.random() * (b - a);
  const hit = 3.2, ang = Math.min(.35, Math.max(-.35, S.toHero()));
  // ---- the wall: tall crystals shoulder to shoulder, clear in the middle so that the shape inside shows
  const make = (o) => { const m = new THREE.MeshToonMaterial({ color: o.color, transparent: o.clear > 0, opacity: 1 - o.clear, emissive: '#2a62d8', emissiveIntensity: o.clear ? .12 : .32, depthWrite: !o.clear }); return m; };
  if (first) for (let i = -4; i <= 4; i++) {
    const h = 7.2 - Math.abs(i) * .62 + R(-.5, .5), w = R(.95, 1.25), mid = Math.abs(i) < 2.5, flat = o => { const f = o.toNonIndexed(); f.computeVertexNormals(); return f; }, g = flat(new THREE.ConeGeometry(w, 1.6, 6, 1).translate(0, h / 2 + .8, 0)), b = flat(new THREE.CylinderGeometry(w, w * 1.12, h, 6)), m = make({ color: ['#8fc9ff', '#b5e2ff', '#6fa9f5'][(i + 9) % 3], clear: mid ? .74 : 0 });
    const c = new THREE.Group(); c.add(new THREE.Mesh(b, m), new THREE.Mesh(g, m)); c.position.set(S.at.x + i * 1.42, S.y0 + h / 2 - .3, S.at.z + 1.5 - Math.abs(i) * .34 + R(-.12, .12)); c.rotation.set(R(-.04, .04), R(0, 1), i * -.035 + R(-.03, .03)); c.children.forEach(k => { k.castShadow = !mid; k.renderOrder = 3; });
    S.add(c); wall.push(c);
  }
  // the cracks on it: three bursts, each drawn bigger
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const q = cv.getContext('2d'); q.scale(2, 2); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = first ? S.add(new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(.72, .9, 1.05) }))) : null;
  if (face) { face.position.set(S.at.x, S.y0 + 3.3, S.at.z + 2.95); face.renderOrder = 5; }
  // one crack: a long wedge, wide where it starts and a hair at its end, with kinks, a shaded and a lit side, and branches
  const wedge = (pts, w0, dx, dy, c) => { q.fillStyle = c; q.beginPath(); const L = [], Q = []; pts.forEach(([x, y, k], i) => { const p = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 1)], a = Math.atan2(n[1] - p[1], n[0] - p[0]) + Math.PI / 2, w = w0 * k; L.push([x + Math.cos(a) * w + dx, y + Math.sin(a) * w + dy]); Q.unshift([x - Math.cos(a) * w + dx, y - Math.sin(a) * w + dy]); }); [...L, ...Q].forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...p)); q.closePath(); q.fill(); };
  function split(x, y, a, L, w, deep) {
    const n = 7, pts = [[x, y, 1]], more = []; for (let s = 1; s <= n; s++) { a += R(-.42, .42); const d = L / n * R(.6, 1.4); x += Math.cos(a) * d; y += Math.sin(a) * d; pts.push([x, y, (1 - s / n) ** 1.25 * R(.55, 1.35)]); if (deep && s > 1 && s < n - 1 && Math.random() < .5) more.push([x, y, a + (Math.random() < .5 ? -1 : 1) * R(.5, 1.1), L * R(.22, .45), w * .5 * (1 - s / n) + 1]); }
    wedge(pts, w + 1.6, 1.5, 2.5, 'rgba(14,38,140,.75)'); wedge(pts, w, 0, 0, '#5fb4ff'); wedge(pts, w * .55, -.8, -1, '#f4fcff'); for (const m of more) split(...m, false);
  }
  // frosted planes inside the ice around the hit: flat shards of white and blue, each a little clearer to one side
  function frost(cx, cy, len, n) {
    for (let i = 0; i < 9 + n * 7; i++) { const a = R(0, 6.283), d = len * R(.05, .75), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, r = R(18, 46 + n * 12), k = R(0, 6.3), p = [0, 1, 2, 3].slice(0, i % 3 ? 3 : 4).map(j => { const u = k + j * (i % 3 ? 2.1 : 1.57) + R(-.35, .35), e = r * R(.6, 1.1); return [x + Math.cos(u) * e, y + Math.sin(u) * e]; });
      const g = q.createLinearGradient(...p[0], ...p[2]), c = i % 4 === 0 ? '40,100,230' : i % 2 ? '235,250,255' : '150,212,255'; g.addColorStop(0, `rgba(${c},.42)`); g.addColorStop(1, `rgba(${c},.04)`); q.fillStyle = g; q.beginPath(); p.forEach((v, j) => q[j ? 'lineTo' : 'moveTo'](...v)); q.closePath(); q.fill();
      q.strokeStyle = 'rgba(240,252,255,.55)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(...p[0]); q.lineTo(...p[1]); q.stroke(); }
  }
  function crack(n) {
    const len = [105, 185, 262][n], cx = 256 + [-34, 40, 4][n], cy = 262 - [-16, 62, 10][n], arms = 5 + n * 2; frost(cx, cy, len, n);
    for (let i = 0; i < arms; i++) split(cx, cy, i / arms * 6.283 + R(-.35, .35), len * (i % 2 ? R(.45, .7) : R(.85, 1.1)), (i % 2 ? 2.2 : 4.4) + n, true);
    tex.needsUpdate = true; const y = [3.1, 3.9, 3.4][n];
    S.sfx('iceThud', { volume: .75 + n * .2 }); S.sfx('iceCrack'); S.shake(.16 + n * .13); S.burst(S.at.x, S.y0 + y, S.at.z + 3, col, 14 + n * 10); wall.forEach((c, i) => { c.userData.knock = .05 + n * .035; });
  }
  const chunks = pieces(S, first ? Array.from({ length: S.low ? 34 : 64 }, (_, i) => { const x = R(-6, 6), y = R(.4, 7); return { x: S.at.x + x, y: S.y0 + y, z: S.at.z + R(1, 2.2), vx: x * R(.7, 1.6) + Math.sign(x) * R(.5, 2), vy: R(1, 7), vz: R(1.2, 5.2), s: [R(.14, .46), R(.18, .7), R(.14, .44)] }; }) : [], ['#d9f2ff', '#9fd4ff', '#6fa9f5'], { glow: '#1a4bb8', sink: 1.7 });
  // ---- the shape inside is dark until he is out
  let undress = first ? dress(S, o => o.userData.ol ? null : new THREE.MeshBasicMaterial({ color: '#050a30', side: o.material.side })) : null; const light = () => { undress?.(); undress = null; };
  // ---- the crack in the floor, from the hammer to the hero
  const a = [S.at.x + Math.sin(ang) * 3.4, S.at.z + 2.6 + Math.cos(ang) * 1.6], h = S.hero, L = Math.hypot(h.x - a[0], h.z - a[1]) || 1, line = floorCrack(S, a, [h.x + (h.x - a[0]) / L * 3, h.z + (h.z - a[1]) / L * 3], .42, [.5, 1.15, 1.8], '#0a1c66');
  if (!first) S.cue('W', hit - 3);
  return {
    camera: [
      [0, [-1.5, 1.2, 11.6], [0, 3.3, 0]], [1.95, [-.5, 1.35, 9.6], [0, 3.4, 0]], [2.6, [-1, 1.2, 10.6], [0, 2.9, 1]],
      ...(first ? [[2.98, [-1.2, 1.15, 10.5], [0, 2.8, 1.2]], [3.02, [-4.7, 1.1, 6.5], [.3, 2.5, 1.9], 'cut'], [3.4, [-5, 1.25, 6.7], [.3, 2.35, 1.8]], [3.43, [-1.3, 1.5, 11.1], [0, 2.3, 1.2], 'cut']] : [[3.2, [-1.4, 1.15, 10.4], [0, 2.4, 1.2]], [3.7, [-1.2, 1.5, 11.2], [0, 2.3, 1.2]]]), [4.6, [-1, 1.45, 10.2], [0, 2.35, .9]],
    ],
    events: [
      [.35, () => crack(0)], [.95, () => crack(1)], [1.55, () => crack(2)],
      [2, () => { light(); wall.forEach(c => { c.visible = false; }); if (face) face.visible = false; chunks.go(); S.sfx('shatter'); S.sfx('iceBurst'); S.shake(.65); for (const x of [-3, 0, 3]) S.burst(S.at.x + x, S.y0 + 3, S.at.z + 1.6, col, 34); S.cue('W', hit - 2); }],
      [hit, () => { S.sfx('glacier', { big: true, echo: .5, duck: 1 }); S.shake(.75); S.play('iceCrack', Math.sin(ang) * 3.4, 3.9, { level: 1, overrides: { radius: 4.6 } }); }],
      [hit + .3, () => S.cue('roar', .55)],
    ],
    update(t, dt) {
      const out = smooth((t - 2) / .75); S.put(0, first ? -.9 + 1.7 * out : .8, 0, ang);
      if (t < 2) for (const c of wall) { const k = c.userData.knock = Math.max(0, (c.userData.knock || 0) - dt * .28); c.position.z += (Math.random() - .5) * k * .5; c.rotation.z += (Math.random() - .5) * k * .1; }
      chunks.update(dt); line.k = ease((t - hit) / .42) * (t > hit ? 1 : 0); line.hot = 1 - .75 * sat((t - hit - .3) / .8);
    },
    end() { light(); S.put(0, .8, 0, ang); S.cue(null); },
  };
}

export function die(S) {
  const { THREE, sat, smooth, e } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c], R = (a, b) => a + Math.random() * (b - a);
  const cam = (side, up, out, lu, ls = 0) => { const [x, z] = at(side, out), [a, b] = at(ls, 0); return [[x, up, z], [a, lu, b]]; };
  // frost that climbs: his own paint, turned to ice below a line that rises
  const uni = { line: { value: -1 }, top: { value: new THREE.Color(.7, .93, 1) } }, made = [];
  const undress = dress(S, o => { if (o.userData.ol || o.material.isShaderMaterial) return null; const old = o.material, m = old.clone(), was = old.onBeforeCompile; m.onBeforeCompile = (sh, r) => { was?.call(m, sh, r); sh.uniforms.fLine = uni.line; sh.uniforms.fTop = uni.top;
    sh.vertexShader = 'varying vec3 fW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n fW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'varying vec3 fW; uniform float fLine; uniform vec3 fTop;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `float fe=fLine-fW.y+.28*sin(fW.x*5.+fW.z*3.)+.16*sin(fW.x*13.-fW.y*9.); float fk=smoothstep(0.,.12,fe); float fl=dot(outgoingLight,vec3(.3,.6,.1));
      float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.7); vec3 fi=mix(vec3(.02,.12,.5),vec3(.24,.58,1.),smoothstep(.0,.75,fl)); fi+=vec3(.1,.17,.2)*smoothstep(.55,.95,sin(fW.y*2.6+fW.x*1.7+sin(fW.z*3.))); fi=mix(fi,fTop,fr*.85); outgoingLight=mix(outgoingLight,fi,fk*.95); outgoingLight+=vec3(.5,1.1,1.5)*(1.-smoothstep(0.,.26,abs(fe-.06)))*step(-.2,fe);\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'bossFrost' + (old.customProgramCacheKey?.() || ''); made.push(m); return m; });
  const chunks = pieces(S, Array.from({ length: S.low ? 26 : 44 }, () => { const y = R(.2, 4.6), r = R(.1, y > 3.4 ? .9 : 1.5), a = R(0, 6.3); return { x: S.at.x + Math.cos(a) * r, y: S.y0 + y, z: S.at.z + Math.sin(a) * r, vx: Math.cos(a) * R(.4, 3.4), vy: R(-.5, 2.8), vz: Math.sin(a) * R(.4, 3.4), s: [R(.06, .24), R(.08, .3), R(.06, .24)], at: (4.6 - y) * .03 }; }), ['#e6f7ff', '#a9dbff', '#6ea6f2', '#cfeeff'], { glow: '#1746a8' });
  // the heap he leaves: big slabs at the bottom, small ones on top, and three things of his that anyone knows again
  const ICE = [['#86c0ee', '#3474cc', '#17338c'], ['#6cacE6', '#2860ba', '#142c7c'], ['#9cd2f2', '#4688d8', '#1e429e']], parts = trollPieces(), go = 3.5;
  const drop = (o, side, up, out, from, late, rest) => { const [x, z] = at(side, out), [a, b] = at(side * .45, out * .4); return { o, from: [a, from, b], to: [x, up, z], at: go + late, spin: [R(-4, 4), R(-4, 4), R(-4, 4)], rest }; };
  const heap = tumble(S, [
    ...[[-.35, .42, -.2, .92], [.85, .36, .1, .8], [.2, .36, .95, .7], [-1.05, .28, .55, .56], [1.55, .26, .8, .5], [-.1, 1.02, .1, .66], [.75, .92, .35, .5], [-.62, .84, .4, .42], [1.95, .18, -.3, .36], [.95, .2, 1.65, .34], [-.3, .16, 1.75, .28], [2.3, .13, 1.1, .22], [-1.6, .14, 1.3, .24]].map(([a, u, o, k], i) => drop(chunk(k * (i % 2 ? .82 : 1), ICE[i % 3], [.72, .92, 1], i + 3, i % 2 ? 1.75 : .95), a, u, o, .9 + (12 - i) * .28, i * .016, [R(-.5, .5), R(0, 6), i % 2 ? (i % 4 === 1 ? 1 : -1) * R(.7, 1.3) : R(-.4, .4)])),
    drop(parts.nose, .3, 1.72, .35, 3.4, .1, [-.12, yaw - .12, .12]), drop(parts.tusk, -.62, 1.28, .95, 3.2, .14, [.1, yaw + .2, .25]), drop(parts.fist, 1.18, 1, 1.15, 2.8, .06, [-.25, yaw + .45, -.12]),
  ]);
  const held = S.held('hammer'), hammer = held?.clone(true), p = new THREE.Vector3(); let broken = false;
  hammer?.traverse(o => { if (o.userData.ol && o.material.uniforms?.th) { o.material = o.material.clone(); o.material.uniforms.th.value *= .4; made.push(o.material); } });   // it stands close to the camera: a thinner line
  return {
    camera: [[0, ...cam(2.8, 1.5, 8.2, 2.6)], [1.6, ...cam(1.7, 1.35, 7, 2.9)], [3, ...cam(1.1, 1.3, 6.4, 3.1)], [3.55, ...cam(1.3, 1.5, 7.2, 2)], [4.1, ...cam(1.3, 1.9, 6.6, 1.3, -.2)], [5, ...cam(1.1, 1.9, 5.7, 1.2, -.25)]],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.4); S.burst(S.at.x, S.y0 + 2.5, S.at.z, new THREE.Color(...COLD), 30); S.cue(null); e.stun = .8; }],
      [.7, () => S.sfx('freezeUp')],
      [.85, () => { e.stun = 0; S.cue('E', 1.3); }],     // he lifts an arm toward you
      [2.75, () => { S.sfx('freeze'); }],
      [3.05, () => { S.sfx('iceCrack'); S.shake(.12); }], [3.3, () => { S.sfx('iceCrack'); S.shake(.18); }],
      [3.5, () => {
        broken = true; if (hammer) { held.getWorldPosition(p); hammer.scale.copy(held.getWorldScale(new THREE.Vector3())); hammer.userData.borrowed = true; const [x, z] = at(-2.15, -.3); hammer.position.set(S.at.x + x, S.y0 + 2.45, S.at.z + z); hammer.rotation.set(Math.PI, yaw + .5, .13); S.add(hammer); }
        e.g.visible = false; chunks.go(); S.sfx('shatter'); S.sfx('iceBurst'); S.shake(.55); for (const y of [1, 2.6, 4]) S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(...COLD), 30);
      }],
    ],
    update(t, dt) {
      e.stun = Math.max(0, e.stun - dt); S.put(0, 0, 0, yaw); uni.line.value = S.y0 - .5 + 6 * smooth((t - .7) / 1.95);
      // frozen solid: his clip stands still
      if (t > 2.4 && !broken) { const m = e.mdl.mixer; m.timeScale = Math.max(0, 1 - (t - 2.4) / .35); }
      heap.update(t); chunks.update(dt); if (broken && hammer) hammer.rotation.z = .13 + .1 * Math.exp(-(t - 3.5) * 4) * Math.sin((t - 3.5) * 22);
    },
    end() { e.mdl.mixer.timeScale = 1; undress(); for (const m of made) m.dispose(); e.g.visible = false; },
  };
}
