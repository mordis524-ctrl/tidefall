// THE CRABS OF THE CRAB FIGHT, how they think (switch `rockCrab`). Loaded by js/land/foes/foes.js like every creature's brain. Numbers: SMALL in js/data/rockCrab.js.
//   up     digs itself out of the sand          busy   pulls at the raft until somebody comes near
//   walk   comes at him   lift   the claw goes up, he can see it coming   slam   it lands where it pointed   stuck   it can't get the claw out: now he hits back
//   flee   runs along to the sea (f.route = [x, z]) and is gone
// The big one: js/boss/rockCrab.js.
import { BEACH, BIG_LOOK, DIG, FIRST_LIFT, RUN, SMALL } from '../../data/rockCrab.js';
import { BIG_BRAIN } from '../../boss/rockCrab.js';
const S = Math.sin, C = Math.cos, aim = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), SAND = BIG_LOOK.sand;
export const lesson = { first: true, lifted: false };          // the very first blow comes slowly · somebody has lifted a claw (the sign waits for it)
const armor = (f, on) => { const A = SMALL[f.kind].armor; if (f.e.def) f.e.def.frontArmor = on && A < 1 ? A : undefined; };
const at = f => f.e.g.position, big = f => f.kind === 'clawCrab2';

const brain = {
  breaks: ['lift'], firm: f => big(f) || f.state === 'up' || f.state === 'flee',
  birth(f) { f.cd = .3 + Math.random() * .7; armor(f, true); },
  // how deep it still is in the sand. man.position.y -= f.low (valeBodies.js)
  tick(f) { f.low = f.state === 'up' ? (1 - Math.min(1, f.k * 1.15)) * (f.e.def.tall + .25) : 0; },
  think(f, P, dt, T, d, W) {
    const N = SMALL[f.kind], e = f.e;
    if (f.state === 'up') { if ((f.puff = (f.puff || 0) - dt) < 0) { f.puff = .09; W.bits.spray('dust', P.x, .1, P.z, 2, SAND, { speed: 1.8, up: 2.2, size: .5 * N.r, life: .55, pull: 2, spread: .5 }); } if (f.t > DIG) W.go(f, 'walk'); return false; }
    if (f.state === 'busy') { f.face = W.turn(f.face, aim(P, { x: f.pulls[0], z: f.pulls[1] }), dt * 4); if (d < BEACH.near || e.hp < e.max || f.called) { f.cd = .2 + Math.random() * .6; W.go(f, 'walk'); } return false; }
    if (f.state === 'flee') { const [x, z] = f.route; if (Math.hypot(x - P.x, z - P.z) < 1.5) { f.home = true; return false; } return W.to(f, P, x, z, RUN, dt, 9); }
    if (f.state === 'walk') {
      if (f.cd < 0 && d < N.near && W.start(f)) { W.go(f, 'lift', { face: aim(P, T) }); return false; }
      if (d < N.near * .8) { f.face = W.turn(f.face, aim(P, T), dt * 6); return false; }
      return W.to(f, P, T.x, T.z, e.spd * (d > 6 ? 1.55 : 1), dt);
    }
    if (f.state === 'lift') { if (f.k < .7) f.face = W.turn(f.face, aim(P, T), dt * 3.4); if (f.t > f.long) W.go(f, 'slam'); return false; }
    if (f.state === 'slam') { if (f.t > N.slam) W.go(f, 'stuck'); return false; }
    if (f.state === 'stuck') { if (f.t > N.stuck) { f.cd = N.rest * (.8 + Math.random() * .5); W.go(f, 'walk'); } return false; }
    return false;
  },
  on: {
    lift(f, a, W) { const N = SMALL[f.kind]; f.long = lesson.first ? FIRST_LIFT : N.lift; lesson.first = false; lesson.lifted = true; f.face = a.face ?? f.face; W.sfx('clawLift|cardTick', { pitch: big(f) ? .9 : f.kind === 'sandCrab' ? 1.15 : 1.45, volume: .6 }); },
    slam(f) { f.long = SMALL[f.kind].slam; },
    stuck(f, a, W) {
      const N = SMALL[f.kind], p = at(f), x = p.x + S(f.face) * N.ahead, z = p.z + C(f.face) * N.ahead; f.long = N.stuck; armor(f, false); W.strike(f, { shape: 'circle', x, z, r: N.r }, 1, { pad: .05 });
      W.sfx('crabThud|slam', { pitch: big(f) ? 1.05 : f.kind === 'sandCrab' ? 1.4 : 1.8, volume: big(f) ? .8 : .45 }); W.shake(big(f) ? .22 : .07); W.bits.spray('dust', x, .2, z, big(f) ? 14 : 6, SAND, { speed: 3.2, up: 2.4, size: big(f) ? .7 : .4, life: .65, pull: 1, spread: .4 });
    },
    walk(f) { armor(f, true); }, up(f) { f.long = DIG; }, busy() {}, flee(f) { armor(f, false); },
  },
};
export const CRAB_BRAINS = { hillCrab: brain, sandCrab: brain, clawCrab2: brain, rockCrab: BIG_BRAIN };
