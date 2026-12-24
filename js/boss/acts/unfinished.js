// THE UNFINISHED. Entrance: he stands on his stand, complete, and nobody is inside. Then a fire catches in his chest. He looks at his hands,
// turns, takes the burning sword off the wall, and brings it down: the floor takes the fire, and so does his cape. Death: the fire tears out of
// every gap in him. He goes down on both knees and holds on to his sword while it leaves him, from the feet up. The plate that was never
// finished falls off his shoulder. What stays is an empty suit of armor, kneeling, with one ember in it. Then that goes out, too.
// Everything seen is his real body and his real sword.   Tools: `S` in js/boss/entrance.js. Times in seconds, places in metres.
import { unfinSkin as skin } from '../../fx/unfinishedSkin.js';
import { UNFIN_HEAT as H, UNFIN_MODEL } from '../../data/unfinished.js';
import { FLOOR } from '../../fx/unfinishedFx.js';
import { seamPath } from '../hexPaths.js';

// the wall his sword hangs on: big dark blocks, a frame of iron, the shape of the sword drawn on it with chalk. It sinks into the floor after
let picture = null;
const EYE = [.030, .062, .112];   // where his eyes are, from the bone of his head
function wall(S) {
  const T = S.THREE, W = 7.4, HI = 8.4; if (!picture) {
    const c = document.createElement('canvas'); c.width = 768; c.height = 872; const g = c.getContext('2d'); let seed = 3; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; g.fillStyle = '#120b20'; g.fillRect(0, 0, 768, 872);
    for (let j = 0; j < 9; j++) for (let i = -1; i < 6; i++) { const w = 150, h = 97, x = i * w + (j % 2) * 75 + 4, y = j * h + 4; g.fillStyle = ['#3a3158', '#443a66', '#332b50', '#4b3f6b'][Math.floor(R() * 4)]; g.beginPath(); g.roundRect(x, y, w - 8, h - 8, 7); g.fill(); g.fillStyle = 'rgba(160,140,210,.30)'; g.fillRect(x + 6, y + 3, w - 22, 5); g.fillStyle = 'rgba(8,4,20,.35)'; g.fillRect(x + 4, y + h - 20, w - 16, 9); for (let k = 0; k < 7; k++) { g.globalAlpha = .18; g.fillStyle = R() < .5 ? '#120b20' : '#8d7fb8'; g.beginPath(); g.ellipse(x + R() * w, y + R() * h, 4 + R() * 12, 3 + R() * 7, 0, 0, 7); g.fill(); g.globalAlpha = 1; } }
    const l = g.createRadialGradient(384, 380, 60, 384, 440, 560); l.addColorStop(0, 'rgba(255,120,40,.34)'); l.addColorStop(.5, 'rgba(180,40,30,.10)'); l.addColorStop(1, 'rgba(6,2,16,.62)'); g.fillStyle = l; g.fillRect(0, 0, 768, 872);
    g.strokeStyle = 'rgba(225,205,240,.55)'; g.lineWidth = 4; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(384, 90); g.lineTo(424, 150); g.lineTo(424, 470); g.lineTo(480, 440); g.lineTo(470, 520); g.lineTo(400, 530); g.lineTo(400, 660); g.lineTo(368, 660); g.lineTo(368, 530); g.lineTo(298, 520); g.lineTo(288, 440); g.lineTo(344, 470); g.lineTo(344, 150); g.closePath(); g.stroke(); g.setLineDash([]);
    picture = new T.CanvasTexture(c); picture.colorSpace = T.SRGBColorSpace; }
  const G = new T.Group(), toon = c => new T.MeshToonMaterial({ color: c, emissive: c, emissiveIntensity: .12 }), iron = toon('#4b4470'), brass = toon('#b57a38'), stone = new T.MeshToonMaterial({ map: picture, emissive: '#ffffff', emissiveMap: picture, emissiveIntensity: .20 }), box = (m, w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; G.add(o); const k = new T.Mesh(o.geometry, new T.MeshBasicMaterial({ color: '#0c0716', side: T.BackSide })); k.position.copy(o.position); k.scale.set(1 + .10 / w, 1 + .10 / h, 1 + .10 / d); G.add(k); return o; };
  const face = new T.Mesh(new T.PlaneGeometry(W, HI), stone); face.position.set(0, HI / 2, .31); G.add(face); box(iron, W, HI, .6, 0, HI / 2, 0); for (const x of [-1, 1]) { box(iron, .55, HI + .5, 1, x * (W / 2 + .1), HI / 2 + .1, 0); for (let i = 0; i < 5; i++) { const n = new T.Mesh(new T.SphereGeometry(.12, 8, 6), brass); n.position.set(x * (W / 2 + .1), .9 + i * 1.75, .52); G.add(n); } } box(iron, W + 1.4, .7, 1.05, 0, HI + .25, 0);
  for (const x of [-.42, .42]) { const h = new T.Mesh(new T.TorusGeometry(.22, .07, 7, 14, 4.2), brass); h.position.set(x, 4.55, .5); h.rotation.set(0, 1.57, .6); G.add(h); } return S.add(G);
}
// a warm ember with a soft halo
function ember(S) { const T = S.THREE, mk = (c, b) => S.add(new T.Sprite(new T.SpriteMaterial({ color: new T.Color(...c), map: S.glow, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: b, toneMapped: false }))), halo = mk([.75, .10, .02], T.AdditiveBlending), core = mk([1, .55, .12], T.AdditiveBlending); halo.renderOrder = 8; core.renderOrder = 9; return (p, size, a) => { halo.position.copy(p); core.position.copy(p); halo.scale.setScalar(size * 2.4); core.scale.setScalar(size * .7); halo.material.opacity = a * .7; core.material.opacity = a; }; }
// at(side, out) = a place seen from him (out = toward the hero). orbit(degrees, away, up, look side, look up, look out) = the camera walks around
// him: never straight between him and the hero, who may stand anywhere in front of him
const frame = S => { const yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c], cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; }; return { yaw, at, cam, orbit: (deg, away, up, ls, lu, lo) => cam(Math.sin(deg / 57.3) * away, up, Math.cos(deg / 57.3) * away, ls, lu, lo) }; };

