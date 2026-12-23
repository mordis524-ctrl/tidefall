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
  const [castle, lighthouse, shores, boat, clouds, shore, detail, sky, places] = await Promise.all([...['castle', 'lighthouse', 'shores', 'boat'].map(n => gl.loadAsync(DIR + n + '.glb').then(g => { let m; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) m = o; }); m.updateWorldMatrix(true, false); return { geometry: m.geometry, matrix: m.matrixWorld.clone() }; })),
    tex('clouds.webp'), tex('shore_map.png'), tex('bank_detail.webp'), tex('sky.webp'), fetch(DIR + 'title.json').then(r => r.json())]);
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping; return { castle, lighthouse, shores, boat, clouds, shore, detail, sky, places };
}

// beam = { lamp: vec3, beamAng, beamK } shared with the sea: the light that passes over the stones as the beam turns.
export const beamGLSL = `uniform vec3 lamp;uniform float beamAng,beamK;
  float beamFan(vec2 p,float width){vec2 d=p-lamp.xz;float r=length(d)+1e-3;float a=(d.x*sin(beamAng)+d.y*cos(beamAng))/r;float w=width+2.4/(r+5.);return exp(-a*a/(w*w));}`;
export function paintMaterial(shared, { mirror = false, detail = null } = {}   /* detail = brush marks for the near banks */) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, transparent: false,
    ...(mirror ? { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : {}),
    uniforms: { ...shared, time: U.time, ...(detail ? { detail: { value: detail } } : {}) },
    vertexShader: `uniform float time;varying vec4 vC;varying vec3 vW;varying float vH;
      void main(){vC=color;vec4 w=modelMatrix*vec4(position,1.);vH=w.y;
        ${mirror ? 'w.x+=(sin(w.y*2.1+time*1.5+w.z*.3)*.10+sin(w.y*.9-time*.9)*.14)*(.3+min(w.y,14.)*.07);w.y=-w.y;' : ''}vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time,glowK,fogDen,mirrorK;uniform vec3 fogC,fogL,wash;varying vec4 vC;varying vec3 vW;varying float vH;${beamGLSL}${fastNoiseGLSL}
      ${detail ? 'uniform sampler2D detail;' : ''}
      void main(){if(vH<-.06)discard;vec3 c=vC.rgb;float gl=vC.a;
        ${detail ? `float dc=length(cameraPosition-vW);if(dc<60.&&gl<.5){vec3 fn=normalize(cross(dFdx(vW),dFdy(vW))+vec3(1e-7));if(dot(fn,cameraPosition-vW)<0.)fn=-fn;vec3 bw=fn*fn*fn*fn;bw/=bw.x+bw.y+bw.z+1e-5;
          float turf=smoothstep(-.01,.07,c.g-c.r);                                  // green = turf, the rest is stone
          float st=.5,gr=.5;                                                         // look up only what this spot needs, from the two sides it faces most
          if(turf<.98){st=0.;if(bw.x>.04)st+=texture2D(detail,vW.zy*.27).r*bw.x;if(bw.z>.04)st+=texture2D(detail,vW.xy*.27+.31).r*bw.z;if(bw.y>.04)st+=texture2D(detail,vW.xz*.27).r*bw.y;}
          if(turf>.02||fn.y>.4){gr=0.;if(bw.x>.04)gr+=texture2D(detail,vW.zy*vec2(.55,.62)).g*bw.x;if(bw.z>.04)gr+=texture2D(detail,vW.xy*vec2(.55,.62)+.2).g*bw.z;if(bw.y>.04)gr+=texture2D(detail,vW.xz*.5).g*bw.y;}
          float near=1.-smoothstep(34.,58.,dc);float k=(st-.5)*2.;vec3 rock=c*(1.+k*(k>0.?.95:1.05)*near)+vec3(.13,.11,.15)*smoothstep(.30,.85,k)*near;rock=mix(rock,1.-exp(-rock*1.15),smoothstep(.55,1.,max(rock.r,rock.b)));
          // moss creeps over the flat tops and down from the turf
          float moss=smoothstep(.62,.80,fn.y+(vn(vW.xz*1.9+vW.y)-.5)*.75)*(1.-smoothstep(28.,46.,dc))*smoothstep(.25,.7,vH);
          vec3 green=vec3(.10,.44,.34)*(.55+dot(c,vec3(.5)))*mix(.45,1.65,gr);rock=mix(rock,green,moss*.8);
          vec3 grass=c*vec3(.95,.86,.98)*mix(.42,1.30,gr)+vec3(.08,.17,.10)*smoothstep(.62,.9,gr);c=mix(rock,grass,turf);}` : ''}
        float fl=.92+.08*sin(time*2.3+floor(vW.x*.7)*2.1+floor(vH*.5)*1.7);
        float fan=beamFan(vW.xz,.10)*beamK*(1.-smoothstep(20.,120.,length(vW-lamp)))*smoothstep(3.,9.,length(vW.xz-lamp.xz));
        c+=c*wash*fan*2.2*(1.-gl);{float m=max(c.r,max(c.g,c.b));if(gl<.5&&m>.72)c*=(.72+.20*(1.-exp(-(m-.72)/.20)))/m;}c*=mix(1.,glowK*fl,gl);
        float d=length(cameraPosition-vW);float f=1.-exp(-fogDen*fogDen*d*d);f=min(1.,f+.20*exp(-max(vH,0.)*.55)*smoothstep(45.,110.,d));   // a little sea haze round the feet
        c=mix(c,mix(fogL,fogC,smoothstep(-.42,.02,(vW.x-cameraPosition.x)/max(cameraPosition.z-vW.z,1.))),f*(1.-gl*.65));
        ${mirror ? `float rip=vn(vec2(vW.x*.55,vW.y*2.6+time*.9))*.6+vn(vec2(vW.x*1.7+4.,vW.y*6.-time*1.3))*.4;
        float a=mirrorK*smoothstep(.22,.66,rip+gl*.18)*exp(-vH*.045);gl_FragColor=vec4(c*(.86+gl*.35),a);` : 'gl_FragColor=vec4(c,1.);'}}` });
}
export function place(part, material, order = 0) {
  const m = new THREE.Mesh(part.geometry, material); m.matrixAutoUpdate = false; m.matrix.copy(part.matrix); m.matrixWorldNeedsUpdate = true; m.renderOrder = order; m.frustumCulled = false; m.raycast = () => {}; return m;
}
