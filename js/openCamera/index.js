// OPEN CAMERA (switch `openCamera`, off): the camera behind the hero, and what comes with it. js/game/start.js makes it as G.open, only in the Dandledown,
// only for the Warrior, only alone; everywhere else G.open stays null and none of this runs. Notes: docs/OPEN_CAMERA.md. Numbers: js/data/openCamera.js, openCombat.js.
//   rig.js      where the camera stands (pure)          solid.js   what it must not go through (pure)
//   combo.js    the 3-hit attack (pure)                 fight.js   who is hit, stepping up, lock on, late dodges
//   jump.js     jumping, falling, never being stuck     body.js    how the Warrior's body moves in all of this          sway.js   what makes it soft (pure)
//   hands.js    mouse, keys and controller              screen.js  buttons on the screen, settings          hide.js   what stands behind a hill isn't drawn
//   keep.js     the new Drowned Keep instead of a land (switch `openKeep`)
//   lighter.js  smaller pictures for the windmill (what the dead leave on the graphics card: js/graphics/boneTidy.js)
import * as THREE from 'three';
import { NEW as NEWKEEP } from '../data/newLooks.js';
import { CAMERA as C, WHERE } from '../data/openCamera.js';
import { cardYaw, fightLow, heroFar } from '../land/bloom/cover.js';
import { lend } from '../controls/scheme.js';
import { setTurn } from '../controls/moveKeys.js';
import { menuOpen } from '../menus.js';
import { holds as titleHolds } from '../zoneTitle/zoneTitle.js';
import { up as coverUp } from '../ui/loading.js';
import { SCHEME } from '../data/openCamera.js';
import { DASHFEEL as DF, LAND, PACE } from '../data/openCombat.js';
import { graphics } from '../graphics/preferences.js';
import { createRig, turned, wrap } from './rig.js';
import { createSolid } from './solid.js';
import { createFight } from './fight.js';
import { createMove } from './move.js';
import { createDummies } from './dummies.js';
import { createJump } from './jump.js';
import { createBody } from './body.js';
import { createHands } from './hands.js';
import { createScreen } from './screen.js';
import { createHide } from './hide.js'; import { createAside } from './aside.js';
import { keepPlace } from './keep.js';
import { createIndoors } from '../house/indoors.js'; import { HOUSE_VIEW } from '../data/houses.js'; import { peace } from '../places/calm.js';          // HOUSES
import { windowUp } from '../ui/say.js';          // SPEED
const { deepPlace } = NEWKEEP.newKeep ? await import('./deepKeep.js') : {};   // NEWKEEP

