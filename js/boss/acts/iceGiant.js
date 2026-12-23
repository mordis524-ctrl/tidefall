// THE FROST TROLL. Entrance: a dark shape stands inside a wall of ice. Three thuds from inside, each crack bigger. He bursts out and
// slams the hammer, and the crack runs right under your feet. Death: his own cold catches up with him. Frost climbs from his feet to
// his horns, he reaches out, freezes solid, and falls to pieces. Only the hammer stays standing.
import { pieces, floorCrack } from './shards.js';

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
    const h = 7.2 - Math.abs(i) * .62 + R(-.5, .5), w = R(.95, 1.25), mid = Math.abs(i) < 2.5, flat = o => { const f = o.toNonIndexed(); f.computeVertexNormals(); return f; }, g = flat(new THREE.ConeGeometry(w, 1.6, 6, 1).translate(0, h / 2 + .8, 0)), b = flat(new THREE.CylinderGeometry(w, w * 1.12, h, 6)), m = make({ color: ['#8fc9ff', '#b5e2ff', '#6fa9f5'][(i + 9) % 3], clear: mid ? .66 : 0 });
    const c = new THREE.Group(); c.add(new THREE.Mesh(b, m), new THREE.Mesh(g, m)); c.position.set(S.at.x + i * 1.42, S.y0 + h / 2 - .3, S.at.z + 1.5 - Math.abs(i) * .34 + R(-.12, .12)); c.rotation.set(R(-.04, .04), R(0, 1), i * -.035 + R(-.03, .03)); c.children.forEach(k => { k.castShadow = !mid; k.renderOrder = 3; });
    S.add(c); wall.push(c);
  }
  // the cracks on it: three bursts, each drawn bigger
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const q = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = first ? S.add(new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(.9, 1.15, 1.35) }))) : null;
  if (face) { face.position.set(S.at.x, S.y0 + 3.3, S.at.z + 2.95); face.renderOrder = 5; }
  function crack(n) {
    const len = [90, 165, 250][n], cx = 256 + [-20, 26, 0][n], cy = 270 - [0, 46, 14][n]; q.lineJoin = 'round';
    for (let i = 0; i < 7 + n * 3; i++) { let a = i / (7 + n * 3) * 6.283 + R(-.2, .2), x = cx, y = cy; const L = len * R(.55, 1); const pts = [[x, y]]; for (let s = 0; s < 6; s++) { a += R(-.5, .5); x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; pts.push([x, y]); }
      for (const [w, c] of [[6 + n * 1.5, 'rgba(20,60,190,.6)'], [1.8 + n * .5, '#fff']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); pts.forEach((p, j) => q[j ? 'lineTo' : 'moveTo'](...p)); q.stroke(); } }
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
      [3.2, [-1.4, 1.15, 10.4], [0, 2.4, 1.2]], [3.7, [-1.2, 1.5, 11.2], [0, 2.3, 1.2]], [4.6, [-1, 1.45, 10.2], [0, 2.35, .9]],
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
  const chunks = pieces(S, Array.from({ length: S.low ? 40 : 76 }, () => { const y = R(.2, 4.6), r = R(.1, y > 3.4 ? .9 : 1.5), a = R(0, 6.3); return { x: S.at.x + Math.cos(a) * r, y: S.y0 + y, z: S.at.z + Math.sin(a) * r, vx: Math.cos(a) * R(.4, 3.4), vy: R(-.5, 2.8), vz: Math.sin(a) * R(.4, 3.4), s: [R(.2, .62), R(.22, .7), R(.2, .6)], at: (4.6 - y) * .03 }; }), ['#e6f7ff', '#a9dbff', '#6ea6f2', '#cfeeff'], { glow: '#1746a8' });
  const held = S.held('hammer'), hammer = held?.clone(true), p = new THREE.Vector3(); let broken = false;
  return {
    camera: [[0, ...cam(2.8, 1.5, 8.2, 2.6)], [1.6, ...cam(1.7, 1.35, 7, 2.9)], [3, ...cam(1.1, 1.3, 6.4, 3.1)], [3.55, ...cam(1.3, 1.4, 7.4, 2.2)], [5, ...cam(1.9, 1.7, 7.4, 1.5, -.9)]],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.4); S.burst(S.at.x, S.y0 + 2.5, S.at.z, new THREE.Color(...COLD), 30); S.cue(null); e.stun = .8; }],
      [.7, () => S.sfx('freezeUp')],
      [.85, () => { e.stun = 0; S.cue('E', 1.3); }],     // he lifts an arm toward you
      [2.75, () => { S.sfx('freeze'); }],
      [3.05, () => { S.sfx('iceCrack'); S.shake(.12); }], [3.3, () => { S.sfx('iceCrack'); S.shake(.18); }],
      [3.5, () => {
        broken = true; if (hammer) { held.getWorldPosition(p); hammer.scale.copy(held.getWorldScale(new THREE.Vector3())); hammer.userData.borrowed = true; const [x, z] = at(-1.7, .5); hammer.position.set(S.at.x + x, S.y0 + 2.45, S.at.z + z); hammer.rotation.set(Math.PI, yaw + .5, .13); S.add(hammer); }
        e.g.visible = false; chunks.go(); S.sfx('shatter'); S.sfx('iceBurst'); S.shake(.55); for (const y of [1, 2.6, 4]) S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(...COLD), 30);
      }],
    ],
    update(t, dt) {
      e.stun = Math.max(0, e.stun - dt); S.put(0, 0, 0, yaw); uni.line.value = S.y0 - .5 + 6 * smooth((t - .7) / 1.95);
      // frozen solid: his clip stands still
      if (t > 2.4 && !broken) { const m = e.mdl.mixer; m.timeScale = Math.max(0, 1 - (t - 2.4) / .35); }
      chunks.update(dt); if (broken && hammer) hammer.rotation.z = .13 + .1 * Math.exp(-(t - 3.5) * 4) * Math.sin((t - 3.5) * 22);
    },
    end() { e.mdl.mixer.timeScale = 1; undress(); for (const m of made) m.dispose(); e.g.visible = false; },
  };
}
