// STONEWORDS: certain Tidestones in a certain order on one weapon make a special effect (docs/design/REDESIGN.md).
// Rules: the weapon must have exactly stones.length sockets, every socket filled, stones in this order (any rank).
// Class-free. The Stonewords book (Bag, Stonewords tab) shows only the ones a hero has found; the rest stay hidden pages
// with a rumor (a hint, never the recipe). Effects run in js/stones/stoneCombat.js; numbers live here.
export const STONEWORDS = {
  thunderspin: {
    name: 'Thunderspin', stones: ['storm', 'echo'],
    text: 'While a spin or area skill is going, a lightning chain leaps out every second.',
    rumor: 'Sailors swear they saw a whirlwind throwing sparks.',
    every: 1, window: 3, jumps: 3, damage: .6,   // window: seconds after an area skill (Warrior's Spin counts while it spins)
  },
  frostbiteEdge: {
    name: 'Frostbite Edge', stones: ['frost', 'fury', 'frost'],
    text: 'Critical hits on slowed enemies freeze them solid for 1 second (not bosses).',
    rumor: 'A blade so cold its luckiest cuts stop hearts mid-beat.',
    freeze: 1,
  },
  wildfire: {
    name: 'Wildfire', stones: ['ember', 'ember', 'swift'],
    text: 'Enemies you kill burst into fire that spreads to the enemies around them.',
    rumor: 'In the Ember Depths they say the dead can burn twice.',
    radius: 3.2, damage: .7,
  },
  undertow: {
    name: 'Undertow', stones: ['tide', 'leech', 'bulwark'],
    text: 'Below 30% health a water shield forms and swallows the next big hit (once every 60 s).',
    rumor: 'The sea keeps what it loves. Sometimes it keeps you.',
    below: .3, cooldown: 60, bigHit: .06,   // a "big hit" is at least 6% of max health
  },
  stormcallersCrown: {
    name: "Stormcaller's Crown", stones: ['storm', 'storm', 'echo', 'fury'],
    text: 'Your ultimate calls down a lightning storm on nearby enemies for 4 seconds.',
    rumor: 'Four stones, one crown, and the sky answers.',
    seconds: 4, every: .4, radius: 9, damage: .9,
  },
};
export const STONEWORD_ORDER = Object.keys(STONEWORDS);
