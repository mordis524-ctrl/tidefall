// A TOWN THAT LIVES, for any land with real heights: people with a day of their own, who react to what you do (react.js) and talk about what you did (js/fame/), and the quests they tell (js/quests/world.js).
// A town is only data: js/data/town/hoist.js says who, where and when. Notes, and how to give another town people: docs/TOWNS.md.
//   const town = createTown({ env, land, H, lift, clock, data, quests: { QUESTS, SCENES }, rooms: [...], tools })
//   parts.push(town.part); live.story = town.story; in vista(): town.lens(cam) after the camera has its place, town.frame(cam, dt) at the end; in reset(): town.arrive()
//   tools (all optional): ropes (a street that is hauled up), story(hero, events) = what the land itself shows of the stories, exits: [{ at, up, far, text, zone, spot, name, when(town) }]
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js';
import { createPaths } from '../land/paths.js'; import { boxDist } from '../land/heights.js';
import { createQuests } from '../quests/world.js'; import { VIEW } from '../demo/talkView.js'; import { renderer } from '../core.js';
import { know, storyState } from '../story/facts.js';
import { fighting } from '../bellwake/calm.js'; import { menuOpen } from '../menus.js'; import { PAGE_KEYS } from '../data/controls.js';
import { STALLS } from '../data/stalls.js'; import { newOnStall } from '../smith/stallRules.js';
import { createBenches } from './benches.js'; import { createBodies } from './bodies.js'; import { SITS } from './poses.js'; import { createBubbles } from './bubbles.js'; import { createReact } from './react.js'; import { createErrands } from './errands.js'; import { between } from './clock.js'; import { SEATED, STANDING } from '../data/townMotions.js'; import { pack, roadTo } from './carry.js'; import { testPast } from './testPast.js';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function createTown({ env, land, H, lift, clock, data, quests: told, rooms = [], tools = {}, guests = null /* people whose bodies come from somewhere else: Map(id -> { root, walk, p, lean(), yaw }), and data.guests = who they are (js/evershore/dayOne/) */, sfx = env.sfx }) {
  const { scene, player, camera, st, enemies } = env, { G } = env.game, P = player.position, params = new URLSearchParams(location.search), ways = createPaths(H), places = {}, byAt = new Map(), bumps = new Map();
  let bodies = null, errands = null, quests = null, hero = null, react = null, ready = false, due = 0, wasHour = clock.hour, chase = null, kidT = 0, tick = 0, held = false, streetCall = 0, saveT = 5; const bubbles = createBubbles({ camera });

  // ---------- places: every one is moved to where feet really fit ----------
  function fits(x, z, need = .3) { return H.walk(x, z) && (H.bridgeAt?.(x, z) || H.clearAt(x, z) >= need); }
  function settle([x, z]) { if (fits(x, z)) return [x, z]; for (let r = .25; r < 3; r += .25) for (let a = 0; a < 6.28; a += .4) { const u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (fits(u, v) && Math.abs(H.heightAt(u, v) - H.heightAt(x, z)) < 1.2) return [u, v]; } return [x, z]; }
  for (const [id, p] of Object.entries(data.places)) { const q = places[id] = { ...p, id, at: p.wheel === undefined && !p.tight ? settle(p.at) : [...p.at] }; byAt.set(q.at, q); }
  // A day in plain words becomes the engine's spots: the first that fits is where they are
  const people = data.people.map(p => {
    const own = []; if (p.child) { const at = [...places['home:' + p.day[0][1].slice(5)]?.at || settle(data.kids.around[0])]; const q = { id: 'kids:' + p.id, at, kid: true }; places[q.id] = q; byAt.set(at, q); p = { ...p, free: q }; }
    for (const s of p.spots || []) own.push({ when: s.when, at: places[s.spot].at, face: places[s.spot].face });
    const day = [...p.day].sort((a, b) => a[0] - b[0]); day.forEach(([from, name], i) => { const q = name === 'kids' ? p.free : places[name]; if (!q) return console.warn('town: no place', name); own.push({ when: day.length > 1 ? { hour: [from, day[(i + 1) % day.length][0]] } : {}, at: q.at, face: q.face || 0 }); });
    const first = own.at(-1); return { ...p, at: first.at, face: first.face, spots: own, manner: p.manner, lines: p.lines || [], pack: p.look, look: { scale: (p.size || 1) * .96 }, pace: p.child ? 3 : p.pace || 1.5 };
  });
  const cast = new Map(people.map(p => [p.id, p])), placeOf = b => byAt.get(b.root.userData.stand?.at) || null, now = () => ({ zone: data.id, hour: clock.hour });
  createBodies({ scene, motions: !!data.motions, people: people.map(p => ({ ...p, look: p.pack })) }).then(b => { bodies = b; for (const m of b.list) m.root.visible = false; begin(); if (data.motions && NEW.townMotions) return createErrands({ scene, town: data.id, bodies: b, places, circles: env.circles }).then(e => { errands = e; }); }).catch(e => console.warn('town:', e.message)).finally(() => { ready = true; });

  // TOWNTALK: who talks stands big on the screen (js/talk/stage/town.js). data.bigTalk = true: every talk here; [scene ids]: only these, the rest of this land waits
  let big = null, bigBusy = !!data.bigTalk && NEW.townTalk; if (bigBusy) import('../talk/stage/town.js').then(m => { big = m.createTownTalk({ scene, renderer, people, scenes: told.SCENES, only: Array.isArray(data.bigTalk) ? data.bigTalk : null, cast: data.bigCast || {} }); if (quests) quests.big = big; }).catch(e => console.warn('big talks:', e.message)).finally(() => { bigBusy = false; });
  // ---------- whose house is he in ----------
  const inRoom = (x, z) => { for (const r of rooms) { const c = Math.cos(r.turn), n = Math.sin(r.turn), dx = x - r.at[0], dz = z - r.at[1], u = dx * c - dz * n, v = dx * n + dz * c; if (u > r.x[0] - .3 && u < r.x[1] + .3 && v > r.z[0] - .3 && v < r.z[1] + .3) return r; } return null; };
  const mine = () => lift.air != null && inRoom(P.x, P.z) && lift.air > inRoom(P.x, P.z).foot + inRoom(P.x, P.z).high - 1.2 ? null /* ROOFS: on top of the house */ : inRoom(P.x, P.z);
  const live = () => G.running && !!G.hero && !st.dead, talking = () => !!quests?.talking, quiet = () => talking() || api.hush || menuOpen() || !live() || document.documentElement.classList.contains('landFilmOn');

  // ---------- what the camera of a talk can see, and the room it has to stay in ----------
  const walls = land.solids.filter(s => !s.slim && s.w && s.top !== undefined).map(s => ({ ...s, r: Math.hypot(s.w, s.d) / 2 }));
  function clear(a, b) { const base = lift.base, l = Math.hypot(a[0] - b[0], a[2] - b[2]); for (const w of walls) { if (Math.hypot((a[0] + b[0]) / 2 - w.x, (a[2] + b[2]) / 2 - w.z) > l / 2 + w.r + 1) continue; for (let k = .06; k <= 1.12; k += .08) { const x = b[0] + (a[0] - b[0]) * k, z = b[2] + (a[2] - b[2]) * k, y = b[1] + (a[1] - b[1]) * k + base; if (y < w.top && boxDist(x, z, w) < .25) return false; } } return true; }
  // clear, and no post, tree or person in between either (js/quests/world.js: the camera of a talk)
  function seen(a, b) {
    if (!clear(a, b)) return false; const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, r0 = inRoom(P.x, P.z); if (r0) return !blocked(a, b, dx, dz, l); return H.heightAt(a[0], a[2]) < a[1] + lift.base - .3 && !blocked(a, b, dx, dz, l);
  }
  function blocked(a, b, dx, dz, l) { for (const c of env.circles) { if (c.r > 2.5) continue; const u = ((c.x - a[0]) * dx + (c.z - a[2]) * dz) / l; if (u > -c.r - .3 && u < l - c.r - .5 && Math.abs((c.x - a[0]) * dz - (c.z - a[2]) * dx) / l < c.r + .12) return true; } return false; }
  function within(p) { const r = inRoom(P.x, P.z); if (!r) return; const c = Math.cos(r.turn), n = Math.sin(r.turn), dx = p.x - r.at[0], dz = p.z - r.at[1], u = Math.max(r.x[0] + .3, Math.min(r.x[1] - .3, dx * c - dz * n)), v = Math.max(r.z[0] + .3, Math.min(r.z[1] - .3, dx * n + dz * c)); p.x = r.at[0] + u * c + v * n; p.z = r.at[1] - u * n + v * c; p.y = Math.min(p.y, r.foot + r.high - .5 - lift.base); }

  // ---------- shops ----------
  function shop(p) { const s = STALLS[p.id], b = bodies?.get(p.id); if (!s || !know(hero, s.when, now()) || s.place && (!b || placeOf(b)?.id !== s.place)) return null; return { ask: s.ask, sign: s.opens === 'trade' ? null : (s.opens === 'wares' && newOnStall(hero, p.id, now())) ? s.opens : null, open: line => import('../game/shops.js').then(m => m.openStall(p, s, line)) }; }

  // ---------- the hero of this visit ----------
  function meet(h) {
    quests?.dispose(); hero = h; storyState(h); tools.meet?.(h); hero.gold = st.gold; hero.lvl = st.lvl; if (data.arrive) h.story.done[data.arrive] ??= 1; if (G.quickHero && !h.townPast) { h.townPast = 1; testPast(h, data.id, told.QUESTS, params); } const saved = h.towns?.[data.id]; if (saved && !params.has('hour')) { clock.hour = saved.hour; clock.day = saved.day; } if (params.has('hour')) clock.hour = +params.get('hour') || 0; wasHour = clock.hour; h.mornings ??= 0;
    const some = id => bodies.get(id) || guests?.get(id); quests = createQuests({ quests: told.QUESTS, scenes: told.SCENES, people: data.guests ? [...people, ...data.guests] : people, scene, player, hero, camera, zone: data.id, sfx, toast: env.toast, banner: env.banner, view: VIEW, raise: (x, z) => lift.raise(x, z), place: (x, z) => [x, 0, z], now,
      save() { hero.gold = st.gold; env.save(); }, walkTo(x, z) { env.walkTo(x, z); }, detour: id => errands?.place(id) || null, path: (a, b, who) => !who || who === 'guide' ? null : ways.ask(who, a, b), clear, seen, within, free: (x, z) => H.walk(x, z, null, null, true) && (!!H.bridgeAt?.(x, z) || H.clearAt(x, z) > .3),
      give(r) { if (r.gold) env.gold(r.gold); if (r.xp) env.game.xp(r.xp); hero.gold = st.gold; hero.lvl = st.lvl; }, fight: async () => true,
      film: () => !!tools.still?.(), busy: () => !live() || tools.still?.() || enemies.some(e => fighting(e) && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < 14), turn(a, dt) { if (tools.still?.()) return; const d = wrap(a - player.rotation.y); player.rotation.y += d * (1 - Math.exp(-dt * 7)); },
      pause(on) { G.paused = on; G.running = !on && !!G.hero && !st.dead; if (on) { G.moving = G.held = false; env.save(); } },
      // who sits or works only turns his head. Who stands turns too, but only as far as his head needs
      faces(id, you, rest) { const b = some(id), d = wrap(you - rest); return !b || b.p.child ? you : b.fixed || Math.abs(d) < .8 ? rest : you - Math.sign(d) * .45; }, lean: id => some(id)?.lean(), gaze(id) { const b = some(id); return b ? b.root.rotation.y + b.yaw * .9 : null; },
      away: p => { const b = bodies?.get(p.id), q = b && placeOf(b), in_ = !!q?.home && Math.hypot(b.root.position.x - q.at[0], b.root.position.z - q.at[1]) < .7; if (b) { if (in_) b.root.userData.fromDoor = true; b.home = in_; } return in_; },
      shop, tells: p => p.guest ? null : react?.tells(cast.get(p.id) || p) || null, onEvent }); if (big) quests.big = big; sync();
    react = createReact({ G, st, player, town: data.id, people, bodies, bubbles, clock, lift, H, sfx, gossip: (data.gossip || []).map(g => ({ ...g, fits: h => know(h, g.when, now()) })) }); if (!data.quiet) react.meet(hero); else react.meet(hero);
    for (const b of [...bodies.list, ...(guests?.values() || [])]) quests.body(b.id, b.root, { walk: b.walk, rising: b.rising }); tools.story?.(hero, null, api);
  }
  // facts that a step or an ending leaves behind, whatever way he got there
  function sync() { for (const q of told.QUESTS) { const r = hero.quests[q.id]; if (!r) continue; for (const s of r.was || []) for (const f of [].concat(q.steps[s]?.fact || [])) hero.story.done[f] = 1; if (r.out && q.end[r.out]?.fact) hero.story.done[q.end[r.out].fact] = 1; } }
  function onEvent(e) { if (e.type === 'scene') { G.moving = G.held = false; bubbles.hush(); } if (e.type === 'begin' || e.type === 'end') react?.hold(8);          // the big words of a story first
    if (e.type === 'step' || e.type === 'end') { sync(); setTimeout(() => react?.gather(), 0); } tools.story?.(hero, e, api); }
  function begin() { if (bodies && G.hero && G.hero !== hero) meet(G.hero); }

  // ---------- children: they play on the market, and run after somebody they've heard of ----------
  function kids(dt) {
    const K = data.kids; if (!K) return; const crew = K.ids.map(id => bodies.get(id)).filter(b => b && b.root.visible && placeOf(b)?.kid); if (!crew.length) return; kidT += dt; const lead = crew[0].root.position, d = Math.hypot(lead.x - P.x, lead.z - P.z), out = !inRoom(P.x, P.z);
    if (!chase && react.level > 0 && !react.cold && out && d < 15 && kidT > 18 && !quiet()) { chase = { t: 40 + 20 * Math.random(), still: 0, x: P.x, z: P.z }; react.speak(crew[0], ['Wait up!', 'Where are you going? Can we come?', 'There they are! Go, go, go!'][Math.floor(kidT) % 3], { loud: true }); } if (chase && ((chase.t -= dt) < 0 || !out || d > 26)) { chase = null; kidT = 0; }
    crew.forEach((b, i) => {
      const at = placeOf(b).at, p = cast.get(b.id); let x, z; if (chase) { const moved = Math.hypot(P.x - chase.x, P.z - chase.z); if (!i) { chase.still = moved < .02 ? chase.still + dt : 0; chase.x = P.x; chase.z = P.z; } const a = player.rotation.y + Math.PI + (i - 1) * .75 + (chase.still > 3 ? clock.hour * 2 : 0), r = 2 + .35 * i; x = P.x + Math.sin(a) * r; z = P.z + Math.cos(a) * r; p.pace = 5.6 - i * .5; b.pose(chase.still > 2.5 && i < 2 ? 'fight' : ''); if (chase.still > 2.5) b.look(i < 2 ? crew[1 - i]?.root.position.x ?? P.x : P.x, i < 2 ? crew[1 - i]?.root.position.z ?? P.z : P.z); if (lift.air != null && !b.up && Math.random() < .08) b.hop(); }
      else { const c = K.around[Math.floor(clock.hour / 1.6) % K.around.length], run = Math.sin(clock.hour * 9) > -.3, a = kidT * (run ? .95 : .05) + i * 2.1, r = run ? 2.5 : 1.1; x = c[0] + Math.sin(a) * r; z = c[1] + Math.cos(a) * r; p.pace = run ? 3.1 - i * .2 : 1.6; b.pose(run || i > 1 ? '' : 'fight'); if (!run && Math.random() < dt * .4) b.hop(2.6); }
      if (fits(x, z, .2)) { at[0] = x; at[1] = z; }
    });
  }
  // ---------- the street that is hauled up at night: the crew walks the wheel around ----------
  function street(dt) {
    const S = data.street, R = tools.ropes; if (!S || !R) return; const up = between(clock.hour, S.up, S.down) && !held; if (up !== street.want) { const first = street.want === undefined; street.want = up; R.set(up ? 1 : 0, first); if (!first) streetCall = 1; }
    if (streetCall && !quiet() && react.react(up ? 'street' : 'streetDown', { sure: true, loud: true })) streetCall = 0; const w = R.wheel.position, a = R.wheel.rotation.y; for (const q of Object.values(places)) if (q.wheel !== undefined) { const b = a + q.wheel * Math.PI / 2 + (R.grip == null ? Math.PI / 4 : street.want ? Math.PI / 2 - R.grip[0] : R.grip[1]) /* PIECES: right behind a handle, on the side he pushes from */; q.at[0] = w.x + Math.sin(b) * 2.15; q.at[1] = w.z + Math.cos(b) * 2.15; }
  }

  // ---------- everybody, once a frame ----------
  function dress(dt) {
    const here = mine(), near = []; for (const b of bodies.list) {
      const q = placeOf(b), p = b.root.position, d = Math.hypot(p.x - P.x, p.z - P.z), room = inRoom(p.x, p.z); if (!b.home && b.root.visible && d < 78) near.push({ b, d: d + (room && !here ? 24 : 0), room }); else b.show(false);
      const there = q && Math.hypot(p.x - q.at[0], p.z - q.at[1]) < .3; if (!q?.kid) { const work = there && !(api.sober && ['dance', 'play'].includes(q.pose)) && q.pose || ''; b.spot = there ? q.id : ''; b.fixed = !!there && !!(work || q.seat || q.shift); b.pose(q?.wheel !== undefined && tools.ropes?.moving ? 'push' : talking() && quests.focusOn === b.id ? SEATED[work] || STANDING[work]?.keeps ? work : SITS.has(work) ? 'sit' : '' /* he puts down what he does, but stays where he sits */ : work); b.seat(there && q.seat ? [q.seat[0] - p.x, q.seat[1] - p.z] : null, q?.y || 0, !!q?.shift, q?.swing); }
      if (b.home && !b.root.userData.leaving) b.root.userData.fromDoor = true; else if (b.root.visible && b.walking) b.root.userData.fromDoor = false;
      let c = bumps.get(b.id); if (!c) { bumps.set(b.id, c = { x: 0, z: 9999, r: .34 }); env.circles.push(c); } const on = b.root.visible && !b.walking && !b.home && !b.p.child && Math.abs(H.heightAt(p.x, p.z) - lift.heroY) < 2.5; c.x = on ? p.x : 0; c.z = on ? p.z : 9999; c.r = here ? .22 : .34;
    }
    near.sort((a, b) => a.d - b.d).forEach((n, i) => n.b.show(i < 16 && (here ? n.room === here /* the land outside is dark then: whoever is out there floated in the black (the owner, Dec 28). Hidden people aren't moved either */ : !n.room || n.d < 40)));
  }
  const inside = mine, benches = data.sits && NEW.benchSit ? createBenches({ env, clock, H, places, people: () => bodies?.list || [], talking }) : null;          // BENCHES
  const part = {
    ready: () => ready, waiting: () => !ready || bigBusy || !!big && big.waiting(),
    update(dt) { due += dt; benches?.update(dt); if (hero) { hero.gold = st.gold; hero.lvl = st.lvl; } },
    *things() {
      if (!quests || talking() || benches?.on) return; for (const s of data.sits || []) if (!clock.flying && !clock.held) { const night = clock.hour >= 19 || clock.hour < 6.5; yield { x: s.at[0], z: s.at[1], up: .9, far: 2, text: night ? 'Sit until morning' : 'Sit until evening', run() { const wait = () => { clock.skip(night ? 7.2 : 19.4); env.toast('You sit down. The hours go by.'); }; benches ? benches.sit(s.at, wait) : wait(); } }; }
      for (const e of tools.exits || []) if (!e.when || e.when(api)) yield { x: e.at[0], z: e.at[1], up: e.up ?? 1.4, far: e.far || 3, first: e.first, text: e.text, run: () => leave(e) }; if (tools.things) yield* tools.things(api);
    },
  };
  function leave(e) { react?.note(); keep(); env.save(); if (!G.quickHero) { import('../game/index.js').then(m => m.travel.road(e.zone, e.spot)); return; } if (G.quickHero) pack(hero); env.game.G.travel?.walkOut?.(e.name, roadTo(e.zone, e.spot, G.quickHero)) ?? import('../game/index.js').then(m => m.travel.walkOut(e.name, roadTo(e.zone, e.spot, G.quickHero))); }
  function keep() { (hero.towns ??= {})[data.id] = { hour: +clock.hour.toFixed(2), day: clock.day }; }

  addEventListener('keydown', e => { const page = PAGE_KEYS[e.code]; if (!page || page === 'guilds' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !quests || quests.talking || !live() || menuOpen() || e.target.closest?.('input,textarea,[contenteditable]') || document.querySelector('dialog[open],#inv.open')) return; e.preventDefault(); quests.openJournal(page); });
  const api = {
    part, clock, places, benches, react: () => react, bubbles, get quests() { return quests; }, get bodies() { return bodies; }, get errands() { return errands; }, get hero() { return hero; }, inside, ways, leave, get held() { return held; }, sober: false /* nobody dances or plays tonight (js/tessSword/forge.js) */, hush: false,          // hush: a story wants no small talk right now
    hold(from, until) { held = from !== null; clock.hold(from, until); },
    story: { get quests() { return quests; }, get talking() { return talking(); } },
    clickAt: (p, e) => !!quests && quests.clickAt({ x: p.x, z: p.z, sx: e?.clientX, sy: e?.clientY }),
    lens(cam) { const { x, z } = cam.position; if (quests && G.hero === hero) quests.camera(cam); const p = cam.position; if (G.open) G.open.talkEye = p.x !== x || p.z !== z ? { x: p.x, y: p.y + lift.base, z: p.z } : null; },
    frame(cam, dt) {
      begin(); if (!quests) return; cam.updateMatrixWorld(); ways.update(); if (talking()) { if (enemies.some(e => fighting(e) && !e.staged && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < 24)) st.invuln = Math.max(st.invuln || 0, .3); G.moving = G.held = false; } const step = Math.min(.1, due); due = 0;
      if (step) { if (wasHour < 6 && clock.hour >= 6 && clock.hour < 12) hero.mornings = (hero.mornings || 0) + 1; wasHour = clock.hour; street(step); kids(step); if ((saveT -= step) < 0) { saveT = 5; keep(); } }
      quests.update(step); big?.update(step || Math.min(dt, .05), quests.talking ? quests.talk.state : null, quests.talk, G.open?.game.heroModel?.body || null); dress(step); const s = quests.talk.state, who = talking() && s ? quests.book.scenes.get(s.scene)?.lines : null, sp = who && s.speaking ? who[s.n]?.who : null; for (const b of bodies.list) if (talking()) { b.say(b.id === sp && !big?.on /* while the big ones talk the small ones just stand there */); if (b.id === quests.focusOn || who?.some(l => l.who === b.id) && Math.hypot(b.root.position.x - P.x, b.root.position.z - P.z) < 9) b.look(P.x, P.z, .4); }
      react.update(step, quiet(), !!inside()); bodies.update(step || (G.paused ? 0 : Math.min(dt, .05)), P); errands?.update(step, { P, quiet: quiet() || !!chase || clock.flying, sees: q => { const h = mine(); return !h || inRoom(...q.at) === h; }, talksTo: talking() ? quests.focusOn : null }); bubbles.update(step, quiet()); if ((tick -= step) < 0) { tick = .5; tools.story?.(hero, { type: 'tick' }, api); }
      if (G.open?.game.stage?.on) for (const b of bodies.list) b.root.visible = false;          // the Bag shows the hero on a stage of his own: nobody of the town stands on it
    },
    plain: () => [], arrive() { chase = null; benches?.stop(); if (bodies && hero) quests.refresh?.(); }, fast(id) { const b = bodies.get(id), q = placeOf(b); if (q) { b.root.position.x = q.at[0]; b.root.position.z = q.at[1]; } },
  };
  return api;
}
