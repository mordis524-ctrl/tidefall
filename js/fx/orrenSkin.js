// ORREN'S SKIN: the same body as before, but the evening has gone into it. His paint is darker, the only light is the one in his cage, his
// eyes and his edges, and it gets redder with every phase. dressOrren() once when the model is loaded (js/models.js), orrenSkin = what the
// fight and the scenes turn up and down, eveningBody() = the glass shape of him that stays behind. Colors: ORREN_LOOK in js/data/duskGuardian.js.
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { ORREN_LOOK } from '../data/duskGuardian.js';

const L = ORREN_LOOK.skin, C = a => new THREE.Color(...a);
const U = { orPower: { value: 1 }, orFlash: { value: 0 }, orWound: { value: 0 }, orTime: { value: 0 }, orHeat: { value: C(L.heat[0]) }, orRim: { value: C(L.rim[0]) }, orNight: { value: C(L.night) }, orDim: { value: C(L.dim) }, orEyes: { value: C(L.eyes) } };
const GL = 'uniform float orPower,orFlash,orWound,orTime; uniform vec3 orHeat,orRim,orNight,orDim,orEyes; varying vec3 vOr;';
export function dressOrren(m, name = '') {
  const kind = ['', 'glow_eye', 'glow_dawn', 'glow_dusk', 'glow_edge'].indexOf(name.replace(/[._]\d+$/, ''));
  const part = Math.max(0, kind); m.customProgramCacheKey = () => 'orren' + part;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 vOr;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOr=position;' + (kind === 1 ? ' transformed+=normal*.03;' : ''));
    sh.fragmentShader = `${GL} float oh(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);} float on(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(oh(i),oh(i+vec3(1,0,0)),f.x),mix(oh(i+vec3(0,1,0)),oh(i+vec3(1,1,0)),f.x),f.y),mix(mix(oh(i+vec3(0,0,1)),oh(i+vec3(1,0,1)),f.x),mix(oh(i+vec3(0,1,1)),oh(i+1.),f.x),f.y),f.z);}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', part ? `
      { ${kind === 1 ? 'if(vOr.y>4.195+.62*(abs(vOr.x)-.19)) discard; /* cut like angry brows */' : ''} float pw=clamp(orPower,0.,1.8), f=orFlash; vec3 col=${['', 'orEyes*(.30+.70*min(pw,1.15)+.5*f)', 'mix(orHeat,vec3(1.02,.46,.07),clamp((pw-1.)*.7+f*.5,0.,.75))*(.08+.90*min(pw,1.2))', 'orHeat*(.06+.62*min(pw,1.2))', 'mix(orHeat,vec3(1.,.55,.16),.25)*(.10+.75*min(pw,1.2))'][part]}; outgoingLight=mix(vec3(.04,.03,.07),col,smoothstep(0.,.16,pw))+f*.25*orHeat; }
      #include <opaque_fragment>` : `
      { float pw=clamp(orPower,0.,1.6), lum=dot(outgoingLight,vec3(.3,.55,.15)); float face=smoothstep(3.5,3.7,vOr.y)*step(vOr.y,4.74)*step(.0,vOr.z); vec3 paint=outgoingLight; float pink=clamp((paint.r-paint.g*1.12)*3.,0.,1.)*step(paint.g*.9,paint.b); paint=mix(paint,dot(paint,vec3(.3,.55,.15))*vec3(1.02,.96,.80),face*pink); /* no rosy cheeks anymore */ vec3 q=paint*orDim; q=mix(orNight*(.55+1.3*lum),q,smoothstep(.02,.50,lum));
        // the lamp in his cage lights him from inside: ribs, chin, sleeves, the inside of his skirt
        float far=distance(vOr,vec3(0.,2.52,0.)); q+=outgoingLight*orHeat*pw*1.25*exp(-far*far*.62); q+=orHeat*pw*.10*exp(-far*far*1.3);
        float te=1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.); q+=orRim*pow(te,2.6)*(.38+.42*pw+.8*orFlash);
        // the brim of his hat throws its shade over the face: his eyes look out of the dark
        q*=mix(1.,.26,smoothstep(3.5,4.12,vOr.y)*step(vOr.y,4.74)*step(.0,vOr.z));
        // from the second phase the lacquer cracks, and the evening glows through
        if(orWound>.01){ vec3 w=vOr*vec3(3.1,2.5,3.1); w+=.4*vec3(on(w*2.),on(w*2.+9.),on(w*2.+4.)); float ln=abs(on(w)-on(w+17.)), gr=smoothstep(.15,.6,orWound*1.35-.55*on(vOr*1.3+5.)); float wide=.016+.026*orWound; q*=1.-.5*smoothstep(.16,.0,ln)*gr; q=mix(q,orHeat*(.75+.45*pw)+vec3(.12,.04,0.),smoothstep(wide,wide*.35,ln)*gr); }
        outgoingLight=q*(1.+orFlash*.35); }
      #include <opaque_fragment>`);
  };
}
function control() {
  let n = 1, t = 0, power = 1, to = 1, flash = 0, wound = 0, woundTo = 0, up = null, stop = 0, forced = null;
  const goal = new THREE.Color();
  return {
    phase(p) { n = p; woundTo = [0, .5, 1][p - 1] || 0; }, flash(k = 1) { flash = Math.max(flash, k); }, charge(s) { up = { t: 0, for: s }; }, stop(s) { stop = s; up = null; },
    // the scenes: his light by hand (0 = a clock that stopped), null = let go
    force(v) { forced = v; if (v !== null) power = v; }, get power() { return power; }, get uniforms() { return U; },
    clear(keep) { up = null; stop = 0; flash = 0; forced = null; if (!keep) { n = 1; wound = woundTo = 0; U.orWound.value = 0; U.orHeat.value.set(...L.heat[0]); U.orRim.value.set(...L.rim[0]); } },
    update(dt) {
      t += dt; const calm = graphics.reduceFlash; stop = Math.max(0, stop - dt); to = stop > .2 ? .14 : 1 + (calm ? 0 : .06 * Math.sin(t * 3.1) + .05 * Math.sin(t * 7.7) * wound); if (up) { up.t += dt; to += .55 * Math.min(1, up.t / up.for); if (up.t > up.for) up = null; }
      power += (to - power) * Math.min(1, dt * (stop > .2 ? 5 : 3)); if (forced !== null) power = forced; flash = Math.max(0, flash - dt * 2.2); wound += Math.sign(woundTo - wound) * Math.min(Math.abs(woundTo - wound), dt * .8);
      U.orHeat.value.lerp(goal.set(...L.heat[n - 1]), Math.min(1, dt * 2.5)); U.orRim.value.lerp(goal.set(...(stop > .2 ? L.open : L.rim[n - 1])), Math.min(1, dt * 2.5)); U.orPower.value = power; U.orFlash.value = calm ? flash * .3 : flash; U.orWound.value = wound; U.orTime.value = t;
    },
  };
}
export const orrenSkin = control();   // there is one Orren at a time

