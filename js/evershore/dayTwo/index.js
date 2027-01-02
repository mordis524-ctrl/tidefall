// DAY TWO ON NOLAN'S ISLAND (switch `dayTwo`), the director. Notes: docs/NORTHLAND.md "Day two". It begins in the black at the end of day one (js/evershore/home.js) and ends in the black of the storm.
// Words, steps, places, numbers: js/data/dayTwo/story.js. Rain and storm: storm.js. People, their faces and cameras for a talk: people.js. The fight down to the raft: js/evershore/crabFight/, this file only begins it and waits for its end.
// No acted films: people stand and talk with their recorded voices, one press = the next line, black from one place to the next. The quest record (hero.quests['evershore.dayTwo']) says which step it is, so closing the browser begins there again.
// For whoever comes after: me.over = () => {...} is called in the black, with the storm loud. me.storm.off(seconds) makes it quiet, me.open(seconds) lifts the black.
// A test: ?play&zone=homeIsland&lvl=1&evershore&two=<step> begins at that step with a hero who is never saved.
import * as T from 'three';
import { ENEMIES } from '../../data/enemies.js'; import { enemyStats } from '../../scaling.js'; import { SMALL, LIGHT } from '../../data/rockCrab.js'; import { AT as ONE } from '../../data/dayOne/story.js'; import { MINNOW_SEAT } from '../../data/minnowLook.js';
import { AT, BIG, DAY2, HOUR, LINES, QUEST, REWIND, STEPS, STORM, SWARM, WALK } from '../../data/dayTwo/story.js';
import { questState } from '../../quests/rules.js'; import { personLight } from '../../quests/lights.js'; import { LIGHTS } from '../../data/questLook.js';
import { up as coverUp } from '../../ui/loading.js'; import { holds as titleHolds } from '../../zoneTitle/zoneTitle.js'; import { menuOpen } from '../../menus.js'; import { createStage } from '../../land/newvale/raid/stage.js';
import { loadNorth } from '../../land/northland/pieces.js'; import { lesson } from '../crabFight/crabs.js'; import { createBlue } from '../dayOne/blue.js';
import { createPeople } from './people.js'; import { createStorm } from './storm.js'; import { createBoard } from './board.js';

const S = Math.sin, C = Math.cos, D = Math.PI / 180, ID = DAY2.id, yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), wrap = a => Math.atan2(S(a), C(a));
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../../css/dayTwo.css', import.meta.url).href; document.head.append(css);

