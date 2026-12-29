# How people talk in Evershore

The owner's deep dive, Dec 29, 2026. **Every chat that writes a line, a quest or a scene reads this first.** Rules 1 to 12 are hard rules. If a line breaks one, it doesn't get shown to him.

**In one sentence:** somebody with a problem of his own is talking to you, in plain American English, and he doesn't tell you everything.

## What was wrong with ours
The checker (`node tools/quests/voice.mjs`) marks 62 of 151 lines on Halfstorm and in Hoist. 41 end on a short clever line, 40 are chopped into little pieces. He heard it himself: "The old folks'll tell you that if the ring goes, he goes. Maybe. I sell wood." Nobody talks like that.

## The hard rules
**Say it so somebody can follow it by ear**
1. **Who does what.** Names before "he" and "it". What Gus wants, and that it's Gus who wants it, is said once, straight.
   Bad: "If the ring goes, he goes." Good: "The old folks say if I cut those trees down, he'll leave and never come back."
2. **Whole sentences that lean on each other.** Join them with and, but, so, because. No row of little pieces, no dropped words for effect. One very short sentence is fine when somebody really would stop there.
   Bad: "I know how. I've done it every morning. I just stand here." Good: "I've lit this forge every morning since I was seven, so I don't know what's wrong with me."
3. **Everyday words, in the order they come out of a mouth.** I'm, don't, gonna only for somebody who'd say it. "Well," "so," "anyway," "I mean" where a person would need them, one in a line at most.
4. **What somebody points at is really there,** and what somebody offers can really be taken.
   **Look at the map before you place him:** who fights there, what he can see from there, which level gets that far. Nobody chats next to a boss. Curt stood 17 m from Orren and talked about knocking on his gate. The owner saw it, no chat did.

**Don't sound like a machine**
5. **No punch line at the end.** Read the last sentence. If it's there to sound good, cut it. End on what he wants, a question, or a plain fact.
6. **Nobody explains the lesson,** and nobody says what he feels in a perfect sentence. The more it hurts, the clumsier he gets, or he talks about something else.
   Bad: "I'm scared of losing him because he's all I have." Good: "Tell him I'm not mad about the coal bin."
7. **Out:** "it's not this, it's that" · things in threes · a joke that takes back what was just said ("Kind of." "Not much.") · odd exact numbers for charm · comparisons, unless that person would make that one · sayings that sound wise.
8. **Not everybody is witty.** At most one person in a village is funny on purpose. The others are tired, busy, proud, scared, boring or rude.

**Make it somebody**
9. **He was doing something before you came,** and he wants something. Know both before you write him. Information comes out because he's worried, angry or proud, never because you need to hear it.
10. **Cover the names.** If somebody else in town could say the line, it isn't his yet. Give each person one habit (talks too much, never answers the question, always gets back to money), not a funny accent.
11. **Something is left out.** Each important person hides, lies about or doesn't know one thing, and it pays off later. Gus says he feels terrible. He has been trapping Mistralune the whole time.
12. **Answer what was just said or done.** People know what you did: you were on the beach, you've met before, it's night. A second talk is never a second introduction (`when: { met: ['gus', 1] }`).

## Length and shape in the game
- One box: 2 to 4 sentences, under 220 letters (the checker stops at 230). First meeting: one box. Asking for help: 4 to 6 boxes. Never twice the same information.
- The hero says nothing, except when a choice counts. A choice says plainly what you will do, in under 10 words.
- A quest is never only "bring me that". Something turns out different from what you were told, both answers cost somebody something, and what it did shows later, not right away.
- Dark story, light people. In a sad place somebody still jokes, eats or complains about his knee. Grown-up means real reasons, no shock for show.
- Swearing: hardly ever. No fantasy "thee", no slang that will be old in a year.

## Before you show him a line
1. Read it out loud, fast, once. Whatever you stumble over is wrong. **If it sounds like writing, write it again.**
2. Say in five words what this person wants. Can't? Start over.
3. `node tools/quests/voice.mjs <scene>`, then `node tools/quests/check.mjs hoist`. A mark is a question, not a verdict, but answer it.
4. Rate it out of 10. Under 8.5 he doesn't see it.
5. **Show it to him in chat before it goes into the game.** He finds the odd ones by hearing them.

## Keeping it this good
- **One quest at a time,** and the owner reads it before the next one is written. Ten in one go come out alike.
- Start from something that happened to real people or could, then put one strange thing from our world into it. Never from "a quest about X".
- No two quests in one land with the same turn (a lie to be kind, somebody who can't let go, a monster who isn't one). Look at what is there already.
- A long chat slides back into old habits. New chat, read this file, go on.

## The measure: Gus and the trees, and the mill
Worked out with the owner line by line (js/data/quests/hoist/wood.js, scene `hd.ask`). The whole mill quest (mill.js) is the second one: "this feels great" (Dec 29). "I want to cut them down" became "I **need** to cut them down", his idea: Gus is working on you.
> There's a ring of big old trees around the clearing up the hill, and I need to cut them down. It's the best wood on the island, and I can't keep working without it. The only problem is Mistralune. He's that giant animal with the moon on his head, and that clearing is his home.

## Where it comes from
| From | What we took |
|---|---|
| **Film and TV writers.** Scriptnotes 609 (Craig Mazin, Chernobyl and The Last of Us; John August) | Swap test (10), each line hangs on the one before (12), clumsy when it hurts (6), four ways to talk: small talk, feeling, telling, **working on somebody**. Two people in different ones make a scene |
| **Andor** (Tony Gilroy) | Ordinary people with jobs, and trouble comes to their door. Get inside each one, also the bad ones. Nobody stands there and catches you up |
| **Elmore Leonard** | If it sounds like writing, rewrite it. Accents sparingly |
| **Mass Effect, Dragon Age** (Sylvia Feketekuty) | "Timeless modern": like somebody today, hardly any slang. Facts come from somebody who is worried or complaining, or from two people who argue. The hero's lines are the shortest |
| **The Witcher 3** | No fetch quests, every small quest has a beginning, middle and end, choices that aren't good against evil, and their price comes later |
| **Expedition 33** (Jennifer Svedberg-Yen) | Nobody is gloomy all the time, also in the darkest story |
| **Hades** (Greg Kasavin) and Skyrim's guards | People who notice what you did feel alive |
| **One Piece** | Small things early that only mean something much later |
| **How people really talk** (language research) | They leave out what's clear, name the thing first and then talk about it, add something at the end, use "well", "you know", "I mean" |
| **AI stories against human ones** (StoryScope study, Wikipedia's list) | AI says its lesson out loud (77% against 52%), ends tidy, has no side stories. Changing words hardly hides it: **the story itself has to be less neat** (5, 6, 7, 11) |

**Weak spot:** hardly anything was found from the writers of Xenoblade, the Tales games or The Elder Scrolls about how they write lines. What is taken from them here is what one hears in the games.

Links: johnaugust.com/2023/scriptnotes-episode-609-dialogue-and-character-voice-transcript · starwars.com/news/tony-gilroy-andor-interview · reason.com/podcast/2025/12/23/andor-creator-tony-gilroy-on-bureaucracy-and-the-surveillance-state · rpgamer.com/2026/05/inside-biowares-narrative-design-interview-with-sylvia-feketekuty · pcgamesn.com/the-witcher-3-wild-hunt/the-witcher-quest-design-cd-projekt-masterclass · npr.org/2026/01/16/nx-s1-5669437 · gameshub.com (Kasavin) · towardsdatascience.com/what-makes-ai-written-stories-feel-off · arxiv.org/abs/2604.03136
