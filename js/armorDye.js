// ARMOR DYES: one Meshy armor outfit becomes several looks without new models.
// The shader sorts every texture pixel into metal (grey), cloth (blue) or other (skin, hair, leather) and
// repaints metal and cloth with the dye's colors, keeping the painted light and shade. Metal also gets a
// soft shine that follows the light, stronger for fancier dyes. Skin, hair and leather are left alone.
import * as THREE from 'three';

// metal / cloth = new colors, glove = leather color of the hero's gloved hands (js/outfitGraft.js), shine = 0..1 extra highlight on metal, glow = faint self-light on metal
export const DYES = {
  iron: { name: 'Iron', metal: '#c9d2dc', cloth: '#2f5fb8', glove: '#5a3b26', shine: .25, glow: 0 },
  gold: { name: 'Gilded', metal: '#d99a1e', cloth: '#b8263a', glove: '#6e2230', shine: .55, glow: .08 },
  dark: { name: 'Shadow', metal: '#353048', cloth: '#2a1840', glove: '#2b2233', shine: .45, glow: .1 },
};

const cache = new Map();
export function dyeMaterial(mat, dyeId) {
  const dye = DYES[dyeId]; if (!dye) return mat;
  const key = mat.uuid + dyeId; if (cache.has(key)) return cache.get(key);
  const m = mat.clone();
  const metal = new THREE.Color(dye.metal), cloth = new THREE.Color(dye.cloth);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uMetal: { value: metal }, uCloth: { value: cloth }, uShine: { value: dye.shine }, uGlow: { value: dye.glow } });
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uMetal; uniform vec3 uCloth; uniform float uShine; uniform float uGlow;\nfloat dyeMetal = 0.;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(.299, .587, .114));
        float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); float sat = (mx - mn) / max(mx, .001);
        float isCloth = smoothstep(.04, .12, c.b - max(c.r, c.g)) * smoothstep(.12, .3, sat);
        float isMetal = (1. - smoothstep(.1, .22, sat)) * smoothstep(.12, .3, lum) * (1. - isCloth);
        vec3 shade = vec3(clamp(pow(lum / .5, 1.3), .15, 1.6));   // keeps dark creases so the plates read
        c = mix(c, uCloth * clamp(lum / .25, .25, 2.), isCloth);
        c = mix(c, uMetal * shade, isMetal);
        dyeMetal = isMetal; diffuseColor.rgb = c; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb * (.35 + uGlow * 3.), dyeMetal);`)
      .replace('#include <opaque_fragment>', `
      { vec3 V = normalize(vViewPosition); float rim = pow(1. - abs(dot(normalize(normal), V)), 3.);
        outgoingLight += dyeMetal * uShine * (rim * .8 + .15) * uMetal; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'dye' + dyeId;
  cache.set(key, m); return m;
}
