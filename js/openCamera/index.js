// OPEN CAMERA (switch `openCamera`, off): the camera behind the hero, and what comes with it. js/game/start.js makes it as G.open, only in the Dandledown,
// only for the Warrior, only alone; everywhere else G.open stays null and none of this runs. Notes: docs/OPEN_CAMERA.md. Numbers: js/data/openCamera.js, openCombat.js.
//   rig.js      where the camera stands (pure)          solid.js   what it must not go through (pure)
//   combo.js    the 3-hit attack (pure)                 fight.js   who is hit, stepping up, lock on, late dodges
//   jump.js     jumping and never being stuck           body.js    how the Warrior's body moves in all of this
//   hands.js    mouse, keys and controller              screen.js  buttons on the screen, settings          hide.js   what stands behind a hill isn't drawn
//   tidy.js     what the dead leave on the graphics card  lighter.js  smaller pictures for the windmill
import * as THREE from 'three';
import { CAMERA as C, WHERE } from '../data/openCamera.js';
import { cardYaw, fightLow, heroFar } from '../land/bloom/cover.js';
import { lend } from '../controls/scheme.js';
import { setTurn } from '../controls/moveKeys.js';
import { menuOpen } from '../menus.js';
import { holds as titleHolds } from '../zoneTitle/zoneTitle.js';
import { up as coverUp } from '../ui/loading.js';
import { SCHEME } from '../data/openCamera.js';
import { createRig, turned, wrap } from './rig.js';
import { createSolid } from './solid.js';
import { createFight } from './fight.js';
import { createMove } from './move.js';
import { createDummies } from './dummies.js';
import { createJump } from './jump.js';
import { createBody } from './body.js';
import { createHands } from './hands.js';
import { createScreen } from './screen.js';
import { createHide } from './hide.js';
import { createTidy } from './tidy.js';

