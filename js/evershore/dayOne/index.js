// DAY ONE ON NOLAN'S ISLAND (switch `threeDays`), the director: he wakes up, sees his face in the barrel, sees somebody on the beach, the first fight, the thief, the fire. Notes: docs/NORTHLAND.md "Step 3".
// Words, steps and places: js/data/dayOne/story.js. The quest rules (js/quests/) say which step it is and save it; this file only sets the island up for that step, so closing the browser anywhere starts the same step again.
//   acting.js moves made in Blender (the fishing) · barrel.js water and colors · minnow.js her body · things.js wreck, rod, fish · crabs.js the two crabs · film.js short scenes · night.js the light
// A test: ?play&zone=homeIsland&lvl=1&evershore&new=threeDays&day=<step> begins at that step with a hero who is never saved.
import * as T from 'three';
import { renderer } from '../../core.js'; import { ENEMIES } from '../../data/enemies.js'; import { enemyStats } from '../../scaling.js';
import { AT, BUTTONS, DAY, MINNOW, QUEST, SCENES, TOLD } from '../../data/dayOne/story.js'; import { CLAW } from '../../data/dayOne/crabs.js';
import { questState } from '../../quests/rules.js'; import { choose } from '../../story/facts.js'; import { personLight } from '../../quests/lights.js'; import { LIGHTS } from '../../data/questLook.js';
import { storyFight } from '../../places/calm.js'; import { makeButterfly } from '../../fx/butterflyLook.js'; import { posed } from '../../land/people.js';
import { up as coverUp } from '../../ui/loading.js'; import { holds as titleHolds } from '../../zoneTitle/zoneTitle.js'; import { menuOpen } from '../../menus.js';
import { createStage, lookFrom } from '../../land/newvale/raid/stage.js';
import { createBarrel, colorWindow } from './barrel.js'; import { createMinnow } from './minnow.js'; import { createThings } from './things.js'; import { createFilm } from './film.js'; import { createNight } from './night.js'; import { createFigure } from './figure.js'; import { createActing } from './acting.js';
const LONG = new URLSearchParams(location.search).get('film') === 'long', { createFishing } = LONG ? await import('./fishing.js') : {};          // two films of the fishing, the owner picks one: fishing() below (8 s) or, with &film=long, fishing.js (15 s). The other one goes

const S = Math.sin, C = Math.cos, D = Math.PI / 180, ID = DAY.id, ORDER = Object.keys(QUEST.steps), from = (s, x) => ORDER.indexOf(s) >= ORDER.indexOf(x), soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../../css/dayOne.css', import.meta.url).href; document.head.append(css);
export const dayQuest = QUEST, dayScenes = SCENES;

