// DAY ONE ON NOLAN'S ISLAND (switch `threeDays`), the director. Notes: docs/NORTHLAND.md "Step 3". No acted films (the owner, Dec 31): people talk in the normal game, enemies simply come, and it cuts to black from one place to the next.
// Words, steps and places: js/data/dayOne/story.js. The quest rules (js/quests/) say which step it is and save it; this file sets the island up for that step, so closing the browser anywhere starts the same step again (REWIND: or the one before).
// A line of a talk may have a `cue` with its seconds: the window steps back, CUES below has the picture for itself, then the words come (js/talk/window.js). Everybody's moves are recorded ones (moves.js for Nolan, minnow.js for her).
//   morning.js bed, barrel, colors · barrel.js the water · blue.js the butterfly · things.js wreck, boards, fishing line, fish, logs · crabs.js how the two crabs think · shore.js the crabs along the water · signs.js · mouth.js · night.js the light · film.js cameras
// A test: ?play&zone=homeIsland&lvl=1&evershore&day=<step> begins at that step with a hero who is never saved.
import * as T from 'three';
import { camera } from '../../core.js'; import { ENEMIES } from '../../data/enemies.js'; import { enemyStats } from '../../scaling.js';
import { AT, BUTTONS, DAY, MINNOW, QUEST, SCENES, TOLD } from '../../data/dayOne/story.js'; import { CLAW } from '../../data/dayOne/crabs.js'; import { MINNOW_SEAT } from '../../data/minnowLook.js';
import { questState } from '../../quests/rules.js'; import { personLight } from '../../quests/lights.js'; import { LIGHTS } from '../../data/questLook.js';
import { storyFight } from '../../places/calm.js'; import { faceOf } from '../../looks/face.js';
import { up as coverUp } from '../../ui/loading.js'; import { holds as titleHolds } from '../../zoneTitle/zoneTitle.js'; import { menuOpen } from '../../menus.js';
import { createStage, lookFrom } from '../../land/newvale/raid/stage.js';
import { createBarrel } from './barrel.js'; import { createMinnow } from './minnow.js'; import { createThings } from './things.js'; import { createFilm } from './film.js'; import { createNight } from './night.js'; import { createFigure } from './figure.js';
import { createMoves } from './moves.js'; import { createGrip } from './grip.js'; import { FISH } from './things.js'; import { LIGHT } from '../../data/land/northland/shape.js'; import { UP } from '../../data/land/northland/tower.js'; import { createMouth } from './mouth.js'; import { createBlue } from './blue.js'; import { createMorning } from './morning.js'; import { createShore } from './shore.js'; import { createSigns } from './signs.js'; import { NEW } from '../../data/newLooks.js';
const { createBig, bigCues, bigScenes } = NEW.bigTalk ? await import('./big.js') : {};          // BIGTALK: big people on the screen while they talk. The talks as the owner saw them on Jan 1, 2027: &old=bigTalk

const S = Math.sin, C = Math.cos, D = Math.PI / 180, ID = DAY.id, ORDER = Object.keys(QUEST.steps), from = (s, x) => ORDER.indexOf(s) >= ORDER.indexOf(x), soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const HIS = { 'd1.look.0': 'happy', 'd1.look.1': 'surprised', 'd1.look.2': 'surprised', 'd1.meet.0': 'worried', 'd1.meet.5': 'happy', 'd1.meet.6': 'happy', 'd1.meet.7': 'worried', 'd1.crab.0': 'worried', 'd1.crab.1': 'worried', 'd1.won.2': 'worried', 'd1.bite.0': 'happy', 'd1.big.0': 'happy', 'd1.big.1': 'surprised', 'd1.stare.0': 'worried', 'd1.stare.1': 'worried', 'd1.stare.2': 'worried', 'd1.eat.2': 'happy', 'd1.promise.0': 'worried', 'd1.yes.1': 'happy', 'd1.try.1': 'happy' };          // how his face is at each line, else calm
const REWIND = { rise: 'wake', go: 'wake', look: 'top', crab: 'her', bite: 'line', big: 'pull', stare: 'thief', sleep: 'night' }, FLAG = { rise: 'face', top: 'top', sword: 'sword', fight: 'won', line: 'line', pull: 'fish', thief: 'caught' };          // opened again in the middle of something: a little before it. The fact a step waits for
const SEAT = .42, KNEE = 2.35;          // how high the seat is his sitting was made for; the second of KneelDown in which he is down on one knee
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../../css/dayOne.css', import.meta.url).href; document.head.append(css);
export const dayQuest = QUEST, dayScenes = bigScenes || SCENES;

