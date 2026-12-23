import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from mint import *

# Three touching coins support a fourth across the gap.
for x,z,a in [(-.175,.11,-.61),(.175,.11,.413),(0,-.193,-1.53)]:
    coin(x,0,z,angle=a,n=12)
coin(.02,.078,.007,angle=-.115,n=12)
finish('drop_coin_pile',[0,.56],[])
