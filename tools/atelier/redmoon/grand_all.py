"""Paints the shared pictures and builds every landmark and room: python3 tools/atelier/redmoon/grand_all.py (about four minutes)."""
import subprocess,sys
from pathlib import Path
H=Path(__file__).resolve().parent
for c in (['grand_paint.py'],['room_paint.py'],['bell_tower.py'],['bell_tower.py','sky_door'],['palace.py'],['gate.py'],['aqueduct.py'],['harbor_row.py'],['guilds.py'],['wilds.py'],['count_house.py'],['merry_house.py'],['late_room.py'],['snug.py'],['knot_cave.py'],['places.py'],['big_ring.py'],['ring_fighters.py']):
    if subprocess.run([sys.executable,str(H/c[0]),*c[1:]]).returncode:sys.exit('failed: '+' '.join(c))
