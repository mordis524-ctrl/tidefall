// THE MILL'S SAIL. Bev never lets the mill stop, because her son up at the castle can see it turning. He can't. He hasn't been able to see it since the storm.
// It plays as: carry words between two people who can't meet, and decide what they get to know. (True in the land, too: from where Curt stands a shoulder of rock hides the mill.)
// MORALITY (hidden): lie = none, a kindness that isn't true. truth = a little toward good. taken = dark, a good chunk.
const CLOTH = [-80.2, 67.4];
export const QUESTS = [{
  id: 'hoist.mill', name: 'She Doesn’t Let It Stop', giver: 'arlo', topic: 'What about the sail?', land: 'newBellwake', kind: 'side', level: 3, needs: { done: 'hoist.boat' }, tale: 'The mill on Halfstorm turns all night, even when it’s empty.',
  steps: {
    start: { note: 'Arlo can’t get the sailcloth by himself.', at: 'arlo', talk: 'hm.ask', next: 'bev', zone: 'hoist' },
    bev: { note: 'Talk to Bev at Saffron Mill, out on Halfstorm, west of the meadow.', at: 'bev', talk: 'hm.bev', next: 'curt', zone: 'newBellwake', meanwhile: { arlo: 'Did she shut the window on your hand, too?' } },
    curt: { note: 'Bev’s son Curt is a guard. He’s at the bottom of the castle road, by the fallen rocks. You don’t have to go up to the gate.', at: 'curt', talk: 'hm.curt', next: 'back', zone: 'newBellwake', meanwhile: { bev: 'Take a good look at him, so you can tell me if he’s been eating.' } },
    back: { note: 'Bev is waiting to hear about Curt.', at: 'bev', talk: 'hm.back', zone: 'newBellwake', meanwhile: { curt: 'Just tell her I look at it every day, okay?' } },
    take: { note: 'Bev has gone up on the roof to grease the wheel. The cloth is rolled up beside the storehouse door.', at: CLOTH, near: 2.6, next: 'taken', zone: 'newBellwake' },
  },
  end: {
    lie: { memory: 'You told Bev that Curt looks at the mill every day. It’s still turning. Arlo is sewing your sail out of flour sacks.', pick: ['hoist.mill', 'lie'], reward: { xp: 200 }, fact: 'hoist.sail' },
    truth: { memory: 'You told Bev the truth. The mill has stopped, and she walked up the castle road to give her son his sweater.', pick: ['hoist.mill', 'truth'], reward: { xp: 200 }, fact: 'hoist.sail' },
    taken: { memory: 'You took the cloth while Bev was up on the roof. Two days later the mill tore its last sail and stopped.', pick: ['hoist.mill', 'taken'], reward: { xp: 120 }, fact: 'hoist.sail' },
  },
}];
export const SCENES = [
  { id: 'hm.ask', lines: [
    { who: 'arlo', text: 'Bev’s got a big roll of sailcloth up at Saffron Mill, and it’s just what we need for the boat. I went up there and asked her for some, and she shut the window on my hand.' },
    { who: 'arlo', text: 'I might’ve made her mad. That mill runs all night, even when there’s no grain in it, and I told her she’s going to break it. Would you go talk to her? I think you’d do better than I did.' } ] },
  { id: 'hm.bev', lines: [
    { who: 'bev', text: 'Arlo sent you, didn’t he? Tell him I’m sorry about his hand, but he can’t have the cloth. The wind keeps tearing my sails, and that roll is all I’ve got left to fix them with.' },
    { who: 'bev', text: 'I know he thinks I’m crazy for running it all night. But my son Curt’s a guard up at the castle. They shut the gate with him still outside, and he won’t leave his post.' },
    { who: 'bev', text: 'He can see the mill from up there. So I keep it turning, and that way he knows his mother’s all right.' },
    { who: 'bev', text: 'I’d go see him myself, but my knees won’t make it up that hill. Would you check on him for me? And tell him I’ve still got his blue sweater, if he’s cold.' } ] },
  { id: 'hm.curt', lines: [
    { who: 'curt', text: 'You’re not going up to the castle, are you? It’s shut, and there’s something scary asleep in front of the gate.', when: { not: { won: 'orren' } } },
    { who: 'curt', text: 'Wait, my mom sent you? How is she? She forgets to eat when she’s worried, and she’d never tell you that.' },
    { who: 'curt', text: 'I can’t see the mill from here. Part of that ridge came down in the storm, and it’s been in the way ever since. I didn’t know she was still running it at night.' },
    { who: 'curt', text: 'She has to climb up on the roof to fix those sails. She’s been doing that for me this whole time? Look, don’t tell her I can’t see it. Just say I look at it every day. Please.' } ] },
  { id: 'hm.back', lines: [
    { who: 'bev', text: 'You saw him? How did he look? I bet he’s not eating. Did he say anything about the mill?' } ],
    choices: [{ text: 'He looks at it every day.', to: 'hm.lie', counts: true }, { text: 'He can’t see it from up there. Not since the storm.', to: 'hm.truth', counts: true }, { text: '(Say he’s fine, and wait until she’s back up on the roof. The cloth is right there.)', do: { step: 'take' }, counts: true }] },
  { id: 'hm.lie', lines: [
    { who: 'bev', text: 'Every day? I knew it. I told Nora he’d be looking, and she just gave me that face.' },
    { who: 'bev', text: 'Well, I’d better get back up there, then. I’ve got to keep the cloth, but tell Arlo he can have my old flour sacks. They’re strong, and he can sew them together for your sail.' } ], choices: [{ text: '(Let her get back to it.)', do: { end: 'lie' } }] },
  { id: 'hm.truth', lines: [
    { who: 'bev', text: 'He can’t see it? But I’ve been up on that roof in the rain. I went up there in the hail, with a rope around my waist. Why didn’t he send somebody down to tell me?' },
    { who: 'bev', text: 'Go ahead and take the cloth. I don’t need it now. I’m going up there to see him, and I don’t care if it takes me all day. Would you help me find my good shoes?' } ], choices: [{ text: '(Help her find her good shoes.)', do: { end: 'truth' } }] },
];
export { CLOTH };
