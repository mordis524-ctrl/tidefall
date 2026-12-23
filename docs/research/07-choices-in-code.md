# 7. Choices that matter, in code

Research chat, Dec 22 2026. Advice only. The rules this follows: no meter on screen, and choices never change how strong you are. Nothing about the story's secrets is in this file, because the repo is public. Real choices and lines for secret parts must not be put in the repo early either, see "What will NOT work".

## The short answer
1. Save **what happened**, not a score. "You gave Else a map" is worth more than "+1 kind".
2. Every line of dialogue carries its own list of conditions in data. The most specific line that fits wins.
3. Co-op: **the host's world shows on screen, but each player's own answer is saved to their own hero.** Nobody can ruin a friend's story.
4. Looks change through small marks that already have code: auras, footprints, a glow in the eyes.
5. **Our first real choice is already forgotten.** What you pick for Else in Bellwake is gone when you leave (js/bellwake/story.js keeps it for one visit). Fix that one first.

## How others do it
- **Hades** checks lots of small facts and picks a fitting line. Its writer says the starting question was what these people would notice. The list of checks grew so big that by release it was hard to keep track of ([GameSpot](https://gamespot.com/articles/hades-writer-explains-script-philosophy-after-player-discovers-incredible-detail/1100-6482650/)). It even looks at things like low health at the moment you meet someone ([Game Developer](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)). **Lesson: the idea is simple, the bookkeeping isn't. Build a checker tool on day one.**
- **Star Wars: The Old Republic** solved group talks. Everyone picks an answer, a dice roll decides whose is spoken, and each player still gets the points for their **own** pick ([The Escapist](https://escapistmagazine.com/?p=84103), [Gamezone](https://gamezone.com/originals/the-old-republic-flashpoints)). A co-op writer found it natural and wanted it in other games ([Co-Optimus](https://co-optimus.com/article/7438/this-week-in-co-op-force-lightning-never-gets-old.html)). Some players still worried about friends spoiling their story ([forum](https://forums.swtor.com/topic/15160-how-can-i-keep-my-friends-from-ruining-the-story-for-my-character/)).
- **Mass Effect, Fable:** a visible good and bad bar makes people play for the bar. Already covered in docs/design/rpg-world-design.md.

## Ideas
| Idea | From | Score | Cost |
|---|---|---|---|
| Facts instead of points | Hades | 9.5 | Small |
| Own answer saved, host's world shown | SWTOR, changed | 9.5 | Medium |
| Lines with conditions, most specific wins | Hades | 9.5 | Medium |
| A checker that lists lines nobody can ever see | Hades' problem | 9 | Small |
| Two hidden tallies, used only for looks and tone | Fable without the bar | 8.5 | Small |
| Small marks on the hero | Fable | 8.5 | Medium |
| The world keeps a trace: a sign, a grave, an open door | Many | 9 | Medium |
| People mention choices weeks later, once | Hades | 9 | Small, it is only writing |
| "They will remember that" pop-ups | Telltale games | 4 | It is a meter in disguise |

## The save
One block per hero, in js/save.js:

```js
hero.story = {
  v: 1,                                   // version, for later changes
  picks: { 'bellwake.else': 'road' },     // choice id -> what this hero answered
  done:  { 'bellwake.else': 1 },          // finished quests and events (1 = in my own world, 2 = in a friend's)
  met:   { pella: 3, wick: 1 },           // how often I talked to someone
  said:  { 'pella.boss1': 1 },            // one-time lines already heard
  lean:  { a: 2, b: 1 },                  // two hidden tallies. Never shown, never named to players
};
```
Rules:
- An id is never renamed or reused.
- Things we can already look up (level, class form, bosses beaten, `hero.worldBosses`) are **not** copied in here.
- 200 choices take about 6 kilobytes. No worry.

## How a line checks it
```js
{ who: 'pella', id: 'pella.boss1', once: true, weight: 10,
  when: { beat: 'captain', picked: ['bellwake.else', 'road'], not: { done: 'bellwake.bakery' } },
  text: 'Blue lanterns all the way to the shore, and now no Captain at the end of it. Sit. Eat.' }
```
- `when` words, and no others: `beat`, `picked`, `done`, `met` (at least), `level` (at least), `form`, `zone`, `lean` (which side, how far), `coop`, `just` (what happened in the last run), `not`, `any`.
- **Picking a line:** drop lines that don't fit or were already said. Of the rest take the highest `weight`. On a tie, the one with more conditions. Still a tie, random. If nothing fits, a plain hello.
- One new line per visit home. A small light shows who has one (topic 6).
- Names: a line may use `{name}` in text, never in a voice recording.

## How the hero's look changes
The class model stays as it is. Marks are added on top, in three steps (none, faint, clear), and depend on `lean`:

| Mark | Side a | Side b | Code that helps |
|---|---|---|---|
| Footprints | Small flowers for a second | Wet dark prints | js/kit/floorPaint.js style decals |
| Eyes at night | Soft warm light | Cold light | js/looks/dye.js already finds the face area to skip it |
| Air around you | A few drifting motes | Thin mist at the feet | js/fx/auraFx.js |
| Ultimate | A warmer edge color | A colder one | topic 1 |

Neither side may look like the "bad" one. Both must be pretty. A Wardrobe switch hides the marks for anyone who dislikes them. They must not use enemy warning colors.

## Co-op with different choices
| Question | Answer |
|---|---|
| Whose world do we see? | The host's: who lives where, which doors are open, what was built |
| Who answers a question? | Everyone, at the same time, on their own screen, 20 seconds. No timer when alone |
| What happens on screen? | The **host's** answer. No dice: it is the host's world, so it must match what they will find tomorrow |
| What is saved? | Each hero saves their **own** answer |
| What does a shopkeeper say to me? | Lines fit **my** hero. Two friends can hear different words from the same person. That is fun to talk about |
| Is the quest done at home too? | You get the reward now. At home the quest is marked `2`: the person says "I heard what you did" and you may play it or let it stand with your answer |
| Do friends see my answer? | A small line afterwards: "Alex chose the map." |
| What if someone is in a menu or down? | After 20 seconds the hero says nothing, and it is asked again at home |

## What will NOT work for us
- **Secret story lines in a public repo.** Anyone can read js/data. Keep real secret lines in the story document until the repo is private or the game ships. Use stand-in text meanwhile.
- **Big branches.** Two different versions of a zone is twice the work. Change people, props, words and light instead.
- **Choices with a stronger reward on one side.** Then it is a math question. Same worth, different looks.
- **Voting by majority.** With two players it is always a tie.
- **Undoing a choice by reloading.** The game saves right after each pick.
- **Joke answers that turn out to be big decisions.** A choice that matters shows a small lantern beside it. That is not a meter, it only says "this one counts".

## Build this first
1. js/save.js: add `hero.story` with the defaults above, next to the other empty slots.
2. New `js/story/facts.js` (pure rules): `know(hero, when, now)`, `pick(hero, id, answer, lean)`, `line(hero, who, now)`. Test it with plain Node, no browser.
3. New `js/data/lines/`, one small file per place, so two chats can write without clashing.
4. **First use:** in js/bellwake/story.js save Else's ending as `bellwake.else`, and let Pella, Wick and Nim remember it on the next visit. Then add one line to somebody in town who heard about it. That proves the whole system with a choice that already exists.
5. New `tools/check-lines.mjs`: lists lines that can never show, choices nobody ever mentions, and people with nothing new after each boss.
6. Test link: `?story=bellwake.else:road,beat:captain`.
7. Co-op messages `ask`, `answer`, `chose` in js/game/coopGame.js (raise `COOP.build`). Do this after the solo version has been played.
8. Marks on the hero last, one at a time, footprints first.

One dialogue box for the whole game: today there is one in js/bellwake/dialogue.js, one in js/storyDialog.js and the Class Master's own. Pick the Tide Glass look and make it a single file, `js/ui/talk.js`, before writing more lines.

## Questions for the owner
1. In co-op, is it right that the host's answer is what happens on screen? (My pick: yes, 9.)
2. Should a choice that matters be marked with a small lantern, or be a surprise?
3. Can a hero ever change their mind about an old choice?
4. May players hide the marks on their hero? (My pick: yes.)
