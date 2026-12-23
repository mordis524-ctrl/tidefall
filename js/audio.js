// Sound effects, synthesized in code with Web Audio (no sound files to load).
// Call sfx('name') anywhere. Sounds are throttled so big fights don't turn into noise.
// Volume steps: 1 -> .5 -> 0 (muted), saved in localStorage 'tf_vol'.

let ctx = null, master = null, noiseBuf = null;
let vol = 1;
try { const v = parseFloat(localStorage.getItem('tf_vol')); if (!isNaN(v)) vol = v; } catch (e) { /* storage blocked */ }

function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = vol * .55;
  master.connect(comp); comp.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
// Browsers only allow sound after the player clicks or presses a key.
addEventListener('pointerdown', init); addEventListener('keydown', init);

// ---- building blocks ----
function env(g, t, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function tone({ type = 'sine', f = 440, f2 = null, dur = .2, a = .005, peak = .3, delay = 0, detune = 0 }) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  env(g, t, a, peak, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
}
function noise({ dur = .2, a = .005, peak = .3, delay = 0, type = 'bandpass', f = 1000, f2 = null, q = 1 }) {
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain(); env(g, t, a, peak, dur);
  s.connect(fl); fl.connect(g); g.connect(master);
  s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
const vary = (x, amt = .08) => x * (1 + (Math.random() * 2 - 1) * amt);

// ---- the sounds ----
function chime(rank) {
  [523,659,784,1047,1319,1568,2093].slice(0,rank+2).forEach((f,i)=>
    tone({f,dur:.24+rank*.05,delay:i*.053,peak:.085/(1+i*.3)}));
}
let evoStep = 0;   // evolveTick climbs one semitone per flip
const SOUNDS = {
  ribbon(){tone({f:610,f2:340,dur:.07,peak:.065});noise({dur:.045,f:1200,peak:.045});},
  cardTick(){tone({f:930,f2:740,dur:.045,peak:.042});},
  fan(){noise({f:530,f2:3150,dur:.38,a:.08,peak:.13});noise({delay:.1,f:2000,f2:600,dur:.32,peak:.075});},
  turn(){noise({f:900,f2:4200,dur:.14,peak:.11});tone({f:290,f2:160,dur:.1,peak:.07,delay:.12});},
  creak(){[0,.07,.12,.16].forEach((delay,i)=>tone({type:'triangle',f:122+i*18,f2:186+i*12,delay,dur:.16,peak:.07}));noise({f:370,dur:.27,peak:.1});},
  sparkles(){[1568,2093,2637,3136].forEach((f,i)=>tone({f,dur:.32,peak:.032,delay:i*.046}));},
  ...Object.fromEntries(Array.from({length:6},(_,i)=>['reveal'+i,()=>chime(i)])),
  swing: () => noise({ dur: .16, peak: .22, f: vary(900), f2: 2600, q: 1.4 }),
  hit: () => { tone({ type: 'triangle', f: vary(170), f2: 60, dur: .12, peak: .35 }); noise({ dur: .07, peak: .25, f: 2200, q: .8 }); },
  crit: () => { tone({ type: 'triangle', f: vary(220), f2: 70, dur: .16, peak: .42 }); noise({ dur: .1, peak: .3, f: 3200, q: .8 }); tone({ type: 'sine', f: 1320, dur: .18, peak: .08, delay: .01 }); },
  block: () => { tone({ type: 'square', f: vary(880, .03), dur: .14, peak: .07 }); tone({ type: 'sine', f: 1760, dur: .25, peak: .08 }); },
  // COMBO: a soft "ting" when the next hit is the big one, then steel, a deep thump and a bright ring for the hit itself.
  comboReady: () => { tone({ f: 1760, dur: .16, peak: .035 }); tone({ f: 2637, dur: .22, peak: .025, delay: .04 }); },
  comboFinisher: () => {
    noise({ dur: .2, peak: .3, f: 700, f2: 4200, q: 1.1 }); tone({ f: vary(105, .05), f2: 38, dur: .34, peak: .5 });
    noise({ dur: .13, peak: .28, type: 'lowpass', f: 1800, f2: 250, delay: .02 });
    [1175, 1760, 2349].forEach((f, i) => tone({ type: 'triangle', f, dur: .42 - i * .06, peak: .075 - i * .015, delay: .02 + i * .025 }));
  },
  cleave: () => { noise({ dur: .28, peak: .32, f: 500, f2: 3000, q: 1.2 }); tone({ type: 'sawtooth', f: 140, f2: 90, dur: .18, peak: .05 }); },
  spin: () => { noise({ dur: .4, peak: .22, f: 500, f2: 2400, q: 1.2 }); tone({ type: 'sawtooth', f: 110, f2: 160, dur: .4, peak: .04 }); },
  jump: () => noise({ dur: .35, peak: .18, f: 400, f2: 1800, q: 1 }),
  land: () => { tone({ type: 'sine', f: 110, f2: 38, dur: .35, peak: .55 }); noise({ dur: .3, peak: .3, type: 'lowpass', f: 900, f2: 200 }); },
  warcry: () => {
    for (const [f, dt] of [[147, 0], [220, 0], [294, .02]]) tone({ type: 'sawtooth', f, f2: f * 1.04, dur: .9, a: .06, peak: .07, delay: dt });
    tone({ type: 'sine', f: 70, f2: 40, dur: .7, peak: .5 }); noise({ dur: .6, peak: .15, type: 'lowpass', f: 700, f2: 150 });
  },
  dodge: () => noise({ dur: .22, peak: .2, f: 1500, f2: 4500, q: 2 }),
  potion: () => {
    for (let i = 0; i < 4; i++) tone({ type: 'sine', f: vary(300 + i * 90, .05), f2: 520 + i * 90, dur: .08, peak: .18, delay: i * .07 });
    tone({ type: 'sine', f: 1046, dur: .5, peak: .1, delay: .3 }); tone({ type: 'sine', f: 1568, dur: .6, peak: .07, delay: .36 });
  },
  levelup: () => { [523, 659, 784, 1046].forEach((f, i) => tone({ type: 'triangle', f, dur: .45, peak: .16, delay: i * .09 })); tone({ type: 'sine', f: 2093, dur: .8, peak: .06, delay: .36 }); },
  coin: () => { tone({ type: 'square', f: vary(1318, .02), dur: .07, peak: .05 }); tone({ type: 'square', f: 1760, dur: .16, peak: .05, delay: .06 }); },
  loot: () => { [784, 1175].forEach((f, i) => tone({ type: 'sine', f, dur: .35, peak: .1, delay: i * .08 })); },
  lootRare: () => { [659, 988, 1318, 1760].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .11, delay: i * .07 })); noise({ dur: .6, peak: .06, type: 'highpass', f: 6000 }); },
  pickup: () => { tone({ type: 'triangle', f: 600, f2: 900, dur: .1, peak: .14 }); },
  hurt: () => { tone({ type: 'triangle', f: vary(130), f2: 70, dur: .14, peak: .3 }); noise({ dur: .08, peak: .15, type: 'lowpass', f: 1200 }); },
  poof: () => noise({ dur: .3, peak: .14, type: 'lowpass', f: 1400, f2: 300 }),
  arrow: () => { tone({ type: 'triangle', f: 330, f2: 300, dur: .12, peak: .12 }); noise({ dur: .15, peak: .08, f: 3000, f2: 5000, q: 3, delay: .02 }); },
  telegraph: () => { tone({ type: 'sawtooth', f: 55, f2: 110, dur: .9, a: .2, peak: .09 }); noise({ dur: .9, a: .3, peak: .08, type: 'lowpass', f: 200, f2: 800 }); },
  slam: () => { tone({ type: 'sine', f: 80, f2: 30, dur: .6, peak: .7 }); noise({ dur: .5, peak: .4, type: 'lowpass', f: 1200, f2: 120 }); },
  wave: () => { tone({ type: 'sine', f: 196, dur: 1.4, a: .01, peak: .2 }); tone({ type: 'sine', f: 294, dur: 1.2, peak: .08, delay: .02 }); tone({ type: 'sine', f: 588, dur: .8, peak: .04 }); },
  boss: () => { tone({ type: 'sawtooth', f: 90, f2: 60, dur: 1.2, a: .15, peak: .12 }); tone({ type: 'sawtooth', f: 134, f2: 88, dur: 1.2, a: .15, peak: .08 }); noise({ dur: 1.2, a: .2, peak: .12, type: 'lowpass', f: 500, f2: 150 }); },
  victory: () => { [392, 523, 659, 784, 1046].forEach((f, i) => tone({ type: 'triangle', f, dur: i === 4 ? 1.2 : .3, peak: .17, delay: i * .14 })); },
  death: () => { [392, 330, 262, 196].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .14, delay: i * .22 })); },
  // Ice Giant (js/boss/iceGiant.js): each big boss hit has its own sound.
  iceSpike: () => { noise({ dur: .18, peak: .22, f: 3800, f2: 1600, q: 2 }); tone({ type: 'triangle', f: vary(1400), f2: 700, dur: .14, peak: .07 }); noise({ dur: .12, peak: .12, type: 'lowpass', f: 700, f2: 200, delay: .01 }); },
  iceCrack: () => { tone({ type: 'sine', f: 70, f2: 26, dur: .8, peak: .75 }); noise({ dur: .6, peak: .45, type: 'lowpass', f: 1400, f2: 110 });
    for (let i = 0; i < 5; i++) noise({ dur: .05, peak: .16, f: vary(4200, .25), q: 4, delay: .05 + i * .055 }); },
  frostMist: () => { noise({ dur: 1.1, a: .15, peak: .16, type: 'bandpass', f: 600, f2: 2400, q: .7 }); tone({ type: 'sine', f: 880, f2: 1320, dur: .8, a: .2, peak: .04 }); },
  icicle: () => { tone({ type: 'sine', f: 2200, f2: 500, dur: .35, peak: .05 }); noise({ dur: .22, peak: .26, f: 3200, f2: 900, q: 1.5, delay: .3 }); tone({ type: 'triangle', f: vary(1900), dur: .3, peak: .06, delay: .3 }); },
  glacier: () => { tone({ type: 'sine', f: 52, f2: 20, dur: 1.6, peak: .85 }); tone({ type: 'sawtooth', f: 70, f2: 32, dur: 1.2, a: .01, peak: .1 }); noise({ dur: 1.4, peak: .5, type: 'lowpass', f: 1600, f2: 80 });
    for (let i = 0; i < 7; i++) noise({ dur: .07, peak: .14, f: vary(3600, .3), q: 3, delay: .1 + i * .09 }); },
  freeze: () => { [1760, 1480, 1175, 988].forEach((f, i) => tone({ type: 'triangle', f, dur: .4, peak: .07, delay: i * .05 })); noise({ dur: .4, peak: .12, f: 5000, q: 2 }); },
  shatter: () => { for (let i = 0; i < 6; i++) { noise({ dur: .08, peak: .15, f: vary(3000, .35), q: 3, delay: i * .035 }); tone({ type: 'triangle', f: vary(2400, .3), dur: .12, peak: .04, delay: i * .035 }); } },
  roar: () => { tone({ type: 'sawtooth', f: 110, f2: 55, dur: 1.4, a: .08, peak: .16 }); tone({ type: 'sawtooth', f: 117, f2: 60, dur: 1.4, a: .08, peak: .12 }); noise({ dur: 1.4, a: .1, peak: .2, type: 'bandpass', f: 380, f2: 180, q: .8 }); },
  freeHits: () => { [784, 988, 1175].forEach((f, i) => tone({ f, dur: .3, peak: .07, delay: i * .07 })); },
  // Evolution screen (js/looks/evolution.js): a rising pad, a shimmer per silhouette flip (each one a step higher),
  // a swell near the end, the reveal chord and a soft fall when the player stops it.
  evolveStart: () => { evoStep = 0; tone({ type: 'sine', f: 220, f2: 330, dur: 1.6, a: .5, peak: .09 }); tone({ type: 'triangle', f: 330, f2: 495, dur: 1.6, a: .6, peak: .05 }); noise({ dur: 1.4, a: .6, peak: .06, f: 3000, f2: 7000, q: 1.5 }); },
  evolveTick: () => { const f = 523 * 2 ** (Math.min(evoStep++, 24) / 12); tone({ type: 'triangle', f, dur: .16, peak: .07 }); tone({ type: 'sine', f: f * 2, dur: .1, peak: .025 }); },
  evolveSwell: () => { for (const [f, d] of [[262, 0], [330, .05], [392, .1], [523, .15]]) tone({ type: 'sawtooth', f, f2: f * 1.5, dur: 2.3, a: 1.8, peak: .035, delay: d }); noise({ dur: 2.3, a: 1.9, peak: .1, f: 800, f2: 6000, q: .8 }); },
  evolveBurst: () => { tone({ type: 'sine', f: 65, f2: 40, dur: 1, peak: .5 }); noise({ dur: .9, peak: .3, type: 'lowpass', f: 3000, f2: 300 });
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.6, peak: .1, delay: .08 + i * .04 })); tone({ type: 'sine', f: 2093, dur: 2, peak: .05, delay: .3 }); },
  evolveStop: () => { [659, 523, 440, 330].forEach((f, i) => tone({ type: 'triangle', f, dur: .3, peak: .08, delay: i * .1 })); },
  heartbeat: () => { tone({ type: 'sine', f: 62, f2: 40, dur: .14, peak: .5 }); tone({ type: 'sine', f: 58, f2: 38, dur: .16, peak: .38, delay: .2 }); },
  // ELITES and SOULS (js/elites.js, js/souls/)
  eliteSpawn: () => { tone({ type: 'sawtooth', f: 98, f2: 196, dur: .55, a: .05, peak: .1 }); tone({ type: 'sawtooth', f: 104, f2: 208, dur: .55, a: .05, peak: .07 });
    tone({ type: 'triangle', f: 880, dur: .18, peak: .07, delay: .42 }); tone({ type: 'triangle', f: 740, dur: .3, peak: .07, delay: .58 }); noise({ dur: .7, a: .1, peak: .12, type: 'lowpass', f: 300, f2: 1800 }); },
  // RARES (js/rares/): a deep two-note "dun, DON" when a rare appears (the second note lower, louder and longer, with a soft
  // bell shimmer), and a bright rising sparkle when its loot drops (higher and longer than lootRare).
  rareSpawn: () => {
    tone({ type: 'sine', f: 98, f2: 94, dur: .5, a: .01, peak: .32 }); tone({ type: 'triangle', f: 196, dur: .4, a: .01, peak: .1 }); tone({ type: 'triangle', f: 294, dur: .3, peak: .035 });
    noise({ dur: .25, peak: .1, type: 'lowpass', f: 700, f2: 150 });
    const d = .42;
    tone({ type: 'sine', f: 73.4, f2: 70, dur: 1.9, a: .012, peak: .48, delay: d }); tone({ type: 'triangle', f: 146.8, dur: 1.5, a: .012, peak: .15, delay: d });
    tone({ type: 'triangle', f: 220, dur: 1.1, peak: .055, delay: d }); tone({ type: 'sine', f: 389, dur: 1.4, a: .02, peak: .035, delay: d, detune: 8 });
    noise({ dur: .4, peak: .16, type: 'lowpass', f: 600, f2: 120, delay: d });
    [1175, 1568].forEach((f, i) => tone({ f, dur: 1.2, a: .08, peak: .018, delay: d + .2 + i * .14 }));
  },
  rareDrop: () => {
    [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone({ type: 'triangle', f, dur: .55, peak: .085, delay: i * .065 }));
    [2093, 2637, 3136].forEach((f, i) => tone({ f, dur: 1.3, a: .03, peak: .035, delay: .36 + i * .05 }));
    tone({ type: 'sine', f: 262, f2: 523, dur: .7, a: .05, peak: .12 }); tone({ type: 'triangle', f: 523, dur: 1.2, a: .1, peak: .05, delay: .3 });
    noise({ dur: 1, a: .2, peak: .06, type: 'highpass', f: 6500 });
  },
  // RUNS: dungeon-run gates and the treasure chest
  gateOpen: () => { tone({ type: 'sine', f: 70, f2: 45, dur: 1.1, a: .05, peak: .35 }); noise({ dur: 1, a: .1, peak: .16, type: 'lowpass', f: 900, f2: 160 }); [523, 659, 784].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .07, delay: .5 + i * .12 })); },
  gateShut: () => { tone({ type: 'sine', f: 95, f2: 40, dur: .5, peak: .45 }); noise({ dur: .35, peak: .25, type: 'lowpass', f: 1400, f2: 200 }); tone({ type: 'square', f: 180, f2: 150, dur: .12, peak: .05, delay: .05 }); },
  chestOpen: () => { noise({ dur: .4, peak: .12, type: 'bandpass', f: 700, f2: 300, q: 2 }); [659, 784, 988, 1318, 1568].forEach((f, i) => tone({ type: 'triangle', f, dur: .45, peak: .1, delay: .25 + i * .09 })); },
  eliteSplit: () => { noise({ dur: .3, peak: .25, type: 'bandpass', f: 600, f2: 200, q: 1.2 }); tone({ type: 'sine', f: 300, f2: 120, dur: .3, peak: .2 }); },
  soulChime: () => { [1175, 1568, 2349].forEach((f, i) => tone({ f, dur: .9, a: .02, peak: .05, delay: i * .12 })); },
  soulGet: () => { [784, 1047, 1319].forEach((f, i) => tone({ type: 'triangle', f, dur: .45, peak: .09, delay: i * .06 })); noise({ dur: .4, peak: .04, type: 'highpass', f: 6000 }); },
  soulFirst: () => { [523, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone({ type: 'triangle', f, dur: .7, peak: .09, delay: i * .08 })); tone({ f: 262, dur: 1.4, a: .1, peak: .08 }); noise({ dur: .9, a: .2, peak: .05, type: 'highpass', f: 5000 }); },
  soulRank: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone({ type: 'sine', f, dur: .6, peak: .09, delay: i * .07 })); tone({ type: 'triangle', f: 196, dur: .9, a: .05, peak: .1 }); },
  soulRelease: () => { [1319, 988, 784].forEach((f, i) => tone({ f, dur: .6, a: .03, peak: .06, delay: i * .1 })); noise({ dur: .8, a: .2, peak: .05, type: 'bandpass', f: 2400, f2: 600, q: .7 }); },
  soulPlace: () => { tone({ type: 'sine', f: 330, f2: 660, dur: .3, peak: .1 }); tone({ f: 1320, dur: .5, peak: .05, delay: .12 }); },
  soulGhost: () => { tone({ type: 'sine', f: 440, f2: 330, dur: .9, a: .15, peak: .07, detune: 12 }); tone({ type: 'sine', f: 660, f2: 495, dur: .9, a: .15, peak: .05 }); },
  soulCannon: () => { [0, .22, .44].forEach(d => { tone({ type: 'sine', f: 70, f2: 40, dur: .35, peak: .35, delay: d }); noise({ dur: .25, peak: .2, type: 'lowpass', f: 900, f2: 200, delay: d }); }); },
  soulFire: () => { noise({ dur: .6, peak: .35, type: 'lowpass', f: 2400, f2: 300 }); tone({ type: 'sawtooth', f: 120, f2: 50, dur: .5, peak: .12 }); },
  soulTide: () => { noise({ dur: 1, a: .15, peak: .2, type: 'bandpass', f: 400, f2: 1600, q: .6 }); [523, 659, 784].forEach((f, i) => tone({ f, dur: .7, peak: .08, delay: .2 + i * .08 })); },
  // STONEFX: a stoneword wakes in your weapon (js/stones/weaponLooks.js; which one plays is the look's `wake` list)
  wakeFire: () => { noise({ dur: .7, a: .08, peak: .26, type: 'lowpass', f: 300, f2: 3200, q: .7 }); tone({ type: 'sawtooth', f: 90, f2: 180, dur: .5, a: .05, peak: .06 }); tone({ type: 'triangle', f: 660, f2: 990, dur: .4, peak: .06, delay: .25 }); },
  wakeFrost: () => { [2093, 1760, 1568, 2349].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .06, delay: i * .07 })); noise({ dur: .8, a: .1, peak: .08, type: 'highpass', f: 5000 }); tone({ f: 523, dur: .9, a: .1, peak: .05 }); },
  wakeStorm: () => { for (let i = 0; i < 5; i++) noise({ dur: .05, peak: .2, f: vary(2600, .4), q: 2.5, delay: i * .045 }); tone({ type: 'sawtooth', f: 880, f2: 110, dur: .35, peak: .07 }); tone({ type: 'square', f: 55, dur: .4, peak: .05, delay: .05 }); },
  wakeTide: () => { tone({ f: 196, f2: 392, dur: .9, a: .25, peak: .12 }); noise({ dur: 1, a: .3, peak: .14, type: 'lowpass', f: 400, f2: 1400, q: .5 }); [587, 784].forEach((f, i) => tone({ f, dur: .5, peak: .05, delay: .45 + i * .1 })); },
  // STRANGE: the shout for a rare event, three sizes, and a giant nobody sees
  calloutRare: () => { [0, .2].forEach((d, i) => { noise({ dur: .3, peak: .3, type: 'lowpass', f: 900, f2: 90, delay: .16 + d }); tone({ f: 130 - i * 20, f2: 52, dur: .4, peak: .34, delay: .16 + d }); tone({ type: 'sawtooth', f: [392, 587][i], dur: .5, peak: .06, delay: .16 + d }); }); [784, 1175, 1568].forEach((f, i) => tone({ type: 'triangle', f, dur: .7, peak: .05, delay: .5 + i * .05 })); },
  calloutUltra: () => { [0, .3, .6].forEach((d, i) => { noise({ dur: .4, peak: .36, type: 'lowpass', f: 1100, f2: 80, delay: .16 + d }); tone({ f: 120 - i * 14, f2: 42, dur: .55, peak: .4, delay: .16 + d }); [1, 1.498].forEach(m => tone({ type: 'sawtooth', f: [294, 392, 587][i] * m, dur: .55, peak: .05, delay: .16 + d })); }); [880, 1175, 1480, 1760, 2349].forEach((f, i) => tone({ type: 'triangle', f, dur: 1, peak: .045, delay: .85 + i * .06 })); },
  calloutLegend: () => { noise({ dur: 1, a: .8, peak: .12, f: 300, f2: 3000, q: .7 }); [0, .42, .84].forEach((d, i) => { noise({ dur: .7, peak: .42, type: 'lowpass', f: 1300, f2: 60, delay: .16 + d }); tone({ f: 105 - i * 12, f2: 32, dur: .95, peak: .5, delay: .16 + d }); [1, 1.26, 1.498, 2].forEach(m => tone({ type: 'sawtooth', f: [220, 262, 330][i] * m, dur: i === 2 ? 1.8 : .6, peak: .042, delay: .16 + d, detune: m * 5 })); }); tone({ f: 660, dur: 2.4, peak: .08, delay: 1.1 }); tone({ f: 1320, dur: 2, peak: .04, delay: 1.1 }); [1319, 1760, 2217, 2637].forEach((f, i) => tone({ f, dur: 1.3, peak: .03, delay: 1.4 + i * .08 })); },
  giantStep: () => { tone({ f: 58, f2: 26, dur: .7, peak: .5 }); noise({ dur: .5, peak: .2, type: 'lowpass', f: 260, f2: 50 }); noise({ dur: .35, peak: .05, f: 2400, delay: .1, q: .6 }); },
  wakeCrown: () => { [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'triangle', f, dur: .6, peak: .08, delay: i * .06 })); tone({ f: 2093, dur: 1, peak: .04, delay: .3 }); },
  // MINIONS: necromancy (bones rattling up out of the ground, crumbling, commands, bone armor, the army)
  boneRise: () => { noise({ dur: .45, a: .05, peak: .16, type: 'lowpass', f: 300, f2: 1400, q: .7 }); for (let i = 0; i < 4; i++) noise({ dur: .04, peak: .14, f: vary(2200, .3), q: 4, delay: .15 + i * .06 }); tone({ type: 'sine', f: 196, f2: 294, dur: .5, a: .1, peak: .05, detune: 15 }); },
  boneCrumble: () => { for (let i = 0; i < 5; i++) noise({ dur: .05, peak: .12, f: vary(1800, .4), q: 3, delay: i * .045 }); noise({ dur: .4, peak: .1, type: 'lowpass', f: 900, f2: 200, delay: .05 }); },
  boneCommand: () => { tone({ type: 'sawtooth', f: 147, f2: 220, dur: .35, a: .02, peak: .07 }); tone({ type: 'sawtooth', f: 156, f2: 233, dur: .35, a: .02, peak: .05 }); noise({ dur: .3, peak: .12, f: 700, f2: 2400, q: 1.2 }); },
  boneArmor: () => { for (let i = 0; i < 6; i++) noise({ dur: .05, peak: .1, f: vary(2600, .3), q: 4, delay: i * .05 }); tone({ type: 'triangle', f: 392, f2: 523, dur: .5, peak: .06, delay: .1 }); },
  armyRise: () => { tone({ type: 'sawtooth', f: 65, f2: 98, dur: 1.4, a: .3, peak: .1 }); tone({ type: 'sawtooth', f: 69, f2: 104, dur: 1.4, a: .3, peak: .08 }); noise({ dur: 1.4, a: .2, peak: .2, type: 'lowpass', f: 250, f2: 1200, q: .6 }); [294, 349, 440].forEach((f, i) => tone({ f, dur: .9, a: .1, peak: .04, delay: .4 + i * .1, detune: 20 })); },
};

