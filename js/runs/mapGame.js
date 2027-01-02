// Ties a dungeon map to the game. js/game/dungeon.js calls ZONE.playMap(game) when the zone is a map (`&map=new`); nobody downloads this
// file otherwise. `game` = everything js/game/index.js exports. Rules: js/runs/mapDirector.js.
import * as T from 'three';
import { $, camera, rng, scene } from '../core.js';
import { sfx } from '../audio.js';
import { ZONE, circles, groundY } from '../world.js';
import { coop } from '../coop/state.js';
import { unlockAura, unlockDye } from '../looks/heroLooks.js';
import { DYES } from '../data/dyes.js';
import { AURAS } from '../data/auras.js';
import { ZONE_TITLES } from '../data/zoneTitles.js';
import { CLASSES } from '../data/classes.js'; import { firstSword, makeWeapon } from '../stones/weaponDrops.js'; import { BOSS_KITS } from '../data/bossKits.js'; import { NEW } from '../data/newLooks.js';
import { RETRY } from '../data/bossEntrances.js';
import { createMapDirector } from './mapDirector.js';
import { createMapLooks } from './mapLooks.js';
import { createKeepLooks } from './keepLooks.js';
import { keepRules } from './keepRooms.js';
import { createEmberLooks } from './emberLooks.js';
import { emberRules } from './emberRooms.js';
import { createIceLooks } from './iceLooks.js';
import { iceRules } from './iceRooms.js';
import { duckMusic } from '../music.js';
const KEEP = NEW.keepDemo ? await import('../keepDemo/hero.js') : null;   // KEEPDEMO
import { owns, petState } from '../pets/eggs.js';
// what the rooms of a map do, and how that looks (`rules` in the map file)
const DEEP = ZONE.deep ? await import('./deep/rules.js') : null;   // NEWKEEP
const RULES = { keep: [createKeepLooks, keepRules], ember: [createEmberLooks, emberRules], ice: [createIceLooks, iceRules] };

// What a hero opened for good: hero.dungeonMaps = { <map id>: { v: 1, open: [way ids], secrets: [names] } }. Only made when a map is played.
export function mapBook(hero, id) { const all = hero.dungeonMaps ??= {}, b = all[id] ??= { v: 1, open: [], secrets: [] }; return b; }

