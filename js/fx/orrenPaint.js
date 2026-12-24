// ORREN'S LIGHT: the two building blocks of everything his fight draws in the court. Colors: ORREN_LOOK.dusk in js/data/duskGuardian.js.
//   duskPlane(w, h, body, uniforms, { flat, order })   a painted plane. body = GLSL that sets c (color) and a (how much of it is there);
//                                                      p = metres on it (flat: x to his left, y = forward), t = time
//   larks(n, move, uniforms)                           a flock in one draw. move = GLSL that sets `at` (where), `dir` (which way) and `size`
import * as T from 'three';
import { ORREN_LOOK } from '../data/duskGuardian.js';

const D = ORREN_LOOK.dusk, paints = () => Object.fromEntries(Object.entries(D).map(([k, v]) => ['d_' + k, { value: new T.Color(...v) }]));
const kind = v => typeof v === 'number' ? 'float' : v.isVector2 ? 'vec2' : v.isVector4 ? 'vec4' : 'vec3';
const lines = u => Object.entries(u).map(([n, v]) => `uniform ${kind(v.value)} ${n};`).join('');
const HEAD = `uniform vec3 ${Object.keys(D).map(k => 'd_' + k).join(',')}; uniform float t;
  float dh(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
  float dn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(dh(i),dh(i+vec2(1,0)),f.x),mix(dh(i+vec2(0,1)),dh(i+1.),f.x),f.y);}
  float wrapA(float x){return atan(sin(x),cos(x));}
  // a clock hand that points along +y: stem, pierced ring, spade. L = its length, w = its width. Under 0 = inside
  float handD(vec2 q,float L,float w){ float y=q.y/L, x=abs(q.x)/w; float r=y<0.?-1.:y<.50?mix(.55,.36,y/.50):y<.66?mix(.36,1.75,smoothstep(.50,.66,y)):y<.80?mix(1.75,.55,smoothstep(.66,.80,y)):y<.88?mix(.55,.78,(y-.80)/.08):mix(.78,0.,(y-.88)/.12); float d=(x-r)*w*.72; vec2 e=vec2(q.x/w,(y-.655)*L/w); d=max(d,.42*w-length(e*vec2(1.,.62))*w); return max(max(d,-q.y),q.y-L); }`;
export function duskPlane(w, h, body, more = {}, { flat = true, order = 4, y = .14 } = {}) {
  const geo = new T.PlaneGeometry(w, h); if (flat) geo.rotateX(-Math.PI / 2); else geo.translate(0, h / 2, 0);
  const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { t: { value: 0 }, fade: { value: 1 }, cold: { value: 0 }, ...paints(), ...more },
    vertexShader: `varying vec2 P; void main(){ P=${flat ? 'vec2(position.x,position.z)' : 'position.xy'}; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    // cold = 1: an evening he left behind does it, so ember turns to violet
    fragmentShader: `varying vec2 P; uniform float fade,cold; ${lines(more)} ${HEAD} void main(){ vec2 p=P; vec3 hot=mix(d_ember,d_violet*1.25,cold), pale=mix(d_light,vec3(.92,.80,1.45),cold); vec3 c=vec3(0.); float a=0.; ${body} a*=fade; if(a<.004) discard; gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
    }` }));
  if (flat) m.position.y = y; m.frustumCulled = false; m.renderOrder = order; m.userData.painted = true; return m;
}
export const set = (m, o) => { const u = m.material.uniforms; for (const k in o) u[k].value = o[k]; };

// one small bird: a body like a folded leaf, two wings, a tail. +z = the way it flies. part: 0 body, 1 wing, 2 tail
const BIRD = (() => {
  const v = [], q = [], f = (part, ...pts) => { for (const p of pts) { v.push(...p); q.push(part); } };
  const n = [0, 0, .52], b = [0, .02, -.34], l = [-.15, 0, .05], r = [.15, 0, .05], u = [0, .15, .08], d = [0, -.13, .05];
  for (const [i, j] of [[l, u], [u, r], [r, d], [d, l]]) { f(0, n, i, j); f(0, b, j, i); }
  for (const s of [-1, 1]) { f(1, [s * .08, .06, .20], [s * .08, .06, -.16], [s * .78, .06, -.02]); f(1, [s * .08, .06, -.16], [s * .50, .06, -.26], [s * .78, .06, -.02]); }
  f(2, [0, .02, -.28], [-.16, .03, -.66], [.16, .03, -.66]);
  return { v: new Float32Array(v), q: new Float32Array(q) };
})();
export function larks(n, move, more = {}, order = 6) {
  const g = new T.InstancedBufferGeometry(); g.instanceCount = n; g.setAttribute('position', new T.BufferAttribute(BIRD.v, 3)); g.setAttribute('part', new T.BufferAttribute(BIRD.q, 1));
  const seat = new Float32Array(n * 4); let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) seat.set([(i + .5) / n, rnd(), rnd(), rnd()], i * 4); g.setAttribute('seat', new T.InstancedBufferAttribute(seat, 4));
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: true, toneMapped: false, uniforms: { t: { value: 0 }, fade: { value: 1 }, cold: { value: 0 }, ...paints(), ...more },
    // seat = (its place in the row 0 to 1, three dice)
    vertexShader: `attribute float part; attribute vec4 seat; varying float vP,vS,vH; uniform float fade,cold; ${lines(more)} ${HEAD} void main(){ vec3 at=vec3(0.),dir=vec3(0.,0.,1.); float size=1.; ${move}
      dir=normalize(dir); vec3 side=normalize(cross(vec3(0.,1.,0.),dir)), up=cross(dir,side); vec3 v=position; float flap=sin(t*(17.+7.*seat.y)+seat.z*6.28); if(part>.5&&part<1.5){ v.y+=abs(v.x)*flap*.85; v.x*=1.-.25*abs(flap); } vP=part; vS=seat.w; vH=v.y+.12*v.z;
      vec3 corner=at+(side*v.x+up*v.y+dir*v.z)*size; gl_Position=projectionMatrix*modelViewMatrix*vec4(corner,1.); }`,
    fragmentShader: `varying float vP,vS,vH; uniform float fade,cold; ${HEAD} void main(){ vec3 body=vS<.4?d_gold:vS<.75?d_ember:d_rose*1.6; vec3 c=mix(body*.75,d_light,clamp(vH*2.6+.35,0.,1.)); c=mix(c,vP>1.5?d_rose:vP>.5?mix(d_light,body,.35):c,step(.5,vP)); c=mix(c,mix(d_violet,vec3(.9,.8,1.5),clamp(vH*2.+.5,0.,1.)),cold); if(fade<.01) discard; gl_FragColor=vec4(c,fade);
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = order; m.userData.painted = true; return m;
}
