// DEMO: the waterfall where the brook comes into the Vale, and what you only notice when you stand close to it: a light behind the water,
// wet footprints on the ledge, a hum. The water parts when you walk into it. Data: js/data/demo/cave.js.
import * as T from 'three';
import {paint as p,regions,stream} from '../../zones/bellwake.js';
import {carve,finish,flowers,paintFor,crag} from '../../bellwake/carve.js';
import {orchard,petals,meadow,cushion} from '../../bellwake/bloom.js';
import {painter,roll,drift} from '../../kit/groundStrokes.js';
import {MEADOWS,BROOK} from '../../data/valeGround.js';
import {glowTex} from '../../core.js';
import {placeSfx} from '../../audio/demoPlaces.js';
import {FALL,FALL_BOX,POOL,CLIFF,inCliff} from '../../data/demo/cave.js';
import {cutGround,valeRock} from './hillGround.js';

const [X0,Z0,X1,Z1]=FALL_BOX,[LX,LZ]=FALL.lip,TOPY=FALL.top;
const edge=(x,z)=>{let d=1e9;for(let i=0;i<CLIFF.length;i++){const a=CLIFF[i],b=CLIFF[(i+1)%CLIFF.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t));}return d;};
// a table of rock with a lip in the middle of its south face, lower and broken toward the sea
function cliffAt(x,z){
  if(!inCliff(x,z))return -.4;
  const d=edge(x,z),west=Math.max(0,Math.min(1,(-119-x)/12)),south=Math.max(0,Math.min(1,(z-15)/8)),h=TOPY+1.1-west*2.6-south*2.2+(drift(x,z,5,3)-.5)*2.6*Math.min(1,d/3);
  const bed=Math.abs(x-LX-Math.sin(z*.35)*.8)<3.1&&z>4?1:0,y=Math.min(bed?Math.min(h,TOPY-.15):h,1.2*(z+4.4));   // it slopes down to the north, or it would hide whoever walks there
  return -.4+(y+.4)*Math.min(1,(d+.15)/1.15);
}
// falling water: long strokes, foam at the edges, all of it wraps around at the top and the bottom
function waterPicture(thin){
  const cv=document.createElement('canvas');cv.width=256;cv.height=512;const g=cv.getContext('2d');
  if(!thin){const f=g.createLinearGradient(0,0,256,0);for(const [t,c] of [[0,'#c9fff2'],[.2,'#5fd9de'],[.5,'#3fb6d2'],[.8,'#6be0e0'],[1,'#d6fff6']])f.addColorStop(t,c);g.fillStyle=f;g.fillRect(0,0,256,512);}
  for(let i=0;i<(thin?150:240);i++){
    const x=roll(i,1)*256,y=roll(i,2)*512,l=60+roll(i,3)*230,w=1.5+roll(i,4)**2*(thin?9:13);
    g.strokeStyle=['#ffffff','#d8fff7','#8ff0ea','#2a8fb8','#aef5f0'][Math.floor(roll(i,5)*(thin?3:5))];g.globalAlpha=.18+.5*roll(i,6);g.lineWidth=w;g.lineCap='round';
    for(const o of [-512,0,512]){g.beginPath();g.moveTo(x,y+o);g.bezierCurveTo(x+6*roll(i,7),y+o+l*.3,x-6*roll(i,8),y+o+l*.7,x,y+o+l);g.stroke();}
  }
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
export function createFall(kit,enter){
  const {scene,player}=kit,root=new T.Group();root.name='fall';scene.add(root);
  const grid={x0:X0,z0:Z0,nx:X1-X0+1,nz:Z1-Z0+1,raw:null};grid.raw=new Float32Array(grid.nx*grid.nz);for(let j=0,k=0;j<grid.nz;j++)for(let i=0;i<grid.nx;i++,k++)grid.raw[k]=cliffAt(X0+i,Z0+j);
  // ---- the rock and the meadow on top of it ----
  {
    const cv=document.createElement('canvas');cv.width=(X1-X0)*14;cv.height=(Z1-Z0)*14;const g=cv.getContext('2d');g.setTransform(14,0,0,14,-X0*14,-Z0*14);
    const b=painter(g,FALL_BOX);g.fillStyle=MEADOWS.orchard.base;g.fillRect(X0,Z0,X1-X0,Z1-Z0);b.meadow(()=>MEADOWS.orchard);
    b.river(Array.from({length:28},(_,i)=>{const z=5.6+i*.3;return [LX+Math.sin(z*.35)*.8,z];}),5.2,BROOK,()=>MEADOWS.orchard);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const {flat,rock}=cutGround(grid,{keep:inCliff,box:FALL_BOX,tint:(c,x,y,z,ny,n)=>{valeRock(c,x+40,y+3,z,ny,n);const wet=Math.max(0,1-Math.abs(x-LX)/5.5)*(z>8?1:0);c.multiplyScalar(1-.38*wet);if(y<1.4)c.multiplyScalar(.8);},fine:2.2});
    const top=new T.Mesh(flat,new T.MeshLambertMaterial({map,alphaTest:.5})),side=new T.Mesh(rock[0],finish);top.receiveShadow=side.receiveShadow=side.castShadow=true;root.add(top,side);
  }
  // ---- the pool, the ledge, the wet footprints ----
  {
    const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d'),S=512/15,x0=POOL.at[0]-7.5,z0=POOL.at[1]-6.3;g.setTransform(S,0,0,S,-x0*S,-z0*S);
    const oval=(x,z,w,h,c,a=1,t=0)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.ellipse(x,z,w,h,t,0,7);g.fill();};
    const ring=(k,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();for(let i=0;i<=60;i++){const t=i/60*6.283,r=k+(drift(Math.cos(t)*3+9,Math.sin(t)*3+9,1.1,4)-.5)*.13;g.lineTo(POOL.at[0]+Math.cos(t)*POOL.rx*r,POOL.at[1]+Math.sin(t)*POOL.rz*r);}g.fill();};
    ring(1.1,BROOK.damp,.35);ring(1.04,BROOK.sand,.9);ring(1,BROOK.foam,.9);ring(.965,BROOK.edge,1);ring(.9,BROOK.shallow,1);ring(.74,BROOK.mid,.95);ring(.5,BROOK.deep,.8);
    // open toward the brook
    for(let i=0;i<26;i++)oval(POOL.at[0]+(i%5-2)*1.1,POOL.at[1]+2.9+(i%4)*.4,1.1,.5,i%3?BROOK.shallow:BROOK.mid,.85);
    for(let i=0;i<70;i++){const t=roll(i,3)*6.283,r=.25+.7*roll(i,4);oval(POOL.at[0]+Math.cos(t)*POOL.rx*r,POOL.at[1]+Math.sin(t)*POOL.rz*r,.2+.7*roll(i,5),.04+.04*roll(i,6),i%2?BROOK.foam:BROOK.light,.45,Math.sin(t)*.4);}
    // the ledge along the foot of the rock
    for(let i=0;i<13;i++){const k=i/12,[ax,az]=k<.34?FALL.ledge[0]:k<.67?FALL.ledge[1]:FALL.ledge[2],[bx,bz]=k<.34?FALL.ledge[1]:k<.67?FALL.ledge[2]:FALL.ledge[3],q=(k%.335)/.335,x=ax+(bx-ax)*q,z=az+(bz-az)*q+(roll(i,8)-.5)*.5;
      oval(x+.05,z+.12,.52,.5,'#3a3158',.6);oval(x,z,.47+.08*roll(i,9),.42,BROOK.stones[i%3],1,roll(i,10)-.5);oval(x-.07,z-.09,.32,.2,'#d9cfe0',.5,roll(i,10)-.5);}
    for(let i=0;i<9;i++){const x=-107.5-i*.86,z=14.75-i*.075+(i%2?.2:-.2);oval(x,z,.21,.1,'#241d45',.62,.1);oval(x-.2,z+.02,.07,.07,'#241d45',.55);}
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(15,15).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}));m.position.set(x0+7.5,.03,z0+7.5);m.receiveShadow=true;m.renderOrder=-2;root.add(m);
  }
  // ---- the opening, and the light in it ----
  const dark=new T.Mesh(carve((o,line)=>{for(let i=0;i<11;i++){const a=i/10*Math.PI;o('puff',i%2?p.stone:'#4b3f6d',LX+Math.cos(a)*1.75,.35+Math.sin(a)*2.75,LZ+.75,.55,.5,.4,.2,i);}}),finish);
  {const m=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:'#0d0a26'}));m.scale.set(1.75,2.75,1);m.position.set(LX,.3,LZ+.82);root.add(m);}dark.castShadow=true;root.add(dark);
  const glow=(x,y,z,s,c,a)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));m.position.set(x,y,z);m.scale.set(s,s*1.25,1);m.renderOrder=2;root.add(m);return m;};
  const inner=glow(LX,1.5,LZ+2.45,4.6,'#7dffd9',0),heart=glow(LX,1.35,LZ+2.5,1.9,'#fff2c0',0);
  // ---- the water: two curtains that can part, each with a thin fast one before it ----
  const slow=waterPicture(false),fast=waterPicture(true);slow.repeat.set(.5,.8);fast.repeat.set(.5,.7);
  function sheet(side,out,map,o){
    const n=7,m=16,xyz=[],uv=[],rgb=[],idx=[],w=FALL.wide/2;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,x=side*u*w*(1+.1*v),fall=Math.max(0,v-.08)/.92,y=TOPY-fall**1.35*(TOPY-.05)+(v<.08?0:0),z=-.9+v*.9*(v<.08?12:1)*(v<.08?1:0)+(v>=.08?.95+1.75*Math.pow(fall,.55):0)+.22*Math.sin(x*2.1+1)*(1-u*.4);
      xyz.push(x,y,z+out);uv.push(x/w,1-v);const s=.86+.2*v;rgb.push(s,s,s);
      if(i<n&&j<m){const a=j*(n+1)+i;idx.push(...side>0?[a,a+n+1,a+1,a+1,a+n+1,a+n+2]:[a,a+1,a+n+1,a+1,a+n+2,a+n+1]);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
    const q=new T.Mesh(g,new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,...o}));q.position.set(LX,0,LZ+.35);q.frustumCulled=false;root.add(q);return q;
  }
  const curtains=[-1,1].flatMap(s=>[Object.assign(sheet(s,0,slow,{opacity:.95,color:'#9fd0e6',depthWrite:true}),{side:s}),Object.assign(sheet(s,.22,fast,{opacity:.62,color:'#e6f6ff'}),{side:s})]);curtains.forEach((c,i)=>{c.renderOrder=1+i%2;});
  // ---- foam and spray ----
  const puffs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:'#c4e6ec',transparent:true,opacity:.8,depthWrite:false}),26);puffs.frustumCulled=false;puffs.renderOrder=3;root.add(puffs);
  const mist=Array.from({length:4},(_,i)=>glow(LX+(i-1.5)*1.9,1,LZ+2.9,5,'#c9f6ff',.2));
  const N=70,drops=new Float32Array(N*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(drops,3));
  const spray=new T.Points(dg,new T.PointsMaterial({map:glowTex,size:.34,color:'#f2ffff',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));spray.frustumCulled=false;root.add(spray);
  // ---- what grows on and around it ----
  {
    const pal=regions.orchard,R=stream(909),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),V=new T.Vector3(),W=new T.Vector3();
    const list=new Map(),put=(geo,mat,x,y,z,s,lean=0)=>{if(!list.has(geo))list.set(geo,{mat,all:[]});list.get(geo).all.push(M.clone().compose(V.set(x,y,z),q.setFromEuler(e.set(lean,R()*6.28,0)),W.setScalar(s)));};
    const bush=cushion(pal),bloom=flowers(pal),bed=meadow(pal);
    for(let i=0;i<120;i++){const x=-139+R()*33,z=-3+R()*31;if(!inCliff(x,z)||edge(x,z)<1.3||Math.abs(x-LX)<3.6)continue;const y=cliffAt(x,z)-.05;if(i%4===0)put(bush,petals,x,y,z,.6+R()*.5);else{put(bloom,paintFor(bloom),x,y,z,.9+R()*.4);put(bed,petals,x,y,z,1);}}
    for(const [x,z,s] of [[-106.4,16.9,.55],[-119.2,17.8,.6],[-120.2,21.6,.8],[-108.4,11.9,.7],[-103.8,12.6,.6]])put(crag,finish,x,0,z,s*1.25);
    for(const [x,z,s] of [[-105.6,11.4,.62],[-104.4,17.6,.5],[-110.2,20.9,.4]])put(bush,petals,x,0,z,s);
    for(const [geo,{mat,all}] of list){const m=new T.InstancedMesh(geo,mat,all.length);all.forEach((x,i)=>m.setMatrixAt(i,x));m.computeBoundingSphere();root.add(m);}
    const trees=[[-110.4,5,.95],[-121.6,6.6,1.05],[-130.5,13,.9]];
    for(const geo of orchard(pal,7)){const m=new T.InstancedMesh(geo,geo.userData.petals?petals:finish,trees.length);trees.forEach(([x,z,s],i)=>m.setMatrixAt(i,M.makeRotationY(i*2.3+1).scale(V.setScalar(s)).setPosition(x,cliffAt(x,z)-.15,z)));m.computeBoundingSphere();m.castShadow=!geo.userData.petals;root.add(m);}
  }
  root.traverse(o=>{o.userData.painted=true;});
  const M=new T.Matrix4(),V=new T.Vector3(),W=new T.Vector3(),Q=new T.Quaternion();let part=0,hush=0,hum=0,wait=1;
  return {
    root,
    update(t,dt){
      const {x,z}=player.position,d=Math.hypot(x-LX,z-LZ-1);root.visible=d<58;if(!root.visible)return;
      slow.offset.y=(t*.62)%1;fast.offset.y=(t*1.05)%1;
      const near=T.MathUtils.smoothstep(9.5-d,0,6),want=T.MathUtils.smoothstep(3.6-d,0,2);part+=(want-part)*(1-Math.exp(-dt*7));
      for(const c of curtains){c.position.x=LX+c.side*part*1.35;c.scale.x=1-.38*part;}
      inner.material.opacity=near*(.5+.12*Math.sin(t*1.7));heart.material.opacity=near*(.6+.2*Math.sin(t*2.3));
      for(let i=0;i<26;i++){const u=(t*(.7+roll(i,1)*.5)+roll(i,2))%1,a=(i/25-.5),s=(.22+.5*roll(i,3))*Math.sin(u*Math.PI)*(1-part*(Math.abs(a)<.28?.8:0));M.compose(V.set(LX+a*FALL.wide*1.05,.05+u*.5,LZ+2.35+(roll(i,4)-.3)*1.1+u*.7),Q,W.set(s*1.5,s*.8,s));puffs.setMatrixAt(i,M);}puffs.instanceMatrix.needsUpdate=true;
      mist.forEach((m,i)=>{const u=(t*.16+i*.25)%1;m.position.y=.6+u*3.2;m.material.opacity=.22*Math.sin(u*Math.PI);m.scale.setScalar(3.5+u*4);});
      for(let i=0;i<N;i++){const u=(t*(.8+roll(i,5)*.6)+roll(i,6))%1,a=roll(i,7)*6.283,r=(.4+1.9*roll(i,8))*u;drops[i*3]=LX+(roll(i,9)-.5)*FALL.wide+Math.cos(a)*r*.6;drops[i*3+1]=.1+(2.6*u-2.8*u*u)*(1+roll(i,10));drops[i*3+2]=LZ+2.4+Math.abs(Math.sin(a))*r;}dg.attributes.position.needsUpdate=true;
      hush-=dt;if(d<26&&hush<0){hush=1.5;placeSfx('fall',Math.max(.08,1-d/27));}
      hum-=dt;if(d<8&&hum<0){hum=7;placeSfx('hum');}
      wait-=dt;if(wait<0&&Math.hypot(x-FALL.mouth[0],z-FALL.mouth[1])<1.15){wait=2;enter();}
    },
    hold(s){wait=s;},
    zoom(k){const {x,z}=player.position,d=Math.hypot(x-LX,z-LZ-3);return d<28?T.MathUtils.lerp(Math.max(k,1.38),k,T.MathUtils.smoothstep(d,19,28)):k;}
  };
}
