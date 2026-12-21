import * as T from 'three';
import {finish} from './carve.js';

// Small dithered window between the camera and the hero. No transparent object sorting.
export function sightline(player,petals){
  petals.onBeforeCompile=finish.onBeforeCompile=shader=>{
    shader.uniforms.traveller={value:player.position};
    shader.vertexShader='varying vec3 valeOffset; uniform vec3 traveller;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`#include <project_vertex>
      vec4 vpos=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        vpos=instanceMatrix*vpos;
      #endif
      valeOffset=(modelMatrix*vpos).xyz-traveller;`);
    shader.fragmentShader='varying vec3 valeOffset;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      vec3 v=valeOffset;
      float d=length(vec2(v.x,(v.z-.81*(v.y-.9))*.78));
      if(v.y>1.15 && d<1.75 && fract(dot(floor(gl_FragCoord.xy),vec2(.61,.37)))>.14+smoothstep(1.1,1.75,d)) discard;`);
  };
}

const frustum=new T.Frustum(),proj=new T.Matrix4(),sphere=new T.Sphere();
// Each tile has one permanent placement list. Compact visible instances into the GPU
// buffer only when the camera moves. Bounds are per tree/tuft, not per 32m patch.
export function clipping(live,player){
  const last=new T.Matrix4(),short=new T.Matrix4();
  return function cull(camera){
    camera.updateMatrixWorld();
    proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const changed=!last.equals(proj);last.copy(proj);frustum.setFromProjectionMatrix(proj);
    for(const {group} of live.values()){
      if(!changed&&group.userData.clipped)continue;
      group.userData.clipped=true;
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
            const d=Math.hypot(dx,dz-3.35);
            if(d<6.4){
              // Lower the near canopy smoothly. Roots and collision stay in place.
              const f=.64+.36*T.MathUtils.smoothstep(d,3.45,6.4);
              short.copy(mat);short.elements[5]*=f;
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
