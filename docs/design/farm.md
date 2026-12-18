# A little garden at Applebell Green

A 2×2 patch of four raised beds near the existing Garden building, available to the player at the first town visit. No new building is required. Plant, head out on an expedition, then see what grew when you come home. Crops provide pet treats, dye materials and ordinary potion supplies, not exclusive equipment or combat stat boosts. The existing free Garden snacks and Sanctuary catch are still available, so pet evolution never requires farming. The garden doesn't produce gold, Starseeds, gear or boss rewards.

[Farm data](../../js/data/farm.js) is the authoritative proposed crop, recipe and plot registry. Existing Garden I unlocks dye planting; Garden II still unlocks banner gradients and Garden III still provides the floral pet wreath. No plot upgrade fees, extra plots, real-world time pressure or exclusive unlocks.

## What can I plant?

| Crop | Grow time (active adventure minutes) | Seeds earned from | Harvest per cell | Use |
|---|---:|---|---|---|
| Sunapple | 4 | First Garden visit; orchard clears | 2 Sunapple Fruit + 1 seed | Feed a fruit for 1 pet heart; also a biscuit ingredient. |
| Honeybell | 5 | First Garden visit; orchard clears | 2 Honeybell Nectar + 1 seed | Combine 1 nectar + 1 fruit for a Honeybell Biscuit (same +1 heart, happy animation). |
| Roseblossom | 6 | Garden I unlock; orchard clears | 2 Roseblossom Petals + 1 seed | Permanently unlock existing Apple Rose dye at Atelier (2 petals). |
| Seafoam Kelp | 8 | Drowned Keep first/repeat boss clear; Garden I also required | 2 Seafoam Fronds + 1 seed | Permanently unlock existing Seafoam dye (2 fronds). |
| Frostmint | 10 | Ice Caverns first/repeat boss clear | 2 Frostmint Leaves + 1 seed | Kitchen makes 1 existing health potion (2 leaves, only if potion stock below 5). No stronger potion type. |
| Gloamcap | 12 | Gloam Caves first/repeat boss clear (future); Garden I also required | 2 Gloamcaps + 1 seed | Permanently unlock existing Mushroom Pink dye (2 caps). |

Seeds are renewable: grant two seeds of each crop when **both** its unlock event and Garden tier requirement are satisfied, once per account. Counts begin on the first legitimate visit/event; record prior eligibility if the boss is cleared before the building tier. Each completed native orchard expedition/boss event grants one seed of each eligible unlocked native crop. Replant using the returned seed, or recover one free seed of any unlocked species when neither seed inventory nor a planted plot contains that species. These grants need no rolling, rare loot or waiting in town.

## Growing and harvesting

1. Interact with Garden: show four cells, seed count, harvest yields and actual grow minutes. Plant one earned seed in an empty cell; use crop ID, plot index and account revision.
2. Accumulate active expedition or orchard-rescue participation seconds from host time (no local wall clock, no idle/menu/town waiting or offline growth). A downed legitimate party participant continues accumulating while their run is underway, so cooperative play isn't punished. Growth runs in parallel in all planted cells. Pause while no valid active run exists. Cap each cell at its authored grow duration. A mature crop remains ready forever; there is nothing to water or rescue.
3. Return and harvest a mature cell once. Atomically grant the exact resources and returned seed; clear the cell. Harvest all mature cells as one idempotent interaction if desired. All harvests have guaranteed output.
4. Use the existing Sanctuary, Kitchen and Atelier service for the listed recipe. Fruit and biscuits apply the same heart rule as found fruit (see [pets.md](pets.md)); nothing decays. Do not consume treats on a missing or ineligible pet. Once a dye is owned, its recipe becomes unavailable, keeping materials intact. Recipes don't consume materials if the target is invalid, save fails, potion stock is full or the reward is already owned. No new potion effect; drink/cap logic stays in the game. A mature crop is never harvested automatically.

Layout: compact 2×2 beds with separate readable silhouettes for fruit, blooms, kelp, frost leaves and glowing mushroom caps. Growth visually changes from sprout to mature using normalized progress (0–100%). Use flowers/leaf shapes from existing procedural kit where possible. Don't block the arrival lane, and fade labels away from combat telegraphs. No garden work needs a combat ability, extra currency or a clock display full of timers.

## Co-op and persistence

Garden layout may be shown in the leader's Applebell Green town, but each player edits their own account's four cells and seed/material inventories. Friends cannot harvest, destroy or trade another player's plants. The host awards **each eligible participating account** its own seconds and seeds once per unique real clear ID, regardless of which player dealt the final hit. Deduplicate re-entry/reconnect and count the interval once even if someone has multiple heroes in that run; no Tester rewards. An offline player doesn't grow. Don't use garden crops to modify clear rewards/pity.

Proposed new account save section: `garden: { unlockedCropIds: [], seedsByCrop: {}, materials: {}, plots: [null, null, null, null], eligibleUnlockEvents: {}, creditedClearIds: [], revision: 0 }`. A planted cell stores `{ cropId, elapsedActiveSeconds }`, not a second copy of crop stats. Host validates elapsed time, eligibility and all transactions; store the processed request ID and update inventory/plot/revision together. Derive ready state from authored growSeconds. Save migrations and account scope are still open; current localStorage saves are hero-based, so do not ship fake independent farms that multiply materials by creating heroes.

First test case: plant four Sunapples from available earned seeds, play four eligible minutes, see four mature cells; harvest all once for eight fruits and four seeds. A second request with the same ID cannot grant anything. Verify locked Garden I crops, offline pause, exact potion cap, mature crops held indefinitely, and co-op guests receiving only their own output. Proposed growth times and resource yields should be checked against real expedition length before implementation.
