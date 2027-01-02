// CO-OP: two players in one fight. This file ties the connection (js/coop/) to the game: the friend, going down and being
// raised, restarting a room together, the messages, and leaving. The enemies are in coopFoes.js. Solo play never gets here.
//   host   runs rooms, enemies and the boss, and tells the guest what happened
//   guest  watches that a moment late (js/coop/playback.js), but moves, dodges and hits on its own screen without waiting
import { coop } from '../coop/state.js';
import { createPlayback, mix, mixAngle } from '../coop/playback.js';
import { createFriendView, createDownLook, LYING } from '../coop/friendView.js';
import { createTurnMark } from '../coop/turnMark.js';
import { createPings } from '../coop/pings.js';
import { createTeamHelp } from '../coop/teamHelp.js';
import { status, HERO } from '../status/store.js';
import { bonus } from '../pets/petBonuses.js';
import { SCHEMES } from '../data/controls.js';
import { createPanel } from '../coop/panel.js';
import { createGate } from '../coop/gate.js';   // TOGETHER IN TOWN
import { endTrip, startTrip } from '../coop/trip.js';
import { NEW } from '../data/tonight.js';
import { TIERS } from '../data/scaling.js';   // STORY
import { difficulty } from '../menus.js';
import { canDual } from '../dualRules.js';
import { leave as cover } from '../ui/loading.js';
import { createFriendLooks, gearOf, share } from '../coop/sharedLooks.js';
import { strongHero } from '../coop/strongHero.js';
import { createStoneFx } from '../fx/stoneFx.js';
import { createMarkLooks } from '../items/markLooks.js';
import { createWeaponLooks } from '../stones/weaponLooks.js';
import { COOP } from '../data/coop.js';
import { mapFor } from '../data/mapWish.js';   // DUNGEON MAPS
import { ABILITIES } from '../data/abilityUpgrades.js';
import { claimOverflow } from '../treasure.js';
import { TOWN_ID, destinationOf, travelURL } from '../travel.js';
import { createPetFollow } from '../pets/petFollow.js';
import { activePet } from '../pets/petProgress.js';
import { RAR } from '../data/items.js';
import { modelFor } from '../data/gear.js';
import { moveDir } from '../controls/moveKeys.js';
import { resetStreak } from '../comboRules.js';
import { lookOf } from '../looks/heroLooks.js';
import { menuOpen } from '../menus.js';
import { loadHero, newHero } from '../save.js';
import { $, camera, glowTex, scene } from '../core.js';
import { sfx } from '../audio.js';
import { ZONE, collide, groundY, walkable } from '../world.js';
import { TREASURE } from '../data/treasure.js';
import * as THREE from 'three';
import { holds as titleHolds } from '../zoneTitle/zoneTitle.js';
import { healOf } from '../roundUp.js';
import { BRAINS, G, STATUS_HEARS, TIER, bossScene, GUEST_HEARS, HOST_HEARS, PARAMS, ackHits, addFx, announceAll, applyHero, banner, bossChest, burst, clearRun, dragFoes, dungeon, engine, foePicture, freshHits, friendGathers, friendRallies, friendSound, friendWarWeapon, 
  forgetFoes, gLoot, heavyLanding, heroModel, heroSnapshot, inv, moveFoes, moveTo, petFollow, player, recalcStats, saveNow, st, travel, stones, tellAgain, toast, toggleInv, ultimateOf, updPots, visuals, aim, hasAim, refreshAim, enemies, foeOf, num } from './index.js';

// STORY: the host's difficulty counts for both. Told when the friend comes in and whenever it changes in town
if (coop.host && NEW.storyMode) coop.tierChanged = () => { const id = ZONE.kind === 'town' ? G.hero?.scaling?.tier || 'normal' : TIER(); if (coop.friend) coop.tell('tier', id); };
const R = COOP.raise, colors = COOP.down[ZONE.id] || COOP.down.drownedKeep, now = () => performance.now() / 1000;
const r2 = v => Math.round(v * 100) / 100, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// A place without dungeon rooms (a town, the start island): nothing to start, clear or win there, the two just stand side by side.
const rooms = dungeon || { info: () => ({ cur: 0, state: ['cleared'] }), start() { stand(...coop.place(...ZONE.playerStart, 0)); }, follow() {}, won() {} };
const play = coop.on ? createPlayback() : null, view = coop.on ? createFriendView({ scene, glowTex, groundY, colors }) : null;
const turn = coop.on && NEW.coopAggro ? createTurnMark({ scene, groundY }) : null;   // whose turn it is with the boss
const pings = coop.on && NEW.coopTeam ? createPings({ scene, camera, groundY, sfx }) : null;
const friendPet = coop.on && coop.demo ? createPetFollow({ scene, getPlayer: () => view.root, groundY }) : null;   // DEMO: the friend's pet walks beside them
const mine = coop.on ? createDownLook({ scene, glowTex, groundY, colors }) : null, panel = coop.on ? createPanel({ sfx }) : null;
// the friend's Awakenings, Tidestones and stoneword, drawn from what their browser says (looks only)
const spot = (x, z) => new THREE.Vector3(x, groundY(x, z), z), looks = coop.on ? createFriendLooks({ burst, sfx, color: (...c) => new THREE.Color(...c),
  play: (id, o) => visuals.play(id, { origin: spot(o.x, o.z), level: o.level, overrides: o.overrides, actor: o.actor && { get position() { return spot(o.actor.x, o.actor.z); }, get done() { return o.actor.done; } } }),
  stoneFx: createStoneFx({ play: (id, o) => visuals.play(id, o), addFx, groundY, player: view.root }),
  markFx: createMarkLooks({ scene, player: view.root, groundY, addFx, body: () => view.model.body, play: () => {} }),   // TIDEMARKS: the plain effects come as looks already
  power: friendWarWeapon, soundOf: friendSound, weaponLooks: createWeaponLooks({ scene, heroModel: view.model, player: view.root, sfx }) }) : null;
