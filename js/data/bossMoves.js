// MOVES THAT MAKE YOU MOVE (switch `movingBosses`; owner, Dec 24: "no more tank and spank"). Rules: js/boss/dance.js, looks: js/fx/bossMoveFx.js.
// A move is a row of beats. Every beat is a shape on the floor that is announced first and hits later:
//   { disc: r }              everything within r meters of him
//   { ring: [from, to] }     everything between, so right beside him is safe
//   { lanes: [degrees...] }  long lines out of him, seen from where he aims; between them you are safe
//   at = the second it hits, warn = how long you see it before that. Beats of one move are lists per phase: beats[phase - 1] (null = not in that phase)
// damage = at boss level 1, like the kits: 52 is about 22% of a Warrior of his level. Never over half of the health of any class.
// after = the opening behind it (seconds in which he does nothing), open = the same, and he takes extra damage
// health, hurt = times his health and all of his damage while the switch is on. MOST = no single blow takes more than this share of a hero's full health.
export const MOST = .5;
export const BOSS_MOVES = {
  captain: {
    health: 1.6, hurt: 1.6,
    warn: 'tideTelegraph', surf: 'tideSurf',
    // stay beside him too long and he spins with his anchor. `limit` = seconds beside him, per phase; `near` = what counts as beside him
    hug: { near: 4.2, limit: [3.6, 3.2, 2.6], fade: .6, move: 'spin' },
    spin: { clip: 'melee', cooldown: [7, 6.5, 6], first: 5, damage: 52, knock: 2.4, turns: 1, after: 1.3, say: 'Get clear of his anchor!',
      beats: [
        [{ disc: 4.7, at: 1.05, warn: 1.05 }],
        [{ disc: 4.7, at: 1, warn: 1 }, { ring: [4.5, 9.4], at: 1.95, warn: .95 }],
        [{ disc: 4.7, at: .95, warn: .95 }, { ring: [4.5, 9.4], at: 1.85, warn: .9 }, { disc: 4.7, at: 2.65, warn: .85 }]] },
    // he rakes the yard with the chain: lines, then the places between them
    rake: { clip: 'Q', cooldown: [11, 10, 9.5], first: 8, damage: 48, knock: 1.2, length: 15, width: 2.1, after: 1.4, say: 'Stand between the lines!',
      beats: [[{ lanes: [-40, 0, 40], at: 1.2, warn: 1.2 }],
        [{ lanes: [-44, 0, 44], at: 1.15, warn: 1.15 }, { lanes: [-66, -22, 22, 66], at: 2.05, warn: .95 }],
        [{ lanes: [-66, -22, 22, 66], at: 1.1, warn: 1.1 }, { lanes: [-88, -44, 0, 44, 88], at: 1.95, warn: .9 }, { lanes: [-66, -22, 22, 66], at: 2.8, warn: .9 }]] },
    // phase 3: the flood runs back to him and takes you along. Run or roll out of the circle, then he stands there worn out
    undertow: { clip: 'W', cooldown: [0, 0, 19], first: 7, from: 3, damage: 74, knock: 4, pull: 2.1, reach: 13, open: 2.4, say: 'The water pulls you in! Run!',
      beats: [null, null, [{ disc: 6.2, at: 2.4, warn: 2.4 }]] },
  },
  tollkeeper: {
    health: 1.15, hurt: 1.25,
    warn: 'tollTelegraph', surf: 'tollSurf',
    // phase 2: the clapper on its chain, far out first, then right around him: in, and out again
    whirl: { clip: 'melee', clip2: 'melee2', cooldown: [0, 15, 14], first: 5, from: 2, damage: 46, knock: 1.6, turns: 1, after: 1.2, say: 'Get in close, then out again!',
      beats: [null,
        [{ ring: [5, 12.5], at: 1.35, warn: 1.35 }, { disc: 5.2, at: 2.35, warn: 1 }],
        [{ ring: [5, 12.5], at: 1.25, warn: 1.25 }, { disc: 5.2, at: 2.2, warn: .95 }, { ring: [5, 12.5], at: 3.1, warn: .9 }]] },
    // phase 3: he strikes the floor and water shoots out of the joints, a cross that turns
    cross: { clip: 'Q', cooldown: [0, 0, 17], first: 6, from: 3, damage: 42, knock: 1, length: 17, width: 2.3, open: 1.8, say: 'The water comes up through the floor!',
      beats: [null, null, [{ lanes: [0, 90, 180, 270], at: 1.25, warn: 1.25 }, { lanes: [45, 135, 225, 315], at: 2.15, warn: .9 }, { lanes: [0, 90, 180, 270], at: 3, warn: .85 }]] },
  },
};
