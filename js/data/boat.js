// WENDELL'S BOAT: where it lies, where it goes, and what he says (js/island/boatTrip.js). The owner decided: one boat, one boatman. Players
// never read "ferry". He shows in Bellwake only for somebody who came by boat, or with &boat=1 on a link, until the story opens the island.
// berth = middle x, z, turn, height of the water, share of the swell; step = where you stand to talk; seat = where you stand on board, from
// the boat's middle; away = how it leaves: meters to the side, meters toward the camera, and the turn (his bow points toward the camera), over `sail` seconds.
import { NEW } from './newLooks.js';
export const BOAT = {
  hop: .6, sail: 2.6, near: .75,
  startIsland: { to: 'bellwake', step: [17.55, 23.6], arrive: [16.9, 22.6], seat: [-.12, .20, -1.02], away: [2.8, 9.4, .5], sail: 2.9 },
  bellwake: { to: 'startIsland', berth: { x: -7.4, z: 104.2, yaw: .42, water: 0, swell: .35 }, step: [-3.3, 103.1], seat: [-.12, .20, -1.02], away: [.9, 2.3, .15], sail: 1.5 },
};
// The first ride, then every other one. {name} = the hero.
export const WENDELL = {
  name: 'Wendell', color: '#3d5f8f', voice: 'wendell',
  startIsland: {
    first: ['You’re up. Good. I was running out of things to say to the fish.', 'There’s a place across the water called Bellwake Vale. More flowers than anybody knows what to do with. Want a ride?'],
    again: ['Back to the Vale? Hop in. Watch the wet spot.'],
    yes: 'Take me to Bellwake Vale.', no: 'Not yet.', wait: 'Take your time. I’ve got a line in the water.',
  },
  bellwake: {
    first: ['There you are. You’ve got petals in your hair. Everybody does.', 'Ready to head home?'],
    again: ['Ready to head home?'],
    yes: 'Take me to the island.', no: 'I’ll stay a while.', wait: 'Good. It’d be a shame to waste the weather.',
  },
};
// Is he here? The island always has him. Elsewhere only after a ride. Plain rules, no page needed.
const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const byBoat = P.get('boat') === '1';
export const boatHere = zone => zone === 'startIsland' || (zone === 'bellwake' && byBoat);
export const boatInLink = (from, to) => byBoat || from === 'startIsland' || to === 'startIsland';
// DEMO (?demo): the beach comes first, then Applebell, where the story starts. He doesn't go back: the island is only the beginning there.
if (NEW.demo) {
  BOAT.startIsland.to = 'applebellGreen';
  Object.assign(WENDELL.startIsland, {
    first: ['You’re up. Good. I was running out of things to say to the fish.', 'There’s a village across the water called Applebell Green. Nice people. They had some trouble last night. Want a ride?'],
    again: ['Back to Applebell? Hop in. Watch the wet spot.'], yes: 'Take me to Applebell Green.',
  });
}