// TOGETHER IN TOWN: "Are you ready?", and off they go, both of them
const gate = coop.on && coop.demo && NEW.coopTown ? createGate({ sfx, say: t => panel.say(t), leave: goTogether, hold(on) { G.moving = G.held = false; st.target = st.pick = null; const stop = on && ZONE.kind === 'town' || menuOpen(); G.running = !stop; G.paused = stop; } }) : null;
coop.gate = gate;
let out = [], n = 0, sendT = 0, readySaid = false, friendReady = null, heard = 0, ping = null, pingT = 0, lostT = -1, retryT = 0;
let wish = null, lookKey = '', readyT = 0;   // DEMO: somebody wants to go again { mine, theirs, t, all }, what the friend was last told about our looks
let tipped = false, tipT = 0;   // the one line about T
let want = false, raiseT = 0, tellT = 0, raising = 0, safeT = 0, wipeT = 0, wonT = -1, waitT = 0, waited = 0, remindT = 0, keepT = 5, gear = null;

// ================= messages =================
coop.tell = (...e) => { out.push(e); };
function flush() {
  if (!out.length || !coop.link?.open) { if (!coop.link?.open) out = []; return; }
  coop.link.send({ k: 'e', t: now(), e: out }); out = [];
}
function hear(m) {
  heard = now();
  if (m.k === 'e') for (const e of m.e) { if (coop.guest && !NOW.has(e[0]) && coop.live) play.event(m.t, e, heard); else if (coop.host && LATER.has(e[0])) play.event(m.t, e, heard); else act(e); }
  else if (m.k === 's') { if (coop.friend || coop.guest) play.picture(m.t, m.n, { h: m.h, f: new Map((m.f || []).map(r => [r[0], r])), ack: m.ack }, heard); if (coop.friend) latest(m.h); }
  else if (m.k === 'hello') { if (coop.host) coop.link.send({ k: 'hello', build: COOP.build, name: coop.name, seed: coop.seed, strong: coop.strong, map: mapFor(COOP.zone) || undefined, demo: coop.demo, id: coop.heroId || undefined }); }   // the friend refreshed the page and is in the lobby again
  else if (m.k === 'ping') coop.link.quick({ k: 'pong', t: m.t }); else if (m.k === 'pong') { const p = (heard - m.t) * 1000; ping = ping == null ? p : ping + (p - ping) * .3; }
}
// The guest plays everything at its moment, except these; the host plays everything at once, except the friend's moves.
// These the Warrior's own code draws; every other ability runs in the ability engine, which tells the friend what it drew and sounded like by itself.
const BY_HAND = new Set(['arcDamage', 'movingPulseDamage', 'leapImpact', 'rallyImpact', 'dodge']);
const NOW = new Set(['tier', 'ping', 'gate', 'go', 'raised', 'raising', 'found', 'down', 'gear', 'bye']), LATER = new Set(['cast', 'gather', 'land', 'fx', 'statuses']);   // STATUS
const HEAR = {
  ready(f) { friendReady = f; readyT = 0; if (f.look) view.model.setLook(f.look); if (coop.host) freshHits(); },   // their body starts loading now
  go(o) { begin2(o); },
  restart(room) { again(room); },
  room(what, v) { rooms.follow(what, v); },
  boss(name, ...a) { BRAINS[G.boss?.type]?.mirror?.(name, a); },
  scene(what) { bossScene.hear(what); },   // BOSS SCENES
  standup() { if (st.dead) getUp(1); },
  say(t) { toast(t); },
  tier(id) { if (!coop.guest || !TIERS[id]) return; const was = coop.tier; coop.tier = id; difficulty(); if (id !== was && (id !== 'normal' || was)) panel.say(`${coop.friend?.name || coop.friendName || 'Your friend'} plays on ${TIERS[id].name}, so you both do.`); },   // STORY
  pull(x, z) { if (!st.dead) stand(x, z); },
  // the size and rank of the friend's ability come along: theirs may be stronger than ours
  gather(id, rank) { if (coop.friend) { friendGathers(id, rank, view.root); view.model.ability(id, 1.2); } },   // ULTIMATES: the wind-up; the blow comes as `cast` and `fx`
  cast(k, ang, id, rank, radiusM, durationSeconds, buffSeconds) {
    const a = { id, rank, radiusM, durationSeconds }, f = coop.friend; if (!f) return;
    if (k === 'R' && ultimateOf({ id, weight: 'ultimate' })) { if (buffSeconds) friendRallies(buffSeconds); return; }
    if (!BY_HAND.has(ABILITIES[id]?.effect)) { view.model.ability(id, durationSeconds); return; }
    if (k === 'E') sfx('jumpNew|jump'); else visuals.cast(k === 'S' ? 'Space' : k, view.root, a, ang);
    if (k === 'Q') sfx('cleave'); if (k === 'W') sfx('spin'); if (k === 'R') sfx('warcry');
    view.model.ability(a.id, a.durationSeconds);
  },
  land(rank, radiusM) { if (coop.friend) { sfx('landBig|land'); visuals.cast('E', view.root, { rank, radiusM }); } },
  fx(...a) { if (coop.friend) looks.hear(...a); },
  ...STATUS_HEARS,   // STATUS: what the friend's hero has, and what they did to an enemy (js/game/statuses.js)
  gear(w) { wear(w); },
  aid(what, seconds, much, radius) { coop.team?.hear(what, seconds, much, radius, coop.friend?.name || 'Your friend'); },   // TOGETHER: what their ability does for us
  ping(kind, x, z, nid) { if (coop.friend) pings?.add(kind, spotOf(kind, x, z, nid, false), false, coop.friend.name); },
  look(l, pet) { view.model.setLook(l); friendPet?.setPet(pet?.[0] || null, pet?.[1]); },   // DEMO: dyes from the Wardrobe, and the pet
  demo(...a) { G.demo?.hear?.(...a); },   // DEMO: js/demo/coop.js
  again() { wants('theirs'); },
  gate(...a) { gate?.hear(...a); },   // TOGETHER IN TOWN
  down() { const f = coop.friend; if (!f) return; f.dead = true; f.sure = now() + .7; f.raising = 0; sfx('death'); panel.say(f.name + ' is down! Click them to raise them.'); },
  raising(k) { raising = k; },
  raised() { if (st.dead) { getUp(R.health); panel.say(coop.friend.name + ' raised you.'); } },
  up() { const f = coop.friend; if (f) { f.dead = false; f.sure = now() + .7; } },
  found(name, rar) { if (coop.friend) panel.say(coop.friend.name + ' found ', { text: name, rar }); },
  bye() { lose('left'); },
};
if(view)view.model.onLand=(at,color)=>heavyLanding(at,color);   // TWO HANDS
const worn = () => gearOf(st.eq.weapon, st.two ? st.eq.left : null, canDual(G.hero));   // DUAL
function wear(w) { view.model.setGear({ weapon: modelFor(w?.name, w?.shape), rar: w?.rar, off: w?.left ? modelFor(w.left.name, w.left.shape) : null, ...(w?.dual && { dual: true, offRar: w.left?.rar }) }); looks.wear(w); }
function act(e) { const [what, ...a] = e; (HEAR[what] || (coop.host ? HOST_HEARS : GUEST_HEARS)[what])?.(...a); }