export function createDayTwo({ env, land, H, lift, root, views, air, sea, foes, camp = null, day, crabs }) {          // day = day one, crabs = the crab fight: both are there already
  const { scene, player, st, sfx, game } = env, G = game.G, P = player.position, params = new URLSearchParams(location.search), test = params.get('two'), g = (x, z) => H.groundAt(x, z);
  const stage = createStage({ env, views }), people = createPeople({ env, scene, g, views, lift, day }), { he, she, cam } = people, storm = createStorm({ scene, root, air, sea, player, H }), blue = createBlue({ scene }), board = createBoard({ root, H }), star = personLight(scene);
  let town = null, hero = null, step = null, play = null, wait = null, soon = false, first = false, mine = [], crab = null, later = [], lit = false, clock = 0, taught = false, dodging = false, lost = 0, walking = false, inBlack = false, wave = 0, half = null, raft = 'half';
  const rec = () => hero?.quests?.[ID], after = (s, f) => later.push({ t: s, f }), V = new T.Vector3(), B = new T.Vector3();

  // ---------- where he is ----------
  const look = (yaw, up = 9) => { const r = G.open?.rig; r?.look(yaw, up); r?.reset(); }, toward = (x, z, up) => look(Math.atan2(x - P.x, -(z - P.z)) / D, up);
  let held = null; const put = (x, z, yaw) => { if (Math.hypot(x - P.x, z - P.z) > 6 || lift.hero.under) env.travelTo(x, z); else { P.x = x; P.z = z; } if (yaw !== undefined) player.rotation.y = yaw; G.moving = G.held = false; }, hold = (x, z, yaw) => { put(x, z, yaw); held = { x, z, yaw }; }, free = () => { held = null; };
  const hands = v => { people.armed = v; for (const r of land.regions) if (v) delete r.noWeapons; else r.noWeapons = true; };          // empty hands while he sleeps and while he grieves (js/places/calm.js)

  // ---------- the light of the hour is the crab fight's: one and the same from the fire to the sunrise ----------
  function light(h) { if (!lit) { day.night.set(.001); day.night.frame(0); day.night.set(0); day.night.frame(0); day.night.fire = 0; lit = true; } crabs.light.set({ ...h, h: h.h + .01 }); crabs.light.frame(0); crabs.light.set(h); crabs.light.frame(0); storm.forget(); }
  function daylight() { if (!lit) return; lit = false; storm.forget(); day.night.set(.001); day.night.frame(0); day.night.set(0); day.night.frame(0); crabs.light.fire = 1; }
  const lamp = root.children.find(o => o.isPointLight && o.distance === 12), one = day.night.lamp; if (lamp) lamp.visible = false;          // one camp fire, one lamp: day one's shines for both, a second one would make every picture of the island slower

  // ---------- the raft: half built on day one, whole on the second night, broken after it ----------
  loadNorth().then(N => { const m = half = new T.Mesh(N.shape('Raft_Half'), N.paint); m.name = 'nl:raft half'; m.userData.painted = true; m.castShadow = m.receiveShadow = true; const [x, z] = AT.raft; m.position.set(x, H.bed(x, z) - .02, z); m.rotation.y = 164 * D; root.add(m); rafts(); }).catch(e => { console.warn('day two, raft:', e.message); half = new T.Object3D(); });
  function rafts(to = raft) { raft = to; if (half) half.visible = raft === 'half'; if (!crabs.raft.ready()) return; if (raft !== 'half') return crabs.raft.break(raft === 'broken'); for (const o of root.children) if (/^nl:raft (whole|broken)$/.test(o.name)) o.visible = false; }

  // ---------- crabs of this file ----------
  const tags = (e, v) => { for (const o of e.g.children) if (o.isSprite) o.visible = v; }, live = e => e && !e.dead && !e.gone, turn = (e, a) => { e.face = a; e.g.rotation.y = a; const f = foes.live.get(e); if (f) f.face = a; };
  function make(kind, x, z, staged) { const N = SMALL[kind], base = ENEMIES[kind], def = { ...base, ...enemyStats(base, 1, 'normal', 1), hp: N.hp, dmg: N.dmg, xp: base.xp, level: 1, tier: 'normal' }, e = env.local(kind, x, z, def); e.spawn = 1; e.g.scale.setScalar(1); e.staged = e.away = !!staged; if (staged) tags(e, false); mine.push(e); return e; }
  function drop(e) { if (!e || e.dead) return; e.gone = true; e.staged = false; e.xpPaid = true; e.g.visible = false; e.g.position.x += 900; e.dead = .001; }
  const dropAll = () => { for (const e of mine) drop(e); mine = []; crab = null; };
  const walkCrab = (e, [x, z], v, dt) => { const p = e.g.position, dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz); e.mv = l > .05; if (!e.mv) return true; const s = Math.min(l, v * dt); p.x += dx / l * s; p.z += dz / l * s; return false; };

  // ---------- Minnow: one body for the talks (people.js), one for the fights and the walk (the crab fight's, she follows by herself). Only one is ever seen ----------
  const kid = crabs.kid, follow = on => { kid.her.root.visible = on; she.show(!on); walking = on; if (on) { const p = she.root.position; kid.stand(p.x, p.z, she.root.rotation.y); kid.go = null; } };
  const nobody = () => { kid.her.root.visible = false; she.show(false); walking = false; };

  // ---------- Blue: one butterfly. As long as the crab fight's guide isn't flying, he is mine ----------
  const onHer = () => blue.go(() => she.bone('RA', B).add(V.set(0, .085, 0)), { sit: () => she.root.rotation.y + .4, snap: true }), flies = () => blue.go(() => B.set(P.x + 2, 16, P.z - 6), { wide: 2, speed: 6 });

  // ---------- quiet parts and talks ----------
  const quiet = () => { stage.start(false, true); player.visible = true; };
  function* black(s = .55) { inBlack = true; stage.dark(1, s); yield s + .1; }
  function* open(s = .9) { inBlack = false; yield .12; stage.dark(0, s); }
  function* say(name, acts = []) { stage.end(); player.visible = true; people.say(name, [], acts); yield () => people.quiet; }          // a short line out in the land
  // a talk with the big people, over one calm picture: where the small ones stand and the camera are BIG in story.js
  function calm(name) { const w = BIG[name], a = w.stand.hero, b = w.stand.minnow, at = ([x, h, z]) => [x, g(x, z) + h, z]; he.stop(); hold(...a); player.rotation.y = a[2]; she.stand(...b); he.look = she.look = null; cam.shot(at(w.from), at(w.at), { drift: .012 }); }
  function* talkBig(name) { stage.end(); player.visible = true; if (people.big) yield* people.sayBig(name); else for (const n of BIG[name].lines) yield* say(n); }

  // ---------- the day. yield seconds, or yield () => is it true ----------
  const PLAY = {
    // the fire, still dark: she wakes him, and something comes up the hill
    *fire() {
      const [x, z, yaw] = AT.sleeps, k = AT.kneels, face = yawTo(k, [x, z]), y = g(x, z), c = AT.crab; yield* black(first ? 0 : .01); dropAll(); light(HOUR.night); rafts('whole'); follow(false); hands(false); storm.set(0); if (camp?.fire) camp.fire.level = .55; crabs.light.fire = .8;
      day.stuff.seat(0, [ONE.hers[0], ONE.hers[1]], ONE.hers[2], .02, MINNOW_SEAT); hold(x, z, yaw); he.sleep(); she.stand(...k, face); she.look = he; she.mood = 'surprised'; she.her.play('kneelDown', { soft: 0, from: .7, pace: 1.25 }); onHer();
      quiet(); cam.shot([x + 1.75, y + 1.30, z + 2.9], [x - .45, y + .52, z - .2], { to: [x + 1.45, y + 1.12, z + 2.6], s: 5 }); yield .5; yield* open(1.3); yield 1.9; she.reach(he); yield 1.5;
      he.wakes(); yield .5; yield* say('wake', [() => after(1.35, () => { she.reach(null); spot.set(c.from[0], .5, c.from[1]); she.look = spot; })]); she.reach(null);
      // out of the dark, into the light of the fire
      quiet(); flies(); crab = make('hillCrab', ...c.from, true); turn(crab, yawTo(c.from, c.to)); const e = crab, q = g(...c.to); cam.shot([c.to[0] - .9, q + 1.05, c.to[1] - 2.7], [c.to[0] + .1, q + .40, c.to[1] + 1.1], { to: [c.to[0] - .7, q + 1.0, c.to[1] - 2.5], s: 3 }); sfx('clawLift|cardTick', { volume: .35, pitch: 1.5 }); moves = dt => { walkCrab(e, c.to, 2.4, dt); e.mdl?.play?.(e, dt); }; yield 2.6;
      yield* black(.3); hands(true); he.mood = 'worried'; calm('behind'); yield* open(.45); yield .5; yield* talkBig('behind'); go('first');
    },
    *first() {
      if (first) { light(HOUR.night); rafts('whole'); hands(true); put(...AT.up, yawTo(AT.up, AT.crab.to)); she.stand(...AT.her, yawTo(AT.her, AT.crab.to)); if (camp?.fire) camp.fire.level = .55; crabs.light.fire = .8; yield* open(.8); }
      stage.end(); cam.off(); free(); he.stop(); follow(true); toward(...AT.crab.to, 9); lesson.first = true; lesson.lifted = false; taught = false; if (blue.on) flies(); if (!live(crab)) crab = make('hillCrab', ...AT.crab.to, true); const e = crab; yield .25; e.staged = e.away = false; tags(e, true); yield () => foes.live.get(e); foes.W.go(foes.live.get(e), 'walk'); moves = null;
      yield () => !live(e); crabs.sign.hide(); yield 1.5; go('edge');
    },
    // from the edge of the hill: crabs all over the raft
    *edge() {
      const a = AT.edge, h = AT.edgeHer, [x, z] = AT.raft, face = yawTo(a, [x, z]), y = g(...a), b = g(x, z); yield* black(first ? 0 : .5); dropAll(); blue.go(null); light(LIGHT.start); rafts('whole'); follow(false); hold(...a, face); he.stop(); she.stand(...h, yawTo(h, [x, z])); hands(true); he.mood = 'worried'; she.mood = 'surprised'; spot.set(x, b + 1 - g(...a), z); he.look = she.look = spot;
      for (const [k, u, v, high = 0] of SWARM) { const e = make(k, u, v, false); e.def.level = 0; e.high = high; } moves = () => { for (const e of mine) if (e.high) e.g.position.y = e.high; }; yield () => mine.every(e => foes.live.get(e)); for (const e of mine) { tags(e, false); const p = e.g.position, f = foes.live.get(e); f.pulls = [x, z]; foes.W.go(f, 'busy'); turn(e, yawTo([p.x, p.z], [x, z])); }
      quiet(); const d = [S(face), C(face)], r = [C(face), -S(face)]; cam.shot([a[0] - d[0] * 3.1 - r[0] * .9, y + 2.15, a[1] - d[1] * 3.1 - r[1] * .9], [x, b + 2.2, z], { to: [a[0] - d[0] * 2.5 - r[0] * .8, y + 2.05, a[1] - d[1] * 2.5 - r[1] * .8], s: 4 }); yield* open(.8); yield 2.2;
      cam.shot([x + 4.2, b + 4.6, z + 8.6], [x - .2, b + .6, z - .6], { to: [x + 3.2, b + 4.0, z + 7.4], s: 4 }); sfx('crabThud|slam', { volume: .3, pitch: 1.5 }); after(1.1, () => sfx('crabThud|slam', { volume: .3, pitch: 1.3 })); after(2.0, () => sfx('crabThud|slam', { volume: .25, pitch: 1.6 })); yield 3.4;
      calm('raft'); yield .7; yield* talkBig('raft'); go('way');
    },
    // the crab fight, from the second group on
    *way() {
      if (!first) yield* black(.35); dropAll(); rafts('whole'); nobody(); blue.go(null); stage.end(); cam.off(); free(); he.stop(); hands(true); if (!lit) light(LIGHT.start); const r = rec(), from = Math.max(1, r.wave || 1); raft = 'fight'; if (half) half.visible = false;
      kid.her.root.visible = true; fighting = true; crabs.start(r.big ? 'big' : 'way', { from, at: from > 1 || r.big ? null : AT.way }); inBlack = false; stage.dark(0, .8); if (from === 1 && !r.big) kid.stand(...AT.wayHer, 1.2);
      let over = false; crabs.onEnd = () => { over = true; }; yield () => over; r.wave = r.big = 0; yield .8; go('dawn');
    },
    // sunrise at the broken raft. No jokes here
    *dawn() {
      const a = AT.dawn, h = AT.dawnHer, b = AT.board, face = AT.dawnFace, y = g(...a); yield* black(first ? 0 : .7); dropAll(); blue.go(null); light(HOUR.dawn); rafts('broken'); follow(false); hands(false); storm.set(0); hold(...a, face); he.stop(); spot.set(b[0], .1, b[1]); he.look = null; she.stand(...h, yawTo(h, a)); she.look = he; he.mood = 'sad'; she.mood = 'sad'; board.lie(...b, face + .5);
      quiet(); cam.shot([a[0] - 1.0, y + 1.75, a[1] + 4.6], [a[0] - .9, y + .55, a[1] - 2.4], { to: [a[0] - .9, y + 1.65, a[1] + 4.1], s: 6 }); yield* open(1.4); yield 2.4;
      const side = [C(face), -S(face)]; cam.shot([a[0] + side[0] * 2.7 + S(face) * 1.2, y + 1.05, a[1] + side[1] * 2.7 + C(face) * 1.2], [a[0] + S(face) * .25, y + .80, a[1] + C(face) * .25], { to: [a[0] + side[0] * 2.3 + S(face) * 1.1, y + 1.2, a[1] + side[1] * 2.3 + C(face) * 1.1], atTo: [a[0] + S(face) * .2, y + 1.05, a[1] + C(face) * .2], s: 4.5 }); he.play('PickUp', { from: .5 }); yield () => he.time > 1.85; board.take(out => { he.hand('RH', out).y += g(P.x, P.z); return out; }, () => player.rotation.y); sfx('woodTick|block', { volume: .3, pitch: .8 }); yield () => he.time > 4.4;
      he.shows(true); he.look = board.mesh; yield 2.6; he.shows(false); board.fall(() => sfx('crabThud|block', { volume: .35, pitch: 1.3 })); yield .8; he.look = spot; yield 1.7;          // the pause
      yield* black(.3); calm('sorry'); yield* open(.45); yield .5; yield* talkBig('sorry'); go('rain');
    },
    // the first drops, and the walk up
    *rain() {
      if (first) { light(HOUR.dawn); rafts('broken'); hands(false); put(...AT.dawn, 0); she.stand(...AT.dawnHer, 0); board.lie(...AT.board, .6); storm.set(STORM.walk[0]); yield* open(.9); }
      else { const a = [(AT.dawn[0] + AT.dawnHer[0]) / 2, (AT.dawn[1] + AT.dawnHer[1]) / 2], y = g(...a); quiet(); cam.shot([a[0] - 3.1, y + 1.15, a[1] + 2.3], [a[0], y + 1.5, a[1]], { to: [a[0] - 2.8, y + 1.1, a[1] + 2.1], s: 4 }); storm.to(STORM.first, 2.2); yield 1.0; he.look = she.look = sky; yield 2.6; he.look = she; she.look = he; yield .7; }
      const [a, b, s] = STORM.walk; stage.end(); cam.off(); free(); he.stop(); he.look = null; follow(true); storm.set(Math.max(a, storm.k)); storm.to(b, s); toward(37, -41, 8); told = true; yield () => Math.hypot(P.x - WALK.to[0], P.z - WALK.to[1]) < WALK.near && !st.jump; go('storm');
    },
    // black, and it gets louder
    *storm() {
      hold(P.x, P.z, player.rotation.y); yield* black(1.3); nobody(); const [n, last] = [STORM.thunder, STORM.black]; storm.loud(1.55, last * .8); n.forEach((s, i) => after(s, () => storm.thunder((i + 1) / n.length))); yield last; over();
    },
  };
  let clean = false, moves = null, fighting = false, told = false; const spot = new T.Vector3(), sky = new T.Vector3(), far = new T.Vector3();

  // ---------- steps ----------
  function go(s) { const r = rec(); r.step = s; r.was = [...new Set([...(r.was || []), s])]; r.t = Date.now(); if (!G.quickHero) env.save(); begin(s, false); town?.quests?.refresh(true); }
  function begin(s, fresh) { step = s; first = fresh; later = []; moves = null; fighting = false; told = false; people.hush(); people.on = true; play = PLAY[s](); wait = null; if (fresh) { stage.dark(1, 0); inBlack = true; held = null; cam.off(); dropAll(); } }
  function over() { hero.story.done[DAY2.over] = 1; Object.assign(rec(), { out: 'over', t: Date.now() }); hero.questsTracked = null; step = play = null; held = null; people.rest(); if (me.over) return me.over(hero); me.morning(); }

  // ---------- losing the first small fight ----------
  function lose() { if (lost) return; lost = .001; stage.dark(1, .5); sfx('seaPull', { volume: .8 }); }
  function retry() { lost = 0; st.hp = st.maxHp; st.dead = false; dropAll(); begin('first', true); }

  const active = () => !!step, me = {
    over: null, quest: QUEST, storm, stage, people, board, blue, crabs, get step() { return step; }, get crab() { return crab; }, get black() { return inBlack; }, get raft() { return raft; }, get line() { return people.now; }, get view() { return cam.now; },
    town(x) { town = x; }, get finished() { const h = env.hero(); return G.quickHero && !test || !!h?.story?.done?.[DAY2.over]; }, still: () => active() && (!!held || inBlack || !people.quiet || stage.on),
    ready: () => crabs.ready() && she.ready() && !!half && board.ready(), waiting: () => !me.ready() || crabs.waiting() || !!people.big && !people.big.warm(), warm: () => [...crabs.warm(), ...storm.warm(), ...board.warm()],
    // a hero who has day one behind him begins it, or goes on. false = it is over too
    begin(h) {
      hero = null; step = null; if (!h || G.quickHero && !test) return false; questState(h); if (!test && !h.story.done['dayOne.over']) return false; if (h.story.done[DAY2.over]) { rafts('broken'); return false; }
      const r = h.quests[ID]; if (!r || !QUEST.steps[r.step] || r.out) { const s = STEPS.includes(test) ? test : 'fire'; h.quests[ID] = { step: s, out: null, t: 0, was: [s] }; } else r.step = REWIND[r.step] || r.step; h.questsTracked = ID; hero = h; soon = true; if (!G.quickHero) env.save(); stage.dark(1, 0); inBlack = true; return true;
    },
    // where he stands when the game opens in the middle of the day
    put() { const h = env.hero(); if (!h || G.quickHero && !test || !test && !h.story?.done?.['dayOne.over'] || h.story?.done?.[DAY2.over]) return false; let s = h.quests?.[ID]?.step || (STEPS.includes(test) ? test : 'fire'); s = REWIND[s] || s; delete h.arrive; env.travelTo(...({ fire: AT.sleeps, first: AT.up, edge: AT.edge, way: AT.edge, dawn: AT.dawn, rain: AT.dawn }[s] || AT.sleeps).slice(0, 2)); return true; },
    // the morning after, as long as nobody has built on from here: the storm is over, and he stands at his door
    morning() { inBlack = true; stage.dark(1, 0); storm.off(STORM.calm); daylight(); me.clear(); if (camp?.fire) camp.fire.level = 1; rafts('broken'); env.travelTo(...ONE.door); player.rotation.y = 0; look(180, 8); env.save(); town?.quests?.refresh(true); leaving = STORM.calm; },
    daylight, raftGone() { raft = 'gone'; if (half) half.visible = false; for (const o of root.children) if (/^nl:raft /.test(o.name)) o.visible = false; },
    clear() { nobody(); dropAll(); board.hide(); hands(true); free(); cam.off(); stage.end(); he.stop(); he.look = null; blue.go(null); people.rest(); },          // everything of this day is out of the picture
    open(s = 1.4) { inBlack = false; stage.dark(0, s); },
    leave() { const h = env.hero(); if (h?.quests?.[ID] && !h.quests[ID].out) delete h.quests[ID]; step = play = null; hands(true); },
    fall() { if (!hero || !step) return false; if (fighting) return crabs.fall(); st.hp = 1; if (step === 'first' && !lost) lose(); else if (!lost) st.hp = st.maxHp; return true; },
    reset() { crabs.reset(); dropAll(); later = []; play = null; step = null; lost = 0; },
    before() { people.before(); },          // before day one takes its motions off him again (js/land/northland/index.js)
    update(dt) {
      clock += dt; if (!clean && crabs.big.marks) { clean = true; crabs.big.marks.clear(); }          /* the loading screen has left one of the big crab's warnings on the ground */ if (raft === 'half' || !half) rafts(raft); stage.update(dt); if (leaving && (leaving -= dt) <= 0) { leaving = 0; me.open(); }
      for (const l of later.slice()) if (later.includes(l) && (l.t -= dt) <= 0) { later.splice(later.indexOf(l), 1); l.f(); }
      if (!hero || hero !== env.hero()) return; if (soon) { st.frozen = Math.max(st.frozen || 0, .2); if (!town?.quests || !foes.ready() || !foes.W.I || !me.ready() || !he.ready() || !G.running || coverUp() || titleHolds()) return; soon = false; begin(rec().step, true); } if (!step) return;
      if (lost) { lost += dt; st.frozen = Math.max(st.frozen || 0, .2); if (lost > .9) retry(); return; }
      people.update(dt); moves?.(dt);
      for (let i = 0, left = dt; i < 20 && play; i++) { if (typeof wait === 'number') { if ((wait -= left) > 0) break; wait = null; } else if (wait && !wait()) break; left = 0; const was = play, r = play.next(); if (r.done || play !== was) break; wait = r.value ?? null; }          // a step that ends begins the next one by itself
      const real = dt; if (held) { P.x = held.x; P.z = held.z; player.rotation.y += wrap(held.yaw - player.rotation.y) * (1 - Math.exp(-real * 8)); } if (held || inBlack || cam.now || stage.on || !people.quiet) { st.frozen = Math.max(st.frozen || 0, .15); st.target = null; G.moving = G.held = false; }
      if (fighting) { crabs.update(real); const r = rec(); if (r) { if (crabs.at === 'way' && r.wave !== Math.max(1, crabs.wave)) { r.wave = Math.max(1, crabs.wave); if (!G.quickHero) env.save(); } r.big = ['ready', 'ready2', 'rise', 'big'].includes(crabs.at) ? 1 : 0; } } else if (walking) { const e = live(crab) && !crab.staged ? crab : null, q = e?.g.position; kid.update(real, { danger: q && Math.hypot(q.x - P.x, q.z - P.z) < 12 ? [q.x, q.z] : null }); }
      if (step === 'first' && live(crab) && !crab.staged) {          // the sign waits until he has dodged once while the claw was up
        const f = foes.live.get(crab), q = crab.g.position, now = !!st.dodge; if (now && !dodging && f && Math.hypot(q.x - P.x, q.z - P.z) < 6.5 && (f.state === 'lift' || f.state === 'slam')) { taught = true; crabs.sign.hide('dodge'); } dodging = now; if (lesson.lifted && !taught && crabs.sign.id !== 'dodge') crabs.sign.show('dodge'); crabs.sign.update(real);
      }
      const to = step === 'rain' && told ? WALK.to : null, left = to ? Math.hypot(P.x - to[0], P.z - to[1]) : 0; star.show(to ? 'step' : null); if (to) star.update(real, [to[0], lift.raise(...to) + 2.4 - LIGHTS.height, to[1]], Math.min(1, Math.max(0, (left - 3) / 3)), menuOpen(), 1, 1.6); else star.update(real, [0, -50, 0], 0, true);
    },
    frame(v, dt) { { const k = day.kid.root, gone = test || env.hero()?.story?.done?.['dayOne.over']; if (gone && k.parent) k.removeFromParent(); else if (!gone && !k.parent) scene.add(k); }          /* day one's Minnow stays in day one: here and on day three somebody else plays her */ sky.set(P.x - 4, 9, P.z + 6); far.set(P.x + 14, 1.2, P.z - 30); if (lit) { crabs.frame(v, dt); if (lamp) { one.intensity = lamp.intensity; one.position.copy(lamp.position); } } storm.frame(dt, v); people.after(dt); blue.update(dt); board.frame(dt); cam.drive(dt); document.documentElement.classList.toggle('dayTwoStill', active() && step !== 'rain' || inBlack && active()); },
  };
  let leaving = 0;
  me.jump = s => { const h = env.hero(); questState(h); delete h.story.done[DAY2.over]; h.quests[ID] = { step: s, out: null, t: 0, was: [s] }; h.questsTracked = ID; hero = h; people.hush(); crabs.reset(); me.put(); soon = false; begin(s, true); };          // for checks
  nobody(); globalThis.tfDay2 = me; return me;
}
