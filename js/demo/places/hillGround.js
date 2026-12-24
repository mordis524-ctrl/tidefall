// DEMO: the body of Lookout Hill: painted grass where it is gentle, flat-cut rock where it is steep. One picture, two meshes.
import * as T from 'three';
import {painter,roll,drift} from '../../kit/groundStrokes.js';
import {MEADOWS,TRACK,ROUND,LAMP} from '../../data/valeGround.js';
import {finish} from '../../bellwake/carve.js';
import {HIGH_BOX,TOP,HALF,way,onHill,onWay,shape} from '../../data/demo/high.js';

const PX=15,[X0,Z0,X1,Z1]=HIGH_BOX;
const mix=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
const blend=(p,q,k)=>({base:mix(p.base,q.base,k),deep:mix(p.deep,q.deep,k),mid:mix(p.mid,q.mid,k),light:mix(p.light,q.light,k),tip:mix(p.tip,q.tip,k),bloom:q.bloom});
export function hillPaint(H,lights){
  const cv=document.createElement('canvas');cv.width=(X1-X0)*PX;cv.height=(Z1-Z0)*PX;const g=cv.getContext('2d');
  g.setTransform(PX,0,0,PX,-X0*PX,-Z0*PX);
  // the gold of the fields around it, with greener patches
  const mixes=Array.from({length:9},(_,i)=>blend(MEADOWS.orchard,MEADOWS.honey,i/8));
  const pal=(x,z)=>mixes[Math.max(0,Math.min(8,Math.round(8.6-Math.max(0,drift(x,z,8,5)-.42)*13)))];
  const brush=painter(g,[X0,Z0,X1,Z1]);
  g.fillStyle=MEADOWS.honey.base;g.fillRect(X0,Z0,X1-X0,Z1-Z0);brush.meadow(pal);
  // cool shade at the foot of every bank, sun on every edge
  for(let x=X0+1;x<X1-1;x+=1)for(let z=Z0+1;z<Z1-1;z+=1){
    const h=H.groundAt(x,z),up=H.groundAt(x,z-2)-h,down=h-H.groundAt(x,z+2);if(!h)continue;
    const k=up>1.2&&down<1.2?.34:down>1.2&&up<1.2?-.3:0;if(!k)continue;
    const f=g.createRadialGradient(x,z,0,x,z,1.7),c=k>0?'#2b2560':'#ffe98a';f.addColorStop(0,c+'66');f.addColorStop(1,c+'00');g.globalAlpha=Math.abs(k)*1.6;g.fillStyle=f;g.fillRect(x-1.7,z-1.7,3.4,3.4);
  }
  g.globalAlpha=1;
  brush.path(way.map(p=>[p[0],p[1]]),HALF*2+.2,TRACK,pal);
  // the top: a round floor with a compass laid into it
  const e=(k,c,a=1)=>{g.globalAlpha=a;brush.oval(TOP.x,TOP.z,(TOP.rx-.6)*k,(TOP.rz-.2)*k,c);};
  e(1,ROUND.rim,.55);e(.96,ROUND.floor,.95);
  for(let i=0;i<420;i++){const a=roll(i,1)*6.283,r=Math.sqrt(roll(i,2))*.93,u=TOP.x+Math.cos(a)*r*(TOP.rx-.8),v=TOP.z+Math.sin(a)*r*(TOP.rz-.4),s=.2+.34*roll(i,3);
    g.globalAlpha=.35;brush.oval(u+.05,v+.08,s*1.05,s*.72,TRACK.shade,roll(i,4)-.5);g.globalAlpha=.8;brush.oval(u,v,s,s*.66,TRACK.stones[i%4],roll(i,4)-.5);g.globalAlpha=.5;brush.oval(u-.03,v-.05,s*.7,s*.4,TRACK.stoneLight,roll(i,4)-.5);}
  g.save();g.translate(TOP.x+.5,TOP.z+.2);
  for(const [r,w,c] of [[3.1,.16,'#fff0c2'],[2.75,.07,'#d9812f'],[1.1,.09,'#fff0c2']]){g.globalAlpha=.9;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke();}
  for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);const l=i%2?1.7:2.65;for(const s of [-1,1]){g.globalAlpha=.95;g.fillStyle=s<0?(i%2?'#ffd98c':'#e4553f'):(i%2?'#d99a4c':'#a52f4c');g.beginPath();g.moveTo(0,-l);g.lineTo(.36*s,-.5);g.lineTo(0,0);g.fill();}g.restore();}
  g.restore();g.globalAlpha=1;
  brush.lamps(lights,LAMP);
  // where the way leaves the road it lies on the Vale's own grass: a worn, uneven edge
  g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.beginPath();shape.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.closePath();
  for(const [x,z] of way.slice(0,34)){for(let q=0;q<5;q++){const a=roll(x*50,z*50,q)*6.283,r=.8*roll(x*50,z*50,q+9);g.moveTo(x+9,z);g.ellipse(x+Math.cos(a)*r,z+Math.sin(a)*r,1.7+.5*roll(x*50,q),1.6,0,0,6.283);}}
  g.fill('nonzero');g.globalCompositeOperation='source-over';
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;return map;
}

