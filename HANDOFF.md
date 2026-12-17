# Handoff

## 2026-12-16 · Claude (direction update)
**Owner decision:** Tidefall is browser-only. The Unreal project is retired and is only a source of ideas. This repository is the one real version of the game.

**Merged from the Unreal plan into docs/GAME_PLAN.md:** hold-to-attack, click-to-pick-up items, linked enemy packs (pulls), Last Watch named sword, guaranteed boss rewards, zone-agnostic systems, companions.

**Updated next tasks, in order:**
1. Hold-to-attack and smoother auto-attack, plus retargeting.
2. Health potions (key 1, phone button), stack up to 5.
3. Linked enemy packs placed around the courtyard instead of only endless waves (keep a wave mode for testing).
4. Shellback Crabs and Drowned Archers.
5. Drowned Captain boss with 3 phases, guaranteed Last Watch drop.
6. Item drops with rarity colors, click to pick up, gear panel (never auto-equip).
7. Split index.html into js/ modules before it grows much more.

## 2026-12-16 · Claude
**State:** First playable. One courtyard, endless waves of Drowned Sailors, Warrior with Cleave (Q), Spin Attack (W), Jump Attack (E), War Cry ultimate (R) and dodge (Space). Gold drops, XP and level-ups (+25 max HP, full heal, +12% damage per level). Magical dusk look: blossom tree with lanterns, glowing mushrooms, crystals, rune circle, motes, turquoise water.

**Owner feedback:** feels good. Wants auto-attack (click an enemy) to feel smoother.

**Known issues:**
- Everything is in one file (`index.html`, about 48 KB). Split into `js/` modules soon.
- Models are simple code shapes; swap in free stylized 3D models later.

**Next tasks, in order:**
1. Smoother auto-attack: keep attacking the clicked target, hold click on an enemy to keep fighting, retarget the nearest enemy when the target dies.
2. Health potions: sometimes drop from enemies, stack up to 5, press 1 (or a phone button) to heal.
3. Shellback Crabs (tank) and Drowned Archers (ranged, with an aim-line telegraph).
4. Drowned Captain boss with 3 phases.
5. Gear drops and a gear panel (never auto-equip).
