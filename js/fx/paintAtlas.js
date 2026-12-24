// THE PAINTED PIECES: small storybook shapes (star, sword, flame, bolt, leaf, cup...) drawn once in code on one picture.
// Every shape is painted in shades of grey: dark = ink edge, middle = body, bright = rim and core. The colors come later, so one flame
// can be fire or poison (js/fx/paintKit.js). Look at them all: globalThis.tfPaint?.canvas on a page that has drawn one.
export const NAMES = ['glow', 'star', 'sword', 'shard', 'gem', 'flameA', 'flameB', 'flameC', 'leaf', 'cup', 'plate', 'boltA', 'boltB', 'boltC', 'drop', 'tail', 'ice', 'streak', 'puff', 'beam', 'ember', 'petal', 'crownBolt', 'burst', 'bell', 'lantern', 'hammer', 'dice', 'bubble', 'flake', 'frost', 'dizzy', 'up', 'blazeA', 'blazeB'];
export const COLS = 6, ROWS = 6;
const SIZE = 256;
export const CELL = Object.fromEntries(NAMES.map((n, i) => [n, i]));

const grey = (v, a = 1) => { const x = Math.round(v * 255); return `rgba(${x},${x},${x},${a})`; };
export function drawAtlas(canvas = document.createElement('canvas')) {
  canvas.width = COLS * SIZE; canvas.height = ROWS * SIZE; const g = canvas.getContext('2d'); g.lineJoin = g.lineCap = 'round';
  const P = d => new Path2D(d);
  // a solid thing: ink edge, body from bright (upper left) to deep (lower right), then `inside`, then a bright rim on the lit side
  function solid(path, { hi = .68, lo = .34, ink = 9, rim = .95, width = 7 } = {}, inside) {
    const p = typeof path === 'string' ? P(path) : path;
    g.lineWidth = ink; g.strokeStyle = grey(.04); g.stroke(p);
    const f = g.createLinearGradient(20, 5, 78, 95); f.addColorStop(0, grey(hi)); f.addColorStop(1, grey(lo)); g.fillStyle = f; g.fill(p);
    g.save(); g.clip(p); inside?.();
    if (rim) { const r = g.createLinearGradient(15, 10, 80, 90); r.addColorStop(0, grey(rim)); r.addColorStop(.55, grey(rim, .25)); r.addColorStop(.8, grey(.2, .55)); g.strokeStyle = r; g.lineWidth = width; g.stroke(p); }
    g.restore();
  }
  const face = (d, v, a = 1) => { g.fillStyle = grey(v, a); g.fill(P(d)); };
  const line = (d, v, w, a = 1) => { g.strokeStyle = grey(v, a); g.lineWidth = w; g.stroke(P(d)); };
  const spot = (x, y, r, v, a = 1) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, grey(v, a)); f.addColorStop(1, grey(v, 0)); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const flame = (outer, mid, core) => solid(outer, { hi: .33, lo: .3, ink: 7, rim: .42, width: 4 }, () => { face(mid, .62); face(core, .97); });
  const bolt = (pts, limbs, w = 1) => {
    const path = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (const l of limbs) l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
    for (const [v, t, a] of [[.05, 19, .85], [.36, 15, 1], [.66, 10.5, 1], [1, 5.4, 1]]) { path(); g.strokeStyle = grey(v, a); g.lineWidth = t * w; g.stroke(); }
  };
  const DRAW = {
    glow() { const f = g.createRadialGradient(50, 50, 0, 50, 50, 49); f.addColorStop(0, grey(1, .95)); f.addColorStop(.25, grey(1, .55)); f.addColorStop(.6, grey(1, .16)); f.addColorStop(1, grey(1, 0)); g.fillStyle = f; g.fillRect(0, 0, 100, 100); },
    star() { const s = 'M50 5 Q57 41 95 50 Q57 59 50 95 Q43 59 5 50 Q43 41 50 5Z'; g.lineWidth = 9; solid(s, { hi: .62, lo: .5, rim: 0 }, () => {
      for (const a of [0, 1, 2, 3]) { g.save(); g.translate(50, 50); g.rotate(a * Math.PI / 2); face('M0 0 L0 -46 Q7 -9 9 -9Z', .4); face('M0 0 L0 -46 Q-7 -9 -9 -9Z', .66); g.restore(); } spot(50, 50, 24, .95); spot(50, 50, 13, 1); }); },
    sword() {
      solid('M50 3 L60 17 L57 68 L43 68 L40 17Z', { hi: .8, lo: .5 }, () => { face('M50 3 L60 17 L57 68 L50 68Z', .5); face('M50 3 L40 17 L43 68 L50 68Z', .97); line('M50 16 L50 62', .66, 2.4); });
      solid('M46 72 L54 72 L54 90 L46 90Z', { hi: .4, lo: .22, rim: .5, width: 3 }); solid('M24 65 Q50 74 76 65 L78 73 Q50 82 22 73Z', { hi: .75, lo: .42, width: 4 }); solid('M50 86 A6.5 6.5 0 1 1 49.9 86Z', { hi: .95, lo: .5, width: 3 });
    },
    shard() { solid('M50 2 L68 38 L54 98 L33 44Z', { ink: 8 }, () => { face('M50 2 L68 38 L52 46Z', .52); face('M50 2 L33 44 L52 46Z', .86); face('M33 44 L52 46 L54 98Z', .56); face('M68 38 L52 46 L54 98Z', .3); line('M50 2 L52 46 L54 98 M33 44 L52 46 L68 38', 1, 1.8, .9); }); },
    gem() { solid('M26 12 L74 12 L95 38 L50 95 L5 38Z', { ink: 10, width: 6 }, () => {
      face('M26 12 L38 38 L5 38Z', .74); face('M26 12 L50 12 L38 38Z', .92); face('M50 12 L62 38 L38 38Z', .7); face('M50 12 L74 12 L62 38Z', .55); face('M74 12 L95 38 L62 38Z', .42);
      face('M5 38 L38 38 L50 95Z', .56); face('M38 38 L62 38 L50 95Z', .42); face('M62 38 L95 38 L50 95Z', .26); line('M5 38 L95 38 M26 12 L38 38 L50 12 L62 38 L74 12 M38 38 L50 95 L62 38', .97, 1.8, .75); spot(33, 25, 15, 1); }); },
    flameA() { flame('M50 97 C16 97 9 70 23 49 C28 60 35 58 33 45 C31 28 45 17 56 3 C56 20 71 30 73 48 C79 45 80 38 78 31 C95 55 87 97 50 97Z', 'M50 95 C27 95 22 76 33 60 C38 67 45 62 43 50 C44 40 51 34 55 27 C55 42 67 50 66 64 C70 62 72 58 72 54 C79 74 71 95 50 95Z', 'M50 94 C37 94 33 82 41 71 C45 74 50 68 50 58 C60 68 65 78 61 87 C59 92 55 94 50 94Z'); },
    flameB() { flame('M50 97 C18 97 13 72 27 53 C22 44 23 34 30 24 C32 38 42 38 42 26 C43 16 41 9 37 2 C58 10 68 28 65 45 C71 43 74 38 74 32 C92 58 84 97 50 97Z', 'M50 95 C29 95 26 78 36 64 C36 56 38 50 42 46 C45 53 52 48 50 34 C61 46 60 56 59 62 C64 61 67 57 68 52 C79 74 70 95 50 95Z', 'M50 94 C38 94 36 82 44 73 C48 76 52 70 52 62 C61 72 64 82 60 89 C57 93 54 94 50 94Z'); },
    flameC() { flame('M48 98 C24 97 24 73 37 55 C46 42 41 24 60 3 C58 22 76 37 71 61 C73 82 67 98 48 98Z', 'M48 96 C32 95 32 77 42 63 C49 53 49 43 55 31 C56 46 67 54 64 68 C66 84 60 96 48 96Z', 'M48 95 C39 95 38 84 45 75 C50 68 52 63 53 56 C61 70 60 95 48 95Z'); },
    leaf() { solid('M50 4 C82 24 84 66 50 96 C16 66 18 24 50 4Z', {}, () => { face('M50 4 C82 24 84 66 50 96Z', .4, .9); line('M50 14 L50 92', 1, 3); line('M50 34 L34 26 M50 34 L66 26 M50 52 L30 42 M50 52 L70 42 M50 70 L34 62 M50 70 L66 62', .92, 2.2, .85); }); },
    cup() {
      for (const s of ['M22 24 C4 20 4 50 28 50', 'M78 24 C96 20 96 50 72 50']) { line(s, .04, 14); line(s, .6, 7); line(s, .92, 2.4); }
      solid('M18 15 L82 15 C82 48 70 60 56 64 L56 77 C66 78 74 83 75 92 L25 92 C26 83 34 78 44 77 L44 64 C30 60 18 48 18 15Z', { hi: .74, lo: .36 }, () => { face('M58 15 L82 15 C82 48 70 60 56 64Z', .4, .8); spot(33, 34, 13, 1, .95); });
      solid('M18 15 A32 8 0 0 1 82 15 A32 8 0 0 1 18 15Z', { hi: .97, lo: .8, ink: 5, width: 3 }); face('M50 54 C38 45 36 38 41 34 C45 31 49 34 50 38 C51 34 55 31 59 34 C64 38 62 45 50 54Z', 1);
    },
    plate() { solid('M4 38 C26 8 74 8 96 38 L80 58 L69 52 L57 94 L46 76 L36 82 L30 54 L18 58Z', { hi: .66, lo: .32 }, () => { face('M50 14 L96 38 L80 58 L69 52 L57 94Z', .36, .75); line('M4 38 C26 8 74 8 96 38', 1, 15); line('M14 45 C32 24 68 24 86 45', .16, 3); spot(34, 42, 14, 1, .8); }); },
    boltA() { bolt([[50, 0], [60, 14], [42, 27], [62, 41], [40, 57], [58, 71], [44, 85], [50, 100]], [[[62, 41], [80, 50], [84, 60]], [[42, 27], [24, 34]]]); },
    boltB() { bolt([[50, 0], [38, 16], [60, 30], [44, 46], [63, 61], [41, 76], [57, 88], [50, 100]], [[[44, 46], [22, 54], [16, 64]], [[63, 61], [82, 68]]]); },
    boltC() { bolt([[50, 0], [57, 11], [37, 24], [55, 38], [34, 53], [60, 66], [46, 82], [50, 100]], [[[55, 38], [76, 32], [88, 38]], [[60, 66], [78, 78]]]); },
    drop() { solid('M50 4 C57 32 80 48 80 68 A30 28 0 0 1 20 68 C20 48 43 32 50 4Z', {}, () => { face('M62 40 C74 52 74 76 58 90 C86 92 88 60 62 40Z', .28, .8); spot(38, 62, 14, 1); }); },
    tail() { g.save(); solid('M50 3 C82 4 86 30 70 54 C66 62 68 70 62 80 C57 74 56 84 50 99 C46 86 43 76 38 82 C33 70 34 62 30 54 C14 30 18 4 50 3Z', { hi: .5, lo: .36, ink: 5, rim: .7, width: 5 }, () => { face('M50 6 C74 8 74 30 60 56 C57 66 53 74 50 86 C46 74 43 66 40 56 C26 30 26 8 50 6Z', .72); face('M50 8 C64 10 64 28 54 48 L50 66 L46 48 C36 28 36 10 50 8Z', 1); }); g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, 30, 0, 100); f.addColorStop(0, grey(1, 1)); f.addColorStop(1, grey(1, .25)); g.fillStyle = f; g.fillRect(0, 0, 100, 100); g.restore(); },
    ice() { solid('M48 2 L68 26 L66 84 L54 97 L36 88 L30 34Z', { ink: 8 }, () => { face('M48 2 L30 34 L36 88 L46 34Z', .9); face('M48 2 L68 26 L46 34Z', .7); face('M46 34 L68 26 L66 84 L54 97Z', .36); face('M46 34 L54 97 L36 88Z', .55); line('M48 2 L46 34 L54 97 M30 34 L46 34 L68 26', 1, 2.2, .9); }); },
    streak() { solid('M5 72 C16 22 66 6 97 20 C70 24 42 40 27 76 C22 88 6 88 5 72Z', { hi: .74, lo: .4, ink: 6 }, () => { line('M8 66 C20 26 62 10 94 20', 1, 6); line('M16 74 C26 46 50 28 76 22', .85, 3, .8); }); },
    puff() { const balls = [[32, 58, 22], [54, 40, 25], [70, 60, 21], [48, 68, 22]]; g.fillStyle = grey(.05); for (const [x, y, r] of balls) { g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); } for (const [x, y, r] of balls) { const f = g.createRadialGradient(x - r * .4, y - r * .45, 1, x, y, r); f.addColorStop(0, grey(.86)); f.addColorStop(.6, grey(.52)); f.addColorStop(1, grey(.3)); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } },
    // a plain band, bright in the middle: pieces laid end to end make a glowing trail
    beam() { const f = g.createLinearGradient(12, 0, 88, 0); for (const [k, v, a] of [[0, .05, 0], [.1, .08, .7], [.2, .34, 1], [.36, .68, 1], [.5, 1, 1], [.64, .68, 1], [.8, .34, 1], [.9, .08, .7], [1, .05, 0]]) f.addColorStop(k, grey(v, a)); g.fillStyle = f; g.fillRect(12, -2, 76, 104); },
    ember() { const f = g.createRadialGradient(50, 50, 0, 50, 50, 42); f.addColorStop(0, grey(1)); f.addColorStop(.45, grey(.8)); f.addColorStop(.75, grey(.4)); f.addColorStop(1, grey(.1, 0)); g.fillStyle = f; g.fillRect(0, 0, 100, 100); },
    petal() { solid('M50 4 C72 18 90 52 72 82 C62 98 38 98 28 82 C10 52 28 18 50 4Z', { hi: .78, lo: .42 }, () => { spot(42, 36, 24, .97, .8); line('M50 92 C46 70 48 50 50 30', .3, 2.5, .6); }); },
    crownBolt() { solid('M58 3 L24 56 L46 56 L38 97 L78 38 L55 38Z', { hi: .98, lo: .6, ink: 11, rim: 1, width: 5 }, () => face('M58 3 L55 38 L78 38 L38 97 L50 50 L36 50Z', .52, .7)); },
    bell() {
      solid('M42 86 A9 9 0 1 0 58 86Z', { hi: .5, lo: .25, ink: 7 }); g.lineWidth = 8; g.strokeStyle = grey(.04); g.beginPath(); g.arc(50, 11, 6.5, 0, 7); g.stroke(); g.lineWidth = 3.5; g.strokeStyle = grey(.7); g.stroke();
      solid('M50 15 C68 15 72 30 74 48 C76 64 82 72 93 79 C95 85 90 88 84 88 L16 88 C10 88 5 85 7 79 C18 72 24 64 26 48 C28 30 32 15 50 15Z', { hi: .72, lo: .36, width: 6 }, () => {
        face('M58 14 C76 16 74 40 78 54 C82 70 90 74 96 80 L92 90 L62 90 C70 66 68 34 58 14Z', .34, .8); line('M4 77 Q50 87 96 77', .2, 3.5); line('M4 71 Q50 81 96 71', .92, 3); line('M26 45 Q50 52 74 45', .2, 3); line('M27 40 Q50 47 73 40', .9, 2.5); line('M36 24 C31 38 32 56 24 70', 1, 6, .9); face('M50 55 L53 61 L60 62 L55 67 L56 74 L50 70 L44 74 L45 67 L40 62 L47 61Z', .95, .9); });
    },
    lantern() {
      line('M50 2 L50 14', .05, 8); line('M50 2 L50 14', .6, 3); solid('M22 24 C10 36 10 66 22 78 L78 78 C90 66 90 36 78 24Z', { hi: .66, lo: .4 }, () => { spot(50, 52, 38, 1, .95); spot(50, 52, 24, 1); for (const x of [30, 50, 70]) line(`M${x} 22 Q${50 + (x - 50) * 1.55} 51 ${x} 80`, .3, 2.4, .7); });
      solid('M34 12 L66 12 L74 25 L26 25Z', { hi: .5, lo: .26, ink: 7, width: 4 }); solid('M28 76 L72 76 L66 87 L34 87Z', { hi: .5, lo: .26, ink: 7, width: 4 }); line('M50 87 L50 99', .05, 8); line('M50 87 L50 98', .62, 4);
    },
    hammer() { g.save(); g.translate(50, 50); g.rotate(.62); g.translate(-50, -50); solid('M44 30 L56 30 L58 99 L42 99Z', { hi: .5, lo: .24, width: 4 }, () => line('M44 84 L58 78 M43 92 L58 86', .85, 3)); solid('M16 8 L80 8 L88 16 L88 32 L80 40 L16 40 L12 34 L12 14Z', { hi: .84, lo: .44 }, () => { face('M12 24 L88 24 L88 42 L12 42Z', .4, .7); line('M26 6 L26 42 M74 6 L74 42', .18, 3); }); g.restore(); },
    dice() {
      const die = (x, y, a, z) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); solid('M-24 -20 Q-24 -24 -20 -24 L20 -24 Q24 -24 24 -20 L24 20 Q24 24 20 24 L-20 24 Q-24 24 -24 20Z', { hi: .9, lo: .62, ink: 8 }); for (const [i, j] of [[-12, -12], [12, -12], [0, 0], [-12, 12], [12, 12]]) { g.fillStyle = grey(.08); g.beginPath(); g.arc(i, j, 4.6, 0, 7); g.fill(); } g.restore(); };
      die(66, 34, .3, 1); die(35, 64, -.28, 1.12);
    },
    // for statuses (js/status/pieces.js): a soap bubble, a snowflake, frost creeping over the ground (seen from above), a comic star, an arrow head
    bubble() { g.lineWidth = 13; g.strokeStyle = grey(.04); g.beginPath(); g.arc(50, 50, 38, 0, 7); g.stroke(); const f = g.createRadialGradient(56, 60, 8, 50, 50, 38); f.addColorStop(0, grey(.5, .3)); f.addColorStop(.7, grey(.5, .5)); f.addColorStop(1, grey(.68, .95)); g.fillStyle = f; g.beginPath(); g.arc(50, 50, 38, 0, 7); g.fill();
      g.lineWidth = 5.5; g.strokeStyle = grey(.8); g.beginPath(); g.arc(50, 50, 35, 0, 7); g.stroke(); line('M25 45 C27 34 34 27 44 24', 1, 9); face('M66 70 A7 7 0 1 0 66.1 70Z', 1, .85); },
    flake() { for (const [v, w, a] of [[.04, 15, 1], [.98, 6.5, 1]]) for (let i = 0; i < 6; i++) { g.save(); g.translate(50, 50); g.rotate(i * Math.PI / 3); g.strokeStyle = grey(v, a); g.lineWidth = w; g.stroke(P('M0 0 L0 -40 M-13 -36 L0 -23 L13 -36 M-9 -19 L0 -11 L9 -19')); g.restore(); } },
    frost() {
      const edge = (r, k) => { let d = ''; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, q = r * (i % 2 ? .74 + .05 * Math.sin(i * 3) : 1 - .14 * Math.abs(Math.sin(i * 1.7))) * k; d += (i ? 'L' : 'M') + (50 + Math.sin(a) * q).toFixed(1) + ' ' + (50 + Math.cos(a) * q).toFixed(1); } return P(d + 'Z'); };
      const f = g.createRadialGradient(50, 50, 6, 50, 50, 48); f.addColorStop(0, grey(.4, .45)); f.addColorStop(.6, grey(.52, .7)); f.addColorStop(1, grey(.68, .95)); g.fillStyle = f; g.fill(edge(48, 1)); g.lineWidth = 2; g.strokeStyle = grey(.86); g.stroke(edge(48, 1));
      for (let i = 0; i < 12; i++) { g.save(); g.translate(50, 50); g.rotate(i * Math.PI / 6 + .13); g.strokeStyle = grey(.88, .9); g.lineWidth = i % 2 ? 1.6 : 2.4; g.stroke(P('M0 -10 L0 -37 M-6 -32 L0 -25 L6 -32 M-5 -23 L0 -17 L5 -23')); g.restore(); } },
    dizzy() { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 21 : 45; d += (i ? 'L' : 'M') + (50 + Math.sin(a) * r).toFixed(1) + ' ' + (53 - Math.cos(a) * r).toFixed(1); } solid(d + 'Z', { hi: .8, lo: .58, ink: 13, rim: .98, width: 6 }, () => { spot(43, 46, 20, 1, .95); }); },
    up() { solid('M50 8 L94 52 L94 78 L50 36 L6 78 L6 52Z', { hi: .84, lo: .5, ink: 12, width: 6 }, () => line('M14 55 L50 19 L86 55', 1, 6)); },   // a fat arrow head: stronger
    // a whole fire with many uneven tongues on one bed of flame: it stands behind a burning body and licks around its feet
    blazeA() { flame('M50 97 C22 98 4 92 6 72 C7 60 14 56 13 42 C22 48 25 57 24 63 C31 56 27 36 38 14 C38 32 47 38 48 52 C53 46 52 36 50 28 C58 32 60 40 61 46 C66 36 62 20 70 3 C71 22 84 34 82 56 C87 52 88 46 87 40 C97 54 97 72 94 80 C91 93 78 97 50 97Z', 'M50 96 C28 97 14 92 14 78 C15 70 19 68 20 60 C27 68 31 68 33 60 C34 48 35 42 39 34 C41 46 46 54 50 62 C56 60 58 54 59 50 C65 52 67 40 70 28 C72 42 78 50 77 64 C82 62 84 58 85 56 C90 70 90 82 84 89 C78 95 68 96 50 96Z', 'M50 95 C34 96 24 91 26 81 C28 76 31 78 35 74 C38 68 38 62 40 56 C43 66 47 72 52 74 C58 72 62 66 64 62 C67 58 69 52 70 48 C73 60 74 70 76 76 C80 84 74 94 50 95Z'); },
    blazeB() { flame('M50 97 C20 98 5 90 8 70 C10 58 20 52 20 34 C29 42 31 52 31 58 C38 50 40 30 52 5 C52 24 63 32 62 52 C67 47 68 40 67 33 C76 40 77 50 76 57 C82 50 83 36 82 24 C93 38 97 58 94 76 C91 92 78 97 50 97Z', 'M50 96 C27 97 15 90 17 76 C19 66 24 62 25 52 C31 62 34 66 38 64 C44 56 46 42 52 28 C53 42 58 50 57 62 C62 62 66 58 68 52 C72 58 72 64 75 68 C80 62 83 56 84 46 C90 60 90 78 84 88 C78 95 68 96 50 96Z', 'M50 95 C34 96 25 90 28 80 C30 74 36 76 40 72 C46 64 48 56 52 48 C53 60 58 66 60 74 C65 74 68 72 71 68 C76 76 78 84 72 90 C67 94 60 95 50 95Z'); },
    burst() { let d = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 20 : [47, 32, 40, 30][(i >> 1) % 4]; d += (i ? 'L' : 'M') + (50 + Math.sin(a) * r).toFixed(1) + ' ' + (50 - Math.cos(a) * r).toFixed(1); } solid(d + 'Z', { hi: .6, lo: .45, ink: 6, rim: .6, width: 3 }, () => { spot(50, 50, 38, .8, .9); spot(50, 50, 24, 1); }); },
  };
  NAMES.forEach((n, i) => {
    g.save(); g.translate(i % COLS * SIZE, Math.floor(i / COLS) * SIZE); g.beginPath(); g.rect(1, 1, SIZE - 2, SIZE - 2); g.clip();
    if (n.startsWith('bolt') || n === 'beam') g.scale(SIZE / 100, SIZE / 100); else { g.translate(SIZE * .05, SIZE * .05); g.scale(SIZE * .9 / 100, SIZE * .9 / 100); }
    DRAW[n](); g.restore();
  });
  return canvas;
}

// one piece in its own two colors ([r, g, b] from 0 to 255), painted onto another canvas (the signs over the shopkeepers, js/smith/townFolk.js)
let sheet = null;
export function paintPiece(g, name, low, high, x, y, size) {
  sheet ??= drawAtlas(); const i = CELL[name], c = document.createElement('canvas'); c.width = c.height = SIZE; const q = c.getContext('2d', { willReadFrequently: true });
  q.drawImage(sheet, i % COLS * SIZE, Math.floor(i / COLS) * SIZE, SIZE, SIZE, 0, 0, SIZE, SIZE); const d = q.getImageData(0, 0, SIZE, SIZE), a = d.data;
  for (let k = 0; k < a.length; k += 4) { const s = a[k] / 255; for (let j = 0; j < 3; j++) a[k + j] = s < .3 ? low[j] * (.16 + .84 * s / .3) : s < .72 ? low[j] + (high[j] - low[j]) * (s - .3) / .42 : high[j] + (255 - high[j]) * (s - .72) / .28; }
  q.putImageData(d, 0, 0); g.drawImage(c, x, y, size, size);
}
