// THE BOSS DOOR, ENTRANCES AND DEATH SCENES in the game (switch `bossDoor` in js/data/newLooks.js): who stands still, when the fight
// starts, what is saved, and co-op. The scenes themselves: js/boss/entrance.js. Numbers: js/data/bossEntrances.js.
//   the hero comes to the door (js/runs/runDirector.js) -> openDoor -> black: the room, the boss is made -> his act -> the fight
//   the boss falls (js/game/combat.js) -> his death scene -> then the kill counts and the chest appears
import { NEW } from '../data/newLooks.js';
import { ACTS, DOOR, HIS_DOOR, RETRY, SCENE, lasts } from '../data/bossEntrances.js';
import { VESPER_PLACE } from '../data/vesperlock.js';
import { ORREN_PLACE } from '../data/duskGuardian.js';   // THE GUARDIAN
import { BOSS_KITS } from '../data/bossKits.js';
import { createBossDoor } from '../boss/door.js';
import { createScenes } from '../boss/entrance.js';
import { createDeathStage } from '../boss/deathStage.js';
import { cue } from '../boss/sculptMotion.js';
import { layoutRun } from '../runs/runLayout.js';
import { pickRun } from '../runs/runPicker.js';
import { RUNS } from '../data/runs.js';
import { TREASURE } from '../data/treasure.js';
import { $, camera, hemi, scene, sun } from '../core.js';
import { sfx } from '../audio.js';
import { EDIT, ZONE, groundY } from '../world.js';
import { coop } from '../coop/state.js';   // CO-OP
import { menuOpen } from '../menus.js';
import * as THREE from 'three';
import { fx, resetBoss, spawnBoss, BRAINS, G, IS_TOWN, LAB, arrows, burst, clearAim, clearRun, dungeon, enemies, engine, gLoot, gameCam, heroModel, killEnemy, player, poof, poseEnemy, ringFx, st, toggleInv, updPots, visuals } from './index.js';

const HIS = !!NEW.vesperlock && ZONE.id === 'bellwake' && !!ZONE.openVale && !EDIT && !LAB && typeof document !== 'undefined';   // VESPERLOCK: his door stands in the open Vale, with or without the switch `bossDoor`
const OPEN = (ZONE.id === 'bellwake' || ZONE.id === 'newBellwake' && NEW.valeLife) && !!ZONE.openVale && !EDIT && !LAB && typeof document !== 'undefined', GUARD = !!NEW.duskGuardian && OPEN, GUARD_TEST = GUARD && new URLSearchParams(location.search).get('bossTest') === 'orren';   // THE GUARDIAN: Orren in front of the castle gate. He has no boss door
const PLAIN = NEW.captainEnters && !NEW.bossDoor && ZONE.id === 'drownedKeep' && !ZONE.map;   // THE CAPTAIN COMES: his entrance and his death scene, without the boss door
const ON = HIS || GUARD || (NEW.bossDoor || PLAIN || !!ZONE.map?.last?.boss) /* DUNGEON MAPS: somebody lives behind the last door */ && !IS_TOWN && !EDIT && !LAB && !ZONE.openVale && (!!RUNS[ZONE.run] || ZONE.scenes/* a beach has no door: the Lighthouse Crab */) && typeof document !== 'undefined';
const scenes = ON ? createScenes({ scene, camera, player, groundY, burst, ringFx, sfx, cue, hemi, sun, gameCam: () => gameCam(),
  door: () => GUARD && scenes?.cur?.e?.type === 'orren' || GUARD && G.boss?.type === 'orren' ? { lights: (n, now) => G.vale?.dusk?.lights(n, now), update() {} } : door,
  play: (id, x, z, o = {}) => visuals.play(id, { origin: new THREE.Vector3(x, groundY(x, z), z), facing: o.facing || 0, level: o.level || 1, actor: o.actor, overrides: o.overrides || {} }),
  floor: () => BRAINS.emberTyrant.getFloor(),
  pose: (e, dt) => poseEnemy(e, e.def, 9, null, null, false, dt) }) : null;
const gate = HIS ? { x: VESPER_PLACE.door[0], z: VESPER_PLACE.door[1], ux: 0, uz: -1 } : GUARD ? null : ON && !ZONE.scenes ? ZONE.map ? ZONE.layout.final : layoutRun(pickRun(RUNS[ZONE.run], ZONE.runSeed ?? null)).gates.at(-1) : null;
const door = ON && gate && !PLAIN ? createBossDoor({ scene, gate, groundY, zone: ZONE.id }) : null; door?.show(false);
if (HIS) { door.his = HIS_DOOR; door.show(true); }
const lone = ON && NEW.bossDeaths ? createDeathStage({ scene, player, fx }) : null;   // THE NEW KEEP: his last scene belongs to him alone
if (lone && typeof document !== 'undefined') document.body.classList.add('loneDeaths');
const who = () => GUARD_TEST ? 'orren' : HIS ? 'vesperlock' : ZONE.boss || 'captain';

