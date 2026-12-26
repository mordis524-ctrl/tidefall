[Current game-ready armory, captures and downloads](selected/README.md) · [For Claude](selected/NOTES.md)

The original December 25 design studies follow below. Their suggested grip marks apply to those studies only.

# Tidefall armory review • 25 December 2026

Open [review.html](review.html) locally after extraction. Each picture links directly to its full-size PNG. The six concepts are numbered in selection order. All names and scores are proposals. The three swords are independent Blender scenes. The concepts are still pictures only.

## Inspection

The owner requested reflective physically based metal for this batch. Highlights come from Cycles lights reflecting in the material. The blade sections, sharpened bevels, fullers and edge damage are geometry. Leather, hammering and localized green oxide use procedural materials. The hook follows the supplied outline, with a continuous return. Corrosion follows the reference by eye, so individual specks vary. The straight guard on the levy sword replaces the bent end.

| Scene | Triangles | Suggested length | Grip center | Blade start | Tip |
| --- | ---: | ---: | ---: | ---: | ---: |
| levy | 3,188 | 1.10 m | −0.391 | −0.302 | 0.500 |
| court | 3,968 | 1.10 m | −0.391 | −0.292 | 0.500 |
| hook | 3,040 | 1.14 m | −0.398 | −0.293 | 0.500 |

The sword stands along Blender Z in a one-unit envelope. The cross-section and leather grip follow the slimmer supplied reference, with an exposed grip of approximately 0.11 units. Check hand clearance when fitting. Heights are measured along the centered length before scaling. Small views are isolated renders at approximately the pixel length given by 1080 × length / (2 × 8 × tan(55°/2)), with a slight turn. Perspective, stance and combat camera changes will affect actual size.

Open any scene in Blender 4.3 or use Blender with SciPy available to regenerate the three scenes and nine images from this directory.

```sh
blender -b -P forge.py
```

This overwrites the local review models and views. Each saved scene opens with a front camera and studio lighting. Only mesh objects belong to the weapon. The angled renders reverse the key and move the camera around the fixed sword. All files are independent of the game. No runtime assets have been registered. Moving effects, swing footage and GLB delivery are on hold pending owner selection.
