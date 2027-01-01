# No stones for now (switches `noStones`, `noStonewords`, ON in the whole game since Dec 31, 2026)
**The owner, 8:21 pm:** "We don't want stones at all. Stones or stone words, we don't need any of them. At least not yet. I think it might be something we turn on later." They make him too strong, and the game needs a balance pass first.

- **Out:** every drop (bosses, elites, rares, chests, camps), shops, the effects of stones that are set, the Tidestones tab, sockets on weapons, the Stonecutter, the stones column on the Stats page.
- **Kept:** all the code, and whatever a hero owns, in his save. Gold, potions, weapons and their powers are as before.
- **A new place that gives a stone** calls `dropStone` (js/stones/stoneRules.js), never `giveStone`. No line may mention stones.
- **Back:** `&old=noStones,noStonewords` on a link. For good: both to `false` in js/data/newLooks.js.

## His idea for later (not decided, not for the demo)
**Souls are the main thing.** If stones or stonewords come back, one equips the **souls** with them, or with something else, so everybody can build his souls in his own way. Claude: 9. Wait for more souls and a balance pass, memories already make a soul stronger.
