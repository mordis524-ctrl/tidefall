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
const DIR = 'assets/audio/sfx/';
const wish = (id, seconds, volume, want, more = {}) => ({ files: Array.from({ length: more.takes || 1 }, (_, i) => DIR + id + (more.takes ? '_' + (i + 1) : '') + '.mp3'), here: false, seconds, volume, want, pitch: .03, ...more });
const have = (...a) => ({ ...wish(...a), here: true });

export const SOUNDS_DATA = {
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

  // ---------- boss sounds that can take the loud way (see js/audio.js). Off until the boss fights ask for it: add big, echo and duck ----------
};
// How the echo sounds: one shared room, made in code. seconds = how long it rings, dark = how fast the bright part dies away.
export const ECHO = { seconds: 2.4, dark: 2.6, early: [.021, .037, .053, .079], level: .9 };
// How far music and other sounds step back (1 = not at all), and how fast it goes down and comes back, in seconds.
export const DUCK = { music: .3, others: .5, othersFor: .5, down: .05, up: .35 };
