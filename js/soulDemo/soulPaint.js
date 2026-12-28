// THE SOUL FIGHT, the paint of a soul with a real body: her own colors, solid, soft shadows, a thin edge of light, and hair that floats as if she were under water.
// When the camera comes close she fades as one piece: `veil` draws her shape into the depth first, so nobody looks into her.
import * as THREE from 'three';

function ramp(S) { const n = 64, d = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1); let v = S[0][1]; for (let k = 1; k < S.length; k++) if (x >= S[k - 1][0]) { const t = Math.min(1, (x - S[k - 1][0]) / (S[k][0] - S[k - 1][0])); v = S[k - 1][1] + (S[k][1] - S[k - 1][1]) * t * t * (3 - 2 * t); } d[i] = Math.round(v * 255); } const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
// _flow = how far a corner may float (0 = skin and scalp, 1 = the tips), worked out in tools/blender-heroes/rig/nell.py
const HAIR = `attribute float _flow;uniform float sT;uniform vec3 sDrag;uniform vec4 sHair;vec3 floating(vec3 p){if(_flow<.004)return p;float f=_flow,a=atan(p.x,p.z+.01);vec2 o=normalize(vec2(p.x,p.z+.012));
  float s1=sin(sT+a*2.+p.y*9.),s2=sin(sT*.63+a*3.-p.y*13.+1.7),s3=cos(sT*.81+a*1.5+p.y*6.);vec3 q=vec3(o.x,0.,o.y)*(sHair.x+sHair.z*(.55*s1+.35*s2))+vec3(-o.y,0.,o.x)*sHair.z*.9*s3;q.y+=sHair.y*(1.+.35*s2)+sHair.z*.5*s1;return p+(q*f+sDrag*f)*f;}\n`;
export function createSoulPaint(P, H) {
  const u = { sA: { value: 1 }, sT: { value: 0 }, sDrag: { value: new THREE.Vector3() }, sHair: { value: new THREE.Vector4(H.lift[0], H.lift[1], H.wave, 0) }, sRim: { value: new THREE.Color(P.rim) }, sHot: { value: 0 }, sHotC: { value: new THREE.Color(P.hot) }, sK: { value: P.rimK } }, gradient = ramp(P.shade);
  const wear = (m, hair) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, u); if (hair) s.vertexShader = HAIR + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=floating(transformed);');
    if (m.isMeshToonMaterial) s.fragmentShader = 'uniform float sA,sHot,sK;uniform vec3 sRim,sHotC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{vec3 rN=normalize(normal),rV=normalize(vViewPosition);float rf=1.-clamp(abs(dot(rN,rV)),0.,1.);
#ifdef PROP
rf*=.55;
#endif
float zz=0.,up=.62+.38*clamp(dot(rN,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.5+.5,0.,1.);
      outgoingLight+=sRim*(smoothstep(.70,1.,rf)*sK*up+smoothstep(.40,1.,rf)*.05)*(1.+1.4*sHot);outgoingLight=mix(outgoingLight,sHotC,sHot*.10);}\ndiffuseColor.a*=sA;\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'soul' + (hair ? 'H' : 'P') + m.type; return m; };
  return {
    u,
    skin(map, hair, both = false) { map.anisotropy = 8; const m = new THREE.MeshToonMaterial({ defines: both ? { PROP: '' } : {}, map, gradientMap: gradient, emissiveMap: map, emissive: new THREE.Color(P.own, P.own, P.own), transparent: true, side: both ? THREE.DoubleSide : THREE.FrontSide }); m.shadowSide = THREE.FrontSide; return wear(m, hair); },
    veil(hair) { const m = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }); return wear(m, hair); },
  };
}
