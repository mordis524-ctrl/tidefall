// THE LIGHT IN THE TOLLKEEPER'S CRACK. The model's glow map says where: red = the crack, green = the seams of his armor, blue = the
// bronze beside the crack. Low tide: dim. Before he strikes his bell it always climbs to a blaze. Every phase leaves it a little brighter.
//   dressToll(material, def)   once, when the model is loaded (js/models.js)      tollSkin   what the fight and the scenes turn up and down
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { TOLL_LOOK, TOLL_BITES } from '../data/tollkeeper.js';

// THE BROKEN BELL. The bell itself never bends: pieces of it are missing. BREAK gives how deep a spot (in the model's own space, before any
// bone moves it) lies inside a missing piece: over 0 = gone, just under 0 = the broken edge. Everything grows with tollWound (0, .66, 1).
//   the crack   cx = where its middle runs, hw = half its width, both by height; in phase 3 it climbs over the shoulder of the bell
//   two bites out of the rim: the first in phase 2 beside the crack, the second in phase 3 on the other side. Numbers: TOLL_BITES
const line = (pts, v) => pts.slice(1).reduce((s, [y, x], i) => `mix(${s},${x.toFixed(4)},clamp((${v}-${pts[i][0].toFixed(3)})/${(y - pts[i][0]).toFixed(3)},0.,1.))`, pts[0][1].toFixed(4));
const f3 = v => v.toFixed(3), bite = ([a, wide, tall, from, to]) => `k=smoothstep(${f3(from)},${f3(to)},tollWound); d=max(d,k*${f3(tall)}*(1.-abs(g-(${f3(a)})+.10*(tooth(p.y*31.+${f3(a)})-.5))/${f3(wide)})-(p.y-.552)+.018*(tooth(g*9.)-.5)-(1.-k)*.03);`;
const BREAK = `float tooth(float v){ return abs(fract(v)*2.-1.); }
  float tollBreak(vec3 p){ if(p.y>.93||tollWound<.01) return -1.; float g=atan(p.x,p.z), d=-1., k=tollWound;
    float cx=${line(TOLL_BITES.crack.map(([y, x]) => [y, x]), 'p.y')}, hw=${line(TOLL_BITES.crack.map(([y, , w]) => [y, w]), 'p.y')};
    if(p.z>0.) d=hw*(.55+.45*k)*smoothstep(0.,.4,k)+.022*smoothstep(.7,1.,k)*smoothstep(.90,.84,p.y)-abs(p.x-cx+.011*(tooth(p.y*17.+.2)-.5)+.006*(tooth(p.y*43.)-.5))-.004;
    ${TOLL_BITES.rim.map(bite).join('\n    ')} return d; }`;
