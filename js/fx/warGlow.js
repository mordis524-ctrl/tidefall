// The gold edge around a hero while War Cry lasts: the hero's own ink line turns gold and a little wider.
// No extra drawing: the line that is there anyway changes its paint. show(false) puts the ink back.
import * as T from 'three';
import { OL_GLSL, OL_WIDTH, skinOlMat } from '../core.js';

let mat = null;
export function goldLine({ edge, width }) {
  if (mat) { mat.color.setRGB(...edge); return mat; }
  mat = new T.MeshBasicMaterial({ color: new T.Color(...edge), side: T.BackSide, toneMapped: false });
  mat.onBeforeCompile = sh => {
    sh.uniforms.olW = { get value() { return OL_WIDTH.value * width; } };
    // pushed back a little, so only the outer edge glows and not every fold inside
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float olW;')
      .replace('#include <project_vertex>', OL_GLSL + '\n  vec4 olB=projectionMatrix*vec4(mvPosition.xyz-vec3(0.,0.,.25),1.); gl_Position.z=olB.z/olB.w*gl_Position.w;');
  };
  mat.customProgramCacheKey = () => 'warEdge';
  return mat;
}
export function createWarGlow(look) {
  let lines = [], body = null, on = false;
  function show(want) {
    if (!want) { for (const o of lines) if (o.material === mat) o.material = skinOlMat; lines = []; on = false; return; }
    const gold = goldLine(look); lines = []; body?.traverse(o => { if (o.userData.ol && o.material === skinOlMat) { o.material = gold; lines.push(o); } }); on = true;
  }
  return { get on() { return on; }, show, update(b, want) { if (b !== body) { show(false); body = b; } if (want !== on) show(want); } };
}
