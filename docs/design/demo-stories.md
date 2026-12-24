# Three short stories for the demo

Only in the demo (`?demo`). Data: `js/data/demo/stories/` (one file per story, `spots.js` = where everything stands). Things in the world: `js/demo/storyProps.js`.
Rules behind them: docs/research/11-stories-and-surprises.md (the recipe) and 15-quests-and-guilds.md (the checklist).
Read them aloud: `node tools/demo/check-stories.mjs --read`. Play them by themselves in the real game: `node tools/demo/play-stories.mjs grandfather 0 /tmp/x_`.

## The three, in one sentence each
| | Story | One sentence | Mood |
|---|---|---|---|
| A | **Good Enough** | A stonecutter has practiced for twenty-two years to cut one stone, and it was a box with a lid the whole time | Warm, funny |
| B | **She Won a Grandfather** | Merry Copperluck has won a chair at cards, and there's a grandfather in it who won't go home | Funniest |
| C | **Indoor Voice** | A man hasn't said a word in his own house for two years, because the bird that still talks like his wife might learn it | The sad one |

## The recipe
### A. Good Enough (brings the Stonecutter to town)
1. **Who wants something?** Roz Tiller wants to know if she's good enough to open the stone her teacher Gert gave her.
2. **What's odd?** She has cut nine thousand stones, and not that one. Every winter Gert sends her a card that only says "Well?"
3. **Where do we go?** Gert's old milestone at Threewinds. Roz says it's cracked. It isn't: it's a lid, and Gert kept her lunch in there for thirty years.
4. **What turns?** Roz laughs so hard that her own stone goes click. It has the same line around it. She doesn't see it. You do. *The clue is in the first scene:* Gert said "open," never "cut," and she always ate her lunch at that milestone.
5. **What stays?** The milestone at Threewinds stands open with a loaf in it. By the forge in Applebell there is a workbench, and on it the stone: open with a sandwich in it, or shut on a violet cushion.

**The choice:** show her the line, or say nothing. *For telling:* it's been twenty-two years, her feet hurt, and Gert is waiting. *Against:* she says herself that she'd want to find it on her own, and nobody can give her that back.

### B. She Won a Grandfather (brings Merry Copperluck and her weapon spin)
1. **Who wants something?** Merry, who has never lost a game, wants to lose one. Otis Fenn, 80 or so, wants to go down the road he has watched for nineteen years.
2. **What's odd?** The prize was an armchair. He came with it. She has tried to lose him back four times and can't.
3. **Where do we go?** Her table on the road to Twicewelcome, then the porch at Cider Hill, where his grandson Ned sweeps around a clean square.
4. **What turns?** Otis has the winning card in his hat. He's been losing himself on purpose. *The clue is in the first scene:* a bit of red in his hatband (you can see it on him), and a packed bag.
5. **What stays?** Otis in his armchair beside Merry's table in town, and two bowls on the porch. Or Otis at Cider Hill in a chair with wheels, his bag still packed, and the apple card on a post over Merry's table.

**The choice:** which true thing you tell Ned. "He packed a bag" or "He turned his chair around, so he can see your porch." *For the road:* he's waited nineteen years, and Ned has never been to a dance. *For home:* they have each other, and there isn't that much time left. Each ending costs something: Ned sets out two bowls, or Otis never unpacks.

### C. Indoor Voice (the sad one, only in the Vale)
1. **Who wants something?** Harlan wants to keep his wife's voice. June died two years ago, and her magpie, Pickle, still talks like her.
2. **What's odd?** He never says a word at home. A bird has only so much room, and he once lost "Good morning" to a sneeze.
3. **Where do we go?** Into his house. A bird tells you to take your boots off.
4. **What turns?** Every night when the lamp goes out, the bird tips her head and waits. She's waiting for his half: "Good night." Then June answers. By keeping quiet to save her, he had lost that one. *The clue is in the first scene:* "And she waits. Like it's my turn."
5. **What stays?** Harlan and the bird out on the step with two cups. Or a long rug on the grass up to the door, so no boots can be heard, and a sock on the door knocker.

**The choice:** say good night to her every night, and slowly wear June's voice out; or never again, and keep it exactly as it is. *I can argue for both, and I couldn't choose.*

## Who says what later
Each one says it once. Most of it only after the Captain has fallen.

