"""Paints the shared pictures and builds every landmark: python3 tools/atelier/redmoon/grand_all.py (about two minutes)."""
import subprocess,sys
from pathlib import Path
H=Path(__file__).resolve().parent
for c in (['grand_paint.py'],['bell_tower.py'],['bell_tower.py','sky_door'],['palace.py'],['gate.py'],['aqueduct.py'],['harbor_row.py'],['guilds.py'],['wilds.py']):
    if subprocess.run([sys.executable,str(H/c[0]),*c[1:]]).returncode:sys.exit('failed: '+' '.join(c))
