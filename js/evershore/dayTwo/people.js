// THE TWO OF DAY TWO (switch `dayTwo`): Nolan and Minnow in the talks, their faces and mouths, and the camera of a talk. Recorded motions only (docs/MOTIONS.md): Nolan's are day one's (js/evershore/dayOne/moves.js), Minnow's are her own.
//   const { he, she, cam, say, sayBig, quiet } = createPeople({ env, scene, g, views, lift, day })
//   he / she: .look = Object3D | Vector3 (flat) | the other one | null    .mood    .head(out) in true heights      he.play('PickUp', {...}), he.time, he.sleep(), he.wakes(), he.shows(on), he.hand('RH', out)      she.stand(x, z, yaw), she.reach(he | null)
//   cam.shot(from, at, { to, atTo, s }) in true heights, slowly moving      cam.off() = the game's own camera again
//   say('wake', [() => [from, at], ...], [what happens with line n, ...])      quiet = nobody is talking any more
import * as T from 'three';
import { createTalk } from '../../talk/window.js'; import { recorded } from '../../quests/recorded.js'; import { faceOf } from '../../looks/face.js'; import { LIPS, LIPS_FPS } from '../../data/lips.js'; import { lookFrom } from '../../land/newvale/raid/stage.js';
import { createFigure } from '../dayOne/figure.js'; import { createMinnow } from '../dayOne/minnow.js'; import { gaze } from '../dayThree/actors.js';
import { BIG, GAP, LINES, WHO } from '../../data/dayTwo/story.js'; import { NEW } from '../../data/newLooks.js'; import { renderer } from '../../core.js'; import { wearNecklace } from '../../looks/necklace.js';
const { createTalkStage } = NEW.bigTalk ? await import('../../talk/stage/index.js') : {};          // BIGTALK: big people on the screen while they talk
const S = Math.sin, C = Math.cos, soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => b ? a.map((v, i) => v + (b[i] - v) * k) : [...a], base = n => n.split('/').at(-1), FILE = n => new URL(`../../../assets/audio/voices/${n}.mp3`, import.meta.url).href;
// two recordings in one file: one mouth for both
for (const l of Object.values(LINES).flat()) if (l.parts) { const [a, b] = l.parts.map(n => LIPS[n]), rest = Math.round(GAP * LIPS_FPS); if (a && b) LIPS[base(l.sound)] ??= [0, 1].map(i => a[i] + String(i ? 5 : 0).repeat(rest) + b[i]); }