// An evening he left behind: his shape in violet glass, bright at the edges and almost nothing in the middle
export function eveningBody(body) {
  const G = ORREN_LOOK.ghost, u = { evFade: { value: 0 }, evHot: { value: 0 }, evBody: { value: C(G.body) }, evRim: { value: C(G.rim) } };
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.FrontSide }); m.customProgramCacheKey = () => 'orrenEvening';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vN,vV; varying float vY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n { vec3 oN=normal; mat4 sk=mat4(1.);\n#ifdef USE_SKINNING\n sk=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW; sk=bindMatrixInverse*sk*bindMatrix;\n#endif\n vN=normalize(normalMatrix*(sk*vec4(oN,0.)).xyz); vV=normalize(-mvPosition.xyz); vY=position.y; }');
    sh.fragmentShader = 'uniform float evFade,evHot; uniform vec3 evBody,evRim; varying vec3 vN,vV; varying float vY;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', '{ float e=pow(1.-clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.),1.7); outgoingLight=mix(evBody,evRim,e)*(1.+.6*evHot); diffuseColor.a=evFade*(.16+.12*evHot+.74*e)*smoothstep(-.1,1.1,vY); }\n#include <opaque_fragment>'); };
  body.traverse(o => { if (o.userData.ol) { o.visible = false; return; } if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = 7; o.userData.painted = true; } });
  return u;
}
