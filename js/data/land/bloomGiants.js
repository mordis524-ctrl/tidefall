// WORLD BOSSES of the Dandledown (the first new land attached to Bellwake): every number a fight uses.
// Fights: js/boss/clockmane.js, js/boss/pickMeNot.js (shared rules: giantKit.js). Who stands where: js/boss/bloomGiants.js. Metres and seconds.
// The words are explained at the top of js/data/land/redmoonGiants.js. New here:
//   far     = the still copy the land shows from far away, and until the live one is there
//   field   = how far from home he jumps and runs. leash = how far you may go before he loses interest
//   id, name, level = also read by the marks that say "come back at this level"
const DIR = 'assets/models/blender/bloomland/';
export const BLOOM_MODELS = {   // edge = how much of the game's rim light he takes (js/graphics/actors.js). // near2 = his numbers in js/data/nearFoes.js (switch nearFoes). // height = metres from the lowest to the highest point of the RESTING model (json `rest` x `unit`), not of the sleeping one
  clockmane: { url: DIR + 'clockmane.glb', info: DIR + 'clockmane.json', far: DIR + 'clockmane_far.glb', farNear: DIR + 'clockmane_far_near.glb'/* for the switch nearFoes, tools/atelier/bloomland/clockmane_far_near.py */, height: 6.276, lean: true, edge: .45, near2: 'clockmane' },   // asleep he is 6.4 m tall
  pickmenot: { url: DIR + 'pickmenot.glb', info: DIR + 'pickmenot.json', far: DIR + 'pickmenot_far.glb', height: 9.292, lean: true, edge: .22, glow: 0x363636, near2: 'pickmenot' },   // asleep it is 14 m tall
};
export const bloomGiants = [
  // ---------------------------------------------------------------- Clockmane. Fair for a level 17 hero who reads the warnings
  { id: 'clockmane', known: true, name: 'Clockmane', model: 'clockmane', bar: 'clockmane', base: 'basaltBrute', level: 17, at: [-96, -78], face: 0,
    hp: 14000, xp: 950, stone: 'bulwark', rank: 2, tag: 8.2, near: 60, zoom: 1.85, north: 5, asleep: { zoom: 2, north: 5.3 },
    phases: [.66, .33], leash: 32, field: 22, wake: 7.5, mend: .12, pace: 2.6, turn: 1.9, unit: 1.6,
    slip: { grip: 1, share: 0 }, window: { on: false },
    gentle: { casts: 1, slower: 1.25 }, mercy: .5,                     // the first cast of every move comes slower, and no two blows land at once
    front: { size: 3.4, height: 2.6, ahead: 2.1 }, back: { size: 3.6, height: 2.2, ahead: -1.7 },
    swipe: { share: .17, r: 6.7, half: .74, wind: [1.15, 1.1, .92], chain: [2, 2, 3], gap: .34, push: 3, step: 1.6 },
    pounce: { share: .28, r: 3.5, wind: [1.9, 1.85, 1.55], times: [1, 1, 3], every: [9, 9, 8], from: 6.5, lock: [.52, .5, .42], push: 4 },    // lock: this share of the warning it still follows you
    tail: { share: .18, r: 8.4, half: 1.25, wind: [1.15, 1.1, .9], every: 4, push: 4 },
    gust: { share: .055, tick: .35, r: 14, half: .36, wind: 1.2, seconds: 1.6, turn: [.45, .55, .55], every: [13, 12, 99], push: .9 },
    roar: { share: .15, bands: [[2.4, 6.2], [6.2, 10], [10, 14]], wind: [1.15, 1.0, .85], gap: [.62, .56, .46], every: [17, 17, 13] },   // rings that run out: jump each one, or step over the line behind it
    dash: { share: .26, width: 3.6, len: 19, wind: 1.05, speed: 17, times: 2, every: 9, push: 4 },     // bald only
    tufts: { every: 2.7, first: 1.5, share: .09, r: 1.9, wind: 1.7, rush: .14 },                       // the count: one tuft leaves every `every` seconds. rush: all that are left, when he is hurt enough first
    hour: { share: .72, r: 19, wind: 4.1, safe: 3.4, off: 6.8, push: 6 },                              // the twelfth seed comes down soft: stand by it
    tired: { seconds: 6.8, mul: 1.6 }, winded: { seconds: 2.1, mul: 1.35 },          // winded: he jumped or ran past you
    look: { marks: { ink: '#22060f', danger: '#e23a22', edge: '#fff3cf', safe: '#ffd23a', safeEdge: '#fffbe0', bed: .50 }, pools: { deep: '#000', body: '#000', foam: '#000' }, petal: ['#ffd428', '#ff9a14', '#fff08a'], seed: ['#fffdf2', '#fff0c0'], dust: ['#f2e6b0', '#d8d890', '#fff6d8'], grass: ['#7cc23c', '#f2e27a', '#4fa56a'], dial: { ink: '#2a1408', dim: '#fff3cf', lit: '#ffc81e' } },
    words: { rise: 'Clockmane', bored: 'Clockmane turns his face back to the sun', swipe: 'Swat', pounce: 'Pounce', tail: 'Tail', gust: 'Big Breath', roar: 'Roar! Jump the rings.', dash: 'Stampede', clock: 'His mane is counting', half: 'Six gone, six to go', last: 'One seed left', hour: 'The hour! Stand by the last seed.', rush: 'All at once!', tired: 'He is out of breath!', phase: ['', 'Clockmane goes to seed', 'Not a hair left. He noticed'], fall: 'Clockmane needs a nap.' } },
  // ---------------------------------------------------------------- The Pick-Me-Not. Far too strong for this land, on purpose. Fair for a level 34 hero
  { id: 'pickmenot', known: true, name: 'The Pick-Me-Not', model: 'pickmenot', bar: 'pickmenot', base: 'frostColossus', level: 34, at: [114, -130], face: 0,
    hp: 44000, xp: 3200, stone: 'echo', rank: 3, tag: 15.4, near: 68, zoom: 2.15, north: 7, asleep: { zoom: 2.6, north: 6.8 },
    phases: [.66, .33], leash: 38, field: 27, wake: 8.5, mend: .08, pace: 2.5, turn: 1.25, unit: 3.5,
    slip: { grip: 1, share: 0 }, window: { from: 2.6, open: 3.2 },
    gentle: { casts: 1, slower: 1.2 }, mercy: .55,
    body: { size: 3.8, height: 3.4 }, finger: { size: 2.1, height: 1.4, mul: .85 }, heart: { size: 4.2, height: 3, mul: 1.75 },
    drum: { share: .30, len: 10.5, width: 3.3, side: 1.02, wind: [1.25, 1.15, 1.05], beat: .42, chain: [1, 2, 2], push: 3 },          // three fingers, one after another
    grab: { share: .46, r: 5, wind: [1.9, 1.8, 1.65], lock: [.5, .47, .42], every: [14, 13, 11], hold: .7 },     // every petal shuts round a circle: get out of it
    whip: { share: .34, inner: 5.2, r: 14.5, wind: [1.45, 1.35, 1.2], every: [13, 12, 11], push: 5 },    // the root goes once round: stand close under the petals, or jump it
    sting: { share: .28, lanes: [3, 5, 5], waves: [2, 2, 3], fan: .42, len: 21, width: 2.3, from: 2, wind: 1.35, gap: 1.15, every: [12, 11, 9], speed: 26 },   // thorns come up along the lines
    pollen: { share: .045, tick: .5, r: 3.1, wind: 1.25, life: 10, spots: [4, 5, 6], every: [18, 17, 15] },
    bloom: { again: 46, r: 6.2, share: .34, seconds: 7.2, mul: 1.75, fold: { r: 6.2, share: .28, wind: 1.6 } },    // it stands up and opens: the weak spot. Then the petals come down again
    look: { marks: { ink: '#0d0208', danger: '#c8102e', edge: '#ffc9c0', safe: '#f0b83a', safeEdge: '#fff0b0', bed: .46 }, pools: { deep: '#0a0208', body: '#3a0a22', foam: '#8a2a48' }, light: '#ff2f4f', petal: ['#1c0a18', '#3a1228', '#5a1c34'], dust: ['#5a4a4c', '#3a2a34', '#8a8078'], ash: ['#8a8078', '#b0a598', '#5e544f'], pollen: ['#1a0812', '#2e0c1e', '#4a1228'], thorn: ['#3a0c1c', '#a83a3c', '#f4d0a8'] },
    words: { rise: 'The Pick-Me-Not', bored: 'The Pick-Me-Not goes back to standing there', near: 'Nothing else grows here.', drum: 'It drums its fingers', grab: 'It wants to hold you. Get out!', whip: 'The root! Stay close to it, or jump.', sting: 'Thorns', pollen: 'Black pollen', bloom: 'It stands up. Step back!', open: 'It is wide open! Hit the light!', phase: ['', 'The Pick-Me-Not takes a good look at you', 'It loves you not'], fall: 'The last petal falls.' } },
];
export const bloomRewards = {
  first: { gold: [420, 580], potions: 3, stones: 2, weapon: { rare: .42, epic: .47, legendary: .11 } },
  again: { gold: [150, 220], potions: 2, stones: 1, weapon: { rare: .22, epic: .07, legendary: .01 } }
};
