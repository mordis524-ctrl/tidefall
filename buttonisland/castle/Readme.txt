BUTTON ISLAND   /   THE BUTTON CASTLE
Blender 4.3.2                                      Model and placement notes

Open ButtonCastle.blend. It opens on the castle camera. The scene selector
switches between the eight source pieces, the castle layout and the zipper
test. All three scenes share the same materials. Use Rendered or Material
Preview to see the surface relief.

01   PIECES

One Blender unit equals one metre. Z points up. The gateway faces -Y.
Each group in the source scene has a movable parent. The spacing in this
scene is for inspection only. The individual GLBs use the local coordinates
of each kit piece. Standard glTF axes give +Y up and +Z forward. For direct
coordinate conversion, Blender (x, y, z) becomes glTF (x, z, -y).

The counts below are from the exported index buffers. Each export was also
imported into a clean Blender scene and checked against the source. Ratings
are my visual assessment out of 10. The last number in each row is the
final rating. Reviews covered front, back, side and standing eye height.

Piece                    Triangles    Ceiling   Scores in pass order
Castle_Keep                17,786     18,000   7.3  8.0  8.5  8.8  9.1
Castle_TowerTall            7,948      8,000   8.1  9.0
Castle_TowerSmall           4,974      5,000   8.3  8.2  9.0
Castle_Wall                 2,984      3,000   7.4  8.5  9.0
Castle_Bridge               3,712      4,000   7.6  9.0
Castle_Flag                   584        600   8.2  9.0
Zipper_Giant                3,320      3,500   7.0  8.1  8.5  9.0
Needle_Giant                  784        800   9.1

What changed and what I would refine next

Keep   The first stack spent too many triangles on its rims. Reducing those
profiles left room for a two-strand braid, stitched red binding and separate
crossed yarn in the four holes of each large cream button. The 14 m base
and 38 m crown exclude the flag. I would vary the depth of the quilt tufts
around the hem and refine the stitch spacing at the very top of the tent.

Tall tower   The two diagonal windings break up the horizontal turns at the
back. The three stitched windows have dark inset fabric panels. I would give
the flange edges more end-grain detail in a very close view.

Small tower   The second pass added a stitched hem. The last pass pulled the
felt in under the collar and reduced the hem count to fit the budget. I would
soften the lower edge of the mustard ledge a little further.

Wall   Eight buttons on each face sit on alternating seam intersections.
The six spools sit toward the outside, leaving about 1 m for the path.
I would give these small buttons more pronounced rims for a close camera.

Bridge   The rails and posts were simplified to stay under budget. The two
hoops are flattened half-ellipses to fit the 12 m span under the level deck.
I would round the five-sided cord sections further for a close camera.

Flag   The flag pivots on its pin foot. Ribbon runs along local +X, from 0 to
4 m, with 17 cross-sections spaced 0.25 m apart. Keep the first section fixed
when waving it. I would add a finer woven selvage if seen at arm's length.

Zipper   The first test showed overlaps on the bend and at the slider fork.
I adjusted the tooth placement, widened the passage and cleaned up the bevel
triangles. My next check would be a moving slider through a tighter bend.

Needle   The 30 m length includes the 3 m glass ball. The 0.9 m shaft runs
along X with its point at -15 m and ball centre at +13.5 m. The pivot is the
middle of the full length. I would soften the small ferrule steps up close.

Materials and joins

Each material has a neutral image multiplied by one tint. Change Color 2
on the node labelled TINT in the Shader Editor. The GLBs carry that tint
as baseColorFactor. Quilt, Knit, Cord, Pearwood and Satin each have one
1024 x 1024 grey image and one matching tangent-space normal image ending
in N. Satin supplies the subtle grain on the buttons, brass and glass.
The maps contain surface detail only. All images are packed.

The source meshes have closed edges. Separate pieces of trim, hardware and
cloth seat into one another. Some contact surfaces remain inside these
joins to keep the components closed and independently editable. Flat ends
are capped so a single module can also be used on its own.

02   BUTTON CASTLE

The coordinates below are in metres. Turn is degrees around +Z. H is the
placed height, measured from the pivot. Roof pins seat a few centimetres
inside the crowns. Select the named parent to move the whole assembly.