// ================= helping and pointing (switch coopTeam) =================
if (pings) {
  coop.team = createTeamHelp({ tell: (...a) => { if (coop.friend) coop.tell(...a); }, me: () => player.position, friendAt: () => coop.friend.at, dead: () => st.dead, say: t => panel.say(t),
    tellStatus: o => status.set(HERO, 'warCry', o),
    heal(v) { const h = healOf(v * (1 + bonus('healingReceived') + stones.stat('heal') + (st.healBonus || 0)), st.hp, st.maxHp); if (h < 1) return 0; st.hp = Math.min(st.maxHp, st.hp + h); num('+' + h, player.position); visuals.play('heal', { origin: player.position, actor: player, level: 1 }); sfx('potion'); return h; } });
  for (const s of Object.values(SCHEMES)) s.help.push(['Show your friend something', `${COOP.ping.label} · hold for more`]);
  const busy = e => e.repeat || e.ctrlKey || e.metaKey || e.altKey || !coop.live || !coop.friend || menuOpen() || inv.classList.contains('open') || $('treasure').open || document.querySelector('dialog[open]') || e.target.closest?.('input,textarea,[contenteditable]');
  addEventListener('keydown', e => { if (e.code === COOP.ping.key && !busy(e)) { e.preventDefault(); pings.press(); } });
  addEventListener('keyup', e => { if (e.code !== COOP.ping.key) return; const k = pings.release(); if (k === 'tap') coop.pointAt(); else if (k) point(k); });
  addEventListener('blur', () => pings.cancel());
  // the friend and the signs on the maps
  coop.pins = () => { const f = coop.friend; return [...(f ? [{ at: [f.x, f.z], name: f.name, detail: f.dead ? 'Down' : '', icon: f.dead ? 'heart' : 'shield', color: f.dead ? '#ff9a88' : COOP.ping.colors.theirs }] : []),
    ...pings.list.map(p => ({ at: [p.last.x, p.last.z], name: COOP.ping.words[p.kind].say, icon: COOP.ping.words[p.kind].icon || 'bell', color: COOP.ping.colors[p.mine ? 'mine' : 'theirs'], minor: true }))]; };
  // a tap: the enemy under the cursor, else the ground there. Down on the floor it can only mean one thing.
  coop.pointAt = () => {
    if (!coop.live || !coop.friend) return; if (st.dead) { point('help'); return; }
    refreshAim(); let best = null, d = Infinity; for (const e of enemies) { if (e.dead || !e.nid || e.entering) continue; const q = Math.hypot(e.g.position.x - aim.x, e.g.position.z - aim.z) - COOP.ping.reach * (e.def.size || 1); if (q < 0 && q < d) { d = q; best = e; } }
    if (best) point('foe', best); else point('here');
  };
}
let pointT = 0;
function point(kind, e) {
  if (!coop.live || !coop.friend || now() - pointT < COOP.ping.every) return; pointT = now();
  const p = kind === 'help' || !hasAim ? player.position : aim; pings.add(kind, spotOf(kind, p.x, p.z, e?.nid, true), true, coop.name); coop.tell('ping', kind, r2(p.x), r2(p.z), e?.nid || 0);
}
// Where a sign stands: an enemy and a hero who calls for help walk, the rest stays put.
function spotOf(kind, x, z, nid, own) {
  if (kind === 'foe') return () => { const e = foeOf(nid); return e && !e.dead ? { x: e.g.position.x, z: e.g.position.z, up: 1.5 + 1.5 * (e.def.size || 1), size: .8 + .5 * (e.def.size || 1) } : null; };
  if (kind === 'help') return () => { const q = own ? player.position : coop.friend || { x, z }; return { x: q.x, z: q.z, up: 2.9 }; };
  return () => ({ x, z });
}

