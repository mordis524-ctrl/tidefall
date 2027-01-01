// Clear glass: nearly empty when one looks straight through, thick and bright where it turns away, and its reflections stay strong.
// Works on any MeshStandardMaterial from a .glb. Glassmaw's big crystals use it (material "Clear glass"), the treasures sit inside them.
export function clearGlass(m, { rim = .5, shine = 1.3, env = 1.6 } = {}) {
  m.transparent = true; m.depthWrite = false; m.forceSinglePass = false; m.envMapIntensity = env;   // far side first, then the near side
  const u = m.userData.glass = { rimUp: { value: rim }, shineUp: { value: shine } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimUp, shineUp;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  float away = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4);
  diffuseColor.a = clamp(diffuseColor.a + away * rimUp, 0., .96); totalEmissiveRadiance += diffuseColor.rgb * away * .22;`)
      .replace('#include <opaque_fragment>', 'diffuseColor.a = clamp(diffuseColor.a + dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(.3333)) * shineUp, 0., 1.);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'clearGlass'; m.needsUpdate = true; return m;
}
