// OPEN CAMERA, the fighting: every number of the Warrior's hits, his dodge, his jump and who he goes for. Rules: js/openCamera/combo.js, jump.js.
// THE FAIR RULE: with the automatic swing he does 1 hit in .48 s. So a swing's `power` = its seconds / .48, or a little more for a swing that can miss
// because it is slow. Three held: 3.13 in 1.50 s, the same as before. node tools/open/combo.mjs works it out and fails if it drifts.
export const BEAT = .48;
//   long    seconds until the next swing may begin        hit    when the blade meets somebody
//   power   times his normal damage                       wide   degrees to each side, reach in meters
//   others  the share everybody else in the arc gets      step   how far he steps into it, meters
//   feel    js/data/hitFeel.js                            clip   which move of his body, and how much of it is played ([start, end] as shares)
export const SWINGS = {
  light1: { long: .42, hit: .15, power: .82, wide: 62, reach: 2.7, others: .35, step: .55, knock: 2.6, feel: 'light', sound: .8 },
  light2: { long: .42, hit: .15, power: .82, wide: 68, reach: 2.7, others: .35, step: .55, knock: 2.6, feel: 'light', sound: .9 },
  light3: { long: .66, hit: .24, power: 1.49, wide: 80, reach: 3.1, others: .5, step: 1.0, knock: 7, feel: 'heavy', sound: 1, big: true },
  airLight: { long: .46, hit: .12, power: .9, wide: 80, reach: 3.0, others: .4, step: 0, knock: 1.5, feel: 'medium', sound: 1, air: true },
};
export const COMBO = {
  hits: 3,
  hold: .16,              // a button held this long counts as holding
  forget: .75,            // this long without a swing and the next one is the first again
  rhythm: { from: -.17, to: .15, more: 1.10 },          // a press this close to the moment the next swing may begin: 10% more. Everything else: nothing is lost
};
export const AIM = {
  cone: 75, near: 1.6, range: 5.2,          // soft aim: enemies this many degrees to each side of where he wants to hit, or right next to him at any angle
  hold: .35,                                // the one he is hitting stays the one, unless somebody fits better by this much
  gap: 1.15,                                // he steps up to somebody until this far from their edge
  lunge: 2.6,                               // never farther than this in one step
  turn: 22,                                 // how quickly he turns to them
  lock: 22, drop: 27,                       // lock on: picked up to this far, let go beyond that
  flick: .75, flickRest: .35, flickMouse: 95,      // next target: stick this far over after it has rested under `flickRest`, or the mouse this far within an eighth of a second
};
// THE ATTACK DASH (`dashHit`, on since Dec 29, the owner's idea): somebody he means stands too far away for the step above, so he shoots over to him first and then swings.
// The swing itself, its time and its damage stay as they are. No protection on the way: whoever hammers the button dashes into blows, whoever watches dodges out of it.
// THE HIDDEN LOCK (Dec 29, evening): he always has somebody in mind, and nothing on the screen shows it. Whoever the stick points at most exactly comes first, even if somebody beside him is closer, then the one he is already
// hitting, then the nearest, also behind his back. The player's own lock on beats all of it.
export const DASHHIT = {
  range: 6.1,                               // from this far (to his edge): he moves at most 5 m, no farther than his dodge (the owner, Dec 29: never halfway across the screen; it was 8.5)
  from: 1.0,                                // the way has to be at least this long, or the normal step does it (it was 1.7: in a real fight 5 blows of 94 began with a dash)
  cone: 55,                                 // the stick points at whoever is this close to where it is pushed
  stay: 1.6, turn: 1.2,                     // meters: how much nearer the one he is already hitting seems, and how much farther somebody right behind him
  aim: 5, aimStay: .5,                      // among those the stick points at, this many degrees off count as much as one meter farther away, and the one he is hitting seems only this much nearer
  speed: 24, late: .10,                     // meters a second; never on the way longer than the way needs plus this
  rise: .035,                               // so long until he is at full speed
  stop: .85,                                // the last bit he glides, in the swing itself: no halt between dash and blow
  spin: 40,                                 // how quickly he turns to somebody behind him
  step: 1.0,                                // ground that falls or climbs more than this from one half meter to the next: he doesn't dash there
};
// DASHFEEL (switch `dashFeel`): the same dash, as far as before (5 m at most), only easier to see and feel. Before, the camera was nailed to him: he shot forward and stayed on the same spot of the picture,
// and most dashes were over in a tenth of a second. Looks and feel only, no more damage
export const DASHFEEL = {
  speed: 17,                                // meters a second instead of 24, so the eye can follow: 3 m take .18 s
  hang: .80, most: 2.8, back: 5.5,          // the camera stays behind by this share of the way, at most so many meters, and catches up this fast (share a second)
  wide: 5, wideIn: 26, wideOut: 7,          // degrees the view opens while he is on his way, how fast it opens and closes
  ghost: .62, stroke: 2.3,                  // his shadows stay so long, the strokes of light are so wide (js/data/quickDodge.js hitGhost, hitWide without the switch)
  push: { volume: .85, pitch: .92, rumble: { strong: .28, weak: .45, ms: 70 } },          // the push-off
  hit: { stop: .085, rattle: .09, kick: 1.3, dip: .9, sparks: 15, rumble: { strong: .55, weak: .4, ms: 95 } },          // the first blow after a dash lands like a heavy one
};
export const SPREAD = { apart: 2.4, hero: 1.0, speed: 3.6, lens: 1.5, turns: 2, wait: .35,
  give: .94, soft: 9, ahead: .55, leave: 1.18, use: .8, skip: 1.4 };      // enemies keep this many times their size between them and this far from him (meters), at most `turns` of them strike at once, the others wait; `lens`: how wide the lane from the camera to him stays free; they make room this fast · give: pushed apart only below this share of it · soft: how quickly a push grows and fades · ahead: so straight in his way (cosine) somebody counts as in front, leave: he goes on once there is this much more room · use: so long he may keep his turn without a blow, skip: then the others go first for so long
