# Expedition Treasure & Merry Copperluck

One boss-earned gear loop, separate from the Wish Tree. The Wish Tree continues to use **Starseeds** for eggs, cosmetics and dyes; its Petals and shared banner pity do not apply here. The Gambler uses **Boss Sigils** for gear only. Neither system has a cash price, paid currency, ads, paid refreshes, deadlines or trading. All odds and pity are visible before committing a spin.

## Treasure reveal

After a boss dies, complete the clear once and create a durable reward ledger keyed by expedition clear ID and player ID. Ground loot from the run retains the existing click-to-pick-up rule. The ledger contains gold, picked-up gear, boss sigils and actual boss drops, not a second roll of the same rewards. In future integration, put guaranteed boss rewards (including **Last Watch** from the Drowned Captain) into the reward ledger directly instead of also spawning a duplicate on the ground. Existing unclaimed non-boss ground loot remains on the floor. Give the player a prominent "Open expedition treasure" button after combat settles; they can first collect nearby drops.

- Save and grant the boss-earned rewards once, before playing the reveal. Record claimed gear in inventory or in persistent claim overflow if the bag is full. The chest is presentation, never a second grant. For co-op, each eligible player has their own ledger; downed allies get their own reward.
- 0.00–0.55s: purple-dusk chest appears; gold edges and a warm keyhole shine, play existing `victory` once.
- 0.55–1.05s: player clicks **Open** (or Space); lid swings open in 0.50s with a soft latch and a low golden bloom. The initial idle can be skipped.
- First show one grouped currency card (coins and sigils, existing `coin`), then gear cards in ascending tier: Common → Magic → Rare → Epic → Legendary → Named. Within a tier preserve pickup order; named gear last. Use the existing item names and icons. Multiple identical currencies consolidate rather than extending the animation.
- Each normal card gets 0.65s, Rare/Epic 1.0s, and the single final card 1.35s. Legendary and Named also get at least 1.0s. Never require the player to sit through a long list: **Reveal all** immediately goes to the result grid; click/tap a visible card to inspect stats. Reduced-motion setting substitutes immediate static cards. No flashing.
- Summary shows gear, earned currencies and clear record; **Collect / View bag** claims only the designated overflow not already delivered, **Return to Applebell Green** transitions after saving. Gear never auto-equips. Leaving or reconnecting resumes the ledger summary without replaying payouts. (Since 2026-12-17 a boss kill ends the level: no more waves, then the portal home opens.)

| Gear rarity (items.js) | Glow | Sound |
|---|---|---|
| Common | `#e6e6e6` silver-white | loot |
| Magic | `#6aa8ff` cobalt blue | loot |
| Rare | `#ffd84a` golden yellow | lootRare |
| Epic | `#c77dff` amethyst | lootRare |
| Legendary | `#ff9a2e` molten amber | lootRare |
| Named | `#3fe0d0` turquoise | lootRare |

All glows are restrained rings and light shafts, with label/history card visible even with motion off. Preserve the rarity name as text; never rely on color alone.

## Boss Sigils

| Eligible completion | Sigils |
|---|---:|
| First-ever kill of that boss ID (per account) | 5 |
| Repeat boss clear | 2 |
| Personal no-deaths bonus during that expedition | +1 |
| Fast clear | +0 |

One award per validated expedition clear ID per account, independent of wave kills, test shortcuts, boss preview, restart, or animation. No bonus for speed so players can explore, collect or help teammates without time pressure. Death still grants base sigils, and first-kill rewards cannot be farmed via new heroes. Currency stays in the account across zones/heroes and never expires. A no-death repeat yields three: two such clears cover a sword or chest spin.

## Town Gambler: Merry Copperluck

A friendly foxlike cloth merchant at the town market, with an enamel-and-gold prize reel (no casino signage). The player picks a **slot**, sees its cost and exact next roll odds, sees the shared pity meter, and clicks **Spin for gear**. Show existing SLOTS names and icons; use the existing PREFIX and SLOTS name pools to produce an item at the selected rarity, e.g. Stormwake Broadsword, Moonlit Helm, Starfall Cuirass. Match current hero item-generation level policy at integration; do not make gambling a route to bypass gear progression. Retain normal stat rolling; no new item rarities.

| Slot / key | Sigils |
|---|---:|
| Weapon / weapon | 5 |
| Helmet / head | 3 |
| Chest / chest | 5 |
| Shoulders / shoulders | 3 |
| Gloves / hands | 2 |
| Legs / legs | 4 |
| Boots / feet | 2 |

### Gear odds per spin

| State | Common | Magic | Rare | Epic | Legendary | Named |
|---|---:|---:|---:|---:|---:|---:|
| Normal | 44% | 36% | 15% | 4% | 1% | 0% |
| 4 consecutive spins without Rare or better | 0% | 0% | 95% | 4% | 1% | 0% |

The fifth consecutive spin after four misses is guaranteed Rare or better. All slots share one account miss counter. A Rare, Epic or Legendary resets it; Common/Magic increments it. Show “Next roll guaranteed Rare+” when due, with the exact 95/4/1 distribution. The Named tier stays reserved for actual named drops: Last Watch is earned from its boss, not spun. No independent legendary pity in this first proposal; disclose that there is no guarantee for a legendary. There is no lockout or pressure to spin again.

Each successful spin atomically deducts sigils, resolves one item, updates the shared pity counter and persists that outcome under a unique spin ID before animation. Insufficient funds, canceled confirmation or full bag without claim space does not charge or alter pity. Reopen the result after a reconnect, not reroll. Offer a direct exit after every spin, no autoplay or "almost won" animations.

### Typical spins needed (starting at zero misses)

| Exact rarity | Average spins to first |
|---|---:|
| common | 2.30 |
| magic | 2.84 |
| rare | 4.04 |
| epic | 25.00 |
| legendary | 100.00 |
| named | Not available |

These are expected first-hit waits for an exact rarity under the real pity state machine, not guarantees. Switching slots does not restart the clock. The odds of receiving a particular item name or affix are lower than the rarity odds; the UI should disclose the actual pool before launch. Exact expected sigil cost equals the relevant spin-cost times the expected number of spins if the chosen slot stays fixed.

### Reel sequence (3.2 seconds maximum)

- 0.0–0.4s: selected slot symbol settles in gold center; `pickup` tick.
- 0.4–2.3s: three stylized rotating brass rings engraved with neutral gear shapes, no simulated near-miss outcomes or misleading rarity indicators.
- 2.3–2.9s: decelerate; luminous petals uncover the **already persisted** item at the center.
- 2.9–3.2s: rarity glow and sound per table, then stat card. **Skip** available from the first frame, stops at the same persisted item. Reduced motion makes the entire result immediate.

This is a data/design proposal; no save schema, reward grant, spin implementation or live menus have changed. Adjust prices and yields after measuring normal run length, not via hidden dynamic odds.
