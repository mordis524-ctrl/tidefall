// GLIMMERHOLLOW, Bellwake's first cave (?play&zone=hollowCave, switch `hollowCave`): five short rooms and one rule, the dark.
// Plan: "Bellwake's first cave" in docs/research/13-great-dungeons.md. How a map file works: js/data/dungeons/drownedKeep.js.
// Rules of these rooms: js/runs/hollowRooms.js. Moving parts: js/runs/hollowLooks.js. Light: js/hollow/light.js. Still parts: js/kit/hollowKit.js.
// x = right, z = toward the camera.
const small = { nibbler: 1 };

export const HOLLOW_MAP = {
  id: 'hollowCave', name: 'Glimmerhollow', gates: 'hollow', pathWidth: 5, rules: 'hollow', look: 'hollow',
  places: [
    { id: 'dawn', name: 'Last Daylight', type: 'calm', at: [0, 52], r: [9.5, 8], y: .35, lump: .05, level: 1, start: [0, 4.6], yaw: Math.PI, crystals: [{ at: [-1.6, -2.4], hue: 'pink' }] },
    { id: 'small', name: 'Small Lights', type: 'fight', at: [-27, 46], r: [11.5, 10], y: .1, lump: .04, level: 1, lock: true, crystals: [{ at: [5, -3.6], hue: 'pink' }, { at: [-5.2, -4], hue: 'blue' }, { at: [-.4, 4.6], hue: 'violet' }],
      waves: [[{ count: 5, mix: small }, { count: 6, mix: small, elites: 1, eliteMix: small }], [{ count: 4, mix: small }, { count: 7, mix: small, elites: 1, eliteMix: small }]] },
    { id: 'crab', name: 'The Lantern Crab', type: 'mini', at: [-28, 14], r: [12, 11], y: -.1, lump: .03, level: 2, lock: true, boss: true, posts: [[-6, -3.4], [6, -3.4], [-6, 4.4], [6, 4.4]] },
    { id: 'bend', name: 'The Bending Room', type: 'strange', at: [2, 12], r: [11.5, 9.5], y: .2, lump: .03, level: 2, chest: [-8.2, -3.6], loot: { gold: [50, 80], coins: 9, stones: 1, potions: 2 } },
    { id: 'end', name: 'Glimmergut', type: 'boss', at: [2, -21], r: [15, 14.5], y: -.3, lump: .02, level: 3, closed: true },
    // the secret room (always last: it is not on the map)
    { id: 'nook', name: 'Where No Light Lands', type: 'treasure', at: [-47.5, 46], r: [4.8, 4.4], y: .1, lump: .05, level: 1, secret: true, parent: 'small', chest: [-1.4, -1.2], loot: { gold: [50, 70], coins: 8, stones: 2, potions: 1 } },
  ],
  paths: [
    { id: 'hush', from: 'dawn', to: 'small', pts: [[-6, 52], [-19, 48]] },
    { id: 'drip', from: 'small', to: 'crab', pts: [[-27, 40], [-28, 21]], gate: .3, opens: 'small' },
    { id: 'bright', from: 'crab', to: 'bend', pts: [[-20, 14], [-6, 13]], gate: .4, opens: 'crab' },
    { id: 'final', from: 'bend', to: 'end', pts: [[2, 6], [2, -14]], w: 6.4, gate: .46, opens: 'final' },
    // the gap back to daylight: the light opens it for good
    { id: 'gap', from: 'bend', to: 'dawn', pts: [[8, 17], [8.6, 32], [3, 47]], w: 4.4, gate: .12, opens: 'light', keep: true },
    { id: 'unlit', from: 'small', to: 'nook', pts: [[-34, 46], [-45, 46]], w: 3.8, gate: .4, opens: 'unlit', secret: true },
  ],
  // behind the last door. half = how far from the middle his fight goes
  last: { room: 'end', boss: 'glimmergut', at: [0, -5], half: 13 },

  // ---------- the dark ----------
  // glow = the light around a hero. lit = the light of a crystal that was hit: radius on the floor in meters. edge = share of it that counts as light for what lives here
  light: { glow: 4.2, lit: 7.4, edge: .74, small: 1.6 },
  // Nibblers eat light and can't bear it: in the light they turn and run, and with every crystal lit they only cower
  nibblers: { flee: 1.5, cower: 1.6, hurt: 1.6 },
  chew: { every: [5, 9], stops: 9 },          // somebody is chewing, very politely. After the crab: nothing for so many seconds
  // the one teal eye: where it looks out from. near = it shuts when you come this close
  eyes: [{ room: 'dawn', at: [-20.5, -10.5], near: 13, size: .8 }, { room: 'small', at: [-19.4, .2], near: 11.5, size: 1 }, { room: 'bend', at: [15.8, -11], near: 10, size: 1.25 }],
  // the beam of the Bending Room. It leaves `from` and goes out of every crystal the way that crystal points; a hit turns it to its next stop.
  // stops: other crystals, 'lens' (over the door), 'sleeper' (the small thing asleep), or a spot on the wall
  beam: {
    from: [10.6, 3.6], first: 'a', lens: [0, -8.6], sleeper: [9, -5], holds: 1.1, wakes: 1, helps: 80,
    crystals: { a: { at: [3.6, 3.2], stops: [[2.4, 9], 'b', 'd'], hue: 'pink' }, b: { at: [4.2, -4], stops: [[10.6, -.6], 'c', 'sleeper'], hue: 'violet' }, c: { at: [-4.6, -4.4], stops: [[-10.8, -1], 'lens', 'b'], hue: 'blue' }, d: { at: [-5.4, 3.4], stops: [[-6, 9], 'c', 'b'], hue: 'pink' } },
  },

  // ---------- words ----------
  say: {
    shut: 'No handle, and no keyhole. Only a cold lens above it.', far: 'Solid rock from this side. Light would find a way through.',
    first: 'It lights up. Somebody bit a piece out of it.', drip: 'They gave up. The way is open.', bright: 'His lantern is out. It is darker than before.',
    beam: 'One beam, four crystals. Hit one, and it points somewhere else.', final: 'The lens drinks the light. Something behind the door stops chewing.', gap: 'The light found a gap. That is daylight.',
    unlit: 'Your hand goes right through. This is not a wall.', wake: 'You woke it up. It does not seem to mind.', wakeOwned: 'It blinks, pats your boot and goes back to sleep.', dark: 'It is dark in here. Hit a crystal.',
    secret: 'A secret place!', fell: 'Back to the door of this room. What you lit stays lit.', home: 'The door stays shut. The way home is open.',
  },
};
