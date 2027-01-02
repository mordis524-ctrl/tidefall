// BODIES OF THE REDMOON COAST'S OWN CREATURES: a bunch of grapes, a scarecrow, a waterspout, a gate, a pile of stones, a coat.
// Sculpted by tools/atelier/redmoon/wild_bodies.py (bones, no clips). Here the bones are moved, so a body always does what the rules
// in js/land/foes/ are doing. The same way of working as js/dungeons/checkBodies.js, and its puppet.
//   const b = body('strayGate')   b.root (add it to the enemy)   b.pose(state, k, speed, t, f) every frame   b.glow(1) how bright it shines
//   b.fall(seconds)               its last moment; false when it's over
//   await warm(kinds)             all pictures are here, so a new body is complete at once (elites and rares need that)
import * as THREE from 'three';
import { fetchBody, puppet } from '../../dungeons/checkBodies.js';
import { BLOOM_FILES, bloomBodies } from './bloomBodies.js';   // BLOOM:
import { NEW } from '../../data/newLooks.js';
import { softLine, softSeeds } from '../../fx/nearFoes.js';
import { crewKinds, dayKinds, fetchVale, valeBody, valeHere, valeKinds } from './valeBodies.js';   // VALELIFE: Halfstorm's, with clips of their own
import { WANDER_FILES, wanderBodies } from './wanderBodies.js';   // PEACE: Bellwake's

const FILES = { sourGrapes: 'wild_grapes', strawBoss: 'wild_straw', downspout: 'wild_spout', strayGate: 'wild_gate', stack: 'wild_stack', goodCoat: 'wild_coat', grape: 'wild_grape', bird: 'wild_bird', stone: 'wild_stone', ...BLOOM_FILES, ...WANDER_FILES };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, S = Math.sin, C = Math.cos, TAU = 6.2832;
const LANDS = { bloomland: Object.keys(BLOOM_FILES), bellwake: Object.keys(WANDER_FILES) }; LANDS.redmoon = Object.keys(FILES).filter(k => !(k in BLOOM_FILES) && !(k in WANDER_FILES));   // BLOOM: a land only ever loads its own pictures
export const bodyIds = LANDS.redmoon;
const all = {}, done = new Set();
export const warm = (land = 'redmoon') => all[land] ??= land === 'homeIsland' /* THREEDAYS */ ? Promise.all(dayKinds.map(k => fetchVale(k).catch(e => console.warn('creature', k, e.message)))) : land === 'newBellwake' || land === 'keepCrew' /* KEEPCREW */ ? Promise.all((land === 'keepCrew' ? crewKinds : valeKinds.filter(k => NEW.villageRaid || !crewKinds.includes(k))).map(k => fetchVale(k).catch(e => console.warn('creature', k, e.message)))) : Promise.all((LANDS[land] || LANDS.redmoon).map(k => fetchBody(FILES[k]).then(() => done.add(k)).catch(e => console.warn('creature', k, e.message))));
export const bodyHere = k => valeKinds.includes(k) ? valeHere(k) : done.has(k);

// what shines gets a paint of its own per creature: it can breathe, flare up and go out
function creature(kind) {
  const lit = [], b = puppet(FILES[kind], undefined, g => g.traverse(o => {
    if (o.isMesh && kind in WANDER_FILES && o.material.name === 'paint' && !o.material.userData.sunny) { o.material.userData.sunny = true; o.material.shadowSide = THREE.DoubleSide/* like everybody else's: no shadow program of its own in the middle of a walk */; o.material.color.multiplyScalar(kind === 'tiptoe' ? 1.16 : 1.34); }   // PEACE: the Vale's light is soft, so their paint is a little brighter
    if (!o.isMesh || !/^(ember|ray)$/.test(o.material.name)) return; const ray = o.material.name === 'ray', near = NEW.nearFoes && kind in BLOOM_FILES && !ray && softSeeds(o.material.map, kind);   // NEARFOES
    o.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide, fog: !ray, ...(ray ? { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false } : near || {}) });
    o.castShadow = o.receiveShadow = false; o.userData.noOutline = o.userData.rareFx = true; lit.push([o.material, ray]);
  }) || (NEW.nearFoes && kind in BLOOM_FILES && softLine(g)));   // NEARFOES
  b.glow = v => { for (const [m, ray] of lit) m.color.setScalar(Math.max(0, v) * (ray ? 1 : 1.35)); };
  b.free = () => { for (const [m] of lit) m.dispose(); };
  b.glow(1); return b;
}

