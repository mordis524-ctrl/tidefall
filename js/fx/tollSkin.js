// THE LIGHT IN THE TOLLKEEPER'S CRACK. The model's glow map says where: red = the crack, green = the seams of his armor, blue = the
// bronze beside the crack. Low tide: dim. Before he strikes his bell it always climbs to a blaze. Every phase leaves it a little brighter.
//   dressToll(material, def)   once, when the model is loaded (js/models.js)      tollSkin   what the fight and the scenes turn up and down
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { TOLL_LOOK } from '../data/tollkeeper.js';

const C = TOLL_LOOK.crack, V = a => new THREE.Vector3(...a);
const U = { tollWound: { value: 0 }, tollTime: { value: 0 }, tollMap: { value: null }, tollCrack: { value: .3 }, tollSeam: { value: .4 }, tollCore: { value: V(C.core) }, tollLight: { value: V(C.light) }, tollRim: { value: V(C.seam) } };
export function dressToll(m, def) {
  if (!U.tollMap.value) { const t = new THREE.TextureLoader().load(def.glowMap); t.flipY = false; t.colorSpace = THREE.NoColorSpace; U.tollMap.value = t; }
  m.customProgramCacheKey = () => 'tollkeeper';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'varying float vInside,vBell;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    // the inside of the bell: his bell bones (numbers 4 and 5), and the surface looks toward the middle
    vBell=(skinIndex.x>3.5&&skinIndex.x<5.5)?1.:0.; vInside=dot(normal.xz,position.xz)<0.?vBell:0.;`);
    sh.fragmentShader = 'varying float vInside,vBell; uniform sampler2D tollMap; uniform float tollCrack,tollSeam,tollWound,tollTime; uniform vec3 tollCore,tollLight,tollRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 tg=texture2D(tollMap,vMapUv).rgb; float tc=min(tollCrack,1.35);
    // the wound (0, .66, 1 in the three phases): the crack eats its way into the bronze beside it in splinters
    float tn=fract(sin(dot(floor(vMapUv*340.),vec2(41.3,289.1)))*43758.5), tw=smoothstep(.62-.34*tollWound,.70-.30*tollWound,tg.b+.16*(tn-.5))*tollWound; tg.r=max(tg.r,tw);
    outgoingLight=mix(outgoingLight,mix(tollLight*.30,tollCore,clamp(tc,0.,1.))*(.35+.75*tc),smoothstep(.12,.6,tg.r)); outgoingLight+=tollLight*tg.b*tc*.42; outgoingLight=mix(outgoingLight,tollRim*(.35+.95*tollSeam),smoothstep(.15,.7,tg.g)*.85);
    // with the bell open one looks into the light that lives in it
    outgoingLight=mix(outgoingLight,mix(tollLight*.22,mix(tollLight,tollCore,.22)*.95,clamp(tc,0.,1.)),smoothstep(.3,.8,gl_FrontFacing?vInside:vBell)*smoothstep(0.,.5,tollWound));
    // he is soaked: sea light along every edge, and bands of water that run down him
    float te=pow(1.-clamp(abs(normal.z),0.,1.),2.2), tb=smoothstep(.55,.95,sin(vViewPosition.y*5.+tollTime*5.+vViewPosition.x*2.6+sin(vViewPosition.x*9.)));
    outgoingLight+=tollLight*tollWound*(te*(.30+.45*tb)+tb*.07*(1.-tg.b));
    #include <opaque_fragment>`); };
}
// his club: the sea green in its carving lights up with the wound
const CLUB = { tollWound: U.tollWound, tollCrack: U.tollCrack, tollLight: U.tollLight, tollCore: U.tollCore };
export function dressClub(m) {
  if (m.userData.toll) return; m.userData.toll = true; m.customProgramCacheKey = () => 'tollclub';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, CLUB); sh.fragmentShader = 'uniform float tollWound,tollCrack; uniform vec3 tollLight,tollCore;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
    float cg=smoothstep(.01,.10,diffuseColor.g-diffuseColor.r*1.02), ce=pow(1.-clamp(abs(normal.z),0.,1.),2.); outgoingLight=mix(outgoingLight,mix(tollLight,tollCore,.12)*(.72+.25*tollCrack),cg*clamp(tollWound*1.1,0.,1.)*.95); outgoingLight+=tollLight*ce*tollWound*.35;
    #include <opaque_fragment>`); };
}
function control() {
  let wound = 0, woundTo = 0, base = .26, t = 0, up = null, flash = null, ringing = 0, forced = null;
  return {
    wound(n) { base = [.26, .55, .85][n - 1] || .26; woundTo = [0, .66, 1][n - 1] || 0; if (!woundTo) wound = 0; }, get open() { return wound; }, charge(seconds) { up = { t: 0, for: seconds }; }, flare(k, seconds) { flash = { t: 0, for: seconds, k }; },
    ring(seconds = 1.1) { up = null; flash = null; ringing = Math.max(ringing, seconds); }, force(v) { forced = v; },   // the scenes hold the light themselves (null = give it back)
    get level() { return U.tollCrack.value; },
    clear(keep) { up = flash = null; ringing = 0; if (!keep) { wound = woundTo = 0; U.tollWound.value = 0; } }, 
    update(dt) {
      t += dt; wound += Math.sign(woundTo - wound) * Math.min(Math.abs(woundTo - wound), dt * .9); U.tollWound.value = wound; U.tollTime.value = t; let v = base + .05 * Math.sin(t * 2.1); if (up) { up.t += dt; const k = Math.min(1, up.t / up.for); v += (1.3 - base) * k * k; if (up.t > up.for + .25) up = null; }
      if (flash) { flash.t += dt; const k = flash.t / flash.for; v += flash.k * (k < 1 ? k * k : Math.max(0, 1 - (k - 1) * 4)); if (k > 1.3) flash = null; }
      if (ringing > 0) { ringing -= dt; v = Math.max(v, base + (1.3 - base) * Math.min(1, ringing * 1.6) * (graphics.reduceFlash ? .7 : .86 + .14 * Math.sin(t * 38))); }
      if (forced !== null) v = forced; U.tollCrack.value = v; U.tollSeam.value = forced === null ? .30 + .55 * Math.min(1, v) : v * .85;
    },
  };
}
export const tollSkin = control();   // there is one Tollkeeper at a time
