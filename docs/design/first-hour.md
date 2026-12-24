# The first hour, played as a stranger (Dec 24, side job H)
How it was played: a brand-new hero of every class, by bots on a fast clock (`tools/bots/run.mjs`, `tools/demo/valebot.mjs`) and by stepping through it with pictures (`tools/demo/page.mjs`). Bots show times, deaths and dead ends. They don't show whether it is fun.

## Today, without the demo
| Minute | What I do | Do I know where to go? | What do I get? | The problem |
|---|---|---|---|---|
| 0:00 | Title, New Hero, pick one of five, a name | Yes | A nice hero | Fine. The class cards show ten numbers a new player can't read yet |
| 1:00 | Applebell Green. Beautiful. | **No.** Chevrons point north, nobody says a word | Nothing | The only person is the Class Master, who has nothing for me until level 20. Six stalls, none does anything |
| 1:20 | The portal, 5 seconds up the road | By luck | A list: Bellwake Vale or Drowned Keep | Two names and no reason for either. Half of all players pick the Keep |
| 1:30 | Petal Landing | **No.** Three roads | A bell, "Click gold to travel" | A line that pops up and is gone. The words "Guard bells 0 / 4" mean nothing to me |
| 1:40 | First camp, 3 sailors | Yes, they stand on the road | 12 to 20 gold | **Over in 3 to 6 seconds.** Every camp of the Vale is (3 to 7 seconds for any class) |
| 2:00 | Threewinds, the middle of the land | - | A bell, a stone | **From the south shore to the middle is a 16 second walk.** The whole Vale is 40 seconds across. This is why it feels small |
| 3:00 | Twicewelcome: Pella, Wick, Nim | Only if I turn left | The one good story of the land | A small box at the bottom left, no star, no mark, nothing in a journal. Most people walk past |
| 5:00 | West camp (-57, 18) at level 2 | - | Death | **Unfair.** Two ranks stronger than the camp before it, nothing says so. A clumsy player dies there 5 or 6 times in a row, every class but the Summoner |
| 6:00 | Sky ray, bell squall, kites, moths, tangled fish | No | Gold, a stone | A banner, gold, gone. Nobody remembers it, nothing changes. He is right: they mean nothing |
| 8:00 | I have seen what there is. Level 2 or 3 | **No** | - | The dullest point. Fights so far: about two minutes in total |
| 8:30 | The Keep. 4 or 5 rooms, 10 to 25 s each | Yes | Level 4 or 5, every ability | Good, short. The room before the treasure room is the hardest thing in it |
| 11:00 | The room with the elites | Yes | - | **A careful Warrior dies here in 2 of 2 tries** (170 s, 5 potions). Rogue 45 s, Ranger 38 s, Mage 25 to 49 s, Summoner 30 s. Clumsy players of every class die here |
| 13:00 | The Captain: 45 to 90 s | Yes | A chest, cards | The high note. Then a portal home, and I stand in a town where nobody noticed |

**So today it is about 13 minutes, 20 with deaths.** About 5 of them are fighting.

### What the list decides
1. **Nobody talks to me.** The first person has to stand between me and the portal, want something, and be funny about it. (part 2)
2. **No reason to go anywhere.** One thread: town, Vale, Keep, Captain. A star, one line, a mark on the map. (part 2)
3. **The Vale is 40 seconds wide.** Roads won't get longer, so the ground beside them must be worth stopping for: things to find, a cave, a high place. (part 3)
4. **Fights end before they start.** 3 enemies, 5 seconds. They have to build: 5, 8, 14, and once or twice 40. (part 4)
5. **The west is a trap at level 2.** Camps follow the hero's level in the demo, and the hard ones look hard.
6. **The Warrior is the weakest class at level 3 and 4** and the one most people pick first (first card). He needs his elites one at a time, or a bit more to stand on.
7. **The small events:** out in the demo, or part of something you can find.
8. **Nobody notices what I did.** The town has to change after the Captain, and people have to say so. (parts 5 and 6)
9. **It just ends.** (part 6)

