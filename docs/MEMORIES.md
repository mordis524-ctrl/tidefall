# Memories to find (switch `memories`, ON in the demo and the game since Dec 31, 7:48 pm, his yes: "I liked the memories". He hasn't found the hidden one yet)

His go: Dec 31, 7:14 pm ("that feels a lot better"). **In one sentence:** a memory is a big drop of warm golden water with a sleeping stranger's face in it; touch it, the drop opens, the person is there for a second, and then it's yours to make a soul stronger.

## Decided by the owner, Dec 31, 6:56 to 7:14 pm
- **Slow.** "What RPG lets you have all the power of this character right away on the first island?" So 3 in the demo, not 9, and **6 in the whole first set of islands, not 15** (replaces Dec 30). That is exactly Nell's first row (1 + 2 + 3). Her third row waits for later islands.
- **Never an upgrade before one has used the soul's powers.** So none on Halfstorm or in Hoist. All three are in the Keep:

| Which | Where | What it buys |
|---|---|---|
| The Captain's | rises where he fell, everybody gets it | her first upgrade. Chapel, Eleven Ropes and the last boss are left to try it |
| Under the altar | hangs in the secret room after its fight | |
| The Tollkeeper's | rises where he fell | with the hidden one: her second upgrade |

- Still to place: the other 3, in the Dandledown and the crystal caves.

## How it works
- **Found at once:** it counts from the first touch, once for every hero (`hero.memories.found`). To spend: `hero.soulBoard.memories`.
- **A boss's memory can't be lost:** whoever walks off without it has it come after him (`FOLLOW`). The hidden one never does.
- **The first one is explained** in a pop-up like Nell's, with a button straight to the Souls page. Its words are Claude's, the owner hasn't read them yet.
- **Gold, not white:** the drop on the soul board is gold, so this one is too.

## Files
js/data/memories.js (places, words, numbers). js/memories/: index.js (when), rules.js (pure), drop.js (the look), popup.js. js/audio/memorySounds.js, css/memories.css. Made in js/game/start.js as `G.memories`, drawn from js/openCamera/index.js.
**One more:** a line in `MEMORIES`. So far only maps with rooms work; a land (the Dandledown) needs a small piece in index.js that says when its memory may show.
**Test:** `&memoryTest` = Nell with him, no memories. Check: `node tools/memories/check.mjs <folder>` (all three, the pop-up, the board, nothing twice).
**Not checked:** sounds by ear, real FPS, a real controller, ad blockers (the script needs a package that isn't here). **Not in yet:** nothing takes a memory out again in the demo, because his own boat isn't there. The board says so.
