import * as T from 'three';
import {bark,finish} from './carve.js';
import {NEW} from '../data/newLooks.js';
import {coop} from '../coop/state.js';
import {CROWN,WINDOW as W} from '../data/petalWindow.js';
import {highAt} from '../data/demo/high.js';

// THE PETAL WINDOW (switch `petalWindow`): trees never shrink. A crown that covers someone who matters loses whole petal
// cards around them, most near them and fewer toward the rim, and the rest of the tree stays. It is decided on the
// graphics card, so it costs nothing per tree. seen = x, y, z and how open (0..1) for each watched person; wide = size.
const SLOTS=10;
// Anyone else worth seeing right now (rare events put theirs here): things with g.position, like an enemy.
export const onlookers=[];
const seen={value:Array.from({length:SLOTS},()=>new T.Vector4(0,0,0,0))},wide={value:new Float32Array(SLOTS).fill(1)};
function crownWindow(petals){
  petals.onBeforeCompile=sh=>{
    sh.uniforms.seen=seen;sh.uniforms.wide=wide;
    sh.vertexShader='attribute vec3 mid; flat varying vec3 vPet; flat varying float vCard;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 petalAt=vec4(dot(mid,mid)>0.?mid:transformed,1.);
      #ifdef USE_INSTANCING
        petalAt=instanceMatrix*petalAt;
      #endif
      vPet=(modelMatrix*petalAt).xyz;
      vCard=fract(sin(float(gl_VertexID/4)*12.9898)*43758.5453);`);
    sh.fragmentShader=`uniform vec4 seen[${SLOTS}]; uniform float wide[${SLOTS}]; flat varying vec3 vPet; flat varying float vCard;\n`+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(vPet.y>${W.above.toFixed(2)}) for(int i=0;i<${SLOTS};i++){
        if(seen[i].w<.01) continue;
        vec3 to=seen[i].xyz+vec3(0.,.95*wide[i],0.)-cameraPosition; float len=length(to); to/=len;
        vec3 from=vPet-cameraPosition; float along=dot(from,to);
        if(along>len-.6) continue;                                  // behind them: leave it alone
        float miss=length(from-to*along)*len/max(1.,along)/wide[i]; // how far off the line, measured where they stand
        miss+=(fract(vCard*37.)-.5)*${W.ragged.toFixed(2)};                 // whole petals at uneven distances: a petal edge, not a cut circle
        // crowns are many petals deep, so the rim has to thin out fast before you can see through it
        if(vCard<seen[i].w*1.02*pow(1.-smoothstep(${W.clear.toFixed(2)},${W.rim.toFixed(2)},miss),.5)) discard;
      }`);
  };
}
// Who gets a window: the hero, the friend, the event under way, and enemies that are fighting (never the ones still
// minding their own business: finding them is half the fun). Windows open and close softly.
const guests=Array(SLOTS).fill(null);
// DEMO FIXES (the owner: see-through is for big trees that hide him, nothing else): does the crown of a tree really stand between the camera
// and this person? A crown is a flat ball. Bushes never open. `open` = it is open already: then a little further out still counts, so it can't flicker
const eye=new T.Vector3();
function hidden(at,live,camera,open){
  if(NEW.demo&&highAt(at.x,at.z)>1)return false;   // on Lookout Hill every tree stands beside or below the way
  eye.copy(camera.position);const y=(at.y||0)+.95,dx=at.x-eye.x,dy=y-eye.y,dz=at.z-eye.z;
  for(const {group} of live.values())for(const m of group.children){if(!m.userData.tree)continue;
    for(const mat of m.userData.list){const e=mat.elements,s=Math.hypot(e[0],e[1],e[2]),cx=e[12]-eye.x,cz=e[14]-eye.z;
      if(Math.abs(e[12]-at.x)>9||Math.abs(e[14]-at.z)>12)continue;
      const r=1/(CROWN.wide*s+(open?.9:.35)),q=1/(CROWN.tall*s+(open?.7:.25)),ax=dx*r,ay=dy*q,az=dz*r,bx=cx*r,by=(CROWN.up*s-eye.y)*q,bz=cz*r;
      const k=Math.min(1,Math.max(0,(ax*bx+ay*by+az*bz)/(ax*ax+ay*ay+az*az)));   // the nearest point of the line to the middle of the crown
      if((ax*k-bx)**2+(ay*k-by)**2+(az*k-bz)**2<1)return true;}}
  return false;
}
function watch(player,enemies,ray,dt,live,camera){
  const put=(i,at,size=1)=>{
    const v=seen.value[i],goal=at&&(!NEW.demoFix||hidden(at,live,camera,v.w>.5))?1:0;
    if(at){v.x=at.x;v.y=at.y||0;v.z=at.z;wide.value[i]=size;}
    v.w+=Math.sign(goal-v.w)*Math.min(Math.abs(goal-v.w),dt/W.ease);
  };
  put(0,player.position);
  put(1,coop.on&&Number.isFinite(coop.friend?.x)?coop.friend:null);
  put(2,ray?{x:ray.x,y:1,z:ray.z}:null,1.3);
  const p=player.position,near=e=>!e.dead&&!e.calm&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<W.enemies*(e.size>1.6?1.7:1);
  const wanted=[...onlookers.filter(near),...(enemies||[]).filter(near)].sort((a,b)=>a.g.position.distanceToSquared(p)-b.g.position.distanceToSquared(p)).slice(0,SLOTS-3);
  for(let i=3;i<SLOTS;i++){
    const e=guests[i];
    if(e&&!wanted.includes(e)){put(i,null);if(seen.value[i].w<=0)guests[i]=null;}
  }
  for(const e of wanted){
    let i=guests.indexOf(e);
    if(i<0){i=guests.findIndex((g,k)=>k>2&&!g);if(i<0)continue;guests[i]=e;}
    put(i,e.g.position,e.boss||e.size>1.6?W.boss:1);
  }
}

