# 20. A world that feels as big as Xenoblade, in a browser (deep dive, Dec 25, 2026)

**What the owner wants:** the feel, not the size. No zone has to be as big as Xenoblade's. A cave you walk into that turns out to be as big as the land you just left is great, and a loading screen in between is fine if it is fun. He also likes: looking down on a world that is mostly flat pictures, climbing a vine out of a forest and walking on paths above the treetops, and a flying creature nobody has ever seen, diving through the trees. No flying whales.

**How far to trust this:** other people's games were read about, not played. Our own code was read, and the lands were measured with a small script. Nothing was changed in the game and nothing was tried on a real graphics card. Scores are my judgment.

## The short answer
1. **We are closer than I said.** Two lands already have real heights, and three bridges can be crossed over and under (table below).
2. **The feel comes from what you see far away and can walk to.** Our lands don't show each other yet. That is the biggest gap, and a cheap one to close.
3. **Far trees should be flat pictures.** Free, licensed code for it exists and fits our version of Three.js.
4. **Every trip between lands is a new page.** So a load can't vanish, but it can be hidden inside a cave or a climb, and we already built the first one (`squeeze`).
5. **The treetop land is a 9.5.** It suits our height system very well.

## What Tidefall has today
| Thing | Bellwake | The Dandledown | Redmoon |
|---|---|---|---|
| Size | round, about 264 m across | 390 x 366 m | 390 x 360 m |
| Ground a hero can stand on | about 55,000 m² | 83,000 m² | 83,000 m² |
| Heights | flat | real, from -5 to 40 m | real, from 0 to 42 m |
| Over and under a bridge | no | The Eyebrow, 8 m of room below | The Broken Aqueduct 15 m, Fishwife Bridge 6.6 m |

**Correction:** earlier today I told the owner that the whole game is flat and hills are only drawn on top. For the two newer lands that is only half true. Fighting is still worked out flat, but heroes have real heights there, cliffs stop them, and bridges have two layers (js/land/heights.js). What is really missing:
- **Bellwake and the dungeons are flat.**
- **Two layers exist only at bridges.** A big cave directly under a land you can also walk on doesn't work, so a cave has to be a land of its own. That is exactly what the owner is fine with.
- **No jumping, falling or climbing yet** (see topic 19).

Already here and useful: far scenery round the Dandledown (js/land/bloom/farWorld.js), the butterfly's view from above, lookouts, near ground painted in the background by a helper (`Worker`), every effect drawn once behind the loading screen, and the round dandelion heads are flat pictures already.