// ================= the two heroes =================
// Our own hero, as the friend sees it: x, y, z, turn, flags, health, most health, swing, level, walking speed
function picture() {
  const p = player.position, busy = menuOpen() || inv.classList.contains('open') || $('treasure').open || !!G.demo?.closing?.on || !!G.demo?.talking;
  const f = (G.heroWalk && !st.dead && !busy ? 1 : 0) | (st.spin > 0 ? 2 : 0) | (st.jump ? 4 : 0) | (st.dodge ? 8 : 0) | (st.dead ? 16 : 0) | (busy ? 32 : 0);
  return [r2(p.x), r2(p.y), r2(p.z), r2(player.rotation.y % 6.2832), f, Math.ceil(st.hp), st.maxHp, r2(st.swing), st.lvl, r2(1.15 * (1 + st.ms))];
}
// The newest word on the friend: what enemies aim at and the health in the corner.
function latest(h) {
  const f = coop.friend; f.at.x = h[0]; f.at.z = h[2]; f.at.jump = !!(h[4] & 4); f.hp = h[5]; f.max = h[6]; f.lvl = h[8];
  if (now() > (f.sure || 0)) f.dead = !!(h[4] & 16);
}
function showFriend(dt) {
  const f = coop.friend, S = play.around(); if (!f) return;
  if (S) {
    const a = S.a.h, b = S.b.h, k = S.k, F = S.now.h[4];
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 2.8 /* a blink doesn't slide */) { f.x = b[0]; f.y = b[1]; f.z = b[2]; } else { f.x = mix(a[0], b[0], k); f.y = mix(a[1], b[1], k); f.z = mix(a[2], b[2], k); }
    f.rot = mixAngle(a[3], b[3], Math.min(1, k)); f.walk = !!(F & 1); f.spin = !!(F & 2); f.jump = !!(F & 4); f.dodge = !!(F & 8); f.menu = !!(F & 32); f.swing = S.now.h[7]; f.speed = S.now.h[9];
  }
  f.raising = raiseT / R.seconds;
  view.update(f, dt); friendPet?.update(dt, true); looks.update(dt, f.spin && !f.dead);
}
coop.heroes = () => { const a = []; if (!st.dead) a.push({ x: player.position.x, z: player.position.z, jump: !!st.jump, me: true }); if (coop.friend && !coop.friend.dead) a.push(coop.friend.at); return a; };
coop.levels = () => coop.demo ? [Math.max(coop.lift, st.lvl)] : coop.friend ? [st.lvl, coop.friend.lvl || st.lvl] : [st.lvl];
// Two spots side by side at a room's door: the host on the left, the guest on the right.
coop.place = (x, z, yaw) => {
  const s = coop.host ? -.9 : .9, q = { x: x + Math.cos(yaw) * s, z: z - Math.sin(yaw) * s }, w = { ...q }; collide(w, .45);
  return walkable(w.x, w.z) && dist(w, q) < .4 ? [w.x, w.z] : [x, z];
};
function stand(x, z) { const p = player.position, ox = camera.position.x - p.x, oz = camera.position.z - p.z; p.set(x, groundY(x, z), z); camera.position.x = x + ox; camera.position.z = z + oz; G.moving = false; st.target = null; }

// ================= moving on together =================
coop.hold = () => st.dead || !!coop.friend?.dead;
coop.waiting = (inside, dt) => {   // the host's room director: someone is through the gate and someone isn't
  waited = 2; waitT += dt; remindT -= dt;
  const f = coop.friend; if (!f) return;
  const missing = st.dead ? coop.name : f.dead ? f.name : inside[0].me ? f.name : coop.name, down = coop.hold();
  if (remindT <= 0 && waitT > .8) { remindT = COOP.gather.remindEvery; const t = down ? `Raise ${missing} before you go on` : `Waiting for ${missing}`; toast(t); coop.tell('say', t); }
  if (!down && waitT > COOP.gather.pullAfter) { waitT = 0; if (inside[0].me) coop.tell('pull', r2(player.position.x), r2(player.position.z)); else stand(f.at.x, f.at.z); }
};

