# Photo mode and the picture key
The owner's tool for promo pictures (Dec 31, 2026). Players never see it: it only opens with `?photo`. Step 1 (flying and pictures) and step 2 (enemy attacks) are done.

**Link:** `?photo` (Halfstorm), or `?photo&zone=bloomland`, `hoist`, `homeIsland`, `drownedKeep`. js/photo/link.js writes out the switches, the same as in the demo. A throwaway hero, nothing is saved.

| File | What |
|---|---|
| js/data/photo.js | every number, key, word and written place of the jump list |
| js/photo/index.js | the camera, the frozen clock, nobody fights. `G.photo` |
| js/photo/shoot.js | the picture key F9 (`PICTURE_KEY`, js/data/controls.js), also in normal play: loaded at the first press. Shift + F9 = the next shape there |
| js/photo/clean.js, ui.js | what may not be in a picture |
| js/photo/places.js, panel.js | the jump list (camps and bosses come from the land's own data), the screen |

- **Looking: click and drag, the mouse is never caught** (the owner, Dec 31: catching it was overcomplicated, and the camera behind the hero let go of it again at once).
- **How it loads:** the land loads around the hero's place. So his place goes along on the ground in front of the camera, and he is never drawn. Enemies are told he is far away (`G.photo.nobody`).
- **Frozen:** `performance.now` of the page stands still, so everything does. Only with `?photo`. Good for slow motion in step 2.
- **A picture** is drawn again at 3840 x 2160, 2160 x 3840 or 2880 x 2880, glow and edge widths grow with it (`composer.picture`, js/graphics/dots.js). If the graphics card can't, two thirds of that.
- **NEW SIGNS: whoever puts a name, bar, ring, arrow or quest sign into the 3D world marks it** with `uiOnly(thing)` or `thing.userData.ui = true` (js/photo/ui.js). Html needs nothing. The red warnings on the ground count as signs.
- **Check:** `node tools/photo/check.mjs <folder> [photo|play] [zone]`.
- **Rough:** from high up the ground is softer than close by. Trees look dotted for a few meters where the near tree changes into the far one.

## Step 2: enemy attacks
Click somebody: the camera locks on him (drag circles, wheel or W and S closer and farther) and the box on the left lists his moves. Click the ground: attacks go there. Keys (`KEYS`, js/data/photoActs.js): **G** play again, **T** repeat, **X** slow, **F** freeze, **,** back, **.** on, **L** let go.

| File | What |
|---|---|
| js/data/photoActs.js | every number, word and key, nicer names for moves, which moves need the boss's own room |
| js/photo/acts/index.js | lock, play, repeat, back, the spot. `G.photo.acts` |
| js/photo/acts/foes.js, giants.js, bosses.js | the three families below |
| js/photo/keep.js | fills the Keep's rooms near the camera |
| js/photo/clock.js, pick.js, actPanel.js | the page's clock, whom a click hits, the box on the left |

- **How:** the real brain runs. "The hero" stands on the spot he picked and rolls all the time, so every blow misses (`hurtPlayer` does nothing either). Nothing takes damage.
- **New enemies show up by themselves:**
  - ordinary ones: their brain is asked at many distances what it would do (a stand-in plays it, his camp never notices);
  - giants: `G.moves` of js/boss/giantKit.js, or `solo` in js/boss/valeGiants.js;
  - bosses: `BOSS_KITS` and `BRAINS[type].test.fire`.
  - Only a nicer name or a "needs his own room" is written by hand, in js/data/photoActs.js.
- **Back** can't run time backward: everything is reset, the same dice are thrown and the attack runs again, unseen and silent, to 1/30 s earlier.
- **Check:** `node tools/photo/acts.mjs <folder> [zone] [only this name]`, every move of everybody in one land, then the real mouse. About 15 minutes a land. **One browser at a time**, two run out of memory.
- **Rough:** sounds don't slow down in slow motion. Back takes longer the further a long boss move has run, and dust can fall a little differently. Another enemy can stand between the camera and a small one: circle away. Brasscap has no death to play. Clockmane's clock on the ground stays, it is part of the attack.

## A NEW WORLD IS DONE: put it in photo mode (the owner, Dec 31, 2026)
Whoever finishes a world does this in the same chat. A dungeon or a town counts too.
1. **js/data/photo.js, `PLACES`:** its zone id, its name for the jump list, and about 5 to 10 `sights` (`at` = the camera, `to` = what it looks at, heights above the ground, `true: true` = true heights).
2. **js/photo/link.js:** the switches it needs while it is still off in the game, and a fitting level.
3. **Camps and bosses** come from the land's own `camps` and `bosses` by themselves. If bosses are missing in the jump list, look at `findPlaces` in js/photo/index.js (Halfstorm's and the Keep's are handed in there).
4. **Attacks** come by themselves too. A boss built in a new way needs a small actor in js/photo/acts/ (see "New enemies show up by themselves").
5. **Check:** `node tools/photo/check.mjs <folder> photo <zone>`, then `node tools/photo/acts.mjs <folder> <zone>`.
6. Put its link `?photo&zone=<zone>` in docs/TEST_LINKS.md.