## What the others do
| Who | What we learn | May we use the code? |
|---|---|---|
| [Lunexus](https://discourse.threejs.org/t/lunexus-online-a-browser-mmorpg-built-with-plain-three-js-mobile-first/97866) | 3 km world in 100 m squares, built by a helper in the background. All surfaces prepared while loading. Models stay on the player's machine after the first visit | No code shared. Method only |
| [EverRealm](https://discourse.threejs.org/t/everrealm-a-first-person-retro-fantasy-rpg-in-the-browser/94518) | People far away are flat pictures, real ones from about 40 m, back to flat past 65 m, so nobody flickers at the border. Quality steps down by itself when it runs slowly and never climbs back alone | No code shared. Method only |
| [Cinevva, 30 parts](https://app.cinevva.com/id/blog/2026-02-25-open-world-browser-series-guide) | Flat trees that keep the right light, not drawing what a hill hides, a camera that respects walls | Source can be read, but I found no license. Learn, don't paste |
| [octahedral-impostor](https://github.com/agargaro/octahedral-impostor) | Turns any model into a flat picture that is right from every side and from above | **Yes, MIT.** Unfinished: its light from above still has a known fault |
| [instanced-mesh](https://github.com/agargaro/instanced-mesh) | Thousands of trees, each with a near, middle and far version | **Yes, MIT.** Use 0.3.15: from 0.3.16 on it needs Three.js 0.186, we are on 0.170 |
| [ez-tree](https://github.com/dgreenheck/ez-tree) | Makes trees with simpler far versions | **Yes, MIT.** Its style isn't ours, our own trees look better |

**Two warnings from Cinevva** ([part 19](https://app.cinevva.com/blog/2026-05-04-open-world-browser-part-19-imposters)):
- A flat tree needs the right set of photos. Their first version kept snapping to a photo taken from slightly above.
- The smooth version costs about 9 MB of graphics memory for each kind of tree, the simple one about 1.6 MB. So: few kinds of far trees, not twenty.

**Not drawing what a hill hides** ([their test](https://app.cinevva.com/blog/2026-05-19-terrain-occlusion-culling)): about half of the grass is gone when you skip what is behind the camera, and another 60 to 80% of the rest when hills count too. On top of a hill it helps only 5 to 10%. It works in our kind of browser drawing.

**This changes older advice.** Topic 14 left flat trees out, "our camera looks down, so there is hardly any far away". With a camera behind the hero that is no longer true.

## How Xenoblade does it
From [a close look at Gaur Plain](https://sourcegaming.info/2024/02/16/center-stage-gaur-plain-xenoblade-chronicles/) and [an interview with its makers](https://iwataasks.nintendo.com/interviews/wii/xenoblade/1/3):
- **Lands show each other.** Nearly every outdoor area can be seen from another one. You look up at something you reach hours later.
- **Two levels in one land,** with a bridge between them, and a secret place high up that looks back down.
- **The main road is narrow.** It feels open because caves, tunnels and platforms lie beside it.
- **Monsters far too strong walk around in the open,** so you plan your way.
- **The far edge is never empty.** Something waits there.
- **Many small things are made by rules, not by hand.** For the third game the team went from one or two thousand handmade pieces [to 100,000](https://www.videogameschronicle.com/news/monolith-soft-says-procedurally-generating-assets-in-xenoblade-chronicles-3-reduced-man-hours-considerably/), and people still made the originals and the last corrections.

**Couldn't confirm:** the owner's guess that everything outside the first game's map was a flat picture. It is a normal trick and very likely, but I found nobody who took the game apart and wrote it down.

## Our rules for a big land
1. **One thing you can see from almost everywhere,** and really walk to.
2. **At the exit of every land, show the next one.** Behind you, show the last one.
3. **At least two levels,** and one place where you look down on where you were.
4. **Something strong in plain sight** that you should come back for.
5. **Every far corner holds something.** If we can't fill it, we make the land smaller.
6. **Never the whole land in one picture,** except from a lookout. Hills, bends and gates hide the rest, and what is hidden isn't drawn.
7. **About 400 to 600 m is enough.** At our running speed (6.5 m a second) 400 m is a minute straight across, much longer with hills and detours. One bigger land costs more than two lands with a cave between them.

## The tricks, best first
| # | Trick | Score | Work | Today |
|---|---|---|---|---|
| 1 | **A small copy of every land** for the lands around it: one rough shape with the painting we already make for the map and the far ground. You see Redmoon's hills from Bellwake, for real | 9.5 | Medium | No |
| 2 | **Trees in three versions:** whole, simple, flat picture, mixed softly | 9.5 | Medium | No |
| 3 | **Cave mouths, climbs and cracks instead of portals** (next chapter) | 9.5 | Small to medium each | One, `squeeze`, off |
| 4 | **Skip what a hill hides** | 9 | Medium | Hardly |
| 5 | **Fetch the next land early,** as soon as the hero walks toward the exit | 9 | Small | No |
| 6 | **Keep models on the player's machine** after the first visit | 8.5 | Medium. Must notice updates, or players see old files | No |
| 7 | **Quality that steps down by itself** | 8.5 | `autoSharp` exists, more steps could follow | Partly |
| 8 | **Far creatures as flat pictures or simple shapes** | 8 | Medium | No |
| 9 | **Pictures that stay packed on the graphics card** (KTX2) | 7.5 | Medium. Was a 6 while only one land was open to view | No |

## Loading that feels good
**How it works now:** each land is its own page. When you leave, everything is thrown away and the next page starts from nothing. Good: memory is always clean. Bad: there is always a wait. Our own bar gives about 40% of that wait to drawing everything once so fights don't stutter, so faster downloads alone won't remove it.

| Idea | Score | Notes |
|---|---|---|
| **Walk into the dark.** The hero goes into the cave by himself, the camera sinks behind him, it gets black. The loading picture is that same tunnel. Then light, and the new land opens up in front of you | 9.5 | `squeeze` does this between Bellwake and the Dandledown, scored 7.4 by fresh eyes. Making that one great comes first |
| **Climb a vine or a rope.** Leaves close around the picture, load, then his head comes out above the treetops | 9.5 | Same machine, another picture |
| **A loading picture that moves:** a torch sinking down a rope, roots and bones passing by, the bar is how deep you are | 9 | Must be the kind of movement the browser does alone (like our zone titles), or it stutters |
| **Every way in gets its own:** cave, vine, boat, crack | 8.5 | Never the same picture everywhere |
| **A few lines of the place's story,** or a short tale after a big boss | 8 | Text always works. Whether a voice may start by itself depends on the browser |
| **A small game while you wait** | 5 | Fun on paper. The browser is busy building the land, so buttons would answer late. Not for us |
| **Two lands open at once, no loading at all** | 5 | A rebuild of how lands start and end. Only if the rest isn't enough |

## The land above the treetops (9.5)
- **It is a cliff land upside down.** The paths, platforms and rope bridges are the ground, everything else is "you can't stand here". js/land/heights.js can already do that, bridges over and under included.
- **The green below is not a forest.** Close to the paths: round humps with real leaves. Farther out: one bumpy surface with painted treetops and wind running over it. Far away: flat, in the haze. No trunks at all, except the few giant ones you walk around.
- **A completely flat green carpet won't do near the paths.** It would look like a lawn. About 25 m around you needs real shape.
- **The forest below is a land of its own.** You climb a vine, that is the load. The same giant trunks stand in the same places, so you know where you are.
- **Falling:** the picture goes dark for half a second and you stand at the last safe spot, as planned in topic 19.
- **What to do up there:** nests, wind that carries you, something shaking the leaves that comes closer, a hole in the green with light coming up.

## A creature nobody has seen (names are only working names)
| Creature | Score | Why |
|---|---|---|
| **Foldwing.** A giant heron whose wings open and close like paper fans. It folds shut into a spear, drops straight through the leaves, and pops open again coming up, leaves flying everywhere | 9.5 | You know it from far away by its shape. The dive is exactly his picture. Few moving parts |
| **Spinner.** A beast with one single wing, like the seeds that whirl down from maple trees. Whole herds spin down slowly, land, wind themselves up and shoot back into the sky | 9 | Brand new and a little funny. Very cheap: the body only turns. Great as a crowd far away |
| **The one under the leaves.** You never see all of it. Long mossy loops rise out of the treetops and sink again, like something swimming. One day it is a world boss | 9 | Cheap (only loops), and people will talk about it. Snakes themselves are common, so its secret has to be what the head looks like |
| Pterodactyl | 6 | Works, but everybody knows it |

**Together:** Spinners far away, one Foldwing every minute or two, the loops only rarely.
**Good to know:** Bellwake already has a flying whale, Orison, its world boss. The owner decides whether he stays.

## What the camera test should show (added to topic 19)
1. **Over and under a bridge.** Use The Eyebrow in the Dandledown, it is there already. Does the camera behave below it?
2. **A big land.** A plain test ground 1 km wide with thousands of trees in three versions, only for measuring. If it runs well there, every real land will. The height grid would be about 7 times the Dandledown's, so use 1 m steps instead of half a meter.
3. **A view.** Bellwake's small copy standing beyond the Dandledown.

## In this order
1. The camera test. Everything else depends on his yes.
2. Trees in three versions, and the small copies of the lands (1 and 2 in the table).
3. The pass between Bellwake and the Dandledown to a 9, with early fetching.
4. The crystal cave under the Dandledown as the first "as big as the land you left" cave.
5. The treetop land, first as a small gray piece with one vine, one path and one Foldwing.