const ARENA_IN = gate ? [gate.x + gate.ux * 7, gate.z + gate.uz * 7] : ZONE.bossSpawn ? [ZONE.bossSpawn[0], ZONE.bossSpawn[1] + 8] : [0, 8];   // where you stand when the door is behind you (the boss test)
let fellTo = '', free = true, friendDone = false, over = 0, queued = null, late = null, sheathed = false;   // free = our own scene is over
const met = type => (G.hero?.metBosses?.[type] || 0) > 0;
const heroYaw = () => gate ? Math.atan2(gate.ux, gate.uz) : Math.PI;   // a beach has no door: he looks north, where the boss stands
function standAt(x, z, yaw) { const p = player.position, ox = camera.position.x - p.x, oz = camera.position.z - p.z; p.set(x, groundY(x, z), z); player.rotation.set(0, yaw, 0); camera.position.x = x + ox; camera.position.z = z + oz; G.moving = G.held = false; st.target = st.pick = null; st.jump = st.dodge = null; st.spin = 0; st.gather = 0; }
// CO-OP: both stand at the door, side by side
function atDoor(out) { const s = coop.on ? (coop.host ? -.95 : .95) : 0, [x, , z] = door.spot(s, out); return [x, z]; }

// ---------- the start of the fight ----------
function release(e) { if (!e) return; e.entering = false; e.roar = 0; if (coop.host) coop.tell('scene', 'free'); }
function sceneOver() {
  free = true; const e = G.boss; if (!e) return;
  if (G.hero) { G.hero.metBosses = { ...G.hero.metBosses, [e.type]: (G.hero.metBosses?.[e.type] || 0) + 1 }; G.saveSoon = true; }
  $('bossBar').style.display = 'block'; for (const c of e.g.children) if (c.isSprite) c.visible = false;
  if (coop.guest) { coop.tell('scene', 'done'); if (!e.entering) release(e); return; }
  over = coop.friend && !friendDone ? SCENE.wait + Math.max(0, lasts(e.type) - 4.6) : 0; if (over <= 0) release(e);
}

