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
import {rockStuff,slab,together} from './rockPaint.js';
import {paintPuff} from './skyPicture.js';

const [X0,Z0,X1,Z1]=FALL_BOX,[LX,LZ]=FALL.lip,TOPY=FALL.top;
const edge=(x,z)=>{let d=1e9;for(let i=0;i<CLIFF.length;i++){const a=CLIFF[i],b=CLIFF[(i+1)%CLIFF.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t));}return d;};
// a table of rock with a lip in the middle of its south face, lower and broken toward the sea
function cliffAt(x,z){
  if(!inCliff(x,z))return -.4;
  const d=edge(x,z),west=Math.max(0,Math.min(1,(-119-x)/12)),south=Math.max(0,Math.min(1,(z-15)/8)),h=TOPY+1.1-west*2.6-south*2.2+(drift(x,z,5,3)-.5)*2.6*Math.min(1,d/3);
  const bed=Math.abs(x-LX-Math.sin(z*.35)*.8)<3.1&&z>4?1:0,y=Math.min(bed?Math.min(h,TOPY-.15):h,1.2*(z+4.4));   // it slopes down to the north, or it would hide whoever walks there
  return -.4+(y+.4)*Math.min(1,(d+.15)/1.15);
}
// falling water as three pictures in one (red = body, green = fine threads, blue = foam): long soft strokes that repeat in both directions
function waterPicture(){
  const S=512,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');g.fillStyle='rgb(110,90,60)';g.fillRect(0,0,S,S);g.lineCap='round';
  const run=(n,seed,col,al,len,wide)=>{for(let i=0;i<n;i++){const x=roll(i,seed)*S,y=roll(i,seed+1)*S,l=len*(.4+roll(i,seed+2)),w=wide*(.25+roll(i,seed+3)**2),b=(roll(i,seed+4)-.5)*22;g.strokeStyle=col;g.globalAlpha=al*(.3+.7*roll(i,seed+5));g.lineWidth=w;
    for(const ox of [-S,0,S])for(const oy of [-S,0,S]){if(x+ox<-40||x+ox>S+40||y+oy>S+20||y+oy+l<-20)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.bezierCurveTo(x+ox+b,y+oy+l*.3,x+ox-b,y+oy+l*.7,x+ox,y+oy+l);g.stroke();}}};
  g.globalCompositeOperation='source-over';run(120,1,'rgb(30,40,20)',.5,260,30);run(150,11,'rgb(230,120,70)',.5,240,24);
  g.globalCompositeOperation='lighter';run(190,21,'rgb(10,190,0)',.6,200,5);run(120,31,'rgb(20,60,220)',.5,130,13);run(90,41,'rgb(0,90,240)',.6,60,7);
  g.globalAlpha=1;const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
export function createFall(kit,enter){
  const {scene,player}=kit,root=new T.Group();root.name='fall';scene.add(root);
  const grid={x0:X0,z0:Z0,nx:X1-X0+1,nz:Z1-Z0+1,raw:null};grid.raw=new Float32Array(grid.nx*grid.nz);for(let j=0,k=0;j<grid.nz;j++)for(let i=0;i<grid.nx;i++,k++)grid.raw[k]=cliffAt(X0+i,Z0+j);
  let brows;const WET=new T.Color('#4c5f92');
  // ---- the rock and the meadow on top of it ----
  {
    const cv=document.createElement('canvas');cv.width=(X1-X0)*14;cv.height=(Z1-Z0)*14;const g=cv.getContext('2d');g.setTransform(14,0,0,14,-X0*14,-Z0*14);
    const b=painter(g,FALL_BOX);g.fillStyle=MEADOWS.orchard.base;g.fillRect(X0,Z0,X1-X0,Z1-Z0);b.meadow(()=>MEADOWS.orchard);
    b.river(Array.from({length:28},(_,i)=>{const z=5.6+i*.3;return [LX+Math.sin(z*.35)*.8,z];}),5.2,BROOK,()=>MEADOWS.orchard);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const {flat,rock,brow}=cutGround(grid,{keep:inCliff,box:FALL_BOX,tint:(c,x,y,z,ny,o)=>{valeRock(c,x,y,z,ny,o);const wet=Math.max(0,1-Math.abs(x-LX)/5)*(z>9?1:0);c.lerp(WET,.6*wet);},loose:1.05});brows=brow;
    const top=new T.Mesh(flat,new T.MeshLambertMaterial({map,alphaTest:.5})),side=new T.Mesh(rock[0],rockStuff());top.receiveShadow=side.receiveShadow=side.castShadow=true;root.add(top,side);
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
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(15,15).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}));m.position.set(x0+7.5,.03,z0+7.5);m.receiveShadow=true;m.renderOrder=-2;root.add(m);
    // stepping stones along the foot of the rock, and on into the water: somebody put them there
    const way=[[-104.6,15.6],[-105.9,15.1],[-107.2,14.95],[-108.5,14.6],[-109.8,14.75],[-111.1,14.35],[-112.4,14.5],[-113.7,14.15],[-115,14.1],[-116.2,14]],st=way.map(([x,z],i)=>[slab(i*1.7+1,.6+.09*roll(i,8),.4,i>5?'#b8c4e8':'#e6d9ea'),x,.1,z,i*1.3,1]);
    const steps=new T.Mesh(together(st),rockStuff());steps.receiveShadow=true;root.add(steps);
  }
  // ---- the opening, and the light in it ----
  const dark=new T.Mesh(carve((o,line)=>{for(let i=0;i<11;i++){const a=i/10*Math.PI;o('puff',i%2?p.stone:'#4b3f6d',LX+Math.cos(a)*1.75,.3+Math.sin(a)*2.5,LZ+.75,.55,.5,.4,.2,i);}}),finish);
  {const m=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:'#0d0a26'}));m.scale.set(1.7,2.5,1);m.position.set(LX,.25,LZ+.82);root.add(m);}dark.castShadow=true;root.add(dark);
  const glow=(x,y,z,s,c,a)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));m.position.set(x,y,z);m.scale.set(s,s*1.25,1);m.renderOrder=2;root.add(m);return m;};
  const inner=glow(LX,1.45,LZ+2.5,5.2,'#ff9a45',0),heart=glow(LX,1.25,LZ+2.6,2.1,'#ffe3a0',0);
  // ---- the water: five veils over each other, each bent over the lip its own way. They thin out at the sides, and part in the middle ----
  const streaks=waterPicture(),clock={value:0},gap={value:0},lamp={value:0};
  const paint=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{t:{value:0},gap:{value:0},lamp:{value:0},streaks:{value:null}}]),
    vertexShader:`attribute vec4 own;varying vec2 vU;varying vec4 vO;varying float vX;uniform float t;
      #include <fog_pars_vertex>
      void main(){vU=uv;vO=own;vX=position.x;vec3 p=position;p.z+=.09*sin(t*3.+p.x*2.+uv.y*7.+own.x*5.)*uv.y;p.x+=.05*sin(t*2.3+uv.y*9.+own.x*9.)*uv.y;vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    // own: x = which veil, y = how fast, z = how thick, w = half width. uv.y runs from the lip (0) to the pool (1), a little further than it falls: speed grows
    fragmentShader:`uniform sampler2D streaks;uniform float t,gap,lamp;varying vec2 vU;varying vec4 vO;varying float vX;
      #include <fog_pars_fragment>
      void main(){
        float fall=pow(vU.y,.62),side=abs(vU.x*2.-1.);
        vec3 a=texture2D(streaks,vec2(vX*.13+vO.x*.37,fall*.55-t*.42*vO.y)).rgb,b=texture2D(streaks,vec2(vX*.29+vO.x*.11,fall*.8-t*.75*vO.y+.3)).rgb;
        float body=a.r*.62+b.r*.38,fine=b.g,foam=smoothstep(.62,.95,a.b*.5+b.b*.5+.34*smoothstep(.6,1.,vU.y)+.3*smoothstep(.12,.0,vU.y));
        vec3 c=mix(vec3(.08,.36,.60),vec3(.22,.66,.80),body);c=mix(c,vec3(.55,.90,.94),smoothstep(.45,.85,fine)*.75);c=mix(c,vec3(.93,1.,.99),foam);
        c*=.86+.2*(1.-vU.y);
        // the sides are torn: strands leave the fall, close again, and let the rock through between them
        float s1=sign(vU.x-.5),tear=texture2D(streaks,vec2(vO.x*.23+s1*.31+vX*.02,vU.y*.38-t*.05)).r,rip=texture2D(streaks,vec2(vX*.42+vO.x*.17,vU.y*.22-t*.12)).r;
        float edge=1.-smoothstep(.30,.86,side+(tear-.45)*1.15+(a.g-.5)*.4);
        edge*=1.-smoothstep(.50,.72,rip+.24*side)*smoothstep(.18,.6,vU.y)*.75;
        foam=max(foam,(1.-smoothstep(.0,.35,edge))*.55*smoothstep(.15,.5,edge+.4));
        float open=smoothstep(gap*1.55-.02,gap*1.55+.5,abs(vX)+(a.g-.5)*.5*step(.01,gap));
        float al=edge*mix(1.,open,step(.01,gap)*smoothstep(.12,.4,vU.y))*(vO.z*(.8+.4*body)+foam*.5);
        #ifndef SOLID
          al*=1.-.75*smoothstep(.93,1.,vU.y);
        #endif
        c+=vec3(.75,.36,.08)*lamp*exp(-vX*vX*.55-pow((vU.y-.78)*3.2,2.))*(.35+.8*fine);
        #ifdef SOLID
          if(al<.52)discard;al=1.;
        #endif
        gl_FragColor=vec4(c,clamp(al,0.,.97));
        #include <fog_fragment>
      }`});
  paint.uniforms.t=clock;paint.uniforms.gap=gap;paint.uniforms.lamp=lamp;paint.uniforms.streaks.value=streaks;
  {
    const xyz=[],uv=[],own=[],idx=[];
    //      middle, half width, out, speed, thickness: the wide back veil first, narrow quick ones in front
    for(const [q,[mid,w,out,v,thick]] of [[0,3.1,0,.8,1],[-1.3,1.5,.3,1,.8],[1.2,1.7,.42,1.12,.8],[-.1,1.1,.65,1.35,.62],[3.05,.85,-.1,1.2,.85],[-3.15,.7,-.05,.95,.85],[2.2,.7,.55,1.3,.6]].entries()){
      const n=12,m=30;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const a=i/n*2-1,f=j/m,bow=1-.3*a*a;                             // thrown over the lip like any stone: straight on, and down faster and faster. No bend anywhere
        const y=TOPY+.02-(TOPY-.05)*Math.pow(f,2.15),z=LZ-1.9+(4+out)*bow*Math.pow(f,.92)+out*.25;
        xyz.push(mid*(.9+.16*f)+a*w*(.78+.34*f+.07*Math.sin(f*6+q*2.1)),Math.max(.04,y),z);uv.push(i/n,f);own.push(q,v,thick,w);if(i<n&&j<m){const o=xyz.length/3-1;idx.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2);}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('own',new T.Float32BufferAttribute(own,4));g.setIndex(idx);
    const m=new T.Mesh(g,paint);m.position.x=LX;m.frustumCulled=false;m.renderOrder=1;root.add(m);
    // behind them all one closed sheet, so the rock never shows through
    const core=new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,uniforms:paint.uniforms,fog:true,side:T.DoubleSide,defines:{SOLID:''}}),b=g.clone();b.setDrawRange(0,12*30*6);const k=new T.Mesh(b,core);k.position.set(LX,-.2,-.12);k.scale.x=.72;k.frustumCulled=false;root.add(k);
  }
  // ---- foam on the pool, mist above it ----
  const lace=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
    for(let i=0;i<260;i++){const a=roll(i,1)*6.283,d=Math.sqrt(roll(i,2)),x=128+Math.cos(a)*d*100,y=128+Math.sin(a)*d*100,r=(3+roll(i,3)*13)*(1.15-d*.7),f=g.createRadialGradient(x,y,r*.2,x,y,r);f.addColorStop(0,'rgba(255,255,255,.9)');f.addColorStop(.7,'rgba(226,255,252,.45)');f.addColorStop(1,'rgba(200,245,250,0)');g.globalAlpha=(1-d*d*.8)*.8;g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;})();
  const foams=Array.from({length:7},(_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:lace,transparent:true,opacity:.8,depthWrite:false,color:'#e2f7f8'}));m.renderOrder=2;m.position.y=.07+i*.006;root.add(m);return m;});
  // where it lands it boils: soft heaps of foam that swell and sink, thickest in the middle, a few drift out
  const HEAPS=30,boil=new T.InstancedMesh(new T.PlaneGeometry(1,.72).rotateX(-.75),new T.MeshBasicMaterial({map:lace,transparent:true,opacity:.95,depthWrite:false,color:'#dcf4f6'}),HEAPS);boil.frustumCulled=false;boil.renderOrder=3;root.add(boil);
  const heapAt=new T.Matrix4(),hv=new T.Vector3(),hq=new T.Quaternion(),he=new T.Euler(),hs=new T.Vector3();
  const cloud=new T.CanvasTexture(paintPuff());cloud.colorSpace=T.SRGBColorSpace;
  const mist=Array.from({length:9},(_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:cloud,color:'#dff6ff',transparent:true,opacity:0,depthWrite:false,rotation:(roll(i,20)-.5)*.6}));m.renderOrder=3;root.add(m);return m;});
  // ---- a small rainbow in the spray, from one side of the pool to the other ----
  const bow=(()=>{const cv=document.createElement('canvas');cv.width=8;cv.height=64;const g=cv.getContext('2d'),f=g.createLinearGradient(0,0,0,64);[[0,'#000'],[.12,'#5a2bb0'],[.28,'#2f6fe0'],[.42,'#27c08a'],[.56,'#e8dd4a'],[.72,'#ff9440'],[.86,'#ff4b6a'],[1,'#000']].forEach(([t,c])=>f.addColorStop(t,c));g.fillStyle=f;g.fillRect(0,0,8,64);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
    const xyz=[],uv=[],rgb=[],idx=[],n=60;for(let i=0;i<=n;i++){const a=Math.PI*i/n,fade=Math.pow(Math.sin(a),.8);for(const r of [0,1]){const q=3+r*.75;xyz.push(-Math.cos(a)*q,Math.sin(a)*q*.82,0);uv.push(.5,r);rgb.push(fade,fade,fade);}if(i<n){const o=i*2;idx.push(o,o+1,o+2,o+1,o+3,o+2);}}
    const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(xyz,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setAttribute('color',new T.Float32BufferAttribute(rgb,3));b.setIndex(idx);
    const m=new T.Mesh(b,new T.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,fog:false}));m.position.set(LX+.1,-.1,LZ+4);m.rotation.x=-.12;m.renderOrder=4;root.add(m);return m;})();
  // spray, and a few warm sparks that drift out from behind the water
  const N=70,H=16,drops=new Float32Array((N+H)*3),tones=new Float32Array((N+H)*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(drops,3));dg.setAttribute('color',new T.BufferAttribute(tones,3));for(let i=0;i<N+H;i++)tones.set(i<N?[.75,.95,1]:[1.5,.85,.35],i*3);
  const spray=new T.Points(dg,new T.PointsMaterial({map:glowTex,size:.36,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));spray.frustumCulled=false;spray.renderOrder=4;root.add(spray);
  // ---- what grows on and around it ----
  {
    const pal=regions.orchard,R=stream(909),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),V=new T.Vector3(),W=new T.Vector3();
    const list=new Map(),put=(geo,mat,x,y,z,s,lean=0)=>{if(!list.has(geo))list.set(geo,{mat,all:[]});list.get(geo).all.push(M.clone().compose(V.set(x,y,z),q.setFromEuler(e.set(lean,R()*6.28,0)),W.setScalar(s)));};
    const bush=cushion(pal),bloom=flowers(pal),bed=meadow(pal);
    for(let i=0;i<120;i++){const x=-139+R()*33,z=-3+R()*31;if(!inCliff(x,z)||edge(x,z)<1.3||Math.abs(x-LX)<3.6)continue;const y=cliffAt(x,z)-.05;if(i%4===0)put(bush,petals,x,y,z,.6+R()*.5);else{put(bloom,paintFor(bloom),x,y,z,.9+R()*.4);put(bed,petals,x,y,z,1);}}
    for(const q of brows){if(q.z<4||Math.abs(q.x-LX)<4.6||edge(q.x,q.z)<.9)continue;const g=R(),x=q.x+(R()-.5)*.5,z=q.z+(R()-.5)*.4;if(g<.3)put(bush,petals,x,q.y-.05,z,.3+R()*.25);else if(g<.85){put(bloom,paintFor(bloom),x,q.y,z,.7+R()*.4);put(bed,petals,x,q.y,z,1);}}
    // ferns and flowers frame the lip, wet moss hangs beside the water
    for(const [x,z,s] of [[-119.6,10.4,.6],[-111.5,10.2,.6]])put(bush,petals,x,cliffAt(x,z)-.1,z,s);
    for(const [x,z,s] of [[-106.4,16.9,.55],[-119.2,17.8,.6],[-120.2,21.6,.8],[-103.8,12.6,.6]])put(crag,finish,x,0,z,s*1.25);
    for(const [x,z,s] of [[-105.6,11.4,.62],[-104.4,17.6,.5],[-110.2,20.9,.4]])put(bush,petals,x,0,z,s);
    for(const [geo,{mat,all}] of list){const m=new T.InstancedMesh(geo,mat,all.length);all.forEach((x,i)=>m.setMatrixAt(i,x));m.computeBoundingSphere();root.add(m);}
    const trees=[[-110.4,5,.95],[-121.6,6.6,1.05],[-130.5,13,.9]];
    for(const geo of orchard(pal,7)){const m=new T.InstancedMesh(geo,geo.userData.petals?petals:finish,trees.length);trees.forEach(([x,z,s],i)=>m.setMatrixAt(i,M.makeRotationY(i*2.3+1).scale(V.setScalar(s)).setPosition(x,cliffAt(x,z)-.15,z)));m.computeBoundingSphere();m.castShadow=!geo.userData.petals;root.add(m);}
  }
  root.traverse(o=>{o.userData.painted=true;});
  let part=0,hush=0,hum=0,wait=1;
  return {
    root,
    update(t,dt){
      const {x,z}=player.position,d=Math.hypot(x-LX,z-LZ-1);root.visible=d<58;if(!root.visible)return;
      clock.value=t;
      const near=T.MathUtils.smoothstep(17-d,0,9),want=T.MathUtils.smoothstep(3.4-d,0,2);part+=(want-part)*(1-Math.exp(-dt*7));gap.value=part;
      const flick=.72+.14*Math.sin(t*7.3)+.1*Math.sin(t*12.7+1)+.06*Math.sin(t*23);lamp.value=near*flick*(1-.5*part);          // like a fire far inside
      inner.material.opacity=near*flick*.2;heart.material.opacity=near*flick*.13;
      foams.forEach((m,i)=>{const u=(t*.16+i/7)%1,a=(i%3-1)*1.9;m.position.x=LX+a+.5*Math.sin(i*2+t*.2);m.position.z=LZ+2.7+u*1.9;m.scale.set(3.2+u*2.8,1,1.9+u*1.9);m.rotation.y=i*2.1+u*.5;m.material.opacity=.85*Math.sin(Math.min(1,u*1.25+.12)*Math.PI)*(1-part*(i%3===1?.7:0));});
      for(let i=0;i<HEAPS;i++){const row=i%3,u=(t*(.35+.25*roll(i,61))+roll(i,62))%1,a=((i/HEAPS)*2-1)*(1+.1*Math.sin(t*.6+i)),out=row*.42+u*.7,s1=(1.15+.9*roll(i,63))*(.55+.6*Math.sin(u*Math.PI))*(1-(Math.abs(a)<.42?part:0));
        hv.set(LX+a*4.1,.12+.42*Math.sin(u*Math.PI)*(row?.5:1),LZ+3.05-1.15*a*a+out);heapAt.compose(hv,hq.setFromEuler(he.set(0,(roll(i,64)-.5)*.7,0)),hs.set(s1*1.25,s1,s1));boil.setMatrixAt(i,heapAt);}boil.instanceMatrix.needsUpdate=true;
      mist.forEach((m,i)=>{const u=(t*(.075+.02*(i%3))+i/9)%1,far=i>5;m.position.set(LX+(i%6-2.5)*1.35+(far?u*9:0),.5+u*(far?4.6:2.4),LZ+2.9+Math.sin(i*4)*.5);const s=(far?4.2:2.9)+u*(far?4.5:2.6);m.scale.set(s,s*.55,1);m.material.opacity=(far?.3:.5)*Math.sin(u*Math.PI)*(1-.6*part);});
      bow.material.opacity=.3*(1+.2*Math.sin(t*.7))*(1-part);
      for(let i=0;i<N;i++){const u=(t*(.8+roll(i,5)*.6)+roll(i,6))%1,a=roll(i,7)*6.283,r=(.4+1.9*roll(i,8))*u;drops[i*3]=LX+(roll(i,9)-.5)*FALL.wide+Math.cos(a)*r*.6;drops[i*3+1]=.1+(2.6*u-2.8*u*u)*(1+roll(i,10));drops[i*3+2]=LZ+2.6+Math.abs(Math.sin(a))*r;}
      for(let k=0;k<H;k++){const i=N+k,u=(t*(.07+.05*roll(k,41))+roll(k,42))%1;drops[i*3]=LX+(roll(k,43)-.35)*2.4+u*(3+3*roll(k,44))+.3*Math.sin(t+k);drops[i*3+1]=.6+1.1*roll(k,45)+u*1.5+.2*Math.sin(t*1.3+k*2);drops[i*3+2]=LZ+2.4+u*2.6;const b=Math.sin(u*Math.PI)*near;tones.set([1.6*b,.9*b,.35*b],i*3);}
      dg.attributes.position.needsUpdate=dg.attributes.color.needsUpdate=true;
      hush-=dt;if(d<26&&hush<0){hush=1.5;placeSfx('fall',Math.max(.08,1-d/27));}
      hum-=dt;if(d<8&&hum<0){hum=7;placeSfx('hum');}
      wait-=dt;if(wait<0&&Math.hypot(x-FALL.mouth[0],z-FALL.mouth[1])<1.15){wait=2;enter();}
    },
    hold(s){wait=s;},
    // the camera leans over to the water, so the whole fall is in the picture before you stand under it
    sway(at){const {x,z}=player.position,d=Math.hypot(x-LX,z-LZ-3),k=T.MathUtils.smoothstep(d,1.5,8)*(1-T.MathUtils.smoothstep(d,20,30))*T.MathUtils.smoothstep(z,2,9);at.x+=T.MathUtils.clamp((LX-x)*.55,-7,3)*k;at.z-=2.2*k;},
    zoom(k){const {x,z}=player.position,d=Math.hypot(x-LX,z-LZ-3);return d<31?T.MathUtils.lerp(Math.max(k,1.45),k,T.MathUtils.smoothstep(d,22,31)):k;}
  };
}