// Project onto the hero's depth plane. This follows the actual view even when the
// camera pulls back over the crown or lags behind a dash. Keep the floor intact.
export function sightline(player,petals){
  if(NEW.petalWindow)crownWindow(petals);
  const solid=NEW.petalWindow?1.35:2.05;   // smaller = a wider cut through trunks and stones
  const cut=shader=>{
    shader.uniforms.traveller={value:player.position};
    shader.vertexShader='varying vec4 valeOffset; uniform vec3 traveller;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`#include <project_vertex>
      vec3 hero=(viewMatrix*vec4(traveller+vec3(0.,.93,0.),1.)).xyz;
      valeOffset=vec4(mvPosition.xy*hero.z/min(-.01,mvPosition.z)-hero.xy,
        (modelMatrix*vec4(transformed,1.)).y,mvPosition.z-hero.z);
      #ifdef USE_INSTANCING
        valeOffset.z=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y;
      #endif`);
    shader.fragmentShader='varying vec4 valeOffset;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      float edge=length(valeOffset.xy*vec2(.85,1.));
      #ifndef USE_MAP
        edge*=${solid.toFixed(2)};
      #endif
      if(valeOffset.z>1.08 && valeOffset.w>-.42 && edge<4.4){
        float stipple=fract(dot(floor(gl_FragCoord.xy),vec2(.61,.37)));
        if(edge<2.15 || ${NEW.petalWindow?'edge<2.9':'stipple>smoothstep(2.15,4.4,edge)'}) discard;
      }`);
  };
  (NEW.demoFix?bark:finish).onBeforeCompile=cut;   // DEMO FIXES (the owner): see-through is for trees, nothing else
  if(!NEW.petalWindow)petals.onBeforeCompile=cut;
}

const frustum=new T.Frustum(),proj=new T.Matrix4(),sphere=new T.Sphere();
// Each tile has one permanent placement list. Compact visible instances into the GPU
// buffer only when the camera moves. Bounds are per tree/tuft, not per 32m patch.
export function clipping(live,player,enemies){
  let then=performance.now();
  const size=new T.Vector3(),last=new T.Matrix4(),short=new T.Matrix4();
  return function cull(camera,ray){
    if(NEW.petalWindow){
      const now=performance.now();watch(player,enemies,ray,Math.min(.1,(now-then)/1000),live,camera);then=now;
      ray=null;   // no tree moves any more
    }
    camera.updateMatrixWorld();
    proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const changed=!last.equals(proj);last.copy(proj);frustum.setFromProjectionMatrix(proj);
    for(const {group} of live.values()){
      if(!changed&&!ray&&!group.userData.chase&&group.userData.clipped)continue;
      group.userData.clipped=true;group.userData.chase=!!ray;
      for(const m of group.children){
        if(!m.isInstancedMesh)continue;
        const {bounds,list}=m.userData;
        if(!frustum.intersectsSphere(bounds)){m.visible=false;continue;}
        let n=0;
        for(const mat of list){
          sphere.copy(m.geometry.boundingSphere).applyMatrix4(mat);
          if(!frustum.intersectsSphere(sphere))continue;
          if(m.userData.tree&&!NEW.petalWindow){
            const dx=mat.elements[12]-player.position.x,dz=mat.elements[14]-player.position.z;
            let d=Math.hypot(dx,dz-3.35);
            if(ray)d=Math.min(d,Math.hypot(mat.elements[12]-ray.x,mat.elements[14]-ray.z-2.5));
            if(d<8.6){
              // Lower the near canopy smoothly. Roots and collision stay in place.
              const f=.22+.78*T.MathUtils.smoothstep(d,3.3,8.6);
              short.copy(mat).scale(size.set(.26+.74*f,f,.26+.74*f));
              m.setMatrixAt(n++,short);continue;
            }
          }
          m.setMatrixAt(n++,mat);
        }
        m.count=n;m.visible=n>0;
        if(n)m.instanceMatrix.needsUpdate=true;
      }
    }
  };
}
