// DEMO: the sky over the Vale as you see it from Lookout Hill: one painted picture, bent around the north. Painted once while loading.
import {roll,drift} from '../../kit/groundStrokes.js';
export const SKY={from:-88,to:48,low:-7,high:47,sun:[-47,11],W:2048,HGT:900};   // degrees, 0 = north, west is minus
export const HAZE='#f7c6bd';
export function paintSky(){
  const {from,to,low,high,W,HGT}=SKY,cv=document.createElement('canvas');cv.width=W;cv.height=HGT;const g=cv.getContext('2d');
  const X=a=>(a-from)/(to-from)*W,Y=e=>(high-e)/(high-low)*HGT,D=W/(to-from);
  const f=g.createLinearGradient(0,0,0,HGT);
  for(const [e,c] of [[47,'#5668cf'],[33,'#7f83dd'],[22,'#b495e0'],[13,'#eda6cf'],[6,'#ffc0ae'],[1.5,'#ffd7ac'],[0,HAZE],[-7,HAZE]])f.addColorStop((high-e)/(high-low),c);
  g.fillStyle=f;g.fillRect(0,0,W,HGT);
  const [sa,se]=SKY.sun,glow=(r,c,a)=>{const q=g.createRadialGradient(X(sa),Y(se),0,X(sa),Y(se),r*D);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(0,0,W,HGT);g.globalAlpha=1;};
  glow(60,'#ffcf8a',.75);glow(26,'#ffe9a8',.8);
  // long brushed streaks high up
  g.lineCap='round';
  for(let i=0;i<70;i++){const a=from+roll(i,1)*(to-from),e=17+roll(i,2)*25,l=(5+roll(i,3)*15)*D;g.globalAlpha=.08+.13*roll(i,4);g.strokeStyle=i%3?'#ffd9e6':'#fff1d6';g.lineWidth=2+roll(i,5)*9;g.beginPath();g.moveTo(X(a),Y(e));g.quadraticCurveTo(X(a)+l/2,Y(e)-10-14*roll(i,6),X(a)+l,Y(e)-6);g.stroke();}
  g.globalAlpha=1;
  // towers of cloud: a cool belly, a warm body, a rim of light on the side of the sun
  function bank(a,e,w,h,seed,far){
    const lit=a>sa?-1:1,C=far?['#d3a3d2','#e9b4d0','#fbccca','#ffe3cb']:['#a98ad0','#d59fcd','#fbbfc4','#ffe9cd'],puffs=[],cols=Math.round(w*2.2);
    // side by side in columns, so nothing ever floats loose: tall in the middle, ragged on top
    for(let i=0;i<=cols;i++){
      const u=i/cols*2-1,top=h*Math.pow(Math.max(0,1-u*u),.8)*(.35+.9*drift(u*4+seed*7,seed,1,3));
      for(let y=0,n=0;y<=top||n<1;n++){const k=top?y/top:0,r=(1.9-.95*k)*(.8+.45*roll(seed*31+i,n,3))*(far?.7:1);puffs.push([a+u*w*(1-.12*k)+(roll(seed*31+i,n,4)-.5)*.9,e+y,r,k]);y+=r*.62;}
    }
    puffs.sort((p,q)=>q[1]-p[1]);
    // painted on a sheet of its own, so the belly can melt into the haze
    const sheet=document.createElement('canvas');sheet.width=W;sheet.height=HGT;const c2=sheet.getContext('2d');
    const paint=(k,dx,dy,c,al,soft,from2,some=1)=>{for(const [i,[pa,pe,r,up]] of puffs.entries()){if(up<from2||roll(i,seed,77)>some)continue;const x=X(pa)+dx*r*D,y=Y(pe)+dy*r*D,R=r*D*k,q=c2.createRadialGradient(x,y,R*soft,x,y,R);q.addColorStop(0,c);q.addColorStop(1,c+'00');c2.globalAlpha=al;c2.fillStyle=q;c2.beginPath();c2.arc(x,y,R,0,7);c2.fill();}};
    paint(1,0,.1,C[0],1,.74,0);paint(1,.1*lit,-.1,C[1],.6,.2,0,.8);paint(1,.25*lit,-.24,C[2],.55,.12,.1,.6);paint(.8,.4*lit,-.42,C[3],.75,.05,.42,.5);
    c2.globalCompositeOperation='destination-out';c2.globalAlpha=1;const q=c2.createLinearGradient(0,Y(e+h*.42),0,Y(e-.6));q.addColorStop(0,'#00000000');q.addColorStop(1,'#000000');c2.fillStyle=q;c2.fillRect(0,Y(e+h*.42),W,HGT);
    g.globalAlpha=far?.8:1;g.filter='blur(1.2px)';g.drawImage(sheet,0,0);g.filter='none';g.globalAlpha=1;
  }
  bank(-74,2,17,9,3,true);bank(-29,1.5,17,6,5,true);bank(6,1.5,20,8,7,true);bank(38,2,15,10,8,true);
  bank(-70,3,13,17,11);bank(-12,2.6,11,9,12);bank(20,2.4,16,16,13);
  // hills of other shores, so pale they are nearly air
  for(const [off,c,al,amp] of [[0,'#d9a4c4',.55,3.1],[40,'#e9b3bd',.6,1.9]]){g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.moveTo(0,Y(-1));for(let x=0;x<=W;x+=6){const a=x/D+off;const k=Math.max(0,drift(a,off,13,2)-.42)*1.9;g.lineTo(x,Y(-.4+k*amp+.35*drift(a,off,2.6,4)*k));}g.lineTo(W,Y(-1));g.fill();}
  const h=g.createLinearGradient(0,Y(9),0,Y(-1.2));h.addColorStop(0,HAZE+'00');h.addColorStop(.72,HAZE+'99');h.addColorStop(1,HAZE);g.globalAlpha=1;g.fillStyle=h;g.fillRect(0,Math.round(Y(9)),W,HGT);
  glow(17,'#fff3c4',.75);glow(3.4,'#ffffff',1);
  return cv;
}
// one soft cloud, lit from the upper left
export function paintPuff(){
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;const g=cv.getContext('2d');
  const list=[];for(let i=0;i<46;i++){const u=roll(i,9)*2-1,v=roll(i,10);list.push([256+u*190,176-v*90*(1-u*u),(26+34*roll(i,11))*(1-.45*u*u)]);}
  for(const [k,dx,dy,c,a] of [[1.25,0,10,'#d7a9d6',.34],[1,-5,-5,'#ffd0d6',.42],[.72,-14,-15,'#fff3e0',.5]])for(const [x,y,r] of list){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r*k);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(0,0,512,256);}
  return cv;
}
