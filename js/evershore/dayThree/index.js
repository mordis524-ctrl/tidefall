// DAY THREE ON NOLAN'S ISLAND (switch `dayThree`), the director: the morning after the storm, after Blue down the beach, the necklace, Blue leaves, the fire at night, Wendell, and off to Halfstorm. Notes: docs/NORTHLAND.md "Day three".
// Words, places, numbers: js/data/dayThree/story.js. People: actors.js. Blue: blue.js. Camp, glass, fire: things.js. Wendell's boat: rowboat.js. On the pier of Halfstorm: dock.js. The necklace he keeps: js/looks/necklace.js.
// No acted films: people stand and talk with their recorded voices, the camera cuts from one to the other, and it goes black from place to place. One press = the next line; in the quiet parts holding the button skips.
// For whoever joins the three days: `day.begin()` begins it, `day.onEnd = () => {...}` instead of the trip to Halfstorm. It is saved as hero.dayThree = the step he is in; hero.story.done['dayThree.over'] when it is over.
// Tests: ?evershore&new=dayThree, New Hero (saved). One step with a hero who is never saved: ?play&zone=homeIsland&lvl=1&evershore&new=dayThree&day3=morning|follow|gift|night
import * as THREE from 'three';
import { AT, BIG, HOUR, LINES, NEXT, PAUSE, SIGN, STEPS, VOICES, WHO } from '../../data/dayThree/story.js'; import { LIGHTS } from '../../data/questLook.js';
import { createTalk } from '../../talk/window.js'; import { storyState } from '../../story/facts.js'; import { createStage, lookFrom } from '../../land/newvale/raid/stage.js'; import { personLight } from '../../quests/lights.js'; import { menuOpen } from '../../menus.js'; import { up as coverUp } from '../../ui/loading.js'; import { holds as titleHolds } from '../../zoneTitle/zoneTitle.js'; import { pack, roadTo } from '../../town/carry.js';
import { createLight } from '../crabFight/light.js'; import { makeGlass, wearNecklace } from '../../looks/necklace.js'; import { renderer, toonOf } from '../../core.js'; import { NEW } from '../../data/newLooks.js';
import { createHer, createHim, createWendell, ground } from './actors.js'; import { createBlue } from './blue.js'; import { createThings } from './things.js'; import { createRowboat, islandPaint, SEATS } from './rowboat.js';
const { createTalkStage } = NEW.bigTalk ? await import('../../talk/stage/index.js') : {};          // BIGTALK: big people on the screen while they talk
const S = Math.sin, C = Math.cos, soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a.map((v, i) => v + ((b || a)[i] - v) * k), yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), wrap = a => Math.atan2(S(a), C(a));
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../../css/dayThree.css', import.meta.url).href; document.head.append(css);

