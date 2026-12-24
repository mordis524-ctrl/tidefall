// DEMO: the short cave behind the waterfall: narrow and dark, a fight in a tight place, a gap with something far below it, stones that ring,
// a slide, and then the lake (js/demo/places/lake.js). Ground and numbers: js/data/demo/cave.js. Light: deepPaint.js.
import * as T from 'three';
import {paint as p,regions,stream} from '../../zones/bellwake.js';
import {carve} from '../../bellwake/carve.js';
import {painter,roll,drift} from '../../kit/groundStrokes.js';
import {settle} from '../../bellwake/calm.js';
import {glowTex,sun,hemi,sky} from '../../core.js';
import {placeSfx} from '../../audio/demoPlaces.js';
import * as C from '../../data/demo/cave.js';
import {cutGround,ramp} from './hillGround.js';
import {rockMap,slab,boulder,together} from './rockPaint.js';
import {petals,cushion,meadow} from '../../bellwake/bloom.js';
import {deepPaint,bake,hero} from './deepPaint.js';
import {spotView} from './spotView.js';
import {createLake} from './lake.js';
import {leafEdge} from '../../graphics/leafEdge.js';   // LOOKS

const [X0,Z0,X1,Z1]=C.CAVE_BOX,DEEP=C.DEEP,PIT={x:43.4,z:236.8,rx:6.7,rz:9.6,y:-20};
const inBrook=(x,z)=>((x-64.7)/8.7)**2+((z-226.4)/3.7)**2<1,pit=(x,z)=>((x-PIT.x)/PIT.rx)**2+((z-PIT.z)/PIT.rz)**2;
const shoreIn=(x,z)=>(1-Math.hypot((x-C.LAKE.at[0])/C.LAKE.rx,(z-C.LAKE.at[1])/C.LAKE.rz))*C.LAKE.rz;   // meters into the lake, about
const open=(x,z)=>{const [d,h]=C.caveFloor(x,z,false),out=-shoreIn(x,z);if(out>=0&&out<d)return [out,DEEP-.3];return C.inLake(x,z)&&d>-.2?[-.5,DEEP-.25-1.6*Math.min(1,shoreIn(x,z)/2.6)]:[d,h];};
// The rock around the way. North of it the wall is high; south of it, where the camera looks over, it stays low.
function rockAt(x,z){
  if(pit(x,z)<1)return PIT.y;
  if(inBrook(x,z)&&C.caveFloor(x,z)[0]>-3)return -8.75+.3*drift(x,z,2,4);
  const [d,h]=open(x,z);if(d<0)return h+(d>-.5?0:(drift(x,z,2.2,6)-.5)*.12);
  if(z<189)return h+Math.min(2.2+1.6*drift(x,z,2.4,8),d*2.2);   // behind the lake the rock stays low, the great wall stands there (lake.js)
  if(x>55&&x<77&&z>228.6&&z<239&&open(x,z)[0]>0)return Math.min(-7.35,h+.12);        // the near bank of the brook is low and round
  const gx=open(x+.8,z)[0]-open(x-.8,z)[0],gz=open(x,z+.8)[0]-open(x,z-.8)[0],k=.5-.5*gz/(Math.hypot(gx,gz)||1),most=k<.32?.55:.55+(k-.32)**1.2*10.5,rise=k<.32?.35:.35+(k-.32)*7.5;   // k = 1: the floor lies south of here
  const cap=z<222&&z>200&&Math.abs(x-78)<16?DEEP+Math.max(.5,(z-205.5)*.45):99;   // nothing stands between the lake's own camera and the lake
  return Math.min(Math.max(cap,h),h+Math.min(most+(drift(x,z,3,8)-.5)*1.8*k,d*rise+(drift(x,z,1.7,9)-.5)*Math.min(1,d)*(.2+k)));
}
const LIGHTS=[
  [45,2.4,281,'#9deeff',13,2.3],[51,.8,262,'#ff8fd0',5.5,1.3],[63,-.6,268,'#ffb45e',5.5,1.3],[73,-2,259,'#7dffd0',6,1.1],
  [64.2,-2.3,250,'#ffb45e',8,1.5],[76,-2.2,243.6,'#ff8fd0',8,1.4],[62.5,-3.6,236.6,'#7dffd0',5,1],[48,-9,236,'#58c8ff',9,1.8],[43.4,-17,234,'#ffd58a',10,2.2],[57,-4.6,232,'#ff8fd0',4.5,.8],
  [60,-7.4,223.4,'#58e8ff',6,1.5],[66,-7.4,230,'#58e8ff',6,1.3],[71,-7.4,223.4,'#7dffd0',6,1.5],[80.5,-6,220,'#ffb45e',5,1],[84.6,-8.4,214,'#58e8ff',7,1.4],[78,-11,205,'#7db4ff',8,1.2],
  [76,DEEP+9,181,'#ffb3e0',46,1.75],[76,DEEP+1,196,'#6f8cff',22,.8],[97.2,DEEP+1.1,204.4,'#ff9445',9.5,2.6],[105.6,DEEP+4,195.6,'#c6f0ff',10,2.2],[56,DEEP+2,199,'#7dffd0',11,1.1]];
