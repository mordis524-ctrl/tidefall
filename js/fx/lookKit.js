// SMALL SHADERS FOR BOSS LOOKS, shared by every final boss (js/fx/tollFx.js is the first user).
//   lookShader(group, geometry, s, body, options)   one mesh with a painted shader of its own, added to the look's group
//   flatPlane(r)                                    a square on the floor, 2r wide
//   NOISE                                           h(vec2) = one random number, n(vec2) = soft noise
// In `body` you set `c` (color) and `a` (opacity). You have: k (0 to 1 over the look's life), t (seconds), q (uv), P (position),
// N (normal, seen from the camera), and the colors body, lit, deep, foam = the look's color, edge, shadow and foam settings.
import * as T from 'three';
import { tint } from './bossFx.js';

export const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
export function lookShader(group, geo, s, body, { vertex = '', side = T.DoubleSide, order = 3, more = {} } = {}) {
  const extra = Object.entries(more).map(([n, u]) => `uniform ${typeof u.value === 'number' ? 'float' : 'vec3'} ${n};`).join('');
  const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side, toneMapped: false,
    uniforms: { k: { value: 0 }, t: { value: 0 }, body: { value: tint(s.color) }, lit: { value: tint(s.edge) }, deep: { value: tint(s.shadow) }, foam: { value: tint(s.foam || [.86, 1, .95]) }, ...more },
    vertexShader: `uniform float k,t; ${extra} varying vec2 q; varying vec3 P,N; ${NOISE} void main(){ q=uv; vec3 p=position; ${vertex} P=p; N=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float k,t; uniform vec3 body,lit,deep,foam; ${extra} varying vec2 q; varying vec3 P,N; ${NOISE} void main(){ vec3 c=body; float a=1.; ${body} gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = order; group.add(m); return m;
}
export const flatPlane = r => new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2);