Parent               Piece                      X       Y       Z   Turn      H
Main                 Castle_Keep             0.00    0.00    0.00      0  38.00
Main pin             Castle_Flag             0.00    0.00   37.93      9   5.00
West reel            Castle_TowerTall      -10.35    5.00    0.00     12  30.00
West pin             Castle_Flag           -10.35    5.00   29.94    -14   5.00
West approach        Castle_TowerSmall     -15.00   -3.95    0.00      0  12.00
West approach pin    Castle_Flag           -15.00   -3.95   11.95     18   5.00
West garden          Castle_TowerSmall     -15.00   16.05    0.00      0  12.00
West garden pin      Castle_Flag           -15.00   16.05   11.95     18   5.00
West wing            Castle_Wall           -10.00   -3.95    0.00      0   5.00
West court 1         Castle_Wall           -15.00    1.05    0.00    -90   5.00
West court 2         Castle_Wall           -15.00   11.05    0.00    -90   5.00
East reel            Castle_TowerTall       10.35    5.00    0.00    -12  25.00
East pin             Castle_Flag            10.35    5.00   24.94     14   5.00
East approach        Castle_TowerSmall      15.00   -3.95    0.00      0  12.00
East approach pin    Castle_Flag            15.00   -3.95   11.95    -18   5.00
East garden          Castle_TowerSmall      15.00   16.05    0.00      0  12.00
East garden pin      Castle_Flag            15.00   16.05   11.95    -18   5.00
East wing            Castle_Wall            10.00   -3.95    0.00      0   5.00
East court 1         Castle_Wall            15.00    1.05    0.00     90   5.00
East court 2         Castle_Wall            15.00   11.05    0.00     90   5.00
Garden 1             Castle_Wall           -10.00   16.05    0.00    180   5.00
Garden 2             Castle_Wall             0.00   16.05    0.00    180   5.00
Garden 3             Castle_Wall            10.00   16.05    0.00    180   5.00
Span 1               Castle_Bridge           0.00  -11.96   -5.12     90   6.00
Span 2               Castle_Bridge           0.00  -23.96   -5.12     90   6.00
Span 3               Castle_Bridge           0.00  -35.96   -5.12     90   6.00

The standalone tall tower is 6 m wide and 22 m high. To get the two heights
in the reference while keeping both feet at Z = 0, I lengthened the wound
sections in the map copies only. To reproduce them from the source, add
(H - 22) times clamp((z - 0.72) / 11.60, 0, 1) to each vertex's local z.
The base flanges, crowns and widths keep their original proportions.

The wall and bridge run along local X. Repeat the wall every 10 m and the
bridge every 12 m. I compared both end profiles on the source meshes. All
58 wall vertices and 40 bridge vertices match their opposite ends to within
0.00001 m.
The deck is 5.12 m above the feet, and the top of the
cord rail is 6 m up. The three spans meet at Y = -17.96 and -29.96.
Their deck is level with the doorway at world Z = 0. The dark backing is at
Y = -5.96. Its corners are (-2, -5.96, 0), (2, -5.96, 0) and (0, -5.96, 5).
The opening is reserved for a future gate. The courtyard has no ground.

The flags in this layout have a Breeze shape key for the still pictures.
Set its value to zero to show the straight ribbon. The source flag and its
GLB have the straight ribbon. The 1.80 m figure is a scale aid only. For
the eye view, choose the Eye camera and enable viewport and render visibility
on the figure in Scale study only. The eye camera sits at Z = 1.62 m.

03   ZIPPER TEST

Zipper_Giant.glb contains three independent objects laid apart. Their local
origins are the attachment references. Zip_Tooth points toward +X. Turn the
opposite row 180 degrees around Z. The head is 0.8 m from the outer edge.
Closed rows use a nominal 0.88 m pitch with 0.44 m stagger and centres
0.20 m either side of the seam. The origin is 0.364 m below tooth centre.

Zip_Slider is 3 m wide and 3.5 m tall. Its base origin is on the channel
centreline. Zip_Pull is 3 m from top edge to tip. Its origin runs through
the upper hinge bar. Swing around local X. In the test the pull pivot is
(0, -0.724, 2.387) relative to the slider origin.

L01 to L20 and R01 to R20 share the tooth mesh. The two teal fabric strips
are guides in the test scene only. A triangle intersection check found no
overlaps among the 40 teeth, slider and pull in the saved pose. This is a
static fit test. Slider travel, cloth deformation and game integration have
not been simulated.
