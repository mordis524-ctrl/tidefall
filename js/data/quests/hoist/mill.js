// THE MILL'S SAIL. Bev never lets the mill stop, because her son up at the castle can see it turning. He can't. He hasn't been able to see it since the storm.
// It plays as: carry words between two people who can't meet, and decide what they get to know. (True in the land, too: from where Curt stands a shoulder of rock hides the mill.)
// MORALITY (hidden): lie = none, a kindness that isn't true. truth = a little toward good. taken = dark, a good chunk.
const CLOTH = [-80.2, 67.4];
export const QUESTS = [{
  id: 'hoist.mill', name: 'She Doesn’t Let It Stop', giver: 'arlo', topic: 'What about the sail?', land: 'newBellwake', kind: 'side', level: 3, needs: { done: 'hoist.boat' }, tale: 'The mill on Halfstorm turns all night, even when it’s empty.',
  steps: {
    start: { note: 'Arlo can’t get the sailcloth by himself.', at: 'arlo', talk: 'hm.ask', next: 'bev', zone: 'hoist' },
    bev: { note: 'Talk to Bev at Saffron Mill, out on Halfstorm, west of the meadow.', at: 'bev', talk: 'hm.bev', next: 'curt', zone: 'newBellwake', meanwhile: { arlo: 'Did she shut the window on your hand, too?' } },
    curt: { note: 'Bev’s son Curt is a guard. He’s outside the castle gate, at the top of the road.', at: 'curt', talk: 'hm.curt', next: 'back', zone: 'newBellwake', meanwhile: { bev: 'Go on up. And look at how thin he is, so you can tell me.' } },
    back: { note: 'Bev is waiting to hear about Curt.', at: 'bev', talk: 'hm.back', zone: 'newBellwake', meanwhile: { curt: 'Every day. You tell her every day.' } },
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
    { who: 'arlo', text: 'So Bev has this big roll of cloth up at Saffron Mill. Real sailcloth. It’s for the mill, but it’s the same stuff. I went up and asked her for it, and she shut the window on my hand.' },
    { who: 'arlo', text: 'She doesn’t let that mill stop. It runs all night. It runs when there’s nothing in it. I told her it’s going to shake itself to pieces, and that’s when the window came down.' },
    { who: 'arlo', text: 'I’m not good at asking people for things. You beat up a beach. Maybe start by just talking to her, though.' }] },
  { id: 'hm.bev', lines: [
    { who: 'bev', text: 'If you’re here for flour, it’s by the door. If you’re here for the cloth, it’s rotten. Ask anybody. It’s rotten and it’s not for sale.' },
    { who: 'bev', text: 'All right, it’s not rotten. It’s about my boy. He’s a guard at the castle.' },
    { who: 'bev', text: 'The night they shut those gates, they shut them with half the guards still outside, and he won’t come down, because somebody told him to stay at his post and then never told him to stop.' },
    { who: 'bev', text: 'I can’t get up that road on these knees. But you can see the mill from up there. So as long as it’s turning, he knows I’m up, and I’m all right. That’s the whole reason.' },
    { who: 'bev', text: 'It goes through a sail a month, so no, I can’t spare any.' },
    { who: 'bev', text: 'You’ve got good knees. Go look at him for me. Tell him I’ve still got his blue sweater.' }] },
  { id: 'hm.curt', lines: [
    { who: 'curt', text: 'It’s shut. You can knock if you want to. We’ve all knocked.' },
    { who: 'curt', text: 'You came from the mill? How is she? Is she eating? She forgets to eat when she’s worried, and then she says she’s not worried.' },
    { who: 'curt', text: 'Okay, listen. You can’t see the mill from here. You used to. Then the storm hit, and half that ridge came down and stuck where it stuck, and now I’ve got a really good view of a rock. I haven’t seen it turn in months.' },
    { who: 'curt', text: 'Tell her I look every day. Please. She gets up on that roof in the rain to keep it going. If she finds out it was for nothing, I don’t know what that does to her.' }] },
  { id: 'hm.back', lines: [
    { who: 'bev', text: 'You saw him? Is he thin? He’s thin, isn’t he. What did he say about the mill?' }],
    choices: [{ text: 'He looks at it every day.', to: 'hm.lie', counts: true }, { text: 'He can’t see it from up there. Not since the storm.', to: 'hm.truth', counts: true }, { text: '(Say he’s fine, and wait until she’s back up on the roof. The cloth is right there.)', do: { step: 'take' }, counts: true }] },
  { id: 'hm.lie', lines: [
    { who: 'bev', text: 'Every day. I knew it. I told Nora, I said, he’s up there and he looks.' },
    { who: 'bev', text: 'Well, then I’d better get back to it. The top bearing’s been squeaking, and I don’t want him to hear that. You tell Arlo I’m sorry about his hand. And I’m sorry about the cloth. You understand.' }], choices: [{ text: '(Let her get back to it.)', do: { end: 'lie' } }] },
  { id: 'hm.truth', lines: [
    { who: 'bev', text: 'Since the storm.' },
    { who: 'bev', text: 'I was up on that roof in the hail. I had a rope around my waist and a hammer in my teeth.' },
    { who: 'bev', text: 'You know what? Take the cloth. Take all of it. I’m going to sit down. And then I’m going to walk up that road if it takes me two days, and he’s going to put on that sweater in front of all of his friends.' }], choices: [{ text: '(Help her find her good shoes.)', do: { end: 'truth' } }] },
];
export { CLOTH };
