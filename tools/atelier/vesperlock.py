"""Vesperlock, the Shut Gate. Run blender -b -t 4 -P tools/atelier/vesperlock.py
The two leaves are his wing cases. All coordinates below are in game space.
"""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
import paint
from mathutils import Matrix,Quaternion
from math import radians as rad
from pathlib import Path

ramps.update({
 'night':'140e2d 1e153e 2b2158 3b3883 6968b6 a396d2',
 'claret':'290e31 391034 65123d 991744 c3385b fa877b',
 'lilac':'24143c 44205e 733282 9956a9 d893c6 fde1bf',
 'brass':'381533 55213a 823544 b65a38 e89743 ffd691',
 'pearl':'291a50 453477 694f9c 917cc1 d3abda fde9bd',
 'glass':'141339 222358 203b72 196991 3cafad a0fce3',
 'void':'100c22 18102f 221138 2a154b 402766 744995'})
LIGHT=shine((.021,1,.603),1.23,'Witchlight')
sides=(-1,1)
bones={}
def part(name,pos,parent=None):
    bones[name]=(pos,parent)
    paint.joint=name
def med(x,y,z,r,h,col,n=8,depth=.13):
    # Raised setting on the positive Z side only.
    turn([(0,r,.27),(.45*depth,r,.7),(.86*depth,r*.77,.92),(depth,r*.61,.49)],
         'brass',n,(x,y,z),'z',h/r,sm=False)
    turn([(.91*depth,r*.68,.35),(1.42*depth,r*.48,.74),(1.52*depth,r*.21,.91)],
         col,n,(x,y,z),'z',h/r,sm=False)

def plate(points,z,th,k,bevel=.106,v=.51,mirror=1):
    # Chamfered enamel panels with a bright lip and a deep undercut.
    x0,y0=np.mean(points,0)
    rows=[]
    for f,t,u in [(1-bevel,0,.22),(1,.34,.35),(1,.73,.61),(1-bevel,1,.82)]:
        row=[]
        for x,y in points:
            px=x0+f*(x-x0)
            py=y0+f*(y-y0)
            row.append(((mirror*px,py,z+t*th),u+.126*(y-y0)-.082*(x-x0),t))
        rows.append(row)
    loft(rows,k,False,False)
    for row,val in [(rows[0],v-.082),(rows[-1],v)]:
        mid=(mirror*x0,y0,row[0][0][2])
        for a,b in zip(row,row[1:]+row[:1]):
            face([a[0],b[0],mid],k,[val+.119*(p[1]-y0)-.096*(p[0]*mirror-x0) for p in (a[0],b[0],mid)])
def mirrored(path,s,k,n=7,depth=.9):
    sweep([(s*x,y,z,r) for x,y,z,r in path],k,n,depth,True)

