BUTTON ISLAND    /    THIMBLE LANE
Nine modular house pieces   •   Blender 4.3.2   •   meters

ASSEMBLY

Scene 01 lays out the nine originals. Reset the location of each piece
when assembling. The separate Sleeve object follows Body_Sweater.
Scene 02 holds six examples grouped under house roots A through F.
The plain gray 1.85 m mannequin belongs to the street scene only.
The backdrop and soft contact shading come from the preview world.
There is no ground mesh. The two cameras use different aspect ratios.

In Blender, use Z up and aim the front toward -Y. Use these local
positions before rotating the complete house.

    Body             (0,  0,   0)
    Front            (0, -2.6, 0)
    Roof             (0,  0,   3)
    Extra floor      add 3 to Z for that body, its front and the roof

The glTF files follow standard Y up, front +Z. In those coordinates
the front offset is (0, 0, 2.6) and the floor increment is (0, 3, 0).
All rotations and scales are applied in the nine exports.

The 5 m seats use matching 48-sided circles. The front has a closed
backing in a 1.6 × 2.6 m reveal. The lip spans 1.8 × 2.8 m. Its lowest
10 cm lie below the pivot so it overlaps the threshold on both floors.
Keep the body pivot at zero. The cuff grows from a rear-right shoulder
to keep the separate sleeve beyond 3.2 m. Its nearest point is 3.245 m.

The hat reaches 3.5 m above its seat, the flap 2.0 m and the cushion
2.2 m before pins. The highest pin reaches 4.445 m above the seat.
The flap point, closure and floppy hat tip extend beyond the roof band.

DYE AND TEXTURE

In Blender, edit the first color on the Multiply node named Dye in
the Shader Editor. It multiplies a neutral gray map by the base tint.
In each GLB, edit the material baseColorFactor. Duplicate materials
before tinting individual instances. Street variations carry a letter
suffix. All six surface types share their maps across dye variants.

Knit, Cloth and Cord use 1024 px square maps. Wood uses 512 px.
Button and Glass
use 256 px maps. Each has one gray RGB image and one tangent normal.
The knit tile covers about 96 cm with eight stitches across. Spacing
compresses locally around darts, turns and the gathered hat tip.
Glass_Window is the only translucent surface. It has four through-holes.
Use its emissive color for nighttime lighting. The day preset has no glow.

PIECES
Scores are visual judgments after front, back and side inspection.
Counts include every stitch, pin, tie and separate mesh in each GLB.

Body_Pocket        5,710 / 6,000 triangles     9.1 / 10
The side stitches read best at a slight angle. From straight on, the
outer loops almost disappear into the outline.
Dyes   Cloth_Pocket, Cloth_Welt, Cord_Pocket, Cloth_Patch,
       Cord_Embroidery

Body_Spool         5,964 / 6,000 triangles     9.1 / 10
The last bend of the tail is rounded but still has a visible cut end. The
winding on the back is more even than on the front.
Dyes   Wood_Spool, Wood_Edge, Cord_Spool, Cord_Loose

Body_Sweater       5,690 / 6,000 triangles     9.2 / 10
The body uses 4,518 triangles and the separate sleeve uses 1,172. The
cuff is open with a dark cloth well. Its ribbing is easiest to see from
above.
Dyes   Knit_Sweater, Knit_Yoke, Knit_Stripe, Knit_Rib, Knit_Inside

Roof_Hat           4,932 / 5,000 triangles     9.1 / 10
The pom-pom is made from irregular tufts. At close range it has a
chunkier surface than brushed fibers.
Dyes   Cord_Braid, Cord_BraidLight, Knit_Hat, Knit_Brim, Knit_HatBand,
       Knit_HatStripe, Knit_Pom

Roof_Flap          4,862 / 5,000 triangles     9.0 / 10
The point and button give the front a strong outline. From the back, the
broad fold has a quieter, flatter silhouette.
Dyes   Cord_Braid, Cord_BraidLight, Cloth_Flap, Cloth_Fold, Cord_Flap,
       Button_Flap, Cord_Button

Roof_Pincushion    4,820 / 5,000 triangles     9.3 / 10
Two pinheads can line up from an oblique angle. The round heads show some
facets at close range.
Dyes   Cord_Braid, Cord_BraidLight, Cloth_Cushion, Cloth_Gores,
       Cord_Cinch, Button_Shaft, Button_PinSun, Button_PinBlue,
       Button_PinRed, Button_PinMilk

Front_Open         1,376 / 1,500 triangles     9.0 / 10
The slit is a blind recess. Its end loops look angular in close-up.
Dyes   Cloth_Door, Cord_Eyelet, Cloth_Dark, Cord_Stitch

Front_Shut         1,424 / 1,500 triangles     9.1 / 10
Puckers are strongest at the middle crossings. The folds flatten toward
the border.
Dyes   Cloth_Bound, Cord_Eyelet, Cloth_Dark, Cord_Stitch, Cord_Lacing

Front_Window       1,428 / 1,500 triangles     9.0 / 10
The clear button shows the backing cloth. Its circular rim is simplified,
especially in profile.
Dyes   Cloth_Window, Cord_Eyelet, Knit_Frame, Glass_Window, Cord_Stitch

STREET TESTS

A    Pocket    • Flap         • Open
B    Spool     • Hat          • Open
C    Sweater   • Pincushion   • Open
D    Pocket    • Open below, Spool and Window above, Hat on top
E    Spool     • Pincushion   • Shut
F    Sweater   • Flap         • Window

Street_Eye.png       1.64 m camera height, 2080 × 1050
Street_Corner.png    High view from the back corner, 2080 × 1468

The kit is built for exterior views. The stitched assemblies use closed
interlocking mesh islands. The game can swap fronts, roofs and floors
without a boolean cut. The checks were made in Blender and on the GLB
files. No game integration or game testing was performed.
