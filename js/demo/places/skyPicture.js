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
    const puffs=[];for(let i=0;i<w*5;i++){const u=roll(seed,i,1)*2-1,env=Math.pow(1-Math.abs(u),.75)*(.45+.75*drift(u*5+seed*9,seed,1.1,3)),v=roll(seed,i,2);puffs.push([a+u*w,e+v*v*h*env+h*.05,(1.2+1.9*roll(seed,i,3))*(1.25-.55*v)*(far?.62:1)*Math.min(1,.45+env)]);}
    puffs.sort((p,q)=>q[1]-p[1]);
    const side=a>sa?-1:1,C=far?['#c795cf','#eab3cf','#ffd3cb','#ffe8cc']:['#9d7cc6','#d999c9','#ffc6c2','#fff0d2'];
    for(const [k,dx,dy,c,al] of [[1,0,.16,C[0],1],[.92,.1*side,-.06,C[1],.95],[.74,.24*side,-.2,C[2],.9],[.44,.42*side,-.4,C[3],.85]])
      for(const [pa,pe,r] of puffs){if(k<.5&&pe<e+h*.22)continue;const x=X(pa)+dx*r*D,y=Y(pe)+dy*r*D,q=g.createRadialGradient(x,y,r*D*k*.62,x,y,r*D*k);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=al;g.fillStyle=q;g.beginPath();g.arc(x,y,r*D*k,0,7);g.fill();}
    g.globalAlpha=1;
  }
  bank(-74,1,15,12,3,true);bank(-30,.5,14,8,5,true);bank(10,.5,18,10,7,true);bank(40,1,13,13,8,true);
  bank(-62,1,14,17,11);bank(-6,1.2,12,15,12);bank(27,.6,15,22,13);
  // hills of other shores, so pale they are nearly air
  for(const [off,c,al,amp] of [[0,'#d9a4c4',.55,3.1],[40,'#e9b3bd',.6,1.9]]){g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.moveTo(0,Y(-1));for(let x=0;x<=W;x+=6){const a=x/D+off;const k=Math.max(0,drift(a,off,13,2)-.42)*1.9;g.lineTo(x,Y(-.4+k*amp+.35*drift(a,off,2.6,4)*k));}g.lineTo(W,Y(-1));g.fill();}
  const h=g.createLinearGradient(0,Y(9),0,Y(-1.2));h.addColorStop(0,HAZE+'00');h.addColorStop(.72,HAZE+'99');h.addColorStop(1,HAZE);g.globalAlpha=1;g.fillStyle=h;g.fillRect(0,Y(9),W,HGT);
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
