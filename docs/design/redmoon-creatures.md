# The Redmoon Coast's own creatures

The owner, Dec 23, 11:40 am: "How are the creatures looking? Do we need to make some more?" Honest answer: the bosses and the dungeon's creatures are our own, but the 16 camps in the open still use the Sailors, Skeletons, Crabs, Archers and Frost Titans of the first zones. They don't belong here. These six take their places.

**The one idea they share:** nobody on this coast has let go of anything for a hundred years, and by now the *things* have started to do it, too. Nobody is evil. Each one can be read from its outline alone, does one thing no other enemy does, and has one trick a player learns after two or three fights.

**Two moods (the owner, 12:21 pm: "can you make them not so cutesy all the time?"):** the terraces may stay playful. **The gorge and the moor are menacing:** the same six ideas, but nobody winks. Dark, worn, sharp, larger than you'd like, slow to turn their heads. What's funny up there is only what you think afterward.
- *Downspout:* wet black stone, a jaw that opens much too far, no arms to speak of. The green light sits deep in the throat.
- *The Stray Gate:* tall wrought iron, two meters, the bars end in points like teeth, one post drags. The red latch is an eye until you're close enough.
- *Stack:* seven black standing stones with moonlight in the joints, taller than a house door, and it turns its whole body to look at you.
- *The Good Coat:* a long black mourning coat, nobody in it, the sleeves too long. It doesn't hurry.

| Creature | Lives on | Takes the place of | Outline | Glow |
|---|---|---|---|---|
| **Grudge** | Terraces | Sailor (swarm) | A fat bunch on four curly tendrils | wine violet |
| **The Straw Boss** | Terraces, vineyard edges | Archer | A cross on one leg, with a hat much too large | candle gold |
| **Downspout** | Gorge, aqueduct, beach | Crab (tank) | A squat stone waterspout, mouth first | bay green |
| **The Stray Gate** | Moor, east rim | Skeleton | A garden gate walking on its two posts | moon red, on the latch only |
| **Stack** | Moor, villa yard, cairns | Frost Titan (big one) | Seven round stones, one on top of the other | moon red, in the joints |
| **The Good Coat** | Moor at night, near farms | the second Archer on the moor | Washing on a line, with a wind of its own | lamp blue |

## 1. Grudge (swarm, 3 to 5)
(Called Sour Grapes at first. A known game has villains with nearly that name, so it changed on Dec 23. In the code it is still `sourGrapes`.)
Harvest was called off a hundred years ago, and they've never gotten over it. A bunch as tall as your knee, on curly tendrils, with a leaf for a collar. The faces are only two darker grapes that frown.
- **Does:** hurries at you and bumps. Every few seconds one of them jumps (tell: it squashes flat, 0.5 s).
- **Trick:** when it's beaten, it bursts, and five grapes roll off in a star. Enemies who stand in the juice are slow for 3 s, and so are you. Beat them on top of the big one.
- **Falls:** plop, and one last grape rolls a little way and stops.

