// THE LIGHT IN THE HUSH. Her mask is dark while she is silent and lights up just before she strikes. Every phase breaks it further open:
// 1 a hairline, 2 shards are missing and light stands in the gaps, her veins glow, 3 the mask stands open and the light pours out.
// The glow maps say where (tools/atelier/hush/paint.py). Body: red = how early a shard of the mask gives way (1 = the crack itself),
// green = veins and tips, blue = where frost settles first when she dies. Glaive: red = its white edge and crack, green = veins, blue = blade.
//   dressHush(material, def, arm)   once, when the model is loaded (js/models.js)      hushSkin   what the fight and the scenes turn up and down
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { HUSH_LOOK } from '../data/hush.js';

const C = HUSH_LOOK.light, V = a => new THREE.Vector3(...a);
const U = { hushMap: { value: null }, hushOpen: { value: .1 }, hushLit: { value: 0 }, hushVein: { value: 0 }, hushIce: { value: 0 }, hushEdge: { value: 1 }, hushCore: { value: V(C.core) }, hushGlow: { value: V(C.glow) }, hushVeinC: { value: V(C.vein) }, hushRim: { value: V(C.rim) } };
const ARM = { ...U, hushMap: { value: null } };
const HEAD = 'uniform sampler2D hushMap; uniform float hushOpen,hushLit,hushVein,hushIce,hushEdge; uniform vec3 hushCore,hushGlow,hushVeinC,hushRim;\n';
// a cold light along her edge, so black ice stands out on any floor; frost that climbs when she dies
const ENDS = `
    float hf=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6); outgoingLight+=hushRim*hf*(.55+.35*hushVein)*hushEdge;
    if(hushIce>0.){ float e=1.42-hushIce*1.5, sn=smoothstep(e,e+.10,1.-SNOW), l=clamp(.30+.42*normal.y+.18*normal.x+.75*dot(diffuseColor.rgb,vec3(.3,.5,.2)),0.,1.); outgoingLight=mix(outgoingLight,mix(mix(vec3(.07,.10,.36),vec3(.30,.48,.86),smoothstep(0.,.58,l)),vec3(.84,.94,1.),smoothstep(.52,1.05,l))*.86,sn); }
    #include <opaque_fragment>`;
// lamps and dark corners: white fur never burns out, black ice never drowns
const PRESS = 'float pk=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(pk>.62) outgoingLight*=(.62+.30*(1.-exp(-(pk-.62)*1.5)))/pk;';
const BODY = `
    vec3 hg=texture2D(hushMap,vMapUv).rgb; float he=1.-hushOpen, hon=smoothstep(he-.03,he+.03,hg.r), spill=smoothstep(he-.42,he,hg.r)*(1.-hon)*smoothstep(.012,.05,hg.r);
    PRESS
    float lens=step(vMapUv.x,.003)*step(vMapUv.y,.003); hg.r=mix(hg.r,.10+.9*pow(abs(dot(normalize(normal),normalize(vViewPosition))),1.6),lens); hon=max(hon,lens);
    outgoingLight=mix(outgoingLight,mix(vec3(.02,.02,.09),mix(hushGlow*.95,hushCore,smoothstep(.16,.62,hg.r)),hushLit),hon); outgoingLight+=hushGlow*spill*hushLit*.42;
    outgoingLight=mix(outgoingLight,hushVeinC*(.35+1.15*hushVein),smoothstep(.18,.7,hg.g)*(.35+.6*hushVein));` + ENDS.replace('SNOW', '(1.-hg.b)').replace('*.86,sn);', '*.86,sn*(1.-lens));');   // lens = the light behind the mask: when it goes out, only a dark hollow is left
const BLADE = `
    vec3 hg=texture2D(hushMap,vMapUv).rgb; PRESS outgoingLight=mix(outgoingLight,hushCore,smoothstep(.2,.8,hg.r)*hushLit*.9); outgoingLight+=hushGlow*hg.b*(.10*hushVein+.30*hushLit);
    outgoingLight=mix(outgoingLight,hushVeinC*(.35+1.15*hushVein),smoothstep(.18,.7,hg.g)*(.35+.6*hushVein));` + ENDS.replace('SNOW', '.45');
export function dressHush(m, def, arm = false) {
  const u = arm ? ARM : U; if (!u.hushMap.value) { const t = new THREE.TextureLoader().load(arm ? def.armGlow : def.glowMap); t.flipY = false; t.colorSpace = THREE.NoColorSpace; u.hushMap.value = t; }
  m.customProgramCacheKey = () => arm ? 'hushArm' : 'hush';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.fragmentShader = HEAD + sh.fragmentShader.replace('#include <opaque_fragment>', (arm ? BLADE : BODY).replace('PRESS', PRESS)); };
}

const sat = x => Math.max(0, Math.min(1, x)), OPEN = [.10, .46, .84], VEIN = [.05, .55, 1], LIT = [0, .62, .95], WIDE = [0, .07, .34];
function control() {
  let n = 0, t = 0, up = null, crack = 0, open = OPEN[0], vein = VEIN[0], wide = 0, forced = null, halves = null;
  return {
    // her body for this fight: the two halves of the mask are bones of their own, no clip moves them
    wear(body) { halves = body ? ['maskL', 'maskR'].map(b => body.getObjectByName(b)).filter(Boolean) : null; for (const b of halves || []) b.scale.setScalar(1); },
    wound(p) { n = p - 1; }, get phase() { return n + 1; },
    // the warning: from dark to full in `seconds`, then out again
    wake(seconds, k = 1) { up = { t: 0, for: seconds, k }; }, hush() { up = null; },
    struck(seconds) { crack = Math.max(crack, seconds); },                 // her own feather in the mask
    force(v) { forced = v; },                                              // the scenes: { lit, open, vein, wide, ice } (null = give it back)
    get level() { return U.hushLit.value; }, get wide() { return wide; },
    clear() { up = null; crack = 0; forced = null; U.hushIce.value = 0; },
    update(dt) {
      t += dt; const f = forced || {}, ease = Math.min(1, dt * 3.2), still = graphics.reduceFlash; crack = Math.max(0, crack - dt);
      let lit = LIT[n] + (n ? .07 * Math.sin(t * 2.3) : 0);
      if (up) { up.t += dt; const k = up.t / up.for; lit = Math.max(lit, up.k * (k < 1 ? sat(k * 1.15) ** 1.6 : 1 - (k - 1) * up.for * 3.2)); if (k > 1 && (k - 1) * up.for > .4) up = null; }
      if (crack > 0) lit = Math.max(lit, still ? .8 : .8 + .2 * Math.sin(t * 31));
      open += ((f.open ?? Math.max(OPEN[n], crack > 0 ? .72 : 0)) - open) * Math.min(1, dt * (crack > 0 ? 14 : 3.2)); vein += ((f.vein ?? Math.max(VEIN[n], crack > 0 ? .8 : 0, up ? .35 * lit : 0)) - vein) * ease; wide += ((f.wide ?? Math.max(WIDE[n], crack > 0 ? .16 : 0)) - wide) * Math.min(1, dt * 6);
      U.hushOpen.value = open; U.hushVein.value = vein; U.hushLit.value = sat(f.lit ?? lit); U.hushIce.value = f.ice ?? 0; U.hushEdge.value = f.edge ?? 1;
      if (halves?.length === 2) { halves[0].rotation.y = wide; halves[1].rotation.y = -wide; for (const b of halves) b.scale.setScalar(f.bare ? .02 : 1); }   // bare = the mask has fallen off
    },
  };
}
export const hushSkin = control();   // there is one Hush at a time