export function playMap(game) {
  const { map, layout, runSeed: seed } = ZONE, runOf = S => ({ at: layout.rooms[S.cur].id, st: Object.fromEntries(layout.rooms.map((r, i) => [r.id, S.st[i]])), open: { ...S.open }, flags: { ...S.flags } });
  const { G, st, player, enemies } = game, P = new URLSearchParams(location.search), hyp = Math.hypot, book = () => map.test ? { open: [], secrets: [] } : mapBook(G.hero, map.id);
  ZONE.size = 400;   // the portal home may open anywhere on the map (js/travel.js keeps it inside the zone's size)
  // NEWKEEP: gates and chests stand at their true height, as a part of the building (js/zones/maps/newKeep.js)
  const deep = ZONE.deep, high = (x, z) => { let best = null, d = 6; for (const g of layout.gates) { const q = hyp(g.x - x, g.z - z); if (q < g.w / 2 + 1.2 && q < d) { d = q; best = g.y; } } return best ?? layout.lowest(x, z)?.h(x, z) ?? 0; };
  const looks = createMapLooks({ scene: deep ? deep.root : scene, layout, groundY: deep ? high : groundY, burst: deep ? (x, y, z, ...a) => game.burst(x, y - high(x, z), z, ...a) : game.burst, ringFx: deep ? (x, z, a, b, c, d) => game.ringFx(x, z, a, b, c, d) : game.ringFx, sfx, gateLook: map.gates, sea: map.tide, under: map.under });
  if (deep) { looks.ways = looks.arrive = () => {}; looks.at = () => {}; }
  const splashCol = new T.Color(.5, 1.6, 1.7), first = { boss: ZONE.boss, spawn: ZONE.bossSpawn, end: ZONE.lastSpawn, gone: false }, realDoor = game.bossScene.on, visit2 = P.get('visit') === '2';
  const say = t => { game.toast(t); if (coop.on) coop.tell('room', 'say', t); };
  // a point both can walk to near (x, z), off every solid thing
  const hooks = {
    follows: () => !!coop.guest, busy: () => st.dead || game.bossScene.active, heroPos: () => player.position, time: () => G.t,
    party: () => coop.on ? coop.heroes() : st.dead ? [] : [{ x: player.position.x, z: player.position.z, me: true }],
    hold: () => coop.on && coop.hold(), waiting: (...a) => { if (coop.on) coop.waiting(...a); }, tell: (...a) => { if (coop.host) coop.tell('room', ...a); }, say,
    kept: () => [...new Set([...book().open, ...(visit2 ? map.paths.filter(p => p.keep).map(p => p.id) : [])])], keep(id) { const b = book(); if (!b.open.includes(id)) { b.open.push(id); G.saveSoon = true; } },
    // EVERSHORE: a saved hero finds the dungeon as he left it, until he has walked out through the big gate. Rooms by their names, so a changed map breaks no save
    keepRun: S => { if (NEW.keepDemo) return KEEP.keepRun(runOf(S)); /* KEEPDEMO */ if (!NEW.evershore || G.quickHero || !G.hero) return; book().run = runOf(S); G.saveSoon = true; },
    lastRun: () => { if (NEW.keepDemo) return KEEP.lastRun(); if (!NEW.evershore || G.quickHero || !G.hero) return null; const r = book().run; if (G.hero.arrive === 'top') { delete G.hero.arrive; return r ? { ...r, at: 'tower' } : null; } delete G.hero.arrive; return r || null; },
    leave: NEW.evershore && !NEW.keepDemo ? () => game.travel.road('newBellwake', 'keep') : null,
    secret(id) { const b = book(); if (!b.secrets.includes(id)) { b.secrets.push(id); G.saveSoon = true; } },
    banner: (t, c, d) => game.banner(t, c, d), toast: t => game.toast(t), sfx: (n, o) => sfx(n, o), hud: t => { $('wave').textContent = t; }, setWave: n => { G.wave = n; },
    make(type, x, z, o = {}) { game.makeEnemy(type, x, z); const e = enemies[enemies.length - 1], s = map.share?.[type]; if (s) { const d = e.def; d.hp = Math.max(1, Math.round(d.hp * s.hp)); d.dmg = Math.max(1, Math.round(d.dmg * s.dmg)); d.xp = Math.round(d.xp * s.xp); e.hp = e.max = d.hp; } /* KEEPCREW: they come in crowds here */ if (o.elite) game.elites.makeElite(e, { quiet: !o.rare }); else if (o.rare && (e.def.noRare || !game.rares.maybe(e))) game.elites.maybe(e); if (o.softer) game.soften(e); return e; },
    remove(e) { game.clearAim(e); game.poof(e.g.position.x, e.g.position.z, .6); e.dead = .001; e.left = true; },
    clearAim: e => game.clearAim(e), updAim: e => game.updAim(e), fire: e => game.fireArrow(e), aim: (e, h) => game.startAim(e, h), mayStart: e => game.mayStart(e),
    splash(x, z) { game.burst(x, groundY(x, z) + .4, z, splashCol, 9); }, foes: () => enemies, damage: (e, d) => game.damageEnemy(e, d, null, 0, 0, true),
    spawnBoss(r) { if (G.boss || coop.guest) return; if (r.def.last) startLast(r); else game.spawnBoss(); },
    nextBoss(last) { if (last !== first.gone) { first.gone = last; ZONE.boss = last ? map.last.boss : first.boss; ZONE.bossSpawn = last ? first.end : first.spawn; } },
    door: realDoor ? { near: h => game.bossScene.near(h), outside: () => game.bossScene.outside(), yaw: () => game.bossScene.yaw(), ready: on => game.bossScene.ready(on), hide: () => game.bossScene.hide(), open: f => game.bossScene.openDoor(f) } : null,
    coin(v) { G.run.coin = v; },   // a coin lies in the stone hand: the one behind the great door will know
    treasure(r, x, z) {
      const L = r.def.loot || {}; if (r.def.face !== undefined) { x += Math.sin(r.def.face) * 1.7; z += Math.cos(r.def.face) * 1.7; } if (!NEW.keepDemo) game.runTreasure(L, x, z); else { for (let i = 0; i < (L.potions || 0); i++) game.dropPotion(x + (i - .5) * 1.1, z + .5); const it = L.sword && firstSword(L.sword, G.hero, { level: L.level || st.lvl, rng }); if (it) game.dropItem(it, x, z); } /* KEEPDEMO */
      if (L.weapon && !book().secrets.includes(r.id)) { hooks.secret(r.id); const it = makeWeapon(rng, { rar: L.weapon[0], kinds: CLASSES[G.hero?.cls || 'warrior']?.weapons, level: L.weapon[1] }); if (it) game.dropItem(it, x, z); }
    },
    teleport(x, z, yaw, y) { if (deep) deep.hint = y !== undefined ? { x, z, y } : null; const ox = camera.position.x - player.position.x, oz = camera.position.z - player.position.z; if (coop.on) [x, z] = coop.place(x, z, yaw); player.position.set(x, groundY(x, z), z); player.rotation.set(0, yaw, 0); if (hyp(ox, oz) > 24) camera.position.copy(game.gameCam().pos); else { camera.position.x = x + ox; camera.position.z = z + oz; } G.moving = false; st.target = null; },
    gold: () => st.gold, pay(n) { st.gold = Math.max(0, st.gold - n); $('gold').textContent = st.gold + ' gold'; G.saveSoon = true; }, pile(x, z) { for (let i = 0; i < 4; i++) game.dropGold(x + (i % 2 - .5) * .6, z + (i > 1 ? .4 : -.4), 5); },
    potions(x, z) { game.runTreasure({ gold: [30, 50], coins: 6, potions: 2 }, x, z); },
    dye(id, text) { const fresh = G.hero && unlockDye(G.hero, id); game.toast(fresh ? `${text} New dye: ${DYES[id].name}` : text); sfx('rareDrop'); G.saveSoon = true; },
    // ---- for the Ember Depths and the Ice Caverns ----
    has: id => book().secrets.includes(id), rand: () => rng(), inAir: () => !!st.jump, shake(v) { G.shake = Math.max(G.shake, v); },
    burn(share, spare) { if (st.dead || st.hp <= st.maxHp * spare) return; game.hurtPlayer(Math.max(1, Math.round(Math.min(st.maxHp * share, st.hp - st.maxHp * spare)))); },   // spare = the share of health it never takes
    boss: () => G.boss, kill: e => game.killEnemy(e), knock: (x, z, force) => game.BRAIN_KNOCK(x, z, force), hush(seconds) { duckMusic(seconds, .04); },
    aura(id, text) { const fresh = G.hero && unlockAura(G.hero, id); game.toast(fresh ? `${text} New aura: ${AURAS[id].name}` : text); sfx('rareDrop'); G.saveSoon = true; },
    egg(pet, text, owned, at) { const fresh = G.hero && !owns(G.hero, pet); if (fresh) petState(G.hero).eggs.push(pet); else game.runTreasure({ gold: [40, 60], coins: 8, stones: 1 }, at.x, at.z); game.toast(fresh ? text : owned); sfx('rareDrop'); G.saveSoon = true; },
    treasureAt: (loot, x, z) => game.runTreasure(loot, x, z),
    // the Captain's treasure waits in the room before the last door. It was already won when he fell (js/treasure.js)
    bossChest(x, z) { if (G.hero?.treasure && !G.hero.treasure.seen && !game.bossChest.waiting) game.bossChest.spawn(x, z); },
    home(x, z) { G.bossBeaten = true; if (coop.on) coop.won(); else game.travel.addArena(x, z); },
    // NEWKEEP: out through the big gate, down to the water in front of the Keep. The test hero of a link goes into the new Bellwake, a saved hero into the Vale he knows
    wayOut() { if (NEW.keepDemo) return G.keepDemo?.wayOut(); if (NEW.evershore && !G.quickHero) { delete book().run; return game.travel.road('newBellwake', 'keepShore'); } if (!G.quickHero) return game.travel.go('bellwake'); const q = new URLSearchParams(location.search); for (const k of ['room', 'seed', 'map', 'boss', 'fell']) q.delete(k); q.set('zone', 'newBellwake'); q.set('spot', 'keepShore'); q.set('new', [...new Set([...(q.get('new') || '').split(','), 'newBellwake'])].filter(Boolean).join(',')); return game.travel.walkOut(ZONE_TITLES.newBellwake.name, '?' + q.toString().replace('play=&', 'play&')); },
    flooded: () => { const b = G.boss; return !!b && !b.dead && b.type === 'captain' && game.BRAINS.captain.props.inFlood(player.position.x, player.position.z); }, slow: () => BOSS_KITS.captain.flood.playerSpeed,
  };
  // THE LAST FIGHT STARTS HERE and nowhere else. Host only: everybody is inside, the door is shut. (The friend gets the boss like any other.)
  function startLast() { hooks.nextBoss(true); game.spawnBoss(); }
  // a boss's body without the boss: it walks through the dungeon where the room rules say (js/runs/iceLooks.js), nobody can hit it
  const actor = () => { game.makeEnemy(first.boss || 'captain', 0, -400); const e = enemies.pop(); e.spawn = 1; e.fg.visible = false; for (const c of e.g.children) if (c.isSprite) c.visible = false; e.g.visible = false; return e; };
  actor.pose = (e, dt) => game.poseEnemy(e, e.def, 9, 0, 1, false, dt);
  const [makeLooks, makeRules] = RULES[map.rules] || [], roomLooks = makeLooks?.({ scene, layout, groundY, burst: game.burst, ringFx: game.ringFx, realDoor, actor });
  const d = createMapDirector({ map, layout, hooks, looks, colliders: deep ? deep.gates : circles, rng, seed, makeRules: deep ? D => DEEP.deepRules(D, DEEP.deepLooks({ deep, layout, game, sit: { make: () => actor(), pose: (...a) => actor.pose(...a) } }), game) : makeRules ? D => makeRules(D, roomLooks, seed) : null });
  // js/game/start.js calls looks.update on both browsers, every frame, also while a hero is down
  d.looks = { update(dt, t) { d.frame(dt, t); looks.at(player.position.x, player.position.z); } };
  if (realDoor) { game.bossScene.door?.show(true); game.bossScene.door?.ready(false); }
  // the Captain fell, but the dungeon goes on (js/game/bossFight.js). His banner and the treasure wait
  d.miniDown = e => { if (!d.mini()) return false; G.bossBeaten = false; if (!map.sinks) game.banner(e.def.name + ' falls', 'victory', 3); return true; };
  d.spared = e => d.rules.spared?.(e) || false;   // a boss who only goes away (js/game/combat.js)
  // solo: you fell. A moment later you stand at the door of the room again
  d.fell = () => {
    if (coop.on) return; const box = $('dead'); box.classList.add('atDoor'); box.querySelector('p').textContent = map.say.fell; setTimeout(() => game.backToDoor(), RETRY.seconds * 1000);
  };
  // the camera leans toward something worth seeing while you stand on a look-out stone
  const lean = [0, 0]; d.leanCamera = (pos, dt) => { const to = d.look?.(player.position) || [0, 0], k = 1 - Math.exp(-dt * 1.6); lean[0] += (to[0] - lean[0]) * k; lean[1] += (to[1] - lean[1]) * k; pos.x += lean[0]; pos.z += lean[1]; };
  globalThis.tfRun = { info: d.info, layout, player, enemies, map, director: d, start: (i, o) => d.start(i, o), go: (x, z) => { player.position.set(x, groundY(x, z), z); }, teleport: hooks.teleport, killAll: () => { for (const e of enemies) if (!e.dead && !e.def?.boss) game.killEnemy(e); } };
  return d;
}
