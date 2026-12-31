// OPEN CAMERA, the Warrior's body: lays the new moves (assets/models/open/warrior_moves.json, made by tools/open/moves.py) over whatever his own animation
// does. Nothing of his model or of js/heroModel.js is changed: his bones are bent after his own animation and put back before the next one.
// While he runs, his legs keep running and only the upper half strikes. A move takes over from the hips upward and leaves him the same way, so nothing starts or
// stops all at once. On top of everything lie the springs of sway.js. When a blow lands, only he and the one he hit stand still for a moment (`freeze`).
import * as THREE from 'three';
import { LAND, SWAY, SWINGS } from '../data/openCombat.js';
import { createSway } from './sway.js';
import { heavyTrail } from '../fx/heavyTrail.js';
import { WEAPONS, fistOf } from '../weapons.js';
import { NEW } from '../data/newLooks.js';
import { CLOSE } from '../data/swordHold.js';
import { createTrueHold } from '../looks/trueHold.js';
import { HOLD } from '../data/trueHold.js';
import { ANIME } from '../data/animeSwing.js';
import { createFreeArm } from '../looks/freeArm.js';
import { PACKHITS } from '../data/packHits.js';
import { MODELS } from '../models.js';
import { createFit } from '../sharedMoves/fit.js';
import { createReady } from './ready.js';