# Front and rear of each cathedral wing. The split lock is only complete at rest.
def shell(s):
    name='Case'+str(s)
    part(name,(s*2.34,2.93,-1.13),'Root')
    def panel(p,z,t,k,b=.1,v=.5):
        plate(p,z,t,k,b,v,s)
    frame=[(.039,.047),(1.86,.047),(2.111,.34),(2.111,2.627),(1.99,3.199),
           (1.59,3.76),(.97,4.128),(.043,4.577)]
    panel(frame,-.143,.286,'night',.089,.37)
    # A dark spine and a sweeping brass arch extend into the upper tip.
    for d in [1,-1]:
        z=d*.146
        mirrored([(.116,.122,z,.086),(.116,2.8,z,.084),(.116,4.42,z,.099)],s,'brass',7)
        mirrored([(2.006,.234,z,.108),(2.006,2.62,z,.117),(1.866,3.174,z,.118),
                  (1.478,3.679,z,.122),(.863,4.036,z,.119),(.085,4.473,z,.108)],s,'brass',7)
        mirrored([(.098,.177,z,.104),(1.419,.177,z,.098),(2.056,.317,z,.108)],s,'brass',7)
    panel([(.295,.44),(1.54,.44),(1.833,.803),(1.833,2.624),(1.456,3.431),(.32,4.013)],.11,.101,'claret',.105,.47)
    # Iron studs set into the arched backs of both wings.
    for x,y in [(.382,3.941),(1.761,2.996),(.401,.47),(1.767,.48)]:
        ball(s*x,y,-.207,.101,.113,.075,'brass',8,5,.582)
    for d in [-1,1]:
        curl([(s*.326,1.519,.219*d,.054),(s*.733,2.738,.244*d,.074),
              (s*1.189,3.339,.223*d,.061),(s*1.431,3.616,.216*d,.033)],
             'brass',6,steps=2)
    # Rear cloisons and narrow windows
    for i in range(3):
        x=.516+i*.521
        p=[(x-.211,.68+i*.17),(x+.183,1.18+i*.04),(x+.192,3.066-i*.179),(x-.222,3.898-i*.322)]
        panel(p,-.215,.094,'lilac' if i==1 else 'claret')
        panel([(x-.184,1.32+i*.49),(x+.191,1.98+i*.246),(x+.171,3.08-i*.188),
               (x-.164,3.797-i*.309)],.183,.085,'glass',.19,.63)
    panel([(.296,.55),(1.717,.538),(1.77,1.994),(1.42,1.574)],.182,.11,'lilac')
    mirrored([(.241,.496,.296,.054),(.882,1.08,.296,.061),(1.506,1.537,.296,.064),
              (1.91,2.393,.254,.068)],s,'brass',6)
    med(s*1.42,.938,.28,.228,.337,'glass',4,.073)
    # Gothic moth eye on each wing
    med(s*1.09,2.373,.237,.589,.814,'void',8,.109)
    plate([(.744,2.28),(1.095,2.966),(1.416,2.416),(1.078,1.767)],.374,.075,'glass',.19,.71,s)
    plate([(.943,2.396),(1.122,2.807),(1.224,2.383),(1.069,1.988)],.44,.041,LIGHT,.15,.79,s)
    for x,y in [(1.834,.374),(1.842,2.999),(.312,4.037)]:
        ball(x*s,y,.219,.098,.102,.091,'brass',7,4,.65)
    # Semicircular rose window at the seam of the gate
    arc=[(.03+.56*sin(i*pi/10),1.637+.554*cos(i*pi/10)) for i in range(11)]
    panel(arc,.263,.124,'night')
    mirrored([(x,y,.4,.078) for x,y in arc],s,'brass',6)
    key=[(.015,1.283),(.228,1.283),(.127,1.602),(.231,1.727),(.167,1.902),(.015,1.961)]
    panel(key,.376,.071,LIGHT)
    # Move the door mesh into its spread bind pose about the centre of the leaf.
    a=rad(-s*43)
    def bind(p):
        x,y,z=p[0]-s*1.07,p[1]-2.296,p[2]
        return (s*2.34+x*cos(a)-y*sin(a),2.93+x*sin(a)+y*cos(a),z-1.13)
    groups[name]=[([bind(p) for p in ps],*data) for ps,*data in groups[name]]

part('Root',(0,1.82,0))
turn([(1.355,.458,.24),(1.72,.795,.43),(2.17,.603,.31),(2.364,.58,.63)],'void',12,ratio=.78)
turn([(1.602,.7,.19),(1.695,.856,.74),(1.903,.841,.44),(1.992,.681,.7)],'brass',12,ratio=.82,sm=False)
med(0,1.8,.608,.364,.312,'claret',6)
for s in sides:
    paint.joint='Root'
    plate([(.16,1.758),(.865,1.982),(1.12,1.226),(.688,.952),(.273,1.198)],.199,.365,'claret',.153,.473,s)
    mirrored([(.25,1.274,.541,.056),(.656,1.051,.51,.074),(1.084,1.275,.372,.056)],s,'brass')
    # Two-segment greaves. Bind ankle at .24, knee at 1.03.
    suf=str(s)
    x=.583*s
    part('Hip'+suf,(x,1.82,0),'Root')
    turn([(1.014,.287,.37),(1.362,.392,.58),(1.706,.336,.34)],'night',10,(x,0,0))
    part('Knee'+suf,(x,1.03,0),'Hip'+suf)
    turn([(.244,.169,.24),(.418,.319,.52),(.767,.327,.36),(.994,.425,.64),
          (1.16,.314,.45)],'night',10,(x,0,0),ratio=1.17,sm=False)
    med( x,.952,.364,.357,.453,'claret',6)
    part('Boot'+suf,(x,.24,0),'Knee'+suf)
    turn([(0,.398,.26),(.077,.462,.6),(.183,.451,.412),(.357,.312,.65)],'night',10,(x,0,.158),ratio=1.441,sm=False)
    mirrored([(.311,.165,.561,.116),(.57,.167,.733,.131),(.899,.162,.548,.119)],s,'brass',6)
    shell(s)

