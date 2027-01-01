// THE NEW MINNOW (switch `newMinnow`, on): her body, her colors, her bracelet. Code: js/looks/minnowBody.js. How she was made: docs/MINNOW.md. No story here, this project is public.
// What changes about the model `minnow` in js/models.js. sway = her clips move her hips themselves. longCloth = skirt, hair and bow (js/data/longCloth.js), face = eyes, lids, brows, mouth (js/data/faces.js)
export const MINNOW_BODY = { url: 'assets/models/minnow2.glb', height: 1.70, sway: true, longCloth: 'minnow', face: 'minnow' };
// Her colors. null = as she is painted. Any '#rrggbb'. hair = hair and brows, edge = the darker rims at her neck and hem
export const MINNOW_COLORS = { hair: null, eyes: null, dress: null, ribbon: null, edge: null };
export const MINNOW_BRACELET = true;          // the shells on her left wrist: a piece of its own (the mesh `bracelet`), false = she doesn't wear it
// Her clips. loop, then = what comes after it by itself, walks = meters a second at which her feet don't slide. asleep = her eyes are shut, talk = her mouth moves
export const MINNOW_MOVES = {
  stand: { clip: 'idle', loop: true }, walk: { clip: 'walk', loop: true, walks: .88 }, run: { clip: 'run', loop: true, walks: 4.38 }, talk: { clip: 'talk', loop: true, talk: true }, wave: { clip: 'wave', then: 'stand', mood: 'happy' },
  sitDown: { clip: 'sitdown', then: 'sit' }, sit: { clip: 'sitidle', loop: true }, standUp: { clip: 'standup', then: 'stand' }, sleep: { clip: 'sleep', loop: true, asleep: true },
  // the Mixamo motions she didn't have (Sleep and GetUp: day one has them in a file of its own) (Jan 1, 2027, docs/MOTIONS.md): a file of their own, fetched the first time one of them is wanted. `await her.more()` behind the loading screen fetches it before
  kneelDown: { clip: 'KneelDown', more: true, then: 'kneel' }, kneel: { clip: 'KneelIdle', more: true, loop: true }, pickUp: { clip: 'PickUp', more: true }, terrified: { clip: 'Terrified', more: true, mood: 'surprised' }, walkBack: { clip: 'WalkBack', more: true, loop: true, walks: .93 },
};
export const MINNOW_MORE = 'assets/films/motions/minnow_more.glb';          // minnow.glb beside it belongs to day one (Sleep, GetUp)
export const MINNOW_SEAT = .37;          // how high the seat is that her sitting was made for (meters)
