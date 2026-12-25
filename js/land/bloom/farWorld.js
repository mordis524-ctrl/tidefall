// THE WORLD ROUND THE DANDLEDOWN, scenery only: an arch of stone as big as a mountain, islands that hang in the sky with water falling off them into the clouds,
// dandelions so large that their heads stand in the haze. Where: js/data/land/bloomFar.js. Shapes: tools/atelier/bloomland/farworld.py (Blender).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { grain } from './ground.js';
import { ROCK, STONE, stoneSkin, rockColors } from './rock.js';
import { AIR, WATER, LOOK, COLORS } from '../../data/land/bloomColors.js';
import { ROCKS, SPILLS } from '../../data/land/bloomFar.js';

const FILE = new URL('../../../assets/models/blender/bloomland/farworld.glb', import.meta.url).href, col = v => ({ value: new THREE.Color(v) });
export function createFarWorld({ land, root, sunDir }) {
  let ready = false; const C = rockColors(land), time = { value: 0 };
  const m = new THREE.ShaderMaterial({ fog: false, uniforms: { ...C, grain: { value: grain() }, stone: { value: stoneSkin() }, sun: { value: sunDir.clone().normalize() }, haze: col(AIR.low), high: col(AIR.mid), sunC: col(LOOK.sun.color), skyC: col(LOOK.fill.sky), grass0: col('#6a9a4a'), grass1: col('#d8ec62'), size: { value: 1 } },
    vertexShader: 'attribute vec4 color; varying vec3 w,n,own; varying vec4 k; void main(){ k=color; own=position; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform sampler2D grain; uniform vec3 ${Object.keys(C).join(',')},sun,haze,high,sunC,skyC,grass0,grass1; uniform float size; varying vec3 w,n,own; varying vec4 k; ${ROCK}${STONE}
      void main(){ vec3 N=normalize(n); float open=k.r; float tone=tfSkin(own/size*.62,N); vec3 lean=tfLean3; float t2=tfSkin(own/size*2.1+3.,N); N=normalize(N+(lean*1.15+tfLean3*.45)*(1.-smoothstep(.4,.8,k.g))); vec3 c=tfRock(own,N,size)*(.36+.78*tone+.42*t2); c=mix(vec3(dot(c,vec3(.33))),c,1.5)*vec3(1.02,.92,.84); float blots=texture2D(grain,own.xz*.02).g,g=smoothstep(.35,.65,k.g+.7*(blots-.5))*smoothstep(.30,.62,N.y+.35*(texture2D(grain,own.zx*.05).g-.5)); c=mix(c,mix(grass0,grass1,clamp(.25+.55*N.y*open+.9*(blots-.5),0.,1.)),g);
        float day=max(0.,dot(N,sun)*.80+.20); c*=mix(skyC,vec3(1.,.93,.86),.35)*(.22+.32*(N.y*.5+.5))*mix(.26,1.,open)+sunC*day*1.0*smoothstep(.16,.70,open);
        float d=length(w-cameraPosition),air=1.-exp(-max(0.,d-90.)*.0017),low=smoothstep(26.,-34.,w.y+cameraPosition.y*0.); c=mix(c,mix(haze,high,.42),clamp(air*.9,0.,.40)); c=mix(c,haze,low*.92); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
      }` });
  new GLTFLoader().load(FILE, ({ scene }) => {
    const G = {}; scene.traverse(o => { if (o.isMesh) G[o.name.replace(/\W.*/, '')] = o.geometry; });
    for (const r of ROCKS) { const g = G[r.shape]; if (!g) continue; const own = m.clone(); own.uniforms = { ...m.uniforms, size: { value: r.layers || 4 } }; const o = new THREE.Mesh(g, own); o.position.set(...r.at); o.rotation.y = r.turn || 0; o.scale.setScalar(r.size || 1); o.userData.painted = true; o.name = 'far:' + r.shape; o.matrixAutoUpdate = true; root.add(o); }
    ready = true;
  }, undefined, e => { console.warn('far world:', e.message); ready = true; });
  // water that falls off the edge: one ribbon each, all in one shape
  { const P = [], U = [], I = []; for (const [x, y, z, w, down] of SPILLS) { const n = 10; for (let k = 0; k <= n; k++) { const t = k / n, b = P.length / 3; for (const e of [-1, 1]) { P.push(x + e * w * (.5 + .5 * t), y - down * t, z + 5 * Math.sqrt(t)); U.push(e, t * down / w * .5 + x); } if (k < n) I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { t: time, a: col(WATER.light), b: col('#ffffff'), haze: col(AIR.low) }, vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec2 u; varying vec3 w; uniform float t; uniform vec3 a,b,haze; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float s=n(vec2(u.x*3.+7.,u.y*.8-t*.55)),q=n(vec2(u.x*8.,u.y*1.7-t*.9)); vec3 c=mix(a,b,smoothstep(.25,.65,s*.6+q*.4)); float d=length(w-cameraPosition); c=mix(c,haze,clamp((1.-exp(-d*.0019))*.8,0.,.8)); float al=(1.-smoothstep(.55,1.,abs(u.x)+.3*(q-.4)))*smoothstep(-30.,6.,w.y)*.92; gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
        }` })); o.renderOrder = 2; o.frustumCulled = false; o.userData.painted = true; o.name = 'spills'; root.add(o); }
  return { ready: () => ready, frame(cam, dt, t) { time.value = t; } };
}
