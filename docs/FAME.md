# What the world says about you (js/fame/, js/data/fame.js, switch `hoist` for now)

The owner, Dec 27: the crew should become famous all over the game for what they do. "Think One Piece Straw Hat Pirates, but we have to do it differently than that." The answer below is Claude's, he hasn't seen it yet.

**In one sentence:** your fame is not a number and not a price on your head, it is a story, and it gets more wrong the farther it travels.
- **At home** they know what you did ("I was up on the wall that night"). **Across the sea** they have it wrong, and bigger ("They say you held a beach alone against an army. For three days"). News needs time: at once in the town itself, a minute and a half on the same island, 15 minutes of playing across the sea.
- **You never pick your crew's name.** People call you by the biggest thing they have heard, and it changes: the crew from the beach, the Crab People, the Supper Breakers, the Sail Thieves. The first time a town finds a name for you, somebody shouts it across the street.
- **Every harbor tavern has a story rope for you,** one knot for each thing they know there. It hangs beside the Captain's, and his is longer.
- **Dark things count too.** Enough of them and people turn away and have things to do.

## Add your land's deeds
One entry in `DEEDS` (js/data/fame.js): when it counts (words of js/story/facts.js, or `count: ['pincher', 12]`), where, how big (1 to 10), mood, what the crew is called for it, the knot, and what people say `home`, `near`, `far`, and children. Three to six lines at home. That is all, every town knows it from then on.
Counted by itself in every land: every kind of enemy you beat (by its type), bosses, how often you fell. Your own: `G.fame?.count('name')`. New places go into `PLACES`.
In conditions: `deed: 'captain'`, `told: ['hoist', 'captain']`, `won: 'orren'`, `counted: ['pincher', 12]`, `crew: 'tess'`.

## Not done
Crew members beside you aren't mentioned yet (`CREW` is ready for it). No other town uses it yet. Nothing shows the player's names in one place.

Check: `node tools/check-fame.mjs`.
