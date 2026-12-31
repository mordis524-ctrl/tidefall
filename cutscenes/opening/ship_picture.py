# shot 10, puts the island into the mist: python3 ship_picture.py pictures/10_ship_flow.png pictures/10_ship_start.png
import sys, numpy as np, cv2
im=cv2.imread(sys.argv[1]).astype(np.float32); h,w=im.shape[:2]
Y,X=np.mgrid[0:h,0:w].astype(np.float32)
poly=np.array([[772,308],[800,266],[835,258],[880,238],[905,205],[935,186],[970,180],[1005,190],[1030,215],[1055,240],[1085,256],[1110,252],[1135,266],[1160,295],[1195,312]],np.int32)
hard=np.zeros((h,w),np.float32); cv2.fillPoly(hard,[poly],1)
big=cv2.dilate(hard,np.ones((21,21)))
# color of the sky behind it, from the sky around it (normalized blur), sea kept out
ok=(1-big)*(Y<288)*(Y>90)
def nb(s): 
    d=cv2.GaussianBlur(ok.astype(np.float32),(0,0),s); return cv2.GaussianBlur(im*ok[...,None],(0,0),s)/(d[...,None]+1e-5)
sky=nb(38)
# mist noise, wide and flat
rng=np.random.default_rng(4); n=np.zeros((h,w),np.float32); a=0
for k,(sx,sy) in enumerate([(5,9),(10,18),(20,36),(40,70)]):
    g=rng.random((sy+3,sx+3)).astype(np.float32); g=cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC); n+=g/1.8**k; a+=1/1.8**k
n=np.clip((n/a-.3)/.4,0,1)
soft=cv2.GaussianBlur(im,(0,0),2)
m=cv2.GaussianBlur(cv2.dilate(hard,np.ones((5,5))),(0,0),3)
low=np.clip((Y-185)/115,0,1)                      # thicker toward the sea
haze=np.clip(.40+.02*low+.06*(n-.5),0,.95)
tint=np.array([205,178,190],np.float32)
isl=(soft*.75+tint*.25)*(1-haze[...,None])+sky*haze[...,None]
out=im*(1-m[...,None])+isl*m[...,None]
# a glowing bank of mist along its foot, reaching past both sides
bank=np.exp(-((Y-(300+8*(n-.5)*2))/ (7+6*n))**2)*np.exp(-(np.abs(X-985)/250)**4)*np.clip((X-752)/70,0,1)
wisps=np.exp(-((Y-(238+26*(n-.5)))/15)**2)*np.exp(-((X-960)/150)**2)*(.35+.65*n)*.0
glow=np.array([196,226,250],np.float32)
b=np.clip(bank*(.35+.45*n)+wisps,0,.9)[...,None]
out=out*(1-b)+glow*b
paper=im-cv2.GaussianBlur(im,(0,0),2)               # keep the paper grain
g=(rng.normal(0,1,(h,w))); g=cv2.GaussianBlur(g.astype(np.float32),(0,0),.9)*4
out+=g[...,None]*np.clip(m+b[...,0],0,1)[...,None]
cv2.imwrite(sys.argv[2],np.clip(out,0,255).astype(np.uint8))