// ================= going down and being raised =================
coop.goDown = () => { coop.team?.clear();
  st.dead = true; st.target = st.pick = st.hit = null; st.spin = 0; st.jump = st.dodge = null; st.frozen = 0; G.moving = G.held = G.heroWalk = false; want = false; raiseT = raising = 0;
  resetStreak(st.streak); toggleInv(false); G.running = !menuOpen(); G.paused = !G.running;
  const p = player.position; p.y = groundY(p.x, p.z) + .22; player.rotation.set(...LYING.turn); heroModel.paused = true; mine.show(true); sfx('death'); coop.tell('down');
};
function getUp(share) {
  st.dead = false; st.hp = Math.max(1, Math.round(st.maxHp * share)); safeT = R.safeSeconds; st.invuln = safeT; st.safeShown = performance.now() + safeT * 1000; standUp(); raising = 0; sfx('levelup'); coop.tell('up');
  G.running = !menuOpen() && !inv.classList.contains('open'); G.paused = !G.running;
}
function standUp() { const p = player.position; p.y = groundY(p.x, p.z); if (st.dead || heroModel.paused) player.rotation.set(0, 0, 0); heroModel.paused = false; mine.show(false); panel.down(null); }
const body = f => ({ x: f.x + LYING.x, z: f.z + LYING.z });
coop.clickAt = p => {
  const f = coop.friend; want = false;
  if (!f?.dead || st.dead || dist(p, body(f)) > R.click) return false;
  want = true; st.target = null; G.held = false; moveTo.set(f.x + LYING.x, 0, f.z + LYING.z); G.moving = dist(player.position, body(f)) > R.stopAt; return true;
};
coop.cast = (k, a, ang) => { want = false; coop.tell('cast', k, r2(ang), a.id, a.rank || 0, a.radiusM, a.durationSeconds, a.selfBuffSeconds); };
coop.friendBody = () => view.model.body; coop.friendModel = () => view.model;   // (for the checks)
export const friendModel = () => view?.model;   // for automated checks
function raiseFriend(dt) {
  const f = coop.friend;
  if (want && (!f?.dead || st.dead || moveDir() || st.target)) want = false;
  if (want) {
    const at = body(f), d = dist(player.position, at); if (d <= R.stopAt) G.moving = false;
    if (d <= R.reach && !G.moving) { raiseT += dt; player.rotation.y = Math.atan2(at.x - player.position.x, at.z - player.position.z); } else if (!G.moving) want = false;
  } else raiseT = Math.max(0, raiseT - dt * 3);
  if ((tellT -= dt) <= 0 && (raiseT > 0 || tellT > -9)) { tellT = raiseT > 0 ? .1 : -9; coop.tell('raising', r2(raiseT / R.seconds)); }
  if (raiseT >= R.seconds) { want = false; raiseT = 0; f.dead = false; f.sure = now() + .7; coop.tell('raising', 0); coop.tell('raised'); sfx('levelup'); panel.say('You raised ' + f.name + '.'); }
}
// Everyone is down: the host starts the room over (in a cleared room, or after the boss, you simply get up).
function wipe(dt) {
  if (!st.dead || (coop.friend && !coop.friend.dead)) { wipeT = 0; return; }
  if ((wipeT += dt) < COOP.wipe.wait) return; wipeT = 0;
  const I = rooms.info();
  if (G.bossBeaten || I.state[I.cur] === 'cleared') { if (coop.friend) { coop.tell('standup'); coop.friend.dead = false; coop.friend.sure = now() + .7; } getUp(1); return; }
  coopRestart(I.cur);
}
// Start room `room` over (or the whole run): both browsers do this at the same moment of the fight.
export function coopRestart(room) { coop.tell('restart', room); again(room); }   // also for automated checks
function again(room, back) {
  if (coop.demo && room === 0 && G.bossBeaten) keepTreasure(); G.demo?.fresh?.(); wish = null;
  for (const gi of [...gLoot]) if (st.inv.length < TREASURE.bagSize) { st.inv.push(gi.it); coop.found(gi.it); }   // nothing left on the ground is lost
  engine.clear(); clearRun(); forgetFoes(); coop.team?.clear(); pings?.clear(); wonT = -1; panel.card(null); G.runFoe = null;
  standUp(); st.hp = st.maxHp; st.pots = Math.max(st.pots, COOP.wipe.potions); updPots(); if (coop.friend) { coop.friend.dead = false; coop.friend.sure = now() + .7; } raiseT = raising = 0; want = false; waitT = 0;
  if (room === 0) G.run = { id: G.hero.id + '-' + Date.now(), gold: 0, items: [], kills: 0, test: G.quickHero, died: false };
  bossScene.clear(); rooms.start(room, { inside: back }); G.running = !menuOpen(); G.paused = !G.running;
}
coop.won = () => { wonT = 0; if (st.dead) getUp(1); };

// ================= loot messages =================
const RARE = ['rare', 'epic', 'legendary', 'named'];
coop.found = it => {
  if (!it || !RARE.includes(it.rar)) return;
  panel.say('You found ', { text: it.name, rar: it.rar }); coop.tell('found', it.name, it.rar);
};

