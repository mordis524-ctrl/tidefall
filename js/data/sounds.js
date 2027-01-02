// SOUNDS: recorded files, and how loud, how echoing and how important a sound is. Played by sfx('name') in js/audio.js.
//
// A sound plays its recording when it has one that is `here`. Otherwise it plays the sound made in code (SOUNDS in
// js/audio.js) under the same name. A file that is missing or broken falls back the same way, by itself.
//
// TO ADD A RECORDING: put the MP3 in assets/audio/sfx/, list it in `files` (several = a different one each time),
// and change `here` to true. Nothing is ever downloaded while `here` is false.
//
//   files    paths, or [] while there is none yet      here   true once the files are in the repo
//   seconds  how long it should be                     want   one line that says what it should sound like (for the recording)
//   volume   1 = as recorded; code = the same for the backup made in code (they are not equally loud)
//   pitch    how much each play varies (.05 = 5% up or down)
//   echo     0 to 1: how much of the big-room echo      big    true = its own way to the speakers, past the shared compressor,
//                                                            so a huge sound is not the one that gets pushed down most
//   duck     seconds the music (and, for the first half second, every other sound) steps back for it
import { ORREN_WISHES } from '../audio/orrenSounds.js'; import { ORN_WISHES } from '../audio/orrenNewSounds.js';
import { BUTTERFLY_WISHES } from '../audio/butterflySounds.js';
import { WANDER_WISHES } from '../audio/wanderSounds.js';
import { FREE_SOUNDS } from './freeSounds.js';   // FREESOUNDS: empty while the switch is off
const DIR = 'assets/audio/sfx/';
const wish = (id, seconds, volume, want, more = {}) => ({ files: Array.from({ length: more.takes || 1 }, (_, i) => DIR + id + (more.takes ? '_' + (i + 1) : '') + '.mp3'), here: false, seconds, volume, want, pitch: .03, ...more });
const have = (...a) => ({ ...wish(...a), here: true });

