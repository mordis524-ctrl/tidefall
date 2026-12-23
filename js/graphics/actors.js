// GRAPHICS: add the edge light after enemy glow or wardrobe dye. Keep the existing
// skinned outline. Disable this extra light during the isolated hero close-ups.
import { Color } from 'three';
const seen=new WeakSet();
const light={value:new Color()}, strength={value:0};
export function actorLight(look,playing) {
  strength.value=playing && look ? look.actor.intensity : 0;
  if (look) light.value.set(look.actor.glow);
}
export function actorMaterial(m) {
  if(!m || seen.has(m) || !(m.isMeshToonMaterial || m.isMeshStandardMaterial)) return;
  seen.add(m);
  const previous=m.onBeforeCompile, key=m.customProgramCacheKey(), edge=(m.userData.edge??1).toFixed(2);   // userData.edge = less of this light for a body whose flat plates would smear it (js/models.js `edge`)
  m.customProgramCacheKey=()=>key+'-actor'+edge;
  m.onBeforeCompile=(sh,r)=>{
    previous.call(m,sh,r);
    Object.assign(sh.uniforms,{actorRim:light,actorPower:strength});
    sh.fragmentShader='uniform vec3 actorRim; uniform float actorPower;\n'+sh.fragmentShader
      .replace('#include <opaque_fragment>',`
        float edgeLight=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.45);
        outgoingLight+=actorPower*(actorRim*edgeLight*${edge}*(.7+.3*normal.y)+.38*diffuseColor.rgb);
        #include <opaque_fragment>`);
  };
}
