# The 15 best ideas

From the research chat, Dec 22 2026. Thirteen topics. These are the ones I would fight for, best first. The owner goes through them with Claude, **one question at a time**. Scores are out of 10, for Tidefall.

| # | Idea | Score | Cost | More |
|---|---|---|---|---|
| 1 | **Rebuild each dungeon as a real place.** A fixed map with a crossing, shortcuts and three secrets. One big rule each (tide, hunt, lava, dark). You see what's coming *below* you, because our camera looks down | 10 | Big | [13](13-great-dungeons.md), [4](04-dungeons-and-lands.md) |
| 2 | **Every hit answers back.** Enemies flash and flinch, and one table decides how heavy each hit feels | 9.5 | Small | [1](01-attacks-and-ultimates.md) |
| 3 | **Ultimates in five beats:** wind-up, a dark moment, the blow, the echo, the mark it leaves. Each with its own sound | 9.5 | Medium | [1](01-attacks-and-ultimates.md) |
| 4 | **Boss moves that hurt as much as they look.** Today an ultimate takes about 8 to 14% of your health | 9.5 | Small | [2](02-bosses.md) |
| 5 | **Every boss walks in doing one thing only he could do,** then his name lands | 9.5 | Medium | [2](02-bosses.md) |
| 6 | **Fix Venom, then make combining the way to get overpowered.** Mixed stones win, a boss soul gives a stoneword a second verse, and two top stones melt into one | 9.5 | Small, then medium | [12](12-builds-and-merging.md) |
| 7 | **Switch on the finished town pieces.** A better tree, lantern and planter are already made and not used | 9.5 | Small | [10](10-making-it-all-match.md) |
| 8 | **Enemies in the open world are already there,** doing something, before you can see them | 9.5 | Medium | [4](04-dungeons-and-lands.md) |
| 9 | **24 item powers that change how you fight,** and less raw damage from color alone | 9.5 | Medium | [5](05-items-and-affixes.md) |
| 10 | **Strange events that a few players never see.** Rain falling up. Every enemy bowing to something behind you | 9.5 | Small to start | [11](11-stories-and-surprises.md) |
| 11 | **The game remembers what you did, and people mention it later.** Facts, no points | 9.5 | Medium | [7](07-choices-in-code.md) |
| 12 | **Save your boss kill as a short video** you can send to friends | 9.5 | A day | [8](08-things-nobody-thought-of.md) |
| 13 | **The opening movie made in the game itself,** ending on the live title screen | 9.5 | Medium to big | [9](09-opening-video.md) |
| 14 | **A light over anyone in town who has something new for you** | 9.5 | Small | [6](06-blacksmith-and-shopkeepers.md) |
| 15 | **A window in the petals** instead of shrinking trees. Tested on one tree, code is in the file | 9 | Small | [3](03-trees-that-hide-the-hero.md) |

Recorded boss sounds (9.5) are not in the list because they were decided the same night.

**New, topic 14:** [tricks and free tools from GitHub](14-github-finds.md), best one: enemies that take turns and surround you (10).

## Do these five first
All small, and you'd notice every one the same day: **2, 4, 7, 15, and the Venom part of 6.**

## Things found on the way that look wrong
| What | Where | Topic |
|---|---|---|
| Four Venom stones give 3.2 times your damage. No other build comes close | js/stones/stoneRules.js | 12 |
| A boss's first plain hit lands the moment you're in reach, with no warning | the boss brains | 2 |
| What you chose for Else in Bellwake is forgotten when you leave | js/bellwake/story.js | 7 |
| Four of the five ultimates share one sound | js/audio.js | 1 |
| Rolling goes straight through the Captain's wave, so nobody needs the columns | js/boss/drownedCaptain.js | 2 |
| The Ember world stayed black once in about eight loads. Seen only on my machine | not known | 10 |

## The questions that matter most
Each topic file has its own list. These decide the most work, so start here:
1. Dungeons: a fixed map with changing contents, instead of shuffled rooms? (13)
2. Do the finished tree, lantern and planter go live? (10)
3. May Venom and Ember get weaker once, with a gift to make up for it? (12)
4. How long should a mini-boss and a final boss last for a good player? (2, 13)
5. In co-op, does the host's answer decide what happens on screen? (7)

## How far to trust this
- Nothing was played with a real graphics card. Scores come from reading the code, still pictures and small tests.
- Topics 1 to 10 have links. For **11, 12 and 13 the web searches had run out**, so what they say about other games is general knowledge and says so.
- Prices and licenses change. Look again before paying or copying.
- Only `docs/research/` was changed. Not one line of the game.

## Added later
- [16](16-two-player-fights.md): who enemies go for with two heroes, and how minions stay alive (Dec 24). Who they go for is built (`coopAggro`); the minion part waits.
- [17](17-playing-together.md): what Diablo, WoW and others do for playing together, and what fits us (Dec 24). The first part is built.
- [18-how-heroes-stand.md](18-how-heroes-stand.md): how heroes stand with one sword, two weapons, a shield (Dec 25)
- [19-open-camera.md](19-open-camera.md): a camera behind the hero, and how fighting changes (Dec 25)
- [20-big-world-feel.md](20-big-world-feel.md): lands that feel as big as Xenoblade, far trees as pictures, loading that feels good, the land above the treetops (Dec 25)
- [21. Fast fighting that feels good](21-fast-fighting-feel.md): buttons and body feel of six games, and what to change in ours (Dec 25)
- [22. Hits that land](22-hits-that-land.md): why combat was "okay, not amazing", and what was built (Dec 25)
- [23. Party members](23-party-members.md): who fights, who decides, who does the ultimates in 13 games, why our solo fight feels better, and one plan for Nell (Dec 29)
