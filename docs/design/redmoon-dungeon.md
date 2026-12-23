# Just for Now: the dungeon under Stairwater

By helper story, Dec 23. **Written as data, no code yet.** Rooms: `js/data/dungeons/checkroom.js`. Enemies, bosses, voices from the walls: `js/data/dungeons/checkroomFoes.js`. The story: `js/data/quests/redmoon/justForNow.js`. Check: `node tools/dungeons/check.mjs`.

## The idea in one line
**On the night of the flood everybody left what they couldn't carry at the checkroom, "just for now, until morning". It hasn't been morning since. Nine thousand and four things are still down there, and item number one is a girl.**

You can't go in unless you've been checked. So you get a tag on your wrist: ONE HERO. SLIGHTLY DAMP. JUST FOR NOW. From then on you're one of the things that nobody has picked up yet.

- **Way in:** a small window in the market wall, one step above the brass line (`checkroom` in places.js), Mr. Latch behind it.
- **Level** 24, after main quest 1. First visit about 30 to 35 minutes, later 10 to 12.
- **What it looks like:** a warehouse for a whole city. Canyons of shelves, dust sheets, trunks, brass lamps with green glass, a red rope along every wall. Warm brown, brass and deep green, dust in the light. The only red thing in every room is the rope.
- **What you hear:** a barrel organ far below that plays the same eight bars. It gets closer. You notice it when it stops.

## The one mechanic: the Line
Everything that opens hangs on **one red rope** that runs through the whole building.

