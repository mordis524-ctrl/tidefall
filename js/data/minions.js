// MINIONS: one definition per minion type (skeletons now; any class can call minions later).
// NOT the cute pets (js/pets/): minions are summoned fighters with health that follow, guard and attack.
// Rules: js/minions/minionRules.js (brain, aggro, damage), looks: js/minions/minionView.js.
// Units: seconds, metres, fractions. Stats grow with the hero's level and the summoning ability's rank (0-3):
//   health = (hp.base + hp.perLevel * (hero level - 1)) * (1 + hp.perRank * rank) * hero pet power (st.petMul)
//   damage per hit = hero damage * dmg.share * (1 + dmg.perRank * rank)   (pet power is added when it lands, like pets)
//   duration: null = stays until killed (or the run ends); a number = crumbles after that many seconds
//   look: same fields as a model's LOOK (js/fx/enemyGlow.js): recolor, glow, sparkles; ring = ground ring color

export const MINIONS = {
  skeletonWarrior: {
    name: 'Skeleton Warrior', model: 'skeleton', scale: .92,
    hp: { base: 60, perLevel: 5, perRank: .2 },
    dmg: { share: .32, perRank: .15 },
    speed: 5.4, reach: 1.35, atkCd: 1.05, windSeconds: .32, riseSeconds: .9,
    duration: null,
    look: {
      recolor: [{ from: '#d7d8d0', to: '#8fdca4', range: .38 }, { from: '#8f8b80', to: '#2c5e46', range: .4 }],
      glow: { color: '#2dff6e', strength: .3, pulse: .5, speed: 1.4, lo: .62, hi: .92, rim: .55 },
      sparkles: { count: 10, color: '#8dffb0', size: .2, spread: .3 },
    },
    ring: '#5dff9a',
  },
  // Army of the Dead: brighter, ghostly skeletons that burst out of the ground and crumble after a while.
  armySkeleton: {
    name: 'Risen Dead', model: 'skeleton', scale: .9,
    hp: { base: 45, perLevel: 4, perRank: .15 },
    dmg: { share: .3, perRank: .12 },
    speed: 5.8, reach: 1.35, atkCd: .95, windSeconds: .3, riseSeconds: .7,
    duration: 12,
    look: {
      recolor: [{ from: '#d7d8d0', to: '#5fd4ae', range: .38 }, { from: '#8f8b80', to: '#1a5a4c', range: .4 }],
      glow: { color: '#3dffc8', strength: .32, pulse: .7, speed: 2.2, lo: .55, hi: .9, rim: .8 },
      sparkles: { count: 12, color: '#a8fff0', size: .22, spread: .32 },
    },
    ring: '#5dffd6',
  },
};

// Brain and aggro numbers shared by every minion.
export const MINION_RULES = {
  followM: 3.2,          // a follower is "home" inside this distance of its formation slot
  guardM: 9,             // defends the hero: picks enemies within this distance of the hero
  assistM: 13,           // attacks the hero's target if it is within this distance of the hero
  leashM: 12,            // farther than this from the hero: drops its target and runs back
  teleportM: 16,         // farther than this (or stuck): blinks back next to the hero (Dec 20: was 26, owner wants Diablo/WoW-quick)
  stuckSeconds: .9,      // blocked this long while trying to move: blinks back (was 1.6)
  backBlinkSeconds: 2.2, // running back to the hero this long without getting there: blinks back
  settleM: .3,           // a follower stops walking once this close to its slot...
  wakeM: 1.15,           // ...and only walks again once the slot is this far away (no foot-shuffling on the spot)
  catchUp: 1.45,         // speed boost while far from its slot
  retargetSeconds: .5,   // how often it reconsiders its target (stops jitter)
  crowdPenaltyM: 1.6,    // per minion already on an enemy: spreads them over a pack instead of one stack
  heroThreatBonusM: 3,   // enemies hitting the hero count as this much closer
  spacingM: .85,         // minions push apart below this distance
  slots: { perRow: 5, spreadRad: .52, firstRowM: 2.1, rowStepM: 1.25 },   // loose formation behind the hero
  corpseSeconds: .9,     // death clip before the green smoke poof
  aggro: {               // enemies vs minions
    rethinkSeconds: [.7, 1.4],
    heroPreferM: 1.4,    // a minion must be this much closer than the hero to be picked
    tauntM: 1.5,         // a minion that hit this enemy recently counts as this much closer
    keepHeroChance: .25, // sometimes an enemy ignores the minions anyway
    maxPerMinion: 3,     // at most this many enemies pile onto one minion; the rest go for the hero
    bosses: false,       // bosses keep their own brains (they still hit minions with area attacks later)
  },
};
