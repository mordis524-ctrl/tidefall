// DEMO: the body of Lookout Hill: painted grass where it is gentle, flat-cut rock where it is steep. One picture, two meshes.
import * as T from 'three';
import {painter,roll,drift} from '../../kit/groundStrokes.js';
import {MEADOWS,TRACK,ROUND,LAMP} from '../../data/valeGround.js';
import {EIGHT,rockStuff} from './rockPaint.js';
import {CLOSE} from '../../bellwake/ground.js';
import {maskFor,sharpen} from '../../bellwake/closeGround.js';
import {HIGH_BOX,TOP,HALF,way,onHill,onWay,shape} from '../../data/demo/high.js';

const PX=15,[X0,Z0,X1,Z1]=HIGH_BOX;
const mix=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
const blend=(p,q,k)=>({base:mix(p.base,q.base,k),deep:mix(p.deep,q.deep,k),mid:mix(p.mid,q.mid,k),light:mix(p.light,q.light,k),tip:mix(p.tip,q.tip,k),bloom:q.bloom});
// where the logs of the way lie: [x, z, height, ux, uz], ux uz = uphill
export const STEPS=[];{let run=0;way.forEach(([x,z,h],i)=>{const [a,b]=way[Math.min(i+1,way.length-1)],[c,d]=way[Math.max(i-1,0)],l=Math.hypot(a-c,b-d)||1;if(i)run+=Math.hypot(x-way[i-1][0],z-way[i-1][1]);if(run<1.95||i<8||Math.abs(x-TOP.x)<TOP.rx&&i>way.length-9)return;run=0;STEPS.push([x,z,h,(a-c)/l,(b-d)/l]);});}
// the round floor on top. sharp = as a picture of its own (switch closeGround)
function topFloor(g,oval,sharp=false){
  const e=(k,c,a=1)=>{g.globalAlpha=a;oval(TOP.x,TOP.z,(TOP.rx-.6)*k,(TOP.rz-.2)*k,c);};
  e(1,ROUND.rim,.55);e(.96,ROUND.floor,.95);
  // CLOSE GROUND: flat stones cut to fit each other. Every stone is the ground nearest to its middle, a little smaller than that
  if(sharp){
    const A=TOP.rx-.75,B=TOP.rz-.35,mid=[];for(let i=0;i<5200;i++){const u=TOP.x+(roll(i,1)*2-1)*(A+.5),v=TOP.z+(roll(i,2)*2-1)*(B+.5),gap=.42+.34*drift(u,v,2.1,12);if(!mid.some(([p,q])=>Math.hypot(p-u,(q-v)*1.25)<gap))mid.push([u,v]);}
    g.save();g.globalAlpha=1;g.fillStyle='#9a6d62';g.beginPath();g.ellipse(TOP.x,TOP.z,A,B,0,0,7);g.fill();g.clip();
    mid.forEach(([u,v],k)=>{
      let P=[[u-1.4,v-1.4],[u+1.4,v-1.4],[u+1.4,v+1.4],[u-1.4,v+1.4]];
      for(const [p,q] of mid){const a=p-u,b=q-v,l=Math.hypot(a,b);if(!l||l>2.4)continue;const nx=a/l,nz=b/l,m=l/2-.028,out=[];
        for(let i=0;i<P.length;i++){const s=P[i],t=P[(i+1)%P.length],e=(s[0]-u)*nx+(s[1]-v)*nz-m,f=(t[0]-u)*nx+(t[1]-v)*nz-m;if(e<=0)out.push(s);if(e<0!==f<0){const w=e/(e-f);out.push([s[0]+(t[0]-s[0])*w,s[1]+(t[1]-s[1])*w]);}}P=out;if(P.length<3)return;}
      // round corners: from the middle of one side to the middle of the next
      const cut=(x,z)=>{g.beginPath();P.forEach((p,i)=>{const n=P[(i+1)%P.length],a=[(p[0]+n[0])/2+x,(p[1]+n[1])/2+z],o=P[(i-1+P.length)%P.length],b=[(o[0]+p[0])/2+x,(o[1]+p[1])/2+z],k=.72;
        const c=[p[0]+x+(b[0]-p[0]-x)*(1-k),p[1]+z+(b[1]-p[1]-z)*(1-k)],d=[p[0]+x+(a[0]-p[0]-x)*(1-k),p[1]+z+(a[1]-p[1]-z)*(1-k)];i?g.lineTo(...c):g.moveTo(...c);g.quadraticCurveTo(p[0]+x,p[1]+z,...d);});g.closePath();};
      g.globalAlpha=.6;g.fillStyle='#6b4654';cut(.012,.03);g.fill();
      g.globalAlpha=1;g.fillStyle=['#d8b79a','#c9a592','#e2c6a4','#c2a0a0','#d0ad9c','#ddbd9f'][roll(k,3)*6|0];cut(0,0);g.fill();
      g.save();g.clip();for(let i=0;i<5;i++){g.globalAlpha=.16;oval(u+(roll(k,i,5)-.5)*.7,v+(roll(k,i,6)-.5)*.5,.1+.22*roll(k,i,7),.04+.08*roll(k,i,8),i%2?'#8f6a70':'#fff0d2',roll(k,i,9)-.5);}
      g.globalAlpha=.4;g.strokeStyle='#fff0d2';g.lineWidth=.045;cut(.012,.022);g.stroke();g.globalAlpha=.3;g.strokeStyle='#7d5862';g.lineWidth=.05;cut(-.012,-.022);g.stroke();g.restore();
      if(roll(k,21)<.13){const p=P[0];for(let i=0;i<9;i++){g.globalAlpha=.9;oval(p[0]+(roll(k,i,22)-.5)*.3,p[1]+(roll(k,i,23)-.5)*.2,.035+.03*roll(k,i,24),.025+.02*roll(k,i,25),['#6f8f45','#8fb052','#b9cf6a'][i%3],roll(k,i,26)*3);}}
    });g.restore();
  }
  else for(let i=0;i<420;i++){const a=roll(i,1)*6.283,r=Math.sqrt(roll(i,2))*.93,u=TOP.x+Math.cos(a)*r*(TOP.rx-.8),v=TOP.z+Math.sin(a)*r*(TOP.rz-.4),s=.2+.34*roll(i,3);
    g.globalAlpha=.35;oval(u+.05,v+.08,s*1.05,s*.72,TRACK.shade,roll(i,4)-.5);g.globalAlpha=.8;oval(u,v,s,s*.66,TRACK.stones[i%4],roll(i,4)-.5);g.globalAlpha=.5;oval(u-.03,v-.05,s*.7,s*.4,TRACK.stoneLight,roll(i,4)-.5);}
  g.save();g.translate(TOP.x+.5,TOP.z+.2);
  for(const [r,w,c] of [[3.1,.16,'#fff0c2'],[2.75,.07,'#d9812f'],[1.1,.09,'#fff0c2']]){g.globalAlpha=.9;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke();}
  for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);const l=i%2?1.7:2.65;for(const s of [-1,1]){g.globalAlpha=.95;g.fillStyle=s<0?(i%2?'#ffd98c':'#e4553f'):(i%2?'#d99a4c':'#a52f4c');g.beginPath();g.moveTo(0,-l);g.lineTo(.36*s,-.5);g.lineTo(0,0);g.fill();}g.restore();}
  g.restore();g.globalAlpha=1;
}
export function hillPaint(H,lights){
  const cv=document.createElement('canvas');cv.width=(X1-X0)*PX;cv.height=(Z1-Z0)*PX;const g=cv.getContext('2d');
  g.setTransform(PX,0,0,PX,-X0*PX,-Z0*PX);
  // the gold of the fields around it, with greener patches
  const mixes=Array.from({length:9},(_,i)=>blend(MEADOWS.orchard,MEADOWS.honey,i/8));
  const pal=(x,z)=>mixes[Math.max(0,Math.min(8,Math.round(8.6-Math.max(0,drift(x,z,8,5)-.42)*13)))];
  const brush=painter(g,[X0,Z0,X1,Z1]);
  g.fillStyle=MEADOWS.honey.base;g.fillRect(X0,Z0,X1-X0,Z1-Z0);brush.meadow(pal,undefined,!CLOSE);
  // cool shade at the foot of every bank, sun on every edge
  for(let x=X0+1;x<X1-1;x+=1)for(let z=Z0+1;z<Z1-1;z+=1){
    const h=H.groundAt(x,z),up=H.groundAt(x,z-2)-h,down=h-H.groundAt(x,z+2);if(!h)continue;
    const k=up>1.2&&down<1.2?.34:down>1.2&&up<1.2?-.3:0;if(!k)continue;
    const f=g.createRadialGradient(x,z,0,x,z,1.7),c=k>0?'#2b2560':'#ffe98a';f.addColorStop(0,c+'66');f.addColorStop(1,c+'00');g.globalAlpha=Math.abs(k)*1.6;g.fillStyle=f;g.fillRect(x-1.7,z-1.7,3.4,3.4);
  }
  g.globalAlpha=1;
  // where the way leaves the road there is no grass of the hill's own: earth up to the ragged edge
  const start=way.slice(0,28).map(p=>[p[0],p[1]]),broad=(c,color,w)=>{c.lineCap=c.lineJoin='round';c.strokeStyle=color;c.lineWidth=w;c.beginPath();start.forEach(([x,z],k)=>k?c.lineTo(x,z):c.moveTo(x-1,z));c.stroke();};
  if(CLOSE)broad(g,TRACK.base,HALF*2+3.4);
  brush.path(way.map(p=>[p[0],p[1]]),HALF*2+.2,TRACK,pal,!CLOSE,CLOSE?2:0);
  // every step throws its shade on the one below, and its own edge is worn pale
  g.lineCap='round';for(const [x,z,,ux,uz] of STEPS){const w=HALF*.82,bar=(o,l,c,a)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x+ux*o+uz*w,z+uz*o-ux*w);g.lineTo(x+ux*o-uz*w,z+uz*o+ux*w);g.stroke();};
    bar(-.3,.95,'#4a2a48',.2);bar(-.24,.62,'#4a2a48',.3);bar(-.18,.36,'#38203f',.5);bar(.42,.4,'#ffe7bf',.42);bar(.3,.16,'#fff3d8',.55);}
  g.globalAlpha=1;
  // the top: a round floor with a compass laid into it
  topFloor(g,brush.oval);
  brush.lamps(lights,LAMP);
  // where the way leaves the road it lies on the Vale's own grass: a worn, uneven edge
  g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.beginPath();shape.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.closePath();
  for(const [x,z] of way.slice(0,34)){for(let q=0;q<5;q++){const a=roll(x*50,z*50,q)*6.283,r=.8*roll(x*50,z*50,q+9);g.moveTo(x+9,z);g.ellipse(x+Math.cos(a)*r,z+Math.sin(a)*r,1.7+.5*roll(x*50,q),1.6,0,0,6.283);}}
  g.fill('nonzero');g.globalCompositeOperation='source-over';
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;return map;
}

