// GRAPHICS: add the edge light after enemy glow or wardrobe dye. Keep the existing
// skinned outline. Disable this extra light during the isolated hero close-ups.
import { Color, Vector3, Vector4 } from 'three';
import { HERO_MARK } from '../data/heroMark.js';
const seen=new WeakSet();
const light={value:new Color()}, strength={value:0};
// HERO MARK: in a pile the enemies right around the hero step back a little (darker, cooler) and he gets a light of his own.
// xyz = the middle of him in the camera's space, w = how much (js/game/heroMark.js). Costs no drawing: it is in the paint everybody wears.
export const crowd={value:new Vector4(0,0,0,0)}, heroLift={value:0};
const coolDown={value:new Vector3(...HERO_MARK.dim.tint)};
export function actorLight(look,playing) {
  strength.value=playing && look ? look.actor.intensity : 0;
  if (look) light.value.set(look.actor.glow);
}
// who: 'hero' (and the friend) = gets the light, 'boss' = left alone, anybody else steps back
export function actorMaterial(m,who='') {
  if(!m || seen.has(m) || !(m.isMeshToonMaterial || m.isMeshStandardMaterial)) return;
  seen.add(m);
  const previous=m.onBeforeCompile, key=m.customProgramCacheKey(), edge=(m.userData.edge??1).toFixed(2), calm=!!m.userData.calm;   // calm = none of it (CAST LOOK)
    // userData.edge = less of this light for a body whose flat plates would smear it (js/models.js `edge`)
  m.customProgramCacheKey=()=>key+'-actor'+edge+who+(calm?'C':'');
  m.onBeforeCompile=(sh,r)=>{
    previous.call(m,sh,r);
    Object.assign(sh.uniforms,{actorRim:light,actorPower:strength,actorCrowd:crowd,actorLift:heroLift,actorCool:coolDown});
    sh.fragmentShader='uniform vec3 actorRim,actorCool; uniform float actorPower,actorLift; uniform vec4 actorCrowd;\n'+sh.fragmentShader
      .replace('#include <opaque_fragment>',`
        float edgeLight=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.45);
        outgoingLight+=${calm?'0.*':''}actorPower*(actorRim*edgeLight*${who==='hero'?'(1.-.75*actorLift)*':''}${edge}*(.7+.3*normal.y)+.38*diffuseColor.rgb);
        ${who==='boss'?'':who==='hero'?`if(actorLift>.01){float hl=max(.001,dot(outgoingLight,vec3(.2126,.7152,.0722))),up=mix(1.,clamp(pow(hl/.10,.16),.98,1.3),actorLift);
          outgoingLight=max(vec3(0.),mix(vec3(hl),outgoingLight,1.+.55*actorLift))*up;outgoingLight+=diffuseColor.rgb*actorLift*.55*(1.-smoothstep(.0,.13,hl));}   // color and contrast, and a little of his own paint where he is nearly black`
        :`if(actorCrowd.w>.01){float gone=actorCrowd.w*(1.-smoothstep(.6,${HERO_MARK.dim.reach.toFixed(2)},length((-vViewPosition-actorCrowd.xyz)*vec3(1.,1.,.6))));
          outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.2126,.7152,.0722))),gone*${HERO_MARK.dim.gray.toFixed(2)})*mix(vec3(1.),actorCool*${(1-HERO_MARK.dim.by).toFixed(2)},gone);}`}
        #include <opaque_fragment>`);
  };
}
