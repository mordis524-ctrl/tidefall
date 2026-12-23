// CO-OP: two players in one fight. This file ties the connection (js/coop/) to the game: the friend, going down and being
// raised, restarting a room together, the messages, and leaving. The enemies are in coopFoes.js. Solo play never gets here.
//   host   runs rooms, enemies and the boss, and tells the guest what happened
//   guest  watches that a moment late (js/coop/playback.js), but moves, dodges and hits on its own screen without waiting
import { coop } from '../coop/state.js';
import { createPlayback, mix, mixAngle } from '../coop/playback.js';
import { createFriendView, createDownLook, LYING } from '../coop/friendView.js';
import { createPanel } from '../coop/panel.js';
import { createFriendLooks, gearOf, share } from '../coop/sharedLooks.js';
import { landHero, strongHero } from '../coop/strongHero.js';
import { createStoneFx } from '../fx/stoneFx.js';
import { createMarkLooks } from '../items/markLooks.js';
import { createWeaponLooks } from '../stones/weaponLooks.js';
import { COOP } from '../data/coop.js';
import { RAR } from '../data/items.js';
import { modelFor } from '../data/gear.js';
import { moveDir } from '../controls/moveKeys.js';
import { resetStreak } from '../comboRules.js';
import { lookOf } from '../looks/heroLooks.js';
import { menuOpen } from '../menus.js';
import { newHero } from '../save.js';
import { $, camera, glowTex, scene } from '../core.js';
import { sfx } from '../audio.js';
import { ZONE, collide, groundY, walkable } from '../world.js';
import { TREASURE } from '../data/treasure.js';
import * as THREE from 'three';
import { holds as titleHolds } from '../zoneTitle/zoneTitle.js';
import { BRAINS, G, STATUS_HEARS, bossScene, GUEST_HEARS, HOST_HEARS, PARAMS, ackHits, addFx, announceAll, applyHero, banner, bossChest, burst, clearRun, dragFoes, dungeon, engine, foePicture, freshHits, friendGathers, friendRallies, friendSound, friendWarWeapon, 
  forgetFoes, gLoot, heavyLanding, heroModel, heroSnapshot, inv, moveFoes, moveTo, player, st, stones, tellAgain, toast, toggleInv, ultimateOf, updPots, visuals } from './index.js';

const R = COOP.raise, colors = COOP.down[ZONE.id] || COOP.down.drownedKeep, now = () => performance.now() / 1000;
const r2 = v => Math.round(v * 100) / 100, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// A place without dungeon rooms (a town, the start island): nothing to start, clear or win there, the two just stand side by side.
const LAND = COOP.lands[ZONE.id];   // LAND: an open land with fights: when both are down they wake up where the land begins
const rooms = dungeon || { info: () => ({ cur: 0, state: [LAND ? 'open' : 'cleared'] }), start() { stand(...coop.place(...ZONE.playerStart, 0)); }, follow() {}, won() {} };
const play = coop.on ? createPlayback() : null, view = coop.on ? createFriendView({ scene, glowTex, groundY, colors }) : null;
const mine = coop.on ? createDownLook({ scene, glowTex, groundY, colors }) : null, panel = coop.on ? createPanel({ sfx }) : null;
// the friend's Awakenings, Tidestones and stoneword, drawn from what their browser says (looks only)
const spot = (x, z) => new THREE.Vector3(x, groundY(x, z), z), looks = coop.on ? createFriendLooks({ burst, sfx, color: (...c) => new THREE.Color(...c),
  play: (id, o) => visuals.play(id, { origin: spot(o.x, o.z), level: o.level, overrides: o.overrides, actor: o.actor && { get position() { return spot(o.actor.x, o.actor.z); }, get done() { return o.actor.done; } } }),
  stoneFx: createStoneFx({ play: (id, o) => visuals.play(id, o), addFx, groundY, player: view.root }),
  markFx: createMarkLooks({ scene, player: view.root, groundY, addFx, body: () => view.model.body, play: () => {} }),   // TIDEMARKS: the plain effects come as looks already
  power: friendWarWeapon, soundOf: friendSound, weaponLooks: createWeaponLooks({ scene, heroModel: view.model, player: view.root, sfx }) }) : null;
