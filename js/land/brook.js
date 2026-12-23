// Small running water that lies on the ground of a land: land.brooks = [{ w, pts: [[x, z], ...] }]. One shape, one draw call.
// It is only ankle deep: heroes and enemies walk through it. Colors and glints follow the night (js/land/dressPaint.js).
import * as THREE from 'three';
import { breeze } from '../graphics/materials.js';
import { night } from './dressPaint.js';

export function createBrooks(land, H) {
  const pos = [], at = [], idx = [], ACROSS = 6, STEP = .9;
  for (const b of land.brooks || []) {
    const line = [], P = b.pts; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), n = Math.max(1, Math.round(l / STEP)); for (let k = i > 1 ? 1 : 0; k <= n; k++) line.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / n]); }
    let run = 0; line.forEach(([x, z], i) => {
      const [a, c] = line[Math.max(0, i - 1)], [d, e] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(d - a, e - c) || 1, nx = (e - c) / l, nz = -(d - a) / l, w = b.w / 2 * (1 + .28 * Math.sin(i * .37) + .16 * Math.sin(i * .91)), first = pos.length / 3; if (i) run += STEP;
      const end = Math.min(1, Math.min(i, line.length - 1 - i) / 4); for (let k = 0; k <= ACROSS; k++) { const u = k / ACROSS * 2 - 1, px = x + nx * u * w, pz = z + nz * u * w; pos.push(px, H.groundAt(px, pz) + .075, pz); at.push(u, run, end); }
      if (i) for (let k = 0; k < ACROSS; k++) { const A = first + k, B = A - ACROSS - 1; idx.push(A, B, A + 1, B, B + 1, A + 1); }
    });
  }
  if (!pos.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), time: breeze, moon: night.moon, lampColor: night.lampColor, lamps: night.lamps },
    vertexShader: `attribute vec3 at; varying vec3 vAt,vP,vW;
      #include <fog_pars_vertex>
      void main(){ vAt=at; vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 vAt,vP,vW; uniform float time; uniform vec3 moon,lampColor; uniform vec4 lamps[8];
      #include <fog_pars_fragment>
      float web(vec2 p){ float d=9.; vec2 i=floor(p); for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){ vec2 c=i+vec2(a,b),o=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5); d=min(d,length(c+.5+.38*sin(o*6.28+time*1.1)-p)); } return d; }
      void main(){
        float wob=.13*sin(vAt.y*1.3)+.09*sin(vAt.y*3.1+vAt.x*2.),edge=1.-abs(vAt.x)+wob*.7; if(edge<.02) discard;
        vec2 q=vec2(vP.x,vP.z); float flow=vAt.y*1.1+time*1.7,f=web(vec2(vAt.x*1.5+.2*sin(flow),flow*.62)),s=web(q*1.7);
        float foam=smoothstep(.62,.80,f)*.75+smoothstep(.72,.9,s)*.35, deep=smoothstep(.05,.75,edge),rim=1.-smoothstep(.02,.16,edge);
        vec3 c=mix(vec3(.015,.20,.20),vec3(.004,.05,.12),deep); c+=vec3(.05,.62,.42)*foam*(.45+.4*deep); c=mix(c,vec3(.22,.72,.58),rim*.7);
        float glint=pow(max(0.,sin(vAt.x*5.+flow*3.)*sin(flow*2.3-vAt.x*3.)),10.); c+=moon*glint*.45;
        for(int i=0;i<8;i++){ float d=length(lamps[i].xyz-vP); c+=lampColor*lamps[i].w*pow(max(0.,1.-d/8.),2.)*(.18+.9*glint+.35*foam); }
        gl_FragColor=vec4(c,vAt.z*mix(.55,.9,deep));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'brooks'; mesh.renderOrder = 1; mesh.userData.painted = true; return mesh;
}
