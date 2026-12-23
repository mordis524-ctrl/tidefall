// STONEWORDS: certain Tidestones in a certain order on one weapon make a special effect (docs/design/REDESIGN.md).
// Rules (owner, Dec 23): the stones stand next to each other in this order, anywhere in the row. One word per weapon, never two: the
// longest counts. A socket that is left over holds a plain stone for its normal bonus. A word is as strong as its WEAKEST stone:
// `levels` has its numbers for level 1 to 5, text(n) tells them.
// verse = the SECOND VERSE: the right boss soul in the middle of the Soul Altar changes the word. A secret: the book shows an empty line
// until the player sets it off for the first time, then it stays written there.
// Class-free. The Stonewords book (Bag, Stonewords tab) shows only the ones a hero has found; the rest stay hidden pages
// with a rumor (a hint, never the recipe). Effects run in js/stones/stoneCombat.js; numbers live here.
// weaponLook = how the weapon looks while the stoneword is awake (drawn by js/fx/weaponFx.js, worn via js/stones/weaponLooks.js;
// review them all on weapons-fx-test.html). mode: fire | frost | storm | water | crown; colors are linear RGB (keep under ~1.5).
const pct = v => Math.round(v * 100) + '%';
export const STONEWORDS = {
  thunderspin: {
    name: 'Thunderspin', stones: ['storm', 'echo'],
    text: n => `While a spin or area skill is going, a lightning chain leaps out every second for ${pct(n.damage)} damage.`,
    rumor: 'Sailors swear they saw a whirlwind throwing sparks.',
    every: 1, window: 3, levels: { damage: [.5, .6, .72, .86, 1], jumps: [3, 3, 4, 4, 5] },
    verse: { souls: ['captain'], text: 'The last enemy the lightning reaches is hit by a ghost cannonball.', damage: 1.1, radius: 2.4 },
    // window: seconds after an area skill (Warrior's Spin counts while it spins)
    // WEAPON LOOK (js/fx/weaponFx.js): violet lightning crawls along the blade; during a spin it doubles up.
    weaponLook: { name: 'Crawling sparks', text: 'Violet lightning crawls along the blade and spits sparks; it doubles up while you spin.',
      mode: 'storm', color: [.42, .26, 1.3], rim: [.72, .78, 1.5], base: .28, tint: .5, thick: .016, boostMul: 1.2, wake: ['wakeStorm'],
      arcs: { every: .07, max: 4, life: .12, jag: .06, coreW: .016, glowW: .08, core: [1.3, 1.35, 1.55], glow: [.5, .35, 1.45] },
      motes: [{ shape: 'dot', rate: 9, life: [.15, .32], size: [.05, .08], spread: 3.2, up: .6, gravity: 7, c0: [1.3, 1.3, 1.55], c1: [.5, .35, 1.45], power: 1.2 }],
      trail: { color: [.4, .3, 1.3], edge: [1.05, 1.1, 1.5], life: .17 } },
  },
  frostbiteEdge: {
    name: 'Frostbite Edge', stones: ['frost', 'fury', 'frost'],
    text: n => `Critical hits on slowed enemies freeze them solid for ${n.freeze} second${n.freeze === 1 ? '' : 's'} (not bosses).`,
    rumor: 'A blade so cold its luckiest cuts stop hearts mid-beat.',
    levels: { freeze: [.8, 1, 1.2, 1.5, 1.8] },
    verse: { souls: ['iceTroll'], text: 'A frozen enemy that dies breaks into chunks, and one of them freezes the next.', damage: .8, radius: 3 },
    // WEAPON LOOK: a frosted, rimed edge that glints, snow sparkles drifting down off it, and a breath of cold mist.
    weaponLook: { name: 'Rimed edge', text: 'The edge frosts over and glints; snow sparkles drift down off it.',
      mode: 'frost', color: [.2, .62, 1.3], rim: [.9, 1.2, 1.45], base: .34, tint: .5, thick: .014, wake: ['wakeFrost'],
      motes: [
        { shape: 'star', rate: 11, life: [1, 1.6], size: [.1, .16], spread: .12, up: -.05, gravity: .35, drag: 1.5, wander: .6, twinkle: true, c0: [1.2, 1.35, 1.5], c1: [.45, .8, 1.35] },
        { shape: 'dot', rate: 3, life: [1.1, 1.7], size: [.3, .42], grow: .8, spread: .1, gravity: .2, drag: 1, c0: [.22, .36, .5], c1: [.08, .16, .3], fade: 2 }],
      trail: { color: [.35, .85, 1.35], edge: [1.15, 1.3, 1.45], life: .2 } },
  },
  wildfire: {
    name: 'Wildfire', stones: ['ember', 'ember', 'swift'],
    text: n => `Enemies you kill burst into fire that spreads to the enemies around them for ${pct(n.damage)} damage.`,
    rumor: 'In the Ember Depths they say the dead can burn twice.',
    levels: { damage: [.6, .7, .85, 1, 1.2], radius: [3, 3.2, 3.4, 3.7, 4] },
    verse: { souls: ['emberTyrant'], text: 'Five enemies burning at once, and the whole pack goes up together.', count: 5, damage: 1.3, wait: 5 },
    // WEAPON LOOK: flames lick up the blade (the shell flickers outward), flame tongues and embers rise off it.
    weaponLook: { name: 'Living flame', text: 'Flames lick up the blade; flame tongues and embers drift off it.',
      mode: 'fire', color: [1.15, .22, .03], rim: [1.4, .7, .12], base: .34, tint: .55, thick: .02, wake: ['wakeFire'],
      motes: [
        { shape: 'flame', rate: 28, life: [.3, .5], size: [.3, .46], shrink: .6, spread: .12, up: 1.1, gravity: -1.6, drag: 1.4, c0: [1.4, .62, .1], c1: [1, .1, .02], fade: .7, occ: .65 },
        { shape: 'dot', rate: 6, life: [.8, 1.3], size: [.04, .065], spread: .5, up: 1, gravity: -.5, drag: .8, wander: 2.5, twinkle: true, c0: [1.6, 1.05, .4], c1: [1.2, .3, .05], power: 1.3 }],
      trail: { color: [1.2, .32, .05], edge: [1.5, .95, .3], life: .19 } },
  },
  undertow: {
    name: 'Undertow', stones: ['tide', 'leech', 'bulwark'],
    text: n => `Below 30% health a water shield forms and swallows the next big hit (once every ${n.cooldown} seconds).`,
    rumor: 'The sea keeps what it loves. Sometimes it keeps you.',
    below: .3, bigHit: .06, levels: { cooldown: [65, 60, 50, 42, 35] },
    verse: { souls: ['heartOfTide'], text: 'When the shield breaks, a wave heals you and your helpers and throws enemies back.', heal: .2, radius: 5 },
       // a "big hit" is at least 6% of max health
    // WEAPON LOOK: sea water flows down the blade toward the hilt (the undertow), drips fall, bubbles rise.
    weaponLook: { name: 'Pulling tide', text: 'Sea water flows down the blade toward your hand; drips fall and bubbles rise.',
      mode: 'water', color: [.04, .5, .72], rim: [.55, 1.25, 1.35], base: .36, thick: .018, wake: ['wakeTide'],
      motes: [
        { shape: 'dot', rate: 9, life: [.45, .75], size: [.06, .09], spread: .05, gravity: 6.5, c0: [.45, 1.2, 1.4], c1: [.1, .6, .9], power: 1.1 },
        { shape: 'ring', rate: 6, life: [.8, 1.3], size: [.08, .13], spread: .08, up: .45, gravity: -.35, wander: 1.4, c0: [.6, 1.3, 1.4], c1: [.25, .85, 1.2] }],
      trail: { color: [.04, .55, .78], edge: [.7, 1.35, 1.4], life: .21 } },
  },
  stormcallersCrown: {
    name: "Stormcaller's Crown", stones: ['storm', 'storm', 'echo', 'fury'],
    text: n => `Your ultimate calls down a lightning storm for 4 seconds: ${pct(n.damage)} damage a strike.`,
    rumor: 'Four stones, one crown, and the sky answers.',
    seconds: 4, every: .4, radius: 9, levels: { damage: [.75, .9, 1.05, 1.25, 1.5] },
    verse: { souls: ['captain', 'iceTroll', 'emberTyrant', 'heartOfTide'], text: 'The storm takes after your boss soul: ice slows, fire burns, the sea pulls.' },
    // WEAPON LOOK: a gold-rimmed storm blade with a crown of gold sparks circling the tip, zapping down into it.
    weaponLook: { name: 'Storm crown', text: 'A crown of gold sparks circles the tip and strikes down into a storm-blue, gold-rimmed blade.',
      mode: 'crown', color: [.12, .3, 1.25], rim: [1.4, .85, .16], base: .32, tint: .62, thick: .017, wake: ['wakeStorm', 'wakeCrown'],
      crown: { count: 5, radius: .26, lift: .1, speed: 2.4, size: .17, color: [1.5, 1.15, .4], arcEvery: .28, arcCore: [1.3, 1.35, 1.55], arcGlow: [.35, .5, 1.45] },
      arcs: { every: .2, max: 2, life: .09, jag: .04, core: [1.4, 1.3, 1], glow: [.35, .5, 1.4] },
      motes: [{ shape: 'star', rate: 6, life: [.8, 1.2], size: [.06, .1], spread: .15, up: .55, gravity: -.25, drag: .6, twinkle: true, c0: [1.5, 1.1, .4], c1: [.55, .6, 1.4] }],
      trail: { color: [1.15, .75, .15], edge: [1.5, 1.3, .7], life: .2 } },
  },
};
export const STONEWORD_ORDER = Object.keys(STONEWORDS);
// The numbers of a word at a level (1 to 5), and its text.
export const wordNumbers = (id, level = 1) => { const w = STONEWORDS[id], i = Math.min(5, Math.max(1, level)) - 1; return { ...w, ...Object.fromEntries(Object.entries(w.levels).map(([k, v]) => [k, v[i]])) }; };
export const wordText = (id, level = 1) => STONEWORDS[id].text(wordNumbers(id, level));
