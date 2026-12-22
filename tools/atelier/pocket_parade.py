import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
# Three wind-up brass ducklings goose-step around a drum. Their hats are the three found buttons.
star=shine((.053,.987,.767),1.24)
turn([(0,.154,.27),(.24,.392,.67),(.52,.354,.46),(.733,.212,.68),
      (2.852,.21,.39),(5.633,.211,.58),(6.341,.319,.684),(6.93,.565,.32)],'teal',12)
for y,r in [(.43,.378),(2.58,.268),(4.961,.275),(5.912,.319)]:
    band(y,r,.169,n=10)
turn([(6.082,.236,.46),(6.46,.52,.756),(6.803,1.387,.44),(7.061,1.605,.696)],'gold',16)
turn([(6.973,1.604,.29),(7.223,1.56,.67),(7.696,1.556,.36)],'rose',20)
band(7.025,1.692,.195,'gold',20)
band(7.731,1.708,.216,'gold',20)
for i in range(12):
    t=tau*i/12
    sweep([(1.59*sin(a),y,1.59*cos(a),.071) for a,y in
           [(t,7.086),(t+pi/12,7.644),(t+pi/6,7.086)]],'gold',4,1,True)
# The spike is a little guiding star, visible between the musicians.
turn([(7.822,.318,.32),(8.441,.209,.622),(9.272,.128,.701)],'gold',10)
jewel(0,9.375,0,.525,.625,.179,star,4)
for i in range(3):
    a=.272+i*tau/3;sn=sin(a);cs=cos(a)
    def point(x,y,z=0):
        return (1.154*sn+x*cs+z*sn,y,1.154*cs-x*sn+z*cs)
    ball(*point(0,8.351),.438,.394,.43,'gold',9,6)
    ball(*point(.169,8.83),.362,.362,.362,'gold',10,6)
    sweep([(*point(.35,8.789),.138),(*point(.586,8.781),.17),(*point(.779,8.828),.024)],'fire',6,1.3)
    sweep([(*point(-.125,8.33),.257),(*point(-.49,8.353),.176),
           (*point(-.765,8.617),.021)],'gold',6)
    for d in [-1,1]:
        ball(*point(.316,8.896,.308*d),.071,.081,.069,'ink',7,4,.166)
        sweep([(*point(.196,8.346,.347*d),.142),(*point(-.115,8.33,.42*d),.186),
               (*point(-.436,8.488,.399*d),.024)],'teal',6,.74)
        sweep([(*point(0,8.239,.128*d),.112),(*point(.251*d,7.945,.179*d),.116),
               (*point(.256*d+.236,8.03 if d==1 else 7.899,.174*d),.089)],'gold',6)
    turn([(0,.344,.31),(.079,.288,.75),(.343,.339,.57),(.431,.287,.34)],'teal',9,point(.169,9.048))
    turn([(0,.344,.461),(.092,.344,.76)],'gold',9,point(.169,9.326))
    sweep([(*point(.164,9.431),.096),(*point(.141,9.693),.146),
           (*point(-.102,9.815),.051)],'rose',7)
    ball(*point(.17,9.231,.303),.094,.098,.093,star,7,4)
# Rosy tassel, attached by a curved gold cord and ferrule.
curl([(1.431,7.011,0,.092),(1.989,7.442,0,.105),(2.224,7.031,0,.117),
      (1.91,6.537,0,.131),(1.87,6.201,0,.097)],'gold',7)
ball(1.87,6.166,0,.297,.327,.297,'rose',10,6)
turn([(-.115,.259,.431),(.115,.273,.721)],'gold',10,(1.87,5.901,0))
for i in range(7):
    a=i*tau/7
    sweep([(1.87+.089*sin(a),5.836,.085*cos(a),.13),
           (2.006+.16*sin(a),5.35,.159*cos(a),.169),
           (2.306+.226*sin(a),4.941+.109*cos(a),.227*cos(a),.162)],
          'rose',7,1,False,.492+.114*(i%2))
finish('pocket_parade',3.79,6.803)
