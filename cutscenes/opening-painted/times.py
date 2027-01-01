# all times of the painted opening in one place (seconds of the whole film, 24 pictures a second)
import numpy as np
from scipy.interpolate import PchipInterpolator as _P
FPS=24;LEN=75.5;TITLE=66.0        # here title.py takes over (the camera tilts up)
# ---- her voice. SPEAK: when her first word starts. The recordings stay exactly as they are (his word, Dec 31: slowing her down gave her "a weird echo"). Only the gaps between the lines change
SPEAK={1:1.8,2:8.85,3:13.1,4:17.3,5:21.8,6:30.2,7:34.5,8:43.15,9:53.75,10:61.65}
# ---- the wall has a clock of its own: wall.py was made for the first, faster version (60 s). Left = its time, right = the film's time
WSPEAK={1:1.5,2:7.35,3:10.75,4:14.0,5:17.55,6:25.75,7:29.0};WHIT=23.42;WDARK=24.95;WAGAIN=25.25;WREAL=30.75
_A=[(0,0),(1.5,1.8),(4.65,5.05),(6.3,6.75),(6.75,7.6),(7.65,8.75),(10.15,11.95),(11.1,13.1),(11.75,14.05),(12.9,15.35),(13.15,16.15),(14.05,17.3),(16.5,19.9),(17.15,20.75),(18.05,21.9),(23.0,27.25),(23.42,27.67),(24.5,28.75),(25.6,29.85),(27.25,31.73),(27.9,32.5),(28.15,33.05),(29.05,34.2),(30.75,36.1),(33.05,38.5),(37.2,43.9),(38,44.9)]
warp=_P([b for a,b in _A],[a for a,b in _A]);nw=_P([a for a,b in _A],[b for a,b in _A])      # film -> wall, wall -> film
_g=np.arange(0,45,.002);_w=warp(_g);nw=lambda x:float(np.interp(x,_w,_g))
HIT,DARK,AGAIN,REAL=[nw(x) for x in (WHIT,WDARK,WAGAIN,WREAL)]
SUN=43.6;WALL=1050          # the sunrise is gone; so many pictures come from wall.py
T8,T9,T10,T11=43.0,48.83,53.0,60.75   # the old shots 8 to 11 start here, under a fade
if __name__=='__main__':
    r=np.gradient(_w,_g);print('the wall runs at',r[:int(44/.002)].min().round(2),'to',r[:int(44/.002)].max().round(2),'| hit',HIT,'real',REAL)
