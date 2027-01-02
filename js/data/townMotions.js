// MIXAMO MOTIONS IN TOWN (switch `townMotions`): which body has a file of moves, and who does what where. Pure data. Code: js/packs/motions.js, js/town/seating.js, js/town/errands.js. Notes: docs/MOTIONS.md.
export const MOTION_FOLDER = 'assets/films/motions/';
export const MOTION_BODIES = { townsman2: 'townsman', townswoman: 'townswoman', wendell: 'wendell' };          // body (js/data/packPeople.js): file
export const SEAT = .5;          // how high the seat of SitDown, SitIdle and StandUp is in those files (meters, `seat` in tools/films/motions_people.json). Other seats: js/town/seating.js
// The townswoman's hands were fitted to a skirt. Without one they would hover over her legs: her arms come down that much (degrees)
export const BARE_LAP = { townswoman: { piece: 'skirt', down: 7.5 } };

// ---------- shops: what somebody takes out of a box beside them (js/town/errands.js). All with the one clip PickUp ----------
// who, place = only while they stand there   side: 1 = the box is on their left, -1 = on their right (he turns that way)   box, item: pieces of the free packs (js/packs/village.js) or 'food:<piece>' (js/packs/furniture.js), 'fish' = one out of the fish crate
// tips = a flat thing hangs upright from his hand once it is off the ground, its middle that much lower (meters)
// size = how big the thing is, hang = meters from the hand down to where it stands   top = how high a free counter in front of them is (meters above the floor): it is laid there, and put away later. Without `top` they only look it over and put it back
export const WARES = {
  hoist: [
    { who: 'nora', place: 'stallBread', side: 1, item: 'food:loaf', size: .8, hang: .12 },
    { who: 'ruth', place: 'stallThings', side: -1, item: 'bucket', size: .62, hang: .18, alone: true /* no box: it stands on the ground */ },
    { who: 'stan', place: 'stallFish', side: 1, item: 'fish', size: .62, hang: .07 },
    { who: 'marge', place: 'counter', side: 1, item: 'food:cheese', size: .8, hang: .1, top: 1.1 },
  ],
  newBellwake: [          // out on Halfstorm: Gus looks over the rope he ties around his logs, Bev a bucket of grain
    { who: 'gus', place: 'forest', side: 1, item: 'rope_coil', size: .8, hang: .05, tips: .2, alone: true },
    { who: 'bev', place: 'millDoor', side: -1, item: 'bucket', size: .62, hang: .18, alone: true },
  ],
};
// the clip, in seconds: he bends down until `grab`, has it in his hand from `lift` on (the same height on the way up), holds it up at `high`. Where his hand is then, from his feet (meters, size 1): x = his left, z = ahead
export const PICK = { clip: 'PickUp', grab: 1.22, lift: 2.43, high: 5.6, at: [.05, .2, .51], wait: [14, 30], pace: 1.25 };

// ---------- getting up for a moment: from which seat, to which place, how many seconds there. So people sit down and get up where one sees it, and not only when their day says so ----------
export const DETOURS = {
  hoist: { wait: [22, 45], near: 20, ways: [
    { from: 'long1', to: 'barAsk', stay: 7 }, { from: 'long4', to: 'barAsk', stay: 7 }, { from: 'long6', to: 'barAsk', stay: 7 }, { from: 'long2', to: 'hearthWarm', stay: 9 }, { from: 'long5', to: 'hearthWarm', stay: 8 }, { from: 'roundA', to: 'barAsk', stay: 8 },
    { from: 'benchSea', to: 'lookSea', stay: 8 }, { from: 'benchWest', to: 'lookWest', stay: 8 }, { from: 'benchMarket', to: 'lookMarket', stay: 8 }, { from: 'benchMarketB', to: 'lookMarket', stay: 8 }, { from: 'benchEast', to: 'lookEast', stay: 8 }, { from: 'benchTop', to: 'lookTop', stay: 9 }] },
};

// ---------- the helpers on the gate of Hoist (js/land/newvale/raid/village.js): who chats with whom while nothing is going on, how long one of them talks (seconds), how far they turn to each other, and how close Nolan has to be until they look at him instead ----------
export const GATE_CHAT = { pairs: [['ike', 'patty'], ['arlo', 'tess']], turn: [2.6, 5.2], pause: [.5, 2.2], lean: .75, near: 13 };