export function createDayThree({ env, land, H, lift, root, views, air, sea, camp = null }) {
  const { scene, player, camera, st, sfx, game } = env, G = game.G, P = player.position, params = new URLSearchParams(location.search), test = params.get('day3'), g = (x, z) => H.groundAt(x, z), V = new THREE.Vector3(), W = new THREE.Vector3();
  ground.at = g; const stage = createStage({ env, views }), talk = createTalk(), he = createHim({ env }), she = createHer({ scene, H, player }), old = createWendell({ scene }), blue = createBlue({ root, H, player }), things = createThings({ root, H, camp }), star = personLight(scene), light = createLight({ scene, air, sea, root, fireAt: [AT.fire[0], g(...AT.fire) + 1.3, AT.fire[1]] });
  const line = document.createElement('div'); line.id = 'dayLine'; document.body.append(line); const boat = new THREE.Group(); boat.name = 'day:boat'; root.add(boat); let row = null, left = 1; islandPaint().then(p => { row = createRowboat({ paint: p }); boat.add(row.root); boat.visible = false; if (row.lamp) root.add(row.lamp); }).catch(e => console.warn('day three, boat:', e.message)).finally(() => { left = 0; });
  const charm = new THREE.Group(), lone = makeGlass(); scene.add(charm, lone); charm.visible = lone.visible = false; charm.name = 'day:charm'; lone.name = 'day:glass';
  let hero = null, step = null, play = null, wait = null, fast = false, cam = null, pinned = null, clock = 0, hint = 0, ride = null, button = null, leaving = false, soon = false, boatY = 0; const seaSpot = new THREE.Vector3(), blueSpot = new THREE.Vector3(), messSpot = new THREE.Vector3(6, .6, 46);
  const big = createTalkStage?.({ renderer, scene }) || null; if (big) big.need([...new Set(Object.keys(BIG).flatMap(n => [...Object.values(BIG[n].stage).flat(), ...LINES[n].map(l => l.who)]))]); big?.prep(on => wearNecklace(big.who('hero')?.body, on));
  const people = { hero: he, minnow: she, wendell: old }, done = f => { storyState(hero); hero.story.done['dayThree.' + f] = 1; }, has = f => !!hero?.story?.done?.['dayThree.' + f];

  // ---------- where people are ----------
  const put = (x, z, yaw) => { if (Math.hypot(x - P.x, z - P.z) > 6 || lift.hero.under) env.travelTo(x, z); P.x = x; P.z = z; if (yaw !== undefined) player.rotation.y = yaw; pinned = { x, z, yaw: yaw ?? player.rotation.y }; G.moving = G.held = false; }, free = () => { pinned = null; };
  const look = (yaw, up = 9) => { const r = G.open?.rig; r?.look(yaw, up); r?.reset(); }, toward = (x, z, up) => look(Math.atan2(x - P.x, -(z - P.z)) * 180 / Math.PI, up);
  const bare = () => { for (const r of land.regions) r.noWeapons = true; };          // a quiet day: nothing in his hands (js/places/calm.js)
  const top = (w, out = V) => { people[w].head(out); const o = people[w].root.position; out.y += g(o.x, o.z); return [out.x, out.y, out.z]; };          // a head, in true heights
  const looks = o => { for (const k in o) people[k].look = typeof o[k] === 'string' ? people[o[k]] : o[k]; };

  // ---------- the camera. Everything in true heights ----------
  const shot = (from, at, { to = null, atTo = null, s = 1, drift = .05 } = {}) => { cam = { from, at, to, atTo, s, drift, t: 0 }; };
  // somebody's face, seen from beside the one he talks to: side -1 | 1 = past which shoulder, near = meters away, he stands left of the middle
  const face = (w, from, { near = 1.55, side = 1, low = .16, off = .22 } = {}) => () => { const a = top(w), b = top(from), y = Math.atan2(b[0] - a[0], b[2] - a[2]) + side * .42, c = [a[0] + S(y) * near, a[1] - .02, a[2] + C(y) * near], r = [C(y), -S(y)]; return [c, [a[0] + r[0] * off, a[1] - low, a[2] + r[1] * off]]; };
  // somebody's face from straight ahead of him, whoever he looks at: turn = radians to his side
  const front = (w, { near = 1.5, turn = .4, low = .16, off = .22 } = {}) => () => { const a = top(w), y = people[w].root.rotation.y + turn, r = [C(y), -S(y)]; return [[a[0] + S(y) * near, a[1] - .02, a[2] + C(y) * near], [a[0] + r[0] * off, a[1] - low, a[2] + r[1] * off]]; };
  const both = (a, b, { near = 3.2, side = 1, high = .1, low = .35, off = .35 } = {}) => () => { const p = top(a), q = top(b), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], y = Math.atan2(q[0] - p[0], q[2] - p[2]) + side * Math.PI / 2, r = [C(y), -S(y)]; return [[m[0] + S(y) * near, m[1] + high, m[2] + C(y) * near], [m[0] + r[0] * off, m[1] - low, m[2] + r[1] * off]]; };
  function drive(dt) {
    if (!cam) return; cam.t += dt; const k = soft(cam.t / cam.s), a = mix(cam.from, cam.to, k), b = mix(cam.at, cam.atTo, k), q = cam.drift * S(clock * .31), q2 = cam.drift * .5 * S(clock * .47); a[0] += q; a[1] = Math.max(a[1] + q2, g(a[0], a[2]) + .35, .35); views.drive(lookFrom([a[0], a[2]], a[1], [b[0], b[2]], b[1]), 0); player.visible = true;
  }
  const game_ = () => { cam = null; views.drive(null); };

  // ---------- talking ----------
  const spot = w => { top(w, W); W.y -= lift.base; W.project(camera); return W.z > 1 ? null : [(W.x + 1) / 2 * innerWidth, (1 - W.y) / 2 * innerHeight]; };
  let now = null, heard = false, rest = 0, over = true;          // the line that is being said, whether its recording has begun, seconds of rest before the next part
  // lines: as in story.js. cams[i] = () => [from, at] for that line, acts[i] = what happens with it
  function* say(name, cams = [], acts = []) {
    const list = LINES[name]; stage.end(); fast = false; over = false; let n = -1; player.visible = true;
    talk.open({ scene: { id: 'day3.' + name, lines: list.map((l, i) => ({ who: l.who, text: l.text, n: i, sound: VOICES + l.sound + '.mp3' })), choices: [] }, who: w => ({ ...WHO[w], spot: () => spot(w) }),
      onLine() { n++; hush(); now = list[n]; heard = false; rest = 0; const c = cams[n]?.(); if (c) shot(...c); const w = now.who; for (const k of ['hero', 'minnow']) if (k !== w && people[k].mood === 'worried') people[k].mood = 'calm'; if (now.mood) people[w].mood = now.mood; acts[n]?.(); talks(w, true); },
      onOver() { over = true; } });
    yield () => over; hush(); talk.close(); now = null;
  }
  // BIGTALK: the same lines with big people on the screen. One calm picture behind them, nobody out there moves. calm(name) stands the small ones there, with their backs to us, and sets its camera (`BIG` in story.js); a talk without places there goes on over the picture that is on the screen
  function calm(name) {
    const w = BIG[name], at = ([x, h, z]) => [x, g(x, z) + h, z]; for (const k in w.stand || {}) { const [x, z, yaw] = w.stand[k]; if (k === 'hero') { he.stop(); put(x, z, yaw); } else { people[k].stand(x, z, yaw); if (k === 'minnow') she.play('stand', { soft: 0 }); } }
    looks({ hero: null, minnow: null, wendell: null }); if (w.from) shot(at(w.from), w.at, { drift: .012 });
  }
  function* sayBig(name) {
    const list = LINES[name]; stage.end(); fast = false; over = false; let n = -1; player.visible = true; big.who('hero')?.like(he.body); wearNecklace(big.who('hero')?.body, has('necklace')); big.who('minnow')?.own.bracelet(!has('necklace') && name !== 'gives'); big.open(list, BIG[name].stage); yield .55;
    talk.open({ scene: { id: 'day3.' + name, lines: list.map((l, i) => ({ who: l.who, text: l.text, n: i, sound: VOICES + l.sound + '.mp3' })), choices: [] }, who: w => ({ ...WHO[w], far: .92, spot: () => big.spot(w) }), onLine() { n++; heard = false; rest = 0; now = null; large = list[n]; big.line(n); if (large.mood) people[large.who].mood = large.mood; }, onOver() { over = true; } });
    yield () => over; talk.close(); large = null; big.close(); yield .35;
  }
  function voiceBig(dt) { if (!large) return; if (!heard && talk.voiced) { heard = true; big.voice(me.ownClock ? null : () => talk.state?.heard ?? 1e3); } else if (heard && !talk.voiced && !me.ownClock /* only for checks by script: pictures come slower than the sound there */) big.hush(); goesOn(large, dt); }
  let large = null;          // BIGTALK: the line that is being said there
  function talks(w, on) { if (w === 'wendell') old.talking = on; else if (w === 'hero') { if (!he.sitting) he.play(on ? 'Talk' : null, { loop: true }); } else if (!she.follows && !she.sitting) she.play(on ? 'talk' : 'stand'); }
  function hush() { if (!now) return; const f = people[now.who].face; if (f) { f.hush?.(); f.talk = false; } talks(now.who, false); }
  function voice(dt) {
    if (!now) return; const f = people[now.who].face; if (!heard && talk.voiced) { heard = true; f?.say?.(now.sound); } const s = talk.state; if (!s) return;
    if (f) f.talk = !heard && !!s.speaking; if (!s.speaking) talks(now.who, false);          // the line is over: hands come down, the mouth is shut
    goesOn(now, dt);
  }
  // two parts of one speech: the second comes by itself
  function goesOn(l, dt) { const list = Object.values(LINES).find(x => x.includes(l)), next = list[list.indexOf(l) + 1]; if (heard && next?.on && talk.state && !talk.state.speaking && (rest += dt) > PAUSE) { rest = 0; talk.next(); } }

  // ---------- quiet parts: seconds, or until something is true. Holding the button skips to the next talk ----------
  function quiet() { fast = false; stage.start(true, true); player.visible = true; }
  function run(dt) {
    if (!play) return; if (stage.on && stage.skipped()) fast = true;
    for (let i = 0; i < 40 && play; i++) { if (typeof wait === 'number') { wait -= dt; if (wait > 0 && !fast) return; wait = null; } else if (wait && !(wait() || fast && wait.soft)) return; dt = 0; const r = play.next(); if (r.done) { play = null; wait = null; return; } wait = r.value; }
  }
  const until = f => { f.soft = true; return f; };
  function* black(s = .8) { stage.dark(1, s); const f = fast; fast = false; yield s + .15; void f; }
  function* open(s = 1) { yield .25; stage.dark(0, s); }

  // ---------- the boat on the water ----------
  function sail(k) { const a = AT.boat.from, b = AT.boat.to, u = Math.max(0, Math.min(1, k)), e = 1 - (1 - u) ** 1.8; boat.position.set(a[0] + (b[0] - a[0]) * e, 0, a[1] + (b[1] - a[1]) * e); boat.rotation.y = yawTo(a, b) + wrap(AT.boat.yaw - yawTo(a, b)) * soft((u - .8) / .2); }
  function inBoat(w) { const [x, z, h, yaw] = SEATS[w], a = boat.rotation.y; V.set(x, 0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).add(boat.position); return { x: V.x, z: V.z, yaw: wrap(yaw + a), y: boatY - g(V.x, V.z), seat: h }; }
  function seats() {
    boatY = .10 + (row ? row.rock(clock, ride?.calm ?? 1) : 0); boat.position.y = boatY; row?.shine(boat); if (!ride) return; const w = inBoat('wendell'); old.sit(w.x, w.z, w.yaw, w.y, w.seat);
    if (ride.all) { const a = inBoat('hero'), b = inBoat('minnow'); player.rotation.y = a.yaw; if (pinned) pinned.yaw = a.yaw; he.away = [a.x - P.x, boatY - lift.base, a.z - P.z]; he.seat = a.seat; she.root.position.set(b.x, b.y, b.z); she.root.rotation.y = b.yaw; }
  }

  // ---------- the day ----------
  const SCENES = {
    *morning() {
      const a = AT.morning, yh = yawTo(a.hero, a.minnow); light.set(HOUR.morning); things.wrecked(true); put(...a.hero, yawTo(a.hero, [-12, 1.4])); she.stand(...a.minnow, yawTo(a.minnow, [-12, 1.0])); he.on = true; he.play(null); he.mood = 'worried'; she.mood = 'sad'; if (big) blue.at(-9.6, g(-9.6, 1) + 2.5, .7); else blue.at(a.minnow[0] + .9, g(...a.minnow) + 2.0, a.minnow[1] + .3);
      const y = g(...a.hero); const ruin = new THREE.Vector3(-12, .7, 2.0); looks({ hero: ruin, minnow: ruin }); quiet(); shot([-2.6, y + 2.1, 1.0], [-11.5, y + .6, -2.2], { to: [-3.2, y + 2.0, 3.0], atTo: [-9.6, y + .75, .9], s: 5.4, drift: 0 }); yield .4; stage.dark(0, 1.6); yield 5.0;
      if (big) yield* sayBig('morning'); /* they look at the camp, and we see it over their shoulders already */ else { turnBoth(yh, yawTo(a.minnow, a.hero), 1.2); looks({ hero: 'minnow', minnow: 'hero' }); yield .5; yield* say('morning', [face('hero', 'minnow', { side: -1 }), both('hero', 'minnow', { side: SIDE })]); }
      // he flies toward the beach, comes back, and heads that way again
      quiet(); looks({ hero: blueSpot, minnow: blueSpot }); const mid = [(a.hero[0] + a.minnow[0]) / 2, (a.hero[1] + a.minnow[1]) / 2], h = g(...mid); turnBoth(1.35, 1.3, 1.4); shot([mid[0] - 3.3, h + 1.95, mid[1] - .9], [mid[0] + 4, h + 1.45, mid[1] + .3], { to: [mid[0] - 3.0, h + 1.9, mid[1] - .8], s: 7 }); const at = (x, z, u = 2) => [x, g(x, z) + u, z];
      blue.go([at(-3.0, 2.4, 2.1), at(1.6, 3.4, 2.0)], 4.6); yield until(() => !blue.busy); blue.go([at(-1.0, 4.0, 2.3), at(-3.6, 2.9, 1.9)], 4.0); yield until(() => !blue.busy); yield .7; blue.go([at(-.6, 2.8, 2.1), at(2.6, 3.6, 2.0)], 4.6); yield until(() => !blue.busy);
      if (big) yield* sayBig('blue'); else { looks({ minnow: blueSpot, hero: 'minnow' }); yield* say('blue', [front('minnow', { near: 1.45, turn: -.45 })], [() => later(1.0, () => looks({ minnow: 'hero' }))]); } next('follow');
    },
    *follow() {
      const a = AT.morning; if (!blue.root.visible || first) { put(...a.hero, 1.2); she.stand(...a.minnow, 1); light.set(HOUR.morning); blue.at(-2, g(-2, 2.6) + 2, 2.6); } things.wrecked(true); things.glass(true); looks({ hero: null, minnow: he }); he.play(null); he.mood = 'calm'; she.mood = 'happy'; he.on = false; free(); game_(); toward(5, 4, 9); light.to(HOUR.beach, 40); she.follows = true; blue.lead(AT.way); stage.dark(0, .8); hint = 7;
      yield () => blue.mode === 'there'; const y = g(...AT.glass); blue.sit(AT.glass[0] + .02, y + .075, AT.glass[1]); yield () => blue.mode === 'sits';
      button = { at: AT.glass, text: SIGN.glass }; yield () => button === null; game_(); he.on = true; she.follows = false;
      // he bends down for it: one recorded motion, from the side
      const p = AT.pick, yaw = yawTo(p, AT.glass), h = g(...p); stage.dark(1, .22); yield .28; put(...p, yaw); she.stand(p[0] - 1.15, p[1] + .95, yawTo([p[0] - 1.15, p[1] + .95], AT.glass)); looks({ hero: null, minnow: new THREE.Vector3(AT.glass[0], .15, AT.glass[1]) }); quiet(); shot([p[0] + 2.5, h + 1.15, p[1] + 1.7], [p[0] - .1, h + .72, p[1] + .1], { to: [p[0] + 2.2, h + 1.25, p[1] + 1.5], s: 4 }); stage.dark(0, .3);
      blue.go([[AT.glass[0] + .5, h + 1.9, AT.glass[1] + .7]], 2.4); he.play('PickUp'); yield until(() => he.time > GRAB); things.glass(false); held = 'him'; sfx('itemNew|pickup', { volume: .5 }); yield until(() => he.time > he.long('PickUp') - .15); yield* black(.35); next('gift');
    },
    *gift() {
      const a = AT.gift, yh = yawTo(a.hero, a.minnow), y = g(...a.hero); light.set(HOUR.beach); things.wrecked(true); things.glass(false); put(...a.hero, yh); she.stand(...a.minnow, yawTo(a.minnow, a.hero)); he.on = true; he.stop(); looks({ hero: 'minnow', minnow: 'hero' }); he.mood = 'calm'; she.mood = 'happy'; held = 'him'; she.her.bracelet(true); blue.at(a.hero[0] + 1.4, y + 2.35, a.hero[1] + 1.6);
      if (big) { calm('pretty'); yield* open(.5); yield .5; yield* sayBig('pretty'); put(...a.hero, yh); she.stand(...a.minnow, yawTo(a.minnow, a.hero)); } else { const c = both('hero', 'minnow', { side: 1, near: 2.9 })(); shot(...c); yield* open(.5); yield .5; yield* say('pretty', [face('minnow', 'hero', { side: 1, near: 1.4 })]); }
      // never how she ties it: first both things in her hands, then her face, then it is around his neck
      quiet(); held = 'her'; she.her.bracelet(false); she.play('talk', { soft: 0 }); she.skip = 1.0; she.rate = .32; she.hold.on = HOLD; looks({ minnow: charm.position, hero: charm.position }); yield .1; hands(); yield 2.8; held = null; she.hold.on = null; she.rate = 1; she.play('stand', { soft: 0 }); looks({ hero: 'minnow', minnow: 'hero' });
      if (big) { calm('pretty'); yield* sayBig('gives'); } else yield* say('gives', [face('minnow', 'hero', { side: 1, near: 1.15, low: .10 })]); done('necklace'); env.save(); wear(true); stage.dark(1, .18); yield .3; if (big) { put(...a.hero, yh); she.stand(...a.minnow, yawTo(a.minnow, a.hero)); } looks({ hero: new THREE.Vector3(a.hero[0] + S(yh) * .9, 1.15, a.hero[1] + C(yh) * .9) }); { const t = top('hero'), q = yh + .35; shot([t[0] + S(q) * .95, t[1] - .26, t[2] + C(q) * .95], [t[0], t[1] - .40, t[2]], { to: [t[0] + S(q) * 1.15, t[1] - .08, t[2] + C(q) * 1.15], atTo: [t[0] + C(q) * .12, t[1] - .14, t[2] - S(q) * .12], s: 2.6 }); } quiet(); stage.dark(0, .25); yield 1.5; looks({ hero: 'minnow' }); yield 1.0;
      if (big) { calm('pretty'); yield* sayBig('thanks'); } else yield* say('thanks', [face('hero', 'minnow', { side: -1, near: 1.3, low: .2 })]);
      // once around them, then out over the sea, and he doesn't turn around
      quiet(); looks({ hero: blueSpot, minnow: blueSpot }); const m = [(a.hero[0] + a.minnow[0]) / 2, (a.hero[1] + a.minnow[1]) / 2]; shot([m[0] - 1.2, y + 2.0, m[1] - 4.6], [m[0] + .2, y + 1.75, m[1] + 2], { to: [m[0] - .9, y + 2.0, m[1] - 4.3], atTo: [m[0] - .2, y + 1.9, m[1] + 6], s: 7 }); blue.circle(new THREE.Vector3(m[0], y + 2.05, m[1]), 1.75, 3.6); yield until(() => !blue.busy);
      blue.go(AT.out.map(([x, z], i) => [x, [4.2, 6.5, 11.5, 21, 34][i], z]), 4.0); turnTo(AT.out[1], 1.6); yield 3.0; { const b = [m[0] + .9, y + 5.2, m[1] + 30]; shot([m[0] - .9, y + 2.0, m[1] - 4.3], [m[0] - .2, y + 1.9, m[1] + 6], { to: [m[0] + .1, y + 2.35, m[1] - 2.9], atTo: [b[0] - 6, b[1], b[2]], s: 8 }); } yield 8.0; blue.hide(); seaSpot.set(AT.out[2][0], 3.5, AT.out[2][1]); looks({ hero: seaSpot, minnow: seaSpot });
      if (big) { const c = BIG.pretty, v = cam.at, e = c.at; shot(mix(cam.from, cam.to, 1), cam.atTo || v, { to: [c.from[0], g(c.from[0], c.from[2]) + c.from[1], c.from[2]], atTo: e, s: 2.8, drift: .012 }); } else { const t = top('hero'); shot([m[0] - .4, t[1] - .1, m[1] + 3.0], [m[0] + .35, t[1] - .30, m[1]], { to: [m[0] - .35, t[1] - .1, m[1] + 2.7], s: 6 }); } yield 3.0;          // the quiet moment before he says something
      if (big) { looks({ hero: null, minnow: null }); yield* sayBig('gone'); } else yield* say('gone', [null, () => { const t = top('hero'); return [[t[0] + .55, t[1], t[2] + 1.45], [t[0] + .25, t[1] - .18, t[2]]]; }], [() => looks({ minnow: 'hero' }), () => looks({ hero: 'minnow' })]); yield* black(1.3); next('night');
    },
    *night() {
      const a = AT.seats, f = AT.fire, y = g(...f); light.set(HOUR.night); light.fire = 1.25; things.wrecked(true); things.glass(false); things.fire.show(true); blue.hide(); held = null; she.her.bracelet(false); wear(true); he.on = true; he.mood = she.mood = 'calm';
      const sit = k => { const out = [0, 0]; out[0] = a[k][0]; out[1] = a[k][1]; return out; }, face_ = { hero: .10, minnow: -.10 }; { const s = he.sits(), [x, z] = sit('hero'); put(x - S(face_.hero) * (s?.z || 0), z - C(face_.hero) * (s?.z || 0), face_.hero); he.sitting = true; he.seat = .37; he.play('SitIdle', { loop: true, full: true }); she.stand(...sit('minnow'), face_.minnow); she.sitting = true; she.play('sit', { soft: 0 }); }
      ride = { calm: 1 }; boat.visible = true; old.show(true); if (row) row.light = 1; old.talking = false; sail(0); seaSpot.set(20, 1.2, 90); looks({ hero: seaSpot, minnow: seaSpot, wendell: seaSpot });
      quiet(); shot([f[0] - 4.6, y + 1.7, f[1] + 5.2], [f[0] + .3, y + .95, f[1] + .4], { to: [f[0] - 4.0, y + 1.6, f[1] + 5.0], s: 5 }); yield .5; stage.dark(0, 1.4); yield 4.2;
      // a light on the water. It gets nearer
      let t = 0; const comes = dt => { t += dt; sail(t / 13); W.copy(boat.position); seaSpot.set(W.x, 1.2, W.z); }; move = comes; shot([f[0] - 1.5, y + 1.85, f[1] - 4.2], [14, 1.6, 74], { to: [f[0] - 1.2, y + 1.85, f[1] - 3.9], s: 8 }); yield 2.2; she.mood = 'surprised'; yield 4.4;
      t = Math.max(t, 8.2); old.look = he; { const b = AT.boat.to; shot([b[0] - 3.0, 1.0, b[1] + 1.2], [b[0] + 2.0, .9, b[1] + 7.5], { to: [b[0] - 3.1, 1.25, b[1] + .6], atTo: [b[0] + .3, .8, b[1] + 1.0], s: 4.4 }); } yield until(() => t > 13); yield .3; yield* black(.3);
      move = null; sail(1); ride = null; he.sitting = she.sitting = false; he.seat = null; he.stop(); const s = AT.shore; put(...s.hero, yawTo(s.hero, s.wendell)); she.stand(...s.minnow, yawTo(s.minnow, s.wendell)); old.stand(...s.wendell, yawTo(s.wendell, [9.6, 57.4])); she.mood = 'calm'; looks({ hero: old, minnow: old, wendell: he }); light.fire = 1.1;
      if (big) {          // BIGTALK: the three stand small at the water with their backs to us, and nothing changes in this picture until the talk is over
        calm('boat'); yield* open(.6); yield .7; yield* sayBig('boat');
      } else {
      { const c = both('hero', 'wendell', { side: 1, near: 3.4 })(); shot(...c); } yield* open(.5); yield .6;
      const f1 = face('wendell', 'hero', { side: 1, near: 1.6 }), f2 = face('wendell', 'minnow', { side: -1, near: 1.5 });
      yield* say('boat', [f1, f2, face('hero', 'wendell', { side: -1, near: 1.5 }), f1], [() => looks({ hero: old, minnow: old, wendell: he }), () => { old.look = messSpot; looks({ hero: old, minnow: old }); later(2.9, () => { old.look = she; }); }, () => looks({ wendell: he, minnow: he }), () => { looks({ hero: old, minnow: old, wendell: he }); later(3, () => { old.look = she; }); }]);
      }
      yield* black(.45); ride = { all: true, calm: .8 }; he.sitting = she.sitting = true; he.play('SitIdle', { loop: true, full: true }); she.play('sit', { soft: 0 }); she.mood = he.mood = 'happy'; boat.position.set(13.5, 0, 69); boat.rotation.y = .35; looks({ hero: old, minnow: he, wendell: she }); let u = 0; move = dt => { u += dt; boat.position.x = 13.5 + S(.35) * u * .42; boat.position.z = 69 + C(.35) * u * .42; };
      quiet(); shot([16.3, 1.45, 68.0], [13.6, .74, 69.1], { to: [16.9, 1.35, 69.9], atTo: [14.2, .76, 70.9], s: 6, drift: .02 }); yield .3; stage.dark(0, .7); yield 6.2; yield* black(1.1); end();
    },
  };
  let held = null, first = false, move = null, turning = null, timers = []; const GRAB = 1.85, HOLD = { Left: ['flat', .6], Right: ['flat', .45] }, later = (s, f) => timers.push({ t: s, f });
  const turnTo = ([x, z], s) => { turning = { t: 0, s, a: pinned.yaw, b: pinned.yaw + wrap(yawTo([P.x, P.z], [x, z]) - pinned.yaw), c: she.root.rotation.y, d: she.root.rotation.y + wrap(yawTo([she.root.position.x, she.root.position.z], [x, z]) - she.root.rotation.y) }; };
  const turnBoth = (b, d, s) => { turning = { t: 0, s, a: pinned.yaw, b: pinned.yaw + wrap(b - pinned.yaw), c: she.root.rotation.y, d: she.root.rotation.y + wrap(d - she.root.rotation.y) }; }, SIDE = 1;
  const hands = () => { const q = charm.position, yy = g(q.x, q.z), a = she.root.rotation.y, c = CLOSE; shot([q.x + S(a + c[0]) * c[1], yy + q.y + c[2], q.z + C(a + c[0]) * c[1]], [q.x, yy + q.y, q.z], { to: [q.x + S(a + c[0]) * c[1] * .85, yy + q.y + c[2] * .9, q.z + C(a + c[0]) * c[1] * .85], s: 2.8, drift: .004 }); }, CLOSE = [.15, .17, .30];
  const wear = on => wearNecklace(he.body, on);
  function next(s) { later(0, () => start(s)); }
  function start(s, fresh = false) {
    talk.close(); hush(); now = null; large = null; big?.drop(); step = s; first = fresh; timers = []; move = turning = null; button = null; hint = 0; fast = false; she.sitting = he.sitting = false; he.away = null; he.seat = null; ride = null; she.follows = false; she.hold.on = null; she.rate = 1; if (fresh) { stage.dark(1, 0); boat.visible = false; old.show(false); things.fire.show(false); things.glass(false); held = null; blue.hide(); game_(); light.fire = 0; he.stop(); }
    she.root.visible = true; bare(); if (hero) { hero.dayThree = s; if (!test) env.save(); } play = SCENES[s](); wait = null;
  }
  function end() { done('over'); hero.dayThree = null; he.leave(); env.save(); if (me.onEnd) { step = null; game_(); stage.end(true); return me.onEnd(); } leaving = true; if (!G.quickHero) { import('../../game/index.js').then(m => m.travel.road(NEXT.zone)); return; } hero.story.done['dayThree.over'] = 1; pack(hero); import('../../game/index.js').then(m => m.travel.walkOut(NEXT.name, roadTo(NEXT.zone, 'landing', true))); }

  const me = {
    onEnd: null, start, he, she, old, blue, stuff: things, light, talk, boat, charm, stage, get row() { return row; }, get step() { return step; }, get cam() { return cam; }, set cam(v) { cam = v; }, get busy() { return !!play; }, get button() { return button; }, get held() { return held; }, SCENES, set forceHeld(v) { held = v; }, testRide() { ride = { all: true, calm: .8 }; he.on = true; he.play('SitIdle', { loop: true, full: true }); she.play('sit', { soft: 0 }); }, shot, face, both, top,
    ready: () => things.ready() && bracelet() && she.ready() && old.ready() && !left, waiting: () => !me.ready() || !!big && !big.warm(), big, ownClock: false, warm: () => [charm.clone(), lone.clone()],
    // alone on the island it begins by itself. Together with the other days only for a hero who is in it already: whoever ends day two calls begin()
    begin() { hero = env.hero(); storyState(hero); start('morning', true); },
    put() { const h = env.hero(); if (!h || NEW.threeDays && !h.dayThree) return false; hero = h; storyState(h); soon = true; if (!G.quickHero) hero.name ||= WHO.hero.name; const s = STEPS.includes(test) ? test : STEPS.includes(h.dayThree) ? h.dayThree : STEPS[0], a = { morning: AT.morning.hero, follow: AT.morning.hero, gift: AT.gift.hero, night: AT.seats.hero }[s]; stage.dark(1, 0); env.travelTo(...a); me.first = s; return true; },
    reset() { stage.dark(0, 0); talk.close(); play = null; step = null; },
    *things() { if (button && !talk.on && !menuOpen()) yield { x: button.at[0], z: button.at[1], up: .55, far: 2.6, first: true, text: button.text, run() { button = null; } }; },
    update(dt) {
      document.documentElement.classList.toggle('dayPicture', !!cam);
      clock += dt; if (soon && G.running && !coverUp() && !titleHolds() && he.ready()) { soon = false; start(me.first, true); } if (leaving) { st.frozen = .2; seats(); return; }
      stage.update(dt); talk.update(dt); for (const l of timers.slice()) if ((l.t -= dt) <= 0) { timers.splice(timers.indexOf(l), 1); l.f(); } run(dt); voice(dt); if (big) { voiceBig(dt); big.update(dt); } move?.(dt); blue.update(dt); things.update(dt); blueSpot.copy(blue.p); blueSpot.y -= g(P.x, P.z);
      if (boat.visible) seats(); if (turning) { const k = soft((turning.t += dt) / turning.s); pinned.yaw = turning.a + (turning.b - turning.a) * k; she.root.rotation.y = turning.c + (turning.d - turning.c) * k; if (k >= 1) turning = null; }
      if (soon || cam || stage.on || talk.on || pinned) { st.frozen = Math.max(st.frozen || 0, .15); st.target = null; G.moving = G.held = false; } if (pinned) { P.x = pinned.x; P.z = pinned.z; player.rotation.y = pinned.yaw; }
      she.update(dt); old.update(dt); hint = Math.max(0, hint - dt); const q = blue.p, far = step === 'follow' && blue.mode === 'lead' ? Math.hypot(q.x - P.x, q.z - P.z) : 0; if (far > 16) hint = Math.max(hint, .5); line.textContent = SIGN.follow; line.classList.toggle('on', hint > 0 && step === 'follow');
      star.show(far > 12 ? 'step' : null); if (far > 12) star.update(dt, [q.x, lift.raise(q.x, q.z) + 3 - LIGHTS.height, q.z], Math.min(1, (far - 12) / 3), menuOpen(), 1, 1.4); else star.update(dt, [0, -50, 0], 0, true);
    },
    frame(_, dt) { light.frame(dt); drive(dt); hold(); },
  };
  // her own bracelet once more, loose, to lie in her hand
  function bracelet() {
    if (charm.children.length) return true; if (!she.ready()) return false; let m = null; she.her.body.traverse(o => { if (o.isMesh && o.name === 'bracelet' && !o.userData.ol) m = o; }); if (!m) { charm.add(new THREE.Group()); return true; }
    const G0 = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) if (m.geometry.attributes[n]) G0.setAttribute(n, m.geometry.attributes[n]); G0.setIndex(m.geometry.index); const o = new THREE.Mesh(G0, toonOf(new THREE.MeshStandardMaterial({ map: (m.userData.painted?.isMaterial ? m.userData.painted : m.material).map || m.material.map, side: THREE.DoubleSide }))); G0.computeBoundingBox(); const c = G0.boundingBox.getCenter(new THREE.Vector3()), d = G0.boundingBox.getSize(new THREE.Vector3()).toArray(), flat = d.indexOf(Math.min(...d));
    const inner = new THREE.Group(); o.position.copy(c).negate(); inner.add(o); if (flat === 0) inner.rotation.z = Math.PI / 2; if (flat === 2) inner.rotation.x = Math.PI / 2; o.castShadow = true; o.userData.painted = true; charm.add(inner); return true;
  }
  // what is in somebody's hand goes there when the hands have their place
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), HQ = new THREE.Quaternion();
  function palm(who, s, out, far = .85) { const b = who.handBone(s); if (!b) return null; const m = b.children.find(o => /Middle1$/.test(o.name)), i = b.children.find(o => /Index1$/.test(o.name)), p = b.children.find(o => /Pinky1$/.test(o.name)); out.setFromMatrixPosition(b.matrixWorld); Y.setFromMatrixPosition(m.matrixWorld).sub(out).normalize(); X.setFromMatrixPosition(i.matrixWorld).sub(Z.setFromMatrixPosition(p.matrixWorld)).normalize(); Z.crossVectors(X, Y); Z.normalize(); const mid = Z.clone(); out.lerp(new THREE.Vector3().setFromMatrixPosition(m.matrixWorld), far); return mid.negate(); }          // the middle of his palm, and the way it looks
  function hold() {
    lone.visible = !!held; charm.visible = held === 'her';
    if (held === 'him' && he.body) { he.body.updateWorldMatrix(true, true); const n = palm(he, 'Right', V); lone.position.copy(V).addScaledVector(n, .030); lone.quaternion.copy(he.handBone('Right').getWorldQuaternion(HQ)); lone.scale.setScalar(1); }
    if (held === 'her' && she.her.body) { she.root.updateWorldMatrix(true, true); const n = palm(she, 'Left', V, .66); charm.position.copy(V).addScaledVector(n, .054); M.lookAt(new THREE.Vector3(), n, Y); charm.quaternion.setFromRotationMatrix(M).multiply(HQ.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)); lone.position.copy(charm.position).addScaledVector(n, .012); lone.quaternion.setFromRotationMatrix(M); }
  }
  she.root.visible = false; old.show(false); globalThis.tfDay3 = me; return me;
}