// Long slabs break in the middle, and the break steps out of line: ledges and cracks. Both sides of an edge break the same way.
const broken=new Map();
function middle(a,b,loose){
  const m=a.clone().add(b).multiplyScalar(.5);if(!loose)return m;
  const key=Math.round(m.x*40)+','+Math.round(m.y*40)+','+Math.round(m.z*40);let s=broken.get(key);
  if(!s){const n=Math.round(m.x*40)*7+Math.round(m.z*40),k=Math.round(m.y*40);s=new T.Vector3((roll(n,k,1)-.5)*.95,(roll(n,k,2)-.5)*.5,(roll(n,k,3)-.5)*.95).add(m);broken.set(key,s);}
  return s;
}
function split(a,b,c,[u,v,w],depth,fine){
  const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a),most=Math.max(ab,bc,ca);
  if(most<fine||!depth)return [[a,b,c]];
  if(most===ab){const m=middle(a,b,u||v),k=u||v;return [...split(a,m,c,[u,k,w],depth-1,fine),...split(m,b,c,[k,v,w],depth-1,fine)];}
  if(most===bc){const m=middle(b,c,v||w),k=v||w;return [...split(a,b,m,[u,v,k],depth-1,fine),...split(a,m,c,[u,k,w],depth-1,fine)];}
  const m=middle(c,a,w||u),k=w||u;return [...split(a,b,m,[u,v,k],depth-1,fine),...split(m,b,c,[k,v,w],depth-1,fine)];
}
// A grid of heights, one meter apart, as flat-cut facets: gentle ones wear the painted picture, steep ones are bare rock.
// grid {x0,z0,nx,nz,raw}  keep(x,z)=part of it  box=[x0,z0,x1,z1] of the picture  tint(color,x,y,z,ny,roll)=the rock  part(x,y,z)=which rock mesh
export function cutGround(grid,{keep,box,tint,part=()=>0,parts=1,steepAt=.62,fine=3.4}){
  const {nx,nz,raw,x0,z0}=grid,N=nx*nz,at=(i,j)=>j*nx+i,steep=new Uint8Array(N),[X0,Z0,X1,Z1]=box;
  const u=new T.Vector3(),w=new T.Vector3(),slope=(a,b,c)=>u.subVectors(b,a).cross(w.subVectors(c,a)).normalize().y;
  const P=[],kept=new Uint8Array(N);for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++){P.push(new T.Vector3(x0+i,raw[k],z0+j));kept[k]=keep(x0+i,z0+j)?1:0;}
  const faces=[];
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
    const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);if(!(kept[a]||kept[b]||kept[c]||kept[d]))continue;
    // cut every square along its flatter side: no saw teeth along the edges
    faces.push(...Math.abs(raw[a]-raw[d])<Math.abs(raw[b]-raw[c])?[[a,c,d],[a,d,b]]:[[a,c,b],[b,c,d]]);
  }
  const rock=faces.map(([a,b,c])=>slope(P[a],P[b],P[c])<steepAt),touch=Array.from({length:N},()=>[0,0]);
  faces.forEach((f,n)=>{for(const k of f)touch[k][rock[n]?1:0]++;});
  for(let k=0;k<N;k++)steep[k]=touch[k][1]&&!touch[k][0]?1:0;
  // rock corners step out of line: ledges and cracks instead of a smooth curtain
  P.forEach((p,k)=>{if(!steep[k])return;const i=k%nx,j=k/nx|0;p.x+=(roll(i,j,1)-.5)*.75;p.z+=(roll(i,j,2)-.5)*.75;p.y+=(roll(i,j,3)-.5)*.9;});
  const flat={xyz:[],uv:[],idx:[]},id=new Map(),stones=Array.from({length:parts},()=>({xyz:[],rgb:[]})),c=new T.Color(),d=new T.Color();
  broken.clear();
  faces.forEach((f,n)=>{
    if(!rock[n]){for(const k of f){let m=id.get(k);if(m===undefined){m=id.size;id.set(k,m);const p=P[k];flat.xyz.push(p.x,p.y,p.z);flat.uv.push((p.x-X0)/(X1-X0),1-(p.z-Z0)/(Z1-Z0));}flat.idx.push(m);}return;}
    for(const [p,q,r] of split(...f.map(k=>P[k]),f.map(k=>steep[k]),10,fine)){
      const y=(p.y+q.y+r.y)/3,x=(p.x+q.x+r.x)/3,z=(p.z+q.z+r.z)/3,s=stones[part(x,y,z)];
      tint(c,x,y,z,slope(p,q,r),roll(Math.round(x*9),Math.round(y*9),7));
      for(const v of [p,q,r]){s.xyz.push(v.x,v.y,v.z);d.copy(c).multiplyScalar(.9+.14*Math.min(1,Math.max(0,(v.y-y)+.5)));s.rgb.push(d.r,d.g,d.b);}
    }
  });
  const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(flat.xyz,3));a.setAttribute('uv',new T.Float32BufferAttribute(flat.uv,2));a.setIndex(flat.idx);a.computeVertexNormals();
  return {flat:a,rock:stones.map(q=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(q.xyz,3));b.setAttribute('color',new T.Float32BufferAttribute(q.rgb,3));b.computeVertexNormals();return b;})};
}
// The rock of the Vale's edge: layers of plum and rose, moss where it is nearly flat, sun on what is high
const LAYERS=['#8a6a86','#a5809a','#7a6790','#c59a94','#9b7f9c','#d9b295'].map(x=>new T.Color(x)),MOSS=new T.Color('#8c9a63'),SUN=new T.Color('#ffd9a4');
export function valeRock(c,x,y,z,ny,n){
  const band=y*.62+drift(x,z,6,8)*2.4;
  c.copy(LAYERS[((Math.floor(band)%6)+6)%6]).lerp(LAYERS[((Math.floor(band)+1)%6+6)%6],Math.min(1,Math.max(0,(band%1-.6)/.4)));
  c.multiplyScalar(.8+.36*n);if(ny>.42)c.lerp(MOSS,.55*(ny-.42)/.2);c.lerp(SUN,.16*Math.max(0,Math.min(1,(y-8)/18)));
}
export function hillBody(H,lights){
  const keep=(x,z)=>z<Z1&&(onHill(x,z)||onWay(x,z).d<HALF+1.4);
  const {flat,rock:[stone,north]}=cutGround(H,{keep,box:HIGH_BOX,tint:valeRock,parts:2,part:(x,y,z)=>z<100.6&&x>51?1:0}),root=new T.Group();
  const top=new T.Mesh(flat,new T.MeshLambertMaterial({map:hillPaint(H,lights),alphaTest:.5})),side=new T.Mesh(stone,finish),back=new T.Mesh(north,finish);
  top.receiveShadow=side.receiveShadow=side.castShadow=back.receiveShadow=true;root.add(top,side,back);root.userData.north=back;return root;
}
