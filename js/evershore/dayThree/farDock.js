// THE FAR DOCK OF HALFSTORM (switch `dayThree`), scene 8 of the script, the director: Wendell's boat comes to the end of the pier, they climb out, he says what he knows, waves and rows off around the rocks. Then the land's own opening plays (arrival.js waits for it),
// Blue sits on the post where it let him land, and the player gets the control. Minnow walks along and runs ahead when the village comes into view. Words, places, numbers: js/data/dayThree/farDock.js. Notes: docs/NORTHLAND.md "The far dock".
// People: actors.js. Boat: rowboat.js, rowing.js. Big people: js/talk/stage/, mouths by the letters: textMouth.js. Nothing here is recorded.
//   dock.holds() = the opening has to wait      saved: hero.story.done['farDock.over'] when he has the control. Closed before that: it begins again, and after the opening with Blue
// Only for a hero who has day three behind him. A test: ?play&zone=newBellwake&lvl=1&new=evershore&dock=far|blue
import * as THREE from 'three';
import { AHEAD, AT, BIG, LINES, WHO } from '../../data/dayThree/farDock.js';
import { createHer, createHim, createWendell, ground } from './actors.js'; import { createBlue } from './blue.js'; import { createRowboat, islandPaint, SEATS } from './rowboat.js'; import { createRowing } from './rowing.js'; import { loadRocks } from './seaRocks.js'; import { wearNecklace } from '../../looks/necklace.js';
import { createTalk } from '../../talk/window.js'; import { createTextMouth } from '../../talk/stage/textMouth.js'; import { createStage, lookFrom } from '../../land/newvale/raid/stage.js'; import { storyState } from '../../story/facts.js'; import { renderer } from '../../core.js'; import { NEW } from '../../data/newLooks.js';
import { up as coverUp } from '../../ui/loading.js'; import { holds as titleHolds } from '../../zoneTitle/zoneTitle.js'; import { frameTime } from '../../graphics/frameTime.js';
const { createTalkStage } = NEW.bigTalk ? await import('../../talk/stage/index.js') : {};
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../../css/dayThree.css', import.meta.url).href; document.head.append(css);
const S = Math.sin, C = Math.cos, soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a.map((v, i) => v + ((b || a)[i] - v) * k), yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), wrap = a => Math.atan2(S(a), C(a)), Y = new THREE.Vector3(0, 1, 0);

