<!-- DONE, Dec 26: the kit came back and is in the game (docs/PACKS.md, "The village homes kit"). It came 6 x 5 with upper floors of 2.7. New pieces for it must match THAT: footprint 6 wide, 5 deep, measured on js/data/villageHomes.js. -->
<!-- FOR CLAUDE. Two things: (1) THE SHORT RULES, to be pasted at the top of every ChatGPT prompt for a building piece, so it never has to open this project. (2) The prompt for the village house kit, which already holds them. Always give the owner a WHOLE prompt, ready to paste. Weapons have their own sheet (docs/SCULPT_SHEET.md), one single special house too (docs/SCULPT_HOUSE.md). Why these numbers: docs/ONE_WORLD.md, "Build it once, use it everywhere". The 4 x 4 picture is what js/packs/houses.js recolors: same squares in every house = `squares` in js/data/packVillage.js. -->

# 1. The short rules
```
RULES FOR EVERY PIECE
- This message is everything you need. Don't open GitHub, a game folder or any older project, and don't build or test anything in a game. Just make the model. Someone else puts it in the game.
- 1 Blender unit = 1 meter. A person is 1.8 tall. Z is up, the front faces minus Y. The piece stands on the ground at height zero, centered.
- Doors are 2.5 tall and 1.3 wide. A floor of a house is exactly 3.0 tall. Walls, fences and paths come in steps of 2 meters. Docks are 3 by 3 meters.
- Whatever could be reused, moved or swapped is its own object with a clear name: roof, floor, door, porch, shed. Its turning point sits at the bottom center, on a door at the bottom of the hinge edge. Apply rotation and scale.
- One material and one color picture of 1024 by 1024, split into 4 by 4 equal squares, one color in each. Every face sits inside one square, a little away from its edges. No other pictures, and no light or shadow painted in.
- Bright, whimsical fantasy, hand painted. Chunky shapes with soft edges, a little uneven. Nothing thin and fiddly.
- Seen from the ground and from all four sides, so the back is finished too.
- No bells, no lanterns, no writing, nothing copied from another game.
- Two tries at most, two pictures per try, no videos.
```

# 2. The village house kit
```
You are sculpting 3 village houses in Blender for a fantasy game. They work as one mix-and-match kit: the everyday homes of a small fishing village. This message is everything you need. Don't open GitHub, a game folder or any older project, don't look for more files, and don't build or test anything in a game. Just make the houses and give me the files. Someone else puts them in the game.

THE LOOK
- Bright, whimsical fantasy, hand painted. Not flat cartoon, not photo realistic.
- Thick, chunky beams, planks and stones with slightly rounded edges, a little uneven. Nothing thin and fiddly.
- Cozy and lived in, worn by the sea wind. One thing on each house is old, patched or broken.
- These are ordinary homes, so keep them simple. The village has a few special buildings that should stand out more.
- They are seen from the ground, from all four sides. The back needs a window and some detail, and the underside of the roof has to look finished.
- No bells, no lanterns, no signs, no writing, no people, no ground or grass, nothing copied from another game.

SIZE
- 1 Blender unit = 1 meter. A person is 1.8 tall. Z is up, the front faces minus Y.
- All 3 houses have the same square footprint: exactly 6.0 by 6.0, measured at the outside of the walls.
- Every floor, ground floor or upper floor, is exactly 3.0 tall.
- Doors are 2.5 tall and 1.3 wide.

STACKING PIECES (the most important part)
- Every house is made of separate objects: a ground floor, an upper floor if it has one, and a roof.
- Every floor is flat at its top and bottom, right at the footprint. So any upper floor sits on any ground floor, upper floors sit on each other, and any roof sits on any floor. Because the footprint is square, a roof also fits when it is turned by 90 degrees.
- The triangle walls under a roof belong to the ROOF piece, not to the floor.
- A thick wood beam runs around the bottom edge of every upper floor and every roof and hides the seam. It may stick out up to 0.15.
- The turning point of each floor and roof is at the center of the footprint, at the very bottom of that piece. Apply rotation and scale.
- A chimney belongs to the roof piece and starts on the roof.
- Extras are separate objects that can be left off or moved to another house. The wall behind them is finished.

THE 3 HOUSES
1. FISHER COTTAGE, one floor. Stone up to about 0.8, plaster walls with wood corner beams above it. Steep shingle roof that sags a little in the middle, with a stone chimney. Extra: a small roof over the front door on two posts.
2. TALL HOUSE, two floors. Stone ground floor, plaster upper floor with crossed wood beams. Tall pointed roof with one small roof window. Extra: a wooden window box that sticks out from the upper floor, with its own little roof.
3. NET MAKER'S HOME, one floor. Walls of upright wood planks on a low stone base. Lower, wider roof with big overhangs. Extra: an open lean-to for one side, with a fishing net, two crates and a barrel.
- Somebody standing far away must be able to tell them apart by the outline alone.

THE PAINT (all 3 houses share it)
- One material and one color picture of 1024 by 1024 for all 3 houses. No other pictures: no bump, normal, roughness or glow pictures.
- Split the picture into 4 by 4 equal squares, one color in each, with a soft grain painted in (wood grain, stone, plaster). Every face sits inside one square, a little away from its edges. The game changes the colors square by square, so a roof face must never sit in a wood square, and so on.
- Row 1, from the left: light stone #B2A093, dark stone #907F78, then a stone wall pattern that fills four squares (the last two of rows 1 and 2).
- Row 2: window glass #89C6DA, dark iron #41353A.
- Row 3: main roof color #8A5A78, darker roof color #6B4560, plaster #F4DBA5, door color #5B7F7A.
- Row 4: warm wood #A35B32 for beams and frames, pale wood #D18947 only for the plank walls of house 3, dark wood #663419, third roof color #9C6A88.
- Use the glass square only for windows, so they can light up at night. Use the door square only for doors.
- Don't paint light or shadow into the colors.

DOORS
- Each door is its own object with its turning point at the bottom of the hinge edge. It fills its opening when it is shut.
- Nobody goes inside. Leave the inside empty, with a plain dark wood panel behind each door.

KEEP IT LIGHT
- At most 7,000 triangles for each finished house with its extra.
- No hidden faces inside the walls, no holes, no floating pieces, no faces lying in each other that flicker.
- Curves get smooth shading, hard corners stay sharp.

NAMES
- House1_Ground, House1_Roof, House1_Door, House1_Extra
- House2_Ground, House2_Upper, House2_Roof, House2_Door, House2_Extra
- House3_Ground, House3_Roof, House3_Door, House3_Extra

TEST BEFORE YOU FINISH
- Stack A: House1_Ground, House2_Upper, House3_Roof.
- Stack B: House2_Ground, House2_Upper twice, House1_Roof turned by 90 degrees.
- Fix every gap, floating part and bad seam you see.

KEEP IT SMALL
- Two tries at most. If it still isn't right, stop and say in one line what is wrong.
- At most two pictures per try: the 3 houses and both test stacks in a row, once from the front corner and once from the back corner. No videos.

HAND OVER
- VillageHouses.blend with the picture packed in, the 3 houses side by side.
- House1.glb, House2.glb and House3.glb, each one put together, centered, standing at height zero, with its pieces still separate and named as above.
- The two pictures.
- Three lines of text: the triangles of each house, whether both test stacks fit, and what you would fix next.
```