const dim=(x,y,z,c)=>{const deep=T.MathUtils.smoothstep(-y,8,14);c.setRGB(.20+.03*deep,.20+.06*deep,.36+.1*deep);};
const ROCK=['#54609a','#7a78ba','#a394cf','#d0b4dc','#ffe6e6'].map(x=>new T.Color(x)),NIGHT=new T.Color('#2a2860'),MOSS=new T.Color('#5fc7a6'),DEEPMOSS=new T.Color('#2f8f94');
function tint(c,x,y,z,ny,{lo,hi}){
  const up=(y-lo)/Math.max(1.5,hi-lo),n=drift(x+z*.5,y*1.4,3.1,8),h=open(x,z)[1];
  ramp(c,ROCK,.16+.42*up+.24*Math.max(0,ny)+(n-.5)*.5);
  c.lerp(MOSS,.7*(1-Math.min(1,Math.max(0,hi-y)/.7)));c.lerp(DEEPMOSS,.45*(1-Math.min(1,Math.max(0,y-lo)/1.1)));
  if(z>190)c.lerp(NIGHT,.8*T.MathUtils.smoothstep(y-h,3.2,8));
}
function floorPicture(){
  const S=12,cv=document.createElement('canvas');cv.width=(X1-X0)*S;cv.height=(Z1-Z0)*S;const g=cv.getContext('2d');g.setTransform(S,0,0,S,-X0*S,-Z0*S);
  const moss={base:'#3b6485',deep:'#2b4470',mid:'#355b80',light:'#46808a',tip:'#6faea6',bloom:['#8a6f9a','#5f9aa8']},b=painter(g,C.CAVE_BOX);
  g.fillStyle='#5a78a8';g.fillRect(X0,Z0,X1-X0,Z1-Z0);b.meadow(()=>moss,(x,z)=>open(x,z)[0]<.4);
  // beside the way: a shelf of old dark rock, its edge worn and lit, moss in the cracks
  for(let i=0;i<9000;i++){const x=X0+roll(i,21)*(X1-X0),z=Z0+roll(i,22)*(Z1-Z0),d=open(x,z)[0];if(d<.25)continue;const r=.35+.95*roll(i,23)**2,t=(roll(i,24)-.5)*.9,rim=d<1.5,f=roll(i,25);
    g.globalAlpha=.5;b.oval(x+.05,z+.13,r*1.06,r*.72,'#1f1d52',t);g.globalAlpha=.92;b.oval(x,z,r,r*.64,rim?['#5c5a98','#676299','#50528c'][i%3]:['#3a3a74','#42417a','#33366e','#474480'][i%4],t);g.globalAlpha=.55;b.oval(x-r*.1,z-r*.17,r*.72,r*.34,rim?'#8f88bd':'#55549a',t);
    if(f<.3){g.globalAlpha=.6;b.oval(x+r*.3,z+r*.1,r*.6,r*.3,f<.15?'#3d9c98':'#58b89c',t);}}
  // where feet and water went: pale stone slabs, and wet sand by the lake
  for(let i=0;i<1500;i++){const x=X0+roll(i,1)*(X1-X0),z=Z0+roll(i,2)*(Z1-Z0),[d]=C.caveFloor(x,z);if(d>-.55-.6*roll(i,3))continue;const r=.28+.5*roll(i,4),shore=z<211,c=shore?['#466d8c','#3f6282','#4c7490','#435f88']:['#5a7299','#4f668f','#647ba0','#4c6c92'];
    g.globalAlpha=.28;b.oval(x+.05,z+.1,r*1.08,r*.75,'#231f4c',roll(i,5)-.5);g.globalAlpha=.88;b.oval(x,z,r,r*.68,c[i%4],roll(i,5)-.5);g.globalAlpha=.13;b.oval(x-r*.1,z-r*.14,r*.7,r*.38,'#d6e6ff',roll(i,5)-.5);}
  for(let i=0;i<600;i++){const a=roll(i,6)*6.283,k=.985+.05*roll(i,7),x=C.LAKE.at[0]+Math.cos(a)*C.LAKE.rx*k,z=C.LAKE.at[1]+Math.sin(a)*C.LAKE.rz*k;g.globalAlpha=.3;b.oval(x,z,.5+roll(i,8),.14,'#d9f6ff',roll(i,9)-.5);}
  // the Cook's floor: swept, trodden dark earth, so the fire and whoever stands at it are the brightest things there
  {const [cx,cz]=[C.COOK_SPOT.at[0]+.6,C.COOK_SPOT.at[1]-.2];for(const [q,al] of [[7.2,.55],[5.6,.6],[4.2,.6]]){const f=g.createRadialGradient(cx,cz,q*.25,cx,cz,q);f.addColorStop(0,'#2c2742');f.addColorStop(.6,'#2c2742cc');f.addColorStop(1,'#2c274200');g.globalAlpha=al;g.fillStyle=f;g.fillRect(cx-q,cz-q,q*2,q*2);}
    for(let i=0;i<150;i++){const a=roll(i,71)*6.283,q=Math.sqrt(roll(i,72))*4.4;g.globalAlpha=.2;b.oval(cx+Math.cos(a)*q,cz+Math.sin(a)*q*.8,.3+.5*roll(i,73),.08+.1*roll(i,74),i%2?'#4b3f58':'#1f1b34',roll(i,75)-.5);}}
  // the slide: worn smooth, with a thread of water down the middle
  g.lineCap='round';g.lineJoin='round';const line=(w,c,a)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.beginPath();C.SLIDE.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.stroke();};
  line(3.9,'#3f4f93',1);line(3.1,'#5f86c4',.9);line(2,'#57c4dc',.8);line(1,'#aef2f4',.6);
  g.globalAlpha=1;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}

