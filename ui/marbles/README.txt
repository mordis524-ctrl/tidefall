MARBLE LIBRARY
150 skill marbles / 15 families

icons/ contains the finished 512 px WebPs and matching isolated reliefs with the _symbol suffix. Each overview pairs full-size marbles with 64 px samples. The number in each name is the original list number.

MarbleStudio.blend opens on the splash example. Its shell has a dark painted rear hemisphere and a transparent reflective front. The front is hidden in solid view to keep the relief visible. Cycles renders it. For the final ink edge, light spill and tiny floating specks, run the pass compositor in studio.py with the commands below.

The carver builds closed relief shapes and ellipsoids, then bakes the key and edge lighting into vertex colors. Rebuild after changing the light directions. The glossy highlights on the objects belong to the painted surface. Only the shine on the outer glass is removed from the symbol exports.

REBUILD
Use Blender 4.3.2 with NumPy, SciPy and Pillow available to Blender's Python. Run the commands from the extracted folder. Work in a copy to preserve the exports.

blender -b -t 8 -P studio.py -- 1-150
python sheet.py 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15
python pack.py
python verify.py

Pass individual list numbers or inclusive ranges to studio.py to render a subset. Set the SAVE environment variable to 1 to also save each editable sculpt in work/. For example, on Linux run

SAVE=1 blender -b -t 8 -P studio.py -- 37

The setup argument creates a blank studio, replacing the example studio. Set DEMO=1 when generating icon 1 to save a new example in work/demo.blend. Clear the cached rim and highlight PNGs in work/ after editing the glass. The sheets use DejaVu Sans. File paths are relative to the working directory.
