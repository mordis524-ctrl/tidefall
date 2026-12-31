# which parts of the island picture are water
import cv2,numpy as np
def water(I):
    H,W=I.shape[:2];yy,xx=np.mgrid[0:H,0:W];lab=cv2.cvtColor(I,cv2.COLOR_BGR2LAB).astype(np.float32);a,b=lab[...,1]-128,lab[...,2]-128
    land=((b>3)|(a>4));land&=~((yy<270)&(np.abs(xx-760)<150)&(yy>200)&(np.abs(b)<14)&(a<7)&(a>-3));land&=~((yy<232)&(xx>860)&(a>-2)&(b<14))
    loc=cv2.GaussianBlur(I.astype(np.float32),(0,0),14);dark=cv2.absdiff(I.astype(np.float32),cv2.GaussianBlur(cv2.medianBlur(I,31).astype(np.float32),(0,0),4)).max(2)>16
    m=(land|(dark&(yy>187))).astype(np.uint8);m[:187]=1
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));n,l,s,_=cv2.connectedComponentsWithStats(1-m,connectivity=4)
    w=np.isin(l,[i for i in range(1,n) if s[i,4]>2500]).astype(np.uint8);w=cv2.erode(w,np.ones((3,3),np.uint8));return cv2.GaussianBlur(w.astype(np.float32),(0,0),1.6)
if __name__=='__main__':
    I=cv2.imread('6_islands_many.png');w=water(I);o=I.astype(np.float32);o=o*(1-.5*w[...,None])+w[...,None]*np.array([255,0,255])*.5;cv2.imwrite('seg.png',o)
