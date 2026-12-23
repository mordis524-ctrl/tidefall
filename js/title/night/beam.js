// NIGHT TITLE: the lamp at the top of the lighthouse and its two long beams. The angle is shared (shared.beamAng), so the
// glint on the water and the light passing over the castle always sit exactly under the beam.
import * as THREE from 'three';
import { U, soft } from '../titleArt.js';
import { fastNoiseGLSL } from './noise.js';
export function makeBeam(L, shared, [x, y, z]) {
  const group = new THREE.Group(); group.position.set(x, y, z); const LEN = 150, R0 = .45, R1 = 11;
  const g = new THREE.CylinderGeometry(R1, R0, LEN, 40, 14, true).translate(0, LEN / 2, 0).rotateZ(-Math.PI / 2);   // from the lamp towards +x
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, uniforms: { noiseT: shared.noiseT, time: U.time, c: { value: new THREE.Vector3(...L.beam) }, k: { value: L.beamK } },
    vertexShader: `varying vec3 vN,vW;varying float vX;void main(){vX=position.x/${LEN.toFixed(1)};vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(0.,position.yz));gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time,k;uniform vec3 c;varying vec3 vN,vW;varying float vX;${fastNoiseGLSL}
      void main(){vec3 v=normalize(cameraPosition-vW);float f=abs(dot(normalize(vN+vec3(1e-5)),v));
        float body=pow(clamp(f,0.,1.),2.6);float core=pow(clamp(f,0.,1.),14.);float haze=.72+.56*vn(vW.xy*.16+vec2(time*.12,0.))*vn(vW.xz*.09-vec2(time*.08,3.));
        float fall=exp(-vX*2.2)*smoothstep(1.,.15,vX)*smoothstep(.0,.012,vX);float up=smoothstep(-.5,1.5,vW.y);
        float b=(body*.55+core*.75)*fall*haze*k*up*.5;gl_FragColor=vec4(c*.62*(1.-exp(-b*2.)),1.);}` });
  const beams = new THREE.Group(); for (const s of [0, Math.PI]) { const b = new THREE.Mesh(g, m); b.rotation.set(0, s, 0); b.rotation.order = 'YXZ'; b.rotation.z = .012; b.renderOrder = 8; b.frustumCulled = false; beams.add(b); } group.add(beams);
  const sprite = (c, s, o) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: new THREE.Color(...c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, toneMapped: false, fog: false })); q.scale.setScalar(s); q.renderOrder = 9; group.add(q); return q; };
  const halo = sprite(L.halo, 9, .5), lamp = sprite(L.lamp, 2.6, .9);
  const flare = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: new THREE.Vector3(...L.beam) } },
    vertexShader: `varying vec2 vP;void main(){vP=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float k;uniform vec3 c;varying vec2 vP;void main(){float r=length(vP);float s=smoothstep(.022,.0,abs(vP.y))*pow(max(1.-abs(vP.x),0.),3.)+smoothstep(.016,.0,abs(vP.x))*pow(max(1.-abs(vP.y)*1.7,0.),3.)*.7;gl_FragColor=vec4(c*(s+pow(max(1.-r,0.),4.)*.25)*k,1.);}` }));
  flare.scale.setScalar(22); flare.renderOrder = 10; group.add(flare);
  function update(t, cam) {
    const a = 2.2 + t * L.spin; beams.rotation.y = a; const to = Math.atan2(-(cam.position.z - z), cam.position.x - x);
    const face = Math.pow(Math.abs(Math.cos(a - to)), 26), breath = .94 + .06 * Math.sin(t * 2.1);
    shared.beamAng.value = a; shared.beamK.value = breath; m.uniforms.k.value = L.beamK * breath * (1 - .75 * Math.pow(Math.abs(Math.cos(a - to)), 5));
    lamp.material.opacity = .5 + face * .22; lamp.scale.setScalar(2.6 + face * .6); halo.material.opacity = .42 + face * .15; halo.scale.setScalar(9 + face * 4);
    flare.material.uniforms.k.value = .14 + face * .45; flare.quaternion.copy(cam.quaternion);
  }
  return { group, update };
}
