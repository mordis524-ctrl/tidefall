// THE TAPE MEASURE SNAKE: it lies rolled up in the grass like something a tailor lost. Then it shoots out to its full length, and zips back in. Numbers: SNAKE in js/data/buttonCreatures.js
//   s.play('stand' = rolled up | 'walk' = crawling | 'strike' = winds up, shoots forward along its own +z, lies there stretched out, rolls up again)      s.out = 0 .. 1 how far it is out      s.tip(v) = where its head is, in the world      s.hitting = true while it shoots forward
// Rolled up, its root is the middle of the roll. Crawling, its root is the middle of the snake. The body follows exactly the track of its head, so it never slides sideways.
import * as T from 'three';
import { SNAKE as M } from '../../data/buttonCreatures.js'; import { S, C, TAU, blinker, clamp, dice, ease, gaze, mix, near } from './rig.js';
const x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3(), m0 = new T.Matrix4(), e0 = new T.Euler(0, 0, 0, 'YXZ'), RAD = Math.PI / 180; let born = 1;
// one bend to the left and one to the right: where a place on the track is when one has gone s meters along it
const N = 96, BEND = M.bend * RAD, TRACK = (() => { const X = [0], Z = [0]; for (let i = 0; i < N; i++) { const a = BEND * C((i + .5) / N * TAU), d = M.wave * 1.15 / N; X.push(X[i] + S(a) * d); Z.push(Z[i] + C(a) * d); } const long = Z[N], mid = (Math.max(...X) + Math.min(...X)) / 2; return { X: X.map(v => v - mid), Z, long, arc: M.wave * 1.15 }; })();
const track = (s, out) => { const u = s / TRACK.arc, k = Math.floor(u), f = (u - k) * N, i = Math.min(N - 1, Math.floor(f)), g = f - i; out.x = mix(TRACK.X[i], TRACK.X[i + 1], g); out.z = mix(TRACK.Z[i], TRACK.Z[i + 1], g) + k * TRACK.long; return out; }, PACE = TRACK.long / TRACK.arc;
const [r0, GAP] = M.coil, turnOf = s => (-r0 + Math.sqrt(r0 * r0 + s * GAP / Math.PI)) * TAU / GAP, wide = a => r0 + GAP * a / TAU;          // a roll: how many turns s meters make, and how far out one is then
export function snake(me, v) {
  const R = me.rig, r = dice(v.seed || born++ * 17), n = me.kit.spine, L = M.long, gap = L / (n - 1), P = Array.from({ length: n + 1 }, () => new T.Vector3()), see = gaze(me, r, 46, .2), lid = blinker(r, [2.5, 6]), t0 = {}, t1 = {}; let t = r() * 9, gone = r(), crawl = 0, wave = 0, out = 0, lift = 0, bend = 0, lick = 1, back = 0, hum = 0;
  me.moves = ['stand', 'walk', 'strike']; me.pace = { walk: M.speed * me.size }; me.out = 0; me.bend = 0; me.hitting = false; me.tip = w => w.setFromMatrixPosition(R.W[R.of.tongue]).applyMatrix4(me.mesh.matrixWorld);
  me.begin = k => { if (k === 'strike') back = 0; }; let yaw = 0, tilt = 0, wind = 0;
  me.move = dt => {
    t += dt; const walk = me.doing === 'walk', hit = me.doing === 'strike', q = me.since; let want = walk ? 1 : 0; wind = 0; me.hitting = false;
    if (hit) { if (q < M.wind) { wind = ease(q / M.wind); want = 0; } else if (q < M.wind + M.out) { const e = (q - M.wind) / M.out; out = Math.max(out, 1 - (1 - e) * (1 - e)); want = -1; me.hitting = true; } else if (q < M.wind + M.out + M.hold) { out = 1; want = -1; } else { const e = (q - M.wind - M.out - M.hold) / M.back; out = e < 1 ? 1 - e * e * (1.7 - .7 * e) : 0; want = -1; if (e >= 1.12) me.play('stand'); } hum = q > M.wind ? Math.exp(-(q - M.wind - M.out) * 5) * (q > M.wind + M.out ? 1 : 0) : 0; } else hum = 0;
    if (want >= 0 && !hit) { if (!want && wave > .03) want = 1; out = near(out, want, dt, want ? 5 : 4); if (want < 1 && out < .004) out = 0; }          // first it lies straight, then it rolls up
    crawl = hit ? 0 : near(crawl, out > .02 ? (walk || wave > .03 || crawl > .5 ? 1 : crawl) : 0, dt, 9); if (out < .03) crawl = walk ? 1 : 0; wave = near(wave, walk && out > .93 ? 1 : 0, dt, walk ? 4 : 7); bend = near(bend, clamp(me.bend, -1, 1) * wave * .55, dt, 3); gone += (walk ? me.speed / me.size : 0) * dt / PACE * clamp(wave * 1.4); me.out = out;
    lift = near(lift, walk ? .24 : wind ? .75 - .25 * wind : hit ? 0 : me.seen ? .55 : .12, dt, hit ? 30 : 6); [yaw, tilt] = see(dt, walk ? .5 : 1);
    R.grow('eyeL', 1 + wind * .15, Math.max(.12, lid(dt) * (1 - me.hurt * .8)), 1); R.grow('eyeR', 1 + wind * .15, Math.max(.12, R.s[R.of.eyeL * 3 + 1]), 1); if ((lick -= dt) < 0) lick = mix(.9, 2.6, r()); const tongue = hit && q > M.wind ? 1.3 : lick < .42 ? ease(S(lick / .42 * Math.PI) * 1.6) : .02; R.grow('tongue', 1, 1, tongue); R.turn('tongue', lick < .42 ? S(t * 46) * 14 : 0);
  };
  me.later = () => {
    // 1. the line on the ground: the end is rolled up, the front lies straight or in waves
    const long = out * L, rest = L - long, A = turnOf(rest), rc = wide(A), shiftX = -rc * crawl * ease(out), base = -L / 2 * out * crawl - wind * .05, tight = 1 - wind * .05;
    for (let i = 0; i < n; i++) { const s = i * gap, p = P[i]; if (s <= rest) { const a = turnOf(s), f = a - A, w = wide(a) * tight; p.set(w * C(f) + shiftX, .035, w * S(f) + base); } else { const u = s - rest; p.set(rc * tight + shiftX, .035, u + base); if (wave > .001) { const c = s - L / 2; track(gone + c, t0); track(gone, t1); p.x += (t0.x + bend * c * c * .5) * wave; p.z = mix(p.z, t0.z - t1.z, wave); } if (hum > .01) p.x += S(u * 5 - t * 46) * .035 * hum * (u / L); } }
    // 2. the front comes up off the ground, every piece keeps its length
    const up = 7, from = n - 1 - up; for (let i = from + 1; i < n; i++) { const a = P[i - 1], k = (i - from) / up, pitch = lift * 1.15 * S(Math.min(1, k * 1.05) * Math.PI * .72) * (k < .85 ? 1 : .6); x.subVectors(P[i], i === from + 1 ? P[from] : P[n]); x.y = 0; x.normalize(); P[n].copy(P[i]); P[i].copy(a).addScaledVector(x, gap * C(pitch)); P[i].y = a.y + gap * S(pitch); }
    // 3. a bone at each place, lying the way the line goes
    for (let i = 0; i < n; i++) { z.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(); x.set(0, 1, 0).cross(z).normalize(); y.crossVectors(z, x); R.W[R.of['s' + i]].makeBasis(x, y, z).setPosition(P[i]); }
    const H = R.of.head, E = R.W[R.of['s' + (n - 1)]]; e0.set((tilt * .8 + lift * 46 + wind * -8 + me.hurt * 18) * RAD, yaw * (crawl && me.doing === 'walk' ? .4 : 1) * RAD, S(t * 1.1) * 3 * RAD + me.hurt * S(me.hurt * 20) * .3); R.W[H].makeRotationFromEuler(e0).setPosition(0, R.home[H].y - .035, R.home[H].z - 1.02).premultiply(E); for (const k of ['eyeL', 'eyeR', 'tongue']) { const i = R.of[k], j = i * 3; e0.set(R.r[j] * RAD, 0, 0); m0.makeRotationFromEuler(e0).scale(x.set(R.s[j], R.s[j + 1], R.s[j + 2])).setPosition(R.step[i]); R.W[i].copy(R.W[H]).multiply(m0); }
  };
}
