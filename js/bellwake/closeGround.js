// CLOSE GROUND (switch closeGround): Bellwake's ground stays sharp when the camera is near. Numbers: js/data/closeGround.js.
//   grain      one small picture (grass, dirt, stone in its three colors), repeated over the ground by the graphics card
//   maskFor    where the road, the water and the paving of one piece of land lie, so each gets its own grain
//   carpet     real tufts, flowers and stones around the hero. They are drawn right after the ground and write no depth:
//              rings, warnings, shade, floors and feet always lie on top of them, whatever they are.
//   hill       a place with real heights (Lookout Hill in the demo) tells the carpet how high it is and where its way runs
//   paving     the round places where the roads meet, one sharp picture for all of them
import * as T from 'three';
import {GRAIN,CARPET,PEBBLES} from '../data/closeGround.js';
import {MEADOWS,TRACK,BROOK} from '../data/valeGround.js';
import {drift,roll} from '../kit/groundStrokes.js';
import {breeze} from '../graphics/materials.js';
import {graphics} from '../graphics/preferences.js';
import {region,posts,den,grotto,inside} from '../zones/bellwake.js';
import {maskTile,plazaPicture,span,roadside,MASK} from './brush.js';

const mix=(a,b,t)=>a+(b-a)*t;
// ---------- the fine picture ----------
let fine=null;
export function grain(){
  if(fine)return fine;
  const N=GRAIN.size,M=GRAIN.meters,px=N/M;
  const sheet=draw=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#808080';g.fillRect(0,0,N,N);g.scale(px,px);
    // everything near a side is drawn again on the other side: the picture repeats without a seam
    draw(g,(x,z,r,fn)=>{for(const a of [-M,0,M])for(const b of [-M,0,M]){if(x+a<-r||x+a>M+r||z+b<-r||z+b>M+r)continue;g.save();g.translate(x+a,z+b);fn();g.restore();}});
    return g.getImageData(0,0,N,N).data;};
  const gray=(v,a=1)=>`rgba(${v},${v},${v},${a})`;
  const blade=(g,l,w,lean)=>{g.beginPath();g.moveTo(-w/2,0);g.quadraticCurveTo(-w*.4+lean*.3,-l*.55,lean,-l);g.quadraticCurveTo(w*.6+lean*.3,-l*.5,w/2,0);g.closePath();g.fill();};
  const grass=sheet((g,put)=>{
    for(let i=0;i<260;i++){const x=roll(i,1,7)*M,z=roll(i,2,7)*M,r=.1+.22*roll(i,3,7);put(x,z,.4,()=>{g.fillStyle=gray(i%2?92:158,.3);g.beginPath();g.ellipse(0,0,r,r*.6,roll(i,4,7)-.5,0,7);g.fill();});}
    // groups of blades with calm ground between them; the waves fit the picture, so it still repeats
    const W=6.2832/M,group=(x,z)=>.5+.25*Math.sin(W*(x+z*2)+1)+.25*Math.sin(W*(x*2-z)+2.6)+.18*Math.sin(W*(x*3+z*3)+.4);
    const all=Array.from({length:2100},(_,i)=>[roll(i,11,7)*M,roll(i,12,7)*M,i]).filter(([x,z,i])=>roll(i,17,7)<group(x,z)*1.5-.28).sort((a,b)=>a[1]-b[1]);
    for(const [x,z,i] of all){
      const t=group(x,z),l=(.1+.13*roll(i,13,7))*(.75+.5*t),w=.02+.018*roll(i,14,7),lean=(roll(i,15,7)-.5)*.13,k=roll(i,16,7);
      put(x,z,.4,()=>{g.translate(.016,.012);g.fillStyle=gray(58,.42);blade(g,l,w*1.35,lean);g.translate(-.016,-.012);
        const f=g.createLinearGradient(0,0,0,-l);f.addColorStop(0,gray(100+18*k|0));f.addColorStop(.5,gray(128+36*k|0));f.addColorStop(1,gray(176+60*k|0));g.fillStyle=f;blade(g,l,w,lean);});
    }
  });
  const dirt=sheet((g,put)=>{
    for(let i=0;i<420;i++){const x=roll(i,21,7)*M,z=roll(i,22,7)*M,r=.05+.2*roll(i,23,7)**2;put(x,z,.4,()=>{g.fillStyle=gray(i%2?104:156,.42);g.beginPath();g.ellipse(0,0,r*1.5,r*.55,roll(i,24,7)*.7-.35,0,7);g.fill();});}
    for(let i=0;i<150;i++){const x=roll(i,31,7)*M,z=roll(i,32,7)*M,l=.06+.16*roll(i,33,7);put(x,z,.4,()=>{g.rotate(roll(i,34,7)*2-1);g.lineCap='round';g.lineWidth=.009;g.strokeStyle=gray(70,.5);g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,(roll(i,35,7)-.5)*.1,l,.02);g.stroke();g.lineWidth=.006;g.strokeStyle=gray(190,.5);g.translate(0,.011);g.stroke();});}
    for(let i=0;i<620;i++){const x=roll(i,41,7)*M,z=roll(i,42,7)*M,r=.008+.026*roll(i,43,7)**2.4,k=roll(i,44,7),t=roll(i,45,7)*3;
      put(x,z,.1,()=>{g.fillStyle=gray(52,.55);g.beginPath();g.ellipse(r*.25,r*.45,r*1.15,r*.85,t,0,7);g.fill();g.fillStyle=gray(120+60*k|0);g.beginPath();g.ellipse(0,0,r,r*.76,t,0,7);g.fill();g.fillStyle=gray(232,.75);g.beginPath();g.ellipse(-r*.2,-r*.26,r*.5,r*.3,t,0,7);g.fill();});}
  });
  const stone=sheet((g,put)=>{
    for(let i=0;i<900;i++){const x=roll(i,51,7)*M,z=roll(i,52,7)*M,r=.01+.07*roll(i,53,7)**2;put(x,z,.2,()=>{g.fillStyle=gray(i%2?84:176,.4);g.beginPath();g.ellipse(0,0,r*1.3,r*.7,roll(i,54,7)*3,0,7);g.fill();});}
  });
  const out=new Uint8Array(N*N*4),sum=[0,0,0];
  for(let i=0;i<N*N;i++){const k=i*4;out[k]=grass[k];out[k+1]=dirt[k];out[k+2]=stone[k];out[k+3]=255;sum[0]+=grass[k];sum[1]+=dirt[k];sum[2]+=stone[k];}
  const map=new T.DataTexture(out,N,N);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true;
  // the middle gray: from far away the grain becomes exactly this, and the ground keeps its painted color
  fine={map,mid:new T.Vector3(...sum.map(s=>s/N/N/255))};return fine;
}
// ---------- the ground's material: `mask` = red road, green water, blue paving; without it `all` is used everywhere ----------
// wide = meters across the picture, one number or [x, z]
// pad = [how much of the mask the picture covers, where it starts], within = how much of its own picture it shows, cut = its edge is cut out of the picture
export const MASK_PAD=[span*MASK.px/(span*MASK.px+MASK.rim*2),MASK.rim/(span*MASK.px+MASK.rim*2)];
export function sharpen(mat,{mask,scale=1,all=[0,0,0],wide=[span,span],pad=[1,0],within=1,cut=false}){
  const {map,mid}=grain(),u={cgGrain:{value:map},cgMid:{value:mid},cgMask:{value:mask||null},cgAll:{value:new T.Vector3(...all)},cgHow:{value:new T.Vector4(GRAIN.grass,GRAIN.dirt,GRAIN.stone,GRAIN.push*scale)},cgTip:{value:new T.Color(GRAIN.tip)},cgSize:{value:1/GRAIN.meters},cgMeter:{value:new T.Vector2(1/wide[0],1/wide[1])},cgPad:{value:new T.Vector3(pad[0],pad[1],within)}};
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader='varying vec2 cgAt,cgUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncgAt=(modelMatrix*vec4(position,1.)).xz;cgUv=uv;');
    s.fragmentShader=`varying vec2 cgAt,cgUv;uniform sampler2D cgGrain,cgMask;uniform vec3 cgMid,cgAll,cgTip;uniform vec4 cgHow;uniform float cgSize;uniform vec2 cgMeter;uniform vec3 cgPad;\nfloat cgWave(vec2 p){return .5*sin(p.x+1.7*sin(p.y*1.3))+.5*sin(p.y*1.1+1.9*sin(p.x*.9+2.));}   // a soft wandering line, -1 .. 1\n`+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 cgP=cgAt*cgSize,cgAtM=cgUv*cgPad.x+cgPad.y;
      vec3 cgA=texture2D(cgGrain,cgP).rgb-cgMid,cgB=texture2D(cgGrain,vec2(-cgP.x,cgP.y)*.73+vec2(.31,.57)).rgb-cgMid;
      float cgPick=smoothstep(-.35,.35,sin(cgAt.x*.61+sin(cgAt.y*.37)*2.)+sin(cgAt.y*.53+1.7+sin(cgAt.x*.29)*2.));
      vec3 cgG=mix(cgA,cgB,cgPick)*2.;                             // -1 dark .. 0 .. 1 light
      vec3 cgM=${mask?'texture2D(cgMask,cgAtM).rgb':'cgAll'};
      vec2 cgOut=${mask?'vec2(0.)':'vec2(0.)'},cgSea=vec2(0.);   // toward the road, toward the water
      ${mask?'vec2 cgE=texture2D(cgMask,cgAtM+vec2(cgMeter.x*.4*cgPad.x,0.)).rg-texture2D(cgMask,cgAtM-vec2(cgMeter.x*.4*cgPad.x,0.)).rg,cgN=texture2D(cgMask,cgAtM+vec2(0.,cgMeter.y*.4*cgPad.x)).rg-texture2D(cgMask,cgAtM-vec2(0.,cgMeter.y*.4*cgPad.x)).rg;cgOut=vec2(cgE.x,cgN.x);cgSea=vec2(cgE.y,cgN.y);':''}
      float cgBite=cgM.r+cgG.r*.11+cgWave(cgAt*1.3)*.1+cgWave(cgAt*4.1+3.)*.06+cgWave(cgAt*11.+1.)*.025,cgRoad=smoothstep(.45,.55,cgBite),cgPave=smoothstep(.4,.6,cgM.b),cgShore=cgM.g+cgWave(cgAt*1.1+5.)*.1+cgWave(cgAt*3.3)*.05+cgWave(cgAt*8.+2.)*.018,cgDry=1.-smoothstep(.47,.53,cgShore),cgSand=smoothstep(.09,.13,cgShore)*cgDry;
      // near the edge each side takes its color from further in, so the soft painted border between them is gone
      vec2 cgIn=cgOut/max(length(cgOut),.05)*(cgRoad>.5?.5:-.62)*(1.-smoothstep(.3,.5,abs(cgM.r-.5)))*(1.-smoothstep(.02,.1,cgM.g));
      cgIn+=cgSea/max(length(cgSea),.05)*(cgDry>.5?(cgSand>.5?.12:-.55):.5)*(1.-smoothstep(.36,.5,abs(cgM.g-.5)));
      vec2 cgBend=mix(vec2(cgG.r*.4,cgG.r),vec2(cgG.g*.6,cgG.g)*.6,cgRoad);
      vec3 cgW=texture2D(cgGrain,cgP*vec2(.22,.8)).rgb-cgMid;                  // water: long flat strokes
      vec4 sampledDiffuseColor=texture2D(map,vMapUv+(cgIn+mix(vec2(cgW.g*.8,cgW.g*1.2),cgBend,cgDry)*cgHow.w)*cgMeter*cgPad.z*(1.-cgPave));
      vec3 cgC=sampledDiffuseColor.rgb${cut?'/mix(1.,sampledDiffuseColor.a,.55)':''};
      float cgEarth=max(cgRoad*cgDry,cgSand),cgGrassy=(1.-cgEarth)*(1.-cgPave)*cgDry,cgK=cgG.r*cgHow.x*cgGrassy+cgG.g*cgHow.y*cgEarth*(1.-cgPave)+cgG.b*cgHow.z*cgPave;
      cgC*=1.+cgK*(cgK>0.?1.05:.95);
      cgC=mix(cgC,cgC*.55+cgTip*.4,clamp(cgG.r-.22,0.,1.)*cgGrassy*.6);   // sun on the tips
      cgC*=1.-.22*(1.-smoothstep(.0,.1,abs(cgBite-.52)))*(1.-cgSand)*cgDry*(1.-cgPave);   // a thin shade where the grass hangs over the road
      ${mask?`float cgFoam=(1.-smoothstep(.02,.045,abs(cgShore-.55-cgWave(cgAt*6.)*.012)))+.6*(1.-smoothstep(.01,.03,abs(cgShore-.73-cgWave(cgAt*2.7+9.)*.05)))*smoothstep(-.25,.15,cgWave(cgAt*1.9+4.));
      cgC=mix(cgC,vec3(.86,1.,.95),min(cgFoam,1.)*.85*(1.-cgPave)*step(.001,cgM.g));                  // foam where the water meets the sand, and a second, broken line
      cgC*=1.-.3*cgSand*smoothstep(.3,.47,cgShore)*(1.-cgPave);`:''}                                      // the wet edge of the sand
      sampledDiffuseColor.rgb=cgC;
      diffuseColor*=sampledDiffuseColor;`);
  };
  mat.customProgramCacheKey=()=>'closeGround'+(mask?1:0)+(cut?'c':'');return mat;
}
export function maskFor(x,z,cv=maskTile(x,z)){
  const m=new T.CanvasTexture(cv);m.colorSpace=T.NoColorSpace;m.generateMipmaps=false;m.minFilter=T.LinearFilter;
  return m;
}

// ---------- the carpet ----------
const tint=(m,...h)=>new T.Color(h[0]).lerp(new T.Color(h[1]),m);
const looks={};for(const k in MEADOWS){const p=MEADOWS[k];looks[k]={foot:tint(.3,p.deep,p.base),tip:tint(.12,p.light,p.tip),pale:tint(.42,p.light,p.tip),dark:tint(.5,p.mid,p.light),bloom:p.bloom.map(c=>new T.Color(c))};}
const stones=TRACK.stones.map(c=>new T.Color(c));
function shape(pos,col,nor){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('part',new T.Float32BufferAttribute(col,2));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g;}
// a tuft: seven bent blades out of one foot. part = [0 foot .. 1 tip, which blade]
function tuftShape(){
  const P=[],C=[],N=[],v=(x,y,z,t,k)=>{P.push(x,y,z);C.push(t,k);N.push(0,1,0);};
  for(let i=0;i<7;i++){
    const a=i*2.4+.3,h=.62+.38*roll(i,1,3),r=.1+.16*roll(i,2,3),out=.16+.34*roll(i,3,3),w=.07+.025*roll(i,4,3),x=Math.cos(a)*r*.6,z=Math.sin(a)*r*.6,dx=Math.cos(a)*out,dz=Math.sin(a)*out;
    // the flat side turns to the camera, which always looks from the south
    const A=[x-w,0,z],B=[x+w,0,z],D=[x+dx*.35-w*.8,h*.55,z+dz*.35],E=[x+dx*.35+w*.8,h*.55,z+dz*.35],F=[x+dx,h,z+dz];
    for(const [p,t] of [[A,0],[B,0],[E,.55],[A,0],[E,.55],[D,.55],[D,.55],[E,.55],[F,1]])v(...p,t,i/7);
  }
  return shape(P,C,N);
}
// a little flower: five petals and a heart on a stalk, turned up to the camera. part.x = 0 stalk, 1 petal, 2 heart
function flowerShape(){
  const P=[],C=[],N=[],tri=(k,...q)=>{for(const p of q){P.push(...p);C.push(k,0);N.push(0,1,0);}},H=1,tilt=(x,y)=>[x,H-y*.45,y*.85];
  tri(0,[-.05,0,0],[.05,0,0],[0,H,0]);
  for(let i=0;i<5;i++){const a=i*1.2566+.3,p=(r,b)=>tilt(Math.cos(a+b)*r,Math.sin(a+b)*r);tri(1,p(.05,0),p(.34,-.62),p(.52,-.24));tri(1,p(.05,0),p(.52,-.24),p(.52,.24));tri(1,p(.05,0),p(.52,.24),p(.34,.62));}
  for(let i=0;i<5;i++){const p=j=>{const a=(i+j)*1.2566;const q=tilt(Math.cos(a)*.15,Math.sin(a)*.15);q[1]+=.03;return q;};tri(2,[0,H+.05,0],p(1),p(0));}
  return shape(P,C,N);
}
// a worn stone: a low, eight-sided cake with a flat top, and its own shade under it. part.x = 0 shade, .5 side, 1 top
function stoneShape(){
  const P=[],C=[],N=[],n=8,ring=(r,y,j)=>{const a=(j%n)/n*6.2832,k=r*(.88+.2*roll(j%n,5,3));return [Math.cos(a)*k,y,Math.sin(a)*k*.78];},tri=(k,nor,...q)=>{for(const p of q){P.push(...p);C.push(k,0);N.push(...nor);}};
  for(let j=0;j<n;j++){const s=ring(1.1,.02,j),t=ring(1.1,.02,j+1);tri(0,[0,1,0],[.04,.02,.1],[t[0]+.04,.02,t[2]+.1],[s[0]+.04,.02,s[2]+.1]);}
  for(let j=0;j<n;j++){const a=ring(1,.04,j),b=ring(1,.04,j+1),c=ring(.8,.3,j),d=ring(.8,.3,j+1),m=(j+.5)/n*6.2832,o=[Math.cos(m)*.75,.55,Math.sin(m)*.75];tri(.5,o,a,c,b);tri(.5,o,b,c,d);tri(1,[0,1,0],[0,.35,0],d,c);}
  return shape(P,C,N);
}
const U={cgHero:{value:new T.Vector3()},cgRim:{value:new T.Vector2(CARPET.reach-CARPET.fade,CARPET.reach)},cgWind:breeze,cgView:{value:new T.Vector4(...CARPET.view)},cgLean:{value:new T.Vector2(CARPET.sway,CARPET.part)}};
function stuff(kind){
  const m=new T.MeshLambertMaterial({color:'#fff',side:T.DoubleSide,depthWrite:false});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);
    s.vertexShader=`attribute vec4 at;attribute float up;attribute vec3 ca,cb;attribute vec2 part;varying vec3 cgC;uniform vec3 cgHero;uniform vec2 cgRim,cgLean;uniform vec4 cgView;uniform float cgWind;\n`+s.vertexShader
      .replace('#include <beginnormal_vertex>',`float cgS=sin(at.w),cgO=cos(at.w);vec3 objectNormal=${kind==='stone'?'vec3(normal.x*cgO+normal.z*cgS,normal.y,normal.z*cgO-normal.x*cgS)':'vec3(0.,1.,0.)'};`)
      .replace('#include <begin_vertex>',`
        float cgFar=distance(at.xy,cgHero.xz),cgGrow=at.z*(1.-smoothstep(cgRim.x,cgRim.y,cgFar+sin(at.w*7.)*.8))*(1.-smoothstep(cgView.${kind==='flower'?'x':'z'},cgView.${kind==='flower'?'y':'w'},distance(cameraPosition.xz,cgHero.xz)));
        vec3 transformed=position*cgGrow;transformed.xz=${kind==='stone'?'mat2(cgO,-cgS,cgS,cgO)*transformed.xz':'transformed.xz*vec2(sign(cgS+.0001)*(.85+.75*fract(at.w*5.3)),1.)+transformed.y*vec2(sin(at.w*3.)*.18,0.)'};
        ${kind==='stone'?'':`float cgUp=${kind==='tuft'?'part.x*part.x':'position.y'};
        transformed.x+=cgUp*cgLean.x*(sin(cgWind*1.7+at.x*.45+at.y*.3)+.5*sin(cgWind*3.1+at.w*4.+part.y*5.));
        vec2 cgAway=at.xy-cgHero.xz;float cgStep=1.-smoothstep(.15,cgLean.y,cgFar);transformed.xz+=cgAway/max(cgFar,.05)*cgStep*cgUp*.14;transformed.y*=1.-cgStep*.55;`}
        transformed.xz+=at.xy;transformed.y+=up;
        cgC=${kind==='tuft'?'mix(ca,cb,smoothstep(.05,1.,part.x))*(.86+.28*fract(part.y*3.7+at.w))':kind==='flower'?'part.x<.5?ca:part.x<1.5?cb:vec3(1.,.82,.36)':'part.x<.25?ca:part.x<.75?cb*.78:cb*1.22'};`);
    s.fragmentShader='varying vec3 cgC;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=cgC;')
      // both sides of a blade take the light of the ground it grows on
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
  };
  m.customProgramCacheKey=()=>'closeCarpet-'+kind;return m;
}
const ROOM=3400;
function layer(geo,kind,most){
  const at=new T.InstancedBufferAttribute(new Float32Array(most*4),4),ca=new T.InstancedBufferAttribute(new Float32Array(most*3),3),cb=new T.InstancedBufferAttribute(new Float32Array(most*3),3);
  const up=new T.InstancedBufferAttribute(new Float32Array(most),1);
  for(const [n,a] of [['at',at],['ca',ca],['cb',cb],['up',up]]){a.setUsage(T.DynamicDrawUsage);geo.setAttribute(n,a);}
  geo.instanceCount=0;const m=new T.Mesh(geo,stuff(kind));m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=-2;m.raycast=()=>{};m.userData={ol:true,painted:true};m.name='closeGround '+kind;
  return {m,at,ca,cb,up,most,n:0};
}
// open(x, z) = may something grow here (houses, doors, arenas and finds say no)
export function carpet(scene,player,open){
  const kinds={tuft:layer(tuftShape(),'tuft',ROOM),flower:layer(flowerShape(),'flower',500),stone:layer(stoneShape(),'stone',420)},group=new T.Group();
  for(const k of ['stone','tuft','flower'])group.add(kinds[k].m);kinds.stone.m.renderOrder=-2.5;kinds.flower.m.renderOrder=-1.5;group.name='closeGround';scene.add(group);
  group.userData={tfLand:true,flat:'turf'};   // for places with real heights (js/land/lift.js): the whole carpet goes down by the height the hero stands at
  const S=CARPET.cell,cells=new Map();let last='',high=null,hill=null;const wait=[];
  // what grows in one square: always the same, whoever comes and when
  function grow(i,j){
    const x=i*S,z=j*S,out={tuft:[],flower:[],stone:[]},{path:road,wet}=roadside(x-1,z-1,S+2);
    // on a hill its own way counts, and nothing grows where it is steep
    const on=hill&&hill.near(x+S/2,z+S/2),path=on?(u,v)=>Math.min(road(u,v),hill.way(u,v)):road,steep=(u,v)=>on&&hill.on(u,v)&&(hill.top(u,v)||Math.abs(hill.y(u+.4,v)-hill.y(u-.4,v))+Math.abs(hill.y(u,v+.4)-hill.y(u,v-.4))>.75);
    const bare=(u,v)=>!inside(u,v)||Math.hypot(u-den[0],v-den[1])<14.6||Math.hypot(u-grotto[0],v-grotto[1])<11||posts.some(p=>Math.hypot(p[0]-u,p[1]-v)<5)||wet(u,v)<4.9||steep(u,v);
    for(let k=0;k<CARPET.tufts+CARPET.rim;k++){
      const id=k*9+1001,u=x+roll(i,j,id)*S,v=z+roll(i,j,id+1)*S,way=path(u,v);if(way<1.98+.3*drift(u,v,1.1,33)||bare(u,v)||!open(u,v))continue;
      const edge=way<2.55,thick=drift(u,v,2.6,7)*.6+drift(u,v,1.05,8)*.4,heap=Math.max(0,Math.min(1,(thick-.5)*5)),full=drift(u,v,1.6,44)>.3;if(k>=CARPET.tufts&&!edge)continue;if(roll(i,j,id+2)>(edge?(full?.95:.3):heap>0?.25+.75*heap:.012))continue;
      const L=looks[region(u+(roll(i,j,id+3)-.5)*3,v+(roll(i,j,id+4)-.5)*3)],sun=drift(u,v,9,3)*.65+drift(u,v,3.6,4)*.35;
      out.tuft.push([u,v,mix(...CARPET.height,roll(i,j,id+5))*(edge?.8+.35*roll(i,j,id+8):.72+.62*heap),roll(i,j,id+6)*6.28,L.foot,edge&&k%3===0?L.dark:sun>.55?L.pale:sun>.42?L.tip:L.dark,k]);
    }
    for(let k=0;k<CARPET.flowers;k++){
      const id=k*7+401,u=x+roll(i,j,id)*S,v=z+roll(i,j,id+1)*S;const lot=drift(u,v,4.2,9)*.55+drift(u,v,1.2,10)*.45;if(lot<.6||roll(i,j,id+2)>.2+(lot-.6)*6||path(u,v)<2.7||bare(u,v)||!open(u,v))continue;
      const L=looks[region(u,v)],b=L.bloom[roll(Math.floor(u/5),Math.floor(v/5),54)*L.bloom.length|0];out.flower.push([u,v,.13+.15*roll(i,j,id+3)**2,roll(i,j,id+4)*6.28,L.foot,b,k]);
    }
    for(let k=0;k<CARPET.stones;k++){
      const id=k*7+601,u=x+roll(i,j,id)*S,v=z+roll(i,j,id+1)*S,way=path(u,v),shore=wet(u,v);
      if(shore>4&&shore<4.75&&way>2.4&&inside(u,v)&&open(u,v)&&!posts.some(p=>Math.hypot(p[0]-u,p[1]-v)<5)&&roll(i,j,id+6)<.6){out.stone.push([u,v,mix(.06,.24,roll(i,j,id+3)**1.5),roll(i,j,id+4)*6.28,WET_SHADE,wetStones[roll(i,j,id+5)*wetStones.length|0],k]);continue;}
      if(way>2.75||bare(u,v)||!open(u,v))continue;
      const side=way>1.45,q=roll(i,j,id+2),[a,lo,hi]=q<PEBBLES.flat[0]&&way<2?PEBBLES.flat:PEBBLES.small;if(a===PEBBLES.small[0]&&q>(side?.9:.42))continue;
      out.stone.push([u,v,mix(lo,hi,roll(i,j,id+3)**1.6),roll(i,j,id+4)*6.28,STONE_SHADE,stones[roll(i,j,id+5)*stones.length|0],k]);
    }
    return out;
  }
  function make([i,j]){
    const c=grow(i,j),on=hill&&hill.near((i+.5)*S,(j+.5)*S);
    for(const k in c){if(on)for(const p of c[k])p[7]=hill.y(p[0],p[1]);c[k].sort((a,b)=>a[1]-b[1]);}
    cells.set(i+','+j,c);
  }
  function lay(){
    // SPEED: at most two new squares per frame, and only while walking; the whole carpet at once when he has just arrived
    if(wait.length){const many=wait.length>40;for(let n=0;wait.length&&(many||n<2);n++)make(wait.shift());if(!wait.length)last='';}
    const p=player.position,i0=Math.floor(p.x/S),j0=Math.floor(p.z/S),key=i0+','+j0;if(key===last&&high===graphics.high)return;last=key;high=graphics.high;wait.length=0;
    const n=Math.ceil(CARPET.reach/S),keep=high?1:CARPET.low;for(const l of Object.values(kinds))l.n=0;
    // rows from far to near: they are painted over each other like the strokes of a brush
    for(let j=j0-n;j<=j0+n;j++)for(let i=i0-n;i<=i0+n;i++){
      if(Math.hypot((i+.5)*S-p.x,(j+.5)*S-p.z)>CARPET.reach+S)continue;const c=cells.get(i+','+j);if(!c){wait.push([i,j]);continue;}
      for(const k in kinds){const l=kinds[k];for(const [u,v,s,t,a,b,q,y=0] of c[k]){if(l.n>=l.most||q%10>=keep*10)continue;l.up.setX(l.n,y);l.at.setXYZW(l.n,u,v,s,t);l.ca.setXYZ(l.n,a.r,a.g,a.b);l.cb.setXYZ(l.n,b.r,b.g,b.b);l.n++;}}
    }
    if(cells.size>900)for(const id of [...cells.keys()].slice(0,300))cells.delete(id);
    for(const l of Object.values(kinds)){l.m.geometry.instanceCount=l.n;l.m.visible=l.n>0;for(const a of [l.at,l.ca,l.cb,l.up]){a.clearUpdateRanges();a.addUpdateRange(0,l.n*a.itemSize);a.needsUpdate=true;}}
  }
  return {set hill(h){hill=h;cells.clear();last='';},cells,update(){U.cgHero.value.copy(player.position);lay();},group,kinds};
}
const WET_SHADE=new T.Color('#8a6d62'),wetStones=BROOK.stones.map(c=>new T.Color(c));
const STONE_SHADE=new T.Color('#a06a58');
// ---------- the paved round places ----------
let paved=null;
const disc=new T.PlaneGeometry(10.8,10.8).rotateX(-Math.PI/2);
export function paving(a,b){
  if(!paved){const map=new T.CanvasTexture(plazaPicture(94,10.8));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;paved=sharpen(new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}),{all:[0,0,1],scale:0});}
  const m=new T.Mesh(disc,paved);m.position.set(a,.008,b);m.receiveShadow=true;m.renderOrder=-3;return m;
}
