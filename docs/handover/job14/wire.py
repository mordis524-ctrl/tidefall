def sub(f,a,b,n=1):
    s=open(f).read(); assert a in s,(f,a); open(f,'w').write(s.replace(a,b,n))
sub('js/world.js',"bossSpawn:[64,-60]}","bossSpawn:[64,-64.5]}")
G='js/bellwake/shutGate.js'
sub(G,"  const range = (x, z)","  let test = new URLSearchParams(location.search).get('bossTest') === 'vesperlock';   // the test link: he is up at once\n  const range = (x, z)")
sub(G,"    if (inScene && !G && !scenes.active)","    if (test && !G && !scenes.active) { test = false; scenes.wake(); return; }\n    if (inScene && !G && !scenes.active)")
W='js/game/warmFight.js'
sub(W,"  if (PARAMS.get('enemy'))","  if (bossScene.his) more('vesperlock', 1);   // VESPERLOCK\n  if (PARAMS.get('enemy'))")
sub(W,"let bossMdl = null; eachWaiting(m => { if (m.body.userData.modelKey === modelOf(bossType(), ENEMIES[bossType()])) bossMdl ??= m; }); acts = bossScene.warm(bossType(), bossMdl, ENEMIES[bossType()]);","const his = bossScene.his ? 'vesperlock' : bossType(); let bossMdl = null; eachWaiting(m => { if (m.body.userData.modelKey === modelOf(his, ENEMIES[his])) bossMdl ??= m; }); acts = bossScene.warm(his, bossMdl, ENEMIES[his]); left = bossScene.his ? BRAINS.vesperlock.props.warm() : { objects: [], done() {} };")
sub(W,"[...all, ...acts.objects,","[...all, ...acts.objects, ...left.objects,")
sub(W,"let acts = null,","let acts = null, left = null,")
sub(W,"  clear(); clear = null; blade?.();","  clear(); clear = null; left.done(); left = null; blade?.();")
sub(W,"import { bossScene, G,","import { BRAINS, bossScene, G,")
S='js/game/session.js'
sub(S,"||!G.bossBeaten)return;const n","||!(G.bossBeaten||bossChest.waiting))return;const n")
sub('js/data/auras.js',"export const AURAS = {","export const AURAS = {\n  homewardWings: { name: 'Homeward Wings', look: 'auraHomewardWings', earned: true, color: '#5dffe0',\n    blurb: 'Folded wings of stained glass. They open when you dodge.' },")
sub('js/data/animations.js',"  { id: 'auraRuneOrbit', name: 'Aura: Rune Orbit'","  { id: 'auraHomewardWings', name: 'Aura: Homeward Wings', draw: 'auraWings', settings: { duration: 6, glow: 1, color: [.06, .86, .76], edge: [.62, 1.35, 1.2], width: .66, tall: 1.34, height: .52, back: .27, motes: 9 } },\n  { id: 'auraRuneOrbit', name: 'Aura: Rune Orbit'")
A='js/fx/auraFx.js'
s=open(A).read(); i=s.rindex("export const auraFx")
wings='''// ---------- Homeward Wings: two leaves of stained glass, folded on the hero's back, that open on a dodge ----------
function auraWings({ group, s, texture }) {
  const w = s.width, h = s.tall, wings = [-1, 1].map(side => {
    const hinge = new T.Group(), m = glassPlane(w, h, `vec4 d=door(vec2(p.x+${(w / 2).toFixed(3)},p.y),${w.toFixed(3)},${h.toFixed(3)},t); c=d.rgb*(.92+.55*lit); c+=g_light*lit*.30; a=d.a*k;`, { lit: { value: 0 } }, { order: 4 });
    m.position.x = w / 2; hinge.add(m); hinge.scale.x = side; hinge.position.set(side * .07, s.height, -s.back); group.add(hinge); return { hinge, m, side };
  }), dust = batch(group, new T.PlaneGeometry(1, 1), tint(s.edge), s.motes, { map: texture, blending: T.AdditiveBlending, side: T.DoubleSide });
  let open = 0, hold = 0, was = 0;
  return (k, t, dodging) => {
    const dt = Math.min(.05, Math.max(0, t - was)); was = t; if (!s.loop) dodging = t % 2.4 > 1.5; if (dodging) hold = .32; hold = Math.max(0, hold - dt); const want = hold > 0 ? 1 : 0; open += (want - open) * Math.min(1, dt * (want ? 22 : 5)); const on = strength(s, k, t), breath = .05 * Math.sin(t * 1.9);
    for (const { hinge, m, side } of wings) { hinge.rotation.y = side * (1.12 - .92 * open + breath) ; hinge.rotation.z = side * -(.10 + .42 * open); hinge.scale.set(side * (.72 + .62 * open), .80 + .46 * open, 1); const q = m.material.uniforms; q.k.value = on; q.t.value = t; q.lit.value = open; }
    dust(on * open, (o, i, a) => { const u = frac(t * .9 + i * .37); o.position.set(Math.sin(a * 3) * (.5 + .5 * u), .5 + 1.3 * frac(i * .618) + u * .3, -.4 - .7 * u); o.rotation.set(-.9, 0, 0); o.scale.setScalar(.16 * (1 - u)); });
  };
}

'''
s=s[:i]+wings+s[i:]
s=s.replace("export const auraFx = {","export const auraFx = { auraWings,").replace("import { paint, batch, tint, frac, pulse, star } from './bossFx.js';","import { paint, batch, tint, frac, pulse, star } from './bossFx.js';\nimport { glassPlane } from './vesperGlass.js';")
open(A,'w').write(s)
sub('js/looks/auras.js',"      update(0, t);","      update(0, t, target.userData.dodging);")
sub('js/game/start.js',"  looks.update(dt,!!G.hero||","  player.userData.dodging=!!st.dodge;   // for an aura that opens on a dodge\n  looks.update(dt,!!G.hero||")
sub('js/audio.js',"  farCannon: () =>","""  // VESPERLOCK: old brass, a heavy lock, stained glass, and three small pairs of feet
  footBell0: () => { tone({ type: 'sine', f: 1319, dur: 1.1, a: .003, peak: .12 }); tone({ type: 'sine', f: 2637, dur: .5, a: .002, peak: .035 }); noise({ dur: .05, peak: .05, f: 3200, q: 3 }); },
  footBell1: () => { tone({ type: 'sine', f: 988, dur: 1.2, a: .003, peak: .13 }); tone({ type: 'sine', f: 1976, dur: .6, a: .002, peak: .04 }); noise({ dur: .05, peak: .05, f: 2700, q: 3 }); },
  footBell2: () => { for (const [f, d] of [[784, 0], [1175, .09], [1568, .18]]) tone({ type: 'sine', f, dur: 1.5, a: .003, peak: .12, delay: d }); },
  smallStep: () => { noise({ dur: .045, peak: .05, f: vary(1700, .15), q: 2 }); tone({ type: 'sine', f: vary(1568, .04), dur: .22, a: .002, peak: .018 }); },
  printsOut: () => { for (const [f, d] of [[988, 0], [784, .1], [587, .2]]) tone({ type: 'sine', f, f2: f * .97, dur: .5, a: .004, peak: .07, delay: d }); },
  latch: () => { crack(.42, 2600); tone({ type: 'square', f: 190, f2: 90, dur: .07, a: .001, peak: .12 }); noise({ dur: .06, peak: .22, f: 1500, q: 4, delay: .045 }); },
  lockGroan: () => { tone({ type: 'sawtooth', f: 58, f2: 74, dur: 1.1, a: .3, peak: .10 }); tone({ type: 'sawtooth', f: 87, f2: 81, dur: 1, a: .2, peak: .07 }); noise({ long: true, dur: 1, a: .3, peak: .10, f: 420, f2: 760, q: 6 }); },
  eyeOpen: () => { noise({ dur: .22, a: .06, peak: .12, f: 700, f2: 2100, q: 3 }); for (const f of [370, 555, 831]) tone({ type: 'sine', f, f2: f * 1.02, dur: 1.4, a: .12, peak: .06 }); },
  eyeFind: () => { tone({ type: 'sine', f: 740, f2: 494, dur: .28, a: .01, peak: .11 }); tone({ type: 'triangle', f: 62, dur: .9, a: .02, peak: .16 }); },
  eyeClose: () => { for (const f of [831, 555, 370]) tone({ type: 'sine', f, f2: f * .94, dur: 1.3, a: .05, peak: .06 }); noise({ dur: .3, a: .08, peak: .07, f: 1700, f2: 500, q: 2 }); },
  lockBreak: () => { crack(.7, 1900); boom(92, 40, .9, .7); for (let i = 0; i < 5; i++) { noise({ dur: .07, peak: .2, f: 1900 + i * 300, q: 4, delay: .05 + i * .06 }); tone({ type: 'triangle', f: vary(520, .2), f2: 260, dur: .1, peak: .07, delay: .05 + i * .06 }); } },
  archSink: () => { noise({ long: true, dur: 1.2, a: .15, peak: .42, type: 'lowpass', f: 420, f2: 110 }); boom(46, 34, 1.2, .5); for (let i = 0; i < 7; i++) noise({ dur: .08, peak: .13, f: vary(900, .4), q: 1.5, delay: .1 + i * .13 }); },
  vesperRoar: () => { for (const [f, g] of [[73, 98], [110, 147], [147, 196]]) tone({ type: 'sawtooth', f, f2: g, dur: 1.5, a: .12, peak: .11 }); for (const f of [587, 880, 1175, 1760]) tone({ type: 'sine', f, dur: 1.8, a: .05, peak: .045, delay: .05 }); noise({ long: true, dur: 1.2, a: .1, peak: .26, f: 700, f2: 1900, q: .7 }); boom(62, 38, 1.3, .7); },
  glassClaw: () => { noise({ dur: .14, peak: .30, f: 1300, f2: 4200, q: 1.3 }); for (const f of [2093, 2794]) tone({ type: 'triangle', f: vary(f, .03), dur: .16, a: .001, peak: .045, delay: .03 }); },
  keyWind: () => { for (let i = 0; i < 7; i++) { noise({ dur: .035, peak: .15, f: 1500 + i * 130, q: 6, delay: i * .13 }); tone({ type: 'square', f: 240 + i * 22, dur: .03, peak: .03, delay: i * .13 }); } },
  keyTurn: () => { noise({ dur: .3, peak: .42, f: 500, f2: 3400, q: .9 }); crack(.45, 2200); boom(98, 46, .6, .6); for (const f of [1397, 1865, 2489]) tone({ type: 'triangle', f, dur: .5, a: .002, peak: .05, delay: .04 }); },
  doorsRise: () => { noise({ long: true, dur: .9, a: .4, peak: .24, f: 260, f2: 900, q: 1.1 }); for (const f of [294, 440, 587]) tone({ type: 'sine', f: f * .98, f2: f, dur: 1.1, a: .5, peak: .06 }); },
  doorsSlam: () => { crack(.8, 1500); boom(76, 30, 1.2, .95); noise({ long: true, dur: .7, a: .005, peak: .3, type: 'lowpass', f: 1500, f2: 180 }); for (let i = 0; i < 6; i++) tone({ type: 'triangle', f: vary(2300, .3), dur: .3, a: .001, peak: .035, delay: .05 + i * .05 }); },
  wingLeap: () => { noise({ long: true, dur: .5, a: .12, peak: .32, f: 260, f2: 1300, q: .8, delay: .4 }); noise({ long: true, dur: .4, a: .1, peak: .2, f: 1300, f2: 400, q: .8, delay: 1 }); tone({ type: 'sawtooth', f: 70, f2: 110, dur: .5, a: .3, peak: .06 }); },
  stampDown: () => { crack(.75, 1500); boom(66, 28, 1.3, 1); noise({ long: true, dur: .8, a: .006, peak: .36, type: 'lowpass', f: 1200, f2: 140 }); for (const f of [392, 588]) tone({ type: 'triangle', f, dur: .9, a: .003, peak: .06 }); },
  threshold: () => { for (const [f, d] of [[392, 0], [523, .07], [784, .14]]) tone({ type: 'sine', f, dur: 1.3, a: .01, peak: .08, delay: d + .15 }); },
  arrowRight: () => { for (const [f, d] of [[587, 0], [880, .07], [1175, .14], [1760, .21]]) tone({ type: 'sine', f, dur: .9, a: .003, peak: .10, delay: d }); noise({ dur: .25, a: .04, peak: .12, f: 900, f2: 2600, q: 1.5 }); },
  arrowWrong: () => { for (const [f, d] of [[587, 0], [466, .1], [349, .2]]) tone({ type: 'triangle', f, dur: .5, a: .003, peak: .09, delay: d }); },
  foldShut: () => { for (const d of [0, .32, .7]) { noise({ dur: .14, peak: .25, f: 700, q: 2, delay: d }); boom(104 - d * 30, 52, .3, .3, d); } noise({ long: true, dur: 1.2, a: .5, peak: .16, f: 900, f2: 260, q: 1 }); crack(.5, 1800, 1.45); boom(80, 40, .7, .6, 1.45); },
  lockAim: () => { for (const f of [147, 220, 294]) tone({ type: 'sawtooth', f, f2: f * 1.5, dur: 1.2, a: 1, peak: .045 }); noise({ long: true, dur: 1.2, a: 1.05, peak: .2, f: 500, f2: 3200, q: 2 }); },
  wallBurst: () => { crack(.85, 2200); boom(84, 30, 1.4, .95); noise({ long: true, dur: 1.5, a: .02, peak: .36, f: 2800, f2: 420, q: .5 }); for (const f of [587, 880, 1319]) tone({ type: 'sine', f, f2: f * .75, dur: 1.4, a: .004, peak: .06 }); },
  wallThrough: () => { noise({ long: true, dur: .55, a: .35, peak: .34, f: 600, f2: 4200, q: 1.4 }); for (let i = 0; i < 6; i++) tone({ type: 'sine', f: 660 * 2 ** (i / 6), dur: .5, a: .003, peak: .08, delay: i * .05 }); },
  kneel: () => { crack(.9, 1700); boom(70, 26, 1.6, 1); for (let i = 0; i < 12; i++) tone({ type: 'triangle', f: vary(1900, .5), dur: .35, a: .001, peak: .05, delay: .04 + i * .05 }); tone({ type: 'sawtooth', f: 110, f2: 55, dur: 1.2, a: .05, peak: .10 }); },
  farCannon: () =>""")