// ================= starting, losing and finding each other =================
const petOf = () => { const id = petFollow.current(); return id ? [id, activePet(G.hero)?.form] : null; };
const BYE = coop.demo ? 'Go home' : 'Leave', KEEP = 'tf_coop_hero', me = () => ({ name: G.hero.name, lvl: st.lvl, look: lookOf(G.hero), gear: worn(), shield: stones.shieldUp, pet: coop.demo ? petOf() : undefined });
coop.begin = () => {
  document.querySelector('#pause h2').textContent = 'The fight goes on';   // the menu doesn't pause a co-op game
  if (coop.demo) { beginDemo(); return; }
  let h = null; try { const s = JSON.parse(sessionStorage.getItem(KEEP)); if (coop.guest && s?.code === coop.code) h = s.hero; } catch (e) { /* nothing kept */ }   // the guest refreshed the page
  h ??= Object.assign(newHero({ name: coop.name, cls: COOP.cls }), { lvl: COOP.level, pots: COOP.potions });
  if (PARAMS.has('strong') && h.lvl < COOP.strong.level) strongHero(h, coop.host ? 'host' : 'guest');   // ?coop&strong: test heroes with every upgrade
  const dye = COOP.dye[coop.host ? 'host' : 'guest']; if (dye) h.cosmetics.wardrobe.dye = { ...dye };
  G.quickHero = true; applyHero(h); G.quickHero = true; G.run = { id: h.id, gold: 0, items: [], kills: 0, test: true, died: false }; clearRun(); rooms.start(0); st.hp = st.maxHp; updPots(); G.running = true; G.paused = false;
  listen();
};
// DEMO: his own hero from the demo's drawer, saved like always. His place in his own story stays what it was: only the zone of this visit is the Keep.
function beginDemo() {
  document.getElementById('coop').classList.add('demo'); const h = loadHero(coop.heroId), home = h.zone; G.quickHero = false; applyHero(h); h.zone = home; coop.lift = st.lvl;
  st.pots = Math.max(st.pots, COOP.demo.potions); G.run = { id: h.id + '-' + Date.now(), gold: 0, items: [], kills: 0, test: false, died: false };
  clearRun(); rooms.start(0); st.hp = st.maxHp; updPots(); G.running = true; G.paused = false; saveNow(); listen();
}
function listen() {
  const L = coop.link; L.onMessage = hear; L.onClose = lose; L.onOpen = () => { readySaid = false; heard = now(); };
  for (const m of coop.early || []) hear(m); coop.early = null; if (coop.lostEarly) lose('left');
  addEventListener('pagehide', () => { keepHero(); if (coop.moving) return; try { out.push(['bye']); flush(); } catch (e) { /* closing anyway */ } });
};
const keepHero = () => { if (coop.demo) { saveNow(); return; } if (!coop.guest || !G.hero) return; try { sessionStorage.setItem(KEEP, JSON.stringify({ code: coop.code, hero: heroSnapshot() })); } catch (e) { /* storage blocked */ } };
function meet(f) {
  const had = coop.friend; coop.friend = had || { x: player.position.x, y: 0, z: player.position.z, rot: 0, hp: 1, max: 1, at: { friend: true, x: player.position.x, z: player.position.z, jump: false }, sure: 0 };
  Object.assign(coop.friend, { name: f.name, lvl: f.lvl, dead: false, root: view.root }); view.model.setLook(f.look); friendPet?.setPet(f.pet?.[0] || null, f.pet?.[1]); lookKey = ''; wear(f.gear); if (f.shield) looks.hear('stone', 'shield', [true]); view.show(true); play.reset(); heard = now(); lostT = -1; panel.card(null);
}
// Host: both players have loaded. The first time, the run starts; later (a lost connection, a refresh) the friend drops in where we are.
function go() {
  const again1 = coop.live; meet(friendReady); friendReady = null;
  coop.tierChanged?.();   // STORY
  if (!again1) { coop.live = true; coop.tell('go', { me: me(), room: 0, fresh: true }); again(0); return; }
  const I = rooms.info(), p = player.position;
  coop.tell('go', { me: me(), room: I.cur, cleared: I.state[I.cur] === 'cleared' && !G.bossBeaten, won: G.bossBeaten, at: [r2(p.x), r2(p.z)] });
  dungeon?.tellAll?.();   // DUNGEON MAPS: what is open, solved and flooded
  tellAgain(); announceAll(); if (G.boss?.phase > 1) coop.tell('boss', 'phase', G.boss.phase);
  panel.say(coop.friend.name + ' is back.');
}
function begin2(o) {
  meet(o.me); coop.live = true; again(o.room, !o.fresh);
  if (o.fresh) return;
  if (o.cleared) rooms.follow('cleared', o.room); if (o.won) { G.bossBeaten = true; rooms.won(); wonT = 0; }
  if (o.at) stand(...o.at);
}
function lose(why) {
  if (coop.moving) return;   // TOGETHER IN TOWN: both are on their way
  if (!coop.friend && !coop.lostEarly) { if (!coop.live && coop.host) panel.card('wait', 'Waiting for your friend', 'They left before the game started. They can join again with the code ' + coop.code + '.', null, { label: BYE, go: coop.leave }); if (coop.live || coop.host) return; }
  coop.lostEarly = false; const name = coop.friend?.name || coop.friendName; coop.friend = null; gate?.lost(); view.show(false); looks.clear(); share.clear(); out = []; want = false; raiseT = 0; readySaid = false; ping = null;
  coop.link?.drop?.();
  if (coop.host) { panel.say(`${name} ${why === 'left' ? 'left' : 'lost the connection'}. You can keep playing. They can come back with the code ${coop.code}.`); return; }
  if (coop.demo) {
    saveNow(); friendPet?.setPet(null);
    // the Captain is down: nothing here needs the host any more, so the cards, the page and the walk home stay
    if (G.bossBeaten) { panel.say(name + ' went home. Take your time.'); return; }
    if (why === 'left' && !gate) { coop.live = false; lostT = -1; panel.card('gone', name + ' had to go', 'The fight stops here, but everything you earned is yours: levels, gold, stones and weapons.', { label: 'Go home', go: coop.leave }, null); return; }
  }
  coop.live = false; lostT = 0; retryT = 1; panel.card('lost', gate && why === 'left' ? name + ' left' : 'Connection lost', gate && why === 'left' ? 'Waiting a moment, in case they come right back. Everything you earned is saved.' : 'Trying to reach your friend again…', null, { label: BYE, go: coop.leave });
}
// DEMO: what waits in an unopened chest goes into the Bag (too full = it waits behind the Bag's button)
function keepTreasure() { const t = G.hero?.treasure; if (!t) return; claimOverflow(G.hero, st.inv); t.seen = true; }
// DEMO: each goes home to their own Applebell with everything they earned. title = to the title screen instead
function goHome(title) {
  try { out.push(['bye']); flush(); } catch (e) { /* gone */ } endTrip(); keepTreasure(); saveNow(); coop.left = true;
  if (title !== true && ZONE.id === TOWN_ID) { cover(ZONE.name); setTimeout(() => { coop.link?.close(); location.replace(location.pathname + travelURL(TOWN_ID, G.hero.id)); }, 400); return; }   // TOGETHER IN TOWN: the same town, on his own
  if (title !== true && travel.go(TOWN_ID)) return; setTimeout(() => { coop.link?.close(); location.replace(location.pathname + '?demo'); }, 150);
}
// TOGETHER IN TOWN: both save, both load the next place, both find each other again there (js/coop/trip.js)
function goTogether(zone, seed) {
  if (coop.moving) return; if (ZONE.id !== TOWN_ID) keepTreasure(); saveNow(); const url = startTrip(zone, seed); if (!url) { panel.say('This browser can’t save right now, so you can’t travel.'); return; }
  flush(); coop.moving = true; G.running = false; G.paused = true; G.moving = false; cover(destinationOf(zone)?.name || ''); sfx('pickup'); dispatchEvent(new Event('tf-leave'));
  setTimeout(() => { coop.link?.close(); location.replace(url); }, 700);
}
coop.leave = title => {
  if (coop.demo) { goHome(title); return; }
  try { out.push(['bye']); flush(); } catch (e) { /* gone */ } sessionStorage.removeItem(KEEP); setTimeout(() => { coop.link?.close(); location.replace(location.pathname + '?coop'); }, 150); };