part('Mantle',(0,1.94,0),'Root')
turn([(1.855,.584,.32),(2.138,.785,.62),(2.393,.807,.38),(2.923,1.202,.58),
      (3.188,1.157,.473),(3.437,.771,.762),(3.523,.527,.22)],'night',16,ratio=.658,sm=False)
for s in sides:
    for i in range(2):
        h=2.077+.291*i
        mirrored([(.021,h,.583,.117),(.652,h+.258,.507,.174),
                  (1.02,h+.558,.086,.073)],s,'lilac',7)
    plate([(.044,2.599),(.119,3.132),(1.034,3.506),(1.212,3.088),(.932,2.673),(.314,2.42)],
          .402,.345,'claret',.139,.497,s)
    mirrored([(.071,2.51,.741,.107),(.727,2.936,.74,.086),(1.234,3.432,.429,.113)],s,'brass',7)
    mirrored([(.043,2.864,.763,.083),(.588,3.105,.782,.114),(1.13,3.41,.532,.067)],s,'pearl',7)
    curl([(s*.041,1.98,-.531,.08),(s*.327,2.235,-.532,.114),
          (s*.689,2.951,-.638,.102),(s*.517,3.421,-.804,.063)],'brass',7,steps=2)
    # Splined mounting spars merge into the rear carapace at the wing roots.
    mirrored([(.11,2.033,-.408,.184),(.607,2.713,-.616,.276),(1.11,3.096,-.897,.263)],s,'claret',8)
med(0,2.79,.734,.412,.644,'void',6,.148)
plate([(0,2.319),(.156,2.823),(0,3.192),(-.156,2.823)],.921,.089,LIGHT)
turn([(3.216,.794,.24),(3.313,1.038,.43),(3.589,.936,.751)],'claret',16,ratio=.879)

part('Mask',(0,3.49,.13),'Mantle')
turn([(3.27,.281,.21),(3.578,.578,.41),(4.071,.622,.618),(4.34,.431,.779),
      (4.488,.136,.67)],'night',12,(0,0,.142),ratio=1.02,sm=False)
plate([(-.522,3.933),(0,4.318),(.522,3.933),(.398,3.53),(0,3.189),(-.398,3.53)],.443,.354,'void',.15,.18)
for s in sides:
    # Raised visor ridges wrap past the ear into the nape.
    curl([(s*.174,4.081,.742,.061),(s*.308,4.375,.33,.087),
          (s*.33,4.326,-.163,.076),(s*.218,3.928,-.452,.054)],'lilac',7,steps=2)
    # Forward pitched sockets are visible from the camera above the hero.
    mirrored([(.069,3.701,.81,.052),(.219,3.754,.823,.091),(.45,3.918,.768,.033)],s,LIGHT,8)
    mirrored([(.047,3.842,.8,.072),(.281,4.009,.747,.122),(.592,4.179,.457,.083)],s,'pearl',7)
    mirrored([(.457,3.728,.647,.183),(.579,4.182,.379,.238),(.986,4.499,.2,.169),
              (1.107,4.878,.057,.113),(1.019,5.153,-.059,.028)],s,'claret',8,.798)
    mirrored([(.492,3.859,.827,.077),(.668,4.337,.508,.092),(1.018,4.613,.29,.056),
              (1.095,4.946,.112,.022)],s,'brass',6)
    mirrored([(.48,3.986,.663,.101),(.469,3.603,.624,.131),(.186,3.197,.823,.046)],s,'night',8)