// Throttle: the same sound can't restart faster than this (seconds).
// MINIONS: boneRise/boneCrumble throttled
const GAP = { boneRise: .07, boneCrumble: .08, evolveTick: .03, iceSpike: .07, icicle: .09, shatter: .12, cardTick:.095, turn:.09, sparkles:.16, hit: .045, crit: .06, block: .08, hurt: .12, coin: .05, poof: .06, arrow: .08, swing: .05, eliteSpawn: .4, soulChime: .25, rareSpawn: 1.2, rareDrop: .3 };
const last = {};

export function sfx(name) {
  if (!ctx || vol <= 0 || !SOUNDS[name]) return;
  const now = ctx.currentTime;
  if (now - (last[name] ?? -1) < (GAP[name] ?? .03)) return;
  last[name] = now;
  try { SOUNDS[name](); } catch (e) { /* never let sound break the game */ }
}

export function cycleVolume() {
  init();
  vol = vol >= 1 ? .5 : vol > 0 ? 0 : 1;
  if (master) master.gain.value = vol * .55;
  try { localStorage.setItem('tf_vol', String(vol)); } catch (e) { /* storage blocked */ }
  dispatchEvent(new Event('tf-volume'));
  return vol;
}
export function volumeLabel() { return vol > 0 ? 'Sound' : 'Muted'; }
// The HUD button's drawn icon (a name from js/ui/icons.js) for the current volume.
export function volumeIcon() { return vol >= .75 ? 'soundHigh' : vol > 0 ? 'soundLow' : 'soundOff'; }
export function getVolume() { return vol; }
// The shared audio context (null until the player's first click or key press). Music uses it too.
export function audioContext() { return ctx; }
export function setVolume(v) {
  init(); vol = Math.max(0, Math.min(1, v));
  if (master) master.gain.value = vol * .55;
  try { localStorage.setItem('tf_vol', String(vol)); } catch (e) { /* storage blocked */ }
  dispatchEvent(new Event('tf-volume'));
}
