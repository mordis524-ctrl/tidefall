// ULTIMATES: how each R plays out. Same five beats for all: gather, dark moment, blow, echo, the mark it leaves.
// The drawings are in js/fx/ultimates.js (colors and sizes in js/data/animationsUltimates.js), the timing in js/game/ultimates.js.
// Switch: `bigUltimates` in js/data/newLooks.js. Off = the ultimates exactly as they were (no wind-up, old looks and sounds).
//
//   gather   seconds of wind-up. The hero stands still and can't be hurt. Damage comes after it.
//   color    of the light he pulls in        dusk    color of the dark moment      dim   how dark (0 to 1)
//   seconds  how long the dark moment lasts after the wind-up
//   sound    played with the blow (warCry and armyOfTheDead; the others name theirs in `look`)
//   stretch  makes it last longer with the same number of strikes, so the same total damage
//   lead     each strike is drawn this long before it lands, so the bolt or star is there when the damage is
//   delay    the damage (and the heal) of a single blow waits this long for its picture
//   look     replaces the ability's look: area, strike (every enemy inside, each time), last (the final strike), sounds
export const ULTIMATES = {
  warCry: { gather: .35, color: [2.2, 1.15, .28], dusk: [.05, .012, .035], dim: .5, seconds: 1.5, sound: 'ultWar', look: { blow: 'ultWarCry' } },
  stormfall: { gather: .35, color: [1.1, .85, 2.4], dusk: [.022, .012, .085], dim: .56, seconds: 4.6, lead: .1,
    look: { area: 'ultStorm', strike: 'stormStrike', last: 'stormColumn', sound: 'ultStorm', tickSound: 'stormBolt', lastSound: 'stormEnd' } },
  nightfall: { gather: .35, color: [1.5, 1.6, 2.1], dusk: [.008, .008, .04], dim: .6, seconds: 1.9, stretch: 1.6,
    look: { area: 'ultNight', strike: 'nightCut', last: 'nightEnd', sound: 'ultNight', tickSound: 'nightDash', lastSound: 'nightEnd' } },
  wildheartBloom: { gather: .35, color: [.7, 1.9, .55], dusk: [.012, .045, .04], dim: .42, seconds: 2.2, delay: .6,
    look: { cast: 'ultBloom', arrive: null, sound: 'ultBloom', blowSound: 'bloomOpen' } },
  starVolley: { gather: .35, color: [2.1, 1.6, .5], dusk: [.014, .02, .085], dim: .5, seconds: 2.7, lead: .55,
    look: { area: 'ultStars', tick: 'starArrow', last: 'starGiant', sound: 'ultStars', tickSound: 'starHit', lastSound: 'starEnd' } },
  armyOfTheDead: { gather: .35, color: [.35, 1.9, .8], dusk: [.008, .04, .026], dim: .5, seconds: 2.2, sound: 'ultArmy', look: { blow: 'ultArmy' } },
};
// Nightfall ends where the player chooses: she stays put, unless the ultimate key is pressed again during the last flash.
// Then she appears behind the last enemy she cut.  window = seconds after the last cut, early = a press this long before it
// counts too, behind = meters past the enemy's back, hints = how many casts show the reminder.
export const NIGHT_STEP = { window: .5, early: .3, behind: .85, hints: 2 };
// The friend's ultimate on your screen: a share of its strength, no dark moment, no freeze, quieter.
export const FRIEND_ULT = { strength: .6, sound: .6 };
// War Cry's double damage shows for as long as it lasts: a gold edge on the body, gold swings, sparks from the weapon.
export const WAR_GLOW = { edge: [1.7, .92, .17], width: 2, blinkFrom: .8, blinks: 2,
  swing: { color: [2.7, 1.14, .19], edge: [3.2, 2.7, 1.5] },
  weapon: { name: 'War Cry', mode: 'crown', color: [1.15, .52, .08], rim: [1.4, .98, .3], base: .2, tint: .2, thick: .01, boostMul: 1.3, edge: { color: [1.35, .72, .08], soft: [1.1, .42, .02], width: .0074, near: .0145 },
    motes: [{ shape: 'star', rate: 26, life: [.35, .75], size: [.1, .19], spread: .9, up: .9, gravity: 1.2, drag: 1.5, twinkle: true, c0: [1.5, 1.1, .45], c1: [1.2, .4, .05], power: 1.3 }],
    trail: { color: [1.2, .5, .06], edge: [1.5, 1.05, .35], life: .24, power: 1, feather: true }, halo: { count: 0 } } };