export function enter(S) {
  const { THREE, sat, smooth, ease } = S, { yaw, at, cam, orbit } = frame(S), k = UNFIN_MODEL.height / 1.889, first = S.first, HIT = 4.36, V = () => new THREE.Vector3(), room = skin.room, blaze = room?.blaze;
  // the wall stands behind his right hand; the sword hangs where that hand will take it
  const W = wall(S), [wx, wz] = at(-.62 * k, -.40 * k - 1.05); W.position.set(S.at.x + wx, S.y0 - .1, S.at.z + wz); W.rotation.y = yaw; if (!first) W.visible = false;
  const real = S.held('sword'), hung = real?.clone(true); if (hung) { hung.userData.borrowed = true; const [x, z] = at(-.62 * k, -.40 * k); hung.position.set(S.at.x + x, S.y0 + 1.18 * k, S.at.z + z); hung.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw); hung.scale.setScalar(k * UNFIN_MODEL.props[0].length); S.add(hung); hung.visible = first; }
  const spark = ember(S), p = V(), show = on => { if (real) real.visible = on; }; show(!first); skin.stage = S.e; if (first) S.cue('rise', HIT); else S.cue('riseLate');
  const chest = () => { const b = S.bone('chest'); if (b) { b.getWorldPosition(p); p.y += .35; const [x, z] = at(0, .55); p.x += x; p.z += z; } else p.set(S.at.x, S.y0 + 4, S.at.z); return p; };
  const eyes = [ember(S), ember(S)], FROM = S.y0 + 3.45;   // the light starts at the bottom of his ribs and climbs
  const force = (o) => skin.force({ heat: H.heat[0], chest: H.chest[0], cape: 0, blade: .6, raw: 0, crown: 0, doors: 0, cold: 0, coldB: 0, ...o });
  return {
    camera: [
      [0, ...cam(1.5, 3.9, 3.5, -.1, 4.5, 0)], [1.95, ...cam(.75, 4.2, 3.6, 0, 4.55, 0)], [2.62, ...cam(.55, 3.9, 4.5, 0, 4.5, 0)], [2.95, ...orbit(20, 7.6, 2.3, -.3, 3.7, 0)],
      [3.35, ...orbit(34, 8.6, 1.9, -.7, 4.1, -.4)], [4.1, ...orbit(37, 9.6, 1.5, -.4, 4.2, 0)], [HIT, ...orbit(36, 10.2, 1.7, -.1, 2.9, 1.2)], [4.6, ...orbit(35, 10.9, 1.9, 0, 2.7, 1.0)], [6.6, ...orbit(27, 10.6, 2.1, 0, 2.9, 0)],
    ],
    events: [
      [.25, () => S.sfx('unfinLast')],
      [1.98, () => { S.sfx('unfinWake'); S.shake(.3); const c = chest(); blaze?.puff(c.x, c.y - .7, c.z, 26, { kind: 1, size: .045, speed: 3, up: 2, sec: 1.1 }); }],
      // then it stands behind his shoulders, beside the horns. Never over his face
      [2.34, () => { S.sfx('unfinHeat'); S.shake(.2); blaze?.cling(26, .52, 1.05, i => { const s = i % 2 ? 1 : -1, w = s * (.62 + Math.random() * 1.0), y = S.y0 + 4.0 + Math.random() * .5, [x, z] = at(w, -.75 - Math.random() * .3), [lx, lz] = at(s * .28, 0); return (p, d) => { p.set(S.at.x + x, y, S.at.z + z); d.set(lx, 1, lz); return 1.15; }; }); }],
      [2.75, () => S.sfx('unfinLift')],
      [3.30, () => { S.sfx('unfinHook'); show(true); if (hung) hung.visible = false; const [x, z] = at(-.62 * k, -.40 * k); blaze?.puff(S.at.x + x, S.y0 + 4.2, S.at.z + z, 18, { kind: 1, size: .05, speed: 3, up: 2, sec: .8 }); }],
      [4.12, () => S.sfx('unfinSwing')],
      [HIT, () => {
        S.sfx('unfinQuench'); S.shake(.65); const [x, z] = at(-.6, 4.6), o = FLOOR.at.value; S.play('unfinCleave', x, z, { facing: yaw, overrides: { radius: 2.6, length: 5 } });
        const ways = Array.from({ length: 6 }, (_, i) => seamPath(o, FLOOR.tile.value, S.at.x + x, S.at.z + z, yaw + (i + .5) / 6 * 6.2832, 14)); S.play('unfinSeams', x, z, { overrides: { ways: ways.map(w => w.map(([a, b]) => [a - S.at.x - x, b - S.at.z - z])), hit: .001, speed: 17, width: .7, length: 15, burn: 1.3, duration: 2.2 } });
        blaze?.puff(S.at.x + x, S.y0 + .3, S.at.z + z, 30, { size: .5, speed: 5, up: 3, wide: 1 }); blaze?.puff(S.at.x + x, S.y0 + .4, S.at.z + z, 40, { kind: 1, size: .06, speed: 7, up: 6, sec: 1.2 });
      }],
      [HIT + .12, () => { S.sfx('unfinHeat'); }],
    ],
    update(t, dt) {
      S.put(0, 0, 0, yaw); S.light(first ? .50 + .50 * smooth((t - 1.9) / 1.6) : 1, 1);
      // cold iron. Then the fire is there, all at once; the cape catches it when the sword comes down
      const on = first ? sat((t - 1.96) / .12) : 1, far = first ? 3.4 * smooth((t - 1.96) / .72) - .1 : 99; skin.climb(FROM, t > 2.8 ? 99 : far);
      { const o = S.bone('head'), k = first ? sat((t - 2.42) * 9) * (1 - .45 * sat((t - 2.6) * 3)) * sat((3.2 - t) * 4) : 0; eyes.forEach((e, i) => { if (o) { p.set((i ? 1 : -1) * EYE[0], EYE[1], EYE[2]); o.localToWorld(p); } e(p, .34, k); }); }
      const over = first ? Math.max(0, 1 - (t - 2) / .9) : 0, c = t < HIT + .05 ? 0 : (t - HIT - .05) / .35; force({ cold: 1 - on, coldB: 0, heat: H.heat[0] + .7 * over * on + .5 * Math.max(0, 1 - Math.abs(t - HIT) * 1.4), chest: H.chest[0] * on + .6 * over * on + .35 * Math.max(0, 1 - Math.abs(t - HIT)), cape: c <= 0 ? 0 : c < 1 ? .95 * ease(c) : .95 - (.95 - H.cape[0]) * smooth((t - HIT - .9) / 1.5), blade: .6 + .5 * Math.max(0, 1 - Math.abs(t - HIT) * 1.2), doors: 0 });
      // one ember drifts in through the grate before it catches
      const u = sat((t - .55) / 1.42); if (first && t < 2.2) { chest(); const [x, z] = at(1.0 * (1 - u) ** 1.5 + .12 * Math.sin(t * 5) * (1 - u), .5 * (1 - u)); p.x += x; p.z += z; p.y += 1.5 * (1 - u) ** 1.3 - .2 * (1 - u); spark(p, .34 + .5 * sat((t - 1.8) * 6), t > .5 ? sat((t - .5) * 4) * sat((2.15 - t) * 6) : 0); } else spark(p, .1, 0);
      if (first && t > 4.5) W.position.y = S.y0 - .1 - 9.5 * smooth((t - 4.5) / 1.5);
    },
    end() { show(true); skin.climb(0, 99); skin.force(null); skin.stage = null; S.put(0, 0, 0, yaw); S.cue(null); },
  };
}

