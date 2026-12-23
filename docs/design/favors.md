# Favors: the people you helped show up

A new system of our own (Claude, Dec 23; the owner asked for "a new system people would like"). It ties stories to fights, so a quest is worth more than gold, and your choices show in battle.

**In one line:** help somebody, and once in a fight you can call them. What they do depends on who they are and on what you chose.

## Rules
- A finished story can leave a favor. Some choices change it, a few lose it. The person says so in their own words.
- One favor is worn at a time (two after your first guild rank 3). Picked on the people page of the journal, changed any time outside a fight.
- One key. A favor is ready at the start of every fight and comes back after 90 to 180 seconds.
- Never needed to win, about as strong as an ultimate at half the size, never better than one another: each is best at one thing (gather, stun, save, reveal, disarm, heal, break).
- 3 to 6 seconds long, seen by both players, and always a small joke or a lump in the throat. They come from off screen, do their thing, say one line, and go. They can't be hurt.
- Everything in data: js/data/favors.js. Rules js/favors/rules.js, looks js/favors/looks/, one file per favor.

## The first ten
| Who | Favor | What you see | What it does |
|---|---|---|---|
| Linnet | **Lights On** | Six street lamps drop out of the dark in a ring and light one after the other, in the order she runs past | Enemies in the light can't hide, dodge or block, and take 20% more. You heal slowly in it. 10 s |
| The Fish Man | **As Fresh as It Gets** | "SQUID!" A cart tips over somewhere above you | Big wet hits in a wide area, and the floor is slippery: everyone who runs falls over |
| Oswin Pell and Local 13 | **Good Evening** | Three members step out behind three enemies and say it | Those enemies run for 4 s, and the next hit on each counts double |
| Tansy | **Nobody Misses It** | Nothing. You see nothing. A button rolls across the floor | The strongest enemy nearby has lost something: its weapon, its trait, or its armor for 12 s. It comes back polished |
| The rooster | **The Ninth Prompt** | He clears his throat. He crows, badly. For one second it is morning | Light rolls over everything: all enemies stunned 2.5 s, the undead burn |
| The Step | **Mind the Step** | One step rises under the crowd. "Sorry. Sorry. Sorry." | Throws everybody up and over; a small stair stays for 8 s: you hit harder from above |
| Bastian and Livia | **Not Tonight** | A lamp boat slides in where you fell and its light goes out instead of you | Works by itself: the first time you would die, you stand up with 35% health. Then a long rest (10 minutes) |
| Big Constance | **Nine** | She counts, out loud, slowly, over the whole fight | For nine seconds you can't go below 1 health, and every wound you take makes your next hit heavier |
| Seventeen (or his tune) | **Handle, Then Head** | A brass hand mends your weapon mid swing, or a tune plays that you almost know | All your cooldowns are done, or: enemies slow to the tune and hit on its beat, so you can read them |
| The whole street | **The Haul** | Three stamps from far away. A red rope runs through the fight, and sixty strangers lean back | Every enemy in sight is dragged into one line in front of you. Only after main quest 8 |

## Why it's worth it
- The world remembers you, and says it at the moment you need it.
- Two players bring different friends, because they made different choices.
- Every new land adds a few. No numbers creep: favors never get levels, only small changes from the story.

## As built (what differs from the table, and why)
- **Keys:** C calls it, V the second one. Shift + C or a right-click on the slot opens "People who owe you one". Not Tonight works by itself.
- **Choices show:** an answer in a story changes one small thing about its favor, never its strength (`answers` in js/data/favors.js: `when`, `why`, `set`, `look`).
- **Once in a fight:** a new fight makes a favor ready again if it was called at least 45 seconds ago; in one long fight it comes back after its own rest.
- **Words** live in js/data/lines/favors.js. **Moments** (when what happens, for the rules and the picture alike) are `BEATS` in js/data/favors.js.
- **A blow that would kill** is caught by a ward in `G.wards`, so nothing in combat.js knows about favors. Enemies are led with `e.calm`.
- **Bodies and clothes** are the land's own (js/land/people.js, js/data/people/redmoonDress.js): change somebody's hat there and it changes here too.
- **A new favor:** an entry in js/data/favors.js, its lines, a look in js/favors/looks/, sounds in js/favors/sounds.js, an icon in js/favors/icons.js, then `node tools/favors/check.mjs` and `node tools/favors/portraits.mjs`.
- **Look at one:** `favors-test.html?favor=<id>`, or in the real game `?play&wave=2&favor=<id>` (`<id>:<answer>` for one of its versions, `all` for everybody).
