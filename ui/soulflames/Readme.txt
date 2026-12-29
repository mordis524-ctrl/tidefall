SOUL FLAMES
===========

Each Look folder has 15 transparent stills, 8 animation sheets and one Blender file.
Use the PNGs as the final artwork. They use straight alpha and sRGB color.

Portrait alignment
------------------
At 512 × 512 the circular opening is 256 px across. Its center is (256, 303)
measured from the top left. In a 256 × 256 sheet cell the diameter is 128 px
and the center is (128, 151.5). Keep the whole square when positioning the art.
For the charge meter, place Big_Empty below Big_Full and reveal Full from the
bottom. Switch to Ready at full charge. Bond stands alone without a portrait.

Animation
---------
Read each sheet left to right, starting in the top row. Each cell is 256 × 256.
Burn, Ready and Bond loop through 16 frames in a 4 × 4 grid. Try 16 fps first.
Light and Spend play once through 8 frames in a 4 × 2 grid. Try 24 fps.
Light ends on Full. Spend ends clear so the empty outline can show through.
For a persistent spent slot, show Small_Empty once Spend has finished.
When sampling a cell, keep the texture coordinates half a pixel inside it.

Source
------
Blender 4.3.2, Standard view transform, orthographic camera, self-lit materials.
Use the scene selector for Soul, Portrait Burn, Portrait Ready, Bond and Gift.
The four loops use mesh shape keys. The material menu has the portrait palettes.
The final color, alpha, outline and glow were finished separately. A fresh
Blender render previews the forms and motion with a slightly different finish.
Light and Spend are packed sheet references in the Image Editor.

Design notes
------------
LookA / Drift    9.0/10   A single rising curl. Its finest wisps fade at 40 px.
LookB / Crown    8.6/10   Forked tips frame a tall heart. The symmetry feels formal.
LookC / Spiral   8.4/10   The heart coils inward. The curl gets dense at 40 px.
