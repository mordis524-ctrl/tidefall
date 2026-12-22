"""Cinder Snail. +Z is forward. One skin and three looping NLA tracks."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
import paint
from mathutils import Euler
ember=shine((1,.261,.016),1.31)
honey=shine((1,.621,.071),1.64,'Hearth')
ramps['mango']='6b1638 a5283d e04a20 ff8b27 ffc349 ffe5a8'
ramps['tile']='211440 402050 65264c a43941 e36035 ffc675'
ramps['pearl']='542344 a85a4c dc9056 ffd790 fff4c8 fffae2'
# A continuous wavy foot. Keep the sole flat and let the head and tail pull the upper skin.
def mantle():
    rows=[]
    for h,r,c in [(0,.734,.23),(.074,.944,.46),(.15,1.016,.69),(.21,1,.94),
                  (.265,.966,.58),(.343,.947,.32),(.495,.891,.58),(.74,.736,.79),(.825,.51,.37)]:
        row=[]
        for i in range(44):
            t=i*tau/44;w=r*(1+.036*cos(11*t))
            x=sin(t)*w*(.929+.185*cos(t));z=2.238*w*cos(t)-.109
            row.append(((x,h*(1+.123*cos(11*t)),z),c+.055*cos(11*t)-.101*sin(t),h))
        rows.append(row)
    loft(rows,'mango')
mantle()
paint.joint='tail'
curl([(0,.502,-1.68,.327),(.086,.485,-2.07,.256),(.159,.645,-2.383,.159),
      (.066,.756,-2.533,.017)],'fire',12,.96)
paint.joint='head'
ball(0,.678,1.14,.868,.57,.905,'mango',24,14,.54)
ball(0,.786,1.51,.848,.604,.682,'mango',24,14,.62)
ball(0,.626,1.809,.57,.282,.423,'cream',18,10,.731)
curl([(-.207,.702,2.176,.013),(-.166,.649,2.212,.025),(0,.591,2.237,.032),
      (.152,.651,2.218,.025),(.221,.716,2.166,.011)],'ink',7,light=.121)
for d in [-1,1]:
    # Rosy cheeks, spark freckles and little feelers.
    ball(.516*d,.811,2.038,.158,.092,.049,'rose',10,6,.625)
    for x,y,z,r in [(.411,.904,2.101,.038),(.544,.966,1.993,.043),(.623,.907,1.958,.031)]:
        ball(x*d,y,z,r,r,r,'cream',7,4,.905)
    curl([(.572*d,.518,1.902,.096),(.788*d,.48,2.056,.071),(.903*d,.636,2.155,.044)],'fire',8)
    ball(.903*d,.636,2.155,.09,.095,.095,'mango',10,6,.761)
    paint.joint='stalk'+str(d)
    curl([(.313*d,1.011,1.518,.198),(.439*d,1.383,1.619,.144),
          (.541*d,1.679,1.62,.199)],'mango',12)
    ball(.553*d,1.747,1.653,.414,.433,.396,'fire',16,10,.65)
    ball(.539*d,1.763,1.819,.38,.378,.31,'pearl',16,10,.726)
    # Warm raised brow on the stalks and a cuff of lapis enamel.
    curl([(.553*d+.39*sin(t),1.747+.41*cos(t),1.867,.066+.024*cos(t)) for t in
          [-1.412,-.98,-.46,0,.46,.98,1.412]],'mango',7,steps=2)
    turn([(-.07,.152,.31),(0,.195,.711),(.071,.165,.416)],'teal',11,(d*.441,1.361,1.604))
    paint.joint='eye'+str(d)
    ball(.508*d,1.773,2.03,.251,.289,.144,'teal',16,10,.527)
    ball(.493*d,1.803,2.102,.194,.231,.103,'ink',14,9,.153)
    ball(.493*d-.078,1.911,2.176,.072,.083,.039,'pearl',9,6,.984)
    ball(.493*d+.104,1.733,2.188,.028,.03,.024,'pearl',7,4,.958)
    paint.joint='head'
# Ember freckles continue around the cheeks.
for d in [-1,1]:
    for x,y,r in [(.38,1.187,.043),(.532,1.048,.059),(.669,.883,.067),(.719,.769,.027),
                  (.772,.68,.052),(.703,.966,.029),(.587,1.122,.03),(.258,1.236,.016)]:
        z=1.51+.682*sqrt(max(0,1-(x/.848)**2-((y-.786)/.604)**2))
        ball(d*x,y,z,r,r*.83,r*.49,'pearl',7,4,.822)
# Squat ceramic forge, iron ribs and arched firebox.
paint.joint='kiln'
turn([(.537,.656,.22),(.777,.978,.39),(1.201,1.184,.303),(1.69,1.23,.552),
      (2.082,1.141,.32),(2.412,1.017,.625),(2.676,.85,.463),
      (2.865,.523,.78),(2.932,.247,.325)],'tile',28,(0,0,-.473),ratio=1.128)
def collar(y,r,h,k='gold',z=-.473,ratio=1.128,n=28):
    turn([(-h*.5,r*.96,.235),(-h*.23,r,.546),(h*.304,r,.69),(h*.5,r*.944,.84)],k,n,(0,y,z),ratio=ratio)
collar(.93,1.127,.226,'teal')
collar(1.016,1.154,.09)
collar(2.357,1.107,.152,'teal')
collar(2.423,1.094,.071)
for d in (-1,1):
    # A cast brass spiral around a radiant round side window.
    def port(prof,k):
        turn([(d*x,r,l) for x,r,l in prof],k,22,(0,1.645,-.448),'x')
    port([(.767,1.006,.32),(.982,.986,.644),(1.128,.898,.484),(1.191,.789,.396)],'teal')
    port([(1.127,.81,.36),(1.18,.837,.77),(1.229,.805,.57)],'gold')
    port([(1.206,.728,.362),(1.293,.671,.53),(1.318,.483,.693)],'tile')
    port([(1.326,.319,.32),(1.344,.296,.86)],ember)
    path=[]
    for i in range(41):
        t=i/40;r=.139+.609*t;a=t*tau*1.18+pi*.7
        path.append((1.361*d,1.645+r*cos(a),-.448+r*sin(a),.052+.044*t))
    sweep(path,'gold',7)
    for i in range(8):
        t=i*pi*.25
        ball(1.101*d,1.645+.92*cos(t),-.448+.92*sin(t),.077,.068,.068,'gold',7,5)
    for i in range(3):
        z=-.473+(i-1)*.32
        ball(d*.865,2.533,z,.096,.186,.103,ember,9,5)
# Peaked doorway at the front over the head.
for d in [-1,1]:
    z0=.833 if d==1 else -1.759
    def door(path,k,n=8):
        sweep([(x,y,z0+d*z,r) for x,y,z,r in path],k,n)
    ball(0,1.867,z0,.648,.575,.161,'ink',18,10,.331)
    ball(0,1.863,z0+.087*d,.496,.459,.138,ember,18,10)
    ball(0,1.744,z0+.156*d,.355,.273,.093,honey,12,8)
    door([(-.572,1.487,.083,.105),(-.57,1.926,.13,.105),(-.456,2.182,.108,.115),
          (-.216,2.351,.062,.111),(0,2.396,.038,.131),(.216,2.351,.062,.111),
          (.456,2.182,.108,.115),(.57,1.926,.13,.105),(.572,1.487,.083,.105)],'gold')
    for i in [-1,0,1]:
        door([(.231*i,1.479,.215,.044),(.231*i,1.881,.266,.046),
              (.231*i,2.367-.08*abs(i),.101,.048)],'ink',6)
    door([(-.689,1.436,.191,.091),(0,1.436,.229,.116),(.689,1.436,.191,.091)],'gold')
    door([(0,2.216,.231,.109),(0,2.438,.164,.167),(0,2.659,.072,.018)],'teal',5)
# Staggered curved roof tiles. Restrict the hot accents to the furnace and the vent.
for i in range(14):
    a=tau*i/14
    sweep([(r*sin(a),y,-.473+r*1.128*cos(a),w) for y,r,w in
           [(2.459,1.011,.079),(2.523,.986,.226),(2.735,.754,.186),(2.914,.481,.107)]],
          'tile',8,.77,False,.52+.104*(i%2))
# Fish-scale edges on the upper course, little stamped brass heat shields.
for i in range(14):
    a=tau*(i+.5)/14
    sweep([(r*sin(a),y,-.473+r*1.128*cos(a),w) for y,r,w in
           [(2.676,.922,.066),(2.758,.821,.169),(2.872,.607,.15),(2.948,.41,.061)]],
          'fire',8,.74,False,.526+.11*(i%2))
    ball(.9*sin(a),2.749,-.473+1.012*cos(a),.047,.051,.053,'gold',7,4)
# Enamelled flue.
turn([(2.742,.472,.164),(2.938,.417,.443),(3.178,.348,.712),(3.541,.396,.413),
      (3.613,.45,.693)],'ink',16,(0,0,-.653))
for y,r,h in [(2.918,.504,.15),(3.226,.391,.087),(3.547,.479,.161)]:
    collar(y,r,h,'gold',-.653,1,16)
for i in range(8):
    a=tau*i/8
    ball(.38*sin(a),3.383,-.653+.38*cos(a),.041,.096,.041,ember,7,4)
paint.joint='flare'
curl([(0,3.573,-.653,.264),(.051,3.783,-.707,.243),(-.072,4.011,-.726,.106),
      (.024,4.235,-.832,.009)],ember,10)
curl([(0,3.573,-.487,.133),(.089,3.778,-.517,.125),(.033,3.988,-.627,.014)],honey,9)
for d in (-1,1):
    paint.joint='spark'+str(d)
    ball(.338*d,3.976+.134*d,-.724,.067,.116,.063,honey,8,5,sm=False)

# Rest pivots and a continuous skin across the forward and rear shoulders of the foot.
bones={'body':(None,0,0,0),'head':('body',0,.52,.637),'tail':('body',0,.31,-1.376),
       'kiln':('body',0,.683,-.473),'flare':('kiln',0,3.544,-.653)}
for d in [-1,1]:
    suffix=str(d)
    bones['stalk'+suffix]=('head',d*.329,1.072,1.521)
    bones['eye'+suffix]=('stalk'+suffix,d*.52,1.768,1.97)
    bones['spark'+suffix]=('flare',.338*d,3.976+.134*d,-.724)
# Scumbled highlights for the kiln glaze and skin. Draw into the base colour
# so the game can discard all other maps and retain the brushwork.
original=paint.atlas
def glaze(used,small):
    img=original(used,small);w,h=img.size
    colors=np.empty((h,w,4),dtype='f');img.pixels.foreach_get(colors.ravel())
    y,x=np.mgrid[:h,:w]
    u=x/w;v=y*len(used)/h
    a=u*182+v*13+1.3*np.sin(u*119+v*26)+.6*np.sin(u*269-v*52)
    b=v*78+u*54+np.sin(39*v-u*34)
    m=np.sin(a)*np.cos(b)+.59*np.sin(2.1*a+.2*b)*np.cos(2*b)+.38*np.cos(4*b-3*a)
    fleck=np.maximum(m-1.12,0)
    for i,key in enumerate(used):
        rows=(v[:,0]>=i)&(v[:,0]<i+1)
        amount={'gold':.038,'ink':.039,'teal':.047,'mango':.069,'tile':.123,'fire':.084}.get(key,.026)
        f=m[rows]*amount+fleck[rows]*.14
        colors[rows,:,:3]=np.clip(colors[rows,:,:3]+f[:,:,None]*[1,.95,.69],0,1)
    img.pixels.foreach_set(colors.ravel());img.pack()
    return img
paint.atlas=glaze
parts=assemble()
sc=bpy.context.scene;sc.render.fps=24
arm=bpy.data.armatures.new('Snail')
rig=bpy.data.objects.new('Cinder',arm);sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
for key,(parent,x,y,z) in bones.items():
    b=arm.edit_bones.new(key);b.head=(x,-z,y);b.tail=(x,-z+.15,y)
    if parent:b.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
for key,ob in parts.items():
    ob.select_set(True)
    vg=ob.vertex_groups.new(name=key);vg.add(list(range(len(ob.data.vertices))),1,'REPLACE')
    if key=='body':
        for s,k in [(1,'head'),(-1,'tail')]:
            target=ob.vertex_groups.new(name=k)
            for v in ob.data.vertices:
                w=max(0,min(1,(-v.co.y*s-.56)/1.34))*min(1,v.co.z*1.52)
                if w>0:
                    vg.add([v.index],1-w,'REPLACE');target.add([v.index],w,'REPLACE')
bpy.context.view_layer.objects.active=parts['body'];bpy.ops.object.join()
ob=parts['body'];ob.parent=rig;ob.modifiers.new('Rig','ARMATURE').object=rig
rig.animation_data_create();ad=rig.animation_data
for clip,N in [('idle',72),('slide',32),('attack',24)]:
    act=bpy.data.actions.new(clip+' motion');ad.action=act
    for f in range(N+1):
        t=f/N;q=t*tau
        def bell(mid,width):
            return (.5+.5*cos(pi*(t-mid)/width)) if abs(t-mid)<width else 0
        crawl=sin(q) if clip=='slide' else 0
        wind=bell(.239,.239) if clip=='attack' else 0
        hit=bell(.48,.149) if clip=='attack' else 0
        recover=bell(.699,.222) if clip=='attack' else 0
        blink=bell(.724,.045) if clip=='idle' else .52*hit
        def pose(key,x=0,y=0,z=0,move=(0,0,0),size=(1,1,1)):
            b=rig.pose.bones[key];b.rotation_mode='QUATERNION'
            b.rotation_quaternion=Euler((x,y,z)).to_quaternion()
            b.location=(move[0],-move[2],move[1]);b.scale=size
            for k in ['location','rotation_quaternion','scale']:b.keyframe_insert(k,frame=f)
        pose('body',z=.073*crawl,size=(1-.038*crawl,1+.057*crawl,1))
        pose('head',.036*sin(q)-.194*wind+.156*hit-.077*recover,.052*crawl,.037*sin(q),
             move=(0,.051+.033*sin(q)+.138*wind+.253*hit,-.194*wind+.424*hit-.097*recover))
        pose('tail',-.106*cos(q),.24*crawl,.116*sin(q*2))
        pose('kiln',.031*cos(q)-.133*wind+.198*hit-.064*recover,.081*crawl+.028*sin(q),.036*crawl,
             move=(0,.035*sin(q)+.034*crawl,0))
        pose('flare',.147*cos(q*3),.193*sin(q*2),size=(1,1,1+.14*sin(q*4)+.756*hit-.428*wind))
        for d in [-1,1]:
            pose('stalk'+str(d),.093*sin(q*2+d*.77)+.217*wind-.27*hit,
                 d*.062*sin(q+d)+d*.173*wind,d*.055*cos(q))
            pose('eye'+str(d),move=(.034*sin(q),0,0),size=(1,1,1-.913*blink))
            pose('spark'+str(d),move=(.081*d*sin(q*2),.136*cos(q*2+d)+hit*.224,0),
                 size=(1,1,1+.41*cos(q*3+d)))
    track=ad.nla_tracks.new();track.name=clip;track.strips.new(clip,0,act)
    track.mute=True;ad.action=None
for track in ad.nla_tracks:track.mute=False
sc.frame_set(0)
save('cinder_snail',True)
