import * as T from 'three';
import {finish} from './carve.js';

// Project onto the hero's depth plane. This follows the actual view even when the
// camera pulls back over the crown or lags behind a dash. Keep the floor intact.
export function sightline(player,petals){
  petals.onBeforeCompile=finish.onBeforeCompile=shader=>{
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
        edge*=2.05;
      #endif
      if(valeOffset.z>1.08 && valeOffset.w>-.42 && edge<4.4){
        float stipple=fract(dot(floor(gl_FragCoord.xy),vec2(.61,.37)));
        if(edge<2.15 || stipple>smoothstep(2.15,4.4,edge)) discard;
      }`);
  };
}

const frustum=new T.Frustum(),proj=new T.Matrix4(),sphere=new T.Sphere();
// Each tile has one permanent placement list. Compact visible instances into the GPU
// buffer only when the camera moves. Bounds are per tree/tuft, not per 32m patch.
export function clipping(live,player){
  const size=new T.Vector3(),last=new T.Matrix4(),short=new T.Matrix4();
  return function cull(camera,ray){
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
          if(m.userData.tree){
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
