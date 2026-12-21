import * as T from 'three';
import {paint as P,regions,region,roads,brook,along,posts,den,grotto,radius,stream,dist} from '../zones/bellwake.js';

export const span=32;
function samples(lines){
  return lines.flatMap(l=>Array.from({length:81},(_,i)=>along(l,i/80)));
}
const streams=samples(brook), paths=samples(roads);
export const near=(x,z,list,d)=>list.some(([a,b])=>Math.abs(a-x)<d && (a-x)**2+(b-z)**2<d*d);
export const wet=(x,z)=>near(x,z,streams,4);
export const path=(x,z)=>near(x,z,paths,3);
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

// One painted ground texture per tile. Draw in world coordinates with a gutter for linear filtering.
export function ground(x,z,seed){
  const cv=document.createElement('canvas'),n=span*12;
  cv.width=cv.height=n+8;
  const g=cv.getContext('2d'),R=stream(seed);
  g.setTransform(12,0,0,12,4-x*12,4-z*12);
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
  // Overlapping meadow colours feather across district lines.
  g.fillStyle=regions.orchard[0];g.fill(rim);
  for(let i=Math.floor(x/8)-3;i<=x/8+7;i++)for(let j=Math.floor(z/8)-3;j<=z/8+7;j++){
    const a=i*8,b=j*8,col=regions[region(a,b)][0],f=g.createRadialGradient(a,b,4,a,b,16);
    f.addColorStop(0,col);f.addColorStop(1,col+'00');g.fillStyle=f;g.fillRect(a-16,b-16,32,32);
  }
  for(let i=0;i<980;i++){
    const a=x+R()*span,b=z+R()*span,p=regions[region(a,b)],s=R()**4;
    g.globalAlpha=.16+.23*R();oval(a,b,.18+s*1.4,.08+s*.6,p[1+(i%2)],R()*1.4-.7);
  }
  g.globalAlpha=1;
  for(const [w,c] of [[9,P.moss],[8.4,P.foam],[8,P.shallows],[6.4,P.pool],[3.9,P.sea]])banks(g,brook,c,w);
  for(const [w,c] of [[5.1,P.rut],[4.7,P.road],[2.9,P.dust]]){
    g.globalAlpha=w===5.1?.65:w===2.9?.44:1;banks(g,roads,c,w);
  }
  g.globalAlpha=1;
  for(const [a,b] of posts){
    oval(a,b,5,5,P.rut);oval(a,b,4.75,4.75,P.road);
  }
  for(const [a,b,r] of [[...den,14],[...grotto,10],...posts.map(([u,v])=>[u,v,3.6])]){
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
  for(let i=0;i<450;i++){
    const a=x+R()*span,b=z+R()*span;
    if(path(a,b)){if(!near(a,b,posts,3.8)&&dist(a,b,den)>14)oval(a,b,.08+R()*.33,.06+R()*.12,i%3?P.dust:P.rut,R()-.5);}
    else if(wet(a,b))oval(a,b,.08+R()*.7,.04,P.foam);
    else oval(a,b,.05,.13,regions[region(a,b)][2],R()-.5);
  }
  g.restore();
  for(let i=0;i<300;i++){
    const a=x+R()*span,b=z+R()*span;
    if(Math.hypot(a,b)>136&&dist(a,b,grotto)>18)oval(a,b,R()*.7,.04,P.shallows);
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  map.repeat.setScalar(n/(n+8));map.offset.setScalar(4/(n+8));map.anisotropy=2;
  const mesh=new T.Mesh(plane,new T.MeshLambertMaterial({map}));
  mesh.position.set(x+span/2,0,z+span/2);mesh.receiveShadow=true;
  return mesh;
}
const plane=new T.PlaneGeometry(span,span).rotateX(-Math.PI/2);
