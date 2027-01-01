// BOSSES WITH A ROOM OF THEIR OWN for photo mode: Orren, the Drowned Captain, the Tollkeeper, and whoever gets a brain in BRAINS (js/game/bossBrains.js) after them. What he can do stands in his kit
// (js/data/bossKits.js: Q W E R and extraMoves), and his brain's own test helpers (`test.fire`, made for the boss test page) play it. His entrance and his death are the scenes of js/boss/entrance.js,
// only seen through the free camera. The outside is the one of js/photo/acts/foes.js.
import { BOSS_KITS } from '../../data/bossKits.js';
import { ACT, NAMES, REPLACED, ROOM, SAY, TAIL } from '../../data/photoActs.js';
import { cue, enter } from '../../boss/sculptMotion.js';
import { hush } from '../../audio.js';

const S = Math.sin, C = Math.cos;
// spawn() = a new one at his place, quietly -> the enemy. stand = where he waits, start = where his entrance begins. inRoom() = is he in his own room
export function bossActor({ game, spawn, gone, stand, start, inRoom = () => true }, e0) {
  const { G, BRAINS, bossScene } = game, type = e0.type, kit = BOSS_KITS[type], scenes = bossScene.scenes, brain = BRAINS[type], home = { x: stand[0], z: stand[1], face: stand[2] ?? e0.face ?? 0 }; let e = e0, walk = 0, roar = 0, scene = false, died = false, at = 1;
  const still = () => { e.calm = { step: () => false, group: [e], camp: {}, deaf: 1e9, seenHp: 1e9 }; }, swap = REPLACED[type], extra = kit.extraMoves || [], gones = swap && extra.some(m => m.key === swap.when) ? swap.gone : [];
  const first = k => Math.max(kit[k]?.fromPhase || 1, kit[k]?.castAtPhase?.[0] || 1);
  const list = [...['Q', 'W', 'E', 'R'].filter(k => kit[k] && !gones.includes(k)).map(k => [k, kit[k].name]), ...extra.map(m => [m.key, m.name])].filter(([id], i, all) => all.findIndex(o => o[0] === id) === i)
    .map(([id, name]) => ({ id, name: NAMES[type]?.[id] ?? name, kind: 'attack', stage: first(id), room: ROOM[type]?.includes(id), tail: TAIL[type]?.[id] }));
  const can = !!scenes?.can(e); const api = {
    e, home, name: e.def.name, stages: kit.phases?.at ? kit.phases.at.length + 1 : 1, stage: 1, reach: () => null, inRoom,
    moves: [...list, ...(e.def.sculpt?.roar ? [{ id: 'roar', name: SAY.roar, kind: 'also' }] : []), ...(can ? [{ id: 'enter', name: SAY.enter, kind: 'also', room: true }] : []), { id: 'walk', name: SAY.walk, kind: 'also' }, ...(can ? [{ id: 'die', name: SAY.die, kind: 'also', room: true }] : [])],
    setStage(n) { api.stage = n; },
    reset(hard) {
      walk = roar = 0; if (scene) { scenes.clear(); scene = false; hard = true; } if (died || !game.enemies.includes(e)) { died = false; gone?.(e); e = api.e = spawn(); at = 1; hard = true; }
      e.staged = e.dying = e.entering = false; e.g.visible = true;
      if (hard) { hush(true); brain.clear(); brain.start(e); e.mdl?.mixer.stopAllAction(); e.sm = null; e.fallen = null; at = 1; hush(false); }
      brain.test.setAi(false); cue(e, null); e.roar = 0; e.rest = 0; e.stun = 0; e.exposed = 0; e.lift = 0; e.act = null; e.swing = 0; e.g.position.x = home.x; e.g.position.z = home.z; e.face = e.g.rotation.y = home.face; for (const c of e.g.children) if (c.isSprite) c.visible = false; still();
    },
    prep(m, hard) { const want = Math.max(api.stage, m.stage || 1); if (m.id === 'enter' || m.id === 'die') return hard ? .4 : 0; if (want !== at) { hush(true); for (let n = want < at ? 1 : at + 1; n <= want; n++) brain.test.setPhase(n); hush(false); at = want; return ACT.settle; } return hard ? ACT.settle : 0; },
    fire(m, spot) {
      home.to = Math.atan2(spot.x - home.x, spot.z - home.z);
      if (m.id === 'enter') { e.g.position.x = start[0]; e.g.position.z = start[1]; scene = true; e.entering = true; scenes.enter(e, true, () => { scene = false; e.entering = false; still(); }); if (scenes.cur?.act) scenes.cur.act.film = null; return; }          // the scene itself, never the finished video that lies over the Captain's
      if (m.id === 'die') { brain.clear(); e.dying = true; e.hp = 0; e.act = null; scene = died = true; scenes.die(e, () => { scene = false; }); return; }
      e.face = e.g.rotation.y = home.to;
      if (m.id === 'walk') { walk = ACT.walk; e.calm.step = (q, p, dt) => { const v = (q.spd || 2) * dt; p.x += S(home.to) * v; p.z += C(home.to) * v; q.face = home.to; return true; }; return; }
      if (m.id === 'roar') { enter(e); game.sfx('boss'); roar = e.roar || 1.5; return; }
      e.calm = null; brain.test.fire(m.id);
    },
    tick(dt) { if (walk > 0 && (walk -= dt) <= 0) still(); roar = Math.max(0, roar - dt); if (!e.calm && !e.act && !(e.stun > 0) && !scene) { e.face = e.g.rotation.y; } },
    busy: () => scene || walk > 0 || roar > 0 || !e.calm && (!!e.act || e.stun > 0),
    end() { if (scene) scenes.clear(); brain.clear(); gone?.(e); },
  };
  return api;
}
