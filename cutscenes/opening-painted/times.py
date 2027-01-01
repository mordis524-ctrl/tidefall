# all times of the painted opening in one place (seconds of the whole film, 24 pictures a second)
import numpy as np
from scipy.interpolate import PchipInterpolator as _P
FPS=24;LEN=70.9
# ---- her voice. SPEAK: when her first word starts. SLOW: every line this much longer. BREATH: her own pauses inside a line (where in the recording, how much longer)
SPEAK={1:1.7,2:8.95,3:13.25,4:17.25,5:21.3,6:30.2,7:34.25,8:43.35,9:54.8,10:63.0}
SLOW=1.06
BREATH={1:[(1.61,.30),(3.68,.25)],2:[(1.40,.20)],3:[(1.23,.20)],5:[(1.46,.25)],6:[(1.53,.20)],7:[(2.10,.60),(3.34,.25)],8:[(3.20,.45),(6.245,.35)],9:[(2.67,.50)],10:[(2.30,.35)]}
# ---- the wall has a clock of its own: wall.py was made for the first, faster version (60 s). Left = its time, right = the film's time
WSPEAK={1:1.5,2:7.35,3:10.75,4:14.0,5:17.55,6:25.75,7:29.0};WHIT=23.42;WDARK=24.95;WAGAIN=25.25;WREAL=30.75
_A=[(0,0),(1.5,1.7),(4.65,5.6),(6.3,7.35),(6.75,7.95),(7.65,9.1),(10.15,12.1),(11.1,13.25),(11.75,14.45),(12.9,15.7),(13.15,16.05),(14.05,17.15),(16.5,19.55),(17.15,20.35),(18.05,21.45),(23.0,27.43),(23.42,27.85),(24.5,28.93),(25.6,30.03),(27.25,32.0),(28.15,33.0),(29.05,34.1),(30.75,36.35),(33.05,38.9),(37.2,44.0),(38,45)]
warp=_P([b for a,b in _A],[a for a,b in _A]);nw=_P([a for a,b in _A],[b for a,b in _A])      # film -> wall, wall -> film
_g=np.arange(0,45,.002);_w=warp(_g);nw=lambda x:float(np.interp(x,_w,_g))
HIT,DARK,AGAIN,REAL=[nw(x) for x in (WHIT,WDARK,WAGAIN,WREAL)]
SUN=43.85;WALL=1054          # the sunrise is gone; so many pictures come from wall.py
T8,T9,T10,T11=43.25,50.2,54.5,62.5   # the old shots 8 to 11 start here, under a fade
if __name__=='__main__':
    r=np.gradient(_w,_g);print('the wall runs at',r[:int(44/.002)].min().round(2),'to',r[:int(44/.002)].max().round(2),'| hit',HIT,'real',REAL)