const DEG = 180 / Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function createOpen(game) {
  const { G, st, player, enemies, camera, scene, coop, NEW, heroModel, bossScene } = game, lift = G.vale?.lift; if (!lift || coop.on) return null;
  const { H, land } = lift.H ? { H: lift.H, land: G.vale.land } : {}, solid = createSolid({ land, H, mill: NEW.windmill }), height = (x, z, y) => solid(x, z, lift.hero.under, y), ceiling = (x, z) => { if (!lift.hero.under) return 1e9; const d = H.deckAt(x, z); return d === null || d === undefined ? 1e9 : d - 1.9; }, rig = createRig(height, ceiling), P = player.position;
  const html = document.documentElement, plain = { fov: camera.fov, near: camera.near }, moved = { x: 0, z: 0 };
  // the real shape of the cliffs, for the camera: a few pieces per frame, so nobody waits for it
  const ROCK = new Set(['cliffsfar', 'scree']); let rock = null;
  function learnRock() {
    if (!rock) { rock = []; for (const r of scene.children) if (r.userData.tfLand) r.traverse(o => { if (o.isInstancedMesh && ROCK.has(o.name)) for (let i = 0; i < o.count; i++) rock.push([o, i]); }); if (!rock.length) { rock = null; return; } rock.sort(([a, i], [b, j]) => gap(b, j) - gap(a, i)); }
    for (const end = performance.now() + 2; rock.length && performance.now() < end;) { const [o, i] = rock.pop(), g = o.geometry; solid.learn(g.attributes.position.array, g.index.array, o.instanceMatrix.array.subarray(i * 16, i * 16 + 16)); }
  }
  const gap = (o, i) => Math.hypot(o.instanceMatrix.array[i * 16 + 12] - P.x, o.instanceMatrix.array[i * 16 + 14] - P.z);
  let y = null, was = { x: P.x, z: P.z }, v = { x: 0, z: 0 }, free = false, calm = 0, rested = 9, held = 0, dt = .016, ended = false;

  const O = {
    game, G, st, player, P, enemies, eye: camera, scene, rig, H, land, lift, height, solid, coop, NEW, wrap, turned,
    get dt() { return dt; }, get base() { return lift.base; }, ground: (x, z) => H.heightAt(x, z, lift.hero.under),
    // who may turn the camera and fight right now: nobody while a window, a film, a talk or a loading screen is up
    get playing() { return !!G.hero && G.running && !G.paused && !st.dead && !O.busy; },
    get busy() { return menuOpen() || titleHolds() || coverUp() || !!bossScene?.active || !!G.film || html.classList.contains('qTalking') || html.classList.contains('landFilmOn') || document.body.classList.contains('led') || !!document.querySelector('dialog[open],#inv.open,#hatch.on') || G.vale.views?.filming(); },
    // the way he looks, as he would walk it: [x, z]
    ahead(o = {}) { return turned(0, -1, rig.yaw, o); },
    yawTo: (x, z) => Math.atan2(x - P.x, -(z - P.z)) * DEG,
    foes: r => enemies.filter(e => !e.dead && !e.peace && !(e.spawn < 1) && !e.away && !e.entering && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < r),
  };
  O.run = createMove(); O.body = createBody(O); O.jump = createJump(O); O.fight = createFight(O); O.hands = createHands(O); O.screen = createScreen(O); O.hide = createHide(O, G.vale.root); O.tidy = createTidy(O); O.dummies = createDummies(O);
  lend(SCHEME); setTurn((x, z, to) => turned(x, z, rig.yaw, to)); html.classList.add('openCam');
  // the first look is into the land, at the windmill. (He stood with his back to it, three meters from the way out, and a few swings carried him through it)
  { const m = land.solids.find(s => s.kind === 'mill'); if (m && Math.hypot(m.x - P.x, m.z - P.z) > 30) player.rotation.y = Math.atan2(m.x - P.x, m.z - P.z); const F = Math.sin(player.rotation.y), Z = Math.cos(player.rotation.y); rig.look(Math.atan2(F, -Z) * DEG); }
  // once a frame while the world runs, before the hero moves (js/land/bloom/index.js updates its parts then)
  G.vale.parts.push({ update(d) { dt = d; O.hands.keys(); O.fight.step(d); O.jump.step(d); O.tidy.step(d); O.dummies.step(d); }, reset() { O.jump.reset(); O.fight.reset(); rig.reset(); y = null; } });
  G.vale.parts.push({ frame(cam) { if (!ended) O.hide.frame(cam); } });          // last of all, after everybody has decided what shows
  { const pace = G.vale.pace; G.vale.pace = () => pace() * O.fight.pace() * (O.run.dir ? O.run.pace : 1); }
  G.vale.lookFar = true;

  // ---------- one frame of the camera, instead of the high one (js/game/view.js) ----------
  function step(d) {
    if (G.hero && (G.hero.cls || 'warrior') !== WHERE.cls && !ended) { O.stop('The open camera test is made for the Warrior.'); return false; }
    O.hands.look(d); learnRock();
    const far = Math.hypot(P.x - was.x, P.z - was.z), jumped = far > 6; if (jumped) { rig.reset(); y = null; }
    if (d > 0 && !jumped) { const k = 1 - Math.exp(-d * 10); v.x += ((P.x - was.x) / d - v.x) * k; v.z += ((P.z - was.z) / d - v.z) * k; } was.x = P.x; was.z = P.z;
    // his height, calmly: the ground he runs on, and only a part of a jump
    const floor = O.jump.air ? O.jump.floor + (O.jump.y - O.jump.floor) * .45 : lift.air != null ? lift.air : lift.heroY; y = y === null ? floor : y + (floor - y) * (1 - Math.exp(-d * (O.jump.air ? 12 : 9)));
    const foe = O.fight.locked, near = O.near = O.foes(13).filter(e => !e.calm && !e.lab).length, close = near > 0; calm = close ? 1.5 : Math.max(0, calm - d);
    if (foe && rig.hand <= 0 && O.hands.rest > .12) { const p = foe.g.position, m = Math.hypot(p.x - P.x, p.z - P.z), h = O.ground(p.x, p.z) - y; rig.ease(O.yawTo(p.x, p.z), clamp(17 - Math.atan2(h, Math.max(3, m)) * DEG * .6 - (foe.def?.boss ? 6 : 0), -8, 40), 5.5, d); }
    else if (O.hands.pad && O.hands.rest > C.swingWait && O.hands.side) rig.drift(O.hands.side * C.swing * d);
    const S = O.screen.settings; rig.step(d, { x: P.x, z: P.z, y, vx: O.jump.air ? 0 : v.x, vz: O.jump.air ? 0 : v.z, far: S.far, fov: S.fov, fight: calm > 0, crowd: Math.min(1, Math.max(0, near - 3) / 5) }); return true;
  }
  O.place = cam => { const o = rig.out; cam.position.set(o.x, o.y - lift.base, o.z); cam.rotation.set(-o.pitch / DEG, -o.yaw / DEG, 0, 'YXZ'); if (Math.abs(cam.fov - o.fov) > .02) { cam.fov = o.fov; cam.updateProjectionMatrix(); } };
  Object.defineProperties(O, Object.getOwnPropertyDescriptors({      // not Object.assign: that would ask `flying` and `aiming` only once
    camera(d) { if (ended || !step(d)) return false; O.place(camera); return true; },
    // the ground moved up or down a little since the camera was placed: put it right before anything is drawn (js/land/bloom/index.js)
    settle(cam) { if (ended) return; O.place(cam); const hide = rig.out.dist < C.fade && !O.jump.dark; if (hide !== O.hidden) { O.hidden = hide; if (heroModel.body) heroModel.body.visible = !hide; } cardYaw.value = rig.out.yaw / DEG; heroFar.value = rig.out.dist; fightLow.value += ((calm > 0 ? 1 : 0) - fightLow.value) * (1 - Math.exp(-dt * 4)); if (scene.fog) scene.fog.density = land.farFog; O.screen.bars(cam); O.fight.draw(cam); O.screen.step(dt); },
    walk: () => O.fight.walk(), get flying() { return O.jump.air; }, get aiming() { return O.fight.aiming; },
    pad: (s, d) => O.hands.padStep(s, d), get useKey() { return O.screen.useKey(); }, threat: list => O.fight.threat(list),
    // things to use that the old game only knows by a click: the giant seeds (js/land/bloom/rides.js)
    *things() { for (const s of G.vale.parts.find(p => Array.isArray(p.seeds) && p.clickAt)?.seeds || []) if (s.k > .6) yield { x: s.r.from[0], z: s.r.from[1], up: 1.6, far: 4, text: 'Hold on to the seed', run: () => O.hands.use(true) }; },
    stop(why) { ended = true; lend(null); setTurn(null); html.classList.remove('openCam'); O.hands.stop(); O.screen.stop(); O.body.stop(); O.hide.stop(); camera.fov = plain.fov; camera.updateProjectionMatrix(); G.vale.lookFar = false; G.open = null; if (why) game.toast(why); },
  }));
  globalThis.tfOpen = O;      // for automated checks
  return O;
}