export function die(S) {
  const { THREE, sat, smooth, ease, e } = S, { yaw, at, orbit } = frame(S), room = skin.room, blaze = room?.blaze, props = room?.props, p = new THREE.Vector3(), q = new THREE.Vector3(), from = new THREE.Vector3(), spark = ember(S); let off = false, owe = 0; S.cue('fall', 1.6); props?.makeWay?.(S.at.x, S.at.z, [[40, 9.4], [60, 9], [78, 8]].map(([d, r]) => { const [x, z] = at(Math.sin(d / 57.3) * r, Math.cos(d / 57.3) * r); return [S.at.x + x, S.at.z + z]; })); skin.stage = e;
  const bone = n => { const b = S.bone(n); if (b) b.getWorldPosition(p); else p.set(S.at.x, S.y0 + 3.6, S.at.z); return p; }, start = { ...skin.now }, tear = (n, k = 12) => { bone(n); blaze?.puff(p.x, p.y, p.z, k, { size: .5, speed: 4.2, up: 2.4, wide: .3 }); blaze?.puff(p.x, p.y, p.z, k, { kind: 1, size: .055, speed: 6, up: 4, sec: 1 }); }, soot = (x, y, z, n, o = {}) => blaze?.puff(x, y, z, n, { kind: 2, size: .9, speed: .7, up: 1.3, sec: 2, wide: .7, ...o });
  return {
    camera: [
      [0, ...orbit(40, 9.4, 2.1, 0, 3.3, 0)], [.8, ...orbit(46, 8.8, 1.8, 0, 3.2, 0)], [1.6, ...orbit(56, 8.6, 1.6, 0, 2.3, .5)], [2.6, ...orbit(64, 8.6, 1.5, 0, 3.0, .5)], [3.6, ...orbit(70, 9.0, 1.8, 0, 3.0, .6)],
      [4.6, ...orbit(74, 8.6, 1.9, 0, 2.1, .9)], [5.6, ...orbit(77, 7.9, 1.5, 0, 1.95, .8)], [6.8, ...orbit(79, 7.4, 1.3, 0, 1.9, .75)],   // the last picture: from the side, a knight who kneels before his own sword
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.sfx('unfinPain'); S.shake(.55); tear('chest', 26); tear('armR'); }], [.38, () => { tear('foreL'); tear('head', 16); S.shake(.2); }], [.75, () => { S.sfx('unfinCough'); tear('hips', 18); tear('shL'); S.shake(.25); }], [1.12, () => { tear('foreR'); tear('chest', 18); }],
      [1.5, () => { S.sfx('unfinSlam'); S.shake(.55); const [x, z] = at(0, 1.4); S.play('unfinCleave', x, z, { facing: yaw, overrides: { radius: 1.6, length: 1.6 } }); blaze?.puff(S.at.x, S.y0 + .3, S.at.z, 26, { kind: 1, size: .055, speed: 6, up: 3, sec: 1 }); soot(S.at.x, S.y0 + .3, S.at.z, 10, { speed: 2.6, up: .5 }); }],
      [2.35, () => S.sfx('unfinRoar')], [3.35, () => S.sfx('unfinCool')],
      [4.45, () => { S.sfx('unfinCatch'); S.shake(.15); const b = S.bone('plate'); if (b) { b.getWorldPosition(from); b.scale.setScalar(.001); off = !!props?.makePlate(e.mdl.body, e.mdl.body.children[0].scale.x); props?.plateHot(false); } }],
      [4.92, () => { if (off) { S.sfx('unfinAnvil', { volume: .8 }); S.shake(.18); const [x, z] = at(-.9, 3.4); blaze?.puff(S.at.x + x, S.y0 + .2, S.at.z + z, 14, { kind: 1, size: .04, speed: 3, up: 2, sec: .7 }); } }],
      [6.05, () => S.sfx('unfinLast')],
    ],
    update(t, dt) {
      S.put(0, 0, 0, yaw); S.light(1 - .42 * smooth((t - 2.6) / 1.6));
      const pain = Math.max(0, Math.sin(sat(t / 1.5) * 3.1416)), leave = smooth((t - 2.3) / .7) * (1 - smooth((t - 3.5) / .6)), cold = smooth((t - 3.0) / 1.5), last = t < 6.05 ? .75 + .25 * Math.sin(t * 11) * Math.sin(t * 4.3) : Math.max(0, 1 - (t - 6.05) / .35);
      skin.force({ heat: Math.max(start.heat, .9) * (1 - cold) + .3 * pain, chest: 1.0 + .35 * leave, cape: Math.min(1, start.cape + t * .3) + 3.6 * smooth((t - 2.6) / 1.9), crown: Math.max(start.crown, pain * .8) * (1 - smooth((t - 3.1) / .7)), blade: start.blade * (1 - smooth((t - 3.0) / 1.2)), raw: start.raw * (1 - cold), doors: 40 * smooth(t / 1.2) + 50 * smooth((t - 3.2) / 1.2), cold: Math.min(.985, cold), coldB: smooth((t - 2.9) / 1.3) });
      // the fire leaves him: a stream of it, up out of the open furnace
      if (leave > .02) { bone('chest'); owe += 90 * leave * dt; const [x, z] = at(0, .5); while (owe > 1) { owe--; blaze?.puff(p.x + x, p.y + .2, p.z + z, 1, { size: .62, speed: .8, up: 5.2, sec: .95, wide: .28 }); } }
      if (t > 3.2 && t < 5.6 && Math.random() < dt * 9) { bone(Math.random() < .5 ? 'chest' : 'shL'); soot(p.x, p.y + .4, p.z, 1, { size: .75 }); } if (t > 3 && t < 4.6 && Math.random() < dt * 26) { const [x, z] = at(Math.random() * 2.4 - 1.2, -.9); blaze?.puff(S.at.x + x, S.y0 + .6 + Math.random() * 2.4, S.at.z + z, 1, { kind: 1, size: .045, speed: .8, up: 1.4, sec: 1.6 }); }
      // the plate that was never finished: it slides off, hits the floor, rocks, and lies there
      if (off) { const u = t - 4.45, [x, z] = at(-.9, 3.5), fall = sat(u / .47), hop = u > .47 ? .5 * Math.max(0, Math.sin(Math.min(1, (u - .47) / .34) * 3.1416)) : 0, k = sat(u / .85); props.placePlate(from.x + (S.at.x + x - from.x) * k, S.y0 + .42 + (from.y - S.y0 - .42) * (1 - fall * fall) + hop, from.z + (S.at.z + z - from.z) * k, yaw + 2.6 * (1 - (1 - k) ** 2)); }
      // one ember stays in the dark furnace, and goes out
      bone('chest'); const [x, z] = at(0, .62); q.set(p.x + x, p.y + .05, p.z + z); spark(q, .85, t > 4.2 ? sat((t - 4.2) * 2) * last * .9 : 0);
    },
    end() { skin.force(null); skin.stage = null; props?.stowPlate(); props?.plateHot(true); props?.makeWay?.(0, 0, null); const b = S.bone('plate'); if (b) b.scale.setScalar(1); blaze?.puff(S.at.x, S.y0 + 1.4, S.at.z, 22, { kind: 2, size: 1.3, speed: 1.4, up: 1.2, sec: 1.8, wide: 1 }); e.g.visible = false; e.lift = 0; },
  };
}
