import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from commons import *

def coin(x,y,z,r=.175,angle=0,n=11):
    turn([(0,r*.893,.238),(.017,r,.416),(.062,r,.851),(.078,r*.897,.846),
          (.074,r*.759,.581)],'gold',n,(x,y,z),sm=False)
    # Broad two-tone breaking wave on a recessed field.
    def p(u,v,h=.078):
        return (x+r*(u*cos(angle)-v*sin(angle)),y+h,z+r*(v*cos(angle)+u*sin(angle)))
    # Paired points trace the crest back under itself.
    strip=[(-.69,.081,-.57,.387),(-.416,-.038,-.217,.427),
           (-.191,-.362,.174,.406),(.165,-.572,.49,.309),
           (.486,-.449,.258,.148),(.626,-.156,.094,.037),
           (.389,-.221,.156,-.114),(.269,-.087,.274,-.054)]
    for a,b in zip(strip,strip[1:]):
        face([p(*a[:2]),p(*b[:2]),p(*b[2:]),p(*a[2:])],'brass',[.176,.128,.376,.299])
        face([p(*a[:2]),p(*b[:2]),p(b[0]*1.14,b[1]*1.21),p(a[0]*1.14,a[1]*1.21)],'ivory',[.951,.968,.774,.859])
