// THE LIGHT IN THE TOLLKEEPER'S CRACK. The model's glow map says where: red = the crack, green = the seams of his armor, blue = the
// bronze beside the crack. Low tide: dim. Before he strikes his bell it always climbs to a blaze. Every phase leaves it a little brighter.
//   dressToll(material, def)   once, when the model is loaded (js/models.js)      tollSkin   what the fight and the scenes turn up and down
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { TOLL_LOOK } from '../data/tollkeeper.js';

const C = TOLL_LOOK.crack, V = a => new THREE.Vector3(...a);
const U = { tollMap: { value: null }, tollCrack: { value: .3 }, tollSeam: { value: .4 }, tollCore: { value: V(C.core) }, tollLight: { value: V(C.light) }, tollRim: { value: V(C.seam) } };
export function dressToll(m, def) {
  if (!U.tollMap.value) { const t = new THREE.TextureLoader().load(def.glowMap); t.flipY = false; t.colorSpace = THREE.NoColorSpace; U.tollMap.value = t; }
  m.customProgramCacheKey = () => 'tollkeeper';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.fragmentShader = 'uniform sampler2D tollMap; uniform float tollCrack,tollSeam; uniform vec3 tollCore,tollLight,tollRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 tg=texture2D(tollMap,vMapUv).rgb; float tc=min(tollCrack,1.35);
    outgoingLight=mix(outgoingLight,mix(tollLight*.30,tollCore,clamp(tc,0.,1.))*(.35+.75*tc),smoothstep(.12,.6,tg.r)); outgoingLight+=tollLight*tg.b*tc*.42; outgoingLight=mix(outgoingLight,tollRim*(.35+.95*tollSeam),smoothstep(.15,.7,tg.g)*.85);
    #include <opaque_fragment>`); };
}
function control() {
  let base = .26, t = 0, up = null, flash = null, ringing = 0, forced = null;
  return {
    wound(n) { base = [.26, .40, .56][n - 1] || .26; }, charge(seconds) { up = { t: 0, for: seconds }; }, flare(k, seconds) { flash = { t: 0, for: seconds, k }; },
    ring(seconds = 1.1) { up = null; flash = null; ringing = Math.max(ringing, seconds); }, force(v) { forced = v; },   // the scenes hold the light themselves (null = give it back)
    get level() { return U.tollCrack.value; },
    clear() { up = flash = null; ringing = 0; }, 
    update(dt) {
      t += dt; let v = base + .05 * Math.sin(t * 2.1); if (up) { up.t += dt; const k = Math.min(1, up.t / up.for); v += (1.3 - base) * k * k; if (up.t > up.for + .25) up = null; }
      if (flash) { flash.t += dt; const k = flash.t / flash.for; v += flash.k * (k < 1 ? k * k : Math.max(0, 1 - (k - 1) * 4)); if (k > 1.3) flash = null; }
      if (ringing > 0) { ringing -= dt; v = Math.max(v, base + (1.3 - base) * Math.min(1, ringing * 1.6) * (graphics.reduceFlash ? .7 : .86 + .14 * Math.sin(t * 38))); }
      if (forced !== null) v = forced; U.tollCrack.value = v; U.tollSeam.value = forced === null ? .30 + .55 * Math.min(1, v) : v * .85;
    },
  };
}
export const tollSkin = control();   // there is one Tollkeeper at a time