// IN and OUT: hips and legs, the back, arms and head: [wait, seconds]
// a body that moves like another one (`movesOf` in js/models.js: Nolan like the Warrior): those moves, fitted to his own arms and legs (js/sharedMoves/fit.js)
const like = k => MODELS[k]?.movesOf || k;
const FILE = new URL('../../assets/models/open/warrior_moves.json', import.meta.url).href, OWN = { heroSolar: new URL('../../assets/models/open/solar_moves.json', import.meta.url).href }, TRUE = { heroSolar: new URL('../../assets/models/open/solar_true.json', import.meta.url).href }/* TRUEHOLD: his hits with human arms, laid beside the others */, SMALL = { heroSolar: new URL('../../assets/models/open/solar_one.json', import.meta.url).href }/* ONEHAND: the same with one hand */, CLEAN = { heroSolar: new URL('../../assets/models/open/solar_clean.json', import.meta.url).href }/* CLEANFALLS: up onto a rock, sliding down */, PACK = { heroSolar: new URL('../../assets/models/open/solar_pack.json', import.meta.url).href }/* PACKHITS: hits one and two from the move pack, his free arm swings along */, LEGS = /(UpLeg|Leg|Foot|ToeBase)$/, IN = [[0, .055], [.012, .065], [.026, .075], PACKHITS.arm.in], OUT = [[0, .20], [.03, .22], [.07, .26], PACKHITS.arm.out], FREE = /Left(Shoulder|Arm|ForeArm|Hand)$/, clamp = k => Math.min(1, Math.max(0, k)), soft = k => k * k * (3 - 2 * k);
const FIST = { heroSolar: new URL('../../assets/models/open/solar_fists.json', import.meta.url).href }, FISTED = { light1: 'fist_light1', light2: 'fist_light2', light3: 'fist_light3', airLight: 'fist_light2' };          // TESSSWORD: three punches (tools/blender-heroes/rig/solar_fists.py)
const READY = { heroSolar: new URL('../../assets/models/open/solar_ready.json', import.meta.url).href };          // SWORDHOLD: how he stands, ready and calm (js/openCamera/ready.js)
// what one sees of a swing is a ribbon that hangs on the blade itself (js/fx/heavyTrail.js). The painted arc in front of him is only a thin hint of how far it reaches: span and tilt decide which way it runs. right = his right hand side
const ARCS = {
  light1: { radius: 2.1, span: 2.5, rise: -1.5, height: 1.0, sweep: .9, duration: .20, thickness: .15 }, light2: { radius: 2.1, span: -2.6, rise: .25, height: 1.0, sweep: -.9, duration: .20, thickness: .15 },
  light3: { radius: 2.65, span: 3.6, rise: -.2, height: .9, sweep: 1.5, duration: .28, thickness: .22 },
  airLight: { radius: 2.3, span: 3.0, rise: -.4, height: 1.0, sweep: 1.2, duration: .22, thickness: .17 },
};
// light ones are blue, the big ones gold with a white edge: thick enough to stand out against a field of flowers
const BLUE = { color: [.10, .50, 1.35], edge: [2.6, 2.9, 3.1], glow: 1, echoes: 1, echoWidth: .10 }, GOLD = { color: [1.15, .36, .03], edge: [1.7, 1.25, .55], glow: 1, echoes: 1, echoWidth: .12 };
export function createBody(O) {
  const { game, player } = O, { heroModel, visuals, burst, warSwing } = game, clips = {}; let fit = null, names = null, bones = null, owner = null, run = 0, now = null, age = 9, held = null, frozen = 0, owed = 0, any = 0;
  const W = [0, 0, 0, 0]/* the fourth: his free arm, only in a hit from the pack */, group = [], bent = [], chains = {}, from = [], base = [], hipBase = new THREE.Vector3(), hipFrom = new THREE.Vector3(), hipNow = new THREE.Vector3(), hipBent = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), color = new THREE.Color(); let put = false, fresh = true; const sway = createSway();
  // the moves of the body he wears (OWN: a body with moves of its own), loaded when he puts it on
  let has = null, sharp = null; const load = file => { has = file; fetch(file).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => {
    if (has !== file) return; names = j.bones.map(n => 'mixamorig' + n); owner = null; for (const k in clips) delete clips[k]; const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
    const add = (J, pre = '') => { for (const [k, c] of Object.entries(J.clips)) { const C = { n: c.n, long: (c.n - 1) / J.fps, q: Float32Array.from(new Int16Array(raw(c.q)), v => v / 32767), hips: new Float32Array(raw(c.hips)), roll: c.roll, flip: c.flip }; clips[pre + k] = fit ? fit.clip(J.bones, C) : C; } }; add(j); sharp = null;
    if (NEW.trueHold && TRUE[like(key)]) { const mine = key; fetch(TRUE[like(mine)]).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(J => { if (has === file && key === mine) { add(J, 'true_'); sharp = fit ? fit.edge(J.edge) : J.edge; } }).catch(e => console.warn('true hold:', e.message)); }
    if (NEW.oneHand && SMALL[like(key)]) { const mine = key; fetch(SMALL[like(mine)]).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(J => { if (has === file && key === mine) add(J, 'one_'); }).catch(e => console.warn('one hand:', e.message)); }
    if (NEW.packHits && PACK[like(key)]) { const mine = key; fetch(PACK[like(mine)]).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(J => { if (has === file && key === mine) add(J, 'pack_'); }).catch(e => console.warn('pack hits:', e.message)); }
    if (NEW.tessSword && FIST[like(key)]) { const mine = key; fetch(FIST[like(mine)]).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(J => { if (has === file && key === mine) add(J, 'fist_'); }).catch(e => console.warn('fists:', e.message)); }
    if (NEW.swordHold && READY[like(key)]) { const mine = key; fetch(READY[like(mine)]).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(J => { if (has === file && key === mine) add(J); }).catch(e => console.warn('sword hold:', e.message)); }
    if (NEW.cleanFalls && CLEAN[like(key)]) { const mine = key; fetch(CLEAN[like(mine)]).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(J => { if (has === file && key === mine) add(J); }).catch(e => console.warn('clean falls:', e.message)); }
  }).catch(e => { console.warn('open camera, moves:', e.message); if (file !== FILE) load(FILE); }); }, wants = () => OWN[like(heroModel.modelKey)] || FILE; let key = null;
  function own() {
    const b = heroModel.body; if (!b) return false; if (key !== heroModel.modelKey) { key = heroModel.modelKey; if (has !== wants() || fit || like(key) !== key) { restore(); names = null; now = null; any = 0; fit = like(key) !== key ? createFit(MODELS[key].scene) : null; load(wants()); } } if (!names) return false; if (b === owner) return true; owner = b; put = false; const all = {}; b.traverse(o => { if (o.isBone) all[o.name.replace(':', '')] = o; });
    bones = names.map(n => all[n] || null); bones.forEach((_, i) => { for (const L of [from, base, bent]) L[i] = new THREE.Quaternion(); group[i] = i === 0 || LEGS.test(names[i]) ? 0 : /Spine/.test(names[i]) ? 1 : 2; });
    for (const n in SWAY.share) { const me = all['mixamorig' + n], up = []; if (!me) continue; for (let o = me.parent; o && o !== b.parent; o = o.parent) up.unshift(o); chains[n] = { me, up }; } sway.reset(); return true;
  }
  // one moment of a clip
  function read(c, t, i, out) { const f = clamp(t / c.long) * (c.n - 1), a = Math.floor(f), b = Math.min(c.n - 1, a + 1), B = names.length; out.fromArray(c.q, (a * B + i) * 4); q2.fromArray(c.q, (b * B + i) * 4); return out.slerp(q2, f - a); }
  function hips(c, t, out) { const f = clamp(t / c.long) * (c.n - 1), a = Math.floor(f), b = Math.min(c.n - 1, a + 1), k = f - a; return out.set(c.hips[a * 3] + (c.hips[b * 3] - c.hips[a * 3]) * k, c.hips[a * 3 + 1] + (c.hips[b * 3 + 1] - c.hips[a * 3 + 1]) * k, c.hips[a * 3 + 2] + (c.hips[b * 3 + 2] - c.hips[a * 3 + 2]) * k); }
  function play(name, seconds, { stay = false, start = 0 } = {}) {
    const small = heroModel.one && clips['one_' + name]/* ONEHAND */, two = !!heroModel.both && (clips['true_' + name]/* TRUEHOLD */ || clips['two_' + name]), pack = small && clips['pack_' + name]/* PACKHITS */, ani = pack || NEW.animeSwing && (small ? clips['one_ani_' + name] : !!two && clips['ani_' + name])/* ANIME: js/data/animeSwing.js */, punch = O.G.fists && clips[FISTED[name]]/* TESSSWORD */, c = punch || ani || small || two || clips[name]; if (!c || !own()) return; age = 0; if (any > .02) { from.forEach((v, i) => v.copy(bent[i])); hipFrom.copy(hipBent); W.fill(1); fresh = false; } else { fresh = true; W.fill(0); }      // from exactly where he is right now, or out of standing and running
    now = { c, name, t: start, rate: seconds ? c.long / seconds : 1, end: seconds || c.long, stay, two: !!two, one: !!small, ani: !!ani && !punch, pack: !!pack && !punch, punch: !!punch }; frozen = owed = 0;
  }
  function restore() { if (long) { long.scale.y = longWas; long = null; } if (!put || !bones) return; bones.forEach((b, i) => b && b.quaternion.copy(base[i])); bones[0].position.copy(hipBase); put = false; }
  // On foot: a slow step lays the walk over his run, and out of a run he braces when he stops. The whole body leans from the feet (move.js says how far)
  const ready = NEW.swordHold ? createReady(O) : null;
  const SWORDARM = /Right(Shoulder|Arm|ForeArm|Hand)$/;
  function standing(d, walking) {
    const mine = CLOSE[heroModel.modelKey] && !heroModel.bare && heroModel.weaponId && !O.st.two/* one in each hand: his own way */, st = O.st, k = ready.step(d, mine && !walking && !(O.run.dir && O.run.pace > .02) && !O.jump.air && !st.dodge && !st.jump && !st.dead && !(st.spin > 0) && !(heroModel.showing?.on), clips); if (!(k > .001) || !clips.ready || !clips.calm) return; if (!put) keep();
    const w = ready.war, heavy = !!heroModel.both/* a very big one stays low, whoever comes */, a = clips.calm, b = clips.ready, ta = ready.at(a), tb = ready.at(b); bones.forEach((o, i) => { if (!o) return; read(a, ta, i, q); if (w > 0 && !(heavy && SWORDARM.test(names[i]))) q.copy(q3.copy(q).slerp(read(b, tb, i, q), w)); o.quaternion.slerp(q, k); }); hips(a, ta, hipNow); if (w > 0) hipNow.lerp(hips(b, tb, hipBent), w); bones[0].position.lerp(hipNow, k);
  }
  let slow = 0, step = 0, ranAt = 0, fast = 0; const tilt = new THREE.Euler(0, 0, 0, 'YXZ');
  function gait(d, walking) {
    const r = O.run, v = walking && !O.jump.air ? r.pace : 0, moving = v > .02; ranAt = moving && v > .85 ? ranAt + d : moving ? ranAt : 0;
    if (!moving && fast > .3 && !now && !O.st.dodge && !O.jump.air) play('brace', .42); fast = moving ? (v > .85 ? fast + d : 0) : 0; if (moving && now?.name === 'brace') now.end = Math.min(now.end, now.t);
    const c = clips.walk; slow += ((moving && v < .62 ? 1 : 0) - slow) * (1 - Math.exp(-d * 11)); step = (step + d * Math.max(.55, v / .34)) % (c?.long || 1);
    if (c && slow > .01) { if (!put) keep(); bones.forEach((b, i) => { if (b) b.quaternion.slerp(read(c, step, i, q), slow); }); bones[0].position.lerp(hips(c, step, hipNow), slow); }
    if (!O.st.dodge && !O.st.jump) { const k = O.jump.air ? .3 : 1, u = Math.PI / 180, B = heroModel.body; tilt.set((r.lean.ahead * k + O.jump.tip) * u, 0, -r.lean.side * u * k); B.quaternion.setFromEuler(tilt); leaned = true; } else if (leaned) leaned = false;
  }
  let leaned = false;
  function keep() { bones.forEach((b, i) => b && base[i].copy(b.quaternion)); hipBase.copy(bones[0].position); put = true; }
  // ANIME: he lunges into the cut with his whole body, also out of a run; his legs are his own again when the game lets him walk on
  const legs = () => { if (!now?.ani || now.out != null) return run; const S = SWINGS[now.name], [plant, go, keep] = S.big ? [ANIME.plant, ANIME.go, 0] : [PACKHITS.plant, PACKHITS.go, PACKHITS.keep]; return run * (keep + (1 - keep) * soft(clamp((now.t * now.rate - S.hit - plant) / go))); };
  // ANIME: the quicker the blade goes, the longer it is drawn, for a few pictures. It stands still = its own length. Looks only, the reach stays as it is
  let long = null, longWas = 1; const edge = new THREE.Vector3(), edgeWas = new THREE.Vector3(); let edgeOn = false;
  function smear(d, pivot, on) {
    if (!now?.ani) return void (edgeOn = false); edge.set(0, 1, 0).transformDirection(pivot.matrixWorld); const fast = edgeOn && d > 0 ? edge.angleTo(edgeWas) / d : 0; edgeWas.copy(edge); edgeOn = true;
    const k = on && !(frozen > 0) ? clamp((fast - ANIME.from) / (ANIME.full - ANIME.from)) : 0; if (k > 0) { long = pivot; longWas = pivot.scale.y; pivot.scale.y *= 1 + ANIME.stretch * k; pivot.updateWorldMatrix(false, true); }
  }
  const blend = ([wait, long], t) => soft(clamp((t - wait) / long));
  function bend(d, walking) {
    if (!own()) return; if (ready) standing(d, walking); gait(d, walking); slash(); run += ((walking && !O.jump.air ? 1 : 0) - run) * (1 - Math.exp(-d * 12));
    if (now) {          // his own clock: it stands still for a moment when a blow lands, then runs a bit faster until it is on time again
      let k = d; if (frozen > 0) { const f = Math.min(frozen, d); frozen -= f; owed += f; k = d - f; } else if (owed > 0) { const f = Math.min(owed, d * (LAND.late - 1)); owed -= f; k = d + f; }
      now.t += k; age += d; if (!now.stay && now.t >= now.end) { now.out = (now.out ?? 0) + d; } else now.out = null;
      any = 0; for (let g = 0; g < (now.pack ? 4 : 3); g++) { if (now.out != null) W[g] = Math.min(W[g], 1 - blend(OUT[g], now.out)); else if (fresh) W[g] = Math.max(W[g], blend(IN[g], age)); any = Math.max(any, W[g]); }
      if (now.out != null && any <= 0) now = null;
    } else any = 0;
    if (now) {
      const run = legs(); if (!put) keep(); const t = Math.min(now.t * now.rate, now.c.long);
      bones.forEach((b, i) => { if (!b) return; const g = now.pack && FREE.test(names[i]) ? 3 : group[i], a = fresh ? 1 : blend(IN[g], age); read(now.c, t, i, q); if (a < 1) q.copy(q2.copy(from[i]).slerp(q, a)); b.quaternion.slerp(q, W[g] * (i === 0 ? 1 - .7 * run : g === 0 ? 1 - .92 * run : 1)); });
      hips(now.c, t, hipNow); const a = fresh ? 1 : blend(IN[0], age); if (a < 1) hipNow.lerpVectors(hipFrom, hipNow.clone(), a); bones[0].position.lerp(hipNow, W[0] * (1 - .92 * run));
    }
    bones.forEach((b, i) => b && bent[i].copy(b.quaternion)); hipBent.copy(bones[0].position); soften(d); if (!heroModel.bare && hold()) { held3.wrist('Right'); held3.lift(d); } grip(d); free(d, walking); if (held3 && !heroModel.bare/* TOWNCALM: nothing in his hands */) { if (gripped < .5 && !(arm?.on > 0)) held3.wrist('Left'); settle(d); } ribbon(d);
  }
  // both hands on the handle while he swings (js/looks/bothHands.js): the left one takes hold as the swing begins and lets go when it is over. After the springs, or they would pull his hands apart
  let gripT = 0, gripped = 0;
  // TRUEHOLD (js/looks/trueHold.js): human wrists, the sharp side in front, nothing through the ground
  let held3 = null, heldBy = null, shift = 0;          // shift: he is drawn this much higher than the game's own flat ground (js/land/lift.js), his bones don't know it
  function hold() { if (!sharp) return null; shift = O.lift.heroY - player.position.y; if (heldBy !== heroModel.body) { heldBy = heroModel.body; held3 = createTrueHold(heldBy, sharp, (x, z) => O.ground(x, z) - shift); } if (held3 && !put) keep(); return held3; }
  const track = (c, a, t) => { if (!a) return 0; const f = clamp(t / c.long) * (c.n - 1), i = Math.floor(f); return a[i] + ((a[i + 1] ?? a[i]) - a[i]) * (f - i); }, ARMS = /(Shoulder|Arm|Hand)$/;
  let cleave = null;          // the slash (Q) plays from his model; only its arms come from here
  const rise = () => heroModel.one ? clips.one_cleave : clips.true_cleave;
  function slash() { const s = rise() && heroModel.showing; cleave = s?.clip === (heroModel.one ? 'Cleave' : 'CleaveTwo') ? s : null; if (!cleave) return; const c = rise(); if (!put) keep(); bones.forEach((b, i) => { if (b && ARMS.test(names[i])) b.quaternion.slerp(read(c, s.at * c.long, i, q), s.k); }); }
  function settle(d) { const c = (now?.two || now?.one) && now.out == null && now.c.roll ? now.c : cleave?.on ? rise() : null, t = !c ? 0 : c === now?.c ? Math.min(now.t * now.rate, c.long) : cleave.at * c.long; held3.edge(d, track(c, c?.roll, t), track(c, c?.flip, t), !!c); }
  function grip(d) { const B = heroModel.both; if (!B) return void (gripT = 0); gripT = clamp(gripT + (now?.two && now.out == null ? d / .09 : -d / .2)); const k = gripped = Math.max(soft(gripT), heroModel.grip); if (k > .001) { if (!put) keep(); B.take(k, ...(sharp ? [HOLD.slant * Math.PI / 180, HOLD.apart] : [])); } }
  // ONEHAND: his free arm keeps its place with a small weapon, whatever else he does (js/looks/freeArm.js)
  let arm = null, armOf = null, striding = 0; const foot = new THREE.Vector3(), foot2 = new THREE.Vector3();
  let closed = 0;          // PACKHITS: his free arm swings along in the hits themselves, only his fingers are closed here, and it is his own again when he stands or runs
  // TESSSWORD: both fists closed for a punch
  let tight = 0; function clench(d) { tight = clamp(tight + (now?.punch && now.out == null ? d / .06 : -d / .25)); if (!(tight > 0)) return; const k = soft(tight); for (const side of ['Left', 'Right']) { const f = fistOf(heroModel.body, side); if (!f) continue; const L = []; f.hand.traverse(o => { if (o !== f.hand && o.isBone) L.push([o, o.quaternion.clone()]); }); f.apply(PACKHITS.fist); for (const [b, was] of L) b.quaternion.copy(q.copy(was).slerp(b.quaternion, k)); f.hand.updateWorldMatrix(false, true); } }
  function loose(d) { const hit = heroModel.one && now?.pack && now.out == null; closed = clamp(closed + (hit ? d / PACKHITS.close[0] : -d / PACKHITS.close[1])); const f = closed > 0 && fistOf(heroModel.body, 'Left'); if (!f) return; const L = [], k = soft(closed); f.hand.traverse(o => { if (o !== f.hand && o.isBone) L.push([o, o.quaternion.clone()]); }); f.apply(PACKHITS.fist); for (const [b, was] of L) b.quaternion.copy(q.copy(was).slerp(b.quaternion, k)); f.hand.updateWorldMatrix(false, true); }
  function free(d, walking) {
    if (NEW.tessSword) clench(d);
    if (NEW.packHits) return void loose(d); if (!NEW.oneHand) return; if (armOf !== heroModel.body) { armOf = heroModel.body; arm = createFreeArm(armOf); } if (!arm) return; const on = heroModel.one && !O.st.dead; if (!on && !(arm.on > 0)) return; if (!put) keep();
    const S = now && now.out == null && SWINGS[now.name], a = !S && cleave?.on ? cleave : null, feet = [bones[names.indexOf('mixamorigRightFoot')], bones[names.indexOf('mixamorigLeftFoot')]]; let stride = 0;
    striding += ((walking && !O.jump.air && !S && !a && !(O.st.spin > 0) ? 1 : 0) - striding) * (1 - Math.exp(-d * 10)); if (striding > .01 && feet[0] && feet[1]) { const y = player.rotation.y; feet[0].getWorldPosition(foot).sub(feet[1].getWorldPosition(foot2)); stride = Math.max(-1, Math.min(1, (foot.x * Math.sin(y) + foot.z * Math.cos(y)) / .7)) * striding; }
    arm.take(frozen > 0 ? 0 : d, on, S ? { t: now.t * now.rate, hit: S.hit, big: S.big, stride } : a ? { t: a.at * rise().long, hit: .25, big: true, stride } : { stride });
  }
  let trail = null, trailOn = null, trailTone = '#7cc8ff'; const CUT = [.09, .11];          // from this long before the blow until this long after it
  function ribbon(d) {
    const hand = bones[names.indexOf('mixamorigRightHand')], pivot = hand?.children.find(c => c.userData.weapon && c.children.length), S = now && SWINGS[now.name]; if (!pivot) return;
    if (trailOn !== pivot) { trail?.dispose(); trailOn = pivot; const g = WEAPONS[heroModel.weaponId], tip = g?.grip ? (.5 - g.grip[1]) * g.length : (g?.length || 1.1) * .8; trail = heavyTrail(heroModel.body, pivot, { cut: [tip * .3, tip * 1.32], soft: true, up: () => O.lift.air != null ? O.lift.air - O.lift.base : 0 }); }
    const at = S ? now.t * now.rate * S.long / now.c.long : 0, rip = heroModel.cutting, cuts = !heroModel.bare && !!S && now.out == null && at > S.hit - (now.two ? Math.min(CUT[0], S.hit * .5) : CUT[0])/* not while both hands still lift it */ && at < S.hit + CUT[1] || O.st.spin > 0 || rip; if (cuts) trailTone = rip ? '#8fd8ff' : S?.big || S?.feel === 'medium' ? '#ffb84a' : warSwing() ? '#ff9a4a' : '#7cc8ff'; trail.update(frozen > 0 ? d * .15 : d, cuts, trailTone); smear(d, pivot, cuts);
  }
  // the springs, on top of whatever he does (js/openCamera/sway.js)
  const v0 = { x: 0, z: 0, way: null, hp: null }, e = new THREE.Euler(0, 0, 0, 'YXZ'), up = new THREE.Quaternion(), D = new THREE.Quaternion(); const RAD = Math.PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  let ahead = 0, side = 0, spin = 0;
  function soften(d) {
    if (d < 1e-4) return; const r = O.run, st = O.st, way = player.rotation.y, s = Math.sin(way), c = Math.cos(way), v = r.dir && !O.jump.air ? r.pace * 6.5 : 0, x = r.dir ? r.dir.x * v : 0, z = r.dir ? r.dir.z * v : 0, k = 1 - Math.exp(-d * 30);
    const ax = (x - v0.x) / d, az = (z - v0.z) / d, sp = v0.way === null || st.jump ? 0 : wrap(way - v0.way) / d / RAD; v0.x = x; v0.z = z; v0.way = way;
    ahead += (Math.max(-70, Math.min(70, ax * s + az * c)) - ahead) * k; side += (Math.max(-70, Math.min(70, ax * c - az * s)) - side) * k; spin += (Math.max(-1100, Math.min(1100, sp)) - spin) * k;
    if (v0.hp !== null && st.hp < v0.hp - st.maxHp * .015) sway.jolt({ pitch: -SWAY.hurt, yaw: SWAY.hurt * .6 * (Math.random() < .5 ? -1 : 1) }); v0.hp = st.hp;
    const out = sway.step(d, { ahead, side, spin, turn: r.dir && !now ? wrap(Math.atan2(r.dir.x, r.dir.z) - way) / RAD : 0, calm: now && now.out == null && now.name !== 'brace' ? 1 : 0 });
    if (st.dead) return; if (!put) keep();
    for (const n in chains) { const { me, up: L } = chains[n], o = out[n]; if (Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) < .02) continue; up.identity(); for (const p of L) up.multiply(p.quaternion); D.setFromEuler(e.set(o[1] * RAD, o[0] * RAD, o[2] * RAD)); me.quaternion.premultiply(q.copy(up).invert().multiply(D).multiply(up)); }          // up^-1 D up: the turn as he stands, told in the bone's own words
  }
  const update = heroModel.update; heroModel.update = function (d, o) { if (O.jump.roof || O.jump.legs) o = { ...o, walking: O.jump.roofRun } /* ROOFS */; restore(); const still = frozen > 0 && !o.walking; update.call(heroModel, still ? d * .08 : d, { ...o, air: O.jump.air && !O.jump.roof && !O.jump.legs, ...(now ? { swing: 0 } : {}), speed: o.speed * (O.run.dir ? Math.max(.5, O.run.pace) : 1) }); bend(d, o.walking); };
  return {
    play, clips, get moving() { return now?.name; }, get ready() { return !!names; },
    swing(name, seconds) { held = name; ready?.struck(); const S = SWINGS[name], c = O.G.fists && clips[FISTED[name]] || clips[name]; play(name, (c?.long || S.long) * seconds / S.long); },
    stopSwing() { if (now && now.name === held) { now.end = Math.min(now.end, now.t); now.stay = false; } held = null; }, stay(name, on) { if (on) play(name, 0, { stay: true }); else if (now?.stay) { now.stay = false; now.end = 0; } },
    // a blow landed: he stands still for a moment and it goes through his back, against the way the blade went
    land(name, stop = 0) { const S = SWINGS[name], L = S.big ? LAND.big : LAND.light, k = -LAND.sweep[name] * (S.big ? SWAY.hit.big : SWAY.hit.light); if (now?.name === name) frozen = stop || L.stop; sway.jolt({ yaw: k, roll: -k * .4, pitch: S.big ? 3 : 1 }); },
    get still() { return frozen; }, sway, stance: ready, get freeArm() { return arm; },
    cut(name, way) { if (O.G.fists) return; const A = !OWN[heroModel.modelKey] && ARCS[name]/* a body with moves of its own cuts along other lines: only the ribbon on his blade tells the truth */, p = player.position; if (A) visuals.strike(p, { x: p.x + Math.sin(way), z: p.z + Math.cos(way) }, warSwing() ? 3 : 1, { ...(SWINGS[name].big || SWINGS[name].feel === 'medium' ? GOLD : BLUE), ...A }); },
    glint() { const h = bones?.[names.indexOf('mixamorigRightHand')]; if (!h) return; const v = h.getWorldPosition(new THREE.Vector3()); burst(v.x, v.y, v.z, color.setRGB(2.4, 2.2, 1.2), 5); },
    stop() { restore(); held3?.gone(); trail?.dispose(); heroModel.update = update; },
  };
}
