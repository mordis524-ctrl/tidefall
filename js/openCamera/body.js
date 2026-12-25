// OPEN CAMERA, the Warrior's body: lays the new moves (assets/models/open/warrior_moves.json, made by tools/open/moves.py) over whatever his own animation
// does. Nothing of his model or of js/heroModel.js is changed: his bones are bent after his own animation and put back before the next one.
// While he runs, his legs keep running and only the upper half strikes.
import * as THREE from 'three';
import { SWINGS } from '../data/openCombat.js';

const FILE = new URL('../../assets/models/open/warrior_moves.json', import.meta.url).href, LEGS = /(UpLeg|Leg|Foot|ToeBase)$/, IN = .055, OUT = .2, clamp = k => Math.min(1, Math.max(0, k)), soft = k => k * k * (3 - 2 * k);
// the painted arc of each swing: span and tilt decide which way it runs. right = his right hand side
const ARCS = {
  light1: { radius: 2.35, span: 2.5, rise: -1.5, height: 1.15, sweep: .9, duration: .26, thickness: .40 }, light2: { radius: 2.4, span: -2.6, rise: .25, height: 1.12, sweep: -.9, duration: .26, thickness: .40 },
  light3: { radius: 2.95, span: 3.6, rise: -.2, height: 1.0, sweep: 1.5, duration: .40, thickness: .50 }, heavy1: { radius: 2.9, span: 1.7, rise: 2.3, height: 1.25, sweep: .1, duration: .32, thickness: .50 },
  heavy2: { radius: 3.0, span: -4.2, rise: .3, height: .95, sweep: -1.9, duration: .42, thickness: .52 }, heavy3: { radius: 3.2, span: 2.3, rise: 2.5, height: 1.4, sweep: .1, duration: .38, thickness: .60 },
  airLight: { radius: 2.6, span: 3.0, rise: -.4, height: 1.1, sweep: 1.2, duration: .30, thickness: .42 }, airHeavy: { radius: 3.0, span: 1.9, rise: 2.4, height: 1.3, sweep: .1, duration: .34, thickness: .55 },
};
// light ones are blue, the big ones gold with a white edge: thick enough to stand out against a field of flowers
const BLUE = { color: [.10, .50, 1.35], edge: [2.6, 2.9, 3.1], glow: 1, echoes: 1, echoWidth: .10 }, GOLD = { color: [1.15, .36, .03], edge: [1.7, 1.25, .55], glow: 1, echoes: 1, echoWidth: .12 };
export function createBody(O) {
  const { game, player } = O, { heroModel, visuals, ringFx, burst, warSwing } = game, clips = {}; let names = null, bones = null, owner = null, run = 0, w = 0, now = null, away = 0, held = null;
  const from = [], base = [], hipBase = new THREE.Vector3(), hipFrom = new THREE.Vector3(), hipNow = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), color = new THREE.Color(); let put = false, dt = .016;
  fetch(FILE).then(r => r.json()).then(j => {
    names = j.bones.map(n => 'mixamorig' + n); const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
    for (const [k, c] of Object.entries(j.clips)) clips[k] = { n: c.n, long: (c.n - 1) / j.fps, q: Float32Array.from(new Int16Array(raw(c.q)), v => v / 32767), hips: new Float32Array(raw(c.hips)) };
  }).catch(e => console.warn('open camera, moves:', e.message));
  function own() {
    const b = heroModel.body; if (!b || !names) return false; if (b === owner) return true; owner = b; put = false; const all = {}; b.traverse(o => { if (o.isBone) all[o.name.replace(':', '')] = o; });
    bones = names.map(n => all[n] || null); bones.forEach((_, i) => { from[i] = new THREE.Quaternion(); base[i] = new THREE.Quaternion(); }); return true;
  }
  // one moment of a clip
  function read(c, t, i, out) { const f = clamp(t / c.long) * (c.n - 1), a = Math.floor(f), b = Math.min(c.n - 1, a + 1), B = names.length; out.fromArray(c.q, (a * B + i) * 4); q2.fromArray(c.q, (b * B + i) * 4); return out.slerp(q2, f - a); }
  function hips(c, t, out) { const f = clamp(t / c.long) * (c.n - 1), a = Math.floor(f), b = Math.min(c.n - 1, a + 1), k = f - a; return out.set(c.hips[a * 3] + (c.hips[b * 3] - c.hips[a * 3]) * k, c.hips[a * 3 + 1] + (c.hips[b * 3 + 1] - c.hips[a * 3 + 1]) * k, c.hips[a * 3 + 2] + (c.hips[b * 3 + 2] - c.hips[a * 3 + 2]) * k); }
  function play(name, seconds, { stay = false, start = 0 } = {}) {
    const c = clips[name]; if (!c || !own()) return; if (w > .02) { bones.forEach((b, i) => b && from[i].copy(b.quaternion)); hipFrom.copy(bones[0].position); away = 0; } else away = 1;      // from wherever he is right now
    now = { c, name, t: start, rate: seconds ? c.long / seconds : 1, end: seconds || c.long, stay };
  }
  function restore() { if (!put || !bones) return; bones.forEach((b, i) => b && b.quaternion.copy(base[i])); bones[0].position.copy(hipBase); put = false; }
  // On foot: a slow step lays the walk over his run, and out of a run he braces when he stops. The whole body leans from the feet (move.js says how far)
  let slow = 0, step = 0, ranAt = 0, fast = 0; const tilt = new THREE.Euler(0, 0, 0, 'YXZ');
  function gait(d, walking) {
    const r = O.run, v = walking && !O.jump.air ? r.pace : 0, moving = v > .02; ranAt = moving && v > .85 ? ranAt + d : moving ? ranAt : 0;
    if (!moving && fast > .3 && !now && !O.st.dodge && !O.jump.air) play('brace', .42); fast = moving ? (v > .85 ? fast + d : 0) : 0; if (moving && now?.name === 'brace') { now.end = Math.min(now.end, now.t); }
    const c = clips.walk; slow += ((moving && v < .62 ? 1 : 0) - slow) * (1 - Math.exp(-d * 11)); step = (step + d * Math.max(.55, v / .34)) % (c?.long || 1);
    if (c && slow > .01) { if (!put) keep(); bones.forEach((b, i) => { if (b) b.quaternion.slerp(read(c, step, i, q), slow); }); bones[0].position.lerp(hips(c, step, hipNow), slow); }
    if (!O.st.dodge && !O.st.jump) { const k = O.jump.air ? .3 : 1, u = Math.PI / 180, B = heroModel.body; tilt.set(r.lean.ahead * u * k, 0, -r.lean.side * u * k); B.quaternion.setFromEuler(tilt); leaned = true; } else if (leaned) leaned = false;
  }
  let leaned = false;
  function keep() { bones.forEach((b, i) => b && base[i].copy(b.quaternion)); hipBase.copy(bones[0].position); put = true; }
  function bend(d, walking) {
    if (!own()) return; gait(d, walking); if (now) { now.t += d; away = Math.min(1, away + d / IN); } const on = now && (now.stay || now.t < now.end); w = clamp(w + (on ? d / IN : -d / OUT)); run += ((walking && !O.jump.air ? 1 : 0) - run) * (1 - Math.exp(-d * 12)); if (w <= 0) { now = null; return; } if (!now) return;
    if (!put) keep(); const t = Math.min(now.t * now.rate, now.c.long), k = soft(w), leg = k * (1 - .92 * run), a = soft(away);
    bones.forEach((b, i) => { if (!b) return; read(now.c, t, i, q); if (a < 1) q.copy(q2.copy(from[i]).slerp(q, a)); b.quaternion.slerp(q, i === 0 ? k * (1 - .7 * run) : LEGS.test(names[i]) ? leg : k); });
    hips(now.c, t, hipNow); if (a < 1) hipNow.lerpVectors(hipFrom, hipNow.clone(), a); bones[0].position.lerp(hipNow, leg);
  }
  const update = heroModel.update; heroModel.update = function (d, o) { restore(); dt = d; update.call(heroModel, d, { ...o, ...(now ? { swing: 0 } : {}), speed: o.speed * (O.run.dir ? Math.max(.5, O.run.pace) : 1) }); bend(d, o.walking); };
  return {
    play, clips, get moving() { return now?.name; }, get ready() { return !!names; },
    swing(name, seconds) { held = name; const S = SWINGS[name], c = clips[name]; play(name, (c?.long || S.long) * seconds / S.long); },
    stopSwing() { if (now && now.name === held) { now.end = Math.min(now.end, now.t); now.stay = false; } held = null; }, stay(name, on) { if (on) play(name, 0, { stay: true }); else if (now?.stay) { now.stay = false; now.end = 0; } },
    cut(name, way) { const A = ARCS[name], p = player.position; if (A) visuals.strike(p, { x: p.x + Math.sin(way), z: p.z + Math.cos(way) }, warSwing() ? 3 : 1, { ...(SWINGS[name].big || SWINGS[name].feel === 'medium' ? GOLD : BLUE), ...A }); },
    ground(p, r) { const y = game.groundY(p.x, p.z) + .08; ringFx(p.x, p.z, .4, r, '#ffe6a8', .34, y); ringFx(p.x, p.z, .2, r * .6, '#ffd890', .22, y + .02); burst(p.x, .3, p.z, color.setRGB(1.2, .95, .6), 20); },
    glint() { const h = bones?.[names.indexOf('mixamorigRightHand')]; if (!h) return; const v = h.getWorldPosition(new THREE.Vector3()); burst(v.x, v.y, v.z, color.setRGB(2.4, 2.2, 1.2), 5); },
    stop() { restore(); heroModel.update = update; },
  };
}
