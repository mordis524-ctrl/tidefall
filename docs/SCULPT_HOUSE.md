<!-- FOR CLAUDE. The owner, Dec 26, 3:51 pm: nothing we give ChatGPT may send it to GitHub or the game's files, searching them eats its usage. So a prompt carries everything itself. For a new house: fill in "What to make" and give him the WHOLE text below the line, ready to paste, never "change this line". One house per chat. Everyday homes that stack and swap roofs: docs/SCULPT_KIT.md. How a finished house goes in: docs/PACKS.md, "A sculpted house". Every house gets its own roof shape: the upside-down boat belongs to the boatbuilder. -->
---
You are sculpting one house for a fantasy game, in Blender. This message is everything you need. Don't open GitHub, a game folder or any older project, don't look for more files, and don't build or test anything in a game. Just make the house and give me the files. Someone else puts it in the game.

**What to make**
The smokehouse of a small fishing village, where the catch gets smoked. Tall and narrow, like a chimney people live next to. Gray stone at the bottom, dark smoke-stained wood on top. The roof is steep and has a second little roof sitting on it with open slats, where the smoke comes out. It leans a tiny bit, as if the sea wind has pushed it for years. On one side, a low open lean-to with split firewood under it and a rack with a few hanging fish. One closed door at the front. Nobody goes inside, so the inside stays empty and shut.

**Size**
- About 7 meters wide, 6 meters deep and 9 meters tall, with the lean-to included.
- A person is 1.8 meters tall. The door is 2.5 meters high and 1.3 meters wide.

**The look**
- Bright, whimsical fantasy, hand painted. Not flat cartoon, not photo realistic.
- The outline comes first. Somebody standing far away must know from the roof alone which house this is.
- Thick, chunky beams, planks and stones with slightly rounded edges, a little uneven. Nothing thin and fiddly.
- It is seen from the ground, from all four sides, so the back and the underside of the roof need to look finished too.
- One thing on it is old, patched or broken.
- No bells, no lanterns, no signs with writing, nothing copied from another game.

**The build**
- 6,000 to 10,000 triangles for everything.
- Curves get smooth shading, hard corners stay sharp.
- No loose floating pieces and no holes. Walls and roof have real thickness.
- The door is its own object, and its turning point sits on its hinge. It fills its opening when it is shut. Anything else that could move later is its own object too.

**The paint**
- One material and one color picture of 1024 by 1024. No other pictures: no bump, normal, roughness or glow pictures, the game doesn't use them.
- Split the picture into 4 by 4 equal squares, one color in each, with a soft grain painted in (wood grain, stone, plaster). Every part of the house sits inside one square, a little away from its edges.
- Row 1, from the left: light stone #B2A093, dark stone #907F78, then a stone wall pattern that fills four squares (the last two of rows 1 and 2).
- Row 2: window glass #89C6DA, dark iron #41353A.
- Row 3: main roof color #8A5A78, darker roof color #6B4560, plaster #F4DBA5, door color #D9A03C.
- Row 4: warm wood #A35B32, pale wood #D18947, dark wood #663419, third roof color #9C6A88.
- Don't paint light or shadow into the color.

**Position**
- Real size in meters. It stands on the ground at height zero, centered, with the front facing Blender's minus Y.

**Keep it small**
- Two tries at most. If it still isn't right, stop and say in one line what is wrong.
- Look at no more than two pictures per try: one from the front corner, one from the back corner.
- No videos.

**Hand over**
- The .blend file with the picture packed in, the .glb file, and the two pictures.
- Three lines of text: the triangle count, the names of the separate objects, and what you would fix next.
