// BUFFS AND STATUS EFFECTS: the one list for the whole game. Every land reports to it (js/status/store.js: status.set(who, id, {...}))
// and nobody draws an icon, a tint or an outline of their own. Same icon, same words and same look on the body everywhere.
//
// TO ADD ONE: a line here, a glyph in js/ui/icons.js if none fits, and one status.set(...) where it starts.
//   name    what the row calls it                 good   true = helps (left, round, gold or sea green rim), false = hurts (right, pointed, red rim)
//   icon    a name from js/ui/icons.js            color  the glyph, and the light behind it
//   weight  how much it matters: high ones stand next to the health bar, low ones fold into "+3" first
//   text(n) one plain sentence about YOU          foe(n)  the same about an enemy, a boss or your friend
//           n = the numbers the source handed in, so the sentence always tells what the fight really does. Never write a number here.
//   sum     the number that adds up when it comes from two places (shields)      best = the number that decides which source counts
//   body    a name from BODY below: what it looks like on whoever has it (none = icon only)
//   quiet   a small helper of yours (a Tidemark that counts up, something resting): your friend isn't told
import { TIDEMARKS } from './tidemarks.js';

const pct = v => Math.round(v * 100) + '%', num = v => Math.max(1, Math.round(v)).toLocaleString('en-US');
const every = s => s === .5 ? 'every half second' : s === 1 || !s ? 'every second' : `every ${s} seconds`;
const hurts = (n, a, b) => n.hurt ? `${a} ${num(n.hurt)} ${every(n.every)}.` : b, loses = (n, b) => n.hurt ? `Loses ${num(n.hurt)} health ${every(n.every)}.` : b;

