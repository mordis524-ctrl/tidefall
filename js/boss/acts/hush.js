// THE HUSH. Entrance: she stands with her back to you in falling snow. The Ice Giant, the one you fought before, bursts in behind you and
// charges at her. One swing, without looking round. He stops. His upper half slides off, both halves turn to ice and break. Then it is
// quiet, she turns, the crack in her mask lights up and she lays a hand before it: not a word. Death: the mask breaks. She holds it
// together with both hands, her back bends for a cry nobody hears, she goes down on her knees, the light goes out, and frost makes a
// statue of her that stays.   Tools: `S` in js/boss/entrance.js. Times in seconds, places in metres.
import { hushSkin as skin } from '../../fx/hushSkin.js';
import { ACTS } from '../../data/bossEntrances.js';
import { HUSH_MODEL } from '../../data/hush.js';
import { renderer } from '../../core.js';
import { spawnModel } from '../../models.js';
import { pieces } from './shards.js';

const BIG = HUSH_MODEL.height / 6.1;   // the camera places below were made for a body of 6.1 m
const CUT = 2.35, SLIDE = 2.85, CRASH = 3.62, ASIDE = .80;
// she turns around to the camera, which stands far enough to the side that the warm gate is not behind her: only cold rock, and her antlers have room
const NAME = [[5.6, 1.5, 6.4, 0, 3.0, 0], [5.4, 1.9, 6.0, 0, 3.3, 0], [5.1, 2.1, 5.8, 0, 3.2, 0], [5.4, 2.1, 6.2, 0, 3.1, 0]];
const view = (S, yaw = S.toHero()) => { const c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c]; return { yaw, at, cam: (side, up, out, ls, lu, lo) => { const [x, z] = at(side * BIG, out * BIG), [a, b] = at(ls * BIG, lo * BIG); return [[x, up * BIG, z], [a, lu * BIG, b]]; } }; };

// snow that falls in the scene only: soft flakes near the camera, so it can be seen that nothing makes a sound
function snow(S, n = 150) {
  const T = S.THREE, m = S.add(new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: S.glow, color: new T.Color(.86, .96, 1.08), transparent: true, opacity: .85, depthWrite: false, toneMapped: false }), n)), o = new T.Object3D(); m.frustumCulled = false; m.renderOrder = 4;
  return (t, cam) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = 1 + (i * 37 % 100) / 100 * 8.5, y = 7.5 - ((t * (.55 + (i % 7) * .07) + i * .83) % 7.5); o.position.set(S.at.x + Math.sin(a) * r + .25 * Math.sin(t * .9 + i), S.y0 + y, S.at.z + Math.cos(a) * r); if (cam) o.quaternion.copy(cam.quaternion); o.scale.setScalar(.07 + (i % 5) * .022); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
}

