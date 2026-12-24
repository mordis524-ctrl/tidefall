// DEMO: the paint of the cave. No lamp of the scene reaches it: the light of every glow in there is worked out once, corner by corner
// (bake), and the hero carries a small warm light of his own. So a hundred glows cost nothing, and no program is ever built twice.
import * as T from 'three';
import {threeSided} from './rockPaint.js';
export const hero={at:{value:new T.Vector3()},light:{value:1}};
export function deepPaint(o={},rock=false){   // rock = wears the painted rock (rockPaint.js)
  const m=new T.MeshBasicMaterial({vertexColors:true,...o});
  m.customProgramCacheKey=()=>rock?'deepRock':'deep';
  m.onBeforeCompile=sh=>{
    if(rock)threeSided(sh);
    sh.uniforms.heroAt=hero.at;sh.uniforms.heroLight=hero.light;
    sh.vertexShader='attribute vec3 lit;varying vec3 vLit,vSpot,vFace;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vLit=lit;vFace=normal;vec4 spotAt=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        spotAt=instanceMatrix*spotAt;
      #endif
      vSpot=(modelMatrix*spotAt).xyz;`);
    sh.fragmentShader='uniform vec3 heroAt;uniform float heroLight;varying vec3 vLit,vSpot,vFace;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 facet=normalize(vFace),way=heroAt+vec3(0.,1.7,0.)-vSpot;float far=length(way);
      float near=heroLight*exp(-far*far/34.)*(.3+.7*max(0.,dot(facet,way/far)));
      outgoingLight*=vLit+vec3(1.12,.86,.56)*near;
      #include <opaque_fragment>`);
  };
  return m;
}
// lights: [x,y,z,'#color',radius,strength]   dim(x,y,z,color) writes the light that is everywhere. Colors above 1 glow by themselves.
export function bake(geo,lights,dim,shade=null){   // shade(x,y,z) 0..1 = how much of all that light arrives
  if(!geo.attributes.normal)geo.computeVertexNormals();
  const P=geo.attributes.position,N=geo.attributes.normal,C=geo.attributes.color,out=new Float32Array(P.count*3),L=lights.map(l=>({x:l[0],y:l[1],z:l[2],c:new T.Color(l[3]),r:l[4],k:l[5]??1})),c=new T.Color();
  for(let i=0;i<P.count;i++){
    const x=P.getX(i),y=P.getY(i),z=P.getZ(i);
    if(C&&Math.max(C.getX(i),C.getY(i),C.getZ(i))>1.02){out.set([.42,.42,.42],i*3);continue;}   // not brighter than its own color can take
    dim(x,y,z,c);
    for(const l of L){const dx=l.x-x,dy=l.y-y,dz=l.z-z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>l.r)continue;const q=1-d/l.r,n=Math.max(0,.3+.7*(N.getX(i)*dx+N.getY(i)*dy+N.getZ(i)*dz)/(d||1)),k=q*q*n*l.k;c.r+=l.c.r*k;c.g+=l.c.g*k;c.b+=l.c.b*k;}
    if(shade)c.multiplyScalar(shade(x,y,z));out.set([c.r,c.g,c.b],i*3);
  }
  geo.setAttribute('lit',new T.BufferAttribute(out,3));
  if(!C){const w=new Float32Array(P.count*3).fill(1);geo.setAttribute('color',new T.BufferAttribute(w,3));}
  return geo;
}