export const STATUSES = {
  // ---------- bad ones ----------
  freeze: { name: 'Frozen', good: false, icon: 'iceBlock', color: '#bdf0ff', weight: 100, body: 'freeze', text: () => 'You are stuck in ice and cannot move or act.', foe: () => 'Stuck in ice. Cannot move or attack.' },
  stun: { name: 'Stunned', good: false, icon: 'dizzy', color: '#ffe066', weight: 98, body: 'stun', text: () => 'You see stars and cannot move or act.', foe: () => 'Sees stars. Cannot move or attack.' },
  poison: { name: 'Poisoned', good: false, icon: 'poison', color: '#a6f04a', weight: 92, best: 'hurt', body: 'poison', text: n => hurts(n, 'Poison hurts you for', 'Poison hurts you.'), foe: n => loses(n, 'Loses health to poison.') },
  burn: { name: 'Burning', good: false, icon: 'flame', color: '#ffa03c', weight: 90, best: 'hurt', body: 'burn', text: n => hurts(n, 'Fire hurts you for', 'Fire hurts you.'), foe: n => loses(n, 'Loses health to the fire.') },
  chill: { name: 'Slowed', good: false, icon: 'snowflake', color: '#8fdcff', weight: 86, best: 'slow', body: 'chill', text: n => `You move ${pct(n.slow)} slower.`, foe: n => `Moves ${pct(n.slow)} slower.` },
  bleed: { name: 'Bleeding', good: false, icon: 'drop', color: '#ff6f7d', weight: 80, best: 'hurt', body: 'bleed', text: n => n.hurt ? `You lose ${num(n.hurt)} health ${every(n.every)}.` : 'You lose health.', foe: n => loses(n, 'Loses health.') },
  // ---------- good ones ----------
  warCry: { name: 'War Cry', good: true, icon: 'horn', color: '#ffc457', weight: 95, best: 'mul', body: 'strong', text: n => `You hit ${pct(n.mul - 1)} harder.`, foe: n => `Hits ${pct(n.mul - 1)} harder.` },
  safe: { name: 'Untouchable', good: true, icon: 'star', color: '#fff0b0', weight: 94, body: 'shield', shell: [1.5, 1.05, .3], text: () => 'Nothing can hurt you.', foe: () => 'Nothing can hurt your friend.' },
  shield: { name: 'Shield', good: true, icon: 'shield', color: '#8ff5e6', weight: 88, sum: 'amount', body: 'shield', shell: [.25, 1.25, 1.1], text: n => `Soaks up the next ${num(n.amount)} damage.`, foe: n => `Soaks up the next ${num(n.amount)} damage.` },
  boneArmor: { name: 'Bone Armor', good: true, icon: 'shield', color: '#b9f5c4', weight: 89, sum: 'amount', body: 'boneArmor', text: n => `Soaks up the next ${num(n.amount)} damage.`, foe: n => `Soaks up the next ${num(n.amount)} damage.` },   // SKILLS: the Necromancer's shield (switch `skillEffects`)
  undertow: { name: 'Undertow', good: true, icon: 'wave', color: '#7cc8ff', weight: 87, body: 'shield', shell: [.15, .7, 1.5], text: n => `The water shield swallows the next big hit, ${num(n.big)} damage or more.`, foe: () => 'A water shield swallows the next big hit.' },
  swift: { name: 'Swift', good: true, icon: 'wing', color: '#9df7c8', weight: 70, best: 'speed', text: n => `You run ${pct(n.speed)} faster.`, foe: n => `Runs ${pct(n.speed)} faster.` },
  stormCrown: { name: 'Storm', good: true, icon: 'bolt', color: '#c9b2ff', weight: 66, text: n => `Lightning strikes for ${pct(n.damage)} of your damage, ${Math.round(1 / n.every * 10) / 10} times a second.`, foe: () => 'Calls down lightning.' },
  thunderspin: { name: 'Thunderspin', good: true, icon: 'bolt', color: '#b8a6ff', weight: 60, text: n => `A lightning chain leaps out ${every(n.every)} for ${pct(n.damage)} of your damage.`, foe: () => 'Lightning leaps out of each spin.' },
  combo: { name: 'Combo', good: true, icon: 'daggers', color: '#ff8f7a', weight: 40, quiet: true, text: n => n.more <= 1 ? `Your next hit strikes ${pct(n.mul - 1)} harder.` : `${n.more - 1} more hit${n.more === 2 ? '' : 's'}, then one strikes ${pct(n.mul - 1)} harder.`, foe: () => '' },
  forgeHeat: { name: 'Forge Heat', good: true, icon: 'anvil', color: '#ff9d5c', weight: 36, quiet: true, text: n => `At ${n.need} hits, fire bursts out of you for ${pct(n.damage)} of your damage.`, foe: () => '' },
  // something strong that has to rest first: a dim pearl, it fills up again as the time runs
  restUndertow: { name: 'Undertow is resting', good: true, rest: true, icon: 'wave', color: '#7fa6c9', weight: 12, quiet: true, text: () => 'The water shield cannot rise again yet.', foe: () => '' },
  restTide: { name: 'Undying Tide is resting', good: true, rest: true, icon: 'tideHeart', color: '#7fa6c9', weight: 14, quiet: true, text: () => 'The tide cannot save you again yet.', foe: () => '' },
  restNotYet: { name: 'Not Yet is resting', good: true, rest: true, icon: 'heart', color: '#7fa6c9', weight: 15, quiet: true, text: () => 'A deadly blow would be deadly right now.', foe: () => '' },
};
// Tidemarks that count up or wait for the right moment: name and sentence come from js/data/tidemarks.js, `v` from the weapon in hand.
const MARK = { thirdWave: ['wave', 34], stubborn: ['sword', 33], longReach: ['echo', 30], grudge: ['claws', 38], next: ['arrow', 37], echoingQ: ['echo', 32], patience: ['orb', 35], afterglow: ['sparkle', 50] };
for (const [id, [icon, weight]] of Object.entries(MARK)) {
  const m = TIDEMARKS[id];
  STATUSES['mark_' + id] = { name: m.name, title: m.title, good: true, icon, color: '#cfe6ff', weight, quiet: true, text: (n, key) => m.text(n.v, key), foe: () => '' };
}
// Two orange weapons that get something ready (their sentence stands on the weapon itself, js/data/items.js)
Object.assign(STATUSES, {
  comet: { name: 'Slow Comet', good: true, icon: 'star', color: '#ffb98a', weight: 31, quiet: true, text: n => `${n.need - n.count === 1 ? 'Your next ability calls' : (n.need - n.count) + ' more abilities call'} the comet.`, foe: () => '' },
  wink: { name: 'Wink', good: true, icon: 'sparkle', color: '#ffd9f0', weight: 39, quiet: true, text: n => `Your next strike does ${pct(n.damage)} of your damage on top, and enemies follow the light.`, foe: () => '' },
});