export const bossScene = {
  on: !!scenes, door, scenes,
  get active() { return !!scenes?.active; },
  get focus() { return scenes?.focus || null; },   // where the light and the shadows should be (js/game/start.js)
  // The way to the boss: null = this run has no door (js/game/dungeon.js)
  near: h => door && Math.hypot(h.x - gate.x, h.z - gate.z) < DOOR.reach + 1.1 && (h.x - gate.x) * gate.ux + (h.z - gate.z) * gate.uz < .3,
  outside: () => { const [x, , z] = door.spot(0, DOOR.reach + 1.9); return [x, z]; }, yaw: () => heroYaw(),
  ready: on => { door?.show(true); door?.ready(on); door?.open(0); },
  hide: () => door?.show(false),
  openDoor(then) {
    free = false; friendDone = false; over = 0; standAt(...atDoor(DOOR.stand), heroYaw()); toggleInv(false);
    late = null; scenes.playDoor(door, !met(who()), () => { then(); if (late) { const e = late; late = null; this.enter(e); } });
  },
  // VESPERLOCK: he gets up out of his own door (js/bellwake/shutGate.js, the test panel, and again after you fell)
  guard: GUARD, nameOf: id => BOSS_KITS[id].name, wakeOrren(quiet = false) { spawnBoss(quiet, { type: 'orren', at: ORREN_PLACE.spot }); },   // THE GUARDIAN (js/bellwake/duskGate.js)
  his: HIS, wake() { spawnBoss(false, { type: 'vesperlock', at: VESPER_PLACE.door }); },
  // spawnBoss (js/game/bossFight.js): true = his act plays now, so no banner
  enter(e) {
    if (!scenes?.can(e)) { if (scenes?.active) scenes.clear(); return false; }
    if (scenes.kind === 'door') { late = e; e.entering = e.staged = true; e.g.visible = false; $('bossBar').style.display = 'none'; return true; }   // CO-OP: the friend was quicker through the door
    e.g.visible = true; const first = scenes.cur ? scenes.cur.first : !met(e.type); free = false; if (!scenes.active) { friendDone = false; over = 0; }
    e.entering = true; $('bossBar').style.display = 'none'; standStill(); scenes.enter(e, first, sceneOver); return true;
  },
  // killEnemy (js/game/combat.js): true = he dies in his scene first, killEnemy comes again after it
  die(e) {
    if (!scenes?.can(e) || e.buried) return false; if (e.dying) return true;
    e.dying = true; e.hp = 0; e.act = null; e.stun = 0; e.exposed = 0; if (coop.host) coop.tellFoe('falls', e);
    for (const b of Object.values(BRAINS)) b.clear();
    for (const o of enemies) if (o !== e && !o.dead) { clearAim(o); poof(o.g.position.x, o.g.position.z, 1); o.dead = .001; }
    for (const a of arrows) scene.remove(a.m); arrows.length = 0;
    $('bossBar').style.display = 'none'; toggleInv(false); scenes.clear(); queued = null; if (lone) { engine.clear(); st.spin = 0; lone.begin(); }
    (lone?.act || (f => f()))(() => scenes.die(e, () => { lone?.end(); e.buried = true; if (coop.guest) { queued?.(); queued = null; } else killEnemy(e); })); return true;
  },
  // CO-OP, the friend's browser: "he is dead" came while his last scene still plays here. true = it waits for the end.
  hold(e, f) { if (!e?.dying || e.buried || !scenes?.active) return false; queued = f; return true; },
  hear(what) { if (what === 'done') { friendDone = true; if (free && G.boss?.entering) release(G.boss); } else if (what === 'free' && G.boss) { G.boss.entering = false; G.boss.roar = 0; } },
  // the boss test: the hero waits just inside the door, behind the camera of the entrance and with his face to the boss. false = no scenes here
  stand() { if (GUARD_TEST) { standAt(...ORREN_PLACE.back, Math.PI); return true; } if (!scenes || HIS) return false; standAt(ARENA_IN[0], ARENA_IN[1], heroYaw()); return true; },
  // the boss test panel: play one of them again
  show(what) {
    const type = who(), again = () => { if (!(HIS && what === 'door')) resetBoss(); for (const e of enemies) { clearAim(e); scene.remove(e.g); } enemies.length = 0; if (GUARD_TEST) { standAt(...ORREN_PLACE.back, Math.PI); return this.wakeOrren(); } if (HIS) { if (what !== 'door') standAt(...atDoor(DOOR.stand), heroYaw()); return this.wake(); } const c = [ARENA_IN[0], ARENA_IN[1]]; standAt(...c, heroYaw()); late = null; spawnBoss(); };
    if (what === 'die') { if (G.boss && !G.boss.dying) { scenes.clear(); G.boss.entering = false; killEnemy(G.boss); } return; }
    if (G.hero) G.hero.metBosses = { ...G.hero.metBosses, [type]: what === 'later' ? 1 : 0 };
    if (what === 'door') { resetBoss(); this.openDoor(() => { const c = scenes.cur, first = c.first; again(first); }); } else again();
  },
  skip(force) { return scenes?.skip(force) || false; },
  // a controller's X, every frame of a scene. null = no scene runs
  padHold(down) { if (down === null) { padFree = padDown = false; return; } if (!down) padFree = true; const on = down && padFree; if (on !== padDown) { padDown = on; scenes?.press(on); } },
  get waiting() { return !!door && !door.loaded; },   // the loading screen waits for the door (js/game/warmFight.js)
  warm(type, mdl, def) { if (!scenes) return { objects: [], done() {} }; const w = scenes.warm(type, mdl, def); door?.warm(true); return { objects: w.objects, done() { w.done(); door?.warm(false); } }; },
  clear() { if (!scenes) return; lone?.end(); scenes.clear(); free = true; queued = null; over = 0; },
  update(dt) {
    if (!scenes) return; if (lone?.on) lone.act(() => scenes.update(dt)); else scenes.update(dt);
    if (scenes.active) standStill(dt);
    if (over > 0 && (over -= dt) <= 0) release(G.boss);
  },
  camera: dt => !!scenes?.camera(dt),
  clean: () => lone?.hold(),   // js/game/start.js, right before the picture
  // both hands on the leaves: after the hero's own animation (js/game/start.js)
  hands() {
    const on = scenes?.kind === 'door', body = heroModel.body; if (!body) return;
    if (on !== sheathed || on) { sheathed = on; for (const s of ['Right', 'Left']) for (const c of body.getObjectByName(`mixamorig${s}Hand`)?.children || []) if (c.userData.weapon) c.visible = !on; }   // the weapon is put away: two free hands
    if (on) reach(body, scenes.cur);
  },
  get sheathed() { return sheathed; },
  // ---------- a hero who falls at a boss stands at his door again a moment later ----------
  fell() {
    if (!scenes || PLAIN || coop.on || !(dungeon || HIS && G.boss?.type === 'vesperlock' || GUARD && G.boss?.type === 'orren') || !G.boss || G.boss.dying) return false;
    fellTo = G.boss.type; const box = $('dead'); box.classList.add('atDoor'); box.querySelector('p').textContent = fellTo === 'orren' ? 'Back into the court. The fight starts over.' : 'Back to the door. The fight starts over.';
    scenes.fade(0); setTimeout(() => scenes.fade(1, 2.4), RETRY.seconds * 1000 - 500); setTimeout(backToDoor, RETRY.seconds * 1000); return true;
  },
};
function standStill(dt = 0) {
  st.frozen = Math.max(st.frozen || 0, .06); G.moving = G.held = false; st.target = null;
  if (st.jump || st.dodge) { st.jump = st.dodge = null; player.rotation.x = 0; }   // he fell while the hero was in the air: come down, don't hang there for the whole scene
  const p = player.position, floor = groundY(p.x, p.z); if (p.y > floor) p.y = Math.max(floor, p.y - dt * 16);
}
export function backToDoor() {
  const box = $('dead'); if (!st.dead) return;
  for (const gi of [...gLoot]) if (gi.take) gi.take(true); else if (st.inv.length < TREASURE.bagSize) st.inv.push(gi.it);   // nothing left on the ground is lost
  engine.clear(); clearRun(); st.hp = st.maxHp; st.pots = Math.max(st.pots, RETRY.potions); updPots();
  if (fellTo === 'orren') { standAt(...ORREN_PLACE.back, Math.PI); G.vale.dusk?.again(); G.bannerT = .001; $('wave').textContent = ZONE.id === 'bellwake' ? 'Larkglass Castle' : 'The castle'; /* clearRun put the name of the last bell on the screen */ } else if (HIS) { const spot = door.spot(0, 6.2); standAt(spot[0], spot[2], heroYaw()); G.vale.gate?.again(); } else dungeon.start(dungeon.rooms.length - 1, { wait: true }); scenes?.fade(0, 2.6);
  box.style.display = 'none'; box.classList.remove('atDoor'); box.querySelector('p').textContent = 'Your hero keeps their level, gear and gold.';
  G.running = !menuOpen(); G.paused = !G.running;
}