export function createPeople({ env, scene, g, views, lift, day }) {
  const { player, camera } = env, G = env.game.G, P = player.position, him = day.him, kid = createMinnow({ scene }), talk = createTalk(), V = new T.Vector3(), W = new T.Vector3(), eyeHe = new T.Vector3(), eyeShe = new T.Vector3(); kid.root.name = 'day2:minnow';
  let body = null, fig = null, face_ = null, turn = null, arms = null, herFig = null, herArms = null, herOf = null, now = null, heard = false, over = true, clock = 0, on = false;
  const fit = () => { const b = G.open?.game.heroModel?.body; if (!b) return false; if (b !== body) { body = b; fig = createFigure(b); face_ = faceOf(b); let neck = null, head = null; b.traverse(o => { if (o.isBone) { const n = o.name.replace(/^mixamorig:?/, ''); if (n === 'Neck') neck ??= o; if (n === 'Head') head ??= o; } }); turn = neck && head ? gaze(neck, head) : null; } return true; };
  const eyesOf = (o, out) => o === he ? he.flat(out) : o === she ? she.flat(out) : o?.isVector3 ? out.copy(o) : o ? /^nl:/.test(o.name) ? out.setFromMatrixPosition(o.matrixWorld) : out.setFromMatrixPosition(o.matrixWorld).setY(o.position.y + (o.userData.eye ?? .35)) : null;
  const SHOW = { RA: [-.12, -.62, .78], RF: [.50, .18, .85] }, REACH = { RA: [.10, -.62, .78], RF: [.12, -.55, .82] };
  const he = {
    look: null, mood: 'calm', root: player, ready: () => fit() && him.ready(), flat: out => fit() ? fig.point('head', out).add(W.set(0, .07, 0)) : out.set(P.x, 1.6, P.z), head(out) { he.flat(out); out.y += g(P.x, P.z); return out; }, hand: (k, out) => fit() ? fig.point(k, out) : out.copy(P).setY(1),
    asleep: false, sleep() { he.asleep = true; him.play('Sleep', { from: 9, pace: .25, loop: true, fade: .01 }); }, wakes() { he.asleep = false; him.play('GetUp', { from: .3, pace: 1.9, fade: .5 }); }, play: (n, o) => him.play(n, o), stop(f = .35) { he.asleep = false; arms = null; him.stop(f); }, shows(v) { arms = v ? SHOW : null; }, get time() { return him.time; },
  };
  const she = {
    look: null, mood: '', root: kid.root, kid, her: kid.her, ready: () => kid.ready(), show(v) { kid.root.visible = v; }, flat(out) { kid.headAt(out); out.y += .07; return out; }, head(out) { kid.headAt(out); out.y += .07 + g(kid.root.position.x, kid.root.position.z); return out; }, bone: (k, out) => kid.bone(k, out),
    stand(x, z, yaw) { kid.root.visible = true; kid.root.position.set(x, 0, z); kid.root.rotation.y = yaw; kid.mode = 'stand'; kid.snap(); herArms = null; }, reach(who) { herArms = who ? REACH : null; },
  };

  // ---------- the camera ----------
  const cam = {
    now: null, shot(from, at, { to = null, atTo = null, s = 1, drift = .035 } = {}) { cam.now = { from, at, to, atTo, s, drift, t: 0 }; }, off() { if (cam.now) { cam.now = null; views.drive(null); } player.visible = true; },
    drive(dt) { const c = cam.now; if (!c) return; c.t += dt; const k = soft(c.t / c.s), a = mix(c.from, c.to, k), b = mix(c.at, c.atTo, k); a[0] += c.drift * S(clock * .31); a[1] = Math.max(a[1] + c.drift * .5 * S(clock * .47), g(a[0], a[2]) + .35); views.drive(lookFrom([a[0], a[2]], a[1], [b[0], b[2]], b[1]), 0); player.visible = true; },
  };
  const top = (w, out = V) => { w.head(out); return [out.x, out.y, out.z]; };
  const face = (w, from, { near = 1.5, side = 1, low = .18, off = .24, up = 0 } = {}) => { const a = top(w), b = top(from); return view(a, Math.atan2(b[0] - a[0], b[2] - a[2]) + side * .42, near, low, off, up); }, front = (w, { near = 1.6, turn: q = .4, low = .18, off = .24, up = 0 } = {}) => view(top(w), w.root.rotation.y + q, near, low, off, up);

  // ---------- talking ----------
  const spot = w => { top(w === 'hero' ? he : she, V); V.y -= lift.base; V.project(camera); return V.z > 1 ? null : [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight]; }, who = w => w === 'hero' ? he : she, faceFor = w => w === 'hero' ? face_ : kid.face;
  function hush() { if (!now) return; const f = faceFor(now.who); if (f) { f.hush?.(); f.talk = false; } kid.talk = false; if (him.now === 'Talk') him.stop(.6); now = null; }
  function say(name, shots = [], acts = []) {
    const list = LINES[name]; let n = -1; over = false; for (const l of list) recorded.find(null, null, 0, FILE(l.sound));
    talk.open({ scene: { id: 'day2.' + name, lines: list.map((l, i) => ({ who: l.who, text: l.text, n: i, sound: FILE(l.sound) })), choices: [] }, who: w => ({ ...WHO[w], spot: () => spot(w) }),
      onLine() { n++; hush(); now = { ...list[n], key: 'day2.' + name + '.' + n }; heard = false; const c = shots[n]?.(); if (c) cam.shot(c[0], c[1]); who(now.who).mood = now.mood || 'calm'; acts[n]?.(); if (now.who === 'hero' && now.text.length > 60 && !me.armed /* not with a sword in his hand */) him.play('Talk', { loop: true, fade: .5 }); }, onOver() { hush(); talk.close(); over = true; } });
  }
  // BIGTALK: the same lines with big people on the screen, over the picture that is there already. Nobody out there moves while they talk
  const big = createTalkStage?.({ renderer, scene }) || null; big?.need(['hero', 'minnow']); let large = null;
  function* sayBig(name) {
    const B = BIG[name], list = B.lines.flatMap(n => LINES[n]).map(l => ({ ...l, sound: base(l.sound), file: FILE(l.sound) })); hush(); he.look = she.look = null; let n = -1; over = false; for (const l of list) recorded.find(null, null, 0, l.file);
    big.who('hero')?.like(body); wearNecklace(big.who('hero')?.body, false); big.who('minnow')?.own.bracelet?.(true); big.open(list, B.stage); yield .55;
    talk.open({ scene: { id: 'day2.' + name, lines: list.map((l, i) => ({ who: l.who, text: l.text, n: i, sound: l.file })), choices: [] }, who: w => ({ ...WHO[w], far: .92, spot: () => big.spot(w) }), onLine() { n++; heard = false; large = list[n]; now = { ...large, key: 'day2.' + name + '.' + n }; big.line(n); }, onOver() { large = now = null; talk.close(); big.close(); over = true; } });
    yield () => over; yield .35;
  }
  const me = {
    big, sayBig, ownClock: false,
    armed: false, he, she, cam, talk, top, say, hush() { if (large) { large = now = null; big.drop(); } hush(); talk.close(); over = true; }, get quiet() { return over; }, get now() { return now; }, get on() { return on; }, set on(v) { on = v; },
    before() { if (turn) turn.before(); fig?.before(); herFig?.before(); },
    update(dt) {
      clock += dt; talk.update(dt); big?.update(dt); if (large) { if (!heard && talk.voiced) { heard = true; big.voice(me.ownClock ? null : () => talk.state?.heard ?? 1e3); } else if (heard && !talk.voiced && !me.ownClock /* only for checks by script */) big.hush(); return; } if (!now) return; const s = talk.state, f = faceFor(now.who); if (!s || !f) return; if (!heard && talk.voiced) { heard = true; const t = now; f.say?.(base(now.sound), () => now === t ? talk.state?.heard ?? 99 : 99); }
      const on = !heard && !!s.speaking; if (now.who === 'minnow') kid.talk = on; else f.talk = on; if (!s.speaking && him.now === 'Talk') him.stop(.6);
    },
    after(dt) {
      if (kid.root.visible) { kid.eyes = she.look ? eyesOf(she.look, eyeShe) : null; kid.mood = she.mood; kid.after(dt); const b = kid.body; if (b && b !== herOf) { herOf = b; herFig = createFigure(b); } if (herFig) { herFig.pose(herArms || {}, 5); herFig.after(dt); } }
      if (!on || !fit()) return; body.updateWorldMatrix(true, true); fig.pose(arms || {}, 5); fig.after(dt); const at = he.look && !he.asleep && !['Sleep', 'GetUp'].includes(him.now) ? eyesOf(he.look, eyeHe) : null; if (turn) turn.after(dt, player.rotation.y, at, him.now === 'PickUp' ? .5 : 1); if (face_) { face_.look = at; face_.mood = he.mood; face_.closed = he.asleep ? 1 : 0; }
    },
    rest() { on = false; if (face_) { face_.look = null; face_.mood = 'calm'; face_.closed = 0; face_.talk = false; } },
  };
  return me;
}
