"""colors, lava, glassy crystals, gold -> g_color.png (alpha = glass), g_orm.png, g_normal.png, g_glow.png"""
import numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
S=2048;r=np.load('g_raw.npz');m=np.load('masks.npz');I0,I1=r['I0'],r['I1'];p=r['p'];nn=r['n'];col=r['col'].astype(float);orm=r['orm'].astype(float);used=np.load('g_used.npy')
ss=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1))
def img(a): o=np.zeros((S,S)+a.shape[1:]);o[I0,I1]=a;return o
def blur(a,s):
    b=img(a);w=nd.gaussian_filter(used.astype(float),s);return (nd.gaussian_filter(b,s if b.ndim==2 else (s,s,0))/np.maximum(w,1e-6).reshape(w.shape+(1,)*(b.ndim-2)))[I0,I1]
x,y,z=p.T;tag=m['tag'].round().astype(int);edge=m['edge'].astype(float);flat=ss(.1,.5,m['flat'].astype(float));l=np.load('low1.npz');big=(tag>0)&(tag<5);ax=np.abs(x);gold,cr,tooth,claw,th,ao=(m[k].astype(float) for k in('gold','cr','tooth','claw','thick','ao'))
gold=np.where(tag>=5,(tag<9)*1.,0);cr=np.where(big,1.,np.where(tag==0,ss(.2,.75,cr),0.));bone=np.maximum(ss(.2,.7,tooth),ss(.2,.7,claw));gum=(tag==0)&(z>.735)&(z<.766)&(y<-.083)&(y>-.115)&(ax<.082)&(tooth>.05);bone[gum]=0;col[gum]=[.78,.36,.08]   # a tiny tooth right on the skin between the jaws: skin now
from scipy.spatial import cKDTree
# the skin of the big crystals where treasures sat, and the places Meshy had left open: colors of the clean glass around them
for g_ in(1,2,3,4):
    me=np.where(tag==g_)[0];ok=me[(flat[me]<.05)];ok=ok[::3];t_=cKDTree(p[ok]);dd,j=t_.query(p[me],k=40);w_=np.exp(-(dd/(dd[:,:1]+.012))**2);sm=(w_[:,:,None]*col[ok][j]).sum(1)/w_.sum(1,keepdims=True);f_=np.maximum(flat[me],.72)[:,None];col[me]=col[me]*(1-f_)+sm*f_