coop.note = (...a) => panel?.say(...a);   // LAND:
coop.playback = play;   // LAND: for whoever mirrors something of its own (js/boss/giantsTogether.js)
let out = [], n = 0, sendT = 0, readySaid = false, friendReady = null, heard = 0, ping = null, pingT = 0, lostT = -1, retryT = 0;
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
  else if (m.k === 's') { if (coop.friend || coop.guest) play.picture(m.t, m.n, { h: m.h, f: new Map((m.f || []).map(r => [r[0], r])), ack: m.ack, g: m.g/* LAND: the giants */ }, heard); if (coop.friend) latest(m.h); }
  else if (m.k === 'hello') { if (coop.host) coop.link.send({ k: 'hello', build: COOP.build, name: coop.name, seed: coop.seed, strong: coop.strong, map: PARAMS.get('map') || undefined, zone: coop.zone || undefined }); }   // the friend refreshed the page and is in the lobby again
  else if (m.k === 'ping') coop.link.quick({ k: 'pong', t: m.t }); else if (m.k === 'pong') { const p = (heard - m.t) * 1000; ping = ping == null ? p : ping + (p - ping) * .3; }
}
// The guest plays everything at its moment, except these; the host plays everything at once, except the friend's moves.
const NOW = new Set(['go', 'raised', 'raising', 'found', 'down', 'gear', 'bye']), LATER = new Set(['cast', 'gather', 'land', 'fx', 'statuses']);   // STATUS
const HEAR = {
  ready(f) { friendReady = f; if (coop.host) freshHits(); },
  go(o) { begin2(o); },
  restart(room) { again(room); },
  room(what, v) { rooms.follow(what, v); },
  boss(name, ...a) { BRAINS[G.boss?.type]?.mirror?.(name, a); },
  scene(what) { bossScene.hear(what); },   // BOSS SCENES
  standup() { if (st.dead) getUp(1); },
  say(t) { toast(t); },
  pull(x, z) { if (!st.dead) stand(x, z); },
  // the size and rank of the friend's ability come along: theirs may be stronger than ours
  gather(id, rank) { if (coop.friend) { friendGathers(id, rank, view.root); view.model.ability(id, 1.2); } },   // ULTIMATES: the wind-up; the blow comes as `cast` and `fx`
  cast(k, ang, id, rank, radiusM, durationSeconds, buffSeconds) {
    const a = { id, rank, radiusM, durationSeconds }, f = coop.friend; if (!f) return;
    if (k === 'R' && ultimateOf({ id, weight: 'ultimate' })) { if (buffSeconds) friendRallies(buffSeconds); return; }
    if (k === 'E') sfx('jump'); else visuals.cast(k === 'S' ? 'Space' : k, view.root, a, ang);
    if (k === 'Q') sfx('cleave'); if (k === 'W') sfx('spin'); if (k === 'R') sfx('warcry');
    view.model.ability(a.id, a.durationSeconds);
  },
  land(rank, radiusM) { if (coop.friend) { sfx('land'); visuals.cast('E', view.root, { rank, radiusM }); } },
  fx(...a) { if (coop.friend) looks.hear(...a); },
  ...STATUS_HEARS,   // STATUS: what the friend's hero has, and what they did to an enemy (js/game/statuses.js)
  gear(w) { wear(w); },
  down() { const f = coop.friend; if (!f) return; f.dead = true; f.sure = now() + .7; f.raising = 0; sfx('death'); panel.say(f.name + ' is down! Click them to raise them.'); },
  raising(k) { raising = k; },
  raised() { if (st.dead) { getUp(R.health); panel.say(coop.friend.name + ' raised you.'); } },
  up() { const f = coop.friend; if (f) { f.dead = false; f.sure = now() + .7; } },
  found(name, rar) { if (coop.friend) panel.say(coop.friend.name + ' found ', { text: name, rar }); },
  bye() { lose('left'); },
};
coop.hears = {};   // LAND: more messages, for whoever needs some (js/land/together.js, js/boss/giantsTogether.js)
if(view)view.model.onLand=(at,color)=>heavyLanding(at,color);   // TWO HANDS
function wear(w) { view.model.setGear({ weapon: modelFor(w?.name, w?.shape), rar: w?.rar, off: null }); looks.wear(w); }
function act(e) { const [what, ...a] = e; (HEAR[what] || (coop.host ? HOST_HEARS : GUEST_HEARS)[what] || coop.hears[what])?.(...a); }

