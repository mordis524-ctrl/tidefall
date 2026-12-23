# The big research deep dive

Written Dec 22 (night) by Claude with the owner. The research chat works from this file. Topics 11 and 12 were added at 9:10 pm, topic 13 at 9:20 pm. It looks things up and writes advice. It never changes the game.

## Rules
- Only write inside `docs/research/`. Don't touch game code, docs/NEXT_PLAN.md, docs/TONIGHT.md, docs/STORY_BUILD.md or HANDOFF.md. Get the newest main before every save.
- One file per topic, saved to GitHub as soon as it is finished, in the order below. The building chat reads topics 1 to 4 tonight if they are there.
- At most 2 helpers at once, because the building chat needs the rest.
- The repo is public. Story secrets never go in it.
- Already researched, so read it and don't repeat it: docs/design/rpg-world-design.md, bellwake-exploration.md, REDESIGN.md, BOSSES.md, town.md, treasure-gambler.md, docs/LOOK_STANDARD.md.
- Look at real sources: talks and articles by game developers, player discussions, and working code. Say where each fact came from. Say plainly when something is only an opinion.
- Learn from other games, never copy them. No names, art, sounds or text from other games.
- Code found on GitHub: write down its license. Only MIT, BSD, Apache or CC0 can be used. No license means we can't use it.
- It has to run in a browser with Three.js, with no build step, for 2 to 4 players, seen from our fixed high camera.

## What every topic file has
1. The short answer first, in 5 lines or fewer.
2. A table of ideas: what it is, which game or source it comes from, a score out of 10 for Tidefall, and the cost (small, medium, big).
3. What will NOT work for us, and why.
4. "Build this first": exact steps a building chat could follow, with the files it would touch.
5. Questions only the owner can answer, 5 at most.

## Topics, in order
**1. Attacks, weapons and ultimates that feel amazing.** What makes a hit feel strong: the wind-up, the pause on impact, camera shake, light, enemy reaction, sound and what stays on the ground after. How ultimates look bigger than everything else without hiding the fight or slowing the game down. Go through each of our starting classes (js/data/classes.js) and score every ability and ultimate as described in the code, then say what to change. Ultimates matter most, then basic attacks, then the rest.

**2. Bosses that are hard, fair and look devastating.** Entrances where the boss does one thing only he does, with his name styled to fit him, like a Souls game: how long, how to skip, how it works in co-op. How attacks look and sound heavy. How to be hard without being unfair. Go through the Ice Giant, Drowned Captain and Forge Tyrant move by move (docs/design/BOSSES.md, js/data/bossKits.js) and say what to change. Include what makes a boss sound huge, and compare ways to get better sounds than ours, with prices.

**3. Trees and big things that hide the hero.** Today trees shrink near the hero in the open world, and the owner doesn't think it works. How other games with a high camera handle forests and tree clusters: fading, see-through circles, outlines through leaves, keeping paths clear. Pick one for us and explain exactly how to build it cheaply for hundreds of trees. js/kit/caveKit.js already cuts away cave rock in front of the camera.

**4. Dungeons and lands that don't feel the same.** Test players asked if every dungeon is the same. Every land has at least one cave, and a very big land can have several. Give at least 8 dungeon styles that play differently, not just look different (for example: one huge room, a climb, a flooded level, a chase, a dark level lit by a torch, a boss that hunts you). Say which style fits the Drowned Keep, Ice Caverns, Ember Depths and Bellwake's first cave. Also how open-world enemies should already be standing there when you arrive, and how groups of them are placed.

**5. Items, affixes and balance.** Read "Items and looks" in docs/NEXT_PLAN.md first: the color order and number of affixes are decided. How games build affixes (Diablo 2, 3 and 4, Path of Exile, Last Epoch, Grim Dawn, Torchlight), whether prefixes and suffixes are worth having for us, which affixes players love and which they ignore, how much power each color should add, and how to keep one lucky item from breaking the game. Give a first list of 24 affixes for Tidefall that change how you fight, and simple math for keeping them balanced. Remember that Tidestones already give stats.

**6. The blacksmith and the other shopkeepers.** What makes players happy to visit a shop again: upgrading, salvaging, unlocking an item's hidden power, moving a power to another weapon, gambling, daily or changing stock. Cover the blacksmith, Stonecutter, Class Master, Gambler, spirit medium and a pet or plant person. Give each one a single clear job, so they don't overlap.

**7. Choices that matter, in code.** How games remember choices, change how people treat you, and change how the hero looks. There is no meter on screen, and choices never change how strong you are. Design the save data, how a line of dialogue checks it, and how it works in co-op when every player made different choices.

**8. Things nobody here has thought of.** Search public GitHub projects, Three.js showcases, browser game contests and developer blogs for unusual things that work well in a browser: effects, weather, water, crowds, sound, saving, co-op, speed tricks. Give the 15 best for us with links, licenses and scores. At least 5 must be things we could build in a day.

**9. The opening video.** Ways to make a gorgeous opening movie: inside the game's own engine, in Blender, or with video tools, and what each costs. Story cutscenes never show the player's hero. Say which one you would pick and what must be finished first.

**10. Making the whole game match.** The new look is Blender models and paint that match the pink blossom tree (docs/LOOK_STANDARD.md). List every zone, screen and character that still has the old look, score each one from the code and its test pages, and put them in the best order to fix. This is the plan for the big graphics overhaul, so be complete.

**11. A world full of stories and surprises.** How Elder Scrolls writes short side stories, how Fallout does super rare random events, how Dragon Age and Mass Effect bring a choice back hours later without building the game twice, how Elden Ring hides bosses that many players never find, and how a tower or a prison can be a whole adventure without always ending in a boss. Give 10 rare events, 5 tower floors with different rules, and 5 choices with a payoff much later, all our own. Leave out anything about our main story, because this repo is public.

**12. Builds, merging and showing off.** How Path of Exile, Diablo and Elden Ring let players become overpowered without ruining the game or co-op, and how long that should take. How merging systems stay exciting. Give a plan for making our souls, Tidestones and stonewords (js/data/souls.js, tidestones.js, stonewords.js) work together, and for making each one visible on the weapon.

**13. How to build a truly great dungeon.** The owner feels ours are missing a lot, and he wants them right, not cheap: rebuilding a dungeon from the ground up is fine, so don't let cost lower a score here. Topic 4 gave each dungeon one big rule. This topic is about everything else. Study dungeons people still talk about (Souls games and Elden Ring, Zelda, Diablo 2, Path of Exile, Hades, EverQuest and World of Warcraft raids) and answer:
- What makes players curious about the next room: views of places you can't reach yet, shortcuts that open back to the start, secrets, a landmark you keep seeing from new sides.
- How the pace goes: calm, tension, fight, surprise, reward, rest. How many rooms and minutes.
- How a place tells its story without words.
- How rooms are shaped so fights feel different: height, narrow spots, cover, traps, things you can use against enemies.
- How a halfway mini-boss and a final boss work together.
- What works from a fixed high camera with 2 to 4 players, and what doesn't.
Then walk through the Drowned Keep, Ice Caverns and Ember Depths room by room (js/data/runs.js, js/runs/, js/zones/), score each honestly, and say what is missing. End with a full plan for rebuilding each of the three, plus Bellwake's first cave: the rooms in order, what happens in each one, its secrets, where the mini-boss is and how the final boss is set up.

## At the end
Write `docs/research/README.md`: one page with the 15 best ideas from all topics, ranked, each with its score, cost and link. The owner goes through it with Claude, one question at a time.