R,G,Bl=col.T;lum=col@[.3,.59,.11];hsv=cv2.cvtColor(col[None].astype('f4'),cv2.COLOR_RGB2HSV)[0];hue,sat=hsv[:,0],hsv[:,1]
warm=np.clip((R-Bl)/(R+.05),0,1)*(hue<50)
line=np.clip((lum-blur(lum,7))*7,0,1)*(1-bone)*(1-gold)*(1-cr)
rock=(1-cr)*(1-gold)*(1-bone)
# --- rock: a little lighter and more purple, light on the edges, dark in the folds
c=col.copy();c=c*(1-rock[:,None])+rock[:,None]*c**1.22;pur=ss(-.05,.75,nn[:,1])*rock;c=c+rock[:,None]*np.array([.012,.000,.030])*(.6+.4*ao[:,None])
c*=(1-(1-ao)[:,None]*.38*(rock+.5*cr+.35*gold)[:,None])
# --- lava: the belly, throat and underside of the tail, strongest at the very bottom, brighter in the cracks
zt=ss(-.98,-.60,z);wide=.145*np.where(z<-.3,np.clip(.25+1.1*(z+.95),.3,1),1);wide=np.where(z>.5,.10,wide)
mid=1-ss(wide*.95,wide*1.25,ax);down=ss(.15,-.75,nn[:,1]);low=ss(.0,-.14,y)*(z<.55)+ss(.02,-.10,y)*(z>=.55)
belly=rock*mid*np.clip(down*.75+low*.62,0,1)*np.clip(low*1.6+down*.5,0,1)*(.45+.55*zt);belly*=1-ss(.80,.93,z)*.6
side=rock*ss(.10,-.14,y)*(1-ss(.13,.17,ax))*(z<.55)*.85
legs=rock*(ax>.11)*ss(.02,-.20,y)*.35
inmouth=rock*(z>.55)*ss(.35,.6,warm)*(R>.30)*(y>-.14)*(y<.06)
crack=np.clip(line*(.5+1.6*warm),0,1)
heat=np.clip(belly*(.50+.5*np.clip(warm*1.3,0,1))+.0,0,1);hot=np.clip(belly*crack*1.5+side*crack*1.5+legs*crack*1.3+rock*crack*.28*ss(.25,-.05,y),0,1)
ramp=lambda t:np.stack([np.interp(t,[0,.25,.5,.75,1],q) for q in([0,.34,.86,1.,1.],[0,.035,.22,.50,.82],[0,.01,.02,.06,.30])],1)
glow=ramp(np.clip(heat*.52,0,.55))*belly[:,None]+ramp(np.clip(.25+hot*.65,0,1))*np.clip(hot*1.25,0,1)[:,None]
mw=np.clip(inmouth,0,1);glow=glow*(1-mw[:,None])+mw[:,None]*ramp(np.clip(.42+.42*lum+.25*ss(.74,.58,z),0,.92))*.9
c=c*(1-heat[:,None]*.45)+heat[:,None]*.45*np.array([.30,.07,.04]);c*=1-mw[:,None]*.74
# --- crystals: light comes through where they are thin and up from the fire below
green=ss(62,84,hue)*cr;vein=np.clip((lum-blur(lum,9))*5,0,1);thin=np.exp(-th/.035);foot=ss(.16,.03,y-.05*(ax<.1))
lit=np.clip(.06+.50*thin+.42*foot+.60*vein,0,1.1)
go=np.stack([1.0*lit,.27*lit**1.45,.035*lit**2],1);gg=np.stack([.05*lit**2.2,.80*lit**1.1,.30*lit**1.25],1)
cg=go*(1-green[:,None])+gg*green[:,None];glow=glow*(1-cr[:,None])+cr[:,None]*cg*.72
cc=c.copy();g3=cc.mean(1,keepdims=True);cc=np.clip(g3+(cc-g3)*1.5,0,1)*.95;c=c*(1-cr[:,None])+cc*cr[:,None]
# the big ones are clear: thick and bright along the edges and where they grow out of the fire, nearly empty in the middle
bed=l['v'][np.unique(l['t'][l['tag']==9])];root=np.zeros(len(p));root[big]=cKDTree(bed).query(p[big])[0];root=np.exp(-(root/.030)**1.3)*big
base=np.array([.93,.24,.02])*(1-green[:,None])+np.array([.01,.52,.20])*green[:,None]
b3=big[:,None];c=np.where(b3,cc*.45+base*.55*(.55+.45*vein[:,None]),c)
glow=np.where(b3,base*(.030+.42*edge+.75*root+.16*vein)[:,None]+np.array([.5,.45,.35])*(edge**2*.16)[:,None],glow)
pit=(tag==9);dark=np.array([.10,.03,.03]);gbed=(l['v'],);near=np.zeros(len(p));
if pit.any(): gi=np.where(big)[0][::5];j=cKDTree(p[gi]).query(p[pit],k=24)[1];gr=green[gi][j].mean(1,keepdims=True);c[pit]=dark;glow[pit]=(1-gr)*np.array([1.,.34,.05])*.62+gr*np.array([.12,.85,.33])*.50
# --- gold, bone, eyes
au=np.stack([1.0*(lum*.75+.40),.80*(lum*.78+.33),.42*(lum*.8+.22)],1);c=c*(1-gold[:,None])+np.clip(au,0,1)*gold[:,None]
c=c*(1-bone[:,None])+bone[:,None]*np.clip(c*1.08+np.array([.03,.02,0]),0,1)
glow+=gold[:,None]*np.clip(au,0,1)*np.array([.52,.42,.17]);eye=(tag==0)&(z>.56)&(y>-.02)&(hue>42)&(hue<75)&(sat>.45)&(lum>.35);eye=blur(eye.astype(float),1.2);glow+=eye[:,None]*np.array([1.,.66,.10])*.95;c*=1-eye[:,None]*.55;print('eye texels',(eye>.4).sum(),p[eye>.4].mean(0) if (eye>.4).any() else '')
rough=np.clip(orm[:,1],.3,1);rough=np.clip(rough+.17,0,1)*(rock+bone)+cr*.16+gold*.30;rough=np.where(big,.07,rough);rough=np.where(belly>.2,np.maximum(rough,.5),rough);metal=gold*.85
tip=np.exp(-th/.05);alpha=1-cr*np.clip(tip*1.1,0,1)*ss(.06,.16,y)*.42
alpha=np.where(big,np.clip(.33+.55*edge+.62*root+.24*vein,0,.97),alpha);alpha[pit]=1
nm=np.load('g_nm.npy')*.5+.5;f_=np.where(big,np.maximum(flat,.35),flat*(tag==0))[:,None];nm=nm*(1-f_)+np.array([.5,.5,1.])*f_
def fill(a,pad=10):
    o=img(a);i=nd.distance_transform_edt(~used,return_distances=False,return_indices=True);return o[i[0],i[1]]
sv=lambda n,a:Image.fromarray((np.clip(fill(a),0,1)*255+.5).astype('u1')).save(n)
sv('g_color.png',np.c_[np.clip(c,0,1),alpha]);sv('g_orm.png',np.stack([ao,rough,metal],1));sv('g_normal.png',nm);sv('g_glow.png',np.clip(glow,0,1))
np.savez('tex_masks.npz',cr=cr.astype('f4'))
# which triangles are glass
l=np.load('low1.npz');ci=img(cr);uv=l['uv'];t=l['t'];a=np.zeros(len(t))
for w in((1/3,1/3,1/3),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)):
    u=sum(w[k]*uv[t[:,k]] for k in range(3));a+=ci[np.clip((u[:,1]*S).astype(int),0,S-1),np.clip((u[:,0]*S).astype(int),0,S-1)]
yy=l['v'][t][:,:,1].mean(1);glass=(a>=2.5)&(yy>.03)&(l['tag']==0);np.save('glass.npy',glass);print('glass triangles',glass.sum(),'of',len(t))