| | What happens | Where |
|---|---|---|
| **Taught** | Pull at a hook (hold the key, walk backward 4 m), the gate goes up. Hook the rope: it stays up | Room 2 |
| **Twisted** | There's only so much rope: one loop. Open the next gate, and the one behind you drops with a bang. So you go on without a way back, and moths eat the rope | Porch, room 3 |
| **Built on** | A second loop (a girl's jump rope). Two of three rolling shelves can be open at a time | Room 5 |
| **Turned on its head** | The last door has four ropes hooked to it, and it's shut *because* they pull. Every pull makes it shut tighter. Unhook all four and it rises by itself, and so does every gate in the building, all the way back to the entrance | Under T |
| **Paid off** | The last boss throws you the end of his rope: a tug of war that no strength can win. Let go | The Big Hoist |

**For the builder:** no rope physics needed. A gate is open or shut. `held` is a list of hooks in the order they were pulled, never longer than `loops`; pulling one more drops the oldest. Gates have three kinds: `pulled` (open while held), `let` (shut while held), `latch` (once open, stays open). The rope on the wall is a drawn line that goes tight and red where it's held and hangs in a curve where it isn't. A hook always works, so nobody can lock himself in: the check walks all 26,101 states and finds a way to the end from each one.
**No words on the screen for any of this.** Under the four hooks of the last door the stone is worn from people pulling. Around the door, dust falls whenever it's pulled *shut*. That's the hint. After 90 seconds a horn says, very quietly: "Please don't let go of that."

**White ropes** are something else: they hold up heavy things. Hit the hook and the bathtub comes down.

## The map
```
            6  The Big Hoist (round, 24)
            |
            Under T (6 x 16)   <- let go, and every gate below goes up
            |
            5  Long-Term (24 x 18), the Head Porter
            |
 3 Heavy    4  Live Animals (18 x 14), rest ----- shortcut ----- 1
 (22 x 16) -+
   |  \ secret 2 (below)
 porch
   |
 2 Small Items (20 x 16) -- secret 1
   |
 1 The Counter (16 x 12)
```
Sizes in meters, x to the right, z toward the camera. Every room fits our camera (24 at most), no corridor is narrower than 5, all doors are at the top or the sides. The exact spot of everything is in `ROOMS`.

## Room by room
### 1. The Counter, 16 x 12. Calm, 2 minutes
- **First thing you see:** a wide counter with one small lamp, and behind it, in the dark, shelves that go back so far that they get blue.
- **Plan:** the counter crosses the room (10 m). On the right a flap, closed. On the left a barred gate with light behind it: you hear a watering can. That's the shortcut from room 4.
- **What happens:** the talk, the tag. The flap goes up. Nothing to fight.
- **Two players:** two tags. The second one says ONE FRIEND OF THE ABOVE.

### 2. Small Items, 20 x 16. Taught, 5 minutes
- **First thing you see:** three aisles, and at the far end a gate with a red hook next to it, lit.
- **Plan:** two shelves (8 m long) make three aisles. Gate A at the top in the middle, its hook top right. Bottom left a second hook with a sign: PLEASE DO NOT UNHOOK.
- **Fight:** as you pull, the coats on the rail behind you raise their sleeves: 4 Hanger-Ons. You find out that you can't fight with a rope in your hands, so hook it or drop it. After the gate: 3 more and 2 Inside-Outs.
- **Reward:** gold and an umbrella (a back piece, only for looks) out of the stand, after the fight.
- **Two players:** one pulls, the other keeps the coats off. Three and four: the aisles, one each.

**The porch, 5 x 5.** Two gates, two hooks. Open the second, and the first drops behind you. Nothing else happens in here. Let it sink in.

### 3. Heavy Goods, 22 x 16. Used against them, 6 minutes
- **First thing you see:** a piano hanging in the air above the middle of the room, turning slowly. Below it a worn spot on the floor.
- **Plan:** four loads: bathtub left, piano in the middle, grandfather clock at the back, stove on the right. The hook for each is 4 to 6 m to the side, so that you're never under it yourself. The exit is on the right, **its hook is on the left wall**, 20 m away.
- **Fight:** first 2 Porters and 3 Hanger-Ons. When you pull the exit open: 2 moths go for the rope. You've got 8 seconds, or you hit them first. Then 3 Porters, a pair of Loose Ends, one moth. A falling load does three times what a big blow of yours does. It can be pulled up again (4 seconds), as often as you like.
- **Reward:** a chest with a weapon, under the bathtub. You have to pull it up to get in.
- **Two players:** one is the bait under the piano, the other stands at the hook. Say when.

### 4. Live Animals, 18 x 14. Rest, 4 minutes
- **First thing you see:** a hundred small cages, all of them open, and a bowl of fresh water in front of every one.
- **Plan:** cages at the back and on the right, a stove that's lit, a bench. A tortoise in the middle of the way.
- **What happens:** you meet Tibby. She gives you her jump rope: **the second loop**. The barred gate to room 1 can be pushed open from here and stays open.
- **Reward:** full health, potions, a checkpoint.
- **Two players:** the second person can pet the tortoise. He notices when you're back from room 5.

### 5. Long-Term, 24 x 18. Hardest, then the Head Porter, 8 minutes
- **First thing you see:** a wall of shelves as wide as the room, on rails, and something big walking along behind it. You see only his cap.
- **Plan:** three shelves lie across the room and make four lanes, each about 3 m deep. A shelf rolls aside as long as its hook is held, and the gap is at the far end: left, right, left. You've got two loops for three shelves. So by the third you give up the first one.
- **Fight:** lane 2: 2 Porters and Loose Ends in a narrow lane, which is a gift. Lane 3: 3 Inside-Outs, 2 moths, 3 Hanger-Ons. Rolling shelves push everybody in front of them, enemies too.
- **The Head Porter** (75 seconds): in the last lane the shelves roll back to the walls, and it's one room. He keeps handing you things. At the end he holds out a bed to you with both hands: "Hold this." Take it, and it's over.
- **Reward:** his badge (a belt piece, looks only), and the way on. After him it's completely quiet. The organ stops too, for as long as you're in the next hallway.
- **Two players:** one holds a crate while the other fights. He only ever hands things to whoever's nearest, so you can decide who that is.

### Under T, 6 x 16. Quiet, then the turn, 2 minutes
- **First thing you see:** drawers to the ceiling with brass letters, and at the end a door with four red ropes on it, all tight.
- **What happens:** the drawer. Then the door. When the last hook is off, nothing happens for one second. Then it goes up, and behind you, one after the other, further and further away, every gate in the building goes up. Bang. Bang. Bang. And light from the market comes in.
- **Reward:** the straight way back. If you lose against the last boss, you start again here.
- **Two players:** two hooks each. With one person still pulling, it doesn't open. You have to talk.

### 6. The Big Hoist, 24 round. The end, 5 minutes
- **First thing you see:** a crane with four arms, a wardrobe, a bathtub, a piano and a clock hanging from it, and up in the middle a desk with a lamp and a small old man.
- **Fight:** `onHold` in the foes file. He's never hurt and never the target. He says "please" before every blow.
- **After:** the choice (below). Then the shutters go up.
- **Reward:** the chest is a trunk with your name on it, checked in this evening. In it: the best loot of the run, and the first time **the Claim Ticket** (an accessory that hangs from the belt and flips over in the wind).
- **Two to four players:** one more arm moves at a time for each two players. In the tug of war everybody's on the same rope, and everybody has to let go.

## Three secrets
1. **Small Items:** when you pull the first gate, the rope slips off the hook with the sign, and a gate behind you goes up. You hear it. Look back. *(It quietly tells you the end of the dungeon.)*
2. **Heavy Goods:** the floor under the piano is boards. Drop it twice.
3. **The small box:** one Porter carries a box, FRAGILE. PLEASE DON'T PUT DOWN. Carry it to Live Animals without putting it down once. It's lettuce. The tortoise gets up. He's been sitting on a pet egg.

## The story, and the choice
Tibby's mother left her there "just for a minute" and went back down for her hat. In the drawer under T there's a ticket, a small hat, and a label in Mr. Latch's handwriting: both found on the stairs, the same night. He's always had it. He couldn't say it.
At the end you have the ticket in your hand:
| You | What happens | Afterward |
|---|---|---|
| "I'm here to pick up one girl, please." | She knows that you aren't her mother. "Okay. You're late." | She sits on Bet Lowe's lemon cart |
| Give her the ticket | She goes around to the front and picks herself up | She runs the window. He sits outside |
| Give it back to him | He tells her himself | A bench with three places, one of them kept free |

None is better, and nobody says so. If the moon was let go, she has a loose tooth on your next visit.

## Coming back
The rooms, the secrets and the bosses stay where they are. What changes: which loads hang in room 3, which lane has the moths, one rare guest (a Porter carrying another Porter), and what the horns say. The hoist now runs by itself, because nobody can find the brake, and Mr. Latch stands next to you and is sorry.
**Time on a second visit:** the shortcut takes you from 1 to 4. Then 5, Under T, 6.

## For whoever builds it
1. Gray boxes first: rooms 1, 2, porch, 3. If hooking a rope and losing the way back isn't fun in gray, stop and tell me.
2. New bodies: Hanger-On (a coat, cloth only), Inside-Out (an umbrella), Porter (a gray man and seven trunks that come off one by one), moth, Loose Ends (two balls and a line), Head Porter, the hoist. None of them needs a face.
3. "Holding" is one state for the hero: slow, no attacks, one key to put down or throw. Porters, the Head Porter, the hoist, the lettuce and the last rope all use it.
4. The dungeon tells the story what happened with five facts (`FACTS`): `hero.story.done['redmoon.checkroom.small'] = 1`, and so on. Inside, it puts Mr. Latch and Tibby at the places in `people`.
5. Levels: put the numbers of the foes through the same scaling as the other dungeons.

## Checked for lookalikes
Searched on the web: a checkroom dungeon with unclaimed luggage; "Just for Now" as a dungeon or quest; one rope that opens gates; an enemy that hands you things; a child left at a coat check with a ticket. Two games that came up were opened: *Check in the Back* (a funny lost-and-found job at a fan convention) and *Rope Dungeon* (you lay loops of rope around poles). Neither is like this.
**Known cousins, on purpose kept at a distance:** a baby found in a bag at a station cloakroom is an old comedy, and waiting rooms with numbers for the dead belong to a well-known film. So: no numbers being called, nobody here is dead, and it's a checkroom with a rope and not an office. Monsters made of junk exist in many games, so our last boss is a crane and not a figure.
Inside our own land: the house in "Everything Must Stay" also keeps things. That one is about somebody who can't throw away, this one about somebody who made a promise.

## My scores
| Part | Score | Weakest point |
|---|---|---|
| The idea and the story | 9.5 | None that I'd change |
| The rope, and the door that opens when you let go | 9.5 | Must be understood without a word. Test that first |
| Heavy Goods | 9 | Needs a good thump |
| The Head Porter | 9 | Holding things has to be funny, not annoying: never longer than 2 seconds against your will |
| Everything on Hold | 9 | The tug of war works once. After that it's a joke you share |
| The secrets | 9 | The lettuce is long |
