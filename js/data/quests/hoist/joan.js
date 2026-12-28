// THE WOMAN ON THE DOCK. Somebody sets a place for the drowned every night, down on the harbor steps, the only part of Hoist that can't be hauled up.
// It plays as: hide after ten, keep still, watch. Then one decision. MORALITY (hidden): told = a little toward good, kept = dark, a good chunk (Dale is taken), moved = good.
import { at } from '../../land/hoist/shape.js';
const HIDE = at(-25, 27.6);
export const QUESTS = [{
  id: 'hoist.joan', name: 'A Place Set for Company', giver: 'ike', topic: 'You looked like you wanted to ask me something.', land: 'hoist', kind: 'side', level: 2, needs: { done: 'hoist.boat' }, tale: 'Every night somebody leaves supper on the harbor steps.',
  steps: {
    start: { note: 'Ike wants a word where nobody else can hear it.', at: 'ike', talk: 'hj.ask', next: 'hide', zone: 'hoist' },
    hide: { note: 'Get down on the quay, behind the barrels by the west stairs, and see who leaves the plate. After ten at night. (You can sit on a bench and wait.)', at: HIDE, near: 2.6, next: 'watch', zone: 'hoist', meanwhile: { ike: 'Not now. After ten. And don’t look at me like we’re talking about it.' } },
    watch: { note: 'Stay down behind the barrels until somebody comes.', when: { hour: [22.4, 4.5] }, next: 'see' },
    see: { note: 'It’s Joan, who mends the nets. She isn’t alone. Go talk to her.', at: 'joan', talk: 'hj.steps', zone: 'hoist' },
    tell: { note: 'Tell Ike who it was.', at: 'ike', talk: 'hj.told', zone: 'hoist', meanwhile: { joan: 'Go on, then. He’s waiting for you.' } },
  },
  end: {
    told: { memory: 'You told Ike about Joan. The steps are nailed shut, and so is her door.', pick: ['hoist.joan', 'told'], reward: { gold: 40, xp: 160 } },
    kept: { memory: 'You kept Joan’s secret. She still sets the table every night.', pick: ['hoist.joan', 'kept'], reward: { xp: 160 } },
    moved: { memory: 'You carried a table out to the far rocks with Joan. She rows there every evening, and nothing comes up the steps anymore.', pick: ['hoist.joan', 'moved'], reward: { xp: 200 } },
  },
}];
export const SCENES = [
  { id: 'hj.ask', lines: [
    { who: 'ike', text: 'Can I ask you something, and it stays right here? Somebody’s been leaving supper out on the harbor steps at night. A plate, a fork, a cup, everything where it goes. Like they’ve got company coming.' },
    { who: 'ike', text: 'You know what comes up out of that water. I can pull up the street, but I can’t pull up the harbor. The night they took Hank, they were already inside. I’ve been trying to figure out how for a week.' },
    { who: 'ike', text: 'If I stand down there, they’ll see me from the next island. You go. Get down behind the barrels by the west stairs, after ten, and see who it is. Don’t do anything. Just see.' }] },
  { id: 'hj.steps', lines: [
    { who: 'joan', text: 'You walk pretty loud for somebody who’s hiding.' },
    { who: 'joan', text: 'That’s Ray. We were married thirty-one years. He went out past the rocks last spring, and the boat came home by itself.' },
    { who: 'joan', text: 'He doesn’t talk. He doesn’t eat it, either. He stands there and he looks at the plate, and for a minute he gets this face like he’s trying to think of a word. So I come back the next night, in case he thinks of it.' },
    { who: 'joan', text: 'I know what he is. And I know the rest of them came up behind him the night they took Hank. That was my plate that did that. I’ve known it all week, and I still came down here.' }],
    choices: [{ text: 'Ike has to know about this.', do: { step: 'tell' }, counts: true }, { text: 'I won’t say anything.', to: 'hj.kept', counts: true }, { text: 'Then set the table farther out. Past the houses, on the rocks.', to: 'hj.moved', counts: true }] },
  { id: 'hj.told', lines: [
    { who: 'ike', text: 'Joan? No. …Aw, no. She made the curtains in my house.' },
    { who: 'ike', text: 'All right. I’ll nail the steps shut, and I’ll have somebody sit with her at night so she doesn’t go looking for another way down.' },
    { who: 'ike', text: 'She’s going to hate me for it. She’s going to hate you a little more. But nobody gets taken, so I can live with that.' },
    { who: 'ike', text: 'Go get some sleep. You did the right thing. I’m going to keep saying that until it sounds right.' }], choices: [{ text: '(Go.)', do: { end: 'told' } }] },
  { id: 'hj.kept', lines: [
    { who: 'joan', text: 'You won’t? …Well. Thank you. I had a whole speech ready.' },
    { who: 'joan', text: 'It’s only him that comes, most nights. It’s only ever been the one time. I’ll be careful. I’ll put out less.' }], choices: [{ text: '(Leave her with him.)', do: { end: 'kept' } }] },
  { id: 'hj.moved', lines: [
    { who: 'joan', text: 'Out there? That’s most of an hour in the rowboat, in the dark, with my back.' },
    { who: 'joan', text: 'He never was on time for supper in his life. I guess he can walk a little farther for it.' },
    { who: 'joan', text: 'You take that end of the table. It’s the one we had at the wedding, so if you drop it, you’re going in after it.' }], choices: [{ text: '(Pick up your end.)', do: { end: 'moved' } }] },
];
export const HIDING = HIDE;