## The demo, minute by minute (the plan)
| Minute | |
|---|---|
| 0 to 3 | Applebell. Somebody carried off the supper table last night, with the supper on it. You are asked to get it back |
| 3 to 8 | Petal Landing, first fights, level 2, the first thing you find by yourself |
| 8 to 35 | The Vale: three invitations to a supper (a fight that builds, a cave, a climb), 10 to 12 things to find, three short stories, a village |
| 35 to 55 | The Drowned Keep, the ultimate, the Captain |
| 55 to 60 | His treasure, the closing page, and a town that noticed |

## How long the demo is, measured (Dec 24)
Nobody has played it with a real hand yet, so this is added up from what was measured: walking at the hero's real speed in the real game (`tools/demo/clock.mjs`), fights by bots (`tools/demo/valebot.mjs`, `tools/bots/run.mjs`), and 5,000 words of talk read at 3 words a second.

| | Walking | Talk | Fights | Everything else | Together |
|---|---|---|---|---|---|
| Straight through, one place card | 1 min | 4 min | 6 min | 1 min | **about 12 minutes** |
| All three place cards | 3 min | 6 min | 7 min | 2 min | **about 18 minutes** |
| Everything: 3 stories, 13 things to find, all camps | 8 min | 20 min | 11 min | 6 min | **about 45 minutes** |

A bot never gets lost, never looks at a tree and never opens the Bag. A person does, so I expect 25 minutes for somebody in a hurry and an hour for somebody who looks around. That is a guess. The closing page shows everybody their own time, so the first five people who play it will tell us the truth.

---

# What an early release still needs
Written Dec 24 after building the demo. Honest, in the order that matters. No promises: nobody can know what people will pay before strangers have played it.

**What is there today, measured with bots who play well and never get lost:** Drowned Keep 3 to 4 minutes, Ice Caverns 3, Ember Depths about 5, the demo's story and Vale about 40. That is **about an hour of new things on the way to level 16.** The bosses not yet live and the Redmoon Coast come on top; the Redmoon Coast was not measured here. After that the game lives from playing the same dungeons again for better gear.

1. **Ten strangers have to play the demo.** Not friends. Watch them without helping, and write down where they stop. Everything below may change after that. Bots and pictures can't say whether it is fun, and that is the one thing we don't know.
2. **Four to six hours of new things.** An hour is a demo, not a game. The Vale with this story took one night to build and gives about 40 minutes. The road from level 6 to 20 has no story at all today: Ice Caverns and Ember Depths need a reason to go there, the same way the Keep has one now.
3. **A game that works for people who aren't good at it.** Careful bots win the Keep, clumsy ones lose it 5 times out of 6, and a Warrior still loses the Ice Caverns and Ember Depths at the right level. The demo now helps a little (you stand up in the room where you fell, and it hits 10% softer every time). The rest of the game needs that, or a choice between an easier and a harder game.
4. **It has to run on a normal laptop.** Every number we have is from a test machine. Try it on two or three cheap computers and one phone, and write down how fast it runs and how long it loads.
5. **Heroes must not get lost.** They live in the browser. Clear the browser and they are gone. People who pay need a save file they can keep, or an account.
6. **A way to sell it.** A download for Windows (the browser game in a window of its own) with a store page. No password in front of it. Settings for sound, keys and screen that a stranger finds.
7. **Voices, or a clear choice against them.** The mumble voices work and cost nothing. Half recorded and half mumbled would feel unfinished.
8. **Playing together needs a real test.** The Keep for two works on one machine with a slow line pretended. Nobody has tried it from two houses.

**What would make it worth about ten dollars:** four to six hours that don't repeat, three or four lands with a story each and people you remember, five classes that feel different by level 10, a boss at the end of every land that you tell a friend about, and a reason to come back that isn't only better numbers. As far as I know, games of this kind at that price offer about that much (not looked up). In my opinion the bosses, the look and the writing are already on that level in places. **The amount isn't. The biggest gap is the middle: levels 6 to 20.**
