import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from mint import *
coin(0,0,0,n=24)
finish('drop_coin',[0,.44],[])
