// Renderer, scene, lights, textures, shared materials and cel-shading helpers.
import * as THREE from 'three';
const isTouch = matchMedia('(pointer:coarse)').matches;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let dice = mulberry32(21); const rng = () => dice();
const swapDice = f => { const was = dice; if (f) dice = f; return was; };   // SCENE VIEWER (js/boss/viewer.js): the same throws every time a scene is played again
const R=(a,b)=>a+(b-a)*rng();
const H=18;
const $=id=>document.getElementById(id);

// ================= renderer & scene =================
// SPEED (Dec 29): in the demo everything is drawn into buffers with smooth edges of their own (js/graphics/post.js, js/title/night/), the canvas itself only gets one finished picture laid on it.
// Its own four samples for every dot smoothed nothing any more, but the graphics card had to fill and boil them down in every picture.
const onlyCopies=!!globalThis.tfOnlyEvershore||/[?&]evershore\b/.test(location.search);
const renderer=new THREE.WebGLRenderer({antialias:!onlyCopies,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.5:2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
const FOG=new THREE.Color('#7a5f96');
scene.fog=new THREE.FogExp2(FOG,.0105);
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,900);

const sunDir=new THREE.Vector3(-.5,.62,-.6).normalize();
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color('#231d52')},horizon:{value:new THREE.Color('#f09a73')},mid:{value:new THREE.Color('#8a5aa6')},bottom:{value:new THREE.Color('#2c2440')},sunDir:{value:sunDir},sunCol:{value:new THREE.Color('#ffb070')}},
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform vec3 top,horizon,mid,bottom,sunDir,sunCol;varying vec3 vDir;
  void main(){vec3 d=normalize(vDir);float h=d.y;vec3 c;
   if(h>0.0){c=mix(horizon,mid,smoothstep(0.0,0.25,h));c=mix(c,top,smoothstep(0.2,0.8,h));}else c=mix(horizon,bottom,clamp(-h*3.0,0.0,1.0));
   float s=max(dot(d,normalize(sunDir)),0.0);c+=sunCol*(pow(s,5.0)*0.5+pow(s,90.0)*1.4);
   gl_FragColor=vec4(c,1.0);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
const skyGeo=new THREE.SphereGeometry(450,32,16);
const sky=new THREE.Mesh(skyGeo,skyMat); scene.add(sky);
const pmrem=new THREE.PMREMGenerator(renderer);
const skyScene=new THREE.Scene(); skyScene.add(new THREE.Mesh(skyGeo,skyMat));
scene.environment=pmrem.fromScene(skyScene).texture; scene.environmentIntensity=.6;

const hemi=new THREE.HemisphereLight('#a596de','#4b3a42',1.0); scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffb98a',2.4);
sun.castShadow=true; sun.shadow.mapSize.set(isTouch?1024:2048,isTouch?1024:2048);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:160});
sun.shadow.bias=-.0004; sun.shadow.normalBias=.03; scene.add(sun,sun.target);

