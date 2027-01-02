// BODIES OF BELLWAKE'S PEACEFUL CREATURES: a big shaggy grazer with a meadow on his back, and birds who walk in a line. Sculpted by
// tools/atelier/bellwake/wander_bodies.py (bones, no clips). The same way of working as bodies.js next door: pose(state, k, speed, t, f) every
// frame, glow(1), fall(seconds) = the last moment. bodies.js hands over `creature` and puts these into its own table.
//   states: idle walk · graze (head in the grass) · look (head up, at the hero) · freeze (one foot in the air) · and in a fight, see wanderBrains.js
export const WANDER_FILES = { meadowback: 'bellwake/wander_meadowback', tiptoe: 'bellwake/wander_tiptoe' };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, S = Math.sin, C = Math.cos, PI = Math.PI;
const SIDES = [['L', 1], ['R', -1]];

export const wanderBodies = creature => ({
  meadowback() {
    const b = creature('meadowback'), LEGS = [['FL', 0], ['BR', .08], ['FR', PI], ['BL', PI + .08]];
    const pose = (s, k, v, t) => {
      b.tick(t); const eat = b.ease('eat', s === 'graze' ? 1 : 0, 2.2), up = b.ease('up', s === 'look' ? 1 : 0, 4), low = b.ease('low', s === 'paw' ? 1 : 0, 9), run = b.ease('run', s === 'charge' ? 1 : 0, 14), rear = b.ease('rear', s === 'rear' ? step(0, .75, k) : 0, 12), slam = b.ease('slam', s === 'stomp' ? 1 - step(.4, 1, k) : 0, 34), puff = b.ease('puff', s === 'puffed' ? 1 : 0, 6), butt = b.ease('butt', s === 'butt' ? S(clamp(k) * PI) : 0, 22);
      const w = b.beats('w', 4.2 + run * 9), sw = S(w), m = Math.max(v, run), br = S(t * 1.25), bob = Math.abs(C(w)) * (.045 + .09 * run) * m;
      b.man.position.set(0, bob - .05 * low - .06 * slam, -.10 * low + .22 * butt); b.man.rotation.set(0, 0, sw * .028 * m);
      b.turn('body', -.40 * rear + .13 * slam + .05 * low + .03 * S(w * 2) * run, 0, sw * .035 * m); b.move('body', 0, .30 * rear + .012 * br, -.12 * rear); b.size('body', 1 + .010 * br + .03 * puff * S(t * 8), 1 + .014 * br);
      b.turn('tree', S(t * 1.1) * .035 - .10 * run + .20 * rear + .06 * S(w * 2 + 1) * m, 0, S(t * .83) * .045 + sw * .05 * m);
      b.turn('neck', .50 * eat - .24 * up + .28 * low + .20 * run - .30 * rear + .22 * slam + .16 * puff + .05 * S(w + .6) * m - .35 * butt, S(t * .37) * .16 * (1 - m) * (1 - eat), 0); b.move('neck', 0, -.16 * eat - .06 * low, .03 * eat);
      b.turn('head', .42 * eat - .06 * up + .30 * low + .22 * run + .10 * rear - .10 * slam + .10 * S(w + 1.2) * m + .25 * puff - .5 * butt, S(t * .29 + 1) * .12 * (1 - m), S(t * .53) * .05 + .05 * S(t * 2.1) * eat); b.move('head', 0, -.10 * eat, 0);
      const chew = (.5 + .5 * S(t * 5.2)) * (.35 + .65 * eat) * (1 - m); b.turn('jaw', .05 + .16 * chew + .22 * puff * (.6 + .4 * S(t * 8)) + .25 * slam, 0, 0); b.move('jaw', .035 * S(t * 5.2 + 1) * chew, 0, 0);
      for (const [n, d] of SIDES) { const fl = Math.pow(Math.max(0, S(t * .9 + d * 1.3)), 14) * S(t * 26); b.turn('ear' + n, -.25 * run - .2 * low, d * (.35 * run), d * (.12 * S(t * 1.1 + d) + .30 * fl - .34 * up + .35 * (run + low))); }
      b.turn('tail', .10 * S(t * 1.3) - .7 * run, 0, .26 * S(t * 1.7) * (1 + .6 * m));
      LEGS.forEach(([n, ph]) => { const a = w + ph, front = n[0] === 'F'; b.turn('leg' + n, -S(a) * (.30 + .42 * run) * m - (front ? .85 * rear : -.12 * rear) - (front && n === 'FR' ? low * Math.max(0, S(t * 7)) * .7 : 0), 0, 0); b.move('leg' + n, 0, Math.max(0, C(a)) * (.10 + .16 * run) * m + (front ? .52 * rear + (n === 'FR' ? low * Math.max(0, C(t * 7)) * .12 : 0) : 0), front ? .10 * rear : 0); });
      b.glow(.78 + .5 * Math.max(low, rear, run) + .05 * S(t * 2) - .35 * eat); return b;
    };
    return { ...b, pose, fall(t) {                                          // he lies down, slowly, and the meadow stays where it is a moment longer
      if (!t) b.tick(0); const a = step(0, .75, t), e = step(2.6, 3.4, t); b.man.rotation.set(0, 0, a * .10); b.man.position.set(0, -a * .62 - e * 1.7, 0); b.turn('neck', a * .45, a * .25, 0); b.turn('head', a * .25, 0, a * .3); b.turn('jaw', .05); b.turn('tree', 0, 0, a * .1 + S(t * 6) * .06 * (1 - a));
      LEGS.forEach(([n]) => { b.turn('leg' + n, (n[0] === 'F' ? -1 : 1) * a * 1.1, 0, 0); b.move('leg' + n, 0, a * .40, 0); }); b.glow(Math.max(0, .8 - t * .5)); return t < 3.4; } };
  },
  tiptoe() {
    const b = creature('tiptoe');
    const pose = (s, k, v, t) => {
      b.tick(t); const eat = b.ease('eat', s === 'graze' ? step(.15, .4, k % 1) * (1 - step(.7, .95, k % 1)) : 0, 12), still = b.ease('still', s === 'freeze' ? 1 : 0, 16), up = b.ease('up', s === 'look' ? 1 : 0, 9), mad = b.ease('mad', /wind|peck|kick|fly|chase/.test(s) ? 1 : 0, 10), back = b.ease('back', s === 'wind' ? step(0, .7, k) : 0, 16), hit = b.ease('hit', s === 'peck' ? 1 : 0, 34), hop = b.ease('hop', s === 'fly' ? S(clamp(k) * PI) : 0, 26), dizzy = b.ease('dizzy', s === 'dizzy' ? 1 : 0, 10);
      const w = b.beats('w', 6.2 + mad * 5), m = v * (1 - still), sw = S(w), nod = S(w * 2 + .5) * m, live = 1 - still;
      b.man.position.set(0, Math.abs(C(w)) * .05 * m + hop * .9 - eat * .10, hit * .16); b.man.rotation.set(0, dizzy * S(t * 5) * .25, dizzy * S(t * 6) * .10);
      b.turn('body', .10 * m + eat * .55 - back * .26 + hit * .42 + S(t * 1.6) * .02 * live, sw * .07 * m, sw * .06 * m); b.move('body', 0, S(t * 1.9) * .010 * live, 0);
      // the head stays where it is and the body walks under it, like every bird
      b.turn('neck', .10 * nod + eat * .95 - back * .62 + hit * .85 - .10 * up + mad * .22, S(t * .7) * .28 * live * (1 - m) * (1 - mad), 0); b.turn('neck2', -.14 * nod + eat * .55 - back * .30 + hit * .35 - .05 * up, 0, 0);
      b.turn('head', .06 * nod + eat * .15 + back * .60 - hit * .55 - mad * .10, S(t * .7 - .4) * .34 * live * (1 - m) * (1 - mad) + dizzy * S(t * 5 + 1) * .5, S(t * .47) * .14 * live * (1 - mad) + up * .20 * S(t * 1.1) + still * .22); b.turn('low', .03 + back * .30 + mad * .10 * Math.max(0, S(t * 17)) + dizzy * .2 + eat * .15 * Math.max(0, S(t * 20)), 0, 0);
      b.turn('crest', still * -.30 + S(t * 2.3) * .10 * live - .25 * mad + .18 * nod, 0, S(t * 1.9) * .12 * live); b.size('crest', 1, 1 + .22 * still + .25 * mad);
      for (const [n, d] of SIDES) { const fl = Math.max(hop, back * .8, mad * .25) * (.7 + .5 * S(t * 34)); b.turn('wing' + n, 0, d * (.10 * m + .3 * fl), d * (fl * 1.25 + .05 * S(t * 2 + d) * live)); }
      b.turn('tail', .10 * S(t * 2.6) * live + .25 * mad - .30 * eat, 0, sw * .10 * m);
      // still = one foot held high: R lifted, as if nobody had seen it
      for (const [n, d] of SIDES) { const a = w + (d > 0 ? 0 : PI), lift = Math.max(0, C(a)) * m, hold = d < 0 ? still : 0; b.turn('leg' + n, -S(a) * .42 * m - lift * .55 - hold * .95 - hop * .6 - eat * .55 + hit * .25, 0, d * dizzy * .1); b.turn('shin' + n, lift * 1.05 + hold * 1.35 + hop * 1.1, 0, 0); b.turn('foot' + n, lift * .5 + hold * .45 + S(a) * .25 * m + hop * .5, 0, 0); }
      b.glow(.92 + .25 * still + .3 * mad); return b;
    };
    return { ...b, pose, fall(t) {                                          // it sits down, folds its legs, and is gone in a puff of down
      if (!t) b.tick(0); const a = step(0, .35, t), e = step(.9, 1.3, t); b.man.position.set(0, -a * .95, 0); for (const [n] of SIDES) { b.turn('leg' + n, -a * 1.5, 0, 0); b.turn('shin' + n, a * 2.7, 0, 0); } b.turn('neck', a * .5); b.turn('neck2', a * .7); b.turn('head', a * .6); b.turn('crest', a * .9); b.glow(Math.max(0, .9 - t)); b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 1.3; } };
  },
});