const DEG = 180 / Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function createOpen(game) {
  const { G, st, player, enemies, camera, scene, coop, NEW, heroModel, bossScene } = game, keep = !G.vale && NEW.openKeep && game.ZONE.map && game.dungeon ? game.ZONE.deep ? deepPlace(game) /* NEWKEEP */ : keepPlace(game) : null /* KEEP: js/openCamera/keep.js */, vale = keep?.vale || G.vale, lift = vale?.lift; if (!lift || coop.on) return null;
  let indoors = null; const houseRig = own => own?.inside ? Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(own), inside: { value: (x, y, z) => !indoors?.here && own.inside(x, y, z) } }) : own;          // HOUSES: js/house/indoors.js. In a house no tree outside is asked
  const { H, land } = keep || (lift.H ? { H: lift.H, land: vale.land } : {}), solid = keep?.solid || vale.near?.solid /* NEWVALE: a land that brings its own */ || createSolid({ land, H, mill: NEW.windmill }), outside = (x, z, y) => solid(x, z, lift.hero.under, y), height = (x, z, y) => indoors ? indoors.height(x, z, y) : outside(x, z, y) /* HOUSES */, ceiling = keep?.ceiling || ((x, z) => { if (!lift.hero.under) return 1e9; const d = H.deckAt(x, z); return d === null || d === undefined ? 1e9 : d - 1.9; }), rig = createRig(height, ceiling, houseRig(keep?.rig || vale.near?.own)), P = player.position;
  const html = document.documentElement, plain = { fov: camera.fov, near: camera.near }, moved = { x: 0, z: 0 };
  // the real shape of all the rock, for the camera: a few pieces per frame, the nearest first, so nobody waits for it. Looked for again now and then, because some models arrive late
  const ROCK = /^(nv:rock_(cave_[06]|grotto_0|hollow_0)|nv:homes|nv:tavern|nl:(lighthouse|oldWall|arch)|cliffsfar|scree|rocks|wetRocks|eyebrow|lip|thorn[AB]|squeeze:(Rock|Over)|cavernGate|house:(boatbuilder|kiln)|find:(boots|mouse|swing|bed|mountain))$/ /* NEWVALE: nv: */, known = new WeakSet(), jobs = []; let again = 0, shape = null;
  const nameOf = o => { for (let q = o; q; q = q.parent) if (q.name) return q.name; return ''; }, M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), V = new THREE.Vector3();
  function learnRock(d) {
    if ((again -= d) < 0) { again = jobs.length ? 1 : 4; const n = jobs.length; for (const r of scene.children) if (r.userData.tfLand) r.traverse(o => { if (!o.isMesh || known.has(o) || !ROCK.test(nameOf(o)) || !o.geometry.attributes.position || o.material.isShaderMaterial || o.material.transparent || o.userData.ol) return; known.add(o); const g = o.geometry, tri = (g.index ? g.index.count : g.attributes.position.count);
        o.updateWorldMatrix(true, false); M1.copy(r.matrixWorld).invert().multiply(o.matrixWorld); for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) { const m = M1.clone(); if (o.isInstancedMesh) { o.getMatrixAt(i, M2); m.multiply(M2); } g.boundingSphere || g.computeBoundingSphere(); V.copy(g.boundingSphere.center).applyMatrix4(m); for (let from = 0; from < tri; from += 1800) jobs.push({ g, m, i, o, from, to: Math.min(tri, from + 1800), far: Math.max(0, Math.hypot(V.x - P.x, V.z - P.z) - g.boundingSphere.radius) }); } }); if (jobs.length > n) jobs.sort((a, b) => b.far - a.far || b.from - a.from); }
    for (const end = performance.now() + 2; jobs.length && performance.now() < end;) { const j = jobs.pop(), A = j.g.attributes.position; 
      if (!shape || shape.o !== j.o || shape.i !== j.i) { const W = new Float32Array(A.count * 3); for (let k = 0; k < A.count; k++) { V.fromBufferAttribute(A, k).applyMatrix4(j.m); W[k * 3] = V.x; W[k * 3 + 1] = V.y; W[k * 3 + 2] = V.z; } shape = { o: j.o, i: j.i, W, index: j.g.index ? j.g.index.array : Uint32Array.from({ length: A.count }, (_, k) => k) }; }
      solid.learn(shape.W, shape.index, j.from, j.to); }
  }
  let swing = 0, wide = 1, y = null, was = { x: P.x, z: P.z }, v = { x: 0, z: 0 }, free = false, calm = 0, rested = 9, held = 0, dt = .016, ended = false;

  let asked = -1, busy = false;
  const O = {
    game, G, st, player, P, enemies, eye: camera, scene, rig, H, land, lift, height, solid, coop, NEW, wrap, turned, vale, keep,
    get dt() { return dt; }, get rockLeft() { return jobs.length || !again ? jobs.length : 0; }, get base() { return keep && !keep.deep ? 0 : lift.base; }, ground: (x, z) => H.heightAt(x, z, lift.hero.under),
    // who may turn the camera and fight right now: nobody while a window, a film, a talk or a loading screen is up
    get playing() { return !!G.hero && G.running && !G.paused && !st.dead && !O.busy; },
    // asked by many, several times in every picture: worked out once (looking through the page for open windows took more time than anything else in this folder)
    get busy() { if (asked !== G.t) { asked = G.t; busy = O.reallyBusy; } return busy; },
    get reallyBusy() { return menuOpen() || titleHolds() || coverUp() || !!bossScene?.active || !!G.film || html.classList.contains('qTalking') || html.classList.contains('landFilmOn') || document.body.classList.contains('led') || windowUp() || !!vale.views?.filming(); },
    // the way he looks, as he would walk it: [x, z]
    ahead(o = {}) { return turned(0, -1, rig.yaw, o); },
    yawTo: (x, z) => Math.atan2(x - P.x, -(z - P.z)) * DEG,
    calmOnes: r => enemies.filter(e => !e.dead && e.peace && !(e.spawn < 1) && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < r),          // VALELIFE: whoever is left in peace until he strikes one on purpose
    foes: r => enemies.filter(e => !e.dead && !e.peace && !(e.spawn < 1) && !e.away && !e.gone /* in the ground */ && !e.entering && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < r),
  };
  O.run = createMove(); O.body = createBody(O); O.jump = createJump(O); O.fight = createFight(O); O.hands = createHands(O); O.screen = createScreen(O); O.hide = keep ? { frame() {}, stop() {} } : createHide(O, vale.root); O.dummies = keep || vale.near ? { step() {} } : createDummies(O); if (!keep && land.houses?.length) O.indoors = indoors = createIndoors(O, outside);          // HOUSES
  lend(SCHEME); setTurn((x, z, to) => turned(x, z, rig.yaw, to)); html.classList.add('openCam');
  // the first look is into the land, at the windmill. (He stood with his back to it, three meters from the way out, and a few swings carried him through it)
  function lookIn() { if (keep) return rig.look(keep.look()); if (vale.near) { const a = vale.near.look(P); player.rotation.y = Math.atan2(Math.sin(a / DEG), -Math.cos(a / DEG)); return rig.look(a, vale.near.pitch); } const m = land.solids.find(s => s.kind === 'mill'); if (m && Math.hypot(m.x - P.x, m.z - P.z) > 30) player.rotation.y = Math.atan2(m.x - P.x, m.z - P.z); const F = Math.sin(player.rotation.y), Z = Math.cos(player.rotation.y); rig.look(Math.atan2(F, -Z) * DEG); }
  lookIn(); let begun = false;
  // once a frame while the world runs, before the hero moves (js/land/bloom/index.js updates its parts then)
  vale.parts.push({ update(d) { dt = d; O.hands.keys(); O.fight.step(d); O.jump.step(d); O.dummies.step(d); }, reset() { O.jump.reset(); O.fight.reset(); rig.reset(); y = null; } });
  vale.parts.push({ frame(cam) { if (!ended) O.hide.frame(cam); } });          // last of all, after everybody has decided what shows
  { const pace = vale.pace; vale.pace = () => pace() * O.fight.pace() * (game.heroModel.striking ? PACE : 1)/* the slash: he puts his weight into it */ * (O.run.dir ? O.run.pace : 1) * uphill(); }
  // BANKS: up something steeper than any road he goes slower. Everything one could walk up before keeps its speed
  function uphill() { const r = O.run.dir; if (!land?.banks || !r || O.jump.air || lift.hero.under) return 1; const up = (H.heightAt(P.x + r.x * .4, P.z + r.z * .4) - H.heightAt(P.x, P.z)) / .4; return up <= .95 ? 1 : 1 - .42 * Math.min(1, (up - .95) / .8); }
  vale.lookFar = true;

  // DASHFEEL: while he dashes at somebody the camera stays behind a little and then catches up, so one sees him shoot forward. x, z = how far it is behind, wide = degrees the view is open
  const hang = { x: 0, z: 0, wide: 0 }, aside = O.aside = createAside(O);
  function hangBack(d, dx, dz, off) {
    if (!NEWKEEP.dashFeel) return; const on = O.fight.rushing && !off; if (off || graphics.reduceShake) { hang.x = hang.z = hang.wide = 0; return; }
    if (on) { hang.x += dx * DF.hang; hang.z += dz * DF.hang; const l = Math.hypot(hang.x, hang.z); if (l > DF.most) { hang.x *= DF.most / l; hang.z *= DF.most / l; } } else { const k = Math.exp(-d * DF.back); hang.x *= k; hang.z *= k; if (Math.hypot(hang.x, hang.z) < .004) hang.x = hang.z = 0; }
    hang.wide += ((on ? DF.wide : 0) - hang.wide) * (1 - Math.exp(-d * (on ? DF.wideIn : DF.wideOut)));
  }
  let shown = null;          // where the boss stood in the last picture of his entrance
  // ---------- one frame of the camera, instead of the high one (js/game/view.js) ----------
  function step(d) {
    if (G.hero && (G.hero.cls || 'warrior') !== WHERE.cls && !ended) { O.stop('The open camera test is made for the Warrior.'); return false; }
    if (!begun && O.playing) { begun = true; lookIn(); }          // the film of the arrival and the start of the game turn him around again: once more, when he may move
    // while a boss makes his entrance the view behind the hero turns to him, so the fight begins with him in the picture and not behind the camera
    const star = bossScene?.active && G.boss && !G.boss.dead && !G.boss.dying ? G.boss.g.position : null; if (star || shown) { const q = star || shown; if (Math.hypot(q.x - P.x, q.z - P.z) > .5) { rig.look(O.yawTo(q.x, q.z), 10); rig.reset(); } shown = star ? { x: star.x, z: star.z } : null; }
    O.hands.look(d); if (!keep) learnRock(d);
    const far = Math.hypot(P.x - was.x, P.z - was.z), jumped = far > 6; if (jumped) { if (keep) rig.look(keep.look()); else if (vale.near) lookIn(); rig.reset(); y = null; } hangBack(d, P.x - was.x, P.z - was.z, jumped);
    if (d > 0 && !jumped) { const k = 1 - Math.exp(-d * 10); v.x += ((P.x - was.x) / d - v.x) * k; v.z += ((P.z - was.z) / d - v.z) * k; } was.x = P.x; was.z = P.z;
    // his height, calmly: the ground he runs on, and only a part of a jump
    const floor = O.jump.roof ? O.jump.y : O.jump.air ? O.jump.floor + (O.jump.y - O.jump.floor) * .45 : lift.air != null ? lift.air : lift.heroY; y = y === null ? floor : y + (floor - y) * (1 - Math.exp(-d * (O.jump.air ? 12 : 9)));
    const foe = O.fight.locked, near = O.near = O.foes(13).filter(e => !e.calm && !e.lab).length, close = near > 0; calm = close ? 1.5 : Math.max(0, calm - d);
    if (foe) aside.reset(); if (foe && rig.hand <= 0 && O.hands.rest > .12) { const p = foe.g.position, m = Math.hypot(p.x - P.x, p.z - P.z), h = O.ground(p.x, p.z) - y + (keep && foe.lift > 0 ? foe.lift * .55 : 0)/* he leaps: the view goes up with him */; rig.ease(O.yawTo(p.x, p.z), clamp(17 - Math.atan2(h + (foe.def?.view?.[0] || 0), Math.max(3, m)) * DEG * .6 - (foe.def?.boss ? 6 : 0), -8, 40), 5.5, d); }
    else if (aside.step(d, !!foe)) swing = 0;          // he dashed past somebody big: js/openCamera/aside.js
    else if (O.hands.pad ? O.hands.rest > C.swingWait && O.hands.side : O.screen.settings.follow && O.hands.rest > C.swingWait && O.run.dir && !O.jump.air) {          // nobody turns the view: it swings in behind him. The mouse or the stick always wins
      const u = rig.yaw / DEG, k = O.hands.pad ? O.hands.side * (O.screen.settings.follow ? 1.5 : 1) : (O.run.dir.x * Math.cos(u) + O.run.dir.z * Math.sin(u)) * O.run.pace * 1.7; swing += (k - swing) * (1 - Math.exp(-d * 5)); rig.drift(swing * C.swing * d); } else swing = 0;
    indoors?.step(d, jumped); const S = O.screen.settings, room = indoors?.room || 0; rig.step(d, { room, tilt: indoors?.pitch, x: P.x - hang.x, z: P.z - hang.z, y, vx: O.jump.air ? 0 : v.x, vz: O.jump.air ? 0 : v.z, far: S.far * (keep && foe?.def?.boss ? keep.rig.boss : 1) * (wide += ((!keep && !room && !lift.hero.under && (foe || G.barFoe)?.def?.view?.[1] || 1) - wide) * (1 - Math.exp(-d * 1.6))) /* a giant is in the fight: the view steps back until he fits */ * (1 - (1 - HOUSE_VIEW.far) * room), fov: S.fov + hang.wide, fight: calm > 0 && !(indoors?.here && peace.on), crowd: Math.min(1, Math.max(0, near - 3) / 5) }); indoors?.look(d); return true;
  }
  // a blow that lands: the view gives way a little along the cut and comes back. The camera itself never stops and never moves from its place
  const give = { x: 0, vx: 0, y: 0, vy: 0 }; O.nudge = (yaw, dip) => { const w = LAND.back.beats * 6.2832; give.vx += yaw * w; give.vy += dip * w; };
  function giveWay(d) { const w = LAND.back.beats * 6.2832; for (let left = Math.min(d, .1); left > 1e-6;) { const h = Math.min(left, 1 / 240); for (const a of ['x', 'y']) { give['v' + a] += (-w * w * give[a] - 2 * LAND.back.loose * w * give['v' + a]) * h; give[a] += give['v' + a] * h; } left -= h; } }
  O.place = cam => { const o = rig.out, k = graphics.reduceShake ? 0 : 1; cam.position.set(o.x, o.y - O.base, o.z); cam.rotation.set(-(o.pitch + give.y * k) / DEG, -(o.yaw + give.x * k) / DEG, 0, 'YXZ'); if (Math.abs(cam.fov - o.fov) > .02) { cam.fov = o.fov; cam.updateProjectionMatrix(); } };
  if (keep) O.hidden = (x, y, z) => keep.hidden(camera.position, x, y, z);          // true = a wall stands before (x, y, z), true heights. Only in a dungeon
  // where it stands and what it looks at, for scenes that hand the picture back (js/game/view.js gameCam)
  O.spot = (pos, look) => { if (ended) return null; const o = rig.out; if (!o.dist) return null; const a = o.yaw / DEG, p = o.pitch / DEG; pos.set(o.x, o.y - O.base, o.z); look.set(o.x + Math.sin(a) * Math.cos(p) * 8, o.y - O.base - Math.sin(p) * 8, o.z - Math.cos(a) * Math.cos(p) * 8); return { pos, look }; };
  Object.defineProperties(O, Object.getOwnPropertyDescriptors({      // not Object.assign: that would ask `flying` and `aiming` only once
    camera(d) { keep?.before?.(d); if (ended || !step(d)) return false; giveWay(d); O.place(camera); if (keep) { if (lift.air != null && !keep.deep) P.y = lift.air; O.settle(camera); G.nell?.part.frame(camera);/* NELLCALL: nobody calls the parts' frame in a dungeon */ G.memories?.frame(camera); if (G.warm && !coverUp()) keep.frame(camera);/* behind the loading screen everything is drawn once, so nothing may be hidden yet */ } return true; },          // KEEP: nobody else tells it that the ground has settled, and he is drawn as high as he jumps
    // the ground moved up or down a little since the camera was placed: put it right before anything is drawn (js/land/bloom/index.js)
    settle(cam) { if (ended || game.stage?.on) return;          /* the Bag shows him in a room of its own: the camera is not ours then, or he stands crooked and beside his window */ if (!keep) O.place(cam); const hide = rig.out.dist < C.fade && !O.jump.dark; if (hide !== O.faded) { O.faded = hide; if (heroModel.body) heroModel.body.visible = !hide; } cardYaw.value = rig.out.yaw / DEG; heroFar.value = rig.out.dist; fightLow.value += ((calm > 0 ? 1 : 0) - fightLow.value) * (1 - Math.exp(-dt * 4)); if (scene.fog && !keep) scene.fog.density = land.farFog; O.screen.bars(cam); O.fight.draw(cam); O.screen.step(dt); },
    walk: () => O.fight.walk(), get flying() { return O.jump.air; }, get aiming() { return O.fight.aiming; },
    pad: (s, d) => O.hands.padStep(s, d), get useKey() { return O.screen.useKey(); }, threat: list => O.fight.threat(list),
    // things to use that the old game only knows by a click: the giant seeds (js/land/bloom/rides.js)
    *things() { if (keep && game.dungeon?.things) yield* game.dungeon.things(); /* NEWKEEP: its doors */ for (const p of vale.parts) if (p.things) yield* p.things(); /* OWNBOAT */ for (const s of vale.parts.find(p => Array.isArray(p.seeds) && p.clickAt)?.seeds || []) if (s.k > .6) yield { x: s.r.from[0], z: s.r.from[1], up: 1.6, far: 4, text: 'Hold on to the seed', run: () => O.hands.use(true) }; },
    stop(why) { ended = true; lend(null); setTurn(null); html.classList.remove('openCam'); O.hands.stop(); O.screen.stop(); O.body.stop(); O.hide.stop(); indoors?.stop(); camera.fov = plain.fov; camera.updateProjectionMatrix(); vale.lookFar = false; G.open = null; if (why) game.toast(why); },
  }));
  globalThis.tfOpen = O;      // for automated checks
  return O;
}