| Answer | Who | What it adds |
|---|---|---|
| A, told | Roz | Gert walked eleven miles, looked at the stone, and asked, "Who told you?" Before that: "I'd have seen it. …I'd have seen it." |
| | Gert (in town after the Captain) | "Well?" and then: "You told her. I'm not mad. I had money on thirty years, that's all." |
| | Class Master | She eats out of a rock. He has decided not to ask |
| A, not told | Roz | "You KNEW! You stood there with a face like a shut door!" She found it at four in the morning |
| | Gert, Class Master | Both heard her shouting about lunch |
| B, road | Merry | Otis says your elbow was too high against the Captain |
| | Otis, Ned | Ned went to the dance. Each of them tells it differently |
| | Class Master | The old man corrects his posture |
| B, home | Merry | She lost again. At hopscotch |
| | Otis | The bag is still packed. Everybody walks around it |
| | Ned | "Is it true there's a dance on Saturdays? …No. No reason." |
| C, say it | Harlan | "She said 'Good night' in MY voice. The rest was still June. So we're about half and half now. That's how it always was." |
| | Pickle, Ned | "Boots, Pickle!" in Harlan's voice. Harlan asked Ned if he had eaten |
| C, keep it | Harlan | The bird learned "Good night" from that one time. She does his part and June's. "Both of us. I just lie there and listen." If you were the one who whispered it, it's in your voice |
| | Ned | Harlan borrowed a rug, and put it outside |

The Class Master's lines are in `js/data/lines/index.js` (they come from the story files). Nobody without the demo's answers can hear them.

## Spots used
Vale: Roz 10,70; her bench 11.4,70.4; the milestone 6.6,-4.6; Merry's table -23,36.6; Otis -21.1,36.2; the Fenns' house and porch -74,45; Harlan .6,45.6; his house 15.5,46.8; his gate 7.1,51.5.
Applebell: Roz 11.4,.35; her bench 12.75,.7; Gert 14.3,1.05; Merry -5.3,-1.1; Otis -7.1,-.35 (not at -4.1,4.4: the long table of the supper stands there after the Captain).

## Thirteen ideas, ten thrown away
Kept: A, B, C.
1. *A woman is still counting for a game of hide-and-seek that started sixty years ago.* A good ghost story, and everybody knows it.
2. *A town crier ran out of good news and started making it up.* Needs a crowd, and the right answer is too clear.
3. *A scarecrow wins Best Worker, and the farmhand is hurt.* A good joke with nothing under it.
4. *Two sisters run half a fruit stand each and only talk through the customers.* You'd carry messages back and forth. That's a fetch quest in a hat.
5. *A mail goose delivers letters to whoever needs them most.* Too close to Else in Twicewelcome.
6. *A boy wants you to lose a fight to him while his father watches.* We already have a man who loses for a living.
7. *Everyone loves the baker's pie because of a mistake in it, and she's found the mistake.* The demo has a cook with a secret already.
8. *A man built his house exactly on the border of two orchards and pays rent to nobody.* A lawyer's story.
9. *A widow sells her husband's shoes, one at a time.* Sad without a turn.
10. *A bell nobody rings has a waiting list.* Sounds good for one line, and only one.

## The checklist (docs/research/15), honestly
| | A | B | C |
|---|---|---|---|
| One sentence that makes you smile or go quiet | yes | yes | yes |
| Breaks if you move it to another land | Half: it needs our Tidestones and Threewinds | Half: it needs the road and Applebell | No. It would work anywhere |
| Ours | yes | yes | A bird with a dead person's voice has been used by others. The silence, the missing half and the choice are ours |
| You know who talks without the name | yes | yes, all three | yes |
| Somebody is wrong for a good reason | Roz | Ned, and Otis too | Harlan |
| You notice, decide, trick or find | the lid, the line | the card, the hat | what the bird waits for |
| At most four lines before you do something | checked by the tool | checked | checked |
| The clue is in the open | yes | yes, you can even see it on his hat | yes |
| Neither answer pays better | checked | checked | checked |
| Something looks different from the game camera | yes | yes | yes |
| Would I tell a friend | yes | yes, this one first | yes |

## Good to know
- Length is a guess from the word count (700, 930 and 610 words) and the walking: about 5, 7 and 5 minutes. Nobody has played them by hand yet.
- Endings called `...Late` are the same endings for somebody who finishes after the Captain has fallen, so nobody says "last night" about something that hasn't happened yet.
- In a scene that goes on after the big answer, the answer only has `pick`, and the step's own `next` moves the story. With `step` in the answer, the rules would finish the step after it, too.
- A shop opens when its story is done: `opens`, `opensWhen`, `ask`, `back`, `shopHello` on the person.
- Night falls while people talk at Harlan's window: `#demoNight` in css/demo.css, a veil over the picture. No light changes.