// ================= the two heroes =================
// Our own hero, as the friend sees it: x, y, z, turn, flags, health, most health, swing, level, walking speed
function picture() {
  const p = player.position, busy = menuOpen() || inv.classList.contains('open') || $('treasure').open;
  const f = (G.heroWalk && !st.dead && !busy ? 1 : 0) | (st.spin > 0 ? 2 : 0) | (st.jump ? 4 : 0) | (st.dodge ? 8 : 0) | (st.dead ? 16 : 0) | (busy ? 32 : 0) | (G.vale?.lift?.hero.under ? 64 : 0);   // LAND: 64 = under a bridge
  return [r2(p.x), r2(p.y), r2(p.z), r2(player.rotation.y % 6.2832), f, Math.ceil(st.hp), st.maxHp, r2(st.swing), st.lvl, r2(1.15 * (1 + st.ms))];
}
// The newest word on the friend: what enemies aim at and the health in the corner.
function latest(h) {
  const f = coop.friend; f.at.x = h[0]; f.at.z = h[2]; f.at.jump = !!(h[4] & 4); f.at.dodge = !!(h[4] & 8); f.hp = h[5]; f.max = h[6]; f.lvl = h[8];
  if (now() > (f.sure || 0)) f.dead = !!(h[4] & 16);
}
function showFriend(dt) {
  const f = coop.friend, S = play.around(); if (!f) return;
  if (S) {
    const a = S.a.h, b = S.b.h, k = S.k, F = S.now.h[4];
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 6) { f.x = b[0]; f.y = b[1]; f.z = b[2]; } else { f.x = mix(a[0], b[0], k); f.y = mix(a[1], b[1], k); f.z = mix(a[2], b[2], k); }
    f.rot = mixAngle(a[3], b[3], Math.min(1, k)); f.walk = !!(F & 1); f.spin = !!(F & 2); f.jump = !!(F & 4); f.dodge = !!(F & 8); f.menu = !!(F & 32); f.under = !!(F & 64); f.swing = S.now.h[7]; f.speed = S.now.h[9];
  }
  f.raising = raiseT / R.seconds;
  view.update(f, dt); looks.update(dt, f.spin && !f.dead);
}
coop.heroes = () => { const a = []; if (!st.dead) a.push({ x: player.position.x, z: player.position.z, jump: !!st.jump, me: true }); if (coop.friend && !coop.friend.dead) a.push(coop.friend.at); return a; };
coop.levels = () => coop.friend ? [st.lvl, coop.friend.lvl || st.lvl] : [st.lvl];
// Two spots side by side at a room's door: the host on the left, the guest on the right.
coop.place = (x, z, yaw) => {
  const s = coop.host ? -.9 : .9, q = { x: x + Math.cos(yaw) * s, z: z - Math.sin(yaw) * s }, w = { ...q }; collide(w, .45);
  return walkable(w.x, w.z) && dist(w, q) < .4 ? [w.x, w.z] : [x, z];
};
function stand(x, z, under) { if (G.vale?.lift) G.vale.lift.under = !!under; const p = player.position, ox = camera.position.x - p.x, oz = camera.position.z - p.z; p.set(x, groundY(x, z), z); camera.position.x = x + ox; camera.position.z = z + oz; G.moving = false; st.target = null; }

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
coop.goDown = () => {
  st.dead = true; st.target = st.pick = st.hit = null; st.spin = 0; st.jump = st.dodge = null; st.frozen = 0; G.moving = G.held = G.heroWalk = false; want = false; raiseT = raising = 0;
  resetStreak(st.streak); toggleInv(false); G.running = !menuOpen(); G.paused = !G.running;
  const p = player.position; p.y = groundY(p.x, p.z) + .22; player.rotation.set(...LYING.turn); heroModel.paused = true; mine.show(true); sfx('death'); coop.tell('down');
};
function getUp(share) {
  st.dead = false; st.hp = Math.max(1, Math.round(st.maxHp * share)); safeT = R.safeSeconds; st.invuln = safeT; standUp(); raising = 0; sfx('levelup'); coop.tell('up');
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
coop.friendBody = () => view.model.body;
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
  for (const gi of [...gLoot]) if (st.inv.length < TREASURE.bagSize) { st.inv.push(gi.it); coop.found(gi.it); }   // nothing left on the ground is lost
  engine.clear(); clearRun(); forgetFoes(); wonT = -1; panel.card(null); G.runFoe = null;
  standUp(); st.hp = st.maxHp; st.pots = Math.max(st.pots, COOP.wipe.potions); updPots(); if (coop.friend) { coop.friend.dead = false; coop.friend.sure = now() + .7; } raiseT = raising = 0; want = false; waitT = 0;
  if (room === 0) G.run = { id: G.hero.id + '-' + Date.now(), gold: 0, items: [], kills: 0, test: true, died: false };
  bossScene.clear(); rooms.start(room, { inside: back }); G.running = !menuOpen(); G.paused = !G.running;
}
coop.rise = () => { if (st.dead) getUp(1); };   // LAND: a giant fell
coop.near = at => !coop.friend || dist(at, player.position) <= (LAND?.share ?? Infinity);
coop.far = e => !!LAND && !!coop.friend && !e.own && dist(e.g.position, player.position) > LAND.share;   // LAND: too far away to have had a part in it
coop.won = () => { wonT = 0; if (st.dead) getUp(1); };