const C = TOLL_LOOK.crack, V = a => new THREE.Vector3(...a);
const U = { tollWound: { value: 0 }, tollTime: { value: 0 }, tollMap: { value: null }, tollCrack: { value: .3 }, tollSeam: { value: .4 }, tollCore: { value: V(C.core) }, tollLight: { value: V(C.light) }, tollRim: { value: V(C.seam) } };
export function dressToll(m, def) {
  if (!U.tollMap.value) { const t = new THREE.TextureLoader().load(def.glowMap); t.flipY = false; t.colorSpace = THREE.NoColorSpace; U.tollMap.value = t; }
  m.customProgramCacheKey = () => 'tollkeeper';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'varying float vInside,vBell; varying vec3 vBind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    // the inside of the bell: his bell bones (numbers 4 and 5), and the surface looks toward the middle
    vBind=position; vBell=(skinIndex.x>3.5&&skinIndex.x<5.5)?1.:0.; vInside=(dot(normal.xz,position.xz)<0.&&position.y<.84)||(position.y<.625&&length(position.xz+vec2(0.,.025))<.15)?vBell:0.;`);
    sh.fragmentShader = 'varying float vInside,vBell; varying vec3 vBind; uniform sampler2D tollMap; uniform float tollCrack,tollSeam,tollWound,tollTime; uniform vec3 tollCore,tollLight,tollRim;\n' + BREAK + '\n' + sh.fragmentShader.replace('#include <map_fragment>', `float gone=vBell>.5?tollBreak(vBind):-1.; if(gone>0.) discard;
    // scraps of a neck stand inside the bell: with the bell open the light stands there instead (see heart in js/boss/tollWounds.js)
    if(tollWound>.05&&vBell>.5&&vBind.y<.665&&length(vBind.xz+vec2(0.,.025))<.128) discard;
    #include <map_fragment>`).replace('#include <opaque_fragment>', `
    vec3 tg=texture2D(tollMap,vMapUv).rgb; float tc=min(tollCrack,1.35);
    outgoingLight=mix(outgoingLight,mix(tollLight*.30,tollCore,clamp(tc,0.,1.))*(.35+.75*tc),smoothstep(.12,.6,tg.r)); outgoingLight+=tollLight*tg.b*tc*.42; outgoingLight=mix(outgoingLight,tollRim*(.35+.95*tollSeam),smoothstep(.15,.7,tg.g)*.85);
    // the broken edge: a dark line, bright raw bronze behind it, and sea light that spills over the metal around it
    float tw=smoothstep(0.,.3,tollWound)*step(-.5,gone), ton=gl_FrontFacing?1.-vInside:0.;
    outgoingLight+=tollLight*(.08+.16*tc)*smoothstep(-.050,-.012,gone)*tw*ton; outgoingLight=mix(outgoingLight,vec3(1.02,.70,.30)*(.62+.38*max(0.,normal.y+.4)),smoothstep(-.0150,-.0115,gone)*tw*ton); outgoingLight=mix(outgoingLight,vec3(.020,.045,.075),smoothstep(-.0052,-.0036,gone)*tw);
    // through the holes one looks at the far wall, lit by what lives inside: brightest in the middle, dark toward the rim and the crown
    float tin=vBell*(gl_FrontFacing?smoothstep(.3,.8,vInside):1.)*smoothstep(0.,.25,tollWound), tm=1.-length(vec2(abs(vBind.y-.71)/.19,vBind.x/.17)); tm=smoothstep(-.15,.75,tm)*(.86+.14*sin(vBind.y*60.-tollTime*3.+sin(atan(vBind.x,vBind.z)*5.)*2.));
    vec3 tdeep=vec3(.004,.045,.085); outgoingLight=mix(outgoingLight,mix(tdeep,mix(tollLight,tollCore,.45*tm),clamp(tm*tm*(.40+.30*tc),0.,1.)),tin);
    // he is soaked: sea light along every edge, and bands of water that run down him
    float te=pow(1.-clamp(abs(normal.z),0.,1.),2.2), tb=smoothstep(.55,.95,sin(vViewPosition.y*5.+tollTime*5.+vViewPosition.x*2.6+sin(vViewPosition.x*9.)));
    outgoingLight+=tollLight*tollWound*(te*(.30+.45*tb)+tb*.07*(1.-tg.b))*(1.-.72*vBell);
    #include <opaque_fragment>`); };
}
// the ink line around him stops where a piece of the bell is missing. The same ink as js/core.js, with a program of its own
export function dressInk(root) {
  root.traverse(o => { if (!o.isSkinnedMesh || !o.userData.ol || o.material.userData.toll) return; const old = o.material, m = old.clone(), was = old.onBeforeCompile; m.userData.toll = true; m.customProgramCacheKey = () => 'tollink' + (old.customProgramCacheKey?.() || '');
    m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.uniforms.tollWound = U.tollWound; sh.vertexShader = 'varying float vBell; varying vec3 vBind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vBind=position; vBell=(skinIndex.x>3.5&&skinIndex.x<5.5)?1.:0.;`); sh.fragmentShader = 'varying float vBell; varying vec3 vBind; uniform float tollWound;\n' + BREAK + '\n' + sh.fragmentShader.replace('#include <map_fragment>', 'if(vBell>.5&&(tollBreak(vBind)>-.004||(tollWound>.05&&vBind.y<.665&&length(vBind.xz+vec2(0.,.025))<.128))) discard;\n#include <map_fragment>'); }; o.material = m; });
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
