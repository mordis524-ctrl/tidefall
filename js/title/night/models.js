// NIGHT TITLE: the Blender pieces (assets/models/blender/title/, made by tools/atelier/title/). Moonlight and lamplight are
// baked into their vertex colors, so each one is a single unlit draw. Vertex alpha = how much a spot shines by itself.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { U } from '../titleArt.js';
import { fastNoiseGLSL } from './noise.js';
const DIR = 'assets/models/blender/title/';

export async function loadParts() {
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); const tl = new THREE.TextureLoader();
  const tex = async n => { const t = await tl.loadAsync(DIR + n); await t.image.decode?.().catch(() => {}); return t; };
  const [castle, lighthouse, shores, boat, clouds, shore, places] = await Promise.all([...['castle', 'lighthouse', 'shores', 'boat'].map(n => gl.loadAsync(DIR + n + '.glb').then(g => { let m; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) m = o; }); m.updateWorldMatrix(true, false); return { geometry: m.geometry, matrix: m.matrixWorld.clone() }; })),
    tex('clouds.webp'), tex('shore_map.png'), fetch(DIR + 'title.json').then(r => r.json())]);
  clouds.generateMipmaps = true; return { castle, lighthouse, shores, boat, clouds, shore, places };
}

// beam = { lamp: vec3, beamAng, beamK } shared with the sea: the light that passes over the stones as the beam turns.
export const beamGLSL = `uniform vec3 lamp;uniform float beamAng,beamK;
  float beamFan(vec2 p,float width){vec2 d=p-lamp.xz;float r=length(d)+1e-3;float a=(d.x*sin(beamAng)+d.y*cos(beamAng))/r;float w=width+2.4/(r+5.);return exp(-a*a/(w*w));}`;
export function paintMaterial(shared, { mirror = false } = {}) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, transparent: false,
    ...(mirror ? { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : {}),
    uniforms: { ...shared, time: U.time },
    vertexShader: `uniform float time;varying vec4 vC;varying vec3 vW;varying float vH;
      void main(){vC=color;vec4 w=modelMatrix*vec4(position,1.);vH=w.y;
        ${mirror ? 'w.x+=(sin(w.y*2.1+time*1.5+w.z*.3)*.10+sin(w.y*.9-time*.9)*.14)*(.3+min(w.y,14.)*.07);w.y=-w.y;' : ''}vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time,glowK,fogDen,mirrorK;uniform vec3 fogC,wash;varying vec4 vC;varying vec3 vW;varying float vH;${beamGLSL}${fastNoiseGLSL}
      void main(){if(vH<-.06)discard;vec3 c=vC.rgb;float gl=vC.a;
        float fl=.92+.08*sin(time*2.3+floor(vW.x*.7)*2.1+floor(vH*.5)*1.7);
        float fan=beamFan(vW.xz,.10)*beamK*(1.-smoothstep(20.,120.,length(vW-lamp)))*smoothstep(3.,9.,length(vW.xz-lamp.xz));
        c+=c*wash*fan*2.2*(1.-gl);c*=mix(1.,glowK*fl,gl);
        float d=length(cameraPosition-vW);float f=1.-exp(-fogDen*fogDen*d*d);f=min(1.,f+.20*exp(-max(vH,0.)*.55)*smoothstep(45.,110.,d));   // a little sea haze round the feet
        c=mix(c,fogC,f*(1.-gl*.65));
        ${mirror ? `float rip=vn(vec2(vW.x*.55,vW.y*2.6+time*.9))*.6+vn(vec2(vW.x*1.7+4.,vW.y*6.-time*1.3))*.4;
        float a=mirrorK*smoothstep(.22,.66,rip+gl*.18)*exp(-vH*.045);gl_FragColor=vec4(c*(.86+gl*.35),a);` : 'gl_FragColor=vec4(c,1.);'}}` });
}
export function place(part, material, order = 0) {
  const m = new THREE.Mesh(part.geometry, material); m.matrixAutoUpdate = false; m.matrix.copy(part.matrix); m.matrixWorldNeedsUpdate = true; m.renderOrder = order; m.frustumCulled = false; m.raycast = () => {}; return m;
}