// Long slabs are cut in the middle until every piece is small. Both sides of an edge are cut at the same place.
function split(a,b,c,[u,v,w],depth,fine,out){
  const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a),most=Math.max(ab,bc,ca);
  if(most<fine||!depth){out.push([a,b,c,[u,v,w]]);return out;}
  const mid=(p,q)=>p.clone().add(q).multiplyScalar(.5);
  if(most===ab){const m=mid(a,b),k=u||v;split(a,m,c,[u,k,w],depth-1,fine,out);return split(m,b,c,[k,v,w],depth-1,fine,out);}
  if(most===bc){const m=mid(b,c),k=v||w;split(a,b,m,[u,v,k],depth-1,fine,out);return split(a,m,c,[u,k,w],depth-1,fine,out);}
  const m=mid(c,a),k=w||u;split(a,b,m,[u,v,k],depth-1,fine,out);return split(m,b,c,[k,v,w],depth-1,fine,out);
}
// how the rock swells and sinks: soft, so it looks worn, not broken
const swell=(p,n,big)=>(drift(p.x+p.z*.6+n*9,p.y*1.25+(p.z-p.x)*.35,2.3,n)-.5)*big+(drift(p.x-p.z*.5,p.y*1.6+p.x*.3,.95,n+5)-.5)*big*.42;
// A grid of heights, one meter apart: gentle ground wears the painted picture, steep ground is painted rock (rockPaint.js) with round edges.
// grid {x0,z0,nx,nz,raw}  keep(x,z)=part of it  box=[x0,z0,x1,z1] of the picture  part(x,y,z)=which rock mesh
// tint(color,x,y,z,ny,{lo,hi}) = the color of one corner; lo, hi = the lowest and highest ground close by, so feet are dark and brows are lit
export function cutGround(grid,{keep,box,tint,part=()=>0,parts=1,steepAt=.56,fine=1.35,loose=1.25,single=true}){
  const {nx,nz,raw,x0,z0}=grid,N=nx*nz,at=(i,j)=>j*nx+i,steep=new Uint8Array(N),[X0,Z0,X1,Z1]=box;
  const u=new T.Vector3(),w=new T.Vector3(),slope=(a,b,c)=>u.subVectors(b,a).cross(w.subVectors(c,a)).normalize().y;
  const P=[],kept=new Uint8Array(N);for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++){P.push(new T.Vector3(x0+i,raw[k],z0+j));kept[k]=keep(x0+i,z0+j)?1:0;}
  const faces=[];
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
    const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);if(!(kept[a]||kept[b]||kept[c]||kept[d]))continue;
    // cut every square along its flatter side: no saw teeth along the edges
    faces.push(...Math.abs(raw[a]-raw[d])<Math.abs(raw[b]-raw[c])?[[a,c,d],[a,d,b]]:[[a,c,b],[b,c,d]]);
  }
  const rock=faces.map(([a,b,c])=>slope(P[a],P[b],P[c])<steepAt),count=()=>{const t=Array.from({length:N},()=>[0,0]);faces.forEach((f,n)=>{for(const k of f)t[k][rock[n]?1:0]++;});return t;};
  // a single steep piece in a meadow is a bump, not a rock
  if(single){const t=count();faces.forEach((f,n)=>{if(rock[n]&&!f.some(k=>t[k][1]>=3))rock[n]=false;});}
  const touch=count();for(let k=0;k<N;k++)steep[k]=touch[k][1]&&!touch[k][0]?1:0;
  const flat={xyz:[],uv:[],idx:[]},id=new Map(),stones=Array.from({length:parts},()=>[]),c=new T.Color(),soft=new Map(),key=p=>Math.round(p.x*50)+','+Math.round(p.y*50)+','+Math.round(p.z*50);
  const span=(x,z)=>{let lo=1e9,hi=-1e9;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const i=Math.round(x-x0)+a,j=Math.round(z-z0)+b;if(i<0||j<0||i>=nx||j>=nz)continue;const h=raw[at(i,j)];if(h<lo)lo=h;if(h>hi)hi=h;}return {lo,hi};};
  const move=(p,l)=>{if(!l)return p;p=p.clone();const x=swell(p,1,loose),z=swell(p,2,loose),y=swell(p,3,loose*.45);p.x+=x;p.z+=z;p.y+=y;return p;};
  faces.forEach((f,n)=>{
    if(!rock[n]){for(const k of f){let m=id.get(k);if(m===undefined){m=id.size;id.set(k,m);const p=P[k];flat.xyz.push(p.x,p.y,p.z);flat.uv.push((p.x-X0)/(X1-X0),1-(p.z-Z0)/(Z1-Z0));}flat.idx.push(m);}return;}
    for(const [a,b,d,l] of split(...f.map(k=>P[k]),f.map(k=>steep[k]),12,fine,[])){
      const t=[move(a,l[0]),move(b,l[1]),move(d,l[2])],face=new T.Vector3().subVectors(t[1],t[0]).cross(w.subVectors(t[2],t[0]));
      for(const p of t){const q=key(p),s=soft.get(q);if(s)s.add(face);else soft.set(q,face.clone());}
      stones[part((t[0].x+t[1].x+t[2].x)/3,t[0].y,(t[0].z+t[1].z+t[2].z)/3)].push(t);
    }
  });
  const tone=new Map();
  const mesh=list=>{
    const xyz=[],nor=[],uv=[],rgb=[];
    for(const t of list){
      const f=new T.Vector3().subVectors(t[1],t[0]).cross(w.subVectors(t[2],t[0])),side=Math.abs(f.x)>Math.abs(f.z);
      for(const p of t){const q=key(p),s=soft.get(q).clone().normalize();let e=tone.get(q);if(!e){tint(c,p.x,p.y,p.z,s.y,span(p.x,p.z));e=[c.r,c.g,c.b];tone.set(q,e);}
        xyz.push(p.x,p.y,p.z);nor.push(s.x,s.y,s.z);uv.push((side?p.z+3.1:p.x)/EIGHT,(p.y+(side?p.x:p.z)*.35)/EIGHT);rgb.push(...e);}
    }
    const b=new T.BufferGeometry();for(const [n,a,k] of [['position',xyz,3],['normal',nor,3],['uv',uv,2],['color',rgb,3]])b.setAttribute(n,new T.Float32BufferAttribute(a,k));return b;
  };
  const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(flat.xyz,3));a.setAttribute('uv',new T.Float32BufferAttribute(flat.uv,2));a.setIndex(flat.idx);a.computeVertexNormals();
  // the brow of every wall: the last step of gentle ground before it falls. Tufts hang there.
  const brow=[];for(let k=0;k<N;k++)if(touch[k][0]&&touch[k][1]>=2&&kept[k]){const {lo,hi}=span(P[k].x,P[k].z);if(hi-P[k].y<1.1&&P[k].y-lo>1.6)brow.push(P[k]);}
  return {flat:a,rock:stones.map(mesh),brow};
}
// The rock of the Vale's edge: cool plum at the foot, rose in the middle, warm on the brow, moss where it is nearly flat
const RAMP=['#6d5a78','#9a7890','#c89c9a','#f0c6a2','#ffe8c0'].map(x=>new T.Color(x)),MOSS=new T.Color('#9dbb58'),DEEPMOSS=new T.Color('#5f8f62');
export function ramp(c,list,k){k=Math.max(0,Math.min(.999,k))*(list.length-1);const i=Math.floor(k);return c.copy(list[i]).lerp(list[i+1],k-i);}
export function valeRock(c,x,y,z,ny,{lo,hi}){
  const up=(y-lo)/Math.max(1.5,hi-lo),n=drift(x+z*.5,y*1.4,3.1,8);
  ramp(c,RAMP,.12+.5*up+.26*Math.max(0,ny)+(n-.5)*.42);
  const top=1-Math.min(1,Math.max(0,hi-y)/.75);c.lerp(MOSS,.75*top);                        // grass grows over the brow
  if(ny>.3)c.lerp(MOSS,Math.min(.7,(ny-.3)*1.7));
  const foot=1-Math.min(1,Math.max(0,y-lo)/.9);c.lerp(DEEPMOSS,.4*foot);
}
export function hillBody(H,lights){
  const keep=(x,z)=>z<Z1&&(onHill(x,z)||onWay(x,z).d<HALF+1.4);
  const {flat,rock:[stone,north],brow}=cutGround(H,{keep,box:HIGH_BOX,tint:valeRock,parts:2,part:(x,y,z)=>z<100.6&&x>51?1:0}),root=new T.Group();
  const top=new T.Mesh(flat,new T.MeshLambertMaterial({map:hillPaint(H,lights),alphaTest:.5})),side=new T.Mesh(stone,rockStuff()),back=new T.Mesh(north,rockStuff());
  if(CLOSE){   // the same fine grain as the Vale around it: red = the way, blue = the floor on top
    const n=8,cv=document.createElement('canvas');cv.width=(X1-X0)*n;cv.height=(Z1-Z0)*n;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);g.setTransform(n,0,0,n,-X0*n,-Z0*n);g.lineCap=g.lineJoin='round';g.globalCompositeOperation='lighten';
    for(let i=0;i<9;i++){g.strokeStyle=`rgb(${Math.round(255*(i+1)/9)},0,0)`;g.lineWidth=HALF*2+1.05-i*.25;g.beginPath();way.forEach(([x,z],k)=>k?g.lineTo(x,z):g.moveTo(x,z));g.stroke();g.fillStyle=`rgb(0,0,${Math.round(255*(i+1)/9)})`;g.beginPath();g.ellipse(TOP.x,TOP.z,TOP.rx-.4-i*.05,TOP.rz-i*.05,0,0,7);g.fill();}
    g.lineWidth=HALF*2+7;g.strokeStyle='#f00';g.beginPath();way.slice(0,28).forEach(([x,z],k)=>k?g.lineTo(x,z):g.moveTo(x-1,z));g.stroke();
    sharpen(top.material,{mask:maskFor(0,0,cv),wide:[X1-X0,Z1-Z0],cut:true});top.material.alphaTest=.7;top.renderOrder=side.renderOrder=back.renderOrder=-3.5;
    const px=88,W=TOP.rx*2,D=TOP.rz*2,fv=document.createElement('canvas');fv.width=Math.round(W*px);fv.height=Math.round(D*px);const f=fv.getContext('2d');f.setTransform(px,0,0,px,(W/2-TOP.x)*px,(D/2-TOP.z)*px);
    topFloor(f,(a,b,w,q,col,t=0)=>{f.fillStyle=col;f.beginPath();f.ellipse(a,b,w,q,t,0,7);f.fill();},true);
    painter(f,[TOP.x-W/2,TOP.z-D/2,TOP.x+W/2,TOP.z+D/2]).lamps(lights,LAMP);f.globalCompositeOperation='destination-in';f.fillStyle='#000';f.beginPath();f.ellipse(TOP.x,TOP.z,TOP.rx-.62,TOP.rz-.22,0,0,7);f.fill();
    const map=new T.CanvasTexture(fv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    const floor=new T.Mesh(new T.PlaneGeometry(W,D).rotateX(-Math.PI/2),sharpen(new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}),{all:[0,0,1],scale:0}));floor.position.set(TOP.x,TOP.h+.012,TOP.z);floor.receiveShadow=true;floor.renderOrder=-3;root.add(floor);
  }
  // the treads: earth packed level behind each log, highest at its front edge
  {const xyz=[],uv=[],idx=[],w=HALF*.86;STEPS.forEach(([x,z,h,ux,uz],i)=>{const n=STEPS[i+1];if(!n)return;const [a,b,k,vx,vz]=n,l=Math.hypot(a-x,b-z);if(l>3.2)return;const o=xyz.length/3;
      for(const [px,pz,dx,dz,y] of [[x,z,ux,uz,h+.2],[x+(a-x)*.55,z+(b-z)*.55,(ux+vx)/2,(uz+vz)/2,h+(k-h)*.55+.1],[a,b,vx,vz,k+.01]])for(const s of [-1,1]){xyz.push(px+dz*s*w,y,pz-dx*s*w,px+dz*s*(w+.12),y-.45,pz-dx*s*(w+.12));}
      for(const q of [0,4])idx.push(o+q,o+q+4,o+q+2,o+q+2,o+q+4,o+q+6,  o+q+1,o+q+5,o+q,o+q,o+q+5,o+q+4,  o+q+2,o+q+6,o+q+3,o+q+3,o+q+6,o+q+7);});
    for(let i=0;i<xyz.length;i+=3)uv.push((xyz[i]-X0)/(X1-X0),1-(xyz[i+2]-Z0)/(Z1-Z0));
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(xyz,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(idx);q.computeVertexNormals();
    const m=new T.Mesh(q,top.material);m.material.side=T.DoubleSide;m.receiveShadow=m.castShadow=true;root.add(m);root.userData.treads=m;}
  top.receiveShadow=side.receiveShadow=side.castShadow=back.receiveShadow=true;root.add(top,side,back);root.userData.north=back;root.userData.brow=brow;return root;
}