## 2. The Straw Boss (shooter)
He was put up to scare the birds. They moved in with him, and now they do the work and he gives the orders. One wooden leg, a coat full of straw, a hat with a nest in it and three birds.
- **Does:** points at you, and the three birds fly along that line, there and back (tell: he stretches out one arm, and the line shows on the ground, 0.8 s).
- **Trick:** the birds are what holds him up. While they're out he's only straw: he sags, can't point, and everything counts half again as much. Hit the birds on their way back and they scatter: he stays down for 4 s.
- **Falls:** he goes stiff, stretches out both arms, and three birds fly up out of him.
(My first idea was that he throws his hat and it comes back. A small game called Scarecrow Jack lives on exactly that, so it's gone.)

## 3. Downspout (tank)
A stone waterspout that got tired of the view and climbed down. All mouth, short arms, moss on its back, a bucketful of water inside: you can see how full it is, because it glows green from the throat.
- **Does:** spits a jet, 7 m long, 1.2 m wide, that pushes you back 3 m (tell: the cheeks fill and the lane shows, 1 s). Three of them, and it's empty.
- **Trick:** empty, it coughs dust, its armor is gone, and it waddles to the nearest water. In water it fills up again, so stand between it and the brook. Full, its front takes only a third.
- **Falls:** it sits down, and turns into what it always was. Water runs out of it for a while.

## 4. The Stray Gate (runner)
Somebody left it open once, and it followed them home. Two posts for legs, five bars, one hinge that needs oil. You hear it before you see it.
- **Does:** runs at you, swings wide open (tell: the creak, 0.7 s, and the latch lights up red) and slams shut, 2 m in front of it. That hurts and stops you for a moment.
- **Trick:** while it's open, go *through* it: walk or dodge between the posts. It snaps shut behind you, bolts itself, and stands there rattling for 4 seconds. A bolted gate can't do anything.
- **Falls:** the hinge gives, and it lies down flat, politely.

## 5. Stack (the big one)
Somebody piled up seven stones on the moor to remember a thing, and forgot which. It's looking for whoever knows. 2.6 m tall, wobbling, the joints glow.
- **Does:** takes its top stone and rolls it at you, 9 m, in a line (tell: it reaches up, 1 s). And it falls over on purpose: a slam, 3 m around (tell: it leans, 1.2 s), and then it has to pile itself up again.
- **Trick:** every seventh of its health costs it one stone. The shorter it is, the faster it gets. Stones that lie around hop back to it if nobody stands near them, so stay close and it can't grow.
- **Falls:** one small round stone is left. It turns once, as if it had remembered, and stays where it is.

## 6. The Good Coat (support, 1 to a camp)
It was only for Sundays, so it was never worn. It hangs on a piece of clothesline that nobody is holding, and wants to be of use.
- **Does:** nothing to you. It puts itself around another enemy: whoever wears it takes a third less, and is very well dressed (tell: it opens wide, 0.9 s).
- **Trick:** push or dodge into whoever wears it, and it slips off and lies there, crumpled, for 5 seconds. Beat it alone and early.
- **Falls:** it folds itself. (The Hanger-On in the dungeon does the same: they're family.)

## Numbers
The budget of a camp stays what it is: each one has the health, damage, experience and gold of the enemy it replaces (js/data/enemies.js), times what its trick gives or takes. Levels, elites, rares and drops work as for everybody.

## For the builder
- Bodies like tools/atelier/redmoon/check_bodies.py: bones, no clips, moved by the rules, so every blow lands when it's drawn. At most 2,500 triangles each, one painted picture for all six.
- Brains like js/dungeons/checkFoes.js. Elites and rares need the outline and the glow on the new bodies.
- Souls: every enemy has one (js/data/souls.js). For now they give the soul of the enemy they replaced. Their own souls are the next step, and touch the whole game: ask on docs/ONE_WORLD.md first.
- One picture of all six on one line, in black: if two of them could be mixed up, one of them changes.

## Checked for lookalikes (Dec 23)
Searched on the web: a scarecrow who throws something, a walking gate, a pile of stones that loses stones, a waterspout, a bunch of grapes. Stone waterspouts that come alive are in many games and in old stories; ours is a tank with a bucketful of water, not a winged demon that wakes up, so keep it round, wingless and thirsty. Nothing came up for the walking gate or the coat. The builder searches each finished look once more.

## Built (Dec 23)
All six are in the game and stand in all the camps (js/data/land/redmoon.js `camps`).
- **Files:** numbers and moves `js/data/land/redmoonFoes.js`, shared part `js/land/foes/foes.js`, one brain each `brains.js`, bodies `bodies.js` (sculpted by `tools/atelier/redmoon/wild_bodies.py`), birds, stones and juice `leftovers.js`.
- **See them:** `redmoon-creatures-test.html?look` (all six, `&state=wind:.8`, `&ink` for black outlines), `?kind=stack&n=1`, `?elite`, `?rare`, `?camp=moor5`.
- **Measure them:** `tools/land/foes.mjs` (bots on a fast clock). Heroes of level 20 to 40 hit so hard that a camp with the old numbers fell in 1 second. So health is 2.6 to 8 times that of the enemy each one replaces (`tough`), damage 1 to 1.6 times (`bite`), and elites get less on top (`eliteHp`). Experience and gold are unchanged.
- **Changed from the plan:** the scarecrow's hat is pushed back and two of his birds sit on his arms, or from above he was only a hat. The gorge camps have no coats, the villa yard has gates and a coat. A dry waterspout with no water within 16 m sits down and fills up slowly by itself.
- **Lookalikes checked:** a grape plant in Plants vs. Zombies bursts into eight grapes that bounce and hurt. Ours is an enemy, its grapes hurt nobody, and the trick is the sticky juice. Nothing close for the other five.