export const SOUNDS_DATA = {
  ...ORREN_WISHES(wish), ...ORN_WISHES(wish),   // THE GUARDIAN: js/audio/orrenSounds.js
  ...BUTTERFLY_WISHES(wish),   // FLUTTER: js/audio/butterflySounds.js
  ...WANDER_WISHES(wish),   // PEACE: js/audio/wanderSounds.js
  ...FREE_SOUNDS,   // FREESOUNDS: js/data/freeSounds.js
  // ---------- the ultimates: recorded Dec 22 (assets/audio/sfx/CREDITS.md). Chosen by measuring, nobody has listened to them yet ----------
  ultGather: have('ult_gather', .5, .75, 'A fast rising rush of air and light being pulled inward, cut off sharply at the end. Fantasy game.', { echo: .15, big: true, duck: .9, code: 0.8 }),
  ultWar:    have('ult_war', 2.6, 1, 'A deep war drum hit and a huge brass horn call at the same moment, a low thump, then the echo rolling away over stone walls. No voice.', { echo: .5, big: true, duck: 1.6, code: 1 }),
  ultStorm:  have('ult_storm', 3, 1, 'The sky splitting open: a sharp thunder crack followed by a long deep rolling rumble. No rain.', { echo: .55, big: true, duck: 1.6, code: 1 }),
  stormBolt: have('storm_bolt', .7, .6, 'One close, thin lightning strike: a bright electric snap with a short crackle.', { echo: .25, big: true, pitch: .1, code: 1.3, takes: 2 }),
  stormEnd:  have('storm_end', 3, 1.15, 'One gigantic lightning column hitting the ground: an instant explosive crack, very deep boom, sizzling tail.', { echo: .6, big: true, duck: 1.4, code: 1 }),
  ultNight:  have('ult_night', 1.8, .85, 'All sound sucked away into a dark whispering hush, like a velvet curtain falling at night. Low, soft, eerie.', { echo: .4, big: true, duck: 2.2, code: 0.9 }),
  nightDash: have('night_dash', .35, .5, 'A very fast blade passing close by, silvery and thin.', { echo: .2, big: true, pitch: .12, code: 1.5 }),
  nightEnd:  have('night_end', 2, .95, 'Six blades cutting at the same instant: one razor sharp metal ring over a deep heavy thud.', { echo: .55, big: true, duck: 1.2, code: 1 }),
  ultBloom:  have('ult_bloom', 1.4, .75, 'A giant flower growing fast: creaking green stems, soft leaves, a warm rising hum.', { echo: .3, big: true, duck: 2, code: 0.85 }),
  bloomOpen: have('bloom_open', 2.6, 1, 'Giant petals opening with a warm deep whoomp and a shower of small glass chimes. Hopeful, magical.', { echo: .55, big: true, duck: 1.2, code: 1 }),
  ultStars:  have('ult_stars', 2, .4, 'Many small stars falling: glittering descending chimes with soft air rushes.', { echo: .45, big: true, duck: 2.4, code: 0.9 }),
  starHit:   have('star_hit', .5, .6, 'One small star landing: a soft thump and a bright glass sparkle.', { echo: .25, big: true, pitch: .12, code: 0.6, takes: 2 }),
  starEnd:   have('star_end', 2.8, 1.05, 'One huge star crashing to the ground: a falling whistle, a deep explosion and a long shimmering tail.', { echo: .6, big: true, duck: 1.4, code: 1 }),
  ultArmy:   have('ult_army', 3, .9, 'The ground cracking open, a low choir of ghosts swelling up, many bones rattling. No words.', { echo: .55, big: true, duck: 2, code: 1 }),
  packHowl:  have('pack_howl', 1.4, .28, 'A spirit wolf howling once, clear and a little ghostly, far away.', { echo: .4, duck: .6, code: 0.8 }),
  hitHeavy:  have('hit_heavy', .4, .6, 'One heavy body blow: a short low thump with a dull crack on top.', { echo: .1, pitch: .06, code: 0.8, takes: 2 }),

  // ---------- Vesperlock (js/boss/vesperlock.js). Nothing recorded yet: the sounds made in code play ----------
  footBell0: wish('foot_bell_1', 1.2, 0.5, 'One tiny glass bell, very high, like a small child stepping on a brass plate.', { echo: .4, code: 1.5 }),
  footBell1: wish('foot_bell_2', 1.3, 0.5, 'The same tiny glass bell, a little lower.', { echo: .4, code: 1.3 }),
  footBell2: wish('foot_bell_3', 1.8, 0.6, 'The same bell again, answered by two more: a small, happy chord.', { echo: .5, code: 1 }),
  smallStep: wish('small_step', 0.25, 0.3, 'One very light footstep of a child on grass, with a faint glassy ring.', { echo: .3, pitch: .1, code: 9 }),
  printsOut: wish('prints_out', 0.7, 0.4, 'Three small bells going out one after another, sad and quiet.', { echo: .4, code: .9 }),
  latch: wish('latch', 0.2, 0.9, 'One heavy iron latch falling into its catch, close and dry. A warning you learn to fear.', { echo: .15, big: true, code: 10, pitch: 0 }),
  lockGroan: wish('lock_groan', 1.2, 0.8, 'A giant old wooden door straining against its own lock, wood and brass groaning, not opening.', { echo: .5, big: true, code: 3 }),
  eyeOpen: wish('eye_open', 1.4, 0.8, 'A huge glass eye opening inside a keyhole: a soft wet click and a cold rising shimmer.', { echo: .6, big: true, duck: 1.6, code: 2 }),
  eyeFind: wish('eye_find', 1, 0.8, 'The eye finds you: everything goes still, one low heartbeat.', { echo: .5, big: true, duck: 1, code: 2 }),
  eyeClose: wish('eye_close', 1.4, 0.7, 'The great glass eye closing for good, gentle, tired, at peace.', { echo: .6, big: true, code: 1.8 }),
  lockBreak: wish('lock_break', 1, 1, 'A lock as big as a wagon wheel bursting open, bolts flying.', { echo: .5, big: true, duck: .8, code: 1 }),
  archSink: wish('arch_sink', 1.3, 0.9, 'A stone gate sliding into the ground, deep grinding, pebbles.', { echo: .4, big: true, code: 1 }),
  vesperRoar: wish('vesper_roar', 2, 1.1, 'A giant made of doors roaring: wooden, brassy, with a choir of glass ringing in it. Proud and lonely, no words.', { echo: .65, big: true, duck: 1.8, code: 1 }),
  glassClaw: wish('glass_claw', 0.3, 0.7, 'Three long claws cutting the air, a thin ring of glass.', { echo: .15, pitch: .06, code: 8 }),
  keyWind: wish('key_wind', 1.1, 0.7, 'A giant key winding back in a lock, seven slow heavy clicks, each a little higher.', { echo: .25, big: true, code: 9 }),
  keyTurn: wish('key_turn', 0.8, 1, 'The giant key turning all at once: a huge sweep of air, a clank, glass ringing.', { echo: .4, big: true, duck: .6, code: 1 }),
  doorsRise: wish('doors_rise', 1.1, 0.8, 'Two tall doors of stained glass rising out of the ground, humming.', { echo: .35, big: true, code: 3.4 }),
  doorsSlam: wish('doors_slam', 1.4, 1.05, 'Two giant doors slamming together, brass on brass, glass shaking.', { echo: .55, big: true, duck: .9, code: 1 }),
  wingLeap: wish('wing_leap', 1.4, 0.8, 'Heavy glass wings beating once, a leap, the rush of coming down.', { echo: .3, big: true, code: 5 }),
  stampDown: wish('stamp_down', 1.4, 1.05, 'A giant landing with both feet, stone cracking, a brass plate ringing in the ground.', { echo: .5, big: true, duck: .9, code: 1 }),
  threshold: wish('threshold', 1.4, 0.6, 'A warm low chime rising out of the floor: something was left behind.', { echo: .45, code: 1 }),
  arrowRight: wish('arrow_right', 1.1, 0.7, 'A glass door springing up with a bright rising chime. The right answer.', { echo: .4, code: 1, pitch: 0 }),
  arrowWrong: wish('arrow_wrong', 0.7, 0.6, 'The same chime falling. The wrong way round.', { echo: .3, code: 2, pitch: 0 }),
  foldShut: wish('fold_shut', 1.7, 0.9, 'A giant folding himself shut like a door: three heavy wooden knocks, wings closing, one last deep bolt.', { echo: .5, big: true, duck: 2.4, code: 1 }),
  lockAim: wish('lock_aim', 1.2, 0.8, 'Light gathering behind a keyhole, a hum that climbs until it hurts.', { echo: .35, big: true, code: 4 }),
  wallBurst: wish('wall_burst', 1.8, 1.1, 'A wall of light bursting out of a lock and rushing away over the ground, glass singing in it.', { echo: .55, big: true, duck: 1, code: 1 }),
  wallThrough: wish('wall_through', 0.8, 0.9, 'The whole wall of light sucked into one small door, all at once.', { echo: .4, big: true, code: 2.6 }),
  kneel: wish('kneel', 2, 1.1, 'The giant struck from behind by his own light: glass bursting, a heavy fall on both knees, one long tired breath.', { echo: .6, big: true, duck: 1.8, code: 1 }),
  // ---------- The Hush (js/boss/hush.js). Nothing recorded yet: the sounds made in code play. hushTick is her warning: dry, close, always the same ----------
  hushTick:   wish('hush_tick', .3, .9, 'One tiny dry crack in thick ice, very close to the ear, nothing after it.', { echo: .35, big: true, code: 5, pitch: .01 }),
  hushSlice:  wish('hush_slice', .5, .8, 'A long thin blade of ice cutting the air once, clean and quiet.', { echo: .3, big: true, code: 5.5 }),
  hushChop:   wish('hush_chop', 1.1, .9, 'A heavy ice blade driven into a frozen floor: a hard crack, a short thud, splinters skittering away.', { echo: .4, big: true, code: 1.1 }),
  hushDraw:   wish('hush_draw', 1.1, .6, 'A glass blade slowly drawn back along ice, a thin rising ring, breath held.', { echo: .35, big: true, code: 2.4 }),
  hushCut:    wish('hush_cut', 1.6, 1, 'One perfect cut through a whole hall of ice: a flash of a sound, a clear ringing note, frost crackling up along the line.', { echo: .55, big: true, duck: .7, code: 1.5 }),
  hushGreat:  wish('hush_great', 2.2, 1.15, 'A blade as big as a house cutting through a mountain of ice: a deafening crack, a deep boom, a long pure ring. It comes out of total silence.', { echo: .7, big: true, code: 1 }),
  hushStill:  wish('hush_still', 1.4, .8, 'All sound pulled out of a room as if somebody breathed it in, down to nothing.', { echo: .1, big: true, code: 2.6 }),
  hushBack:   wish('hush_back', 1.4, .9, 'Sound rushing back into the world: air, a low swell, one clear chord of ice.', { echo: .5, big: true, code: 1.3 }),
  hushGone:   wish('hush_gone', .7, .6, 'Somebody turning to snow: a soft burst of powder, blown away.', { echo: .3, big: true, code: 2.4 }),
  hushStep:   wish('hush_step', .2, .8, 'One light footstep pressing into fresh crisp frost, very near.', { echo: .25, big: true, code: 5, takes: 4, pitch: .06 }),
  hushFeathers: wish('hush_feathers', 1.2, .7, 'A dozen thin glass feathers lifting off at once, chiming against each other, then hanging still.', { echo: .5, big: true, code: 2.6 }),
  hushFeather: wish('hush_feather', .5, .75, 'A long ice feather stabbing into a frozen floor and humming.', { echo: .35, big: true, code: 3.4, pitch: .06 }),
  hushKick:   wish('hush_kick', .4, .9, 'A glass feather struck and sent flying, bright and quick.', { echo: .3, big: true, code: 4 }),
  hushMask:   wish('hush_mask', 1.4, 1, 'A porcelain mask cracking right across, pieces falling, one sour high note.', { echo: .5, big: true, duck: .8, code: 1.1 }),
  hushBreak:  wish('hush_break', 1.5, 1, 'Black ice splitting open from inside, light pouring out of it.', { echo: .55, big: true, duck: 1, code: 1 }),
  hushPillar: wish('hush_pillar', 1, .7, 'The upper half of a cut block of ice sliding off slowly, grinding.', { echo: .4, code: 3.4 }),
  hushGrow:   wish('hush_grow', 1, .6, 'Tall blocks of ice growing out of a floor, creaking.', { echo: .4, code: 2.6 }),
  hushWind:   wish('hush_wind', 3, .6, 'Soft snow falling in a huge empty ice hall, almost nothing, a breath of cold wind.', { echo: .5, big: true, code: 3 }),
  hushCry:    wish('hush_cry', 2, 1, 'A cry without a voice: pressure, a burst of cold air, high glass tones sinking away.', { echo: .7, big: true, duck: 2.2, code: 1 }),
  // ---------- the Lighthouse Crab (js/boss/lighthouseCrab.js). Nothing recorded yet: the sounds made in code play ----------
  lampFlick: wish('lamp_flick', 0.3, 0.6, 'An old lighthouse lamp trying to light: a dry electric crackle, then nothing.', { echo: .3, code: 4 }),
  lampOn: wish('lamp_on', 1.6, 0.7, 'A big old lighthouse lamp catching at last, a warm low hum of glass and brass.', { echo: .45, big: true, code: 2 }),
  lampDraw: wish('lamp_draw', 1.2, 0.8, 'Light gathering in a huge glass lens, a rising hum that climbs for a second.', { echo: .45, big: true, code: 3 }),
  beamOn: wish('beam_on', 1.1, 1, 'A giant beam of hot light bursting out of a lighthouse lamp, a deep whump and sizzling sand.', { echo: .45, big: true, code: 1.4 }),
  beamHum: wish('beam_hum', 0.5, 0.5, 'Half a second of a heavy beam of light passing: a low steady hum with sizzling sand.', { echo: .3, code: 7 }),
  beamOff: wish('beam_off', 0.6, 0.6, 'A great lamp switched off, its hum dropping away.', { echo: .3, code: 4 }),
  beamHit: wish('beam_hit', 0.6, 0.9, 'Burning light hitting armor: a hiss, a sharp sizzle, sparks.', { echo: .45, big: true, code: 4 }),
  clawLift: wish('claw_lift', 0.5, 0.5, 'A crab claw as big as a boat raised quickly, shell creaking.', { echo: .3, code: 6 }),
  clawOpen: wish('claw_open', 0.9, 0.8, 'A giant crab claw opening wide, joints clicking one after another.', { echo: .45, big: true, code: 4 }),
  clawSnap: wish('claw_snap', 0.8, 1.1, 'A gigantic crab claw snapping shut on wet sand: a hard clack and a thump.', { echo: .45, big: true, code: 2.2 }),
  clawSlam: wish('claw_slam', 1.2, 1, 'A crab claw as heavy as an anchor smashing into sand, a deep dull hit with spraying sand.', { echo: .45, big: true, code: 1.2 }),
  clawSqueeze: wish('claw_squeeze', 1.1, 0.8, 'Armor creaking in the grip of a giant claw, tighter and tighter.', { echo: .45, big: true, code: 3 }),
  clawThrow: wish('claw_throw', 0.6, 0.8, 'Somebody hurled through the air by a giant arm.', { echo: .45, big: true, code: 5 }),
  crabTuck: wish('crab_tuck', 1.1, 0.9, 'A giant hermit crab pulling legs and claws into its shell, clattering, then the heavy shell tipping over.', { echo: .45, big: true, code: 2.4 }),
  rollAgain: wish('roll_again', 0.8, 0.7, 'A stone tower lying on its side rocks back, about to roll.', { echo: .45, big: true, code: 4 }),
  crabRoll: wish('crab_roll', 1.3, 1.1, 'A whole stone lighthouse rolling over a beach like a barrel, thudding, grinding sand and rattling brass.', { echo: .45, big: true, code: 1.6 }),
  crabThud: wish('crab_thud', 0.9, 1, 'Something as heavy as a house dropping onto wet sand.', { echo: .45, big: true, code: 2 }),
  shellRise: wish('shell_rise', 1.2, 0.6, 'A giant seashell pushing up out of the sand, with a soft pearly chime at the end.', { echo: .3, code: 3 }),
  shellFill: wish('shell_fill', 0.4, 0.7, 'One clear pearly note, light gathering in mother of pearl.', { echo: .3, code: 5 }),
  shellRing: wish('shell_ring', 2, 1.1, 'A giant pearl shell ringing out like glass as it throws a beam of light back.', { echo: .45, big: true, code: 1.4 }),
  shellBreak: wish('shell_break', 0.7, 0.9, 'A giant seashell bursting into pieces.', { echo: .45, big: true, code: 3 }),
  blinded: wish('crab_blinded', 1.1, 1, 'A giant crab blinded by its own light: a startled clicking screech, stumbling legs.', { echo: .45, big: true, code: 2 }),
  lightsOut: wish('lights_out', 2.6, 1.1, 'All light going out on a night beach: a power hum falling into the deep, then silence and a low boom.', { echo: .45, big: true, code: 1.3 }),
  sandRun: wish('sand_run', 2, 0.6, 'Lots of dry sand running off old stone.', { echo: .3, code: 3 }),
  towerTurn: wish('tower_turn', 0.9, 0.9, 'A whole stone lighthouse turning a little on its own, one slow grinding jolt.', { echo: .45, big: true, code: 2 }),
  crabHeave: wish('crab_heave', 1.6, 1, 'Something huge gathering its strength: a growl and creaking shell that climb for a second and a half and stop dead.', { echo: .45, big: true, code: 1.6 }),
  crabRise: wish('crab_rise', 1.8, 1.1, 'A lighthouse breaking out of the sand and standing up on giant legs, stone grinding, sand pouring.', { echo: .45, big: true, code: 1.5 }),
  crabRoar: wish('crab_roar', 1.2, 1.1, 'The war cry of a giant crab: a fast hard clatter of shell over a deep growl.', { echo: .45, big: true, code: 1.3 }),
  crabHurt: wish('crab_hurt', 1.1, 1, 'A giant crab badly hurt: a cracking blow, a pained clicking cry.', { echo: .45, big: true, code: 1.8 }),
  towerCrack: wish('tower_crack', 1, 0.9, 'An old brick tower cracking further, chunks of plaster falling.', { echo: .45, big: true, code: 2.2 }),
  towerFall: wish('tower_fall', 2.6, 1.2, 'A giant crab with a lighthouse on its back collapsing: legs giving way, brick and brass crashing, sand.', { echo: .45, big: true, code: 1 }),
  lampDie: wish('lamp_die', 1.8, 0.7, 'A great lamp burning down: the hum sinks and goes out.', { echo: .45, big: true, code: 2 }),
  // ---------- the Tollkeeper (js/boss/tollkeeper.js). Nothing recorded yet: the sounds made in code play ----------
  tollBell:   wish('toll_bell', 5, 1.1, 'One stroke on a gigantic cracked bronze ship bell, very close: a hard strike, a deep note that beats against itself, a buzzing crack, a long dark ring.', { echo: .7, big: true, duck: 2.4, code: 1.1 }),
  bellClang:  wish('bell_clang', 1.4, .8, 'A big cracked bell knocked against itself again and again, uneven and dizzy, getting weaker.', { echo: .4, big: true, code: 4 }),
  bellDraw:   wish('bell_draw', 1.3, .7, 'A huge bell starting to hum before it is struck: metal under strain, rising.', { echo: .4, big: true, code: 2.2 }),
  bellCrack:  wish('bell_crack', 1.4, .9, 'Thick bronze cracking further: a sharp split, grinding metal, a sour note.', { echo: .5, big: true, duck: .8, code: 1.8 }),
  bellSplit:  wish('bell_split', 3, 1.1, 'A giant bronze bell breaking in two: one last stroke that tears apart, heavy halves falling open, the note dying away.', { echo: .7, big: true, duck: 3, code: 1 }),
  bellBow:    wish('bell_bow', 2.8, .6, 'A giant bell leaning forward, one soft low hum, wet armor creaking.', { echo: .5, big: true, code: 2 }),
  bellGrip:   wish('bell_rise', 2, .9, 'Something huge rising out of deep water: a swell, streams running off plate armor, chains dragging over stone.', { echo: .5, big: true, code: 1.6 }),
  clubLift:   wish('club_lift', .9, .6, 'A very heavy iron clapper lifted overhead: strain, chain links, air.', { echo: .2, big: true, code: 5.6 }),
  clubSlam:   wish('club_slam', 1.6, 1, 'A bronze ball as big as a barrel smashing into wet stone: crack, deep boom, a short bell note, splashing water.', { echo: .5, big: true, duck: .9, code: 1 }),
  tideRise:   wish('tide_rise', 3, .8, 'The sea running into a stone hall from all sides, swelling louder for three seconds.', { echo: .4, big: true, code: 3.6 }),
  tideSlam:   wish('tide_slam', 2, 1, 'A wall of water slamming together in a stone hall, spray raining down after it.', { echo: .5, big: true, duck: .8, code: 1 }),
  tideEbb:    wish('tide_ebb', 1.6, .6, 'Water sucked away through cracks in a stone floor, gurgling, getting quieter.', { echo: .3, code: 2.4 }),
  chainLift:  wish('chain_lift', .9, .6, 'A length of thick anchor chain gathered up link by link.', { echo: .2, code: 8 }),
  chainThrow: wish('chain_throw', .6, .8, 'Heavy anchor chain thrown hard, links rattling through the air.', { echo: .3, big: true, code: 9 }),
  chainCatch: wish('chain_catch', .6, .9, 'Anchor chain snapping tight around something, iron on iron.', { echo: .3, big: true, code: 6.3 }),
  ...Object.fromEntries(Array.from({ length: 11 }, (_, i) => ['bellNote' + i, wish('bell_note_' + (i + 1), 1.2, .5, `Eleven Bells, bell ${i + 1} of 11 waking up: one soft bronze bell note, each bell a little higher than the last.`, { echo: .4, big: true, code: 2.1, pitch: 0 })])),
  ...Object.fromEntries(Array.from({ length: 11 }, (_, i) => ['bellBeat' + i, wish('bell_beat_' + (i + 1), 1.4, .8, `Eleven Bells, bell ${i + 1} of 11 ringing out: the same note as its soft one, struck hard, with a deep thud under it.`, { echo: .45, big: true, code: 1.35, pitch: 0 })])),

  // ---------- boss scenes (js/boss/entrance.js). Not recorded yet: the sounds made in code play ----------
  markHeals: wish('mark_heals', 2.4, .75, 'A small crack in glass closing with a soft click, then two warm bell notes, the second one higher. Quiet and happy.', { echo: .45, pitch: 0, code: .6 }),   // MARKS
  doorReady: have('door_ready', 1.2, .7, 'Two ghostly lamps lighting on an old stone gate: a soft whoosh and a low, inviting chime.', { echo: .5, big: true }),
  doorHands: have('door_hands', .5, .9, 'Two gloved hands pushing hard against a huge heavy wooden door, two dull thuds close together.', { echo: .4, big: true, duck: 6 }),
  doorOpen:  have('door_open', 1.8, 1, 'A giant ancient double door with brass fittings swinging open: deep groaning hinges, stone grinding, air rushing into a dark hall.', { echo: .6, big: true }),
  bossName:  have('boss_name', 2, 1, 'One huge cinematic hit for a title: deep drum, low brass, long dark tail. No melody, no voice.', { echo: .55, big: true, duck: 1.4 }),
  bossFall:  have('boss_fall', 1.8, 1, 'The last blow on a giant: one enormous deep impact, then everything falls quiet with a long echo.', { echo: .6, big: true, duck: 5 }),
  blueAlarm: have('blue_alarm', 1.5, .8, 'A small butterfly in alarm: very fast soft wing beats with a faint glassy tremble.', { echo: .15, pitch: .03, code: 1 }),
  seaPull:   have('sea_pull', 1.4, .9, 'The sea being sucked back off stone: a long hissing drag of water and pebbles, getting quieter.', { echo: .35, big: true }),
  handSlam:  have('hand_slam', .9, 1, 'A giant wet hand slamming down on a stone wall, small stones falling after it.', { echo: .5, big: true }),
  climb:     have('climb', 1.2, .8, 'Something huge and soaked hauling itself over a stone wall: wet leather, barnacles scraping, a deep strained breath.', { echo: .4, big: true }),
  farCannon: have('far_cannon', 2.4, .8, 'One ship cannon fired far away over the water, the boom rolling back off the cliffs.', { echo: .7, big: true }),
  seaTake:   have('sea_take', 2.2, .9, 'Dark water rising and swallowing something enormous: a slow whirlpool, big bubbles.', { echo: .45, big: true }),
  lampOut:   have('lamp_out', .8, .8, 'A small oil lamp going out: a soft puff and a thin hiss, lonely.', { echo: .5, big: true }),
  iceThud:   have('ice_thud', .9, 1, 'Something giant hitting a thick wall of ice from the inside: a muffled deep thud and a sharp crack.', { echo: .5, big: true }),
  iceBurst:  have('ice_burst', 2, 1.1, 'A wall of ice exploding outward: a massive crack, big blocks tumbling, glassy bits raining down.', { echo: .55, big: true }),
  freezeUp:  have('freeze_up', 2, .8, 'Frost creeping up fast over a huge body: crackling ice crystals rising in pitch until all is still.', { echo: .4, big: true }),
  anvil:     have('anvil', 1.1, .9, 'One blow of a giant hammer on a giant anvil, bright ringing metal with a deep body, sparks.', { echo: .5, big: true }),
  heatUp:    have('heat_up', 1.1, .8, 'A furnace roaring up: a fast rising rush of fire, cut off at the top.', { echo: .3, big: true }),
  forgeWave: have('forge_wave', 1.6, .9, 'A wave of heat racing outward over a stone floor, tiles lighting one after another with a rising hum.', { echo: .45, big: true }),
  fireOut:   have('fire_out', 2.2, 1, 'A great furnace dying: one last burst of flame, then a huge hiss of steam and a falling groan.', { echo: .55, big: true }),
  coolIron:  have('cool_iron', 1, .7, 'Hot iron cooling fast: ticking, creaking metal and a faint sizzle.', { echo: .4, big: true }),
  // danger from outside the picture (js/hud/edgeMarks.js), played from its side
  edgeWarn:  have('edge_warn', .3, 1, 'A short soft two-note warning, glassy, like a finger tapping a crystal glass twice. Not an alarm.', {}),

  // ---------- The Unfinished (js/boss/unfinished.js). Nothing recorded yet: the sounds made in code play ----------
  unfinSwing:  wish('unfin_swing', .8, .8, 'A burning greatsword as long as a wagon swung hard: a deep whoosh with fire roaring in its wake.', { echo: .2, big: true, code: 4, pitch: .06 }),
  unfinDrag:   wish('unfin_drag', 1.2, .6, 'The tip of a huge raw iron sword dragged over iron tiles, sparks, strain.', { echo: .25, big: true, code: 7 }),
  unfinLift:   wish('unfin_lift', .9, .6, 'A gigantic sword heaved overhead by an empty suit of armor: creaking plates, air, a low hum of fire.', { echo: .2, big: true, code: 4.4 }),
  unfinHeave:  wish('unfin_heave', 1.5, .9, 'A furnace giant gathers himself for a huge blow: a rising groan of metal and fire with four heartbeats that come faster and faster, cut off at the top.', { echo: .3, big: true, code: 1.1 }),
  unfinSlam:   wish('unfin_slam', 1.6, 1, 'A gigantic glowing sword crashing onto iron tiles: a deep hit, a dull ring, fire bursting up.', { echo: .45, big: true, duck: .8, code: 1 }),
  unfinQuench: wish('unfin_quench', 2, 1, 'Red hot steel driven through an iron floor: a huge clang and a long violent hiss that runs away in all directions.', { echo: .5, big: true, duck: 1, code: 1 }),
  unfinSeams:  wish('unfin_seams', 1, .5, 'Heat gathering under iron plates: a rising metallic whine.', { echo: .3, code: 2.2 }),
  unfinCrackle: wish('unfin_crackle', 1.6, .5, 'A strip of floor on fire, crackling coals.', { echo: .15, code: 2.7 }),
  unfinHeat:   wish('unfin_heat', 2, 1, 'A forge blown to full heat at once: bellows, roaring fire, armor groaning as it glows.', { echo: .5, big: true, duck: 1.4, code: 1 }),
  unfinTear:   wish('unfin_tear', .8, .8, 'A thick iron plate torn off a suit of armor, rivets popping one by one.', { echo: .3, big: true, code: 4 }),
  unfinThrow:  wish('unfin_throw', 1, .7, 'A heavy slab of iron spinning through the air like a discus.', { echo: .2, big: true, code: 4.2 }),
  unfinAnvil:  wish('unfin_anvil', 2.2, 1, 'A slab of iron hitting a giant anvil: one clear, bright, enormous ring.', { echo: .5, big: true, duck: .8, code: 1 }),
  unfinCatch:  wish('unfin_catch', .6, .8, 'An armored fist catching a heavy iron plate and slamming it back into place.', { echo: .3, big: true, code: 1.7 }),
  unfinDoors:  wish('unfin_doors', 1.2, .9, 'Two iron furnace doors swinging open, heavy hinges, fire behind them.', { echo: .4, big: true, code: 7 }),
  unfinRoar:   wish('unfin_roar', 2.4, 1, 'A furnace drawing one long breath, louder and louder, cut off at the top.', { echo: .3, big: true, duck: 2, code: 2.1 }),
  unfinBlast:  wish('unfin_blast', 2.8, 1.15, 'A furnace emptied in one blow: an explosive wall of fire rolling over an iron hall.', { echo: .6, big: true, duck: 1.8, code: 1 }),
  unfinCough:  wish('unfin_cough', .4, .7, 'A furnace coughing once: a thud of soot and sparks.', { echo: .25, big: true, code: 9, pitch: .08 }),
  unfinChoke:  wish('unfin_choke', 2.4, 1.05, 'A giant furnace choking on its own fire: four heavy coughs, soot, a long hiss, iron knees hitting the floor.', { echo: .5, big: true, duck: 1.4, code: 1 }),
  unfinWake:   wish('unfin_wake', 1.6, 1, 'A fire catching inside empty armor all at once: a deep whoomp, metal ticking as it warms.', { echo: .5, big: true, duck: 1.4, code: 1 }),
  unfinHook:   wish('unfin_hook', 1.4, .8, 'A long blade lifted off iron hooks: a bright scrape and a slow ring.', { echo: .5, big: true, code: 1.4 }),
  unfinPain:   wish('unfin_pain', 2, 1.1, 'A hollow iron giant hurt to the core: a groan of metal and a burst of fire, no human voice.', { echo: .6, big: true, duck: 1.6, code: 1 }),
  unfinCool:   wish('unfin_cool', 2.2, .7, 'Glowing iron going black: a long hiss and slow ticking.', { echo: .4, big: true, code: 1.2 }),
  unfinLast:   wish('unfin_last', 1.2, .7, 'The last ember in a cold furnace going out: one soft sigh.', { echo: .5, big: true, code: 1.6 }),

  // ---------- boss sounds that can take the loud way (see js/audio.js). Off until the boss fights ask for it: add big, echo and duck ----------
};
// How the echo sounds: one shared room, made in code. seconds = how long it rings, dark = how fast the bright part dies away.
export const ECHO = { seconds: 2.4, dark: 2.6, early: [.021, .037, .053, .079], level: .9 };
// How far music and other sounds step back (1 = not at all), and how fast it goes down and comes back, in seconds.
export const DUCK = { music: .3, others: .5, othersFor: .5, down: .05, up: .35 };