// ================= loot messages =================
const RARE = ['rare', 'epic', 'legendary', 'named'];
coop.found = it => {
  if (!it || !RARE.includes(it.rar)) return;
  panel.say('You found ', { text: it.name, rar: it.rar }); coop.tell('found', it.name, it.rar);
};

// ================= starting, losing and finding each other =================
const KEEP = 'tf_coop_hero', me = () => ({ name: G.hero.name, lvl: st.lvl, look: lookOf(G.hero), gear: gearOf(st.eq.weapon), shield: stones.shieldUp });
coop.begin = () => {
  document.querySelector('#pause h2').textContent = 'The fight goes on';   // the menu doesn't pause a co-op game
  let h = null; try { const s = JSON.parse(sessionStorage.getItem(KEEP)); if (coop.guest && s?.code === coop.code) h = s.hero; } catch (e) { /* nothing kept */ }   // the guest refreshed the page
  h ??= Object.assign(newHero({ name: coop.name, cls: COOP.cls }), { lvl: LAND?.level || COOP.level, pots: LAND?.potions || COOP.potions });
  if (LAND && !h.eq.weapon?.stats?.dmg) landHero(h, LAND);   // LAND: ready for the enemies there
  if (PARAMS.has('strong') && h.lvl < COOP.strong.level) strongHero(h, coop.host ? 'host' : 'guest');   // ?coop&strong: test heroes with every upgrade
  const dye = COOP.dye[coop.host ? 'host' : 'guest']; if (dye) h.cosmetics.wardrobe.dye = { ...dye };
  G.quickHero = true; applyHero(h); G.quickHero = true; G.run = { id: h.id, gold: 0, items: [], kills: 0, test: true, died: false }; clearRun(); rooms.start(0); st.hp = st.maxHp; updPots(); G.running = true; G.paused = false;
  const L = coop.link; L.onMessage = hear; L.onClose = lose; L.onOpen = () => { readySaid = false; heard = now(); };
  for (const m of coop.early || []) hear(m); coop.early = null; if (coop.lostEarly) lose('left');
  addEventListener('pagehide', () => { keepHero(); try { out.push(['bye']); flush(); } catch (e) { /* closing anyway */ } });
};
const keepHero = () => { if (!coop.guest || !G.hero) return; try { sessionStorage.setItem(KEEP, JSON.stringify({ code: coop.code, hero: heroSnapshot() })); } catch (e) { /* storage blocked */ } };
function meet(f) {
  const had = coop.friend; coop.friend = had || { x: player.position.x, y: 0, z: player.position.z, rot: 0, hp: 1, max: 1, at: { friend: true, x: player.position.x, z: player.position.z, jump: false }, sure: 0 };
  Object.assign(coop.friend, { name: f.name, lvl: f.lvl, dead: false, root: view.root }); view.model.setLook(f.look); wear(f.gear); if (f.shield) looks.hear('stone', 'shield', [true]); view.show(true); play.reset(); heard = now(); lostT = -1; panel.card(null);
}
// Host: both players have loaded. The first time, the run starts; later (a lost connection, a refresh) the friend drops in where we are.
function go() {
  const again1 = coop.live; meet(friendReady); friendReady = null;
  if (!again1) { coop.live = true; coop.tell('go', { me: me(), room: 0, fresh: true }); again(0); coop.met?.();/* LAND: */ return; }
  const I = rooms.info(), p = player.position;
  coop.tell('go', { me: me(), room: I.cur, cleared: I.state[I.cur] === 'cleared' && !G.bossBeaten, won: G.bossBeaten, at: [r2(p.x), r2(p.z), G.vale?.lift?.hero.under ? 1 : 0] });
  dungeon?.tellAll?.();   // DUNGEON MAPS: what is open, solved and flooded
  tellAgain(); announceAll(); coop.met?.();/* LAND: */ if (G.boss?.phase > 1) coop.tell('boss', 'phase', G.boss.phase);
  panel.say(coop.friend.name + ' is back.');
}
function begin2(o) {
  meet(o.me); coop.live = true; again(o.room, !o.fresh);
  coop.met?.();   // LAND: what the other one has to know
  if (o.fresh) return;
  if (o.cleared) rooms.follow('cleared', o.room); if (o.won) { G.bossBeaten = true; rooms.won(); wonT = 0; }
  if (o.at) stand(...o.at);
}
function lose(why) {
  if (!coop.friend && !coop.lostEarly) { if (!coop.live && coop.host) panel.card('wait', 'Waiting for your friend', 'They left before the game started. They can join again with the code ' + coop.code + '.', null, { label: 'Leave', go: coop.leave }); if (coop.live || coop.host) return; }
  coop.lostEarly = false; coop.gone?.();/* LAND: a fight you had together */ const name = coop.friend?.name || coop.friendName; coop.friend = null; view.show(false); looks.clear(); share.clear(); out = []; want = false; raiseT = 0; readySaid = false; ping = null;
  coop.link?.drop?.();
  if (coop.host) { panel.say(`${name} ${why === 'left' ? 'left' : 'lost the connection'}. You can keep playing. They can come back with the code ${coop.code}.`); return; }
  coop.live = false; lostT = 0; retryT = 1; panel.card('lost', 'Connection lost', 'Trying to reach your friend again…', null, { label: 'Leave', go: coop.leave });
}
coop.leave = () => { try { out.push(['bye']); flush(); } catch (e) { /* gone */ } sessionStorage.removeItem(KEEP); setTimeout(() => { coop.link?.close(); location.href = location.pathname + '?coop' + (coop.zone ? '&zone=' + coop.zone : '')/* LAND: */; }, 150); };

