// WEAPONS WITH SOMETHING ALIVE ON THEM (`alive` in NEW_ARMS, js/data/newLooks.js): ChatGPT's effects for its swords (branch chat/tidefall-armory).
// Each copy in a hand gets paint of its own; the Bag and the cards keep the still one. It runs by itself while the sword is drawn, nothing has to call it.
import * as T from 'three';

// Second Pulse: the heart beats twice, a red wave runs up the arteries, the steel ribs breathe
function pulse(root) {
  const at = n => root.getObjectByName(n), heart = at('Heart'), left = at('GillsL'), right = at('GillsR'), veins = at('Arteries'); if (!heart || !left || !right || !veins) return;
  const wave = { value: 0 }, blood = veins.material = veins.material.clone(), muscle = heart.material = heart.material.clone();
  blood.customProgramCacheKey = () => 'pulse1';
  blood.onBeforeCompile = s => {
    s.uniforms.beat = wave; s.vertexShader = 'varying float height;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nheight=position.y;');
    s.fragmentShader = 'varying float height; uniform float beat;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float d=height+.065-beat; totalEmissiveRadiance*=.40+3.1*exp(-490.*d*d)+.75*exp(-1600.*(d+.098)*(d+.098));`);
  };
  let last = null, t = 0, breath = 0; const bump = (a, b) => Math.exp(-(((t - a) / b) ** 2));
  veins.onBeforeRender = () => {
    const now = performance.now() / 1000, dt = last === null ? 0 : Math.min(.1, now - last); if (last !== null && dt < .0005) return; last = now; breath += dt; t = (t + dt) % .93;
    const k = bump(.13, .056) + .58 * bump(.297, .066); heart.scale.set(1 + .145 * k, 1 + .10 * k, 1 + .18 * k); muscle.emissiveIntensity = .64 + .98 * k; wave.value = (t - .13) * .98;
    left.scale.x = right.scale.x = .96 + .09 * Math.cos(3.378 * breath) - .12 * k;
  };
}
// Hook: a dark, aged flat next to a bright ground edge
function hone(root) {
  const blade = root.getObjectByName('Frame'); if (!blade) return; const steel = blade.material = blade.material.clone();
  steel.customProgramCacheKey = () => 'hook-grind';
  steel.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float polish=smoothstep(.012,.125,totalEmissiveRadiance.b), flash=1.-abs(dot(normal,normalize(vViewPosition)));
      vec3 aged=outgoingLight/(1.+outgoingLight*7.4); outgoingLight=mix(aged,outgoingLight+vec3(.16,.18,.21)*flash,polish);
      #include <opaque_fragment>`); };
}
const LIFE = { pulse, hone };
export const awaken = (kind, root) => LIFE[kind]?.(root);
