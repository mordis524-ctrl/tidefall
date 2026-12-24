// IN A CROWD YOU STILL SEE YOUR HERO: where enemies stand in front of him, his shape shines through them in sea glass colors.
// Drawn only while it is needed (js/game/statusLooks.js decides), one draw for each part of his body.
//   const shine = createShine([r, g, b]);   shine.show(body, 0 to 1)
import * as T from 'three';

export function createShine(color) {
  const a = { value: 0 }, paint = new T.MeshBasicMaterial({ color: new T.Color(...color), transparent: true, depthWrite: false, toneMapped: false, depthFunc: T.GreaterDepth });
  paint.onBeforeCompile = sh => {
    sh.uniforms.shA = a;
    // a step nearer to the camera than he is, so his own back never shines through his own front
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 shN,shV;').replace('#include <project_vertex>', `#include <project_vertex>
      shN=normalize(normalMatrix*objectNormal);shV=normalize(-mvPosition.xyz);vec4 shP=projectionMatrix*vec4(mvPosition.xyz+shV*.36,1.);gl_Position.z=shP.z/shP.w*gl_Position.w;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 shN,shV;uniform float shA;')
      .replace('#include <opaque_fragment>', 'float shE=pow(1.-abs(dot(normalize(shN),normalize(shV))),1.4);outgoingLight=mix(outgoingLight*vec3(.3,.42,.62),outgoingLight+vec3(.45,.2,.2),smoothstep(.12,.6,shE));diffuseColor.a=shA*(.8+.2*shE);\n#include <opaque_fragment>');
  };
  paint.customProgramCacheKey = () => 'shineThrough';
  let body = null, parts = [];
  function drop() { for (const o of parts) o.removeFromParent(); parts = []; body = null; }
  return {
    show(b, k) {
      a.value = k; if (b !== body || parts.some(o => !o.parent)) { drop(); if (!b || k <= .02) return; body = b; const list = []; b.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol && !o.userData.wfx) list.push(o); });
        for (const m of list) { const ud = m.userData; m.userData = {}; const o = m.clone(false); m.userData = ud; o.material = paint; o.userData = { ol: true, shine: true }; o.castShadow = o.receiveShadow = false; o.renderOrder = 8; o.frustumCulled = false; o.raycast = () => {}; o.bind(m.skeleton, m.bindMatrix); m.parent.add(o); parts.push(o); } }
      for (const o of parts) o.visible = k > .02;
    },
    get parts() { return parts.length; }, get on() { return parts.some(o => o.visible); },
  };
}