// ---------- the Ice Giant: his real body twice, each drawn only on its own side of the cut ----------
function giant(S, V) {
  const T = S.THREE, parts = [0, 1].map(() => spawnModel('bossTroll')); if (!parts[0] || !parts[1]) return null; renderer.localClippingEnabled = true;   // stays on: it costs nothing where no material asks for it, and his two halves are drawn once under the loading screen (warm in js/boss/entrance.js) with the very programs the scene needs
 
  const [nx, nz] = V.at(-.30, 0), n = new T.Vector3(nx, .95, nz).normalize(), slide = new T.Vector3(...(([x, z]) => [x, -.34, z])(V.at(.86, .18))).normalize(), planes = [new T.Plane(), new T.Plane()], mats = [], root = parts.map((p, i) => { const g = new T.Group(); g.add(p.body); S.add(g); for (const k in p.acts) p.acts[k].stop(); return g; });
  parts.forEach((p, i) => p.body.traverse(o => {
    if (!o.isMesh) return; if (o.isInstancedMesh || o.isSprite) { o.visible = false; return; }
    if (o.material.isShaderMaterial) { if (!i) o.visible = false; return; }
    let held = false; for (let q = o; q; q = q.parent) if (q.name?.startsWith('prop_')) held = true; if (held) { if (!i) o.visible = false; return; }     // the hammer goes with the upper half
    const m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; m.clippingPlanes = [planes[i]]; m.clipShadows = false; if (!o.userData.ol) { m.side = T.DoubleSide; mats.push([m, m.color.clone(), m.emissive?.clone()]); } o.material = m; o.frustumCulled = false;
  }));
  const PALE = new T.Color('#bfe4ff'), GLOW = new T.Color('#5a86d8'), p0 = new T.Vector3(), d = new T.Vector3(); let on = null;
  return {
    root, put(x, z, yaw, up = 0) { for (const g of root) { g.position.set(x, S.y0 + up, z); g.rotation.y = yaw; } },
    play(name, at = 0, rate = 1) { on = parts.map(p => { for (const k in p.acts) if (k !== name) p.acts[k].stop(); const a = p.acts[name]; if (!a) return null; a.reset(); a.time = at; a.setEffectiveTimeScale(rate); a.setEffectiveWeight(1); a.play(); return a; }); },
    update(dt) { for (const p of parts) p.mixer.update(dt); },
    // open = how far the upper half has slid (metres), drop = how far it has fallen
    cut(whole, open = 0, drop = 0) { p0.set(root[0].position.x, S.y0 + 2.55, root[0].position.z); planes[0].normal.copy(n).negate(); planes[0].constant = whole ? 1e4 : n.dot(p0); root[1].position.copy(root[0].position).addScaledVector(slide, open); root[1].position.y -= drop; d.copy(p0).addScaledVector(slide, open); d.y -= drop; planes[1].normal.copy(n); planes[1].constant = whole ? -1e4 : -n.dot(d); root[1].visible = !whole; root[0].visible = root[0].visible && true; },
    freeze(k) { for (const [m, c, e] of mats) { m.color.copy(c).lerp(PALE, k * .85); if (e) m.emissive.copy(e).lerp(GLOW, k * .8); } },
    hide() { for (const g of root) g.visible = false; }, top: () => root[1].position,
  };
}

