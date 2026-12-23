# Pet bouts: Hats Off, and the Paper Crown

Status: PLAN, nothing built. The owner asked for it on Dec 23, 7:26 am: collect pets, let them face each other all over the world, and in the end join a big tournament. He named Rogue Galaxy's beetles as the feeling, "not saying to do the same thing". So this has our own rules, our own names and our own reason to exist.
Everything marked (?) is Claude's suggestion and waits for his yes.

## In one minute
Two pets step onto a round mat. Each wears **three little paper hats**, one on top of the other. Take the other pet's hats and you win. Nobody gets hurt, ever: a pet that loses all its hats sits down, very offended.
A bout is one pet against one pet and lasts about a minute. A match is best of three with three different pets.
You don't steer your pet. You stand at the edge and **call to it**, and it answers in its own way. You win by watching the other pet and learning what it always does.

## Why this and not something else (what the research says)
- **It has to be optional, different from the main game, and give you something to collect.** Those are the three questions one designer takes from Gwent ([5 Takeaways from the Perfect Minigame](https://gamedevsjourney.substack.com/p/what-we-can-learn-from-the-perfect)). Our main game is running and hitting, so a bout is watching and calling.
- **The prizes must matter outside the mini game** ([Kotaku on JRPG mini-games](https://kotaku.com/ode-to-the-jrpg-mini-game-476486950)). Ours: looks, hats for you and your pets, island pieces, titles and eggs.
- **A mini game that is too involved, or that keeps turning up, gets tiresome. Tied to a place it means more** ([a designer's notes](https://itch.io/devlog/266717/minigames.amp)). So: a mat is a place you walk to, nobody stops you on the road.
- **People who loved pet battles in a big online game loved the tournament most, and got bored with trainers you beat by the logical choice** ([players on pet tamers](https://us.forums.blizzard.com/en/wow/t/what-do-you-guys-think-of-tww-pet-tamers/1940196)). So every handler has a habit to find out, and the tournament is the goal.
- **In Rogue Galaxy, low-level bugs missed all the time and players had to stop and feed them for a while** ([player notes](https://retroachievements.org/game/2671)). So no raising by waiting: levels are evened out on the mat.

## The rules
**Three calls, and one breath to pay for them** (the breath fills by itself in about 4 seconds):
| Call | What it does | Beats | Loses to |
|---|---|---|---|
| **Go!** | your pet leaps for a hat | a pet that is getting ready | Duck |
| **Duck!** | your pet drops flat, and the other one sails over and is dizzy for a moment | Go | Fake |
| **Fake!** | your pet pretends to leap | Duck (the other lies flat, one free hat) | Go |

Each pet also has **one trick of its own**, once per bout, made from the skill it already has. Examples: Pip's Spark Snap makes the mat hot, so nobody can duck for a moment. Bell hides inside the bell for one leap. Zip takes the hat and then gives it a lap of honor, which looks great and costs time. Puff sits down. That's the trick: nobody can move Puff.

**It isn't a guessing game, because you can see it coming.** Every pet shows what it's about to do about 0.6 seconds before it does it: ears, tail, feet. And every rival has **a habit**: Lightning always ducks after losing a hat; the baker's crab can't resist a dropped crumb; one pet copies whatever yours did last. Once you know the habit, you win. It gets written in the pet book for you.

**Your pet has its own head.** With few hearts it sometimes does something else (Pip shows off, Bud falls asleep standing up). Hearts come from playing and adventuring together, as today. A best friend always listens, and once per bout catches a hat that was already falling.

**The mat changes things.** One rule per place: on the pier the tide washes over the mat every 15 seconds; in the Late Room the lights go out; on Bald Tor the wind takes loose hats.

**Fair for every pet.** On the mat all pets count as the same level. Rarity gives a rarer look, never a better chance. A Bud somebody loves can win the crown. `tools/pets/check-bouts.mjs` must prove it: every pet wins 45 to 55 percent against all others when both sides play equally well.

**You can't lose anything.** No money on the table, no pet taken away. Lose and you know a habit more.

## The people
Handlers stand on mats around the world, about four per land. Each one is a small story, not a checkpoint. First ideas (?):
- A woman who lost every bout for eleven years and has never been happier. Her pet doesn't know the rules and thinks it's a hug.
- Two brothers with one pet. They call at the same time. It obeys neither.
- A very serious boy with a rock in a hat. The rock has never lost a hat. (You need Fake: he flinches.)
- A guard who isn't allowed to have a pet on duty, and plays with his glove.
- The retired racing snail from the Fair Chance, against its old rival.

## The road to the crown
1. **A ribbon** from each handler. Five ribbons open a town's **Little Cup**: three matches in one evening, with a crowd, lanterns and the town's own music.
2. **Three Little Cups** bring the invitation, folded out of paper like a hat.
3. **The Paper Crown**: eight handlers, three rounds, one night, on a round stage floating in the bay (?). You've met most of them on the road, so you know their habits. They know yours too: whoever you beat watched your pets, and in the tournament they change one habit.
4. The last one is the champion whom nobody has seen lose (?). Her pet's hats are a hundred years of dust. She'd like to lose very much. Nobody dares to win.
5. The winner's prize is **a crown made of paper**: your hero can wear it, and every handler in the world takes their hat off when you walk by. You can play the tournament again at any time with new pairings. It never closes and never goes away.

## Where the pets come from
As decided on Dec 22, 11:53 pm (docs/NEXT_PLAN.md): the first one from the Applebell quest, common ones in the world and from the Wish Tree, rare ones from bosses and the Wish Tree, the Raven from one boss only. New (?): some wild pets don't want to be caught, **they want a bout first**. Win one of their hats and they follow you.

## With friends
Two players can put a mat down on their island and play each other. The host decides who called first. The pure rules in `js/data/bouts.js` run on the host, the guest sends only its three calls.

## How to build it
1. **`js/data/bouts.js`**: rules, calls, habits, tricks. No drawing. **`tools/pets/check-bouts.mjs`** plays 200,000 bouts and checks fairness.
2. **One mat, two pets (Pip and Bud), one handler** at the Mendery's yard in Redmoon. The camera goes low and close, as in the talks. **Stop here and let the owner play it.** If calling isn't fun with two pets, forty won't help.
3. Tricks for all pets, tells (today's pet models have few moves, see js/pets/petModels.js: ears, tail and feet need work, that's the real cost), hats, crowd, sounds.
4. Handlers and ribbons, one land at a time. Then the Little Cups. Then the Paper Crown.

Reuse: `js/games/house.js` (sitting down at a game, prizes on a shelf), `js/pets/petProgress.js` (hearts), `js/land/rooms.js` (the stage can be a room), the talk camera, `css/games.css`.

## Honest scores
| Part | Score as a plan | What could go wrong |
|---|---|---|
| Hats instead of hurting pets | 9.5 | none seen |
| Three calls and habits | 8.5 | if the tells are hard to see, it's just guessing. That's why step 2 is a test |
| Handlers as little stories | 9 | writing time |
| The Paper Crown | 9 | needs at least 12 good handlers first |

## Questions for the owner
1. Do you like the hats, or do you want real little fights?
2. Calling from the edge, or steering the pet yourself?
3. Where should the Paper Crown be held?
