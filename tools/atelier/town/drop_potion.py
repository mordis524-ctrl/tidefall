import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from commons import *

ramps['tonic']='310932 720b36 ab0023 ed1326 ff4848 ffad95'
turn([(0,.097,.112),(.026,.149,.204),(.092,.202,.38),(.176,.219,.53),
      (.24,.214,.628),(.316,.172,.766),(.361,.099,.882),(.427,.084,.431)],'tonic',16)
rim(0,.402,0,.127,.082,'gold',14)
turn([(.431,.081,.28),(.519,.094,.464),(.55,.081,.782)],'cedar',10,sm=False)
# Painted glints and a gold star clasp.
ball(-.088,.28,.161,.034,.04,.02,'ivory',7,4,.91)
ball(-.142,.224,.16,.014,.014,.012,'ivory',6,3,.95)
star(.04,.221,.217,.071,'gold','z')
ball(.04,.221,.232,.023,.023,.014,'ivory',6,3,.925)
finish('drop_potion',[0,.48],[])
