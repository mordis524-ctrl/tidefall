import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

# Place on the surface of the pier with the arm reaching toward +X.
turn([(0,.27,.17),(.076,.295,.29),(.19,.23,.54),(.4,.173,.35),(1.7,.136,.56),(2.26,.157,.65)],'cedar',11)
for h,r in [(.16,.267),(.47,.199),(1.82,.18),(2.25,.22)]:band(h,r,.094,'gold',10)
turn([(.51,.183,.22),(.59,.188,.66),(1.66,.145,.53),(1.78,.181,.81)],'lagoon',10)
for h in [.3,.366,.432,1.93,2,2.07]:hoop(0,h,0,.17,.039,'linen',10)
sweep([(0,1.61,0,.086),(.32,1.99,0,.074),(.65,2.23,0,.061)],'cedar')
curl([(-.26,2.19,0,.071),(.21,2.24,0,.11),(.84,2.36,0,.094),(1.14,2.28,0,.082),(1.161,2.13,0,.065),(1.05,2.11,0,.027)],'lagoon',9)
turn([(2.26,.159,.4),(2.43,.14,.74),(2.58,.017,.95)],'gold',9)
rod((.89,2.34,0),(.89,2.01,0),.038)
lantern(.89,1.463,0,1.32)
star(0,1.38,.16,.212,'gold','z')
for i in range(3):
    a=tau*i/3
    ball(.23*sin(a),.094,.23*cos(a),.086,.088,.084,'teal',8,4)
finish_shore('dock_lantern')