// the brook with the stones in it: deep in the middle, pale at the rim, with slow strokes of light
function brookPicture(){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const g=cv.getContext('2d');const f=g.createRadialGradient(512,256,40,512,256,512);g.save();g.scale(1,.5);g.translate(0,256);for(const [t,c] of [[0,'#1c5fa8'],[.5,'#2583bd'],[.8,'#46b9cf'],[.95,'#5cc3cf'],[1,'#8fdcdc']])f.addColorStop(t,c);g.fillStyle=f;g.fillRect(0,-512,1024,1536);g.restore();g.lineCap='round';
  for(let i=0;i<330;i++){const x=roll(i,1)*1024,y=roll(i,2)*512,l=30+roll(i,3)*150;g.globalAlpha=.08+.34*roll(i,4)**2;g.strokeStyle=['#d8fff6','#7fe6ea','#123f86','#ffc7ea'][i%4];g.lineWidth=1.5+roll(i,5)*(i%4===2?14:5);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-9+18*roll(i,6),x+l,y);g.stroke();}
  g.globalAlpha=1;for(const [x,z] of C.STONES){const u=(x-64.7)/8.6*512+512,v=(z-226.4)/3.6*256+256;for(const [r,a,c] of [[92,.35,'#123f86'],[80,.7,'#c9fff4'],[72,.8,'#1f6fb0']]){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=c==='#c9fff4'?5:16;g.beginPath();g.ellipse(u,v,r,r*1.05,0,0,7);g.stroke();}}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function createCave(kit,hills,fall){
  const {scene,player,st,enemies,toast}=kit,game=kit.game.G,root=new T.Group();root.visible=false;hills.lift.addLand(root);
  const y=(x,z)=>hills.H.groundAt(x,z),plain=deepPaint(),floorY=C.STONES.map(([x,z])=>y(x,z));
  const strong=LIGHTS.map(l=>[l[0],l[1],l[2],l[3],l[4]*1.2,(l[5]??1)*1.55]);
  const add=(geo,mat=plain,shade=null,lights=LIGHTS)=>{const m=new T.Mesh(bake(geo,lights,dim,shade),mat);root.add(m);return m;};
  // ---- rock and floor ----
  {
    const grid={x0:X0,z0:Z0,nx:X1-X0+1,nz:Z1-Z0+1,raw:null};grid.raw=new Float32Array(grid.nx*grid.nz);for(let j=0,k=0;j<grid.nz;j++)for(let i=0;i<grid.nx;i++,k++)grid.raw[k]=rockAt(X0+i,Z0+j);
    const {flat,rock,brow}=cutGround(grid,{keep:(x,z)=>pit(x,z)<1.6||(open(x,z)[0]<14&&!(C.inLake(x,z,z<188?-.4:-2.4)))||inBrook(x,z),box:C.CAVE_BOX,tint,steepAt:.78,loose:1.1,single:false});
    // light stays in the way. A few steps into the rock it is dusk, never black
    const near=(x,yy,z)=>pit(x,z)<1.3||inBrook(x,z)?1:C.inLake(x,z)&&open(x,z)[0]===-.5?1-T.MathUtils.smoothstep(shoreIn(x,z),.1,1.9):1-.5*T.MathUtils.smoothstep(open(x,z)[0],2,8);
    add(flat,deepPaint({map:floorPicture()}),near);add(rock[0],deepPaint({map:rockMap()},true),null,strong);
    // moss gardens and small pale flowers hang over every brow
    const R=stream(626),pal=['#3f9c98','#2f6f9a','#7fd8c0','#27568b','#3fa7b8','#7fe6d0','#d6fbe8','#ffb3dc'],kinds=[[cushion(pal),[]],[meadow(pal),[]]],q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),w=new T.Vector3();
    const put=(k,x,yy,z,s1)=>kinds[k][1].push(new T.Matrix4().compose(v.set(x,yy,z),q.setFromEuler(e.set(0,R()*6.28,0)),w.setScalar(s1)));
    for(const b of brow)if(R()<.5&&open(b.x,b.z)[0]<7)put(R()<.45?0:1,b.x+(R()-.5)*.6,b.y-.05,b.z+(R()-.5)*.6,.28+R()*.35);
    for(let i=0;i<900;i++){const x=X0+R()*88,z=196+R()*88,[d,h]=open(x,z);if(d<.5||d>6||pit(x,z)<1.15||inBrook(x,z))continue;const h1=rockAt(x,z);if(h1-h>1.3)continue;put(R()<.3?0:1,x,h1-.05,z,.3+R()*.4);}
    for(const [geo,list] of kinds){                                                 // each garden gets the light of the place it stands in, once, over all of it
      const m=new T.InstancedMesh(geo,leafEdge(new T.MeshBasicMaterial({map:petals.map,alphaTest:.44,side:T.DoubleSide,vertexColors:true})),list.length),c=new T.Color();
      list.forEach((mat,i)=>{m.setMatrixAt(i,mat);const [x,yy,z]=[mat.elements[12],mat.elements[13]+.5,mat.elements[14]];dim(x,yy,z,c);for(const l of LIGHTS){const d=Math.hypot(l[0]-x,l[1]-yy,l[2]-z);if(d<l[4]){const k=(1-d/l[4])**2*(l[5]||1)*.75;c.add(new T.Color(l[3]).multiplyScalar(k));}}m.setColorAt(i,c.multiplyScalar(1.15));});
      m.computeBoundingSphere();root.add(m);
    }
  }
  // darkness all around, so nothing of the world outside shows
  {const m=new T.Mesh(new T.SphereGeometry(420,20,12),new T.MeshBasicMaterial({color:'#12103a',side:T.BackSide,fog:false,depthWrite:false}));m.position.set(76,DEEP,210);m.renderOrder=-9;root.add(m);}
  // ---- roots that came through, with small lights on them; they show the way ----
  add(carve((o,line,lamp,r)=>{
    const root1=(x,z,h,a,l,c)=>{let q=[x,h,z],s=0;const n=9;for(let i=1;i<=n;i++){s=a+.5*Math.sin(i*.8+x*3);const u=i/n,w=.3*(1-u)**1.2+.05,e=[q[0]+Math.cos(s)*l/n,q[1]+.12*Math.sin(i*1.1+z)-.09*i*.6,q[2]+Math.sin(s)*l/n*.8];line(i%3?'#5d4a86':'#77609c',q,e,w);o('puff','#5d4a86',...e,w*1.05);if(i>3&&i%2){o('bud','+'+c,e[0]+.05,e[1]-w-.22,e[2]+.1,.07+.03*r());line('#77609c',[e[0],e[1]-w*.6,e[2]],[e[0]+.05,e[1]-w-.18,e[2]+.1],.018);}q=e;}};
    for(const [x,yy,z,c] of LIGHTS.slice(1,16))for(const [u,v,a,l] of [[-1,-1.6,.25,2.4],[.6,-1.7,2.8,1.9]]){const d=open(x+u,z+v)[0],e=open(x+u+Math.cos(a)*l,z+v+Math.sin(a)*l)[0];if(yy>-9&&!(yy<-7&&z>228)&&d>.45&&d<3&&e>.2)root1(x+u,z+v,yy+1.3,a,l,c);}
    // pebbles and caps along the walls
    for(let i=0;i<260;i++){const x=X0+4+r()*78,z=200+r()*78,[d,h]=C.caveFloor(x,z,false);if(d<-.25||d>.7||inBrook(x,z)||pit(x,z)<1.1||C.inLake(x,z,1))continue;const s=.16+r()*.3;if(i%6===0&&d>.1){o('rod','#d7cfee',x,h+.25,z,.05,.5,.05);o('cap',i%12?'+#ff8fd0':'+#7dffd0',x,h+.55,z,.2,.2,.2);}else o('puff',i%2?'#7f7cc0':'#6a78b0',x,h+s*.3,z,s,s*.7,s*.85,r(),r()*6);}
  },515));
  // ---- the gap: a broken rail, and what lies down there ----
  add(carve((o,line)=>{
    const h=-6.7;for(const [x,z,a] of [[51.4,232.7,.1],[51,234.4,-.2],[51.2,238.2,.35]]){line('#94587a',[x,h-.2,z],[x-a*2,h+.95,z],.09);}line('#a9704f',[51.2,h+.8,232.7],[51.4,h+.75,234.4],.05);line('#a9704f',[50.5,h+.8,238.2],[49.6,h-.5,237.4],.05);
    // a small stone island in lit water, and on it one of the chairs of Applebell's long table, with the candle still burning
    const bx=43.6,bz=233.4,b=PIT.y+.4;for(let i=0;i<9;i++){const a=i*.7;o('puff',i%2?'#8f86c9':'#6a78b0',bx+Math.cos(a)*1.9,b-.1,bz+Math.sin(a)*1.5,1.1,.6,1,.2,i);}
    const k=1.7,seat=b+.35+1.15*k,box=(c,x,y,z,w,h1,d)=>o('box',c,bx+x*k,b+.35+y*k,bz+z*k,w*k,h1*k,d*k);
    box('#d98d5c',0,1.15,0,1.1,.13,1);box('#ff7f8f',0,1.26,0,.94,.12,.84);for(const u of [-1,1]){box('#a85c3c',u*.46,.55,.4,.12,1.15,.12);box('#a85c3c',u*.46,1.25,-.42,.12,2.6,.12);o('bud','#e8a13c',bx+u*.46*k,b+.35+2.62*k,bz-.42*k,.16);}
    for(const y of [1.65,2,2.35])box('#d98d5c',0,y,-.42,.86,.17,.08);
    o('rod','#fff3d6',bx,seat+.6,bz,.17,.7,.17);o('disc','#e8a13c',bx,seat+.27,bz,.36);o('puff','+#ffb84a',bx,seat+1.2,bz,.13,.27,.13);
  }));
  const pool=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#2f9fd0',transparent:true,opacity:.75,depthWrite:false}));pool.scale.set(PIT.rx*1.05,1,PIT.rz*1.05);pool.position.set(PIT.x,PIT.y+.35,PIT.z);root.add(pool);
  const halo=(x,h,z,s,c,a)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));m.position.set(x,h,z);m.scale.setScalar(s);root.add(m);return m;};
  const candle=halo(43.6,PIT.y+4.6,233.7,3.6,'#ffb45e',.7);halo(43.6,PIT.y+1,235,17,'#3fb4ff',.35);
  // ---- the stones that ring ----
  const brook=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:brookPicture(),transparent:true,opacity:.94,depthWrite:false}));brook.scale.set(8.6,1,3.6);brook.position.set(64.7,-8.05,226.4);root.add(brook);
  // boulders and flat stones lie close together around the pool: nothing of its edge is straight
  {
    const list=[],B=stream(733);for(let i=0;i<46;i++){const a=i/46*6.283+(B()-.5)*.08,front=Math.sin(a)>.1,x=64.7+Math.cos(a)*(8.75+B()*.35),z=226.4+Math.sin(a)*(3.75+B()*.3);if(x<57.6&&z>226&&z<229.4||x>72.2&&z<227.6&&z>223.4)continue;
      const q=(front?.62:.8)+B()*.5;list.push(front&&i%3?[slab(i*1.3+3,q*1.05,.5,'#7f7cb4'),x,-7.62-B()*.12,z,B()*6]:[boulder(i,q),x,-7.95,z,B()*6]);if(i%2)list.push([boulder(i+60,.3+B()*.25),x+Math.cos(a)*.9,-7.6,z+Math.sin(a)*.7,B()*6]);}
    for(const [x,z,q] of [[57.4,231.2,1],[58.8,232,.8],[56.9,232.6,.6],[73.6,229.6,.95],[75,228.9,.7],[55,226.4,.8]])list.push([boulder(x|0,q),x,y(x,z)+.05>-7?-7.4:-7.6,z,x]);
    add(together(list),deepPaint({map:rockMap()},true),null,strong);
  }
  const HUES=['#ff8fd0','#ffb45e','#ffe07a','#9be27a','#5fe3d0','#6cc4ff','#b48bff'];
  add(together(C.STONES.map(([x,z],i)=>[slab(i*2.3+.7,1.12,1.1,'#9a93d6'),x,floorY[i]-.02,z,i*1.9,1])),deepPaint({map:rockMap()},true));
  // each stone carries a mark in the color of its note; the one whose turn it is breathes
  const marks=C.STONES.map(([x,z],i)=>{const m=new T.Mesh(new T.RingGeometry(.46,.72,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(HUES[i]).multiplyScalar(1.15),transparent:true,opacity:.5,depthWrite:false,toneMapped:false}));m.position.set(x,floorY[i]+.08,z);m.scale.z=.88;root.add(m);return m;});
  const rings=C.STONES.map(([x,z],i)=>({m:halo(x,floorY[i]+.25,z,3.6,HUES[i],0),on:0,lit:false}));
  const ripples=Array.from({length:5},(_,i)=>{const m=new T.Mesh(new T.RingGeometry(.86,1,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#bff6ff',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));m.userData.t=9+i;root.add(m);return m;});
  // ---- the way back: daylight through falling water ----
  const day=halo(C.CAVE_BACK[0],1.6,C.CAVE_BACK[1]+.8,8,'#aef4ff',.75);
  const lake=createLake(kit,root,{add,halo,hills});
  root.traverse(o=>{o.userData.painted=true;});

  // ---- through the water ----
  const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 45%,#f4fffd 0%,#9fe6ea 38%,#2f8fb8 78%,#1b3f78 100%)';document.body.append(veil);
  let away=[],pass=null,inside=false,shade=0,was=null;
  function through(to,then){if(pass||st.dead)return;pass={t:0,to,then};placeSfx('through');game.moving=game.held=false;st.target=null;}
  const enter=()=>through(C.CAVE_START,()=>{come(true);});
  const leave=quick=>through(C.FALL.out,()=>{come(false);placeSfx('splash');kit.puff(C.FALL.out[0]-2,C.FALL.out[1]+1.4);if(quick)toast('Back where you started, and very wet');});
  // the light of the world outside is put aside while he is in here
  function come(on){
    if(on===inside)return;inside=on;root.visible=on;fall.hold(1.5);
    const fog=scene.fog;
    if(on){was={fog:fog.color.clone(),dense:fog.density,sun:sun.color.clone(),si:sun.intensity,hs:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity,env:scene.environmentIntensity,sky:sky.visible};
      fog.color.set('#0c0a2a');fog.density=.0135;sun.color.set('#ffe9cf');sun.intensity=2.7;hemi.color.set('#cfd6ff');hemi.groundColor.set('#8a6a8a');hemi.intensity=1.5;scene.environmentIntensity=.45;   // only the living take this light: they stand out from the painted dark
      sky.visible=false;
    }else if(was){fog.color.copy(was.fog);fog.density=was.dense;sun.color.copy(was.sun);sun.intensity=was.si;hemi.color.copy(was.hs);hemi.groundColor.copy(was.hg);hemi.intensity=was.hi;scene.environmentIntensity=was.env;sky.visible=was.sky;was=null;}
    if(on){const box=new T.Box3(),lamp=o=>o.isLight||o.children.some(lamp);away=scene.children.filter(o=>o.visible&&o!==root&&o!==player&&!o.userData.tfSky&&(o.userData.flat||o.isGroup&&o.children.length&&!lamp(o)&&!box.setFromObject(o).isEmpty()&&box.max.z<150));for(const o of away)o.visible=false;}else{for(const o of away)o.visible=true;away=[];}   // nobody sees the Vale from in here. Anything with a lamp stays: another number of lamps would rebuild every paint
    if(!on)clearFight();
    kit.trip.state.away=on?C.FALL.mouth:null;
  }
  // ---- the fight ----
  let group=null,won=false;
  function clearFight(){if(group)for(const e of group)if(!e.dead)e.dead=.001;group=null;}
  function fight(x,z){
    const F=C.FIGHT,[a,b]=F.at;
    if(!group&&!won&&Math.hypot(x-a,z-b)<21&&z>240){group=F.foes.map((f,i)=>{const t=i*2*Math.PI/F.foes.length+.4;return kit.spawn(f,a+Math.cos(t)*3.2,b+Math.sin(t)*3.2,F.tier,false);});settle(group,{x:a,z:b,stand:C.caveStand});}
    if(!group)return;
    if(group.every(e=>e.dead)){won=true;group=null;kit.reward({gold:[14,22],potions:1},a,b);return;}
    for(const e of group)if(!e.dead){const q=e.g.position,d=Math.hypot(q.x-a,q.z-b);if(d>13){q.x=a+(q.x-a)*13/d;q.z=b+(q.z-b)*13/d;}}
  }
  // ---- the slide ----
  const curve=new T.CatmullRomCurve3(C.SLIDE.map(([x,z,h])=>new T.Vector3(x,h,z))),long=curve.getLength(),spot=new T.Vector3();let ride=null;
  function sliding(dt){
    if(!ride){const [x,z]=C.SLIDE[0];if(Math.hypot(player.position.x-x,player.position.z-z)<1.7&&!st.jump){ride={u:0,v:4};C.play.sliding=true;st.dodge=null;placeSfx('slide');toast('Oh no. Oh yes.');}return;}
    ride.v=Math.min(15,ride.v+13*dt);ride.u+=ride.v*dt/long;const u=Math.min(1,ride.u);curve.getPointAt(u,spot);
    const p1=player.position,f=Math.atan2(spot.x-p1.x,spot.z-p1.z);if(u<1&&Math.hypot(spot.x-p1.x,spot.z-p1.z)>.01)player.rotation.y=f;p1.x=spot.x;p1.z=spot.z;game.moving=false;st.target=null;st.dodge=null;
    if(u>=1){ride=null;C.play.sliding=false;p1.x=C.SLIDE.at(-1)[0];p1.z=C.SLIDE.at(-1)[1];placeSfx('splash');kit.puff(p1.x,p1.z);}
  }
  // ---- looking ----
  const view=spotView(hills),GAPVIEW={eye:[49.4,-3.6,242.4],to:[43.8,-19,233.2],fog:.006,sway:.25};
  let told=false;const kept=C.STONES.map(()=>0);
  let blend=0,still=0,px=0,pz=0,drip=1,step=-1,order=0,clock=0,what=null,saw=false;
  function look(dt,x,z){
    const moving=Math.hypot(x-px,z-pz)>.012;px=x;pz=z;
    const atGap=Math.hypot(x-C.GAP.at[0],z-C.GAP.at[1])<2.3,shore=z<212,first=!saw&&shore&&!ride&&Math.hypot(x-C.LOOK.at[0],z-C.LOOK.at[1])<C.LOOK.r;
    if(first&&!moving||first&&z<206.5){saw=true;game.moving=game.held=false;st.target=null;still=.5;placeSfx('lake');kit.found(C.LAKE_SITE);}
    const at=atGap?GAPVIEW:shore&&Math.hypot(x-76,z-201)<7?lake.VIEW:null,busy=moving||!at||ride||st.jump||st.dodge||st.dead||enemies.some(e=>!e.dead&&!e.calm&&Math.hypot(e.g.position.x-x,e.g.position.z-z)<18);
    still=busy?0:still+dt;const on=still>.45;if(on&&blend<.02)what=at;
    blend=T.MathUtils.clamp(blend+(on&&what===at?dt/(what===GAPVIEW?1.7:3.4):-dt/.7),0,1);
    document.body.classList.toggle('lookingOut',on&&blend>.15&&what===lake.VIEW);
  }
  function update(t,dt){
    clock=t;
    if(pass){pass.t+=dt;game.moving=false;const k=pass.t;veil.style.opacity=k<.35?k/.35:Math.max(0,1-(k-.45)/.55);if(k>=.35&&pass.to){kit.travelTo(...pass.to);pass.to=null;pass.then();}if(k>1){pass=null;veil.style.opacity=0;}}
    if(!inside)return;
    const {x,z}=player.position;
    if(!C.inCave(x,z)&&!pass){come(false);return;}                 // a bell, a portal, a second life: he is somewhere else
    if(pass)return;
    if(!kit.has('fall'))kit.found(C.FALL_SITE);
    shade+=((z<212?.45:1)-shade)*Math.min(1,dt*2);hero.at.value.copy(player.position);hero.light.value=shade*(.96+.04*Math.sin(t*3.1));
    if(Math.hypot(x-C.CAVE_BACK[0],z-C.CAVE_BACK[1])<1.75)return leave(false);
    if(Math.hypot(x-C.CAVE_OUT[0],z-C.CAVE_OUT[1])<1.7)return leave(true);
    kit.trip.state.hint=z<212?'Stand still and look':group&&group.some(e=>!e.dead&&!e.calm)?'They live here':'Something glows further in';
    fight(x,z);sliding(dt);look(dt,x,z);lake.update(t,dt,z<222);
    candle.material.opacity=.7+.12*Math.sin(t*9)+.08*Math.sin(t*23);day.material.opacity=.7+.08*Math.sin(t*2);brook.position.y=-8.05+.03*Math.sin(t*1.4);
    drip-=dt;if(drip<0){drip=1.4+Math.random()*3;if(z>212)placeSfx('drip');}
    // one note per stone. All seven in order, and the brook plays along
    let now=-1;if(z<231&&z>222)C.STONES.forEach(([a,b],i)=>{if(Math.hypot(a-x,b-z)<1.05)now=i;});
    if(!told&&Math.hypot(x-55.4,z-228.6)<2.6){told=true;toast('The stones hum. One of them is waiting for you');}
    if(now>=0&&now!==step){placeSfx('stone',now);rings[now].on=1;const right=now===order;if(right){order++;kept[now]=1;}else if(now===0){order=1;kept.fill(0);kept[0]=1;}else if(now>=order){order=0;kept.fill(0);}   // walking back over lit ones is fine, a stone too early starts it over
      const m=ripples.reduce((a,b)=>a.userData.t>b.userData.t?a:b);m.position.set(C.STONES[now][0],-7.98,C.STONES[now][1]);m.userData.t=0;m.material.color.set(HUES[now]);
      if(order===C.STONES.length){order=0;kept.fill(0);placeSfx('tune');for(const r of rings)r.on=2.4;if(!rings.done){rings.done=true;kit.reward({gold:[20,32],stones:1},x,z);toast('All seven in a row. The brook plays it back to you');}}}
    if(now>=0||z>232||z<221)step=now;
    rings.forEach((r,i)=>{r.on=Math.max(0,r.on-dt*.55);const next=i===order,b=next?.5+.5*Math.sin(t*3.2):0;r.m.material.opacity=Math.min(1,.03+.16*kept[i]+.4*b+.5*Math.min(1,r.on));r.m.scale.setScalar(3.4+1.3*b);
      marks[i].material.opacity=next?.65+.35*b:kept[i]?1:.34;const s1=next?1+.32*b:1;marks[i].scale.set(s1,1,s1*.88);});
    for(const m of ripples){const u=(m.userData.t+=dt)/1.5;m.scale.setScalar(1+u*2.6);m.material.opacity=Math.max(0,.6*(1-u));}
  }
  return {
    enter,update,
    frame(cam){lake.frame?.(cam);if(inside)view.frame(cam,blend,what||GAPVIEW,clock);},restore(cam){view.restore(cam);},
    reset(){pass=null;veil.style.opacity=0;ride=null;C.play.sliding=false;come(false);clearFight();won=false;blend=still=0;saw=false;document.body.classList.remove('lookingOut');},
    name:()=>inside?(player.position.z<212?'Lantern Lake':'Behind the Water'):'',
    pins:()=>[...kit.has('fall')?[{at:C.FALL.mouth,name:C.FALL_SITE.name,icon:'echo'}]:[]],
    zoom:k=>inside&&player.position.z<212?Math.max(k,1.3):0
  };
}
