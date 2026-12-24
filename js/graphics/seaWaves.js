// SPEED: the sea of the coast zones moves on the graphics card. It used to be worked out here for 12,321 points in every
// frame (half of all the game's own work in the Drowned Keep) and then sent to the card again. Same waves, same picture.
// The slopes are added up the way three.js did it for this grid (the six triangles around a point), so the light on it is the same too.
export const seaTime = { value: 0 };
export function rollingSea(material, stepX, stepZ) {
  material.onBeforeCompile = sh => {
    sh.uniforms.seaTime = seaTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform float seaTime;
float seaWave(vec2 p){return .12*sin(p.x*.16+seaTime*1.1)+.09*sin(p.y*.22+seaTime*1.4+p.x*.05);}`)
      .replace('#include <beginnormal_vertex>', `
vec2 seaD=vec2(${stepX.toFixed(6)},${stepZ.toFixed(6)}),seaP=position.xz;
float sE=seaWave(seaP+vec2(seaD.x,0.)),sW=seaWave(seaP-vec2(seaD.x,0.)),sS=seaWave(seaP+vec2(0.,seaD.y)),sN=seaWave(seaP-vec2(0.,seaD.y)),sNE=seaWave(seaP+vec2(seaD.x,-seaD.y)),sSW=seaWave(seaP+vec2(-seaD.x,seaD.y));
vec3 objectNormal=normalize(vec3(-(2.*sE-2.*sW+sNE-sN+sS-sSW)/(6.*seaD.x),1.,-(2.*sS-2.*sN+sE-sNE+sSW-sW)/(6.*seaD.y)));`)
      .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,seaWave(position.xz),position.z);');
  };
  material.customProgramCacheKey = () => 'rollingSea' + stepX + stepZ;
  return material;
}
