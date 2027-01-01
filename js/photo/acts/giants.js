// THE GIANTS OUT IN THE LANDS for photo mode. Two families, each with its moves in one list of its own, so new giants show up by themselves:
//   walkers   Brasscap, Mistralune: js/boss/valeGiants.js, `solo` of their brain         kit   Clockmane, the Pick-Me-Not: js/boss/giantKit.js, `G.moves`
// The outside is the one of js/photo/acts/foes.js.
import { ACT, BEFORE, ROOM, SAY, TAIL } from '../../data/photoActs.js';
import { animateFall, cue, enter } from '../../boss/sculptMotion.js';
import { nameOf, title } from './foes.js';

const S = Math.sin, C = Math.cos;
export function walkerActor({ game, brain }, e) {
  const solo = brain.solo, own = e.valeThink, was = e.calm, spec = { step: e.def.sculpt?.pace || 2 }, home = { x: e.g.position.x, z: e.g.position.z, face: e.face ?? 0 }; let on = null, walk = 0, fall = 0, roar = 0;
  const seen = new Map(), moves = solo.list().map((q, i) => { const plain = q.m?.name || q.name, n = (seen.get(plain) || 0) + 1; seen.set(plain, n); return { id: 'm' + i, q, name: title(plain) + (n > 1 || q.fury && solo.list().some(o => o !== q && o.m?.name === plain) ? SAY.rush : ''), kind: 'attack' }; });
  e.valeThink = (p, dt) => { if (walk > 0) { const v = spec.step * dt; p.x += S(home.to) * v; p.z += C(home.to) * v; e.face = home.to; return true; } return on ? solo.step(p, dt) : false; };
  return {
    e, home, name: e.def.name, stages: 1, reach: () => null,
    moves: [...moves, ...(e.def.sculpt?.roar ? [{ id: 'roar', name: SAY.roar, kind: 'also' }] : []), { id: 'walk', name: SAY.walk, kind: 'also' }, ...(e.def.sculpt?.fall ? [{ id: 'die', name: SAY.die, kind: 'also' }] : [])],
    reset(hard) { solo.stop(); on = null; walk = roar = 0; if (fall || hard) { e.mdl.mixer.stopAllAction(); e.fallen = null; e.sm = null; e.cue = null; } fall = 0; e.staged = false; e.lift = 0; e.stun = 0; e.g.position.x = home.x; e.g.position.z = home.z; e.face = e.g.rotation.y = home.face; },
    prep: (m, hard) => hard ? .3 : 0,
    fire(m, spot) {
      home.to = Math.atan2(spot.x - home.x, spot.z - home.z); e.face = home.to; if (m.id === 'walk') { walk = ACT.walk * 1.4; return; } if (m.id === 'roar') { enter(e); game.sfx('boss'); roar = e.roar; return; }
      if (m.id === 'die') { fall = .001; e.staged = true; cue(e, null); game.sfx('poof'); return; } on = m; solo.play(m.q, { x: home.x, z: home.z });
    },
    tick(dt) { if (fall) { fall += dt; const s = animateFall(e, dt); if (s) game.sfx(s); } walk = Math.max(0, walk - dt); roar = Math.max(0, roar - dt); if (on && !solo.busy) { on = null; } },
    busy: () => fall ? fall < (e.def.sculpt.fall.seconds || 3) - .3 : !!on || walk > 0 || roar > 0,
    end() { this.reset(true); e.valeThink = own; e.calm = was; },
  };
}

export function kitActor({ game, host }, e0) {
  let e = e0, G = e.brain, id = G.spec.id, died = false, made = false, face = G.face, held = false; const home = { x: G.g.position.x, z: G.g.position.z, face }, clips = () => G.clips, H = BEFORE[id] || {};
  // nobody to fight: between two moves he only stands there
  function hold() { G.think1 = () => { if (!G.act) clips().play('idle', { keep: true, fade: .3 }); }; G.lost = () => false; G.fell = () => {}; held = true; }
  function remake() { G.think1 = null; const old = e; host.act('rematch:' + id); made = true; if (old.g.parent) old.g.removeFromParent(); }          // after his death: a new one, as the game does it for a rematch
  function found() { const n = host.get(id); if (!n || n === G) return false; G = n; e = api.e = n.e; hold(); made = false; died = false; return true; }
  const walk = function* () { let t = 0; while (t < ACT.walk * 1.3) { t += G.dt; G.turn(home.to, 3); clips().play('walk', { keep: true, fade: .25 }); G.go(G.spec.pace); yield; } };
  const api = {
    e, home, name: G.spec.name, stages: (G.spec.phases?.length || 0) + 1, stage: 1, reach: () => null,
    moves: [...Object.entries(G.moves).map(([k, f]) => ({ id: k, name: nameOf(id, k, f.name && f.name !== k ? f.name : k), kind: 'attack', room: ROOM[id]?.includes(k), tail: TAIL[id]?.[k] })), { id: 'enter', name: SAY.enter, kind: 'also' }, { id: 'walk', name: SAY.walk, kind: 'also' }, { id: 'die', name: SAY.die, kind: 'also' }],
    setStage(n) { api.stage = n; },
    reset(hard) { if (died) { remake(); return; } if (made) return; G.stop(); G.act = null; if (hard) { G.pools.clear(); G.bits.clear(); G.shocks.clear(); } e.exposed = 0; G.g.position.x = home.x; G.g.position.z = home.z; G.face = e.face = home.face; },
    prep(m, hard) { if (made) return 1.6; if (m.id === 'enter') { G.sleep(); return 1.2; } const slept = G.state !== 'fight'; if (slept) { G.startFight(); clips().play('idle', { fade: .5 }); } G.phase = api.stage; (H[m.id] || H.any)?.(G); return slept ? .7 : hard ? .4 : 0; },
    fire(m, spot) {
      if (made && !found()) return; home.to = Math.atan2(spot.x - home.x, spot.z - home.z); if (G.state !== 'fight' && m.id !== 'enter') { G.startFight(); G.phase = api.stage; (H[m.id] || H.any)?.(G); } if (m.id !== 'enter') G.face = e.face = home.to;
      if (m.id === 'enter') { if (G.state !== 'asleep') G.sleep(); G.wake(true); } else if (m.id === 'die') { died = true; G.die(); } else if (m.id === 'walk') G.run(walk(), 'photo'); else G.run(G.moves[m.id](), m.id);
    },
    tick() { if (made) found(); },
    busy: () => died ? G.state !== 'remains' : G.state === 'waking' || !!G.act,
    end() { if (died || made) { if (!made) remake(); return; } G.stop(); H.any?.(G); host.act('rematch:' + id); },          // he goes back to sleep where he belongs, as a fresh one
  };
  hold(); return api;
}
