// MINNOW IN THE CRAB FIGHT (switch `rockCrab`): she stays close behind him, away from whoever comes at him. No crab looks at her, nothing can hurt her. Every few seconds she throws a rock (throw.js). Numbers: KID in js/data/rockCrab.js.
//   kid.update(dt, { danger: [x, z] | null, big: is it the big one, marks: his warnings, rock: { aim(spot), landed(spot), far, open } | null = whom she could throw at })      kid.stand(x, z, face) = put there      kid.go = [x, z] | null: walk there instead
import { KID as K } from '../../data/rockCrab.js'; import { createMinnowBody } from '../../looks/minnowBody.js'; import { inside } from '../../fx/giantFx.js'; import { createThrow } from './throw.js';
const S = Math.sin, C = Math.cos, near = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(S(b - a), C(b - a))));
export function createKid({ scene, player, H }) {
  const her = createMinnowBody({ scene }), p = her.root.position, P = player.position, crumbs = []; const arm = createThrow({ scene, her }); let speed = 0, side = 1, doing = '', fear = 0, next = K.rock.first, since = 9, threw = false;
  const free = (x, z) => H.walk(x, z) && H.clearAt(x, z) > .4, play = (n, o) => { if (n !== doing || n === 'run' || n === 'walk') { if (n !== doing) her.play(n, o); else if (her.body) { const a = o?.speed; if (a && Math.abs(a - play.v) > .4) { play.v = a; her.play(n, { ...o, soft: 0 }); } } doing = n; } }; play.v = 0;
  return {
    her, arm, go: null, ready: () => her.ready(), stand(x, z, face = 0) { p.set(x, 0, z); her.root.rotation.y = face; speed = 0; crumbs.length = 0; this.go = null; arm.before(); arm.stop(); next = K.rock.first; },
    update(dt, { danger = null, big = false, marks = [], rock = null } = {}) {
      // a rock: every so often, and at once when the crack on the big one's back is open. She stands still for it, but not in a place that is about to be hit
      since += dt; if (rock) next -= dt; else next = Math.max(next, K.rock.first); if (!rock?.open) threw = false; const danger2 = marks.some(m => !m.gone && inside(m, p.x, p.z, .6));
      if (rock && !arm.busy && !this.go && !danger2 && speed < 3 && rock.far > K.rock.far[0] && rock.far < K.rock.far[1] && (next <= 0 || rock.open && !threw && since > K.rock.crack)) { if (arm.start(rock.aim, rock.landed)) { threw = !!rock.open; since = 0; next = K.rock.every[0] + Math.random() * (K.rock.every[1] - K.rock.every[0]); } }
      const gap = big ? K.boss : K.behind, c = crumbs.at(-1); if (!c || Math.hypot(P.x - c[0], P.z - c[1]) > .9) { crumbs.push([P.x, P.z]); if (crumbs.length > 40) crumbs.shift(); }
      let want = this.go; const far = Math.hypot(P.x - p.x, P.z - p.z);
      if (!want) {
        if (far > K.lost) { const q = [...crumbs].reverse().find(q => { const d = Math.hypot(P.x - q[0], P.z - q[1]); return d > 2 && d < 8; }) || [P.x - S(player.rotation.y) * 2, P.z - C(player.rotation.y) * 2]; p.x = q[0]; p.z = q[1]; }
        // behind him, seen from whoever comes at him. Without anybody: the way he came
        const away = danger ? Math.atan2(P.x - danger[0], P.z - danger[1]) : far > .1 ? Math.atan2(p.x - P.x, p.z - P.z) : 0;
        side = S(Math.atan2(p.x - P.x, p.z - P.z) - away) >= 0 ? 1 : -1;          // on the side she is on already, so she never runs through between them
        for (const d of [...(danger ? [] : [0] /* nobody to hide from: she stays on her side. Without it she ran around him in circles for as long as he stood still */), ...[K.aside, K.aside * 1.5, .4, -K.aside, -K.aside * 1.5, -.4].map(d => d * side)]) { const x = P.x + S(away + d) * gap, z = P.z + C(away + d) * gap; if (free(x, z) && !marks.some(m => !m.gone && inside(m, x, z, .6))) { want = [x, z]; break; } }
        if (!want || far > gap + 5 && crumbs.length > 2) { want = crumbs.find(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 1.2) ? crumbs[Math.min(crumbs.length - 1, crumbs.findIndex(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 1.2) + 2)] : want || crumbs[0]; }
      }
      // around him, not past whoever he fights
      if (want && danger && !this.go) { const a = Math.atan2(p.x - P.x, p.z - P.z), b = Math.atan2(want[0] - P.x, want[1] - P.z), turn = Math.atan2(S(b - a), C(b - a)); if (Math.abs(turn) > 1 && far < 7) { const c = a + Math.sign(turn) * .8, r = Math.max(2, far * .9); want = [P.x + S(c) * r, P.z + C(c) * r]; } }
      if (arm.busy && !danger2) want = null;
      const dx = want ? want[0] - p.x : 0, dz = want ? want[1] - p.z : 0, d = Math.hypot(dx, dz), moving = d > (speed > .3 ? .18 : K.slack), v = moving ? Math.min(K.most, Math.max(K.walk, d * 2.4)) : 0; speed += (v - speed) * Math.min(1, dt * (v > speed ? 7 : 11));
      if (speed > .15 && d > .02) {
        const s = Math.min(d, speed * dt); let x = p.x + dx / d * s, z = p.z + dz / d * s; if (!H.walk(x, z, null, { x: p.x, z: p.z })) { const X = H.walk(x, p.z, null, { x: p.x, z: p.z }), Z = H.walk(p.x, z, null, { x: p.x, z: p.z }); if (X) z = p.z; else if (Z) x = p.x; else if (crumbs.length) { const q = crumbs[Math.max(0, crumbs.length - 3)]; x = p.x + (q[0] - p.x) * Math.min(1, dt * 3); z = p.z + (q[1] - p.z) * Math.min(1, dt * 3); } }
        p.x = x; p.z = z; H.push?.(p, .3); her.root.rotation.y = near(her.root.rotation.y, Math.atan2(dx, dz), dt * 10);
        if (speed > 2.1) play('run', { speed }); else play('walk', { speed });
      } else { const to = danger || [P.x, P.z]; her.root.rotation.y = near(her.root.rotation.y, Math.atan2(to[0] - p.x, to[1] - p.z), dt * (arm.busy ? 11 : 5)); play('stand'); }
      fear += ((danger ? 1 : 0) - fear) * Math.min(1, dt * 3); if (her.face) { her.face.mood = fear > .5 ? 'surprised' : this.go ? 'sad' : 'calm'; her.face.look = danger ? null : player; } arm.before(); her.update(dt); arm.update(dt);
    },
  };
}