const MAKE = {
  // ---------- terraces: these two may be funny ----------
  sourGrapes() {
    const b = creature('sourGrapes');
    const pose = (s, k, v, t) => {
      b.tick(t); const sq = b.ease('sq', s === 'wind' ? k : 0, 22), air = b.ease('air', s === 'jump' ? 1 : 0, 20), hit = b.ease('hit', s === 'bump' ? 1 : 0, 26), w = t * 15, y = Math.abs(S(w)) * .07 * v;
      b.man.position.set(0, y - sq * .10, hit * .18); b.man.rotation.set(.10 * v + hit * .42 - air * .2, S(w * .5) * .10 * v, S(w * .5) * .09 * v);
      b.move('bunch', 0, -sq * .26 + S(t * 2.4) * .012 * (1 - v), -hit * .05); b.size('bunch', 1 + sq * .26 - air * .08, 1 - sq * .42 + air * .16 + S(w * 2) * .03 * v); b.turn('low', S(w * .5 + 1) * .16 * v - air * .3, 0, S(w * .5) * .20 * v);
      b.turn('leafT', S(w * .5) * .05 * v + air * .35 - sq * .1, S(t * .8) * .1, S(t * 1.9) * .05); b.move('brow', 0, -.03 * sq - .012 * hit, .01 * sq);
      for (let i = 0; i < 4; i++) { const sx = i < 2 ? -1 : 1, sz = i % 2 ? -1 : 1, st = S(w + (sx * sz > 0 ? 0 : Math.PI)); b.turn('leg' + i, -st * .34 * v * 1 - air * sz * .5, 0, sx * (sq * .34 + Math.max(0, st) * .20 * v - air * .55)); b.turn('leg' + i + '2', st * .2 * v, 0, sx * (-sq * .55 + air * .7)); }
      b.glow(1 + sq * .8 + .15 * S(t * 3)); return b;
    };
    return { ...b, pose, fall(t) { if (!t) b.tick(0); b.root.visible = t < .12; b.man.scale.set(1 + t * 5, Math.max(.05, 1 - t * 6), 1 + t * 5); return t < .14; } };          // plop. What is left rolls (trail.js)
  },
  strawBoss() {
    const b = creature('strawBoss');
    const pose = (s, k, v, t, f = {}) => {
      b.tick(t); const point = b.ease('point', s === 'wind' ? 1 : 0, 12), sag = b.ease('sag', s === 'out' ? 1 : s === 'floored' ? 1.35 : 0, s === 'walk' ? 6 : 9), w = t * 6.2, hop = Math.abs(S(w)) * v, land = Math.max(0, C(w * 2)) * v;
      b.move('post', 0, hop * .30, 0); b.turn('post', .10 * v, 0, S(w) * .07 * v + S(t * 1.1) * .03); b.move('coat', 0, -sag * .20 - land * .04, 0); b.turn('coat', sag * .34, 0, S(t * 1.7) * .03 + sag * .10); b.turn('chest', sag * .34 - point * .10, point * .5, 0); b.turn('hem', -.14 * v * S(w) - sag * .2, 0, S(t * 2.1) * .05); b.size('hem', 1 + land * .06 + sag * .10);
      // the right arm points at whoever stands in front of him; the left one hangs on to the hat
      b.turn('armR', 0, point * 1.12, .14 * S(w + 1) * v + sag * 1.10 + point * .10 + S(t * 1.3) * .04); b.turn('armL', 0, -point * .35, -.14 * S(w) * v - sag * 1.16 + point * .35 - S(t * 1.5) * .04);
      b.turn('lamp', S(t * 2.6) * .16 + point * .2, 0, -sag * 1.0 + S(t * 2.1) * .14); b.turn('head', sag * .45 - point * .16, S(t * .7) * .22 * (1 - point), S(t * .9) * .06 + sag * .2); b.turn('hat', -.26 + sag * .16 + S(w * 2) * .05 * v, 0, S(t * 1.2) * .03 - sag * .10); b.move('hat', 0, hop * .05, 0);
      const gone = f.birds === false; for (let i = 0; i < 3; i++) { b.size('bird' + i, gone ? .001 : 1); b.move('bird' + i, 0, point * .07 * Math.max(0, S(t * 22 + i * 2)) + Math.max(0, S(t * 1.4 + i * 2.1) - .8) * .25, 0); b.turn('bird' + i, point * .3, S(t * .6 + i * 2) * .6, 0); }
      b.glow((1 - .55 * Math.min(1, sag)) * (1 + .12 * S(t * 9) * S(t * 5.3) + point * .5)); return b;
    };
    return { ...b, pose, fall(t) {                                          // he goes stiff, stretches out both arms, and three birds fly up out of him (trail.js)
      if (!t) b.tick(0); const a = step(0, .2, t), c = step(.75, 1.25, t), e = step(2.1, 2.6, t); b.turn('coat', 0); b.turn('chest', -a * .1); b.move('coat', 0, a * .08, 0); b.turn('armR', 0, 0, -a * .14); b.turn('armL', 0, 0, a * .14); b.turn('head', -a * .3); b.turn('post', -c * 1.52, 0, 0); b.move('post', 0, S(clamp((t - 1.25) / .25) * Math.PI) * .10 + c * .16, 0); for (let i = 0; i < 3; i++) b.size('bird' + i, t < .12 ? 1 : .001);
      b.glow(1 - c * .7); b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 2.6; } };
  },
  // ---------- gorge: nobody winks ----------
  downspout() {
    const b = creature('downspout');
    const pose = (s, k, v, t, f = {}) => {
      b.tick(t); const full = b.ease('full', f.full ?? 1, 5), fill = b.ease('fill', s === 'wind' ? k : 0, 14), spit = b.ease('spit', s === 'spit' ? 1 : 0, 20), dry = b.ease('dry', s === 'cough' ? 1 : 0, 9), sip = b.ease('sip', s === 'drink' ? 1 : 0, 6), w = b.beats('w', 6 - 1.5 * full), sw = S(w) * v, shake = s === 'spit' ? S(t * 60) * .02 : 0;
      b.man.position.set(0, Math.abs(C(w)) * .05 * v, -.10 * fill + .06 * spit); b.man.rotation.set(0, sw * .10, sw * .10);
      b.turn('body', -.22 * fill + .14 * spit + .62 * sip + dry * (.12 + .22 * Math.max(0, S(t * 11))), S(t * .5) * .10 * (1 - v) * (1 - fill), 0); b.move('body', 0, -.05 * fill - .06 * sip + S(t * 1.5) * .012, 0); b.size('body', 1 + .15 * fill - .05 * spit, 1 + .10 * fill - .06 * dry);
      b.turn('head', -.10 - .34 * fill - .50 * spit - .2 * sip - dry * .25 + S(t * 1.5) * .025 + shake, 0, 0); b.turn('jaw', .16 + .20 * fill + .62 * spit + .25 * sip + dry * (.35 + .2 * S(t * 11)) + S(t * 1.5) * .03 - shake, 0, 0);
      for (const [n, d] of [['L', 1], ['R', -1]]) { b.size('cheek' + n, 1 + .28 * fill - .1 * spit); b.move('cheek' + n, d * .05 * fill, 0, 0); b.turn('cheek' + n, 0, d * (.30 * fill + .06 * S(t * 1.5)), 0); b.move('leg' + n, 0, Math.max(0, d * sw) * .13, d * C(w) * .16 * v); b.turn('leg' + n, 0, 0, 0); b.turn('nub' + n, -.3 * fill + .5 * sip, 0, d * .2 * fill); }
      b.size('water', .35 + .65 * full, .25 + .85 * full); b.move('water', 0, -.12 * (1 - full), .16 * fill); b.glow((.10 + .90 * full) * (1 + .55 * fill + .5 * spit + .10 * S(t * 2.2))); return b;
    };
    return { ...b, pose, fall(t) { if (!t) { b.tick(0); } const a = step(0, .35, t), e = step(3.2, 4, t); b.man.rotation.set(-a * .10, 0, 0); b.man.position.y = -a * .20 - e * 1.5; b.turn('body', 0); b.turn('head', -.42 * a); b.turn('jaw', .30 * a); for (const n of 'LR') { b.move('leg' + n, 0, -.1 * a, .1 * a); b.size('cheek' + n, 1); } b.glow(Math.max(0, 1 - t / 2.6)); return t < 4; } };   // it sits down, and is what it always was
  },
  strayGate() {
    const b = creature('strayGate');
    const pose = (s, k, v, t) => {
      b.tick(t); const wind = s === 'wind', op = b.ease('op', wind ? step(0, .8, k) * 1.95 : s === 'open' ? 1.95 : s === 'slam' ? -.10 : s === 'bolted' ? 0 : .05 + .16 * v * (1 + S(t * 7)), s === 'slam' ? 34 : 16), up = b.ease('up', s === 'slam' ? 1 : 0, 18), bolt = b.ease('bolt', s === 'bolted' ? 1 : 0, 14), w = t * 7.4, sw = S(w) * v, rat = bolt * S(t * 47) * (.5 + .5 * S(t * 7.1));
      b.man.position.set(rat * .035, Math.abs(C(w)) * .07 * v, up * .22); b.man.rotation.set(.10 * v + up * .16 - (wind ? .16 * k : 0), 0, sw * .07 + rat * .02);
      b.turn('frame', 0, sw * .12 + S(t * .55) * .14 * (1 - v) * (wind || bolt > .5 ? 0 : 1), 0);
      // one post steps, the other one drags its stone behind it
      b.turn('postL', -sw * .42, 0, 0); b.move('postL', 0, Math.max(0, C(w)) * .16 * v, 0); b.turn('postR', sw * .20 + .14 * v, 0, 0);
      b.turn('leaf', rat * .05, op, rat * .025); b.turn('latch', 0, 0, S(t * 40) * .2 * bolt); b.turn('chain', S(t * 6) * .25 * v, 0, S(t * 4.3) * .15 + rat * .5);
      b.glow(wind ? 1 + 1.6 * k : s === 'slam' || s === 'open' ? 2 : bolt > .3 ? .30 + .25 * Math.max(0, S(t * 9)) : .62 + .16 * S(t * 1.7)); return b;
    };
    return { ...b, pose, fall(t) { if (!t) b.tick(0); const a = step(.1, .75, t), e = step(2.2, 2.8, t); b.turn('leaf', 0, .05 + S(t * 9) * .10 * (1 - a), 0); b.turn('postL', 0); b.turn('postR', 0); b.turn('frame', 0); b.move('postL'); b.man.rotation.set(-a * a * 1.53, 0, 0); b.man.position.set(0, a * .12 + S(clamp((t - .72) / .2) * Math.PI) * .07, 0); b.glow(Math.max(0, .8 - t)); b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 2.8; } };      // it lies down flat, politely
  },
  // ---------- moor ----------
  stack() {
    const b = creature('stack'), Y = [0, .47, .92, 1.31, 1.74, 2.09, 2.46], H = [.44, .42, .36, .40, .32, .34, .44], N = 7, at = Y.map(() => null);
    const pose = (s, k, v, t, f = {}) => {
      b.tick(t); const n = f.stones ?? N, reach = b.ease('reach', s === 'reach' ? k : 0, 16), lean = b.ease('lean', s === 'lean' ? k : 0, 14), w = b.beats('w', 3.2 + (N - n) * .55), flat = b.ease('flat', s === 'fallen' ? 1 : s === 'pile' ? 1 - step(0, 1, k) : 0, s === 'fallen' ? 20 : 24), top = n - 1, hold = f.away ? 1 : 0;
      b.man.position.set(0, 0, 0); b.man.rotation.set(0, 0, 0);
      // the seven that are left: the top one always sits on top, whichever stones it has lost
      let y = 0; for (let j = 0; j < N; j++) {
        const i = j < n - 1 ? j : j === n - 1 ? N - 1 : j - 1, on = j < n - (hold ? 1 : 0), q = j / Math.max(1, n - 1), sway = S(w + j * .55) * (.02 + .075 * v) * q + S(t * 23 + j * 1.3) * .012 * lean * j, hop = Math.max(0, S(w * 2 - j * .5)) * .07 * v;
        const fwd = lean * (-.22 + .06 * S(t * 20)) * q * 1.4 + .16 * v * q, up = i === N - 1 ? reach * .62 : 0;
        const fx = (j % 2 ? 1 : -1) * (.10 + .05 * j), fz = .45 + j * .37;                      // where it lies after it has fallen over
        const X = sway * (1 - flat) + fx * flat, Z = fwd * (1 - flat) + fz * flat, YY = (y + hop + up) * (1 - flat) + (.02 + S(flat * Math.PI) * .5 * q) * flat;
        b.move('s' + i, X, YY - Y[i], Z + (i === N - 1 ? -reach * .22 : 0)); b.turn('s' + i, flat * (1.1 + j * .5), S(w * .5 + j * 1.7) * .12 * (v + .25) * (1 - flat) + (i === N - 1 ? S(reach * 3) * .8 : 0), sway * .6); b.size('s' + i, on ? 1 : .001); if (on) y += H[i] + .035;
      }
      b.glow((.62 + .22 * S(t * 1.6)) * (1 + 1.1 * reach + 1.3 * lean + (N - n) * .16) * (1 - .4 * flat)); return b;
    };
    return { ...b, pose, tall: n => Y.slice(0, n).reduce((a, _, i) => a + H[i] + .035, 0), fall(t) {        // one small round stone is left. It turns once, as if it had remembered
      if (!t) b.tick(0); const a = step(0, .5, t), e = step(1.6, 2.2, t), z = step(3.6, 4.2, t); for (let i = 0; i < N - 1; i++) { const d = i * 2.4; b.move('s' + i, S(d) * a * (.5 + i * .16), (Y[i] * (1 - a * a)) - Y[i] - e * .7, C(d) * a * (.4 + i * .14)); b.turn('s' + i, a * (1 + i), d * a, a * 1.3); } b.move('s6', 0, -Y[6] * Math.min(1, t * t * 6) + S(clamp((t - .42) / .3) * Math.PI) * .16, a * .3); b.turn('s6', 0, step(2.2, 3.3, t) * TAU, 0); b.size('s6', Math.max(.001, .72 - z * .72)); b.glow(t < 2 ? Math.max(0, 1 - t) : Math.max(0, S(clamp((t - 2.2) / 1.4) * Math.PI))); return t < 4.2; } };
  },
  goodCoat() {
    const b = creature('goodCoat');
    const pose = (s, k, v, t) => {
      b.tick(t); const wide = b.ease('wide', s === 'wind' ? k : 0, 13), on = b.ease('on', s === 'worn' ? 1 : 0, 11), down = b.ease('down', s === 'floor' ? 1 : 0, 9), w = t * 1.9, air = (1 - down) * (1 - on), gust = S(w) * .5 + S(w * 2.3 + 1) * .3;
      b.man.position.set(0, air * (.10 + .06 * S(t * 1.3)) + wide * .22 - down * .10, 0); b.man.rotation.set(.12 * v * air - wide * .08 - down * 1.25, 0, S(t * .9) * .05 * air); b.size('coat', 1, 1); b.man.scale.set(1 + on * .1, 1 - down * .15, 1);
      b.turn('top', .10 * v * air + on * .16, 0, 0); b.turn('coat', (.20 * v + .05 * gust) * air - wide * .12, 0, .04 * gust * air); b.turn('low', (.34 * v + .13 * gust) * air + wide * .24 + down * .3, 0, .06 * S(w + .8) * air);
      for (const [n, d] of [['L', 1], ['R', -1]]) {
        b.turn('flap' + n, -.05 * v, d * (wide * 1.55 + (.16 + .12 * S(w + d)) * air + down * .5 - on * .05), 0); b.turn('flap' + n + '2', -.10 * v * air, d * (wide * .4 + .10 * S(w * 1.4 + d) * air), 0);
        b.turn('arm' + n, -on * 1.05 - wide * .25 - .12 * v, d * -on * .5, d * (wide * 1.35 + .06 * S(w * 1.2 + d) - on * .45 + down * .7)); b.turn('arm' + n + '2', -on * .85 + .22 * v * air, 0, d * (wide * .35 - on * .65 + .08 * gust)); b.turn('arm' + n + '3', .30 * v * air + .12 * S(w * 1.7 + d * 2) - on * .4, 0, d * (wide * .25 - on * .45));
        b.turn('line' + n, 0, d * (.25 * v + .16 * S(w * .8)), d * (.12 * S(w + d) + wide * .25 - down * .3));
      }
      b.size('line', 1 - on * .999); b.glow((.50 + .10 * S(t * 1.5)) * (1 - .6 * down) + wide * 1.0 + on * .15); return b;
    };
    return { ...b, pose, fall(t) {                                          // it folds itself, neatly. It was only for Sundays
      if (!t) b.tick(0); const a = step(0, .5, t), c = step(.45, .95, t), d = step(.9, 1.35, t), e = step(2.3, 2.8, t); for (const [n, q] of [['L', 1], ['R', -1]]) { b.turn('arm' + n, -a * .5, 0, -q * a * .7); b.turn('arm' + n + '2', -a * .6, 0, -q * a * 1.3); b.turn('arm' + n + '3', 0, 0, -q * a * .9); b.turn('flap' + n, 0); b.turn('flap' + n + '2', 0); } b.turn('coat', 0); b.turn('low', c * 2.6); b.turn('top', d * 1.1); b.size('line', Math.max(.001, 1 - a)); b.man.position.set(0, -c * .5 - d * .35, 0); b.man.rotation.set(-d * .5, 0, 0); b.man.scale.set(1 - d * .25 - e * .7, Math.max(.02, 1 - d * .5 - e * .48), 1 - e * .9); b.glow(Math.max(0, .6 - t * .3)); return t < 2.8; } };
  },
  grape: () => creature('grape'), stone: () => creature('stone'),
  bird() { const b = creature('bird'); return { ...b, fly(t) { b.turn('wingL', 0, 0, Math.sin(t) * .8 + .15); b.turn('wingR', 0, 0, -Math.sin(t) * .8 - .15); } }; },
};
Object.assign(MAKE, bloomBodies(creature), wanderBodies(creature));   // BLOOM: PEACE:
export const body = kind => valeKinds.includes(kind) ? valeBody(kind) : MAKE[kind]();
