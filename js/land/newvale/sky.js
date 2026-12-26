// THE NEW BELLWAKE VALE, its sky: the old Vale's golden afternoon, opened up so one sees far. One dome with soft clouds. Colors: AIR in colors.js.
// Orison circles far out in the north-west: step 1 only shows a plain body at his real size and distance.
import * as THREE from 'three';
import { AIR as A } from '../../data/land/newvale/colors.js';

export const ORISON = { at: [-330, -330], r: 95, y: 150, seconds: 150, long: 46 };
export function createSky({ scene, sunDir, clock, root }) {
  const col = v => ({ value: new THREE.Color(v) }), dome = new THREE.Mesh(new THREE.SphereGeometry(440, 32, 18), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: col(A.top), mid: col(A.mid), low: col(A.low), warm: col(A.warm), cloud: col(A.cloud), under: col(A.cloudShade), t: clock, sun: { value: sunDir.clone().normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low,warm,cloud,under,sun; uniform float t; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3)*.08; }
      void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(low,mid,smoothstep(-.02,.26,y)); c=mix(c,top,smoothstep(.16,.75,y)); float s=max(0.,dot(n,sun)); c=mix(c,warm,.6*pow(s,4.)*(1.-.5*max(0.,y))); c+=warm*(.9*smoothstep(.9992,.9996,s)+.3*pow(s,90.));
        if(y>.015){ vec2 p=n.xz/(y+.20)*1.5+vec2(t*.004,0.); float v=fb(p),e=fb(p+vec2(.10,-.07)); float m=smoothstep(.52,.70,v)*smoothstep(.015,.14,y); c=mix(c,mix(under,cloud,smoothstep(-.05,.07,v-e+.03)+.25*pow(s,3.)),m*.85); }
        gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
      }` })); dome.renderOrder = 790; dome.frustumCulled = false; dome.userData.tfSky = dome.userData.painted = true; dome.name = 'nv:sky'; scene.add(dome);
  // Orison: a long body, two wide wings, a tail
  const O = ORISON, whale = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: '#7a7fc4' }), belly = new THREE.MeshLambertMaterial({ color: '#f2dcd4' }), put = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.userData.painted = true; whale.add(o); return o; };
  { const g = new THREE.SphereGeometry(1, 20, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z < 0 ? 1 - .72 * z * z : 1; p.setXYZ(i, p.getX(i) * .20 * k, p.getY(i) * .19 * k + (z < 0 ? .10 * z * z : 0), z * .5); } g.computeVertexNormals(); put(g, skin, 0, 0, 0); const b = g.clone().scale(.93, .8, .93); put(b, belly, 0, -.05, .01); }
  const fin = (w, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .09, w, .02, -.12, 0, 0, -.08, 0, 0, .09, w * .6, .015, -.03 + d, w, .02, -.12], 3)); g.computeVertexNormals(); return g; }, white = new THREE.MeshLambertMaterial({ color: '#8f94d6', side: THREE.DoubleSide }), fins = [1, -1].map(s => { const f = put(fin(.44, .06), white, .13 * s, -.04, .14); f.scale.x = s; return f; }), tail = [1, -1].map(s => { const f = put(fin(.2, .02), white, 0, .1, -.47); f.scale.x = s; return f; });
  whale.scale.setScalar(O.long); whale.name = 'nv:orison'; root.add(whale);
  return { frame() { const t = clock.value, a = t / O.seconds * 6.2832; whale.position.set(O.at[0] + Math.sin(a) * O.r, O.y + 8 * Math.sin(t * .21), O.at[1] + Math.cos(a) * O.r); whale.rotation.set(.08 * Math.sin(t * .4), a + Math.PI / 2, -.12); fins.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * -.28 * Math.sin(t * .8); }); for (const f of tail) f.rotation.x = .3 * Math.sin(t * .8 + 1); } };
}