rows="  // ---------- Vesperlock (js/boss/vesperlock.js). Nothing recorded yet: the sounds made in code play ----------\n"
for r in [
('footBell0','foot_bell_1',1.2,.5,'One tiny glass bell, very high, like a small child stepping on a brass plate.','echo: .4, code: .9'),
('footBell1','foot_bell_2',1.3,.5,'The same tiny glass bell, a little lower.','echo: .4, code: .9'),
('footBell2','foot_bell_3',1.8,.6,'The same bell again, answered by two more: a small, happy chord.','echo: .5, code: 1'),
('smallStep','small_step',.25,.3,'One very light footstep of a child on grass, with a faint glassy ring.','echo: .3, pitch: .1, code: .9'),
('printsOut','prints_out',.7,.4,'Three small bells going out one after another, sad and quiet.','echo: .4, code: .9'),
('latch','latch',.2,.9,'One heavy iron latch falling into its catch, close and dry. A warning you learn to fear.','echo: .15, big: true, code: 1, pitch: 0'),
('lockGroan','lock_groan',1.2,.8,'A giant old wooden door straining against its own lock, wood and brass groaning, not opening.','echo: .5, big: true, code: 1'),
('eyeOpen','eye_open',1.4,.8,'A huge glass eye opening inside a keyhole: a soft wet click and a cold rising shimmer.','echo: .6, big: true, duck: 1.6, code: 1'),
('eyeFind','eye_find',1,.8,'The eye finds you: everything goes still, one low heartbeat.','echo: .5, big: true, duck: 1, code: 1'),
('eyeClose','eye_close',1.4,.7,'The great glass eye closing for good, gentle, tired, at peace.','echo: .6, big: true, code: 1'),
('lockBreak','lock_break',1,1,'A lock as big as a wagon wheel bursting open, bolts flying.','echo: .5, big: true, duck: .8, code: 1'),
('archSink','arch_sink',1.3,.9,'A stone gate sliding into the ground, deep grinding, pebbles.','echo: .4, big: true, code: 1'),
('vesperRoar','vesper_roar',2,1.1,'A giant made of doors roaring: wooden, brassy, with a choir of glass ringing in it. Proud and lonely, no words.','echo: .65, big: true, duck: 1.8, code: 1'),
('glassClaw','glass_claw',.3,.7,'Three long claws cutting the air, a thin ring of glass.','echo: .15, pitch: .06, code: 1'),
('keyWind','key_wind',1.1,.7,'A giant key winding back in a lock, seven slow heavy clicks, each a little higher.','echo: .25, big: true, code: 1'),
('keyTurn','key_turn',.8,1,'The giant key turning all at once: a huge sweep of air, a clank, glass ringing.','echo: .4, big: true, duck: .6, code: 1'),
('doorsRise','doors_rise',1.1,.8,'Two tall doors of stained glass rising out of the ground, humming.','echo: .35, big: true, code: 1'),
('doorsSlam','doors_slam',1.4,1.05,'Two giant doors slamming together, brass on brass, glass shaking.','echo: .55, big: true, duck: .9, code: 1'),
('wingLeap','wing_leap',1.4,.8,'Heavy glass wings beating once, a leap, the rush of coming down.','echo: .3, big: true, code: 1'),
('stampDown','stamp_down',1.4,1.05,'A giant landing with both feet, stone cracking, a brass plate ringing in the ground.','echo: .5, big: true, duck: .9, code: 1'),
('threshold','threshold',1.4,.6,'A warm low chime rising out of the floor: something was left behind.','echo: .45, code: 1'),
('arrowRight','arrow_right',1.1,.7,'A glass door springing up with a bright rising chime. The right answer.','echo: .4, code: 1, pitch: 0'),
('arrowWrong','arrow_wrong',.7,.6,'The same chime falling. The wrong way round.','echo: .3, code: 1, pitch: 0'),
('foldShut','fold_shut',1.7,.9,'A giant folding himself shut like a door: three heavy wooden knocks, wings closing, one last deep bolt.','echo: .5, big: true, duck: 2.4, code: 1'),
('lockAim','lock_aim',1.2,.8,'Light gathering behind a keyhole, a hum that climbs until it hurts.','echo: .35, big: true, code: 1'),
('wallBurst','wall_burst',1.8,1.1,'A wall of light bursting out of a lock and rushing away over the ground, glass singing in it.','echo: .55, big: true, duck: 1, code: 1'),
('wallThrough','wall_through',.8,.9,'The whole wall of light sucked into one small door, all at once.','echo: .4, big: true, code: 1'),
('kneel','kneel',2,1.1,'The giant struck from behind by his own light: glass bursting, a heavy fall on both knees, one long tired breath.','echo: .6, big: true, duck: 1.8, code: 1')]:
    rows+="  %s: wish('%s', %s, %s, '%s', { %s }),\n"%r
sub('js/data/sounds.js',"  // ---------- boss scenes (js/boss/entrance.js)",rows+"\n  // ---------- boss scenes (js/boss/entrance.js)")
