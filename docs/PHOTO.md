# Photo mode and the picture key
The owner's tool for promo pictures (Dec 31, 2026). Players never see it: it only opens with `?photo`. Step 1 (flying and pictures) is done. **Step 2 (enemy attacks) waits for his go.**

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
- **Rough:** the Keep has no enemies and no bosses in photo mode yet (they only come when a fight starts). From high up the ground is softer than close by. Trees look dotted for a few meters where the near tree changes into the far one.