// ================= DEMO: real heroes =================
function demoFrame(dt, f) {
  // both fight with the higher level's strength; it only ever goes up during a run
  const top = Math.max(coop.lift, st.lvl, f?.lvl || 1);
  if (top !== coop.lift) { const k = st.hp / st.maxHp, was = st.maxHp; coop.lift = top; recalcStats(); if (!st.dead) st.hp = Math.max(1, Math.round(st.maxHp * k)); if (st.maxHp > was && f?.lvl === top && top > st.lvl) panel.say(`You fight with ${f.name}’s strength: level ${top}.`); }
  if (f) { const l = lookOf(G.hero), p = petOf(), k = JSON.stringify([l, p]); if (k !== lookKey) { if (lookKey) coop.tell('look', l, p); lookKey = k; } }
  // again: when both said so, or a while after the other one was free to answer
  if (wish && coop.host && G.bossBeaten) { wish.all += dt; if (!f?.menu && !G.demo?.closing.on) wish.t += dt; if (!f || wish.mine && wish.theirs || wish.t > COOP.demo.again || wish.all > COOP.demo.again * 3) coopRestart(0); }
}
const wants = who => { wish ??= { t: 0, all: 0 }; wish[who] = true; };
// The small card after the closing page: again together, or home.
function endCard() {
  const f = coop.friend, busy = !G.demo?.after || G.demo.closing.on || menuOpen() || inv.classList.contains('open') || $('treasure').open || $('hatch').classList.contains('on');
  if (busy) { if (panel.cardId === 'end' || panel.cardId === 'wait2') panel.card(null); return; }
  if (gate?.on || coop.moving) { panel.card(null); return; }
  const home = gate ? { label: f ? 'Back to Applebell' : 'Go home', go: () => f ? gate.ask(TOWN_ID) : coop.leave() } : { label: 'Go home', go: coop.leave };
  if (wish?.mine) panel.card('wait2', 'Once more', f ? `As soon as ${f.name} is ready.` : 'Here we go.', null, home);
  else if (coop.guest && !f) panel.card('end', 'You beat the Captain!', 'Look around as long as you like.', null, home);
  else panel.card('end', 'You beat the Captain!', wish ? `${f.name} wants to go again. You too?` : G.demo.said || 'Everything you earned is saved.', { label: 'Once more', go() { wants('mine'); if (f) coop.tell('again'); } }, home);
}