export function createDock({ env, land, H, lift, root, soil, views, arrival }) {
  const { scene, player, st, sfx, game } = env, G = game.G, P = player.position, params = new URLSearchParams(location.search), test = params.get('dock'), never = params.has('noarrival') || params.has('spot') || params.has('coop'), g = (x, z) => H.groundAt(x, z), V = new THREE.Vector3();
  ground.at = g; const stage = createStage({ env, views }), talk = createTalk(), he = createHim({ env }), she = createHer({ scene, H, player }), old = createWendell({ scene }), blue = Object.assign(createBlue({ root, H, player }), { small: true }), mouth = createTextMouth(() => frameTime.now), big = createTalkStage?.({ renderer, scene }) || null; big?.need(['hero', 'minnow', 'wendell']); big?.prep(on => wearNecklace(big.who('hero')?.body, on));
  const boat = new THREE.Group(); boat.name = 'day:boat'; boat.visible = false; root.add(boat); let row = null, rowing = null, left = 2; islandPaint().then(p => { row = createRowboat({ paint: p, lamp: false, oars: false }); boat.add(row.root); row.light = .0; rowing = createRowing({ row, old }); }).catch(e => console.warn('far dock, boat:', e.message)).finally(() => { left--; });
  loadRocks({ root, at: AT.rocks, low: AT.water, land, soil }).catch(e => console.warn('far dock, rocks:', e.message)).finally(() => { left--; });
  const bump = { x: 0, z: 0, r: .34 }, people = { hero: he, minnow: she, wendell: old }; let hero = null, part = null, play = null, wait = null, cam = null, pinned = null, clock = 0, over = true, n = 0, line = null, sailing = null, aboard = false, tall = 0, ended = false, asked = false, gone = true, ahead = -1, fast = false; she.root.visible = false; old.show(false); she.her.bracelet(false);
  const done = (h = env.hero()) => h?.story?.done, mine = () => { const h = env.hero(); return h && (test && G.quickHero || done(h)?.['dayThree.over'] && !G.quickHero) ? h : null; };
  // he has come here with Wendell, and the scene isn't over: before the opening 'far', after it 'blue'
  const due = () => { const h = mine(); if (!h || ended || never && !test || done(h)?.['farDock.over'] || Math.hypot(P.x - land.start[0], P.z - land.start[1]) > 16) return null; return h.vale?.seen || test === 'blue' ? 'blue' : 'far'; };

  const put = (x, z, yaw) => { P.x = x; P.z = z; player.rotation.y = yaw; pinned = { x, z, yaw }; G.moving = G.held = false; }, looks = o => { for (const k in o) people[k].look = o[k]; }, shot = (from, at, { to = null, atTo = null, s = 1, drift = .02 } = {}) => { cam = { from, at, to, atTo, s, drift, t: 0 }; };
  function drive(dt) { if (!cam) return; cam.t += dt; const k = soft(cam.t / cam.s), a = mix(cam.from, cam.to, k), b = mix(cam.at, cam.atTo, k); a[0] += cam.drift * S(clock * .31); a[1] += cam.drift * .5 * S(clock * .47); views.drive(lookFrom([a[0], a[2]], a[1], [b[0], b[2]], b[1]), 0); player.visible = true; }
  const quiet = (skip = true) => { fast = false; stage.start(skip, true); player.visible = true; }, until = f => { f.soft = true; return f; };
  function* black(s = .5) { stage.dark(1, s); const f = fast; fast = false; yield s + .1; void f; } function* open(s = .7) { yield .15; stage.dark(0, s); }
  // one calm picture behind the big people: the small ones stand there with their backs to us
  let bare = false; const empty = on => { if (on === bare) return; bare = on; for (const r of land.regions || []) if (on) { r.wasBare = r.noWeapons; r.noWeapons = true; } else if (r.wasBare === undefined) delete r.noWeapons; else r.noWeapons = r.wasBare; };          // nothing in his hands while it lasts (js/places/calm.js)
  function calm(name) { const B = BIG[name]; he.stop(); put(...B.stand.hero); she.stand(...B.stand.minnow); looks({ hero: null, minnow: null }); shot(B.from, B.at, { drift: .012 }); }
  function* sayBig(name) {
    const list = LINES[name]; stage.end(); player.visible = true; over = false; n = -1; fast = false; if (big) { big.who('hero')?.like(he.body); wearNecklace(big.who('hero')?.body, true); big.who('minnow')?.own.bracelet(false); big.open(list, BIG[name].stage); yield .55; }
    talk.open({ scene: { id: 'farDock.' + name, lines: list.map((l, i) => ({ who: l.who, text: l.text, n: i })), choices: [] }, who: w => ({ ...WHO[w], far: .92, spot: () => big?.spot(w) || null }), onLine() { n++; line = list[n]; if (!big) return; big.line(n); const key = name + n, text = line.text; big.mouth(() => mouth.at(key, text)); }, onOver() { over = true; } });
    yield () => over; talk.close(); line = null; big?.close(); yield .35;
  }

  // ---------- the boat ----------
  const inBoat = w => { const [x, z, h, yaw] = SEATS[w]; V.set(x, 0, z).applyAxisAngle(Y, boat.rotation.y).add(boat.position); return { x: V.x, z: V.z, yaw: wrap(yaw + boat.rotation.y), y: tall - g(V.x, V.z), seat: h }; };
  function seats() {
    tall = AT.water + .10 + (row ? row.rock(clock, .8) : 0); boat.position.y = tall; const w = inBoat('wendell'); old.sit(w.x, w.z, w.yaw, w.y, w.seat); if (!aboard) return;
    const a = inBoat('hero'), b = inBoat('minnow'); player.rotation.y = a.yaw; if (pinned) pinned.yaw = a.yaw; he.away = [a.x - P.x, tall - lift.base, a.z - P.z]; he.seat = a.seat; she.root.position.set(b.x, b.y, b.z); she.root.rotation.y = b.yaw;
  }
  // along a way, every push of the oars is felt. -> true when he is there
  function rows(way, speed, from = 0) { const pts = way.map(([x, z]) => new THREE.Vector3(x, 0, z)), curve = new THREE.CatmullRomCurve3(pts), long = curve.getLength(); let at = from, v = 0; return dt => { v += ((rowing?.stroke || 0) * speed * 2.1 - v) * Math.min(1, dt * 1.3); at = Math.min(long, at + v * dt); const u = at / long, q = curve.getPointAt(u), e = curve.getTangentAt(Math.min(1, u)); boat.position.x = q.x; boat.position.z = q.z; boat.rotation.y += wrap(Math.atan2(e.x, e.z) - boat.rotation.y) * Math.min(1, dt * 1.5); return at >= long; }; }

  const PARTS = {
    *far() {
      stage.dark(1, 0); he.on = true; he.mood = 'calm'; she.mood = 'happy'; he.seat = null; aboard = true; boat.visible = true; old.show(true); she.root.visible = true; he.play('SitIdle', { loop: true, full: true }); she.stand(31, 218, 0); she.play('sit', { soft: 0 }); put(31, 216, 0);
      const b = AT.boat, yaw0 = yawTo(b.from, b.to); let t = 0; rowing && (rowing.mode = 'row'); sailing = dt => { t += dt; const u = Math.min(1, t / b.seconds), e = 1 - (1 - u) ** 1.7; boat.position.x = b.from[0] + (b.to[0] - b.from[0]) * e; boat.position.z = b.from[1] + (b.to[1] - b.from[1]) * e; boat.rotation.y = yaw0 + wrap(b.yaw - yaw0) * soft((u - .5) / .5); if (u > .8 && rowing) rowing.mode = null; }; sailing(0); looks({ hero: null, minnow: null, wendell: null });
      quiet(); shot([24.2, 2.7, 226.4], [35.5, .9, 224.6], { to: [23.9, 2.9, 227.0], atTo: [29.4, 1.0, 222.4], s: 4.4 }); yield* open(1.1); yield until(() => t > b.seconds + .5); yield* black(.35);
      // out of the boat and up on the dock: the cut does the climbing, the boards say it
      aboard = false; he.away = null; he.seat = null; he.stop(); sailing = null; if (rowing) rowing.mode = null; boat.position.x = b.to[0]; boat.position.z = b.to[1]; boat.rotation.y = b.yaw; sfx('woodTick|block', { volume: .5, pitch: .7 }); old.look = he; calm('far'); yield .25; sfx('woodTick|block', { volume: .45, pitch: .8 }); yield* open(.5); yield .7;
      yield* sayBig('far');
      // they look at each other
      quiet(); const a = BIG.far.stand, mid = [(a.hero[0] + a.minnow[0]) / 2, (a.hero[1] + a.minnow[1]) / 2], h = g(...mid); he.mood = she.mood = 'worried'; shot([mid[0] + .5, h + 1.62, mid[1] + 2.5], [mid[0], h + 1.34, mid[1]], { to: [mid[0] + .4, h + 1.62, mid[1] + 2.3], s: 3, drift: .008 }); pinned.yaw = a.hero[2] - .35; she.root.rotation.y = a.minnow[2] + .35; yield .55; looks({ hero: she, minnow: he }); yield until(later(2.0));
      calm('crabs'); looks({ hero: null, minnow: null }); yield* sayBig('crabs');
      // he waves, then he rows home around the rocks
      quiet(); looks({ hero: old, minnow: old }); if (rowing) rowing.mode = 'wave'; yield until(later(2.3)); if (rowing) rowing.mode = 'row'; old.look = null; sailing = rows(AT.away, 2.0); shot(cam.from, cam.at, { to: [31.9, 8.0, 212.2], atTo: [20, .8, 225], s: 6.5 }); yield until(later(6.0)); yield* black(.3); sailing = rows(AT.away, 3.1, 24);      shot([14.5, 4.6, 219.5], [2, .6, 228.5], { to: [12.5, 4.9, 219], atTo: [-19, .4, 231.5], s: 9 }); yield* open(.4); yield until(() => boat.position.x < -23); sailing = null; boat.visible = false; old.show(false); if (rowing) rowing.mode = null; yield fast ? .1 : 1.7;          // the pause: only the sea
      yield* black(.7); cam = null; stage.end(); pinned = null; part = 'tour';
    },
    *blue() {
      stage.dark(1, 0); (hero.vale ??= {}).seen = 1; boat.visible = false; old.show(false); he.on = true; he.mood = she.mood = 'calm'; she.root.visible = true; const [x, y, z] = AT.perch; blue.at(x, y + .03, z); blue.sit(x, y - .18, z); calm('blue'); quiet(false); yield* open(.8); yield .5; looks({ hero: blue.root, minnow: blue.root }); yield 1.1; yield* sayBig('blue');
      looks({ hero: null, minnow: he }); he.on = false; he.leave(); cam = null; views.drive(null); stage.end(); pinned = null; const r = G.open?.rig; r?.look(0, 9); r?.reset(); const h = env.hero(); storyState(h); h.story.done['farDock.over'] = 1; env.save?.(); empty(false); ended = true; gone = false; part = 'walk';
    },
  };
  const later = s => { const end = clock + s; return () => clock >= end; };
  function begin(s) { hero = env.hero(); empty(true); part = s; play = PARTS[s](); wait = null; }
  function run(dt) { if (!play) return; if (stage.on && stage.skipped()) fast = true; for (let i = 0; i < 40 && play; i++) { if (typeof wait === 'number') { wait -= dt; if (wait > 0 && !fast) return; wait = null; } else if (wait && !(wait() || fast && wait.soft)) return; dt = 0; const was = play, r = play.next(); if (play !== was) return; if (r.done) { play = null; wait = null; return; } wait = r.value; } }
  // she comes along, Blue around her head, and runs ahead when the village comes into view
  function walks(dt) {
    const p = she.root.position, A = AHEAD, far = Math.hypot(P.x - A.near[0], P.z - A.near[1]); if (ahead < 0 && far < A.within) { ahead = 0; she.mood = 'happy'; }
    if (ahead >= 0) { she.kid.go = A.way[ahead]; if (Math.hypot(p.x - A.way[ahead][0], p.z - A.way[ahead][1]) < 1.6) { if (ahead < A.way.length - 1) ahead++; else gone = true; } if (Math.hypot(p.x - P.x, p.z - P.z) > A.gone) gone = true; }
    if (gone) { she.root.visible = false; she.follows = false; she.kid.go = null; blue.hide(); return; } she.follows = true; she.look = he; const q = blue.p, k = g(p.x, p.z); if (Math.hypot(q.x - p.x, q.z - p.z) > 40) blue.at(p.x, k + 2, p.z); if (!blue.busy) blue.go([[p.x + 1.0 * S(clock * .9), k + 2.0 + .2 * S(clock * 1.7), p.z + 1.0 * C(clock * .7)]], 3 + Math.hypot(q.x - p.x, q.z - p.z));
  }

  return globalThis.tfDock = {
    her: she, he, old, blue, boat, talk, get part() { return part; }, get line() { return line && talk.state ? talk.state.scene.slice(8) + '.' + n : null; }, get rowing() { return rowing; }, get cam() { return cam; }, jump(s) { ended = false; begin(s); },
    ready: () => she.ready() && old.ready() && !left, waiting: () => !(she.ready() && old.ready()) || !!left || !!big && !big.warm(), holds: () => part === 'far' || part === 'blue' || !part && !!due(),
    reset() { play = null; part = null; talk.close(); stage.end(true); stage.dark(0, 0); cam = null; pinned = null; boat.visible = false; old.show(false); blue.hide(); gone = true; she.root.visible = false; ended = false; asked = false; ahead = -1; he.leave(); empty(false); },
    update(dt) {
      document.documentElement.classList.toggle('dayPicture', !!cam); clock += dt; const h = mine(), playing = arrival()?.playing;
      if (!part) { const s = due(); if (s && !asked) { asked = true; stage.dark(1, 0); } if (s) st.frozen = Math.max(st.frozen || 0, .2); if (s && G.running && !coverUp() && !titleHolds() && he.ready() && she.ready() && old.ready() && !playing) begin(s); else if (!s && asked) { asked = false; stage.dark(0, .4); } }
      if (part === 'tour') { st.frozen = Math.max(st.frozen || 0, .2); if (playing) { stage.dark(0, 0); asked = true; part = 'watch'; } } else if (part === 'watch') { if (!playing) begin('blue'); }
      if (!h) return; stage.update(dt); talk.update(dt); run(dt); big?.update(dt); sailing?.(dt); if (boat.visible) seats(); if (cam || stage.on || talk.on || pinned) { st.frozen = Math.max(st.frozen || 0, .15); st.target = null; G.moving = G.held = false; } if (pinned) { P.x = pinned.x; P.z = pinned.z; player.rotation.y += wrap(pinned.yaw - player.rotation.y) * (aboard ? 1 : 1 - Math.exp(-dt * 7)); }
      if (part === 'walk' && !gone) walks(dt); if (she.root.visible) she.update(dt); old.update(dt); rowing?.update(dt); blue.update(dt);
    },
    frame(v, dt) { if (cam) drive(dt); },
  };
}