// ================= every frame =================
coop.updateFoes = dt => moveFoes(play, dt);
coop.update = dt => {
  const t = now(), f = coop.friend, link = coop.link;
  play.tick(t); for (const e of play.due()) act(e);
  // both ready?
  if (link.open && !readySaid && G.warm && heroModel.ready && !titleHolds()) { readySaid = true; coop.tell('ready', me()); }
  if (coop.host && friendReady && G.warm && heroModel.ready && !titleHolds()) go();   // ZONE TITLES: nobody fights while a title is up
  if (!coop.live && lostT < 0 && G.warm && !panel.cardId && !titleHolds()) panel.card('load', 'Almost there', `${coop.friendName || 'Your friend'} is still loading ${LAND ? LAND.title : 'the Keep'}…`, null, { label: 'Leave', go: coop.leave });
  // lost?
  if (coop.live && f && t - heard > COOP.net.lostAfter) lose('lost');
  if (coop.guest && lostT >= 0) {
    lostT += dt; if (!link.open && (retryT -= dt) <= 0) { retryT = COOP.net.retryEvery; link.retry(); }
    if (lostT > COOP.net.retryFor) panel.card('gone', 'Your friend is gone', 'The game could not reach them again.', null, { label: 'Leave', go: coop.leave });
  }
  if (coop.live) {
    raiseFriend(dt); if (coop.host) wipe(dt);
    if (safeT > 0 && (safeT -= dt) <= 0) st.invuln = 0;
    if (waited > 0 && --waited === 0) { waitT = 0; remindT = 0; }
    if (st.dead) { mine.update(dt, player.position.x + LYING.x, player.position.z + LYING.z); mine.progress(raising);
      const both = !coop.friend || coop.friend.dead; panel.down(both ? 'You both fell' : 'You are down', both ? LAND?.wipe || 'This room starts over in a moment.' : raising > 0 ? coop.friend.name + ' is raising you…' : coop.friend.name + ' can raise you.', both ? 0 : raising); if (!coop.friend) panel.down('You fell', LAND?.wipe || 'This room starts over in a moment.'); }
    // after the Captain: once the treasure is open, a small card
    if (wonT >= 0) { wonT += dt; if (wonT > 4 && !bossChest.waiting && !menuOpen() && !inv.classList.contains('open') && !$('treasure').open && !$('hatch').classList.contains('on') && !panel.cardId)
      panel.card('end', 'You beat the Captain!', coop.host ? 'Play the Keep again? You both keep your levels and loot.' : 'Your friend can start the Keep again.', coop.host ? { label: 'Play again', go() { coopRestart(0); } } : null, { label: 'Leave', go: coop.leave });
      else if (panel.cardId === 'end' && (menuOpen() || inv.classList.contains('open') || $('treasure').open)) panel.card(null); }
    const w = gearOf(st.eq.weapon), g = JSON.stringify(w); if (g !== gear) { gear = g; coop.tell('gear', w); }
    if ((keepT -= dt) <= 0) { keepT = 8; keepHero(); }
  }
  showFriend(dt); panel.friend(coop.friend, ping);
  // send
  if (coop.host && coop.live && coop.friend) { dragFoes(dt); announceAll(); }
  share.update();
  flush();
  if ((sendT -= dt) <= 0) { sendT = Math.max(0, sendT + 1 / COOP.net.snapshots);
    if (coop.live && link.open) link.quick(coop.host ? { k: 's', t: r3(t), n: ++n, h: picture(), f: foePicture(), ack: ackHits(), g: coop.giants?.()/* LAND: */ } : { k: 's', t: r3(t), n: ++n, h: picture() });
    if (link.open && t - pingT > 1) { pingT = t; link.quick({ k: 'ping', t }); } }
};
const r3 = v => Math.round(v * 1000) / 1000;

// This tab went to the background: browsers stop drawing it, so a small timer keeps the fight (and the friend's game) going.
coop.keepGoing = step => {
  const w = new Worker(URL.createObjectURL(new Blob(['let t;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),40)}'], { type: 'text/javascript' })));
  w.onmessage = () => { if (document.hidden) step(); };
  const set = () => w.postMessage(document.hidden ? 1 : 0); document.addEventListener('visibilitychange', set); set();
};