// ================= every frame =================
coop.updateFoes = dt => moveFoes(play, dt);
coop.update = dt => {
  if (coop.moving) return;
  const t = now(), f = coop.friend, link = coop.link;
  play.tick(t); for (const e of play.due()) act(e);
  // both ready?
  if (link.open && !readySaid && G.warm && heroModel.ready && !titleHolds()) { readySaid = true; coop.tell('ready', me()); }
  if (friendReady && !f) view.model.update(dt, { walking: false });   // their body is built before the fight starts
  if (coop.host && friendReady && G.warm && heroModel.ready && !titleHolds() && (view.model.ready || (readyT += dt) > 6)) go();   // ZONE TITLES: nobody fights while a title is up
  if (!coop.live && lostT < 0 && G.warm && !panel.cardId && !titleHolds()) panel.card('load', 'Almost there', `${coop.friendName || 'Your friend'} is still loading ${ZONE.name}…`, null, { label: BYE, go: coop.leave });
  // lost?
  if (coop.live && f && t - heard > COOP.net.lostAfter) lose('lost');
  if (coop.guest && lostT >= 0 && !coop.left) {
    lostT += dt; if (!link.open && (retryT -= dt) <= 0) { retryT = COOP.net.retryEvery; link.retry(); }
    if (lostT > COOP.net.retryFor) panel.card('gone', 'Your friend is gone', 'The game could not reach them again.', null, { label: BYE, go: coop.leave });
  }
  if (coop.live) {
    gate?.update(dt); raiseFriend(dt); if (coop.host) wipe(dt); if (coop.demo) demoFrame(dt, f);
    if (safeT > 0 && (safeT -= dt) <= 0) st.invuln = 0;
    if (waited > 0 && --waited === 0) { waitT = 0; remindT = 0; }
    if (st.dead) { mine.update(dt, player.position.x + LYING.x, player.position.z + LYING.z); mine.progress(raising);
      const both = !coop.friend || coop.friend.dead; panel.down(both ? 'You both fell' : 'You are down', both ? 'This room starts over in a moment.' : raising > 0 ? coop.friend.name + ' is raising you…' : coop.friend.name + ' can raise you.', both ? 0 : raising); if (!coop.friend) panel.down('You fell', 'This room starts over in a moment.'); }
    // after the Captain: once the treasure is open, a small card
    if (wonT >= 0 && coop.demo) endCard(); else if (wonT >= 0) { wonT += dt; if (wonT > 4 && !bossChest.waiting && !menuOpen() && !inv.classList.contains('open') && !$('treasure').open && !$('hatch').classList.contains('on') && !panel.cardId)
      panel.card('end', 'You beat the Captain!', coop.host ? 'Play the Keep again? You both keep your levels and loot.' : 'Your friend can start the Keep again.', coop.host ? { label: 'Play again', go() { coopRestart(0); } } : null, { label: BYE, go: coop.leave });
      else if (panel.cardId === 'end' && (menuOpen() || inv.classList.contains('open') || $('treasure').open)) panel.card(null); }
    const w = worn(), g = JSON.stringify(w); if (g !== gear) { gear = g; coop.tell('gear', w); }
    if ((keepT -= dt) <= 0) { keepT = 8; keepHero(); }
  }
  showFriend(dt);
  if (pings) { coop.team.update(dt); pings.update(dt); pings.friend(f && coop.live && !bossScene.active && !menuOpen() ? f : null); if (coop.live && f && !tipped && (tipT += dt) > 6) { tipped = true; panel.say(COOP.ping.tip.replace('{name}', f.name)); } }
  if (turn) { const b = G.boss, on = !!(b && f && coop.live && !b.dead && !b.dying && !b.entering && !b.staged && !b.gone && b.spawn >= 1 && !f.dead && !st.dead), me = coop.host ? !b?.prey : !!b?.forMe, p = me || !f ? player.position : view.root.position; turn.update(dt, on, me, p.x, p.z); }
  panel.friend(coop.friend, ping, NEW.storyMode && TIER() !== 'normal' ? TIERS[TIER()].name : '');   // STORY
  // send
  if (coop.host && coop.live && coop.friend) { dragFoes(dt); announceAll(); }
  share.update();
  flush();
  if ((sendT -= dt) <= 0) { sendT = Math.max(0, sendT + 1 / COOP.net.snapshots);
    if (coop.live && link.open) link.quick(coop.host ? { k: 's', t: r3(t), n: ++n, h: picture(), f: foePicture(), ack: ackHits() } : { k: 's', t: r3(t), n: ++n, h: picture() });
    if (link.open && t - pingT > 1) { pingT = t; link.quick({ k: 'ping', t }); } }
};
const r3 = v => Math.round(v * 1000) / 1000;

// This tab went to the background: browsers stop drawing it, so a small timer keeps the fight (and the friend's game) going.
coop.keepGoing = step => {
  const w = new Worker(URL.createObjectURL(new Blob(['let t;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),40)}'], { type: 'text/javascript' })));
  w.onmessage = () => { if (document.hidden) step(); };
  const set = () => w.postMessage(document.hidden ? 1 : 0); document.addEventListener('visibilitychange', set); set();
};
