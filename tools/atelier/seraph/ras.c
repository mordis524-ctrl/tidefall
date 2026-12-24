// tiny z-buffer: ortho or perspective already applied. P: n*3 screen x,y,depth(small=near); C: n*3 colour; writes img (h*w*3 float), z, id
#include <math.h>
void ras(const float*P,const float*C,const int*F,long nf,int w,int h,float*img,float*zb,int*idb){
 for(long f=0;f<nf;f++){const int*t=F+f*3;const float*a=P+t[0]*3,*b=P+t[1]*3,*c=P+t[2]*3;
  if(a[2]<=0||b[2]<=0||c[2]<=0)continue;
  float x0=fminf(a[0],fminf(b[0],c[0])),x1=fmaxf(a[0],fmaxf(b[0],c[0])),y0=fminf(a[1],fminf(b[1],c[1])),y1=fmaxf(a[1],fmaxf(b[1],c[1]));
  int X0=(int)ceilf(x0-.5f),X1=(int)floorf(x1-.5f),Y0=(int)ceilf(y0-.5f),Y1=(int)floorf(y1-.5f);if(X0<0)X0=0;if(Y0<0)Y0=0;if(X1>=w)X1=w-1;if(Y1>=h)Y1=h-1;
  float d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(fabsf(d)<1e-12f)continue;
  for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){float px=x+.5f,py=y+.5f;
   float u=((px-a[0])*(c[1]-a[1])-(c[0]-a[0])*(py-a[1]))/d,v=((b[0]-a[0])*(py-a[1])-(px-a[0])*(b[1]-a[1]))/d;if(u<0||v<0||u+v>1)continue;
   float z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);long i=(long)y*w+x;if(z<zb[i]){zb[i]=z;idb[i]=(int)f;float q=1-u-v;for(int k=0;k<3;k++)img[i*3+k]=q*C[t[0]*3+k]+u*C[t[1]*3+k]+v*C[t[2]*3+k];}}}}