plate([(0,3.658),(.139,4.134),(0,4.53),(-.139,4.134)],.672,.222,'brass')
med(0,4.117,.83,.128,.227,LIGHT,4,.067)

for s in sides:
    q=str(s)
    part('Arm'+q,(s*1.249,3.068,0),'Mantle')
    turn([(2.124,.299,.33),(2.532,.391,.56),(2.98,.405,.37),(3.142,.357,.61)],'void',10,(1.249*s,0,0))
    paint.joint='Mantle'
    # Swept shoulder shells and raised hems.
    for j in range(2):
        h=2.511+j*.297
        turn([(h,.448,.19),(h+.096,.623,.44),(h+.323,.709,.62),
              (h+.59,.526,.716),(h+.679,.218,.78)],'night' if not j else 'claret',12,(1.299*s,0,0),ratio=1.067,sm=False)
        turn([(h+.037,.555,.31),(h+.11,.648,.79),(h+.164,.654,.54)],'brass',12,(1.299*s,0,0),ratio=1.081)
    mirrored([(.888,3.33,.106,.229),(1.436,3.39,0,.307),
              (1.93,3.556,-.063,.174),(2.243,3.938,-.077,.047)],s,'night',8)
    med(1.337*s,3.053,.675,.269,.343,'glass',6,.116)
    # Scallops below the pauldron and a forward-facing horn ridge.
    for i in range(3):
        ball(s*(1.081+.253*i),2.832+.059*abs(i-1),.571-.051*abs(i-1),.104,.127,.11,'brass',8,5,.64)
    curl([(s*.966,3.343,.361,.059),(s*1.416,3.535,.219,.084),
          (s*1.9,3.64,.064,.068),(s*2.231,3.928,-.067,.032)],'brass',7,steps=2)
    part('Claw'+q,(1.249*s,2.235,0),'Arm'+q)
    turn([(1.077,.305,.51),(1.362,.425,.621),(1.806,.503,.422),
          (2.015,.552,.688),(2.285,.359,.33)],'night',10,(1.249*s,0,0),ratio=1.126,sm=False)
    turn([(1.154,.344,.29),(1.234,.423,.789),(1.345,.437,.49)],'brass',10,(1.249*s,0,0),ratio=1.143)
    plate([(.838,2.057),(1.249,2.401),(1.653,2.057),(1.445,1.414),(1.249,1.194),(.979,1.414)],
          .29,.31,'claret',.19,.51,s)
    mirrored([(1.243,1.411,.613,.048),(1.243,1.917,.617,.103),(1.243,2.242,.58,.032)],s,LIGHT,6)
    ball(s*1.249,1.089,0,.39,.381,.435,'void',10,5)
    for i in [-1,0,1]:
        x=1.249+.252*i
        mirrored([(x,1.161,.223,.151),(x+.021, .922,.341,.149),
                  (x-.032,.607+.109*abs(i),.258,.106),(x-.129,.402+.138*abs(i),.008,.034)],s,'pearl',7)
    mirrored([(.947,1.138,.132,.163),(.736,.91,.148,.129),(.754,.722,-.02,.041)],s,'brass',7)
# Keep the brightest values on the mask. The chest and gauntlets sit in shadow.
for name,faces in groups.items():
    for i,(ps,k,vs,ts,sm) in enumerate(faces):
        if k!=LIGHT:
            tone=.094 if k in ('claret','brass') and name!='Mask' else .04
            vs=[v-tone+.028*sin(14*x+3*y-2*z) for (x,y,z),v in zip(ps,vs)]
            faces[i]=(ps,k,vs,ts,sm)
print('Budget' ,sum(len(f[0])-2 for g in groups.values() for f in g))
from vesper_motion import animate
animate(assemble(),bones)