// ABILITIES that poison without a timer of their own: on whoever they touch, for this many seconds after each touch.
export const TOUCH = { venomCloud: { id: 'poison', seconds: 1.15 } };

// ---------- what it looks like on a body (js/status/bodies.js paints it, js/status/pieces.js draws the small things) ----------
// Colors are linear light, 0 to about 1.5. tint = [color, how much of the body's own color gives way (its light and dark always stay)],
// rim = [color, strength] the light along the edge, fire = how much firelight runs over it, line = the ink outline in this color, wide = how much wider, pulse = seconds of one soft
// breath, rank = who wins when two fight over the rim and the outline (tints: also the higher one), pieces = what js/status/pieces.js draws.
// ice / shell = the block of ice and the glass shell (a shell's color is `shell` in the status itself).
export const BODY = {
  freeze: { rank: 90, tint: [[.2, .55, 1.05], .3], rim: [[.35, .8, 1.25], .45], line: [.2, .6, 1.2], wide: 1.3, still: true, ice: true, pieces: 'frozen' },
  burn: { rank: 70, tint: [[1.05, .3, .06], .1], rim: [[1.35, .34, .02], .55], fire: .75, line: [.62, .07, 0], wide: 1.3, flicker: true, pieces: 'flames' },
  poison: { rank: 75, tint: [[.3, .95, .08], .2], rim: [[.3, 1.25, .04], 1.15], line: [.12, .85, .03], wide: 1.6, pulse: 1.5, pieces: 'bubbles' },
  chill: { rank: 60, tint: [[.2, .5, 1.15], .4], rim: [[.2, .62, 1.4], .65], line: [.05, .4, 1.35], wide: 1.8, pieces: 'frost' },
  strong: { rank: 40, pieces: 'strength' },   // no paint on the body: only the arms, the weapon and the sign over the head
  bleed: { rank: 30, pieces: 'drops' },
  boneArmor: { rank: 50, rim: [[.14, .8, .3], .2], line: [.16, .92, .32], wide: 4.2, pulse: 1.7, cage: true },   // SKILLS: a glowing outline while the shield holds; cage = the ribs that snap shut first and the bones that burst off at the end
  stun: { rank: 20, pieces: 'stars' },
  shield: { rank: 10, shell: true },
};

// ---------- THE TEST LINK: ?status=burn,poison,chill,freeze,stun,shield,cry   &statusOn=foes | boss | friend ----------
export const TEST_NAMES = { cry: 'warCry', slow: 'chill', frozen: 'freeze' };
export const TEST_NUMBERS = { hurt: 6, every: .5, slow: .45, mul: 2, amount: 120, big: 60, speed: .25, damage: .75, need: 20, more: 1, count: 3, v: .35 };

// ---------- A LASTING BURN AND POISON ON THE HERO (only with ?new=heroAilments, until the owner says yes) ----------
// Who does it, and how much: share = the whole of it as a share of the hero's health over `seconds`, spread over ticks. A new hit starts the
// time over, it never piles up. Bosses never do it. Poison is slower but longer; both stop at 1 health, so they never kill by themselves.
export const AILMENTS = {
  burn: { share: .06, seconds: 3, every: .5, from: ['salamander', 'flameSkull', 'cinderSnail'], traits: ['molten'], chance: .35 },
  poison: { share: .08, seconds: 6, every: 1, from: ['archer', 'crab'], traits: [], chance: .25 },
};