export function createDayOne({ env, land, H, lift, root, views, air, sea, foes, camp = null }) {
  const { scene, player, st, sfx, game } = env, G = game.G, P = player.position, params = new URLSearchParams(location.search), test = params.get('day'), g = (x, z) => H.groundAt(x, z), F = () => H.foot;
  const fireAt = [AT.fire[0], g(...AT.fire) + .95, AT.fire[1]], stage = createStage({ env, views }), film = createFilm({ stage, player }), kid = createMinnow({ scene }), stuff = createThings({ root, H }), night = createNight({ scene, air, sea, root, fireAt }), barrel = createBarrel({ root, H }), star = personLight(root), blue = createBlue({ scene }), mouth = createMouth(), signs = createSigns(), big = createBig?.({ scene, mouth }) || null;
  const O = () => G.open, model = () => O()?.game.heroModel, him = createMoves({ url: new URL('../../../assets/films/motions/nolan.glb', import.meta.url).href, body: () => model()?.body });
  const who = { ...MINNOW, at: [...AT.her], face: AT.herFace, mute: true, unnamed: true }; kid.root.position.set(AT.her[0], 0, AT.her[1]); kid.root.rotation.y = AT.herFace; scene.add(stuff.fish, stuff.mine, stuff.hers); stuff.fish.userData.eye = .1; stuff.rod.userData.eye = 1.2;
  let town = null, hero = null, step = null, t = 0, crab = null, thief = null, cam = null, held = null, fig = null, figOf = null, face = null, grip = null, way = 0, hangs = null, meal = false, faced = null, pulls = 0, leans = 0, again = 0, lost = 0, clock = 0, later = [], told = '', cueKey = '', black = 0, camOn = false, fled = 0, fresh = false, limbs = null, wave = 0, waveS = 0, landed = 0, gathered = false, run = 0;
  const V = new T.Vector3(), B = new T.Vector3(), eyeSea = new T.Vector3(), eye3 = new T.Vector3(), none = { kid: null };
  const done = f => { if (hero) hero.story.done['dayOne.' + f] = 1; }, has = f => !!hero?.story?.done?.['dayOne.' + f], rec = () => hero?.quests?.[ID], wait = (s, f) => later.push({ t: s, f });
  const turnCam = (yaw, up = 8) => { const r = O()?.rig; r?.look(yaw, up); r?.reset(); }, view = (x, z, up) => turnCam(Math.atan2(x - P.x, -(z - P.z)) / D, up), faceTo = (x, z) => { player.rotation.y = Math.atan2(x - P.x, z - P.z); };
  const put = (x, z, under = false) => { const far = Math.hypot(x - P.x, z - P.z) > 6 || under !== !!lift.hero.under; if (under) lift.under = true; if (far) env.travelTo(x, z); else { P.x = x; P.z = z; } G.moving = G.held = false; };
  const arm = v => { for (const r of land.regions) if (v) delete r.noWeapons; else r.noWeapons = true; };          // his hands are empty until he has the sword (js/places/calm.js)
  const figure = () => { const b = model()?.body; if (!b) return null; if (figOf !== b) { figOf = b; fig = createFigure(b); face = faceOf(b); grip = createGrip(b); } return fig; }, bone = (k, out = V) => figure() ? fig.point(k, out) : out.set(P.x, 1.4, P.z);

  // ---------- a picture of our own: shot(from, at, { to, atTo, s }) in meters, heights over the sand there. null = the game's camera ----------
  const up3 = (p, y) => p && [p[0], y + p[1], p[2]];
  function shot(a, b, { to = null, atTo = null, s = 1, base = null, drift = .05 } = {}) { const y = base ?? g(b[0], b[2]); cam = { from: up3(a, y), at: up3(b, y), to: up3(to, y), atTo: up3(atTo, y), s, t: 0, drift }; }
  const mix = (a, b, k) => b ? a.map((v, i) => v + (b[i] - v) * k) : a;
  // he stays where the scene needs him, and looks where it says
  const hold = (x, z, face, snap = true) => { if (snap) { put(x, z); player.rotation.y = face; } held = { x, z, face, sx: P.x, sz: P.z, t: 0, s: snap ? 0 : .7 }; }, free = () => { held = null; }, stand = (s = .5) => { him.stop(s); limbs = null; };
  function her(mode, at = null, facing = null, now = false) { kid.mode = mode; if (at) who.at = at.slice(0, 2); if (facing !== null) who.face = facing; if (now) { const [x, z] = who.at, e = .7, a = who.face, N = V.set(g(x - e, z) - g(x + e, z), 2 * e, g(x, z - e) - g(x, z + e)).normalize(); (kid.tilt ??= new T.Quaternion()).setFromUnitVectors(eye3.set(0, 1, 0), B.set(N.x * C(a) - N.z * S(a), N.y, N.x * S(a) + N.z * C(a))); kid.ground = (u, w) => g(u, w) - g(x, z); kid.root.position.set(who.at[0], 0, who.at[1]); kid.root.rotation.y = faced = who.face; kid.root.userData.new = true; kid.snap(); } }
  const herTo = (at, face) => her('stand', at, face, true);

  // ---------- Blue's places ----------
  const shoulder = (who, side = 'LA') => () => (who === 'kid' ? kid.bone(side, B) : bone(side, B)).add(V.set(0, .085, 0)), onHim = () => blue.go(shoulder('him'), { sit: () => player.rotation.y }), onHer = snap => blue.go(shoulder('kid', 'RA'), { sit: () => kid.root.rotation.y + .4, snap });
  // a place in the air, true heights, as the scene counts it
  const air3 = (x, y, z, out = B) => out.set(x, y - g(x, z), z);
  // a flight that is drawn: from place to place in s seconds, a little wavy, then `then`
  const fly = (pts, s, then = null, more = {}) => { let u = 0, last = clock, over = false; blue.go(() => { u += Math.max(0, clock - last) / s; last = clock; const k = soft(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i, a = pts[i], b = pts[i + 1], w = .16 * S(Math.min(1, u) * Math.PI); if (u >= 1 && !over) { over = true; if (then) wait(.001, then); } return air3(a[0] + (b[0] - a[0]) * f + w * S(clock * 7), a[1] + (b[1] - a[1]) * f + w * C(clock * 9), a[2] + (b[2] - a[2]) * f); }, { rail: true, tail: true, ...more }); };
  // he shows the way up to the lamp: always a few steps ahead on the stair, and he waits there
  const WAY = (() => { const L = [[...AT.wash], [0, -2.6], [-1.3, -3.6]]; for (let a = UP.from - 2; a >= UP.to; a -= 6) L.push([LIGHT[0] + S(a * D) * 5.35, LIGHT[1] + C(a * D) * 5.35]); L.push([...AT.top]); return L; })(), LONG = WAY.reduce((A, p, i) => [...A, i ? A[i - 1] + Math.hypot(p[0] - WAY[i - 1][0], p[1] - WAY[i - 1][1]) : 0], []);
  const along = m => { let i = 1; while (i < WAY.length - 1 && LONG[i] < m) i++; const k = Math.min(1, Math.max(0, (m - LONG[i - 1]) / (LONG[i] - LONG[i - 1]))); return [WAY[i - 1][0] + (WAY[i][0] - WAY[i - 1][0]) * k, WAY[i - 1][1] + (WAY[i][1] - WAY[i - 1][1]) * k]; };
  const leads = () => { way = 0; let b = 2, last = clock; blue.go(() => { const dt = Math.max(0, clock - last); last = clock; let best = 1e9, m = way; for (let u = Math.max(0, way - 3); u <= Math.min(LONG.at(-1), way + 4); u += .25) { const q = along(u), d = Math.hypot(q[0] - P.x, q[1] - P.z); if (d < best) { best = d; m = u; } } if (best < 3.5) way = m; b += Math.max(-5 * dt, Math.min(10 * dt, Math.min(LONG.at(-1), way + 4.2) - b)); const q = along(b); return B.set(q[0], 1.75, q[1]); }, { speed: 13, tail: true }); };
  const beside = snap => blue.go(() => { const a = player.rotation.y; return B.set(P.x - S(a) * .25 + C(a) * .75, 1.85 + Math.max(0, lift.heroY - g(P.x, P.z)) * (lift.air != null ? 1 : 0), P.z - C(a) * .25 - S(a) * .75); }, { snap, speed: 7.5 }), above = () => blue.go(() => B.set(AT.her[0], 9, AT.her[1] - 2), { wide: 4, speed: 8 });

  // ---------- the crabs ----------
  function make(kind, x, z) { const def = { ...ENEMIES[kind], ...enemyStats(ENEMIES[kind], 1, 'normal', 1), hp: CLAW[kind].hp, dmg: CLAW[kind].dmg, level: kind === 'fishThief' ? 0 : 1 /* nobody fights it: no number over it */, tier: 'normal' }, e = env.local(kind, x, z, def); e.spawn = 1; e.g.scale.setScalar(1); e.staged = e.away = true; e.g.userData.eye = kind === 'clawCrab' ? .7 : .3; tags(e, false); return e; }
  const tags = (e, v) => { for (const o of e.g.children) if (o.isSprite) o.visible = v; }, live = e => e && !e.dead && !e.gone, loose = e => { e.staged = e.away = false; tags(e, true); }, turn = (e, a) => { e.face = a; e.g.rotation.y = a; const f = foes.live.get(e); if (f) f.face = a; }, at2 = e => [e.g.position.x, e.g.position.z];
  function drop(e) { if (!e || e.dead) return; e.gone = true; e.staged = false; e.xpPaid = true; e.g.visible = false; e.g.position.x += 900; e.dead = .001; }
  const wrap = a => Math.atan2(S(a), C(a)), walkCrab = (e, x, z, v, dt) => { const p = e.g.position, dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz); e.mv = l > .05; if (!e.mv) return true; const s = Math.min(l, v * dt); p.x += dx / l * s; p.z += dz / l * s; return false; }, turnCrab = (e, a, k) => turn(e, e.g.rotation.y + wrap(a - e.g.rotation.y) * k);
  const shore = createShore({ root, H, make, drop, turn });

  // ---------- the light at the next place ----------
  const quiet = () => !!town?.quests?.talking || film.on || menuOpen() || stage.on || !!morning.window || black > 0 || !!held;
  function mark(dt) {
    const s = step && QUEST.steps[step], q = quiet() || !!lost; let at = null, up = 2.6; if (s && !film.on && !s.talk || step === 'her') { if (step === 'thief') { if (live(thief)) { at = at2(thief); up = 1.7; } } else if (step !== 'fight' && step !== 'rise') at = s.lead || (Array.isArray(s.at) ? s.at : null); if (step === 'her') up = 1.9; if (step === 'top') { at = [0, -10]; up = 0; } }
    const d = at ? Math.hypot(P.x - at[0], P.z - at[1]) : 0, high = step === 'top' ? F() + 17.4 - lift.base : at ? lift.raise(...at) + up : 0; star.show(at ? 'step' : null); if (at) star.update(dt, [at[0], high - LIGHTS.height, at[1]], step === 'top' ? lift.heroY > F() + 7 ? 0 : 1 : Math.min(1, Math.max(0, (d - 1.6) / 2)), q, 1, step === 'top' ? 3 : 1.5); else star.update(dt, [0, -50, 0], 0, true);
  }
  const tell = s => { if (told === s && again > -8) return; told = s; again = 1.2; town.quests.tell([{ type: 'scene', id: s, quest: ID }]); };
  // black, and everybody is somewhere else when it lifts
  function cut(there, hold = .9, first = false) { black = first ? .35 + hold : .55 + hold; stage.dark(1, first ? 0 : .5); wait(first ? .05 : .55, () => { there(); wait(hold, () => stage.dark(0, .8)); }); again = black + .5; }
  const morning = createMorning({ H, lift, root, scene, film, stage, barrel, blue, camp, put, look: turnCam, player, hero: () => hero, model, sfx, save: () => env.save(), wait, houses: land.houses, hold(c) { cam = c ? { from: c.from, at: c.at, s: 1, t: 0, drift: 0, bare: c.bare !== false } : null; } });

  // ---------- by the fire ----------
  const fireY = g(...AT.stands), fireCam = (a, b, o) => shot(a, b, { base: fireY, ...o }), WAKES = [[-4.55, .62, 2.55], [-5.95, .22, .85]], TWO = [[-3.7, 1.28, 2.15], [-6.75, .93, -.16]], HERS = [[-5.35, 1.1, 1.75], [-7.1, .96, .48]], OUT = [[-8.0, 1.75, -1.3], [-5.3, .75, 4]];
  function atFire(part) {          // morning | dusk | supper | night. They sit beside the fire and look out to sea
    const [hx, hz, hf] = AT.hers, [nx, nz, nf] = AT.his; arm(false); blue.go(null); drop(crab); drop(thief); shore.clear(); limbs = null; empty(); stuff.fish.visible = false; kid.shut = null; kid.folded = false; stuff.seat(0, [hx, hz], hf, .02, MINNOW_SEAT); stuff.seat(1, [nx, nz], nf, .02, SEAT); { const q = stuff.logs[0].position, y = q.y - g(hx, hz); kid.log = [[q.x - C(hf) * .62, y, q.z + S(hf) * .62], [q.x + C(hf) * .62, y, q.z - S(hf) * .62], .215]; } kid.mood = ''; kid.eyes = null; kid.eyeY = 1.62; signs.show(null); him.off();
    if (part === 'morning') { night.set(0); herAt('sit', [hx, hz], hf); hold(...AT.stands, yawTo(AT.stands, AT.hers)); blue.go(shoulder('him'), { sit: () => player.rotation.y, snap: true }); kid.eyes = player; fireCam([-3.3, 1.45, 2.0], [-6.5, 1.05, -.3]); }
    if (part === 'dusk') { night.set(1); herAt('lie', AT.lies, AT.lies[2]); hold(...AT.stands, yawTo(AT.stands, AT.lies)); fireCam(...WAKES); }
    if (part === 'supper') { night.set(2); herAt('sit', [hx, hz], hf); kid.eyes = player; kid.eyeY = 1.2; hold(nx, nz, nf); him.play('SitIdle', { loop: true, fade: .01 }); fireCam(...TWO); supper(part === 'supper'); }
    if (part === 'night') { night.set(2); herAt('sit', [hx, hz], hf); kid.eyes = eyeSea; hold(...AT.sleeps); him.play('Sleep', { from: 9, pace: .25, loop: true, fade: .01 }); fireCam(...TWO); }
    if (camp?.fire) camp.fire.level = part === 'night' ? .55 : 1; night.fire = part === 'night' ? .6 : 1; glow(part === 'morning' ? 0 : 1); G.open?.rig?.reset?.();
  }
  // supper: each half of the fish on a stick. His is in his hand, hers stands by the fire
  const bodyAt = (x, y, z, out) => { const a = player.rotation.y; return out.set(P.x + x * C(a) + z * S(a), y, P.z - x * S(a) + z * C(a)); }, bodyWay = (x, y, z, out) => { const a = player.rotation.y; return out.set(x * C(a) + z * S(a), y, -x * S(a) + z * C(a)); }, goalOf = () => ({ at: new T.Vector3(), axis: new T.Vector3(), palm: new T.Vector3() });
  const mealGoal = goalOf(), give = { at: [-.30, .86, .36], axis: [.05, 1, .20] }, toFor = [-.42, .98, .44], toWay = [-.42, .86, .22]; let offers = 0, offer = 0;
  const holdMeal = () => { const k = soft(offer), m = (a, b) => a.map((v, i) => v + (b[i] - v) * k); bodyAt(...m(give.at, toFor), mealGoal.at); bodyWay(...m(give.axis, toWay), mealGoal.axis); bodyWay(.75, 0, .55, mealGoal.palm); return mealGoal; };
  function supper(on) { meal = on; offers = offer = 0; stuff.mine.visible = stuff.hers.visible = on; if (!on) return; figure(); grip?.hold('Right', holdMeal); grip?.snap(); const o = stuff.hers, x = AT.stick[0], z = AT.stick[1]; o.position.set(x, .02, z); o.rotation.set(-Math.PI / 2 + .42, 0, 0, 'YXZ'); o.rotation.y = yawTo(AT.fire, AT.stick); }
  // his hands are empty again, and nothing hangs from them
  function empty() { grip?.off(); hangs = null; meal = false; stuff.mine.visible = stuff.hers.visible = false; stuff.caught.line(null); stuff.caught.beat(0, 0); }
  // what the fire throws on their faces: its light stands a little in front of them while they are in a picture of ours
  const glow = on => { night.dim = on ? .22 : 1; if (on) night.lamp.position.set(-5.9, fireY + 1.15, .55); else night.lamp.position.set(...night.home); };
  const herAt = (mode, at, face) => her(mode, at, face, true);

  // ---------- what happens before a line. s = its seconds ----------
  const beachY = g(...AT.her), onBeach = (a, b, o) => shot(a, b, { base: beachY, ...o }), R = AT.stare, last = AT.run.at(-1), rowY = g(...R.him), byRow = (a, b, o) => shot(a, b, { base: rowY, ...o });
  const CUES = {
    beach() { const f = F() + 14 + 1.62, h = AT.her; cam = { from: [2.6, f, -6.4], at: [-4, g(0, 56) + 6, 50], to: [2.9, f - 3.5, 8], atTo: [2, g(0, 56) + .5, 55], s: 3.2, t: 0, drift: .04 }; held = { x: P.x, z: P.z, face: yawTo([P.x, P.z], h), sx: P.x, sz: P.z, t: 0, s: 0 }; sfx('seaPull', { volume: .35 }); },
    // he is off, and Nolan calls after him. Then the picture goes along with him, down to the beach
    takesOff() { const f = F() + 14, n = [P.x, P.z]; held = { x: P.x, z: P.z, face: yawTo(n, AT.her), sx: P.x, sz: P.z, t: 0, s: 0 }; cam = { from: [n[0] - .55, f + 1.70, n[1] + 2.45], at: [n[0] + .05, f + 1.22, n[1]], to: [n[0] - .5, f + 1.74, n[1] + 2.65], atTo: [n[0] + .05, f + 1.28, n[1] + .1], s: 1.6, t: 0, drift: .02 }; blue.go(shoulder('him', 'LA'), { sit: () => player.rotation.y, snap: true }); wait(.25, () => { sfx('blueAlarm', { volume: .5, pitch: 1.1 }); fly([[n[0] + .2, f + 1.5, n[1] + .1], [n[0] + .55, f + 2.0, n[1] + .9], [n[0] + .5, f + 2.0, n[1] + 2.2], [n[0] + .2, f + 2.3, n[1] + 5]], 1.5); }); },
    circles() { const h = AT.her, f = F() + 14; blue.wipe(); fly([[3, f + .3, -3], [5, f - 3.5, 14], [7.5, beachY + 7, 34], [h[0] + .5, beachY + 2.0, h[1] - 2]], 2.9, () => blue.go(() => B.set(h[0], 2.2, h[1]), { wide: 1.3, spin: 2.2, speed: 9, tail: true })); cam = { from: [2.6, f + 1.5, -6.4], at: [4.6, f - 3, 12], to: [h[0] - 2.1, beachY + 2.9, h[1] - 5.0], atTo: [h[0] - .1, beachY - .55, h[1] - .5], s: 3.7, t: 0, drift: .04 }; },
    // he finds her
    kneels() { const h = AT.her, k = AT.kneel; hold(...k, yawTo(k, [h[0] - .35, h[1] + .1])); him.play('KneelDown', { to: KNEE, pace: 1.35 }); kid.eyes = null; kid.shut = null; onHer(true); onBeach([11.5, .95, 58.9], [10.55, .30, 55.4], { to: [11.3, .88, 58.5], s: 5 }); },
    // her eyes open. He sees it, and when the picture comes back she sits
    wakes() { const h = AT.her; onBeach([10.75, .42, 57.0], [10.35, .10, 55.5], { to: [10.7, .40, 56.85], s: 2.4 }); wait(.9, () => { kid.shut = .45; sfx('wave', { volume: .3, pitch: 1.3 }); }); wait(1.15, () => { kid.shut = .9; }); wait(1.5, () => { kid.shut = 0; kid.eyes = player; });
      wait(2.2, () => { const k = AT.kneel; onBeach([10.95, .80, 56.5], [k[0], .84, k[1]], { to: [10.9, .80, 56.4], s: 2 }); }); wait(3.5, () => { kid.shut = null; herAt('up', h, AT.herFace); kid.eyes = player; kid.eyeY = 1.05; onHer(true); onBeach([11.3, .95, 58.5], [10.55, .16, 55.4], { to: [11.2, .92, 58.3], s: 5 }); }); wait(1.1, () => { who.unnamed = false; }); },
    turnsToBlue() { kid.eyes = blue.root; kid.mood = 'happy'; onBeach([11.15, .86, 57.6], [10.8, .26, 55.4], { s: 2 }); },
    backToHim() { kid.eyes = player; kid.mood = ''; onBeach([11.3, .95, 58.5], [10.55, .16, 55.4], { s: 2 }); },
    // something scares Blue: he shoots off her shoulder and races around Nolan's head. She has stood up by the time one sees her again
    blueUp() { const k = AT.kneel, h = [11.15, 55.0], n = [9.75, 55.1]; him.play('KneelDown', { from: KNEE, pace: -1.5 }); onHer(true); const sh = kid.bone('RA', new T.Vector3()); herAt('stand', [12.3, 54.6], yawTo(h, k)); onBeach([11.0, 1.0, 57.0], [k[0] - .15, .95, k[1]], { to: [11.1, 1.45, 57.15], atTo: [k[0] - .15, 1.45, k[1]], s: 1.7 }); blue.go(() => { const q = figure() ? bone('head', V) : P; return B.set(q.x, Math.max(1.1, q.y + .22), q.z); }, { wide: .46, spin: 7.5, speed: 7, fast: true, tail: true, snap: true, from: sh }); sfx('blueAlarm', { volume: .9 }); wait(1.45, () => sfx('blueAlarm', { volume: .9, pitch: 1.08 })); wait(1.5, () => him.stop(.35));
      wait(2.6, () => { hold(...n, yawTo(n, [12.6, 60])); him.off(); herAt('stand', h, yawTo(h, [12.0, 60])); blue.go(() => B.set(10.45, 1.95, 56.3), { wide: .24, spin: 6, speed: 7, fast: true, tail: true, snap: true, from: new T.Vector3(10.1, 1.95, 55.7) }); kid.eyes = blue.root; blue.wipe(); onBeach([10.9, 1.55, 59.2], [10.5, .98, 55.2], { to: [10.95, 1.55, 59.0], s: 3 }); }); },
    // the crab climbs out of the water, and it wants her
    crabComes(s = 6.6) { const a = AT.crab.sea, b = AT.crab.sand, h = [11.2, 55.0], n = [9.4, 54.6]; drop(crab); crab = make('clawCrab', ...a); turn(crab, yawTo(a, b)); run = 1; above(); hold(...n, yawTo(n, b)); him.off(); herAt('stand', h, yawTo(h, b)); kid.eyes = crab.g; kid.mood = 'surprised'; sfx('wave', { volume: .8 });
      onBeach([12.9, 1.75, 52.3], [13.9, .55, 61.0], { to: [13.0, 1.7, 52.7], s: 4 }); wait(3.3, () => { run = 2; onBeach([12.4, .55, 58.2], [14.9, .55, 60.6], { to: [12.5, .55, 58.0], s: 2 }); sfx('crabRoar', { volume: .45, pitch: 1.3 }); }); if (s > 6) wait(4.7, () => { her('back'); none.kid = { t: 0, s: 1.3, from: [...h], to: [10.5, 54.0] }; onBeach([12.9, 1.2, 57.6], [10.7, 1.2, 54.2], { s: 2 }); }); if (s > 6) wait(6.0, () => { her('stand', [10.5, 54.0], yawTo([10.5, 54.0], b)); }); },
    // he steps in front of her, and that is all: no arm held out (the owner, Jan 1, 2027)
    inFront() { const b = AT.crab.sand, n = [11.3, 55.1]; hold(...n, yawTo(n, b)); onBeach([14.1, 1.35, 57.1], [10.95, 1.0, 54.55], { s: 2 }); },
    blueBack() { const n = AT.won, h = [10.7, 54.5]; hold(...n, yawTo(n, h)); him.off(); herAt('stand', h, yawTo(h, n) + .75); kid.eyes = player; kid.eyeY = 1.62; kid.mood = ''; kid.folded = true; blue.go(shoulder('him', 'RA'), { sit: () => player.rotation.y, snap: true, from: new T.Vector3(8.2, 4.6, 55.2), speed: 3.4 }); blue.root.visible = true; onBeach([8.0, 1.5, 56.6], [9.8, 1.35, 54.0], { s: 3 }); },
    lookOut() { const n = AT.won, h = [10.7, 54.5], s = Math.PI * 0 + .18; held.face = s; who.face = s; her('stand', h, s); kid.eyes = eyeSea; onBeach([10.3, 1.75, 50.9], [10.0, 1.15, 58], { to: [10.3, 1.7, 51.3], s: 4 }); void n; },
    byTheFire() {},
    sitsUp() { const c = AT.lies; kid.eyes = null; fireCam(...WAKES, { to: [-4.7, .58, 2.35], s: 2.2 }); wait(.8, () => { kid.shut = .45; }); wait(1.05, () => { kid.shut = .9; }); wait(1.4, () => { kid.shut = 0; }); wait(1.9, () => { const n = AT.stands; fireCam([n[0] - 1.9, 1.5, n[1] + 1.25], [n[0], 1.42, n[1]], { s: 2 }); }); wait(3.2, () => { kid.shut = null; herAt('up', c, c[2]); kid.eyes = player; fireCam([-3.0, 1.12, 2.75], [-5.45, .42, .05], { to: [-3.1, 1.1, 2.6], s: 5 }); }); },
    // the small crab
    flops() { const l = AT.lands; wait(1.9, () => shot([l[0] - .62, .46, l[1] + 1.45], [l[0] + .55, .66, l[1] - 1.0], { s: 3 })); },          // first the fish, then the two
    steals() { const c = AT.thief, l = AT.lands; drop(thief); thief = make('fishThief', ...c); run = 1; landed = 0; turn(thief, yawTo(c, l)); thief.g.scale.setScalar(.01); foes.W.bits.spray('dust', c[0], .15, c[1], 12, ['#f2d9a4', '#e0bd84', '#fff0cc'], { speed: 2, up: 2.6, size: .45, life: .6, pull: 1 }); sfx('crabThud|slam', { volume: .35, pitch: 1.7 }); shot([l[0] + 1.9, .85, l[1] + 2.0], [l[0] - .6, .30, l[1] + .1], { to: [l[0] + 1.5, .95, l[1] + 2.1], atTo: [l[0] - 1.6, .35, l[1] - .5], s: 2.3 }); },
    // it stops. It wasn't running away from him
    stares() {
      const e = thief, a = last; e.staged = e.away = true; hold(...R.him, yawTo(R.him, a)); him.off(); arm(false); e.g.position.set(a[0], 0, a[1]); e.hop = 0; run = 0; herAt('stand', [-11.2, 46.2], yawTo([-11.2, 46.2], R.her)); layFish(); landed = 9; shore.face(...R.her); shore.show(false); kid.eyes = e.g;
      byRow([a[0] - 1.9, .80, a[1] + 1.5], [a[0] + .1, .30, a[1] - .1], { to: [a[0] - 1.6, .68, a[1] + 1.6], s: 2.4 }); wait(.5, () => { run = 3; });
      wait(1.2, () => { none.kid = { t: 0, s: 1.9, from: [-11.2, 46.2], to: R.her, run: true }; }); wait(2.5, () => byRow([a[0] - 1.5, .42, a[1] + 1.7], [-17.7, 1.25, 49.9], { to: [a[0] - 1.6, .46, a[1] + 1.8], s: 3 }));
      wait(5.1, () => { shore.show(true); kid.mood = 'surprised'; kid.eyes = eyeSea; byRow([-17.0, 2.0, 47.0], [-20.5, .8, 54], { to: [-12.6, 6.9, 41.6], atTo: [-21.5, -1.2, 57.5], s: 4.2 }); sfx('seaPull', { volume: .4 }); });
      wait(9.3, () => { const n = [-17.4, 50.3]; hold(...n, yawTo(n, [-20, 58])); arm(true); byRow([-15.3, 1.3, 53.6], [-17.0, .98, 49.6], { s: 2 }); });
    },
    wave(s) { limbs = null; byRow([-14.2, 3.1, 44.6], [-21.0, .1, 56.5], { to: [-14.6, 2.9, 45.2], s: 7 }); wait(.3, () => { wave = .001; waveS = 6.2; sfx('wave', { volume: 1, pitch: .7 }); }); wait(3.4, () => sfx('seaPull', { volume: 1 }));
      wait(s - 3.6, () => { const a = last, n = [a[0] + 1.4, a[1] - .55]; hold(...n, yawTo(n, [a[0] + .85, a[1] + .05])); arm(false); layFish(); landed = 9; him.play('PickUp', { from: .9, pace: 1.35 }); byRow([a[0] - .2, 1.25, a[1] + 2.8], [a[0] + 1.55, .66, a[1] - .75], { s: 3 }); wait(1.15, () => { takeFish(); }); wait(1.5, () => grip?.hold('Right', holdFish, 3)); wait(2.3, () => him.stop(.5)); }); wait(s - .6, () => { her('stand', R.her, yawTo(R.her, [last[0] + 1, last[1] - .7])); }); },
    // supper
    half() { offers = 1; kid.eyes = stuff.mine; wait(1.1, () => { kid.eyes = player; }); },
    eats() { offers = 0; kid.mood = 'happy'; },
    fireLow() { if (camp?.fire) camp.fire.level = .55; night.fire = .62; foes.W.bits.spray('wisp', AT.fire[0], .7, AT.fire[1], 9, ['#ffd27a', '#ff9a4a', '#fff0c0'], { speed: 1.1, up: 2.4, size: .12, life: 1.1, pull: -.2 }); sfx('unfinCrackle|cardTick', { volume: .3 }); wait(1.3, () => { kid.eyes = eyeSea; kid.mood = 'sad'; supper(false); grip?.off(); fireCam(...HERS, { to: [-5.5, 1.1, 1.65], s: 5 }); }); wait(3.3, () => { kid.mood = 'sad'; }); },
    toHer() { kid.eyes = player; kid.mood = 'happy'; fireCam(...TWO); },
    // everybody sleeps but her
    // Blue comes back: one sees him far out over the grass, then how he comes down and sits on her knee
    blueLands() { const y = fireY; kid.eyes = eyeSea; fireCam(...OUT, { to: [-7.9, 1.7, -1.15], s: 4 }); wait(1.2, () => fly([[-1.2, y + 4.2, 13], [-3.4, y + 3.0, 8.5], [-2.9, y + 2.5, 5.2]], 2.0)); wait(2.9, () => { fireCam([-3.9, 1.35, 3.1], [-6.5, .86, .75], { to: [-5.05, 1.10, 2.25], atTo: [-6.95, .58, .55], s: 4.2 }); const lap = out => { kid.bone('LK', eye3); kid.bone('RK', out).lerp(eye3, .5); out.y += .13; return out; } /* between her knees: on the right one he sat in her hand (the owner, Jan 1, 2027) */, q = lap(V); fly([[-3.2, y + 2.2, 4.3], [-5.4, y + 1.9, 2.9], [-7.6, y + 1.7, 2.2], [-7.9, y + 1.35, 1.35], [q.x, y + q.y + .02, q.z]], 2.9, () => blue.go(() => lap(B), { sit: () => kid.root.rotation.y + .5 })); kid.eyes = blue.root; }); wait(5.6, () => { kid.mood = 'happy'; }); },
  };

  if (big) Object.assign(CUES, bigCues({ kid, blue, him, wait, sfx, hold, herAt, shot, onBeach, byRow, fireCam, onHer, shoulder, player, B, F, WAKES, OLD: CUES, eyeSea, named() { who.unnamed = false; }, rests() { offers = offer = 0; }, head: () => figure() ? bone('head', V) : P }));
  // ---------- one step begins. first = the game was just opened here: everything has to stand as this step wants it ----------
  function enter(s, first) {
    step = s; t = 0; again = .35; told = ''; who.mute = true; who.stays = true; who.unnamed = !from(s, 'crab'); cueKey = ''; signs.show(null); arm(['fight', 'won'].includes(s)); wave = 0; none.kid = null;
    kid.folded = false; who.waits = false; if (first) { later = []; black = 0; stage.dark(0, 0); film.stop(); morning.stop(); him.off(); limbs = null; empty(); kid.shut = null; drop(crab); drop(thief); shore.clear(); crab = thief = null; cam = null; glow(0); held = null; gathered = false; landed = 0; stuff.fish.visible = false; stuff.cast(null); sleepT = 0; }
    stuff.sword.visible = !from(s, 'fight'); night.pace = 26; if (!from(s, 'dusk')) { if (first) night.set(0); } else if (first) night.set(from(s, 'eat') ? 2 : 1); night.fire = from(s, 'dusk') ? 1 : .6;
    if (!from(s, 'her') || first && s === 'her') her('lie', AT.her, AT.herFace, true);
    // the morning
    if (s === 'wake') { put(...AT.up, true); morning.wake(); cam = { ...morning.first, s: 1, t: 0, drift: .01, bare: true }; again = 3.9; }
    if (s === 'rise') { cam = null; morning.rise(() => { done('face'); beside(true); }); }
    if (s === 'go') { if (!blue.on || first) beside(true); again = .5; }
    if (s === 'top') { if (big) { free(); cam = null; } if (!blue.on) beside(true); leads(); sfx('blueAlarm', { volume: .25, pitch: .9 }); view(-1.4, -3.6, 10); }
    if (s === 'look') again = .05;
    if (s === 'her') { free(); cam = null; view(...AT.her, 24); if (first) blue.go(() => B.set(AT.her[0], 2.3, AT.her[1]), { wide: 1.3, snap: true }); who.face = AT.herFace; }
    if (s === 'crab') again = .02;
    if (s === 'sword') { free(); cam = null; limbs = null; if (first) { put(...AT.won); } if (!live(crab)) { crab = make('clawCrab', ...AT.crab.sand); turn(crab, yawTo(AT.crab.sand, AT.hide)); } run = 0; above(); her('stand', AT.hide, yawTo(AT.hide, AT.crab.sand), first); kid.eyes = crab.g; kid.mood = 'surprised'; view(...AT.sword, 12); }
    if (s === 'fight') { if (first) { put(...AT.sword); her('stand', AT.hide, yawTo(AT.hide, AT.crab.sand), true); above(); } if (!live(crab)) { crab = make('clawCrab', ...AT.crab.sand); turn(crab, yawTo(AT.crab.sand, AT.sword)); } wait(.5, () => live(crab) && loose(crab)); }
    if (s === 'won') { if (first) { her('stand', AT.hide, null, true); put(...AT.won); } again = first ? .6 : 1.5; }
    // the day by the fire
    if (s === 'fire') cut(() => atFire('morning'), 1.0, first);
    if (s === 'dusk') cut(() => atFire('dusk'), 1.9, first);
    if (s === 'line') { glow(0); if (first) { her('stand', AT.lies, AT.lies[2], true); put(...AT.stands); } const go = () => { who.waits = false; if (!first) { const n = AT.goes; free(); cam = null; him.off(); stand(.01); put(...n.him); herTo(n.her, yawTo(n.her, [3, 24])); } who.stays = false; kid.mood = ''; kid.eyes = player; kid.folded = false; free(); cam = null; stand(.3); faceTo(3, 24); view(3, 24); }; if (first) go(); else { who.waits = true; cut(go, .25); } }          // until it is black she stays as she is, and doesn't come along yet
    if (s === 'bite') { again = .05; const r = AT.rod; shot([r[0] - 3.1, 1.75, r[1] - 4.7], [r[0] - .6, 1.0, r[1] + .2], { to: [r[0] - 2.9, 1.7, r[1] - 4.3], s: 3 }); hold(r[0] - 2.5, r[1] - 1.5, yawTo([-2.5, -1.5], [0, 0])); herAt('stand', [r[0] - 3.7, r[1] - .9], yawTo([-3.7, -.9], [0, 0])); kid.folded = true; kid.eyes = stuff.rod; }
    if (s === 'pull') { free(); cam = null; pulls = 0; if (first) { put(AT.pull[0] - 2.5, AT.pull[1] - 2.5); her('stand', [AT.pull[0] - 4, AT.pull[1] - 2], .6, true); } who.at = [AT.pull[0] - 2.1, AT.pull[1] - 2.6]; who.face = yawTo(who.at, AT.pull); view(...AT.rod); }
    if (s === 'big') { again = .05; if (first) landed = 2; const l = AT.lands, n = [l[0] + 1.7, l[1] - 1.1], h = [l[0] + .2, l[1] - 1.9]; hold(...n, yawTo(n, l)); herAt('stand', h, yawTo(h, l)); kid.eyes = stuff.fish; kid.mood = 'happy'; shot([l[0] - 1.05, .66, l[1] + 1.25], [l[0], .10, l[1]], { to: [l[0] - .95, .60, l[1] + 1.12], s: 2 }); }
    if (s === 'thief') { free(); cam = null; if (first) { put(AT.run[0][0] + 5, AT.run[0][1] + 2); herAt('stand', [AT.run[0][0] + 7, AT.run[0][1] + 1], -1.5); } who.stays = false; kid.mood = ''; kid.eyeY = 1.62; kid.eyes = null; if (!live(thief)) thief = make('fishThief', ...AT.run[0]); thief.g.scale.setScalar(1); run = 0; const f = foes.live.get(thief); if (f) f.there = false; flee(); view(...at2(thief)); }
    if (s === 'stare') { again = .02; if (first) { thief = make('fishThief', ...last); while (!shore.full) shore.gather(); } }
    if (s === 'eat') cut(() => atFire('supper'), 1.1, first);
    if (s === 'promise') { if (first) atFire('supper'); again = first ? .6 : 1.4; }
    if (s === 'night') { cut(() => { atFire('night'); }, 2.0, first); }
    if (s === 'sleep') { if (first) atFire('night'); kid.eyes = eyeSea; wait(1.0, () => { kid.eyes = eyeSea; }); wait(3.6, over); fireCam(...OUT, { to: [-8.1, 1.9, -1.55], s: 6 }); }
  }
  let sleepT = 0;
  function over() { black = 9; stage.dark(1, 1.5); wait(2.2, () => { him.off(); limbs = null; empty(); free(); cam = null; arm(true); blue.go(null); night.set(0); stuff.fish.visible = false; if (camp?.fire) camp.fire.level = 1; night.fire = .6; glow(0); put(...AT.door); player.rotation.y = 0; turnCam(180, 8); herAt('stand', AT.morning, yawTo(AT.morning, AT.fire)); kid.eyes = null; kid.mood = ''; done('over'); Object.assign(rec(), { out: 'over', t: Date.now() }); hero.questsTracked = null; step = null; black = 0; env.save(); me.over?.(); town.quests.refresh(true); wait(.5, () => stage.dark(0, 1.4)); }); }

  // ---------- what he does himself ----------
  function lookDown() { done('top'); held = { x: P.x, z: P.z, face: yawTo([P.x, P.z], AT.her), sx: P.x, sz: P.z, t: 0, s: 0 }; }
  function takeSword() { storyFight.begin('dayOne'); storyFight.end('dayOne'); arm(true); stuff.sword.visible = false; sfx('itemNew|pickup'); sfx('swingNew|swing', { volume: .6 }); foes.W.bits.spray('dust', AT.sword[0], .3, AT.sword[1], 10, ['#f2d9a4', '#e0bd84', '#fff0cc'], { speed: 1.6, up: 2.2, size: .4, life: .6, pull: 1 }); done('sword'); if (live(crab)) { view(...at2(crab)); faceTo(...at2(crab)); } }
  // both hands around the pole, wherever it is now (it leans and bends), his palms toward it
  const poleGoal = { Right: goalOf(), Left: goalOf() }, onPole = (side, high) => () => { const o = poleGoal[side], y = g(P.x, P.z); stuff.onPole(high, o.at, o.axis); o.at.y -= y; bodyWay(side === 'Right' ? .62 : -.62, 0, .78, o.palm); return o; };
  const TUG = { spine: [.10, 0, 0] }, HAUL = { spine: [-.30, 0, 0] };
  function pullIn() {          // one long haul: he takes the pole, leans back with it, and the fish comes out of the water in a high arc and lands on the sand
    const r = AT.rod, h = AT.hook, l = Math.hypot(h[0] - r[0], h[1] - r[1]), p = [r[0] - (h[0] - r[0]) / l * .44, r[1] - (h[1] - r[1]) / l * .44]; hold(...p, yawTo(p, h)); figure(); grip?.hold('Right', onPole('Right', .93), 9); grip?.hold('Left', onPole('Left', 1.17), 9); limbs = TUG; pulls = .001; landed = 0; run = 0;
    shot([p[0] + 2.5, 1.45, p[1] - 1.3], [p[0] - .1, 1.05, p[1] + .5], { to: [p[0] + 2.9, 1.7, p[1] - 1.8], atTo: [p[0] - .7, 1.1, p[1] + .1], s: 3.0 }); wait(1.05, () => { limbs = HAUL; pulls = 1; sfx('swing', { volume: .5, pitch: .6 }); }); wait(1.3, () => { landed = .001; const h = AT.hook; sfx('wave', { volume: .9, pitch: 1.1 }); foes.W.bits.spray('dust', h[0], .2, h[1], 14, ['#ffffff', '#d6f6f4', '#9fe3e0'], { speed: 2, up: 4, size: .4, life: .7, pull: 5 }); }); wait(2.5, () => { limbs = null; pulls = 2; grip?.drop(null, 5); }); wait(3.2, () => done('fish'));
  }
  // ---------- the fish hangs from his hand by the line in its mouth: two points on strings, its mouth and its tail ----------
  const fishGoal = goalOf(), holdFish = () => { bodyAt(-.34, 1.12, .27, fishGoal.at); bodyWay(0, 1, .12, fishGoal.axis); bodyWay(.95, 0, .30, fishGoal.palm); return fishGoal; }, CORD = .15;
  function layFish() { const a = last, f = stuff.fish; f.visible = true; f.scale.setScalar(1); f.position.set(a[0] + .85, .075, a[1] + .05); f.rotation.set(0, 2.40, 1.5); stuff.caught.beat(0, 0); stuff.caught.line(null); }
  function takeFish() { const f = stuff.fish, d = new T.Vector3(0, 0, FISH * .485).applyEuler(f.rotation); figure(); hangs = { m: f.position.clone().add(d), t: f.position.clone().sub(d), mv: new T.Vector3(), tv: new T.Vector3(), up: new T.Vector3(0, 1, 0).applyEuler(f.rotation) }; sfx('itemNew|pickup', { volume: .35 }); }
  const hx_ = new T.Vector3(), hy_ = new T.Vector3(), hz_ = new T.Vector3(), hm_ = new T.Matrix4();
  function hang(dt) {
    const o = hangs, f = stuff.fish; if (!o || !grip) return; grip.point('Right', V); const L = FISH * .97, n = 4, h = dt / n;
    for (let i = 0; i < n; i++) { for (const [q, v] of [[o.m, o.mv], [o.t, o.tv]]) { hx_.copy(q); v.y -= 9 * h; v.multiplyScalar(Math.exp(-h * 2.6)); q.addScaledVector(v, h); q.was = hx_.clone(); } for (let k = 0; k < 5; k++) { hx_.subVectors(o.m, V); const l = hx_.length(); if (l > CORD) o.m.copy(V).addScaledVector(hx_, CORD / l); hx_.subVectors(o.t, o.m); const d = hx_.length() || 1e-4; hx_.multiplyScalar((L - d) / d * .5); o.t.add(hx_); o.m.sub(hx_); for (const q of [o.m, o.t]) if (q.y < .07) q.y = .07; } for (const [q, v] of [[o.m, o.mv], [o.t, o.tv]]) { v.subVectors(q, q.was).divideScalar(h); const s = v.length(); if (s > 4) v.multiplyScalar(4 / s); } }
    hz_.subVectors(o.m, o.t).normalize(); hy_.copy(o.up).addScaledVector(hz_, -o.up.dot(hz_)).normalize(); hx_.crossVectors(hy_, hz_); o.up.copy(hy_); f.visible = true; f.scale.setScalar(1); f.position.lerpVectors(o.m, o.t, .5); f.quaternion.setFromRotationMatrix(hm_.makeBasis(hx_, hy_, hz_)); stuff.caught.line(V);
  }
  const hookY = -.7, carry = () => { const p = thief.g.position, f = stuff.fish; f.visible = true; f.scale.setScalar(1); stuff.caught.beat(clock, .5); stuff.caught.line(null); f.position.set(p.x + S(thief.g.rotation.y) * .14, .70 + (thief.hop || 0) + .04 * S(clock * 17), p.z + C(thief.g.rotation.y) * .14); f.rotation.set(0, thief.g.rotation.y + Math.PI / 2, .18 * S(clock * 15)); };
  function flee() { loose(thief); tags(thief, false); thief.hop = 0; for (let i = 0; i < 3; i++) thief.mdl?.play?.(thief, 0); const f = foes.live.get(thief); if (f) { const p = at2(thief); let n = 0; while (n < AT.run.length - 1 && Math.hypot(AT.run[n + 1][0] - p[0], AT.run[n + 1][1] - p[1]) < Math.hypot(AT.run[n + 1][0] - AT.run[n][0], AT.run[n + 1][1] - AT.run[n][1])) n++; f.route = AT.run; f.leg = n; foes.W.go(f, 'flee'); } else wait(.02, flee); }
  function lose() { if (lost) return; lost = .001; stage.dark(1, .5); sfx('seaPull', { volume: .8 }); }
  function retry() { st.hp = st.maxHp; st.dead = false; drop(crab); crab = make('clawCrab', ...AT.crab.sand); turn(crab, yawTo(AT.crab.sand, AT.sword)); put(...AT.sword); view(...AT.crab.sand); if (step === 'fight') wait(.8, () => live(crab) && loose(crab)); stage.dark(0, .8); }

  // ---------- the fish on its way, and on the sand ----------
  function fishMoves(dt) {
    const f = stuff.fish, l = AT.lands, h = AT.hook; if (!landed || landed >= 9) return; landed += dt; const u = Math.min(1, landed / 1.15); f.visible = true; f.scale.setScalar(1); stuff.caught.beat(clock, u < 1 ? 1 : .3 + Math.exp(-(((landed - 1.15) * .55) % 1.6)));
    if (u < 1) { const y0 = hookY - g(...h); f.position.set(h[0] + (l[0] - h[0]) * u, y0 + (.1 - y0) * u + 9.5 * u * (1 - u), h[1] + (l[1] - h[1]) * u); f.rotation.set(-u * 9, -2.3, .5); if (u > .96 && !fishMoves.hit) { fishMoves.hit = true; sfx('crabThud|slam', { volume: .3, pitch: 1.9 }); foes.W.bits.spray('dust', l[0], .1, l[1], 8, ['#f2d9a4', '#e0bd84'], { speed: 1.6, up: 1.8, size: .4, life: .5, pull: 1 }); } return; }
    fishMoves.hit = false; const k = landed - 1.15, beat = Math.abs(S(k * 7.5)) * Math.exp(-((k * .55) % 1.6)); f.position.set(l[0] + .05 * S(k * 3), .075 + .30 * beat, l[1]); f.rotation.set(0, -2.3 + .5 * S(k * 3.1), 1.45 + .55 * S(k * 15) * beat);
  }

  const me = {
    who, kid, film, night, barrel, stuff, blue, him, shore, get step() { return step; }, get crab() { return crab; }, get thief() { return thief; }, get view() { return cam; }, get window() { return morning.window; }, get black() { return black > 0; }, still: () => !!held || !!morning.window || film.on || black > 0 || step === 'wake' || step === 'rise', guests: new Map([['minnow', kid]]), quest: QUEST, scenes: dayScenes, big,
    get finished() { const h = env.hero(); return G.quickHero && !test || !!h?.story?.done?.['dayOne.over']; },          // then the boat may be there (js/evershore/home.js)
    town(x) { town = x; }, ready: () => stuff.ready() && kid.ready() && him.ready() && mouth.ready(), waiting: () => !me.ready() || !!big && !big.big.warm(),
    // a hero who has not been through this day yet begins it (or goes on). false = the day is over, or this is no hero of the demo
    begin(h) {
      hero = null; step = null; if (G.quickHero && !test) return false; questState(h); if (h.story.done['dayOne.over'] || h.quests[ID]?.out) { hero = h; me.rest(); return false; }
      const q = h.quests[ID]; if (q && !QUEST.steps[q.step]) delete h.quests[ID];          // a step of the first version of this day
      if (!h.quests[ID]) { const s = ORDER.includes(test) ? test : 'wake'; h.quests[ID] = { step: s, out: null, t: 0, was: [s] }; }
      const r = h.quests[ID]; if (!(test && r.step === test)) r.step = REWIND[r.step] || r.step; for (const [k, f] of Object.entries(FLAG)) if (from(r.step, k) && r.step !== k) h.story.done['dayOne.' + f] = 1; else delete h.story.done['dayOne.' + f];
      h.questsTracked = ID; hero = h; hero.name = DAY.name; fresh = true; stuff.blade(model()?.weaponId); return true;
    },
    rest() { arm(true); her('stand', AT.morning, yawTo(AT.morning, AT.fire), true); who.mute = true; who.unnamed = false; night.set(0); blue.go(null); stuff.sword.visible = false; },          // after the day: she is up at the lighthouse
    // where he stands when the game opens in the middle of the day. true = somewhere else than where he was left
    put() {
      const h = env.hero(); if (!h || G.quickHero && !test || h.story?.done?.['dayOne.over']) return false; let s = h.quests?.[ID]?.step || (ORDER.includes(test) ? test : 'wake'); if (!test) s = REWIND[s] || s; if (!QUEST.steps[s] || s === 'wake' || s === 'rise') { delete h.arrive; put(...AT.up, true); return true; }
      const a = { go: AT.wash, top: AT.wash, look: AT.top, crab: AT.won, sword: AT.won, fight: AT.sword, won: AT.won, fire: AT.stands, dusk: AT.stands, pull: [AT.pull[0] - 2.5, AT.pull[1] - 2.5], big: AT.pull, thief: [AT.run[0][0] + 5, AT.run[0][1] + 2], stare: R.him, eat: AT.his, promise: AT.his, night: AT.his, sleep: AT.his, ...(test ? { her: [8, 40], line: AT.stands, bite: [20, 53] } : {}) }[s]; if (!a) return false; put(...a); return true;
    },
    leave() { const h = env.hero(); if (h?.quests?.[ID] && !h.quests[ID].out) delete h.quests[ID]; if (h?.questsTracked === ID) h.questsTracked = null; arm(true); storyFight.end('dayOne'); },
    fall() { if (!hero || !step) return false; st.hp = 1; if (step === 'fight') lose(); else st.hp = st.maxHp; return true; },
    *things() {
      if (!hero || !step || film.on || quiet() || lost) return; const b = (at, text, run, far = 2.4) => ({ x: at[0], z: at[1], up: 1.25, far, first: true, text, run });
      if (step === 'top' && lift.heroY > F() + AT.over) yield b(AT.top, BUTTONS.top, lookDown, 4.5); else if (step === 'sword') yield b(AT.sword, BUTTONS.sword, takeSword, 2.8); else if (step === 'pull' && !landed) yield b(AT.pull, BUTTONS.fish, pullIn, 2.8);
    },
    update(dt) {
      clock += dt; t += dt; grip?.before(); fig?.before(); him.before(); kid.before(); barrel.update(dt); film.update(dt); stage.update(dt); morning.update(dt); if (black > 0) { black = Math.max(0, black - dt); st.frozen = Math.max(st.frozen || 0, .2); }
      for (const l of later.slice()) if ((l.t -= dt) <= 0) { later.splice(later.indexOf(l), 1); l.f(); }
      if (held) { held.t += dt; const k = held.s ? soft(held.t / held.s) : 1; P.x = held.sx + (held.x - held.sx) * k; P.z = held.sz + (held.z - held.sz) * k; player.rotation.y += wrap(held.face - player.rotation.y) * (1 - Math.exp(-dt * 7)); st.frozen = Math.max(st.frozen || 0, .15); st.target = null; G.moving = G.held = false; }
      if (cam && !film.on) { cam.t += dt; const k = soft(cam.t / cam.s), f = mix(cam.from, cam.to, k), a = mix(cam.at, cam.atTo, k), q = cam.drift * S(clock * .31), w = cam.drift * .5 * S(clock * .43 + 1); views.drive(lookFrom([f[0] + q, f[2]], f[1] + w, [a[0], a[2]], a[1]), 0); camOn = true; player.visible = !cam.bare; st.frozen = Math.max(st.frozen || 0, .15); st.target = null; } else if (camOn && !film.on) { camOn = false; views.drive(null); player.visible = true; }
      document.documentElement.classList.toggle('dayStill', !!step && !QUEST.steps[step].note);          // nothing to do right now: no line in the corner
      if (!hero || hero !== env.hero()) return; const r = rec(); if (fresh) { if (!town?.quests || !foes.ready() || !foes.W.I || !me.ready() || !model()?.body) return; fresh = false; enter(r.step, true); } if (!step) return; if (r && !r.out && r.step !== step) enter(r.step, false); else if (r?.out) { step = null; return; }
      if (lost) { lost += dt; st.frozen = Math.max(st.frozen || 0, .2); if (lost > .9) { lost = 0; retry(); } return; }
      who.still = !!town.quests.talking || ['lie', 'up', 'sit'].includes(kid.mode); who.held = who.still && !none.kid;          // the scene says where she looks. She never turns on her log or on the ground because somebody talks (the owner, Jan 1, 2027)
      const Q = town.quests, talking = !!Q.talking, open = !coverUp() && !titleHolds() && G.running; if (!open && step === 'wake' && !told) { again = 3.9; t = 0; }
      if (TOLD.has(step) && open && !talking && !film.on && !black && (again -= dt) < 0 && !st.jump) tell(QUEST.steps[step].talk);
      // a line begins, or what comes before it
      const s = talking ? Q.talk.state : null, L = s && Q.book.scenes.get(s.scene)?.lines[s.n], key = L ? s.scene + '.' + s.n : ''; if (key && key !== cueKey) { cueKey = key; if (L.cue) CUES[L.cue]?.(L.wait || 0); }
      if (big) { Q.big = big; if (s && !big.on) big.big.who('hero')?.like(model()?.body); big.update(dt, s, Q.talk); }
      const says = s && !s.hush && s.speaking && !big?.on ? L?.who : null, lips = says ? mouth.at(key, s.heard) ?? true : false, own = figure() && face; kid.talk = says === 'minnow' ? lips : false; if (own) { own.talk = says === 'hero' ? lips : false; own.look = talking ? kid.root : null; own.mood = talking && HIS[key] || 'calm'; own.closed = step === 'night' || step === 'sleep' ? 1 : 0; }
      // he talks with his hands where he stands, and only there
      if (held && !limbs && !him.weight && says === 'hero' && L.text.length > 60 && ['won', 'fire', 'dusk'].includes(step)) him.play('Talk', { loop: true, fade: .5 }); else if (him.now === 'Talk' && says !== 'hero') him.stop(.6);
      if (none.kid) { const m = none.kid, p = kid.root.position; m.t += dt; const k = Math.min(1, m.t / m.s); p.x = m.from[0] + (m.to[0] - m.from[0]) * k; p.z = m.from[1] + (m.to[1] - m.from[1]) * k; who.at = [p.x, p.z]; if (m.run) { kid.root.rotation.y = yawTo(m.from, m.to); kid.walk(k < 1); } if (k >= 1) { none.kid = null; if (m.run) { kid.walk(false); who.face = yawTo(m.to, last); } } }
      fishMoves(dt);
      // the big crab
      if (live(crab) && crab.staged) { const a = AT.crab.sand, e = crab; if (run === 1) { walkCrab(e, ...a, 2.9, dt); } else if (run === 2) { walkCrab(e, ...a, 2.2, dt); turnCrab(e, yawTo(at2(e), who.at), 1 - Math.exp(-dt * 3)); } else if (step === 'sword' || step === 'fight') { const u = clock * .55, w = [a[0] - .6 + 1.5 * S(u), a[1] - 1.8 + .7 * C(u * 1.7)]; walkCrab(e, ...w, 1.3, dt); turnCrab(e, yawTo(at2(e), AT.hide), 1 - Math.exp(-dt * 4)); } }
      if (step === 'fight') {
        const f = live(crab) && foes.live.get(crab); signs.show(f && !crab.staged ? f.state === 'lift' || f.state === 'slam' ? 'lift' : f.state === 'stuck' ? 'stuck' : 'walk' : null);
        if (!live(crab)) { if (crab?.dead && !has('won')) { kid.eyes = player; signs.show(null); done('won'); } } else { crab.xpPaid = false; kid.eyes = crab.g; const p = kid.root.position, c = crab.g.position; if (Math.hypot(p.x - c.x, p.z - c.z) < 3.4 && !fled) { fled = 2.5; const a = Math.atan2(p.x - c.x, p.z - c.z), x = p.x + S(a) * 3.5, z = Math.max(44, Math.min(56, p.z + C(a) * 3.5)); if (H.walk(x, z) && H.clearAt(x, z) > .5) who.at = [x, z]; } fled = Math.max(0, fled - dt); who.face = yawTo([p.x, p.z], [c.x, c.z]); }
      }
      // the fishing line: pulled tight and shaking
      if (['line', 'bite', 'pull'].includes(step) && !(landed > 0)) { const near = Math.hypot(P.x - AT.rod[0], P.z - AT.rod[1]), tug = .62 + .16 * S(clock * 9.1) * S(clock * 2.3) + .05 * S(clock * 31), h = AT.hook; stuff.bend(pulls ? tug + .25 : tug, .5 * S(clock * 3.7)); stuff.lean(pulls && pulls < 1 ? .15 : 0); stuff.cast([h[0] + .5 * S(clock * 1.9), hookY + .1, h[1]], .01); if (step === 'line' && near < 7.4 && t > 1 && !st.jump) done('line'); }
      else if (from(step, 'line') && !from(step, 'eat')) { const k = landed > 0 && landed < 1.15; leans += ((pulls === 1 ? 1 : 0) - leans) * Math.min(1, dt * (pulls === 1 ? 9 : 4)); stuff.lean(leans); stuff.bend(k ? .25 * S(clock * 24) * (1 - landed / 1.15) : 0); if (k) { const f = stuff.fish.position; stuff.cast([f.x, f.y + g(f.x, f.z), f.z], .05); } else stuff.cast(null); } else { stuff.bend(.18 + .05 * S(clock * 1.3)); stuff.cast(from(step, 'eat') ? null : [AT.hook[0], hookY + .1, AT.hook[1]], .5); }
      // the small crab
      if (live(thief)) {
        const e = thief; if (step === 'big' && run) { const c = at2(e), l = AT.lands; e.g.scale.setScalar(Math.min(1, e.g.scale.x + dt * 4)); if (run === 1) { if (walkCrab(e, l[0] - .15, l[1] + .1, 2.6, dt)) { run = 2; landed = 0; sfx('hurt', { volume: .4, pitch: 1.6 }); } } else { carry(); walkCrab(e, ...AT.run[0], 5.2, dt); turnCrab(e, yawTo(c, AT.run[0]), 1 - Math.exp(-dt * 12)); } }
        if (step === 'thief') { carry(); if (!gathered) { shore.gather(); gathered = shore.full; } if (foes.live.get(e)?.there && Math.hypot(P.x - e.g.position.x, P.z - e.g.position.z) < 5.5 && gathered) done('caught'); }
        if (step === 'stare' && run === 3) turnCrab(e, yawTo(at2(e), R.her), 1 - Math.exp(-dt * 4));
      }
      if (step === 'stare' && wave > 0) { wave = Math.min(1, wave + dt / waveS); shore.wave(wave, dt, live(thief) ? thief : null); if (wave > .18 && wave < .5 && landed === 9) { const f = stuff.fish.position; f.x += dt * .15; } }
      for (const e of [crab, thief, ...shore.all]) if (live(e) && e.staged && e.g.visible) { e.lift = e.hop || 0; e.mdl?.play?.(e, dt); }
    },
    frame(v, dt) {
      eyeSea.set(P.x - 4, -2, P.z + 60); him.after(dt); const F_ = figure(); if (F_) { F_.pose(limbs || {}, limbs === HAUL ? 11 : 7); F_.after(dt); } grip?.after(dt);          /* his motion first, then where his arms point: taken off again the other way around */ if (step === null && hero) kid.eyes = Math.hypot(P.x - kid.root.position.x, P.z - kid.root.position.z) < 6 ? player : null;
      if (step === 'her' && !town?.quests?.talking && Math.hypot(P.x - AT.her[0], P.z - AT.her[1]) < 13 && blue.on && !me.sat) { me.sat = true; onHer(false); } if (step !== 'her') me.sat = false;
      // the quests still remember how she stood when the talk began: here she stands as the scene says
      if (who.still && !none.kid) { if (faced === null) faced = kid.root.rotation.y; faced += wrap(who.face - faced) * (1 - Math.exp(-dt * 6)); kid.root.rotation.y = faced; } else faced = null;
      kid.after(dt); blue.update(dt); if (hangs) hang(dt); if (meal && grip) { offer += (offers - offer) * (1 - Math.exp(-dt * 4)); const o = stuff.mine; grip.point('Right', o.position); grip.axis('Right', hz_); hx_.set(S(player.rotation.y), 0, C(player.rotation.y)) /* its side toward whoever looks at him */; hx_.addScaledVector(hz_, -hx_.dot(hz_)).normalize(); o.quaternion.setFromRotationMatrix(hm_.makeBasis(hx_, hy_.crossVectors(hz_, hx_), hz_)); } night.frame(dt); mark(dt); if (cam && !film.on) town?.quests?.shot?.(camera);
    },
  };
  me.AT = AT; me.way = WAY; me.cue = (n, s = 3) => CUES[n](s); me.cam = (a, b, base) => shot(a, b, { base, s: 1, drift: 0 });
  me.jump = s => { const h = env.hero(); town.quests.talk.close(); delete h.story.done['dayOne.over']; h.quests[ID] = { step: s, out: null, t: 0, was: [s] }; for (const [k, f] of Object.entries(FLAG)) if (from(s, k) && s !== k) h.story.done['dayOne.' + f] = 1; else delete h.story.done['dayOne.' + f]; me.put(); enter(s, true); };          // for checks
  globalThis.tfDay = me; return me;
}