export function enter(S) {
  const { THREE, sat, smooth, first } = S, V = view(S), { yaw, cam, at } = V, G = first ? giant(S, V) : null, flakes = snow(S), away = yaw + Math.PI, col = new THREE.Color(.95, 1.35, 1.6);
  if (first) S.cue('rise', CUT); else S.cue('riseLate');
  const R = (a, b) => a + Math.random() * (b - a), [gx, gz] = at(2.1, 3.7), chunks = pieces(S, first ? Array.from({ length: S.low ? 26 : 46 }, (_, i) => { const x = R(-1.6, 1.6), z = R(-1, 1); return { x: S.at.x + gx + x, y: S.y0 + R(.2, 2.6), z: S.at.z + gz + z, vx: x * R(.8, 2.2), vy: R(1, 5), vz: z * R(.8, 2.2), s: [R(.10, .30), R(.12, .40), R(.10, .28)] }; }) : [], ['#d9f2ff', '#9fd4ff', '#6fa9f5'], { glow: '#1a4bb8', sink: 2.2 });
  // the cut itself: one bright line through the picture, where the blade went
  const line = first ? S.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform float k; void main(){ float w=(1.-abs(q.x))*(1.-k), d=abs(q.y)/max(w,.001), a=smoothstep(1.,.2,d)*smoothstep(1.,.7,k); if(a<.01) discard; gl_FragColor=vec4(mix(vec3(.35,.95,1.35),vec3(1.1,1.25,1.35),smoothstep(.6,.0,d)),a); \n#include <colorspace_fragment>\n}' }))) : null;
  if (line) { line.position.set(S.at.x + gx, S.y0 + 2.6, S.at.z + gz); line.rotation.set(0, yaw, .16); line.scale.set(9.5, .5, 1); line.renderOrder = 9; line.visible = false; }
  let play = ''; const endAt = first ? ACTS.hush.seconds : ACTS.hush.from + ACTS.hush.again;
  return {
    camera: first ? [
      [0, ...cam(2.4, 1.15, 8.6, .1, 2.75, 0)], [1.15, ...cam(2.2, 1.2, 8.0, .1, 2.85, 0)], [2.1, ...cam(-2.6, 1.5, 9.4, .9, 2.8, 1.4)], [CUT, ...cam(-2.4, 1.5, 8.8, .9, 2.8, 1.4)],
      [3.7, ...cam(-2.9, 1.6, 10.0, .8, 2.4, 1.4)], [4.02, ...cam(-2.9, 1.6, 10.1, .8, 2.4, 1.4)], [4.05, ...cam(...NAME[0]), 'cut'], [4.7, ...cam(...NAME[1])], [5.1, ...cam(...NAME[2])], [6.7, ...cam(...NAME[3])],
    ] : [[3.8, ...cam(...NAME[0])], [4.7, ...cam(...NAME[1])], [5.1, ...cam(...NAME[2])], [6.7, ...cam(...NAME[3])]],
    events: [
      [.05, () => S.sfx('hushWind')], [1.0, () => { S.sfx('iceThud'); S.shake(.3); }], [1.35, () => { S.sfx('iceThud'); S.shake(.22); }], [1.7, () => { S.sfx('boss'); S.shake(.26); }], [2.0, () => { S.sfx('iceThud'); S.shake(.3); }],
      [CUT - .05, () => S.sfx('hushCut')], [CUT, () => { if (line) line.visible = true; S.shake(.10); }],
      [SLIDE, () => S.sfx('iceCrack')], [CRASH, () => { G?.hide(); chunks.go(); S.sfx('shatter'); S.sfx('iceBurst'); S.shake(.5); S.burst(S.at.x + gx, S.y0 + 1.6, S.at.z + gz, col, 46); S.play('hushChop', gx, gz, { level: 3, overrides: { radius: 3.4, duration: 2.2 } }); }],
      [4.55, () => S.sfx('hushTick')], [4.95, () => S.sfx('hushStill')],
    ],
    update(t, dt) {
      flakes(t, null); S.light(.72 + .28 * smooth((t - 5.8) / .8)); const turn = smooth((t - 3.85) / .72); S.put(0, 0, 0, away + (Math.PI + ASIDE) * turn - ASIDE * smooth((t - endAt + .45) / .45));
      skin.force({ lit: t < 4.5 ? (t > 2.1 && t < 2.7 ? .8 * Math.sin((t - 2.1) / .6 * 3.14) : 0) : smooth((t - 4.5) / .3) * (1 - .9 * smooth((t - 5.9) / .7)), open: .10, vein: t < 4.5 ? .05 : .5 * smooth((t - 4.5) / .4), wide: 0 });
      chunks.update(dt); if (t > 4.05) chunks.m.visible = false; if (line) { line.material.uniforms.k.value = sat((t - CUT) / .5); line.visible = t >= CUT && t < CUT + .5; }
      if (!G) return; const k = sat((t - 1) / (CUT - 1.05)), out = 17 - (17 - 3.7) * (1 - (1 - k) ** 1.35), [x, z] = at(4.6 - 2.5 * smooth(k * 1.1), out);
      if (t < CRASH) { for (const g of G.root) g.visible = t > .95; G.put(S.at.x + x, S.at.z + z, yaw + Math.PI, t < CUT ? .10 * Math.abs(Math.sin(t * 9)) : 0); }
      if (t < 1.95) { if (play !== 'walk') { play = 'walk'; G.play('walk', 0, 2.1); } } else if (play !== 'attack') { play = 'attack'; G.play(play, .16, .75); }
      if (t < CUT + .02) G.update(dt); if (t < CRASH) { const u = Math.max(0, t - SLIDE); G.cut(t < CUT, .06 * smooth((t - CUT) / .3) + 1.6 * u * u * 3.2, Math.max(0, u - .28) ** 2 * 16); G.freeze(smooth((t - CUT) / .55)); }
    },
    end() { skin.force(null); S.put(0, 0, 0, yaw); S.cue(null); G?.hide(); },
  };
}

// one black feather: the left half in the light, a pale shaft, a blue point
function blackFeather(T) {
  const side = [[-1, 0], [-.8, .13], [-.4, .20], [.2, .21], [.6, .16], [.86, .08], [1, 0]], pos = [], col = [], add = (p, c) => { pos.push(p[0], p[1], 0); col.push(...c); };
  for (const s of [-1, 1]) for (let i = 0; i < side.length - 1; i++) { const [y0, w0] = side[i], [y1, w1] = side[i + 1], c = y => { const k = Math.max(0, (y - .3) / .7); return (s < 0 ? [.045, .10, .42] : [.012, .02, .13]).map((v, j) => v + ([.10, .42, .95][j] - v) * k * .7); }; for (const [p, y] of [[[0, y0], y0], [[s * w0, y0], y0], [[s * w1, y1], y1], [[0, y0], y0], [[s * w1, y1], y1], [[0, y1], y1]]) add(p, c(y)); }
  for (const p of [[-.014, -1.15], [.014, -1.15], [0, .8]]) add(p, [.35, .62, .95]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
const BREAK = 4.6;   // the statue bursts. What is left: her glaive, upright in the ice, the two halves of her mask at its foot, black feathers in the snow
export function die(S) {
  const { THREE, sat, smooth, e } = S, home = S.toHero(), away = [1.1, -1.1].sort((a, b) => Math.cos(home + b) - Math.cos(home + a))[0], V = view(S, home + away), { yaw, cam, at } = V,   // she reels away from the hero, so nobody stands between her and the camera
     flakes = snow(S, 170), mantle = S.bone('chest')?.children.filter(o => o.isInstancedMesh) || [], pale = new THREE.Color(.95, 1.35, 1.6); let halvesDown = false;
  // the two halves of the mask, on the floor in front of her at the end
  const half = side => { const s = new THREE.Shape(); s.moveTo(0, .52); s.quadraticCurveTo(side * .27, .34, side * .26, 0); s.quadraticCurveTo(side * .20, -.34, 0, -.56); s.lineTo(side * .035, -.36); s.lineTo(side * -.03, -.18); s.lineTo(side * .045, .02); s.lineTo(side * -.02, .22); s.lineTo(side * .04, .38); s.closePath(); const eye = new THREE.Path(); eye.moveTo(side * .06, .10); eye.quadraticCurveTo(side * .13, .15, side * .20, .13); eye.quadraticCurveTo(side * .13, .06, side * .06, .10); s.holes.push(eye);   // her closed eye, a slit
     const g = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .025, bevelThickness: .035, bevelSegments: 1, curveSegments: 5 }); const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: '#dfeaff', emissive: '#6f8fd8', emissiveIntensity: .34 })); m.castShadow = true; m.visible = false; return S.add(m); }, H = [half(1), half(-1)], from = new THREE.Vector3(); S.cue('fall', 1.62); if (e.mdl) e.mdl.body.visible = true;
  const R = (a, b) => a + Math.random() * (b - a), burst = pieces(S, Array.from({ length: S.low ? 34 : 64 }, () => { const x = R(-.9, .9), z = R(-.7, .7); return { x: S.at.x + x, y: S.y0 + R(.2, 3.6), z: S.at.z + z, vx: x * R(2, 5), vy: R(1, 6.5), vz: z * R(2, 5), s: [R(.07, .24), R(.12, .42), R(.07, .22)] }; }), ['#2c62c8', '#16307f', '#7fc4ff', '#0d1a52'], { glow: '#0c2a7a' });
  // feathers that come down slowly, turning
  const plume = S.add(new THREE.InstancedMesh(blackFeather(THREE), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 26)), o = new THREE.Object3D(), fall = Array.from({ length: 26 }, () => ({ a: R(0, 6.28), r: R(.5, 4.2), up: R(1.2, 5.4), v: R(.5, 1.0), p: R(0, 6.28), s: R(.34, .62) })); plume.frustumCulled = false; plume.visible = false;
  const src = S.held('glaive'), stand = src ? S.add(src.clone(true)) : null, size = new THREE.Vector3(); if (stand) { stand.userData.borrowed = true; stand.visible = false; }
  // one cold ray from above on what is left
  const ray = S.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { on: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform float on; void main(){ float w=mix(.46,.20,q.y), d=abs(q.x-.5)/w, a=pow(max(0.,1.-d),2.1)*smoothstep(0.,.10,q.y)*smoothstep(1.,.55,q.y)*.42*on; if(a<.004) discard; gl_FragColor=vec4(.42,.78,1.10,a); \n#include <colorspace_fragment>\n}' }))); ray.position.set(S.at.x, S.y0, S.at.z); ray.scale.set(5.4, 13, 1); ray.renderOrder = 2; ray.visible = false; let broke = false;
  const head = () => { const b = S.bone('head'); if (b) { b.getWorldPosition(from); from.y += .1; } return from; };
  return {
    camera: [
      [0, ...cam(2.4, 1.7, 7.6, 0, 3.0, 0)], [.8, ...cam(1.4, 2.4, 5.6, 0, 3.6, 0)], [1.45, ...cam(.9, 2.7, 4.9, 0, 3.9, 0)], [1.75, ...cam(.8, 3.0, 5.9, 0, 3.6, 0)], [2.4, ...cam(.7, 2.7, 6.3, 0, 3.2, 0)],
      [3.1, ...cam(1.2, 1.5, 6.6, 0, 2.0, 0)], [BREAK, ...cam(1.7, 1.4, 7.0, 0, 1.9, 0)], [5.0, ...cam(1.5, 1.4, 8.4, 0, 2.5, 0)], [6.4, ...cam(1.2, 1.5, 10.2, 0, 3.0, 0)],
    ],
    events: [
      [.02, () => { S.sfx('hushMask'); S.shake(.4); S.play('hushMaskHit', 0, 0, { overrides: { anchor: S.bone('head'), radius: 1.9, duration: .6 } }); }], [.6, () => S.sfx('hushTick')], [.95, () => { S.sfx('iceCrack'); S.shake(.12); }], [1.3, () => { S.sfx('iceCrack'); S.shake(.16); }],
      [1.60, () => { S.sfx('hushCry'); S.shake(.5); S.play('hushMaskHit', 0, 0, { overrides: { anchor: S.bone('head'), radius: 3.4, duration: 1.0, flakes: 40, spread: 4.5 } }); S.play('hushReap', 0, 0, { overrides: { radius: 4.2, duration: 1.6, height: .2, lift: .3 } }); }],
      [2.72, () => { S.sfx('land'); S.sfx('hushChop'); S.shake(.3); S.play('hushChop', 0, 0, { overrides: { radius: 2.6, duration: 1.8, shardSize: .5 } }); }], [3.12, () => { halvesDown = true; S.sfx('hushMask'); S.burst(head().x, from.y, from.z, pale, 18); }], [3.3, () => S.sfx('freezeUp')], [BREAK, () => { S.sfx('hushMask'); S.sfx('iceBurst'); S.sfx('shatter'); S.shake(.55); burst.go(); S.burst(S.at.x, S.y0 + 2, S.at.z, pale, 60); S.play('hushMaskHit', 0, 0, { overrides: { height: 2.2, radius: 4.2, duration: .8, flakes: 40, spread: 5 } }); S.play('hushChop', 0, 0, { level: 3, overrides: { radius: 3.2, duration: 1.4 } }); }], [5.1, () => S.sfx('hushWind')],
    ],
    update(t, dt) {
      e.mv = false; flakes(t, null); S.put(0, 0, 0, home + away * smooth(t / .8)); S.light(1 - .40 * smooth(t / 1.2) + .14 * smooth((t - 3.4) / 1.5));
      const cry = t < 1.55 ? .62 + .3 * Math.sin(t * 17) * sat(t * 2) : t < 2.5 ? 1 : 1 - .97 * smooth((t - 2.6) / 1.0);
      skin.force({ lit: cry, open: t < 1.55 ? .60 + .3 * smooth(t / 1.5) : .97, bare: t > 3.12, vein: t < 2.5 ? 1 : 1 - smooth((t - 2.6) / 1.2), wide: t < 1.55 ? .06 + .08 * Math.abs(Math.sin(t * 9)) : .14 + .30 * smooth((t - 1.6) / .5), ice: t < BREAK ? smooth((t - 3.1) / 1.25) : 0, edge: 1 });
      if (t >= BREAK) skin.force({ lit: .9, open: .97, bare: true, vein: 1, wide: .4, ice: 0, edge: 1 });
      if (t >= BREAK && !broke) { broke = true; if (stand) { src.getWorldScale(size); stand.scale.copy(size); stand.position.set(S.at.x, S.y0 + .40 * size.y, S.at.z); stand.rotation.set(0, yaw + .25, .07, 'YXZ'); stand.visible = true; } if (e.mdl) e.mdl.body.visible = false; plume.visible = ray.visible = true; }
      burst.update(dt); const after = t - BREAK; if (after > 0) { ray.rotation.y = yaw; ray.material.uniforms.on.value = smooth(after / .9); fall.forEach((f, i) => { const y = Math.max(.06, f.up + 1.6 * (1 - (1 - sat(after / .35)) ** 2) - f.v * after * 1.3), down = y <= .07; o.position.set(S.at.x + Math.sin(f.a) * f.r * sat(after / .3 + .3) + (down ? 0 : .25 * Math.sin(after * 2 + f.p)), S.y0 + y, S.at.z + Math.cos(f.a) * f.r * sat(after / .3 + .3)); o.rotation.set(down ? 1.5 : 1.1 + .5 * Math.sin(after * 2.3 + f.p), f.p + after * (down ? 0 : 1.2), .4 * Math.sin(after * 1.7 + f.p)); o.scale.setScalar(f.s); o.updateMatrix(); plume.setMatrixAt(i, o.matrix); }); plume.instanceMatrix.needsUpdate = true; }
      for (const m of mantle) m.visible = m.visible && t < 1.6;
      for (const [i, m] of H.entries()) {   // they fall from her face and lie flat; when she is gone they lean against the foot of the glaive, the crack between them
        m.visible = halvesDown; if (!halvesDown) continue; const u = t - 3.12, side = i ? -1 : 1, up = after > 0; m.rotation.order = 'YXZ';
        const [x, z] = up ? at(side * .30, .62) : at(side * (.12 + .28 * sat(u / .45)), .4 + .55 * (1 - (1 - sat(u / .6)) ** 2)); m.position.set(S.at.x + x, S.y0 + (up ? .74 : Math.max(.09, 2.5 + .4 * u - 9 * u * u)), S.at.z + z);
        m.rotation.set(up ? -.30 : -1.48 * sat(u / .42), yaw + side * (up ? .16 : .3 * sat(u / .45)), side * (up ? -.10 : -.25 * sat(u / .42))); m.scale.setScalar(up ? 1.30 : .72);
      }
    },
    end() { skin.force(null); e.g.visible = false; if (e.mdl) e.mdl.body.visible = true; e.lift = 0; },
  };
}
