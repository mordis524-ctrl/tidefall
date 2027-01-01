BUTTON VILLAGERS   /   BLENDER 4.3.2
25 interchangeable sets   •   6,912 combinations   •   1.20 m from soles to rim

FINAL RATING   9/10 against picture 1

The smile, knotted eyes and cream cord limbs come closest to the reference.
The small gold boot laces, raised rims and knitted hems still read at a distance.
The weakest areas are the hands and the yarn outline. The hands are tied bundles
with simplified fingers. The twist has depth, but the strands have fewer loose
fibers along their edges than the illustration. The capes use a two-sided knit
surface and a round cord border. Their folds are fixed in this pose.

START IN BLENDER

Open ButtonVillagers.blend. In the first scene, expand Kit in the Outliner.
Each numbered section has a checkbox for each variant. Leave one checked per
section. All seven starting variants are marked blue. Select Material Preview
to see the embedded textures, or press F12 to render the current mix.

The second scene contains the twelve examples. Use camera view (Numpad 0)
to see the whole group. The examples share the source meshes and have their
own color overrides. Editing a source mesh changes the corresponding examples.

ASSEMBLE IN A GAME

Load one GLB from each of Body, Arms, Legs, Boots, Cape, Eyes and Mouth.
Place all seven scene roots under one parent at the same origin and scale 1.
Keep each imported node's local transform. The shared ground point is between
the soles. The villager faces +Z with +Y up in glTF and faces -Y in Blender.
At the supplied scale the top of the button reaches two thirds of a 1.8 m hero.

Each paired file contains distinct .L and .R objects, named from the villager's
point of view. Pivots in glTF meters are listed below. Use positive X for .L.

                 X           Y          Z
Arms           ±0.250      0.808      0.019
Legs           ±0.082      0.674      0.000
Boots          ±0.113      0.125      0.000

The boots are separate from the legs. If you parent a boot to a leg later,
preserve its world transform. All pieces are unrigged and unanimated.
The contact checks apply to the supplied pose. Recheck clearances after posing.

RECOLORING

The base images are grayscale. Set the glTF base color factor or your engine's
material tint. Keep the normal maps, repeating UVs and vertex colors enabled.
Clone shared materials before changing the colors of just one villager.
In Blender, use the color swatch on the Dye node in each material.

Material group   What it changes
Button           All four buttons, including the wood grain
Yarn             Arms, hands and legs
Face             Knot eyes and mouth
Cape             Knitted cape
Boots            Knitted boot upper and the matching Cuff material
Braid            Cord edging, embroidery, laces and the matching Stud material
Welt             Boot soles

The extras.dye value on each GLB material identifies its group. The wood
material is called Timber in the Blender source and Button in the GLB.
Texture detail supplies most of the yarn twist. The limbs also have a gently
ridged silhouette. Each file contains its own images, so the same maps can
be reused across files by an asset loader.

CHECKS

Every combination was counted from the exported indices and measured from
the transformed vertices. Each stands 1.20 m tall and uses 13,414 to 14,890
triangles. All 25 files were reimported into a clean Blender scene. The 35
objects passed 116 required contact checks between slots and 400 checks for
unwanted intersections across slots. The joints overlap slightly by design.

PARTS AND TRIANGLE COUNTS

Body_01_Biscuit.glb           1,908
Body_02_Cushion.glb           2,020
Body_03_Willow.glb            2,132
Body_04_Petal.glb             2,036

Arms_01_Easy.glb              2,404
Arms_02_Bows.glb              2,404
Arms_03_Open.glb              2,320

Legs_01_Straight.glb          1,720
Legs_02_Wander.glb            1,720
Legs_03_Spring.glb            1,720

Boots_01_Bakery.glb           2,960
Boots_02_Watch.glb            3,584
Boots_03_Skipper.glb          3,120
Boots_04_Hearth.glb           3,756

Cape_01_Gala.glb              2,422
Cape_02_Windward.glb          2,206
Cape_03_Pennant.glb           2,342
Cape_04_Petals.glb            2,278

Eyes_01_Rosette.glb           1,904
Eyes_02_Bundle.glb            1,916
Eyes_03_French.glb            1,804

Mouth_01_Sunny.glb              496
Mouth_02_Stern.glb              496
Mouth_03_Wry.glb                496
Mouth_04_Wonder.glb             540

TWELVE MIXES

Read the picture from left to right, starting at the top. The digits give
the variant numbers in this order.

Body   Arms   Legs   Boots   Cape   Eyes   Mouth

The seven sRGB hex colors follow this order.

Button   Yarn   Face   Cape   Boots   Braid   Welt

01  Biscuit      1   1   1   1   1   1   1    13,814 triangles
    FFE1AA FFDFAB 990526 B00931 00677A FFB922 542129

02  Watch        2   2   2   2   3   3   2    14,370 triangles
    183D71 FFE7B0 FFB505 BC0F28 841936 FFC22A 401C2A

03  Spar         3   3   2   3   2   3   3    13,798 triangles
    FCAF55 FFE3AA 4C201B 0992A9 63302B F9B236 452223

04  Reef         4   1   3   1   4   3   1    13,698 triangles
    009B9E FFE0AC 1A2553 B71037 B80E32 FCBC21 42172C

05  Cherry       1   3   3   2   2   3   4    14,082 triangles
    CC1731 FFE8AC FFF1C6 FFAD13 72412F 084D67 381C23

06  Elder        3   2   1   4   1   2   1    14,846 triangles
    B26834 FFC573 FFE6B8 217455 283650 EBC359 3D1D2B

07  Lilac        4   1   2   3   4   1   3    13,958 triangles
    AA7ADE FFF0D8 471C60 8944A7 552767 FFD15E 3C1E35

08  Daffodil     2   3   1   1   3   3   1    13,662 triangles
    FFBC21 FFE3B5 542318 206492 076C7C FFC52D 562021

09  Juniper      3   2   3   2   3   1   2    14,582 triangles
    B1D67F FFD39E 25392E 723045 A84229 F4AE35 382229

10  Harbor       1   1   2   4   2   2   3    14,406 triangles
    297EAE FFE5B2 FFEABA CD4F21 16395A FFC348 3D2223

11  Clove        2   2   3   3   1   2   4    14,142 triangles
    9E2148 FFD198 FFD581 413472 582642 FBB823 3A1728

12  Rose         4   3   1   2   4   3   1    14,238 triangles
    FF988E FFF0CA 64204A 007F82 086E76 FFC650 522531

