// THE NEW CAPTAIN'S OWN ATTACKS (switch `newCaptain`, alone only: together with `captainNear`). Every number of them. Rules: js/boss/captainOwn.js. Looks: js/boss/captainCandles.js, captainGhosts.js, captainFlames.js, captainWater.js.
// Seconds, meters. Damage at boss level 1, like js/data/captainNear.js. [first half, second half of the fight]. The seconds of his body stand in tools/atelier/captain/moves.py too: whoever changes one changes both.
export const FILE = 'assets/models/blender/bosses/captain_table.glb';          // candles, silver, guests: tools/atelier/captain/table.py
export const OWN = {
  // TABLECLOTH PULL: the floor is laid with water, he takes hold of its edge and whips it off. The wave starts at the wall behind him and rolls past him, always toward you. Get behind a candle
  cloth: { delay: 2.8, spread: .95 /* so long until the water covers the floor */, cooldown: 26, candles: 4, stagger: .16, rise: .8, linger: 19, speed: 9, half: 17.4, thick: .9, damage: 46, push: 3, shadow: .55, back: 6, high: 3.0, hides: 2.8, run: 8.5, runs: 1.15, after: .05 /* then he throws his anchor at you, while the wave is on its way */, say: 'He grabs the water like a tablecloth! Get behind a candle' },
  // CHAIN SWING: around the room on its chain. Close to him it passes over you. One can also jump over it. It cuts his own candles down
  swing: { wind: 1.5, slow: .5 /* longer the first time */, turn: 1.2, turns: [2, 3], out: 9.4, inner: 3.5, runOut: .45, thick: .8, clear: 1.0 /* so high in the air and it passes under you */, damage: 46, knock: 3.4, open: [2.1, 1.8], cooldown: 17, first: 11, hand: 3.9, low: 1.25, stand: 6.8 /* he goes this near to the middle of the room first */, stride: 7, say: 'Run to him! Close to him the anchor can not reach you' },
  // SILVERWARE: it hangs in the air behind him, turns its points to you, and comes one by one. Where it will land shows a moment before
  silver: { count: [5, 7], up: .55, step: .05, first: 1.35, gap: .46, aim: .40, speed: 27, reach: .95, lead: .10, damage: 19, knock: .6, stuck: 1.6, cooldown: 21, start: 7, after: .5, fan: [4.1, 2.7, 2.6] /* how wide, how tall, how high */, size: 1.5, say: 'Knives and forks! Keep moving' },
  // LIGHTS OUT: he pinches out a candle from the table. Dark. His flames circle you, stop, and come
  dark: { pinch: 1.10, fall: .22, black: .955, circle: [1.15, .95], far: 7.6, speed: 11, still: .62, rush: 17, past: 3, runs: 2, wide: 1.9, damage: 52, knock: 2.4, open: 2.2, cooldown: 34, first: 9, flare: 1.7, wait: .30, say: 'Dark! Watch for his flames' },
  // THE THIRTY: ten in a row, three rows. Two chairs in every row stay empty: stand there
  thirty: { rows: [3.0, 5.7, 8.4], appear: 1.55, seats: 12, empty: 2, half: 16.8, speed: 12.5, wide: 1.22, deep: .8, damage: 42, knock: 1.6, size: 1.32, after: 1.3, cheer: 6.4 /* how far around him they stand when they drink to him */, say: 'His thirty guests! Stand where a place is empty' },
  // what he picks
  hug: { near: 3.6, limit: [6, 4.4] },
};
export const HEALTH = 1.42;          // instead of HEALTH in js/data/captainNear.js: he is busy longer than the old one, the fight should not be
export const LOOK = {
  candle: { flame: .92, wide: .52, halo: 2.5, shine: .085, color: { core: '#ffe9b0', warm: '#ffb040', edge: '#f2601c', glow: '#ffb45e', smoke: '#b9b2cc' }, melt: 1.0 /* seconds to run down to a puddle */, paint: { shade: [[0, .50], [.42, .68], [.60, .92], [1, 1]], gain: 1, glow: .20, rim: .10, edge: [.40, .06, .50], edgeColor: [.55, .40, .52], knee: .70, color: 1.08 } },
  ghost: { deep: '#084a70', body: '#1fb3c0', rim: '#a8fff0', eye: '#fff2b0', alpha: .84 },
  silver: { deep: '#15407e', body: '#8fe6ee', rim: '#ffffff', eye: '#ffffff', alpha: .97, solid: 1 },
  water: { deep: '#0f6d84', body: '#2cb3b8', top: '#eafff6', lace: '#fff6dc' },
  fire: { long: 3.7 /* how far around the trail reaches, in radians */, tall: 2.1, core: '#ffe79a', warm: '#ffab38', edge: '#ee4f16', smoke: '#5b4664' },
  mark: { danger: '#ff4a26', edge: '#ffd08a', ink: '#2a0f1c', safe: '#6fe6dc', safeEdge: '#ffffff', bed: .30 },
};
