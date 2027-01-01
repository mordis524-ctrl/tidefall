// MEMORIES TO FIND (switch `memories`, docs/MEMORIES.md): what makes souls stronger on the soul board. Every word, place and number. Code: js/memories/. Pure, imports nothing.
// RULE (the owner, Dec 31): nobody gets one before he has really used a soul's powers, and nobody gets strong fast. 3 in the demo, all in the Drowned Keep. 6 in the whole first set of islands (the other 3: Dandledown and crystal caves, not placed yet).
// id = in the save, never change it. land = the map it belongs to (ZONE.map.id). room = it comes when that room is done. boss = it rises out of him where he fell; otherwise it hangs at `at`, meters from the middle of the room
// look = who one sees in it: 0 a woman with long hair, 1 a man with a beard, 2 an old woman with her hair up
export const MEMORIES = [
  { id: 'keep.captain', land: 'newKeep', room: 'table', boss: true, at: [0, -2], look: 1 },
  { id: 'keep.altar', land: 'newKeep', room: 'crypt', at: [0, .6], look: 0 },
  { id: 'keep.tollkeeper', land: 'newKeep', room: 'end', boss: true, at: [0, 2], look: 2 },
];
// high = how high it hangs, size = half its height, reach = from how close he takes it, all in meters
export const DROP = { high: 1.75, size: .8, reach: 1.5, seen: 34, hear: 9, every: 2.6 };
// seconds: after a boss's last scene / rises / the person stands there / flies into him / the words stay
export const TIMES = { wait: 1.1, rise: 1.7, open: 1.35, fly: .5, words: 3.4, pop: 1.5 };
// a boss's memory can't be lost: whoever walks this far from it has it come after him (meters, meters a second)
export const FOLLOW = { from: 26, speed: 15 };
export const WORDS = {
  found: 'Memory found', have: n => n === 1 ? 'You have 1 memory.' : `You have ${n} memories.`,
  title: 'Memories', open: 'Open Souls', later: 'Later', ok: 'Got it',
  with: name => `This is a memory from someone who died. Give it to ${name}, and one of ${name}’s powers gets stronger. You pick which one on the Souls page.`,
  alone: 'This is a memory from someone who died. Once a soul joins you, you can use it to make one of that soul’s powers stronger.',
};