// ================= textures =================
function makeTex(size,draw,rep=1){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
function speckle(g,s,n,a){for(let i=0;i<n;i++){const v=rng()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${R(0,a)})`;g.fillRect(R(0,s),R(0,s),R(1,3),R(1,3));}}
function stone(g,x,y,w,h,hue,sat,lo,hi,moss){
  g.fillStyle=`hsl(${R(hue[0],hue[1])},${R(sat[0],sat[1])}%,${R(lo,hi)}%)`;g.fillRect(x+3,y+3,w-6,h-6);
  const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'rgba(255,240,220,.14)');gr.addColorStop(1,'rgba(40,0,60,.22)');g.fillStyle=gr;g.fillRect(x+3,y+3,w-6,h-6);
  if(rng()<moss){g.fillStyle='rgba(70,140,110,.45)';for(let i=0;i<7;i++){g.beginPath();g.arc(x+R(0,w),y+(rng()<.5?4:h-4)+R(-4,4),R(3,10),0,7);g.fill();}}
}
const texFlag=makeTex(512,(g,s)=>{g.fillStyle='#352c40';g.fillRect(0,0,s,s);
  let y=0;while(y<s){let rh=R(56,86);if(s-y-rh<48)rh=s-y;let x=-R(0,50);while(x<s){const w=R(64,124);stone(g,x,y,w,rh,[255,290],[6,12],58,70,.25);x+=w;}y+=rh;}
  speckle(g,s,6000,.07);},9);
const texWall=makeTex(512,(g,s)=>{g.fillStyle='#3a2b38';g.fillRect(0,0,s,s);
  for(let r=0;r<16;r++){let x=-R(0,60);while(x<s){const w=R(52,96);stone(g,x,r*32,w,32,[15,35],[16,28],48,62,.2);x+=w;}}speckle(g,s,5000,.08);});
const texWood=makeTex(256,(g,s)=>{for(let x=0;x<s;x+=32){g.fillStyle=`hsl(${R(18,28)},${R(40,55)}%,${R(30,40)}%)`;g.fillRect(x,0,32,s);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.strokeRect(x,0,32,s);}});
const texNoise=makeTex(256,(g,s)=>{g.fillStyle='#dcdcdc';g.fillRect(0,0,s,s);speckle(g,s,12000,.25);},40);
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();

const M={
  floor:new THREE.MeshStandardMaterial({map:texFlag,roughness:.8}),
  stone:new THREE.MeshStandardMaterial({map:texWall,roughness:.9}),
  rock:new THREE.MeshStandardMaterial({color:'#5a4a62',roughness:.7,flatShading:true}),
  rubble:new THREE.MeshStandardMaterial({color:'#a08878',roughness:.95,flatShading:true}),
  wood:new THREE.MeshStandardMaterial({map:texWood,roughness:.85}),
  dark:new THREE.MeshStandardMaterial({color:'#4a2f2a',roughness:.9,flatShading:true,side:THREE.DoubleSide}),
  metal:new THREE.MeshStandardMaterial({color:'#4a4452',metalness:.7,roughness:.4}),
  roofA:new THREE.MeshStandardMaterial({color:'#2f8f8a',roughness:.6,flatShading:true}),
  roofB:new THREE.MeshStandardMaterial({color:'#b8434e',roughness:.6,flatShading:true}),
};
const glowMat=(r,g,b)=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b),toneMapped:false});
// ---- cel-shading: 4-step toon ramp + inverted-hull outlines ----
const toonRamp=(()=>{const d=new Uint8Array([70,150,210,255]);const t=new THREE.DataTexture(d,4,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const toonCache=new Map();
function toonOf(m){if(!m||!m.isMeshStandardMaterial)return m;if(toonCache.has(m))return toonCache.get(m);
  const t=new THREE.MeshToonMaterial({color:m.color.clone(),map:m.map,gradientMap:toonRamp,emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,side:m.side,vertexColors:m.vertexColors,transparent:m.transparent,opacity:m.opacity});
  toonCache.set(m,t);return t;}
const OUTLINE_COL=new THREE.Color('#1c1028');const olCache=new Map();
// back = metres the ink line stands behind the body: a bumpy surface (barnacles, chains) then shows no ink specks, the line around it stays
function outlineMat(th,back=0){const id=th+'|'+back;if(olCache.has(id))return olCache.get(id);const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{th:{value:th},col:{value:OUTLINE_COL}},
  vertexShader:`uniform float th;void main(){vec3 p=position+normalize(normal)*th;vec4 v=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*v;${back?`v.z-=${back.toFixed(3)};v=projectionMatrix*v;gl_Position.z=v.z/v.w*gl_Position.w;`:''}}`,
  fragmentShader:`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.0);}`});olCache.set(id,m);return m;}
function outline(root,th=.035,back=0){const list=[];root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.ol&&!(o.material&&o.material.isMeshBasicMaterial)&&!(o.material&&o.material.isShaderMaterial))list.push(o);});
  for(const o of list){const s=new THREE.Mesh(o.geometry,outlineMat(th,back));s.userData.ol=true;s.castShadow=false;s.raycast=()=>{};o.add(s);}}
// LOOKS: the same line, but never thicker on the screen than the ink of a hero (OL_WIDTH). From the game camera it is as before, close up it stays fine.
const fineCache=new Map();
function fineMat(th){if(fineCache.has(th))return fineCache.get(th);const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{th:{value:th},olW:OL_WIDTH,col:{value:OUTLINE_COL}},
  vertexShader:`uniform float th,olW;void main(){vec4 v=projectionMatrix*modelViewMatrix*vec4(position,1.0),w=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*th,1.0);
    vec2 k=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.0),d=(w.xy/w.w-v.xy/v.w)*k;float l=length(d);gl_Position=l>olW?vec4(v.xy+d/l/k*olW*v.w,w.zw*(v.w/w.w)):w;}`,
  fragmentShader:`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.0);}`});fineCache.set(th,m);return m;}
function outlineFine(root,th){outline(root,th);root.traverse(o=>{if(o.userData.ol&&o.material===outlineMat(th))o.material=fineMat(th);});}
// skinned (animated) models: screen-space outline that follows the skeleton
// OL_WIDTH = outline thickness as a share of half the screen height; js/game/view.js thins it when the camera is close
// (character screens), so faces stay clean. Even on every side: OL_GLSL measures it in pixels, so a wide screen no longer
// stretches the left and right edges. Dec 22 (owner): thinner, .0045 -> .0032 (about 1.7 px at 1080p, was 2.4 and 4.3).
const OL_FULL=.0032,OL_WIDTH={value:OL_FULL};
const OL_GLSL=`#include <project_vertex>
  vec4 olN=projectionMatrix*vec4(normalize(normalMatrix*objectNormal),0.0);
  vec2 olA=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.0),olD=olN.xy*olA;
  if(dot(olD,olD)>1e-8) gl_Position.xy+=normalize(olD)/olA*olW*gl_Position.w;`;
const skinOl=back=>{const m=new THREE.MeshBasicMaterial({color:OUTLINE_COL,side:THREE.BackSide});if(back)m.customProgramCacheKey=()=>'ink'+back;
  m.onBeforeCompile=sh=>{sh.uniforms.olW=OL_WIDTH;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float olW;').replace('#include <project_vertex>',OL_GLSL+(back?`\n  vec4 olB=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-${back.toFixed(3)},1.0);gl_Position.z=olB.z/olB.w*gl_Position.w;`:''));};return m;};
const skinOlMat=skinOl(0),inkBack=new Map();
function outlineSkinned(root,back=0){if(back&&!inkBack.has(back))inkBack.set(back,skinOl(back));const ink=back?inkBack.get(back):skinOlMat;const list=[];root.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.ol&&!o.userData.noOutline)list.push(o);});
  for(const m of list){const o=m.clone();o.material=ink;o.userData.ol=true;o.castShadow=false;o.raycast=()=>{};o.bind(m.skeleton,m.bindMatrix);m.parent.add(o);}}

export {isTouch,mulberry32,swapDice,rng,R,H,$,renderer,scene,FOG,camera,sunDir,skyMat,skyGeo,sky,pmrem,skyScene,hemi,sun,makeTex,speckle,stone,texFlag,texWall,texWood,texNoise,glowTex,M,glowMat,toonRamp,toonCache,toonOf,OUTLINE_COL,olCache,outlineMat,outline,outlineFine,skinOlMat,outlineSkinned,OL_WIDTH,OL_FULL,OL_GLSL};