// Two hands flat on the leaves, pushing as they give way.
const a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion(), idq = new THREE.Quaternion();
function point(body, from, to, dir, k) {
  const f = body.getObjectByName(from), t = body.getObjectByName(to); if (!f || !t) return;
  f.updateWorldMatrix(true, true); f.getWorldPosition(a); t.getWorldPosition(b); b.sub(a).normalize(); q.setFromUnitVectors(b, dir).slerp(idq, 1 - k);
  f.parent.getWorldQuaternion(pq); f.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); f.updateMatrixWorld(true);
}
const dir = new THREE.Vector3();
function reach(body, c) {
  const k = Math.min(1, .55 + c.t * 3), push = Math.min(1, Math.max(0, (c.t - c.T.push) / (c.T.open - c.T.push))), nx = -gate.uz, nz = gate.ux;
  for (const [side, s] of [['Left', -1], ['Right', 1]]) {
    dir.set(gate.ux + nx * s * .34, .12 - .25 * (1 - push), gate.uz + nz * s * .34).normalize(); point(body, `mixamorig${side}Arm`, `mixamorig${side}ForeArm`, dir, k);
    dir.set(gate.ux - nx * s * .1, .42, gate.uz - nz * s * .1).normalize(); point(body, `mixamorig${side}ForeArm`, `mixamorig${side}Hand`, dir, k);
  }
}

// ---------- hold Space, or X on a controller (js/game/pad.js), to skip. Every other key does nothing until the scene is over ----------
// Only a press that begins during the scene counts: a key still down from the fight sends repeats, those are not a new press.
let mine = false;   // Space went down in the scene. It stays ours until it is let go, so it doesn't become a jump afterwards
if (scenes) {
  const eat = ev => { ev.stopImmediatePropagation(); if (ev.type === 'keydown') ev.preventDefault(); }, space = ev => ev.code === 'Space' || ev.key === ' ';
  addEventListener('keydown', ev => {
    if (mine && space(ev) && ev.repeat) return eat(ev);
    if (!scenes.active || G.film) return;   /* SCENE VIEWER: it has the keys */ if (/^(Shift|Control|Alt|Meta|F\d+)/.test(ev.key)) return;
    if (space(ev) && !ev.repeat) { mine = true; scenes.press(true); } eat(ev);
  }, true);
  addEventListener('keyup', ev => { if (!mine || !space(ev)) return; mine = false; scenes.press(false); }, true);
  addEventListener('blur', () => { mine = false; scenes.press(false); });
  addEventListener('pointerdown', ev => { if (scenes.active && !G.film) eat(ev); }, true);
}
let padFree = false, padDown = false;   // the same for a controller: the button has to be let go once before it counts
globalThis.tfScene = bossScene;   // for automated checks
