"""Bake the approved portrait onto the face UVs, paint the remaining islands in Blender."""
import sys
from mesh import *

def rgb(h): return np.array(list(bytes.fromhex(h)),float)
def ramp(v,*stops):
    return np.stack([np.interp(v,[t for t,c in stops],[rgb(c)[i] for t,c in stops]) for i in range(3)],axis=-1)
def tile(x,y,w,h):
    v,u=np.mgrid[0:h,0:w]
    return u/(w-1),v/(h-1)
def atlas():
    a=np.zeros((1024,1024,3),float)
    # Project the owner's face pigment using the same camera as the approved front.
    source=bpy.data.images.load(str(root/'docs/blender/mage-reference.png'))
    w,h=source.size
    raw=np.empty(w*h*4,np.float32)
    source.pixels.foreach_get(raw)
    src=raw.reshape(h,w,4)[::-1,:,:3]
    src=255*src
    v,u=np.mgrid[:304,:260]
    y=1556+(264-v)/.96
    x=(u-130)/1.34
    sy=np.clip(342-(y-1556)/1.41,206,338)
    sx=x/1.42
    span=np.interp(sy,[206,225,258,289,306,329,338],[38,49,52,48,43,21,10])
    # Bilinear resampling keeps the brow and lip contours continuous.
    sample=430+sx.clip(-span,span)
    ix,iy=sample.astype(int),sy.astype(int)
    fx,fy=(sample-ix)[...,None],(sy-iy)[...,None]
    face=(1-fy)*((1-fx)*src[iy,ix]+fx*src[iy,ix+1])+fy*((1-fx)*src[iy+1,ix]+fx*src[iy+1,ix+1])
    fade=np.clip((abs(sx)-span+4)/6,0,1)[...,None]
    face=face*(1-fade)+np.array([228,158,121])*fade
    # Reinforce the two tiny reflected highlights lost at texture scale.
    for cx in (-30,25):
        glint=np.exp(-((sx-cx+2.3)**2+(sy-251.4)**2)/2.2)
        face+=glint[...,None]*[122,119,104]
    edge=((abs(sx)/span)**3).clip(0,1)
    a[:304,:260]=face*(.955-.135*edge[...,None])
    u,v=tile(0,0,86,304)
    a[:304,260:346]=ramp(v,(0,'90453a'),(.36,'d89475'),(.46,'eaa580'),(.6,'b76950'),(.89,'e8a67d'),(1,'975248'))
    # Rounded folds inside the ear instead of a straight painted stripe.
    hollow=np.exp(-((np.minimum(u,1-u)-.19)/.075)**2-((v-.79)/.068)**2)
    a[:304,260:346]*=(1-.47*hollow[...,None])
    for x1,x2,threshold in [(349,600,2),(600,797,.485),(797,1024,.27)]:
        u,v=tile(0,0,x2-x1,304)
        u=u+.024*np.sin(7*v+u*6)+.009*np.sin(18*v+u*12)
        band=(.5+.5*np.cos(tau*(u*3+.12*np.sin(6*v))))**1.6
        shine=np.exp(-((v-.34+.04*np.sin(u*30))/.09)**2)
        f=.165+.32*band+.42*shine+.1*np.sin(50*u)+.025*np.sin(148*u)
        hair=ramp(f,(0,'100e28'),(.25,'202447'),(.5,'364782'),(.75,'6076ab'),(1,'8694c2'))
        fire=ramp(f+.46*v,(0,'703324'),(.3,'bc7229'),(.52,'efb14a'),(.76,'ffda78'),(1,'fff6ac'))
        mix=np.clip((v-threshold+.145*band+.056*np.cos(26*u))*7,0,1)[...,None]
        a[:304,x1:x2]=hair*(1-mix)+fire*mix
    if '--portrait' not in sys.argv:
        from cloth import paint
        paint(a)
    return Image.fromarray(np.uint8(np.clip(a,0,255)))
