import {paint as P,regions,region,roads,brook,along,posts,den,grotto,radius,stream,dist} from '../zones/bellwake.js';

import {avenue,court,lacquer as p} from '../data/larkglass.js';
import {painter,drift} from '../kit/groundStrokes.js';
import {MEADOWS,TRACK,LAMP,PX,ROUND,BROOK,PAVING as V} from '../data/valeGround.js';
const [cx,cz]=court;
// Keep the court painted on the streamed ground so there is no separate floor pass.
function inlay(g,x,z,span){
  if(x>cx+16||x+span<cx-16||z>cz+13||z+span<cz-13)return;
  g.save();g.translate(cx,cz);g.globalAlpha=1;
  g.fillStyle=p.base;g.fillRect(-15,-12,30,24);
  for(let j=-6;j<6;j++)for(let i=-7;i<7;i++){
    g.fillStyle=[p.mortar,p.slate,p.eave,p.mortar][(i*i+j*j+2*i+4)&3];
    g.fillRect(i*2+.04,j*2+.04,1.93,1.93);
  }
  for(const [r,c,w] of [[9.9,p.ink,.74],[10.1,p.sun,.12],[9.65,p.gold,.12],[8.7,p.crest,.24],[7.9,p.sun,.07],[2.6,p.jade,1],[3.1,p.sun,.15],[2.1,p.sun,.15]]){
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  for(let j=0;j<24;j++){
    g.rotate(Math.PI/12);g.fillStyle=j%3?p.crest:p.sun;
    g.beginPath();g.moveTo(0,9.6);g.lineTo(.25,9.2);g.lineTo(0,j%3?8.9:5.8);
    g.lineTo(-.25,9.2);g.fill();
  }
  g.restore();
}

export const span=32;
function samples(lines){
  return lines.flatMap(l=>Array.from({length:81},(_,i)=>along(l,i/80)));
}
const streams=samples(brook), trails=[...roads,...avenue],paths=samples(trails);
export const near=(x,z,list,d)=>list.some(([a,b])=>Math.abs(a-x)<d && (a-x)**2+(b-z)**2<d*d);
// Cheap local queries for dense foliage placement.
export function corridor(x,z){
  const here=([a,b])=>a>x-6&&b>z-6&&a<x+span+6&&b<z+span+6;
  const water=streams.filter(here),dirt=paths.filter(here);
  return {wet:(u,v)=>near(u,v,water,4),path:(u,v)=>near(u,v,dirt,3)};
}
const boundary=new Path2D(), cave=new Path2D();
for(let i=0;i<=360;i++){
  const a=i*Math.PI/180,u=Math.cos(a),v=Math.sin(a);
  let r=radius;
  for(let j=0;j<6;j++)r=radius+3*Math.sin(r*u*.09)*Math.cos(r*v*.12);
  boundary.lineTo(r*u,r*v);
}
boundary.closePath();cave.arc(...grotto,17,0,Math.PI*2);

function banks(g,lines,col,width){
  g.strokeStyle=col;g.lineWidth=width;g.beginPath();
  for(const [x,z,c,d,u,v] of lines){g.moveTo(x,z);g.quadraticCurveTo(c,d,u,v);}
  g.stroke();
}

// VALE GROUND: the lamps along the roads (js/bellwake/vale.js puts the models there) and the tracks, a point every half meter
export const lamps=roads.flatMap(r=>[.2,.42,.62,.8].map((t,i)=>{
  const [x,z]=along(r,t),[a,b]=along(r,t+.01),f=3.22*(i%2?1:-1)/Math.hypot(a-x,b-z);
  return [x+(b-z)*f,z-(a-x)*f];
}));
const line=l=>{const n=Math.max(8,Math.ceil(Math.hypot(l[4]-l[0],l[5]-l[1])*2.6));return Array.from({length:n+1},(_,i)=>along(l,i/n));};
const ways=trails.map(line),waters=[brook.flatMap((b,i)=>line(b).slice(i?1:0))];
// CLOSE GROUND: a cushion of moss: many small leaves, dark below and light on top
function moss(g,oval,R,x,z,wide,n){
  for(let k=0;k<n;k++){const t=R()*6.28,r=Math.sqrt(R())*wide,q=k/n,s=.035+R()*.045;g.globalAlpha=.95;oval(x+Math.cos(t)*r,z+Math.sin(t)*r*.62,s*1.5,s*.8,q<.35?'#2f6f52':q<.72?V.moss[0]:V.moss[1],R()*3);}
}
// LOOKS: a paved round place, always the same one at the same spot, whichever tile paints it
function plaza(g,oval,a,b,sharp=false){
  const R=stream(Math.round(a*31+b*17)+9001),arc=(r0,r1,t0,t1)=>{const e=.05;g.beginPath();g.arc(a,b,r1,t0+e/r1,t1-e/r1);g.arc(a,b,r0,t1-e/r0,t0+e/r0,true);g.closePath();};
  if(sharp){g.globalAlpha=.22;oval(a+.03,b+.12,4.98,4.96,V.rim);g.globalAlpha=1;oval(a,b,4.9,4.9,V.rim);oval(a,b,4.84,4.84,V.shade);}else{g.globalAlpha=.4;oval(a+.1,b+.2,5.05,5,V.rim);}g.globalAlpha=1;oval(a,b,4.8,4.8,V.joint);
  for(const [r0,r1,n] of [[3.98,4.78,30],[3.2,3.94,23],[2.42,3.16,17],[1.66,2.38,12]]){
    const off=R()*6.28;
    for(let i=0;i<n;i++){
      const t0=off+(i+R()*.16)*6.2832/n,t1=off+(i+1-R()*.1)*6.2832/n,out=r1+(r0>3.9?R()*.34-.2:R()*.04),gone=r0>3.9&&R()<.13,m=(t0+t1)/2,x=a+Math.cos(m)*(r0+out)/2,z=b+Math.sin(m)*(r0+out)/2;
      if(gone&&sharp){moss(g,oval,R,x,z,.5,34);continue;}
      if(gone){for(let k=0;k<7;k++){g.globalAlpha=.8;oval(x+(R()-.5)*.6,z+(R()-.5)*.6,.12+R()*.2,.08+R()*.12,V.moss[k%2],R()*3);}continue;}
      g.globalAlpha=1;arc(r0,out,t0,t1);g.fillStyle=V.stones[Math.floor(R()*V.stones.length)];g.fill();
      g.save();g.clip();g.globalAlpha=.55;oval(x-.08,z-.16,(out-r0)*.62,(out-r0)*.3,V.light,R()-.5);g.globalAlpha=.34;oval(x+.1,z+.34,(out-r0)*.8,.14,V.shade,R()*.4-.2);g.globalAlpha=.25;for(let k=0;k<3;k++)oval(x+(R()-.5)*.8,z+(R()-.5)*.6,.05+R()*.12,.03+R()*.04,V.shade,R()*3);g.restore();
    }
  }
  // the flower in the middle
  g.globalAlpha=1;oval(a,b,1.62,1.62,V.rim);oval(a,b,1.54,1.54,V.flower[0]);
  for(let i=0;i<8;i++){const t=i*Math.PI/4;for(const [q,w,h,c] of [[.92,.34,.56,V.flower[1]],[.98,.2,.42,V.flower[3]]])oval(a+Math.sin(t)*q,b-Math.cos(t)*q,w,h,c,t);}
  oval(a,b,.46,.46,V.flower[2]);oval(a-.07,b-.09,.24,.2,V.flower[3]);
  // moss in the joints and petals the wind has swept to one side
  if(sharp)for(let i=0;i<30;i++){const t=R()*6.28,r=4.85-R()**2*1.5;moss(g,oval,R,a+Math.cos(t)*r,b+Math.sin(t)*r,.12+R()*.24,12);}
  else for(let i=0;i<70;i++){const t=R()*6.28,r=4.82-R()**2*1.7;g.globalAlpha=.75;oval(a+Math.cos(t)*r,b+Math.sin(t)*r,.08+R()*.24,.05+R()*.1,V.moss[i%2],R()*3);}
  for(let i=0;i<90;i++){const t=.9+(R()+R()-1)*1.5,r=2+R()*2.9;g.globalAlpha=.92;oval(a+Math.cos(t)*r,b+Math.sin(t)*r,.1+R()*.05,.055+R()*.03,V.petals[i%3],R()*3);}
  g.globalAlpha=1;
}
// CLOSE GROUND: one paved place as a sharp picture of its own, px dots per meter, `wide` meters across
export function plazaPicture(px,wide){
  const cv=document.createElement('canvas');cv.width=cv.height=Math.round(px*wide);const g=cv.getContext('2d');g.setTransform(px,0,0,px,cv.width/2,cv.width/2);
  plaza(g,(a,b,w,h,col,rot=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(a,b,w,h,rot,0,Math.PI*2);g.fill();},0,0,true);return cv;
}
// CLOSE GROUND: distance to the middle of the nearest road and brook, for a small square
const wander=pts=>pts.map((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)],l=Math.hypot(q[0]-o[0],q[1]-o[1])||1,s=(drift(p[0],p[1],2.6,61)-.5)*.5;return [p[0]+(q[1]-o[1])/l*s,p[1]-(q[0]-o[0])/l*s];});
const inDrawers=l=>{const m=new Map();for(const p of l){const k=Math.floor(p[0]/16)+','+Math.floor(p[1]/16);(m.get(k)||m.set(k,[]).get(k)).push(p);}return m;};
const roadPoints=inDrawers(ways.flatMap(wander)),brookPoints=inDrawers(waters.flat());
export function roadside(x,z,size){
  const here=([a,b])=>a>x-4&&a<x+size+4&&b>z-4&&b<z+size+4;
  // SPEED: the points lie in drawers of 16 m
  const far=drawers=>{const q=[];for(let i=Math.floor((x-4)/16);i<=Math.floor((x+size+4)/16);i++)for(let j=Math.floor((z-4)/16);j<=Math.floor((z+size+4)/16);j++)for(const p of drawers.get(i+','+j)||[])if(here(p))q.push(p);
    return q.length?(u,v)=>{let d=1e4;for(const p of q){const a=p[0]-u,b=p[1]-v,e=a*a+b*b;if(e<d)d=e;}return Math.sqrt(d);}:()=>99;};
  return {path:far(roadPoints),wet:far(brookPoints)};
}
export const RIM=14,MASK={px:8,rim:8};   // CLOSE GROUND: the border around a painted square and around its mask, in dots
// CLOSE GROUND: what lies where on one tile, 8 dots per meter: red = road, green = water and its banks, blue = paving. Soft edges about a meter wide
export function maskTile(x,z){
  const k=MASK.px,n=span*k+MASK.rim*2,cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(n,n):document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);
  g.setTransform(k,0,0,k,MASK.rim-x*k,MASK.rim-z*k);g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='lighten';
  const soft=(lists,w,rgb)=>{for(let i=0;i<9;i++){const v=Math.round(255*(i+1)/9);g.strokeStyle=`rgb(${rgb.map(c=>c*v)})`;g.lineWidth=w+1-i*.25;for(const l of lists){g.beginPath();l.forEach(([a,b],q)=>q?g.lineTo(a,b):g.moveTo(a,b));g.stroke();}}};
  const round=(a,b,r)=>{for(let i=0;i<5;i++){g.fillStyle=`rgb(0,0,${51*(i+1)})`;g.beginPath();g.arc(a,b,r+.25-i*.12,0,7);g.fill();}};
  const by=l=>l.some(([a,b])=>a>x-6&&a<x+span+6&&b>z-6&&b<z+span+6);
  soft(ways.filter(by).map(wander),4.55,[1,0,0]);soft(waters.filter(by),8.05,[0,1,0]);
  if(x<=4&&x+span>=-24&&z<=118&&z+span>=92){for(let i=0;i<9;i++){g.fillStyle=`rgb(0,${Math.round(255*(i+1)/9)},0)`;g.beginPath();g.ellipse(-10,105,7.45*.87+.5-i*.125,7.45+.5-i*.125,.47,0,7);g.fill();}}
  for(const [a,b] of posts)round(a,b,4.7);round(...den,14);round(...grotto,10);
  g.fillStyle='#00f';g.fillRect(cx-15,cz-12,30,24);
  g.fillStyle='#0f0';const ring=new Path2D();ring.rect(x-9,z-9,span+18,span+18);ring.addPath(x<-160?cave:boundary);g.fill(ring,'evenodd');
  return cv;
}
// One painted ground texture per tile. Draw in world coordinates with a gutter for linear filtering. rich = the painted meadow (switch valeGround)
export function paintTile(x,z,seed,rich=false){
  const px=rich?PX:12,n=span*px,side=rich===3?RIM:4,cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(n+side*2,n+side*2):document.createElement('canvas');
  cv.width=cv.height=n+side*2;
  const local=paths.filter(([u,v])=>u>=x-4&&u<=x+span+4&&v>=z-4&&v<=z+span+4);
  const g=cv.getContext('2d'),R=stream(seed);
  g.setTransform(px,0,0,px,side-x*px,side-z*px);
  g.lineCap='round';g.lineJoin='round';
  function oval(a,b,w,h,col,rot=0){
    g.fillStyle=col;g.beginPath();g.ellipse(a,b,w,h,rot,0,Math.PI*2);g.fill();
  }
  g.fillStyle=P.sea;g.fillRect(x-1,z-1,span+2,span+2);
  const rim=x<-160?cave:boundary;
  for(const [w,c] of [[24,P.pool],[13,P.shallows],[5,P.foam],[4,P.pool],[1,P.foam]]){
    g.lineWidth=w;g.strokeStyle=c;g.stroke(rim);
  }
  g.save();g.clip(rim);
  const brush=rich&&painter(g,[x-2,z-2,x+span+2,z+span+2]),pal=(a,b)=>MEADOWS[region(a,b)];
  if(rich){g.fillStyle=pal(x+span/2,z+span/2).base;g.fill(rim);brush.meadow((a,b)=>pal(a+(Math.sin(b*.31)+Math.sin(b*.13+2))*2.4,b+(Math.sin(a*.29)+Math.sin(a*.11+1))*2.4),undefined,rich!==3);}
  // Overlapping meadow colours feather across district lines.
  if(!rich){
  g.fillStyle=regions.orchard[0];g.fill(rim);
  for(let i=Math.floor(x/8)-3;i<=x/8+7;i++)for(let j=Math.floor(z/8)-3;j<=z/8+7;j++){
    const a=i*8,b=j*8,col=regions[region(a,b)][0],f=g.createRadialGradient(a,b,4,a,b,16);
    f.addColorStop(0,col);f.addColorStop(1,col+'00');g.fillStyle=f;g.fillRect(a-16,b-16,32,32);
  }
  for(let i=0;i<980;i++){
    const a=x+R()*span,b=z+R()*span,p=regions[region(a,b)],s=R()**4;
    g.globalAlpha=.16+.23*R();oval(a,b,.18+s*1.4,.08+s*.6,p[1+(i%2)],R()*1.4-.7);
  }
  }
  g.globalAlpha=1;
  // CLOSE GROUND: the roads end at the water, the bridges carry them over it
  if(rich===3){for(const p of [1,2])for(const w of ways)brush.path(w,4.7,TRACK,pal,false,p);}
  if(rich)for(const w of waters)brush.river(w,8,BROOK,pal,rich!==3);
  else for(const [w,c] of [[9,P.moss],[8.4,P.foam],[8,P.shallows],[6.4,P.pool],[3.9,P.sea]])banks(g,brook,c,w);
  if(rich===3);
  else if(rich)for(const w of ways)brush.path(w,4.7,TRACK,pal);
  else for(const [w,c] of [[5.1,P.rut],[4.7,P.road],[2.9,P.dust]]){
    g.globalAlpha=w===5.1?.65:w===2.9?.44:1;banks(g,trails,c,w);
  }
  // Mooring pool at Petal Landing, with a short tongue of sand for the landing.
  if(x<=0&&x+span>=-18&&z<=114&&z+span>=96){
    for(const [r,c] of [[8.2,P.dust],[7.7,P.foam],[7.45,P.shallows],[6.9,P.pool],[5.76,P.sea]]){
      g.globalAlpha=1;oval(-10,105,r*.87,r,c,.47);
    }
    const wake=stream(774);g.globalAlpha=.61;
    for(let i=0;i<49;i++){
      const t=wake()*6.28,r=wake()*6;
      oval(-10+r*Math.sin(t),105+r*Math.cos(t),.11+wake()*.55,.041,P.foam);
    }
  }
  // Grass, petals and small worn stones break up the edges of the dirt tracks.
  for(let i=0;i<(rich?0:1600);i++){
    const a=x+R()*span,b=z+R()*span;
    if(Math.hypot(a+10,b-105)<6.9||!near(a,b,local,3.14)||near(a,b,local,1.94)||dist(a,b,den)<14)continue;
    const palette=regions[region(a,b)];
    g.globalAlpha=.68;
    oval(a,b,R()*.41+.07,R()*.27+.05,i%5?palette[i%3]:palette[5],R()*3);
  }
  for(let i=0;i<(rich?0:100);i++){
    const a=x+R()*span,b=z+R()*span;
    if(Math.hypot(a+10,b-105)<6.9||!near(a,b,local,1.68)||dist(a,b,den)<14)continue;
    g.globalAlpha=.49;
    for(let j=0;j<3;j++){
      const w=.15+R()*.34,h=.13+R()*.14;
      oval(a+j*.58,b,w,h,P.rut);oval(a+j*.58,b-.061,w,h,P.chalk);
    }
  }
  g.globalAlpha=1;
  const paved=rich>=2;   // LOOKS
  if(paved)for(const [a,b] of posts){if(a<x-6||a>x+span+6||b<z-6||b>z+span+6)continue;plaza(g,oval,a,b);}
  else for(const [a,b] of posts){
    oval(a,b,5,5,rich?ROUND.rim:P.rut);oval(a,b,4.75,4.75,rich?ROUND.floor:P.road);
  }
  for(const [a,b,r] of [[...den,14],[...grotto,10],...(paved?[]:posts.map(([u,v])=>[u,v,3.6]))]){
    if(a<x-r||a>x+span+r||b<z-r||b>z+span+r)continue;
    g.globalAlpha=.75;oval(a,b,r,r,P.slate);
    for(let i=0;i<48;i++){
      const t=i*Math.PI/24;g.beginPath();g.arc(a,b,r-.58,t+.008,t+.122);
      g.lineWidth=1;g.strokeStyle=i%3?P.chalk:P.sun;g.stroke();
    }
    for(const k of [.82,.55,.51,.21]){
      g.beginPath();g.arc(a,b,r*k,0,Math.PI*2);g.lineWidth=.09;g.strokeStyle=P.light;g.stroke();
    }
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;oval(a+Math.sin(t)*r*.68,b+Math.cos(t)*r*.68,r*.03,r*.1,P.sun,-t);
    }
  }
  g.globalAlpha=.48;
  for(let i=0;i<(rich?0:450);i++){
    const a=x+R()*span,b=z+R()*span;
    if(near(a,b,local,3)){if(!near(a,b,posts,3.8)&&dist(a,b,den)>14)oval(a,b,.08+R()*.33,.06+R()*.12,i%3?P.dust:P.rut,R()-.5);}
    else if(near(a,b,streams,4))oval(a,b,.08+R()*.7,.04,P.foam);
    else oval(a,b,.05,.13,regions[region(a,b)][2],R()-.5);
  }
  inlay(g,x,z,span);
  if(rich)brush.lamps([...lamps.map(([a,b])=>[a,b,5]),...posts.map(([a,b])=>[a,b,7])],LAMP);
  g.restore();
  for(let i=0;i<300;i++){
    const a=x+R()*span,b=z+R()*span;
    if(Math.hypot(a,b)>136&&dist(a,b,grotto)>18)oval(a,b,R()*.7,.04,P.shallows);
  }
  return cv;
}
