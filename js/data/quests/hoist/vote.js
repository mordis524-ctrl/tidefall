// THE VOTE NOBODY WANTS TO WIN. Vern and Doreen are both running for keeper of the book, and each one secretly campaigns for the other. Whoever keeps the book decides who goes without in a bad winter.
// It plays as: listen to everybody, then you are the one who breaks the tie. Whoever gets it still has it when you come back. MORALITY (hidden): none. There is no right answer here, only a different town.
export const QUESTS = [{
  id: 'hoist.vote', name: 'Please Don’t Vote for Me', giver: 'vern', land: 'hoist', kind: 'side', level: 2, needs: { done: 'hoist.boat' }, tale: 'Two people are running for the job. Both of them are praying to lose.',
  steps: {
    start: { note: 'Vern keeps looking over his shoulder.', at: 'vern', talk: 'hv.vern', next: 'askDoreen', zone: 'hoist' },
    askDoreen: { note: 'Vern wants everybody to vote for Doreen. Doreen is usually at the rope stall.', at: 'doreen', talk: 'hv.doreen', next: 'nora', zone: 'hoist', meanwhile: { vern: 'Tell them how good she is with numbers. She’s SO good with numbers.' } },
    nora: { note: 'Ask around. Nora sells bread at the market.', at: 'nora', talk: 'hv.nora', next: 'clyde', zone: 'hoist' },
    clyde: { note: 'Ask Clyde, who carries things down on the quay.', at: 'clyde', talk: 'hv.clyde', next: 'askRuth', zone: 'hoist' },
    askRuth: { note: 'Ask Ruth at the rope stall.', at: 'ruth', talk: 'hv.ruth', next: 'jar', zone: 'hoist' },
    jar: { note: 'The votes are in a jar on Patty’s bar. Go see how it came out.', at: 'patty', talk: 'hv.jar', zone: 'hoist' },
  },
  end: {
    vern: { memory: 'Vern keeps the book. He gives away more than he writes down.', pick: ['hoist.vote', 'vern'], reward: { xp: 180 } },
    doreen: { memory: 'Doreen keeps the book. Everybody gets the same, and Clyde has gone to live with his brother.', pick: ['hoist.vote', 'doreen'], reward: { xp: 180 } },
    ruth: { memory: 'Ruth keeps the book. She had the speech in her pocket the whole time.', pick: ['hoist.vote', 'ruth'], reward: { xp: 180 } },
  },
}];
export const SCENES = [
  { id: 'hv.vern', lines: [
    { who: 'vern', text: 'Can I borrow you for a second? Old Pete kept the book for this town until he died, and tomorrow we vote on who gets it. It’s me or Doreen.' },
    { who: 'vern', text: 'The book says who gets what out of the storehouse when the boats can’t go out. Flour, oil, firewood. In a good winter that’s easy. In a bad one, you’ve got to look somebody in the face and tell them no.' },
    { who: 'vern', text: 'I can’t do it. I’ve never told anybody no in my life. I have four dogs. So I’m asking you, nicely, to go around and tell people how great Doreen is.' }] },
  { id: 'hv.doreen', lines: [
    { who: 'doreen', text: 'Did Vern send you? That sneak. I’ve been out here all week telling people to vote for HIM. I bought people pie.' },
    { who: 'doreen', text: 'I can add. That’s the only thing I’ve got going for me. I’d do it right, down to the last cup.' },
    { who: 'doreen', text: 'And then some night in February there’d be a kid at my door, and the book would say no, and I’d say it. And I’d go home and I’d have to be somebody who said it.' },
    { who: 'doreen', text: 'Go ask around. Find out what people really want. They’ll tell you, for some reason. They think you’ve got it all figured out.' }] },
  { id: 'hv.nora', lines: [
    { who: 'nora', text: 'Oh, Vern. Last time he filled in for Pete, he gave my sister flour when she wasn’t even on the list. It was the sweetest thing.' },
    { who: 'nora', text: 'He did it for everybody, though. We ran out in March. We ate fish heads for six weeks. But he was so nice about it that nobody could stay mad.' }] },
  { id: 'hv.clyde', lines: [
    { who: 'clyde', text: 'Doreen’s fair. I’ll give her that. You haul ten sacks, you get paid for ten sacks. Me, I used to haul thirty.' },
    { who: 'clyde', text: 'Now I’ve got this knee. Vern slips me a little extra and doesn’t write it down. If it’s Doreen, I’d have to go live with my brother, and he keeps birds in the house. But don’t vote for my knee. Vote for what’s right.' }] },
  { id: 'hv.ruth', lines: [
    { who: 'ruth', text: 'You’re asking me? Nobody asked me. Fine. I want it.' },
    { who: 'ruth', text: 'I’d charge people to use the ramp. I’d put a real roof on that storehouse, and I’d sell what’s left over instead of watching it go moldy. People would hate it, and they’d eat all winter.' },
    { who: 'ruth', text: 'You just made a face. That’s the face everybody makes. The two people who’d be bad at it get a jar, and the one person who wants it gets a face.' }] },
  { id: 'hv.jar', lines: [
    { who: 'patty', text: 'So the jar’s empty, and it’s a tie. Eleven for Vern, eleven for Doreen. And Ruth got one, and we all know who that was from.' },
    { who: 'patty', text: 'Here’s the thing. Everybody keeps looking over at you. You pulled them off a beach, so now you get to have an opinion about flour. I’m sorry, hon. That’s how it works.' },
    { who: 'patty', text: 'Whoever you say, they’ll go along with it. So who gets the book?' }],
    choices: [{ text: 'Vern.', to: 'hv.isVern', counts: true }, { text: 'Doreen.', to: 'hv.isDoreen', counts: true }, { text: 'Ruth. She’s the only one who wants it.', to: 'hv.isRuth', counts: true }] },
  { id: 'hv.isVern', lines: [{ who: 'patty', text: 'Vern! Hey, Vern, it’s you! …Where’d he go? He was right there. Stan, look under the table.' }, { who: 'vern', text: 'I’m fine! I dropped something. I’m honored. I’m going to be sick.' }], choices: [{ text: '(Help him up.)', do: { end: 'vern' } }] },
  { id: 'hv.isDoreen', lines: [{ who: 'patty', text: 'Doreen, honey? It’s you.' }, { who: 'doreen', text: 'Hm. Well. Somebody hand me the book, then. Clyde, you’re down here for thirty sacks. You and I both know it was ten.' }], choices: [{ text: '(Hand her the book.)', do: { end: 'doreen' } }] },
  { id: 'hv.isRuth', lines: [{ who: 'patty', text: 'Ruth? …Okay. Okay! Ruth, get off the chair, you haven’t even heard yet.' }, { who: 'ruth', text: 'Thank you all for your trust. I’ve prepared some remarks. There are nine points.' }], choices: [{ text: '(Listen to all nine.)', do: { end: 'ruth' } }] },
];