export function createDayOne({ env, land, H, lift, root, views, air, sea, foes, camp = null }) {
  const { scene, player, camera, st, sfx, game } = env, G = game.G, P = player.position, params = new URLSearchParams(location.search), test = params.get('day'), g = (x, z) => H.groundAt(x, z);
  const fireAt = [AT.fire[0], g(...AT.fire) + .95, AT.fire[1]], stage = createStage({ env, views }), film = createFilm({ stage, player }), kid = createMinnow({ scene }), acting = createActing({ url: new URL('../../../assets/models/open/nolan_fishing.json', import.meta.url).href, body: () => model()?.body }), stuff = createThings({ scene, root, H, acting }), night = createNight({ scene, air, sea, root, fireAt }), barrel = createBarrel({ scene, renderer, root, H, player }), star = personLight(scene);
  const fly = makeButterfly({ size: .27 }); fly.root.visible = false; scene.add(fly.root); barrel.guest = fly.root;
  const who = { ...MINNOW, at: [...AT.her], face: AT.herFace, mute: true, unnamed: true }; kid.root.position.set(AT.her[0], 0, AT.her[1]); kid.root.rotation.y = AT.herFace;
  const lids = ['up', 'low'].map(c => { const o = document.createElement('div'); o.className = 'dayLid ' + c; o.hidden = true; document.body.append(o); return o; }), eyes = (how, s = .6) => { for (const l of lids) { l.hidden = how === 'gone'; l.style.setProperty('--t', s + 's'); l.classList.toggle('half', how === 'half'); l.classList.toggle('open', how === 'open'); } };
  let town = null, hero = null, step = null, t = 0, crab = null, thief = null, seat = false, cam = null, fig = null, figOf = null, again = 0, lost = 0, win = null, clock = 0, pauseT = 0, later = [], told = '', bobbing = false; const V = new T.Vector3(), hand = new T.Vector3();
  const O = () => G.open, model = () => O()?.game.heroModel, on = () => !!hero && !!step, done = f => { hero.story.done['dayOne.' + f] = 1; }, has = f => !!hero?.story?.done?.['dayOne.' + f], rec = () => hero?.quests?.[ID];
  const wait = (s, f) => later.push({ t: s, f }), face = (x, z) => { player.rotation.y = Math.atan2(x - P.x, z - P.z); }, look = (yaw, up = 8) => { const r = O()?.rig; r?.look(yaw, up); r?.reset(); }, view = (x, z) => look(Math.atan2(x - P.x, -(z - P.z)) / D);
  const put = (x, z, under = false) => { const far = Math.hypot(x - P.x, z - P.z) > 6 || under !== !!lift.hero.under; if (under) lift.under = true; if (far) env.travelTo(x, z); else { P.x = x; P.z = z; } G.moving = G.held = false; };
  const heroHand = (side = 'RH') => { const b = model()?.body; if (!b) return hand.set(P.x, 1, P.z); if (figOf !== b) { figOf = b; fig = createFigure(b); } return fig.point(side, hand); };
  const arms = p => { heroHand(); fig?.pose(p || {}, 8); };

  // ---------- her: where she is and how ----------
  function her(mode, at = null, facing = null, now = false) { kid.mode = mode; if (at) who.at = at; if (facing !== null) who.face = facing; if (now) { kid.root.position.set(who.at[0], 0, who.at[1]); kid.root.rotation.y = who.face; kid.root.userData.new = true; kid.snap(); } }
  const HERS = 1.86, HIS = -1.80;          // by the fire they half face each other
  const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);

  // ---------- the crabs ----------
  function make(kind, x, z) { const def = { ...ENEMIES[kind], ...enemyStats(ENEMIES[kind], 1, 'normal', 1), hp: CLAW[kind].hp, dmg: CLAW[kind].dmg, level: 1, tier: 'normal' }, e = env.local(kind, x, z, def); e.spawn = 1; e.g.scale.setScalar(1); e.staged = e.away = true; tags(e, false); return e; }
  const tags = (e, v) => { for (const o of e.g.children) if (o.isSprite) o.visible = v; }, live = e => e && !e.dead && !e.gone, free = e => { e.staged = e.away = false; tags(e, true); }, turn = (e, a) => { e.face = a; e.g.rotation.y = a; const f = foes.live.get(e); if (f) f.face = a; };
  function drop(e) { if (!e || e.dead) return; e.gone = true; e.staged = false; e.xpPaid = true; e.g.visible = false; e.g.position.x += 900; e.dead = .001; }
  const walkCrab = (e, x, z, v, dt) => { const p = e.g.position, dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz); e.mv = l > .05; if (!e.mv) return true; const s = Math.min(l, v * dt); p.x += dx / l * s; p.z += dz / l * s; return false; };

  // ---------- the light at the next place ----------
  function mark(dt) {
    const s = step && QUEST.steps[step], q = quiet() || !!lost; let at = null, up = 2.6; if (s && !film.on && !win) { if (step === 'thief') { if (live(thief)) { at = [thief.g.position.x, thief.g.position.z]; up = 1.7; } } else if (step === 'fight') at = null; else at = s.lead || (Array.isArray(s.at) ? s.at : null); if (step === 'her') up = 1.7; if (step === 'top') { at = [0, -10]; up = 0; } }
    const d = at ? Math.hypot(P.x - at[0], P.z - at[1]) : 0, high = step === 'top' ? H.foot + 17.4 - lift.base : at ? lift.raise(...at) + up : 0; star.show(at ? 'step' : null); if (at) star.update(dt, [at[0], high - LIGHTS.height, at[1]], step === 'top' ? lift.heroY > F() + 7 ? 0 : 1 : Math.min(1, Math.max(0, (d - 1.6) / 2)), q, 1, step === 'top' ? 3 : 1.5); else star.update(dt, [0, -50, 0], 0, true);
  }
  const quiet = () => !!town?.quests?.talking || film.on || menuOpen() || stage.on || !!win;
  const tell = scene => { if (told === scene && again > 0) return; told = scene; again = 1.2; town.quests.tell([{ type: 'scene', id: scene, quest: ID }]); };

  // ---------- the scenes without words ----------
  const F = () => H.foot, top = [AT.top[0], 0, AT.top[1]];
  function wake() {          // through his own eyes: the lids open twice, he looks around his room, then he stands beside his bed
    const f = F() + .05, bed = AT.bed; eyes('shut', 0); wait(.35, () => eyes('half', 1.0)); wait(1.7, () => eyes('shut', .22)); wait(2.05, () => eyes('open', .9)); sfx('wave', { volume: .3 });
    film.play([{ s: 3.4, from: [bed[0] - .55, f + 1.02, bed[1] - 1.45], at: [bed[0] + 2.9, f + 1.35, bed[1] + 3.1], atTo: [bed[0] + 1.25, f + 1.05, bed[1] + 4.6] }, { s: 1.5, from: [bed[0] - .55, f + 1.02, bed[1] - 1.45], to: [bed[0] - .1, f + 1.62, bed[1] - .5], at: [bed[0] + 1.25, f + 1.05, bed[1] + 4.6], atTo: [bed[0] + .9, f + 1.4, bed[1] + 5.2] }],
      () => { eyes('gone'); put(...AT.up, true); player.rotation.y = 0; look(180, 10); done('up'); });
  }
  function wash() {
    if (camp?.spout) camp.spout.visible = false; put(...AT.wash); face(...AT.barrel); barrel.clear = 0; barrel.on = true; barrel.splash(.5); sfx('wave', { volume: .35, pitch: 1.4 }); const E = barrel.eye, A = barrel.aim, side = [A[0] + .27, A[1], A[2]];          // side: the window takes the right part of the picture, so the barrel moves over
    film.play([{ s: 1.1, from: [E[0], E[1] + .15, E[2] + .25], to: [E[0] + .27, E[1], E[2]], at: A, atTo: side, blend: k => 1 - soft(k * 1.2) }], () => {
      cam = { from: [E[0] + .27, E[1], E[2]], at: side }; document.documentElement.classList.add('dayLooking'); wait(.5, () => { if (win) barrel.clear = .86; }); win = colorWindow({ hero, model: model(), sfx, done() { win = null; cam = null; document.documentElement.classList.remove('dayLooking'); env.save(); clearFace(); } });
    }, { skip: false, bars: false }); if (film.on) stage.start(false, true);
  }
  function clearFace() {          // he washes: rings on the water, and then it is him. Something blue is behind his shoulder. He turns around, and nothing is there
    const E = barrel.eye, A = barrel.aim, side = [A[0] + .27, A[1], A[2]], back = AT.wash, y = barrel.y + .62; barrel.splash(1); sfx('wave', { volume: .5, pitch: 1.6 }); let a = 0;
    const flap = (u, dt) => { a += dt; const r = player.rotation.y, bx = -S(r), bz = -C(r), sx = C(r), sz = -S(r), out = 1.10 - .76 * soft(u), h = 1.78 + .10 * S(a * 2.4) + .35 * (1 - soft(u)); fly.root.position.set(P.x + bx * .42 + sx * out, h, P.z + bz * .42 + sz * out); fly.root.rotation.set(1.15, r - .35 + .2 * S(a * 1.7), .25 * S(a * 3), 'YXZ'); fly.update(dt, { flap: 4.2, open: .30 }); fly.root.userData.here = true; };
    film.play([
      { s: 1.7, from: [E[0] + .27, E[1], E[2]], to: E, at: side, atTo: A, begin() { barrel.clear = 1; } },
      { s: 3.4, from: E, to: [E[0], E[1] - .14, E[2] - .05], at: A, run: (t, k, dt) => { if (t > .7) flap((t - .7) / 1.4, dt); } },
      { s: .42, even: true, from: [back[0], y + .35, back[1]], at: [back[0] + 1.6, y + .1, back[1] - 1], atTo: [back[0] + 2.2, y + .2, back[1] + 2], begin() { fly.root.userData.here = false; barrel.on = false; if (camp?.spout) camp.spout.visible = true; } },
      { s: 1.7, from: [back[0], y + .35, back[1]], at: [back[0] + 2.2, y + .2, back[1] + 2], atTo: [back[0] - .4, y - .1, back[1] + 4], blend: k => k > .72 ? soft((k - .72) / .28) : 0 },
    ], () => { fly.root.userData.here = false; barrel.on = false; if (camp?.spout) camp.spout.visible = true; player.rotation.y = 0; look(180, 8); done('face'); });
  }
  function sees() {          // from the lamp down to the beach: small at first, then as near as eyes can get
    const f = F() + 14 + 1.62, h = AT.her, y = g(...h); face(...h);
    film.play([{ s: 2.6, from: [2.6, f, -6.4], at: [6, y + 9, 60], atTo: [h[0], y, h[1]], even: false }, { s: 3.2, from: [2.6, f, -6.4], to: [h[0] - 2.8, y + 4.4, h[1] - 7.6], at: [h[0], y, h[1]], begin() { sfx('seaPull', { volume: .35 }); } }, { s: 1.3, from: [h[0] - 2.8, y + 4.4, h[1] - 7.6], to: [h[0] - 2.5, y + 4.0, h[1] - 6.9], at: [h[0], y, h[1]] }], () => { view(...h); done('seen'); });
  }
  function crabComes() {          // out of the sea and right at her
    const a = AT.crab.sea, b = AT.crab.sand, y = g(...b), h = AT.her; drop(crab); crab = make('clawCrab', ...a); turn(crab, yawTo(a, b)); put(h[0] - 1.9, h[1] - 1.7); face(...b); who.face = yawTo(h, b); her('sand'); wait(1.3, () => { her('gasp'); sfx('crabRoar', { volume: .5, pitch: 1.3 }); });
    film.play([
      { s: 2.7, hero: true, from: [h[0] - .7, y + 2.1, h[1] - 3.9], to: [h[0] - .3, y + 1.9, h[1] - 3.3], at: [b[0] - .6, y - .1, b[1] + 1.8], begin() { sfx('wave', { volume: .7 }); }, run(t, k, dt) { walkCrab(crab, ...b, 2.9, dt); } },
      { s: 1.7, from: [h[0] + 1.6, y + .55, h[1] + .6], to: [h[0] + 1.75, y + .62, h[1] + .9], at: [b[0], y + .55, b[1]], begin() { crab.g.position.set(...at3(b)); }, run(t) { const f = foes.live.get(crab); if (f && f.state === 'walk' && t > .3) { f.state = 'lift'; f.t = 0; f.long = 1.6; f.a = {}; sfx('clawLift|cardTick', { volume: .8 }); } } },
    ], () => { const f = foes.live.get(crab); if (f) { f.state = 'walk'; f.t = 0; } crab.g.position.set(...at3(b)); her('gasp', AT.wait, yawTo(AT.wait, b)); view(...AT.sword); done('crab'); });
  }
  const at3 = p => [p[0], 0, p[1]];
  function takeSword() { storyFight.begin('dayOne'); storyFight.end('dayOne'); arm(true); sfx('itemNew|pickup'); sfx('swingNew|swing', { volume: .6 }); burst(P.x, 1.2, P.z); done('sword'); if (live(crab)) { view(crab.g.position.x, crab.g.position.z); face(crab.g.position.x, crab.g.position.z); } }
  const burst = (x, y, z) => foes.W.bits.spray('wisp', x, y, z, 12, ['#fff3c4', '#ffd36b', '#ffffff'], { speed: 2.2, up: 2.4, size: .14, life: .8, pull: 1.4 });
  const arm = v => { for (const r of land.regions) if (v) delete r.noWeapons; else r.noWeapons = true; };          // his hands are empty until he has the sword (js/places/calm.js)

  // he catches a fish. His body, the pole and the fish in his arms: one move of 7.9 seconds made in Blender (acting.js). `now` is its clock, the camera cuts where it likes
  const CUT = [0, 1.12, 3.42, 5.6, 7.9], BITE = 1.10, LOOSE = 3.42, f3 = new T.Vector3(), t3 = new T.Quaternion(), spin = new T.Quaternion(), UPX = new T.Vector3(1, 0, 0);
  const floats = (pull = 0) => [AT.hook[0] + .05 * S(clock * .8), land.water + .05 + .035 * S(clock * 2.3) - pull, AT.hook[1]];
  const catchIt = LONG && createFishing({ player, heroModel: { get body() { return model()?.body; }, get modelKey() { return model()?.modelKey; } }, film, stuff, sfx, lift, ground: g, water: () => 0/* the open sea lies at height 0. land.water is the bottom of the streams */, put, turn, make: (x, z) => { drop(thief); return thief = make('fishThief', x, z); }, carry: () => carry(), spray: (...a) => foes.W.bits.spray(...a) });
  function fishing() {
    if (catchIt) { arm(false); catchIt.play(() => { pin = null; arms(null); arm(true); if (!live(thief)) { drop(thief); thief = make('fishThief', ...AT.thief); } flee(); view(thief.g.position.x, thief.g.position.z); done('fish'); }); return; }
    const f = AT.fishing, y = g(...f), c = AT.thief, fish = stuff.fish, to = [f[0] - .18, f[1] - .42]; put(...f); player.rotation.y = 0; arm(false); arms(null); fish.scale.setScalar(1.7); fish.visible = false; const heard = new Set(), once = (k, t, at, run) => { if (t >= at && !heard.has(k)) { heard.add(k); run(); } };
    const splash = (k, n) => { const w = floats(); foes.W.bits.spray('dust', w[0], w[1] - lift.base, w[2], n, ['#ffffff', '#d6f6f4', '#9fe3e0'], { speed: 1.6 * k, up: 3.2 * k, size: .34, life: .7, pull: 5 }); };
    const play = now => {
      acting.at(now); stuff.bow(...acting.pole(now)); acting.fish(now, f3, t3); f3.add(P);
      once('bite', now, BITE, () => { sfx('wave', { volume: .5, pitch: 1.7 }); splash(.5, 5); }); once('one', now, 1.95, () => sfx('swing', { volume: .35, pitch: .7 })); once('slip', now, 2.42, () => { sfx('wave', { volume: .4, pitch: 1.5 }); splash(.7, 6); }); once('two', now, 3.02, () => sfx('swing', { volume: .5, pitch: .6 }));
      once('loose', now, LOOSE, () => { sfx('wave', { volume: .9, pitch: 1.1 }); sfx('swing', { volume: .5, pitch: 1.5 }); splash(1.3, 14); }); once('got', now, acting.data?.catch ?? 4.12, () => sfx('itemNew|pickup'));
      const got = acting.data?.catch ?? 4.12, lost = acting.data?.stolen ?? 6.55;
      if (now < LOOSE) { const tug = now > BITE ? .16 + .10 * S(now * 21) + .06 * S(now * 33) : 0, w = floats(tug); w[0] += now > 1.5 ? .35 * S(now * 3.1) : 0; stuff.cast(w, now > BITE + .2 ? .05 : .55); }
      else if (now < got) {          // out of the water, past the pole, into his arms
        const u = (now - LOOSE) / (got - LOOSE), a = floats(), ay = a[1] - lift.base, away = .55 * S(u * Math.PI); fish.visible = true; fish.position.set(a[0] + (f3.x - a[0]) * u + away, ay + (f3.y - ay) * u + 5.2 * u * (1 - u), a[2] + (f3.z - a[2]) * u); fish.quaternion.copy(t3).multiply(spin.setFromAxisAngle(UPX, -(1 - u) * 5.2)); stuff.cast([fish.position.x, fish.position.y + lift.base, fish.position.z], .25, false);
      } else { stuff.cast(null); if (now < lost) { fish.visible = true; fish.position.copy(f3); fish.quaternion.copy(t3); } }
      // the crab: runs in, jumps, has it, runs
      if (now < CUT[3]) return; const e = thief; if (!e) return; const p = e.g.position, run = lost - .25, dt = now - last;
      if (now < run) { const k = (now - CUT[3]) / (run - CUT[3]); p.x = c[0] + (to[0] - .55 - c[0]) * k; p.z = c[1] + (to[1] - c[1]) * k; e.mv = true; e.hop = 0; turn(e, yawTo(c, to)); }
      else if (now < run + .5) { const u = (now - run) / .5; p.x = to[0] - .55 + .5 * S(u * Math.PI); p.z = to[1]; e.hop = .95 * S(u * Math.PI); e.mv = false; }
      else { e.hop = 0; turn(e, yawTo([p.x, p.z], AT.run[0])); walkCrab(e, ...AT.run[0], 5.2, dt); }
      if (e.hop > .01) { sandY ??= p.y; p.y = sandY + e.hop; } else if (sandY !== null) { p.y = sandY; sandY = null; }          // off the sand
      if (now >= lost) { once('stolen', now, lost, () => { sfx('hurt', { volume: .5, pitch: 1.6 }); sfx('swing', { pitch: 1.6 }); }); const k = Math.min(1, (now - lost) / .12); if (k < 1) { f3.copy(fish.position); t3.copy(fish.quaternion); carry(); fish.position.lerpVectors(f3, fish.position.clone(), k); } else carry(); }
    };
    let last = 0, sandY = null; const shot = (n, o) => ({ hero: true, s: CUT[n + 1] - CUT[n], ...o, run(t) { const now = Math.min(CUT[n] + t, CUT[4] - .001); pin = () => play(now); play(now); last = now; } }), at = (x, h, z) => [f[0] + x, y + h, f[1] + z];
    film.play([
      shot(0, { from: at(-2.9, 2.0, -2.7), to: at(-2.75, 1.95, -2.45), at: at(.35, .95, 2.4) }),
      shot(1, { from: at(-2.45, 1.2, 1.35), to: at(-1.95, 1.15, 1.10), at: at(.05, 1.12, .16), atTo: at(.05, 1.16, .05) }),
      shot(2, { from: at(2.25, 1.15, 2.75), to: at(2.0, 1.2, 2.3), at: at(.40, 1.28, -.45), atTo: at(.40, 1.36, -.45) }),
      shot(3, { from: at(-3.05, 1.45, 1.25), to: at(-2.75, 1.4, .95), at: at(.02, .98, -.40), atTo: at(.10, 1.05, -.42), begin() { drop(thief); thief = make('fishThief', ...c); turn(thief, yawTo(c, to)); sfx('cardTick', { pitch: .8 }); } }),
    ], () => { pin = null; acting.stop(); stuff.bow(); stuff.cast(null); arm(true); if (!thief) thief = make('fishThief', ...c); put(f[0] + .35, f[1] - .45); flee(); face(thief.g.position.x, thief.g.position.z); view(thief.g.position.x, thief.g.position.z); done('fish'); });
  }
  const carry = () => { if (!thief) return; const p = thief.g.position, f = stuff.fish; f.visible = true; f.position.set(p.x + S(thief.face) * .10, .58 + (thief.hop || 0) + .04 * S(clock * 17), p.z + C(thief.face) * .12); f.rotation.set(0, thief.face + Math.PI / 2, .18 * S(clock * 15)); };
  function flee() { free(thief); thief.hop = 0; stuff.fish.visible = true; for (let i = 0; i < 3; i++) thief.mdl?.play?.(thief, 0); const f = foes.live.get(thief); if (f) { f.route = AT.run; f.leg = 0; foes.W.go(f, 'flee'); } else pauseT = .01; }

  // by the fire: both sit, the picture stands still, and he doesn't turn when he talks
  function sitDown(now) {
    const go = () => { put(...AT.his); player.rotation.y = HIS; seat = true; her('knees', AT.hers, HERS, true); kid.eyes = player; stuff.fish.visible = true; cam = fireside(0); done('sat'); }; if (now) return go(); stage.dark(1, .45); wait(.6, () => { go(); stage.dark(0, .7); });
  }
  const herAtFire = (([x, z]) => ({ from: [x + 2.5, g(x, z) + 1.25, z + 2.7], at: [x + .75, g(x, z) + .98, z + .1], drift: .05 }))(AT.hers);
  const fireside = k => { const [x, z] = AT.fire, y = g(x, z); return k < 1 ? { from: [x + 2.5, y + 1.15, z + 5.5], at: [x + .3, y + 1.12, z + 1.8], drift: .08 } : { from: [x + 1.7, y + 1.05, z + 5.35], at: [x - .55, y + 1.12, z + 2.0], drift: .06 }; };
  function sleep() { stage.dark(1, 1.5); wait(2.0, () => { seat = false; cam = null; pin = null; arms(null); arm(true); posed(player, null, 5); night.set(0); stuff.fish.visible = false; if (camp?.fire) camp.fire.level = 1; put(...AT.door); player.rotation.y = 0; look(180, 8); her('stand', AT.morning, yawTo(AT.morning, AT.fire), true); kid.eyes = null; done('over'); Object.assign(rec(), { out: 'over', t: Date.now() }); step = null; me.over?.(); town.quests.refresh(true); env.save(); wait(.5, () => stage.dark(0, 1.8)); }); }

  // ---------- one step begins. first = the game was just opened here: everything has to stand as this step wants it ----------
  function enter(s, first) {
    step = s; t = 0; again = .35; told = ''; who.mute = true; who.stays = s === 'claw' || s === 'back'; who.unnamed = !from(s, 'crab'); arm(from(s, 'claw') && !from(s, 'sit')); const near = first || film.on;
    if (first) { later = []; film.stop(); pin = null; drop(crab); drop(thief); crab = thief = null; seat = false; cam = null; acting.stop(); stuff.bow(); stuff.fish.visible = false; stuff.cast(null); fly.root.userData.here = false; barrel.on = false; eyes('gone'); posed(player, null, 5); }
    const light = from(s, 'dark') ? 2 : from(s, 'sit') ? 1.7 : from(s, 'back') ? 1.45 : from(s, 'thief') ? 1 : from(s, 'fish') ? .55 : 0; night.pace = from(s, 'back') ? 14 : 22; if (first) night.set(light); else night.want = light; night.fire = from(s, 'back') ? 1 : .6;
    if (!from(s, 'crab')) her('lie', AT.her, AT.herFace, first);
    else if (s === 'crab') { her('sand', AT.her, who.face, first); crabComes(); }
    else if (!from(s, 'won')) { her('gasp', AT.wait, yawTo(AT.wait, AT.crab.sand), first); if (!live(crab)) { crab = make('clawCrab', ...AT.crab.sand); turn(crab, yawTo(AT.crab.sand, AT.wait)); } if (s === 'fight') free(crab); }
    else if (s === 'won') { const a = Math.atan2(kid.root.position.x - P.x, kid.root.position.z - P.z), r = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4].map(d => [P.x + S(a + d) * 2, P.z + C(a + d) * 2]).find(q => H.walk(...q) && H.clearAt(...q) > .4) || AT.wait; her('cheer', r, yawTo(r, [P.x, P.z]), first); kid.eyes = player; }          // she runs over to him
    else if (s === 'fish') { her('stand', AT.wait, yawTo(AT.wait, AT.rod), first); kid.eyes = player; }
    else if (s === 'thief') { her('gasp', AT.wait, null, first); wait(4, () => her('knees', AT.hers, HERS)); if (first || !live(thief)) { drop(thief); thief = make('fishThief', ...AT.run[0]); flee(); } }
    else if (s === 'back') { her('knees', AT.hers, HERS, first); kid.eyes = player; stuff.fish.visible = false; }
    else if (s === 'sit') { her('knees', AT.hers, null, first); kid.eyes = player; }
    else if (['eat', 'dark', 'promise'].includes(s)) { if (!seat) sitDown(true); if (s === 'dark') { kid.eyes = offshore; night.pace = 5; wait(1.2, () => { cam = fireside(1); who.face = .30; }); wait(3.6, () => done('dark')); } if (s === 'promise') { cam = fireside(1); who.face = .42; } }
    else if (s === 'night') { if (!seat) sitDown(true); cam = fireside(1); wait(first ? .2 : 1.1, sleep); }
    if (s === 'wake') { eyes('shut', 0); } if (s === 'claw' || s === 'arm') again = .5; if (s === 'claw') { const [x, z] = AT.wait, y = g(x, z); cam = { from: [x - .9, y + 1.5, z + 3.1], at: [x + .75, y + 1.12, z], drift: .06 }; } else if (cam && !seat && !win) cam = null; if (near) kid.root.userData.new = true;
  }
  function lose() { if (lost) return; lost = .001; stage.dark(1, .5); sfx('seaPull', { volume: .8 }); }
  function retry() { st.hp = st.maxHp; st.dead = false; if (step === 'thief') { drop(thief); thief = make('fishThief', ...AT.run[0]); put(AT.run[0][0] + 5, AT.run[0][1] + 2); flee(); view(...AT.run[0]); } else { drop(crab); crab = make('clawCrab', ...AT.crab.sand); turn(crab, yawTo(AT.crab.sand, AT.wait)); put(...AT.sword); view(...AT.crab.sand); if (step === 'fight') wait(.8, () => live(crab) && free(crab)); } stage.dark(0, .8); }

  const me = {
    who, kid, film, night, barrel, stuff, get step() { return step; }, get crab() { return crab; }, get thief() { return thief; }, get cam() { return cam; }, get window() { return win; }, still: () => seat || !!win || film.on, guests: new Map([['minnow', kid]]), quest: QUEST, scenes: SCENES,
    town(t) { town = t; }, ready: () => stuff.ready() && kid.ready() && (!catchIt || catchIt.ready()), waiting: () => !me.ready(),
    // a hero who has not been through this day yet begins it (or goes on). false = the day is over, or this is no hero of the demo
    begin(h) {
      hero = null; step = null; if (G.quickHero && !test) return false; questState(h); if (h.story.done['dayOne.over'] || h.quests[ID]?.out) { hero = h; me.rest(); return false; }
      if (!h.quests[ID]) { const s = ORDER.includes(test) ? test : 'wake'; h.quests[ID] = { step: s, out: null, t: 0, was: [s] }; if (test) for (const [k, f] of [['face', 'up'], ['top', 'face'], ['her', 'seen'], ['arm', 'crab'], ['claw', 'sword'], ['won', 'won'], ['thief', 'fish'], ['back', 'thief'], ['eat', 'sat'], ['promise', 'dark']]) if (from(s, k)) h.story.done['dayOne.' + f] = 1; }
      h.questsTracked = ID; hero = h; hero.name = DAY.name; fresh = true; return true;
    },
    rest() { arm(true); her('stand', AT.morning, yawTo(AT.morning, AT.fire), true); who.mute = true; who.unnamed = false; night.set(0); },          // after the day: she is up at the lighthouse
    // where he stands when the game opens in the middle of the day. true = somewhere else than where he was left
    put() { const h = env.hero(); if (!h || G.quickHero && !test || h.story?.done?.['dayOne.over']) return false; const s = h.quests?.[ID]?.step || (ORDER.includes(test) ? test : 'wake'); if (s === 'wake') { delete h.arrive; put(...AT.up, true); return true; } if (['eat', 'dark', 'promise', 'night'].includes(s)) { put(...AT.his); return true; } if (['crab', 'arm', 'sword', 'claw', 'fight', 'won'].includes(s)) { put(s === 'crab' ? AT.her[0] - 1.9 : AT.sword[0], s === 'crab' ? AT.her[1] - 1.7 : AT.sword[1]); return true; } if (test && test === s) { const a = { face: AT.wash, top: [2, -2], her: [8, 40], fish: [18, 52], thief: [22, 54], back: [-6, 8], sit: AT.sit }[s]; if (a) { put(...a); return true; } } return false; },
    leave() { const h = env.hero(); if (h?.quests?.[ID] && !h.quests[ID].out) delete h.quests[ID]; if (h?.questsTracked === ID) h.questsTracked = null; arm(true); storyFight.end('dayOne'); },          // he takes the boat before the day is over
    fall() { if (!on() || !['fight', 'claw', 'thief'].includes(step)) return false; st.hp = 1; lose(); return true; },
    *things() {
      if (!on() || film.on || win || quiet() || lost) return; const b = (at, text, run, far = 2.4) => ({ x: at[0], z: at[1], up: 1.25, far, first: true, text, run });
      if (step === 'face') yield b(AT.barrel, BUTTONS.face, wash, 2.5); else if (step === 'top' && lift.heroY > F() + AT.over) yield b(AT.top, BUTTONS.top, sees, 4.5); else if (step === 'sword') yield b(AT.sword, BUTTONS.sword, takeSword, 3); else if (step === 'fish') yield b(AT.rod, BUTTONS.fish, fishing, 3); else if (step === 'sit') yield b(AT.sit, BUTTONS.sit, () => sitDown(), 3.6);
    },
    update(dt) {
      clock += dt; t += dt; kid.before(); acting.before(); fig?.before(); if (pauseT && live(thief) && foes.live.get(thief)) { pauseT = 0; flee(); } barrel.update(dt); film.update(dt); stage.update(dt); for (const l of later.slice()) if ((l.t -= dt) <= 0) { later.splice(later.indexOf(l), 1); l.f(); }
      if (step === 'back') cam = town?.quests?.talking ? herAtFire : null;
      if (cam && !film.on) { const q = cam.drift ? cam.drift * S(clock * .23) : 0; views.drive(lookFrom([cam.from[0] + q, cam.from[2]], cam.from[1], [cam.at[0], cam.at[2]], cam.at[1]), 0); camOn = true; player.visible = !win; st.frozen = Math.max(st.frozen || 0, .15); st.target = null; } else if (camOn && !film.on) { camOn = false; views.drive(null); player.visible = true; }
      if (!hero || hero !== env.hero()) return; const r = rec(); if (fresh) { if (!town?.quests || !foes.ready() || !foes.W.I || !me.ready()) return; fresh = false; enter(r.step, true); } if (!step) return; if (r && !r.out && r.step !== step) enter(r.step, false); else if (r?.out) { step = null; return; }
      if (lost) { lost += dt; st.frozen = Math.max(st.frozen || 0, .2); if (lost > .9) { lost = 0; retry(); } return; }
      const talking = !!town?.quests?.talking, open = !coverUp() && !titleHolds() && G.running; if (!film.on && !win && open && step === 'wake' && t > .4 && !has('up')) { if (!bobbing) { bobbing = true; wake(); } }
      const comes = step === 'won' && t < 5 && Math.hypot(kid.root.position.x - who.at[0], kid.root.position.z - who.at[1]) > .25;
      if (TOLD.has(step) && open && !talking && !film.on && !comes && (again -= dt) < 0 && !(step === 'claw' && st.jump)) tell(QUEST.steps[step].talk);
      if (step === 'fish' && !film.on && !has('fish')) stuff.cast(floats(), .55);          // the line is out already: the pole fishes by itself
      if (step === 'her') { if (talking) { if (kid.mode === 'lie') { her('sand'); kid.eyes = player; } const l = town.quests.talk.state; if (l && l.line >= 2) who.unnamed = false; } }
      for (const e of [crab, thief]) if (live(e) && e.staged) { e.lift = e.hop || 0; e.mdl?.play?.(e, dt); }
      if (live(crab) && crab.staged && !film.on && ['arm', 'sword', 'claw'].includes(step)) { const u = clock * .55, a = AT.crab.sand, w = [a[0] - .8 + 1.7 * S(u), a[1] - 2.6 + .7 * C(u * 1.7)]; walkCrab(crab, ...w, 1.4, talking ? 0 : dt); turn(crab, yawTo([crab.g.position.x, crab.g.position.z], step === 'claw' ? [P.x, P.z] : AT.wait)); kid.eyes = step === 'claw' ? player : crab.g; }
      if (step === 'fight') { if (!live(crab)) { if (crab?.dead && !has('won')) { kid.eyes = player; done('won'); } } else { crab.xpPaid = false; kid.eyes = crab.g; const p = kid.root.position, c = crab.g.position; if (Math.hypot(p.x - c.x, p.z - c.z) < 3.4 && !fled) { fled = 2.5; const a = Math.atan2(p.x - c.x, p.z - c.z), x = p.x + S(a) * 3.5, z = Math.max(46, Math.min(57, p.z + C(a) * 3.5)); if (H.walk(x, z) && H.clearAt(x, z) > .5) who.at = [x, z]; } fled = Math.max(0, fled - dt); who.face = yawTo([p.x, p.z], [c.x, c.z]); } }
      if (step === 'thief') { if (live(thief)) carry(); else if (thief?.dead && !has('thief')) { stuff.fish.visible = false; sfx('itemNew|pickup'); burst(P.x, 1.3, P.z); done('thief'); } }
      if (seat) { const [x, z] = AT.his; P.x = x; P.z = z; player.rotation.y = HIS; const e = step === 'eat'; arms(e ? { RA: [-.10, -.30, 1], RF: [.10, .22, 1], LA: [.24, -.9, .35], LF: [-.2, -.35, .9] } : { RA: [-.14, -.74, .66], RF: [.40, -.10, .9], LA: [.14, -.74, .66], LF: [-.40, -.10, .9] }); if (e) { stuff.fish.visible = true; stuff.fish.scale.setScalar(1.25); pin = () => { const h = heroHand('RH'); stuff.fish.position.set(h.x, h.y + .10, h.z); stuff.fish.rotation.set(0, player.rotation.y + 1.2, 0); }; } else { pin = null; stuff.fish.visible = false; } if (camp?.fire) camp.fire.level = from(step, 'dark') ? .55 : 1; night.fire = from(step, 'dark') ? .62 : 1; } else stuff.fish.scale.setScalar(1.7);
      if (talking) { const s = town.quests.talk.state; kid.talking = !!s?.speaking && town.quests.book.scenes.get(s.scene)?.lines[s.n]?.who === 'minnow'; if (seat) kid.eyes = step === 'promise' && s?.scene === 'd1.promise' && s.speaking ? offshore : player; } else kid.talking = false;
    },
    frame(_, dt) { if (seat) posed(player, 'floor', dt); fig?.after(dt); acting.after(); pin?.(); if (catchIt) catchIt.frame(dt); if (hero && step === null) kid.eyes = Math.hypot(P.x - kid.root.position.x, P.z - kid.root.position.z) < 6 ? player : null; kid.after(dt); night.frame(dt); mark(dt); },
  };
  const offshore = new T.Vector3(-6, 1, 40); let camOn = false, fled = 0, fresh = false, pin = null;          // pin: what he holds goes to his hands when they have their place void camera; void V; void top; void choose;
  globalThis.tfDay = me; return me;
}