// how his body moves. Speeds are shares of his normal run (6.5 m a second), times in seconds, leans in degrees. Why: docs/research/21-fast-fighting-feel.md
export const MOVE = {
  start: .12, stop: .10, first: .35,        // to full speed, to a stand, and what the very first moment already gives
  walk: .34, walkTo: .30, runFrom: .75,     // the stick: under `walkTo` he walks at this share, from `runFrom` on he runs
  sprint: 1.23, sprintAfter: 1.0, sprintIn: .5,      // nobody near: after this long he runs this much faster, and takes this long to get there
  leanSide: 8, leanStart: 6, leanStop: 4, leanRun: 3, turnLean: 2.2, leanIn: 11,
  free: .10, freeBig: .18, freeIn: .08,     // after a blow has landed his legs are his own again this soon (the third: a bit later)
  tap: .25,                                 // two taps on the same key, or two pushes of the stick, this close together: he dashes
  dodgeRest: .5, dodgeTwo: 1.2, dodgeRow: 1.1,       // rest after a dodge, and after the second one within `dodgeRow` seconds
};
// what makes his body soft (js/openCamera/sway.js). beats = how many times a second a spring swings, loose = 1 stops dead, .3 swings out for a while
export const SWAY = {
  look: { beats: 3.0, loose: .85 }, back: { beats: 2.3, loose: .42 }, arms: { beats: 1.7, loose: .34 },
  lead: .9, leadMost: 36,                                  // head and chest turn first to where he is going: share of the turn that is left, at most this many degrees
  pitch: .15, roll: .15, drag: .010, most: 9,              // the back: degrees for each m/s² he starts, stops or bends off, and for each degree a second he turns
  armPitch: .34, armRoll: .28, armDrag: .020, armMost: 20, // the same for the arms, they swing farther
  obey: .72,                                               // while a swing is on, this much of it all is taken away
  // how much each bone takes of [looking ahead, the back, the arms]. Neck and head turn back against the back, so his eyes stay level
  share: { Spine: [.05, .25, 0], Spine1: [.10, .35, 0], Spine2: [.17, .40, 0], Neck: [.20, -.22, 0], Head: [.36, -.50, 0], LeftShoulder: [0, 0, .30], RightShoulder: [0, 0, .30], LeftArm: [0, 0, .70], RightArm: [0, 0, .55] },
  hit: { light: 3.5, big: 8 }, hurt: 9,                    // a blow goes through his back: his own that lands, somebody else's that hits him
};
// a blow that lands. stop = he and whoever he hit stand still for this long, everything else goes on, and he catches up afterward
export const LAND = {
  light: { stop: .045, rattle: .05, kick: .45, dip: .15 }, big: { stop: .095, rattle: .09, kick: 1.5, dip: .8 },          // rattle = how far the one who was hit shakes meanwhile, meters · kick, dip = degrees the camera gives way along the cut, and down
  sweep: { light1: 1, light2: -1, light3: 1, airLight: 1 }, aside: .75,          // which way a cut goes (1 = to his left), and how much of the push goes that way with it
  pop: { high: .85, seconds: .46, most: 1.25 },            // the third hit throws small ones into the air: how high, how long; whoever is bigger than `most` stays down
  late: 1.7,                                               // after the stop his body runs this much faster until it is on time again
  back: { beats: 5, loose: .55 },                          // the camera comes back
};
export const PACE = .42;             // how fast he may run while a swing is on, as a share
export const DODGE = { late: .26, bonus: 1.25, seconds: 2.5, words: 'Just in time!' };      // a dodge this short before a blow lands: his next hits do a quarter more for a moment. Nobody ever needs it
export const JUMP = {
  high: 1.75, up: .36, down: .32,           // how high, seconds up and down
  short: .5,                                // letting go early: the jump ends at this share of its height
  late: .12, early: .13,                    // it still counts this long after an edge, and is remembered this long before landing
  steer: 1, slide: 5.5,                     // how much he can steer in the air; how fast he slides off a roof or a rock
  hang: .16,                                // the light one keeps him up a moment
};
// falling off a cliff (the owner, Dec 25: walk or jump off any edge and simply fall, nobody is put back up, a long fall hurts, too far and he dies)
export const FALL = {
  free: 4, dead: 14,                        // meters down: up to `free` nothing happens, from `dead` on he is dead
  hurt: .85, bend: 1.25,                    // just before `dead` it costs this share of his health; `bend` = how slowly it begins
  edge: 1.2,                                // ground this much lower is an edge
  lean: .16,                                // running against an edge this long and he goes over it, so nobody slips off by accident in a fight
  ahead: 5,                                 // that far out he looks for the drop
  most: -26,                                // never faster than this
  sea: .08, under: .34, climb: .42,         // in the Keep: over the kerb into the water costs this share of his health; so long he is under, so long he climbs out
  back: .45,                                // NEWKEEP: down the shaft: so long until it is dark, and as long until he stands above again
  dark: .5,                                 // falling into nothing: this long until the picture is dark
};
export const BEHIND = { near: 7 };          // blows from outside the picture are marked if they start this close
