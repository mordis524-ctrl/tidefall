// THE WOODCUTTER. Planks for the boat. The easy trees stand in a ring around Mistralune's clearing. The storm threw three others down, somewhere in the forest: the third way.
// It plays as: look for three things nobody shows you the way to, and find out what else is lying in the grass there. MORALITY (hidden): cut = dark. storm = none. gone = a little good. share = dark, a good chunk.
export const LOGS = [{ at: [171, 71], turn: .5 }, { at: [190, 31], turn: 1.9 }, { at: [213, 79], turn: 2.7 }], TRAP = [187.4, 33.6];
// the storm's three trees are solid from the roots to the cut, as long as they lie there: `lie.gone` = hauled away. In the log's own meters: [middle, long, thick, high]
export const lie = { gone: false }, LOGPARTS = [[.05, 9.1, 1.24, 1.05], [-5.2, 1.7, 1.9, 1.2]];
export const logBoxes = ground => LOGS.flatMap(({ at: [x, z], turn }) => LOGPARTS.map(([u, w, d, top]) => ({ kind: 'box', x: x + u * Math.cos(turn), z: z - u * Math.sin(turn), w, d, yaw: turn, top: ground(x, z) + top, open: true /* not in the baked grid: H.block shuts it */, slim: true, log: lie })));
export const QUESTS = [{
  id: 'hoist.wood', name: 'Good Straight Wood', giver: 'gus', land: 'newBellwake', kind: 'side', level: 3, needs: { done: 'hoist.boat' }, tale: 'Gus knows where the best trees are. He knows a lot about that forest.',
  steps: {
    start: { note: 'Gus cuts wood at the edge of the forest, in the east of Halfstorm.', at: 'gus', talk: 'hd.ask', zone: 'newBellwake' },
    logs: { note: 'Three trees came down in the storm, somewhere in the forest. Find them and tie a rope around each one.', when: { counted: ['stormlog', 3] }, next: 'back', meanwhile: { gus: 'Still looking? The ring’s still standing. I’m just saying.' } },
    back: { note: 'All three are roped. Tell Gus.', at: 'gus', talk: 'hd.back', zone: 'newBellwake' },
  },
  end: {
    cut: { memory: 'Gus cut the ring of old trees around the clearing. It’s beautiful wood.', pick: ['hoist.wood', 'cut'], reward: { xp: 120 }, fact: 'hoist.planks' },
    storm: { memory: 'You found the three trees the storm had already taken. Half of Hoist helped haul them in.', pick: ['hoist.wood', 'storm'], reward: { gold: 30, xp: 220 }, fact: 'hoist.planks' },
    gone: { memory: 'You found the storm trees, and you found the traps. Gus packed up and left the same day.', pick: ['hoist.wood', 'gone'], reward: { xp: 240 }, fact: 'hoist.planks' },
    share: { memory: 'You found the storm trees, and you found the traps. Gus pays you a part of what the silver hair brings in.', pick: ['hoist.wood', 'share'], reward: { gold: 150, xp: 120 }, fact: 'hoist.planks' },
  },
}];
export const SCENES = [
  { id: 'hd.ask', lines: [
    // the owner's own pass over this scene (Dec 28, night), sentence by sentence. Gus sounds sorry and is lying: he traps Mistralune
    { who: 'gus', when: { not: { met: ['gus', 1] } }, text: 'Hey there. You’re the one from the beach, right? I’m Gus, I cut wood for the village. Arlo sent word that you need planks, and I’ve already got your trees picked out.' },
    { who: 'gus', when: { met: ['gus', 1] }, text: 'Hey there. You’re the one from the beach, right? Arlo sent word that you need planks, and I’ve already got your trees picked out.' },
    { who: 'gus', text: 'There’s a ring of big old trees around the clearing up the hill, and I need to cut them down. It’s the best wood on the island, and I can’t keep working without it.' },
    { who: 'gus', text: 'The only problem is Mistralune. He’s that giant animal with the moon on his head, and that clearing is his home. The old folks say if I cut those trees down, he’ll leave and never come back.' },
    { who: 'gus', text: 'I feel terrible about it, but I’ve got to make a living. You’d be helping me out, and you’d get your planks, too.' },
    { who: 'gus', text: 'I guess there’s some wood the storm knocked down, too. But it’s scattered all over the forest, and you’d have to go find it yourself.' },
    { who: 'gus', text: 'And watch the logs on the ground in there. Some of them are lizards, and they bite.' }],
    choices: [{ text: 'Cut the ring.', to: 'hd.cut', counts: true }, { text: 'I’ll find the ones that fell.', do: { step: 'logs' } }, { text: 'Let me think about it.', do: { stay: true } }] },
  { id: 'hd.cut', lines: [
    { who: 'gus', text: 'See, that’s what I like. No speech. I’ll have it down at the yard by tomorrow, and you’ll have the best-looking boat on this side of the water.' }], choices: [{ text: '(Shake on it.)', do: { end: 'cut' } }] },
  { id: 'hd.back', lines: [
    { who: 'gus', text: 'All three? Huh. I had money on you giving up after two.' },
    { who: 'gus', text: 'Fine. I’ll get Clyde and some rope, and we’ll have them in the yard by dark.' }],
    choices: [{ text: 'I also found a trap. It had silver hair in it.', when: { done: 'hoist.trap' }, to: 'hd.trap', hide: true, counts: true }, { text: 'Thanks, Gus.', do: { end: 'storm' } }] },
  { id: 'hd.trap', lines: [
    { who: 'gus', text: '…You were looking for logs.' },
    { who: 'gus', text: 'There’s a man across the water who pays for that hair. One good handful is a month of chopping wood. He always pulls loose. It’s not like I’m hurting him. Not much.' }],
    choices: [{ text: 'Pack up and get off this island.', to: 'hd.gone', counts: true }, { text: 'I want half.', to: 'hd.share', counts: true }] },
  { id: 'hd.gone', lines: [
    { who: 'gus', text: 'Or what? …No, I saw what you did on that beach. Okay. Okay! I’m going.' },
    { who: 'gus', text: 'There’s nine more traps. I’ll pull them on the way out. You can count them if you don’t believe me. I wouldn’t believe me.' }], choices: [{ text: '(Watch him pack.)', do: { end: 'gone' } }] },
  { id: 'hd.share', lines: [
    { who: 'gus', text: 'Ha! And here I was about to feel bad.' },
    { who: 'gus', text: 'Here’s for what’s already been sold. Next time you come by, there’ll be more. And you never saw any traps.' }], choices: [{ text: '(Take the money.)', do: { end: 'share' } }] },
];
