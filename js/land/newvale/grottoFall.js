// THE GROTTO, everything that falls, floats and drifts there. The sheets of water know how long every drop has been on its way (tools/atelier/newvale/grottoCaps.py worked out the fall), so the streaks run, stretch and tear by themselves like real water.
import * as THREE from 'three';
import { grain } from '../bloom/ground.js';
import { HITS, LIPS, VEILS } from '../../data/land/newvale/grottoCaps.js';
import { GROTTOLOOK as L } from '../../data/land/newvale/colors.js';
import { GLOW, glowUniforms } from './grottoGlow.js';

const col = v => ({ value: new THREE.Color(v) }), END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n', SEE = { transparent: true, depthWrite: false };
const colors = () => ({ deep: col(L.fall.deep), body: col(L.fall.body), shine: col(L.fall.shine), mistC: col(L.fall.mist) });
let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
export function fallingWater(g, clock) {
  const m = new THREE.ShaderMaterial({ ...SEE, side: THREE.DoubleSide, uniforms: { ...colors(), ...glowUniforms(), grain: { value: grain() }, tTime: clock },
    vertexShader: `attribute vec4 color; varying vec4 vK; varying vec2 q; varying vec3 vP,vN; uniform float tTime; void main(){ vK=color; q=vec2(uv.x*16.,uv.y*8.); vec3 p=position; float w=color.g*color.r; p+=normal*w*(.07*sin(q.x*2.6+q.y*4.-tTime*5.+color.a*20.)+.035*sin(q.x*6.1-q.y*3.-tTime*7.)); vP=p; vN=normal; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.); }`,
    fragmentShader: `varying vec4 vK; varying vec2 q; varying vec3 vP,vN; uniform sampler2D grain; uniform float tTime; uniform vec3 deep,body,shine,mistC; ${GLOW}
      float n(float x,float y){ return texture2D(grain,vec2(x,y)).g; }
      void main(){ if(q.y<.02) discard; float air=smoothstep(.0,.35,vK.g),run=q.y-tTime,di=vK.a*9.7,bend=.25*sin(run*2.1+di)+.12*sin(q.x*1.7+run*3.3);
        float a=n(q.x*.085+di,run*.105),b=n((q.x+bend*.4)*.21+di*1.7,run*.19+.3),c2=n((q.x+bend*.3)*.47+di*2.3,run*.34),s=a*.40+b*.36+c2*.24;          // wide folds, strands, threads. They ride along with the water
        float e=.05,sx=(n((q.x+e+bend*.4)*.21+di*1.7,run*.19+.3)-b)*.6+(n((q.x+e+bend*.3)*.47+di*2.3,run*.34)-c2)*.4; float strand=smoothstep(.40,.60,s),thread=smoothstep(.52,.66,c2*.55+b*.45);
        vec3 V=normalize(cameraPosition-vP),N=normalize(vN+normalize(cross(vN,vec3(0.,1.,.02)))*sx*9.); float edge=1.-abs(dot(N,V)),spec=pow(max(0.,dot(N,normalize(V+vec3(-.3,1.1,.35)))),22.);
        vec3 g=tfGlow(vP); vec3 c=mix(deep*.8,body,smoothstep(.0,1.,strand*.9+.1)); c=mix(c,shine*1.12,.92*thread*(.35+.65*air)+.12*edge); c+=g*mix(body,vec3(1.),.25)*.20; c+=shine*spec*.55;
        float land=vK.b*smoothstep(.2,.5,vK.g),lip=smoothstep(.22,.0,abs(vK.g-.2))*step(.001,vK.g); c=mix(c,shine,clamp(land*(.45+.7*c2)+lip*.30,0.,.92));
        float single=step(.87,vK.a),hem=mix(smoothstep(.0,.30,vK.r-.24*(1.-smoothstep(.36,.60,s))),.6*smoothstep(.0,.8,vK.r),single); float tear=mix(1.,smoothstep(.30,.50,s+.16*(1.-vK.g)),vK.g); c*=mix(1.,.62,step(.5,vK.a)*(1.-single)*(1.-.6*thread)); c=mix(c,shine,.35*smoothstep(.60,.72,s)*air);          // the inner sheets lie in the shade of the outer ones
        float al=mix(.10+.45*strand+.30*thread,.80+.17*strand+.08*thread,air)*hem*mix(1.,.80+.20*tear,air);          // heavy: one doesn't see through it
         al*=mix(1.,smoothstep(.44,.62,n(di,run*.8)),single); al=max(al,land*hem*.75); al*=smoothstep(.02,.18+.75*b,q.y); if(al<.012) discard;          // a single thread is a row of drops
        gl_FragColor=vec4(c,clamp(al,0.,.97));${END} }` });
  const o = new THREE.Mesh(g, m); o.renderOrder = 4; return o;
}
// what is only a point with a size: a square that looks at the camera. data: one line of numbers each
function cards(n, attrs, m, sphere) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; for (const [k, [size, A]] of Object.entries(attrs)) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(A), size)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...sphere), sphere[3]); return new THREE.Mesh(g, m);
}
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export function mist(clock) {
  const at = [], A = []; for (const [a, b, k] of [...HITS, ...VEILS.map(v => [...v, -1])]) { const n = k < 0 ? 9 : 4; for (let i = 0; i < n; i++) { const p = lerp(a, b, k < 0 ? -.35 + 1.7 * R() : .1 + .8 * R()), w = k < 0 ? 1.5 : .35; at.push(p[0] + (R() - .5) * w, p[1] + .1, p[2] + (R() - .5) * w); A.push(k < 0 ? 1.5 + 1.3 * R() : .8 + .5 * R(), R(), k < 0 ? .15 : .15, k < 0 ? 1.6 : .7); } }
  const m = new THREE.ShaderMaterial({ ...SEE, uniforms: { ...colors(), ...glowUniforms(), grain: { value: grain() }, tTime: clock },
    vertexShader: 'attribute vec3 at; attribute vec4 A; varying vec2 v; varying float k,di; varying vec3 vP; uniform float tTime; void main(){ float l=fract(tTime*(.11+.06*A.y)+A.y*7.); v=position.xy; k=A.z*sin(l*3.14159); di=A.y; vec3 c=at+vec3(.5*sin(A.y*40.)*l,A.w*l+A.x*.30,.5*cos(A.y*33.)*l); vP=c; vec4 q=viewMatrix*modelMatrix*vec4(c,1.); k*=smoothstep(1.5,4.5,-q.z); q.xy+=position.xy*A.x*(.65+.7*l); gl_Position=projectionMatrix*q; }',
    fragmentShader: `varying vec2 v; varying float k,di; varying vec3 vP; uniform sampler2D grain; uniform float tTime; uniform vec3 mistC; ${GLOW} void main(){ float d=length(v),n=texture2D(grain,v*.13+vec2(di*5.,di*3.-tTime*.012)).g; float a=smoothstep(1.,.05,d+.8*(n-.5))*smoothstep(1.,.75,d)*k; vec3 c=mistC*.55+tfGlow(vP)*.38; gl_FragColor=vec4(c,a*.55);${END} }` });
  const o = cards(at.length / 3, { at: [3, at], A: [4, A] }, m, [72, 42, -164, 14]); o.renderOrder = 5; return o;
}
export function drops(clock) {
  const at = [], v = [], A = []; for (let i = 0; i < 130; i++) { const [p, d] = LIPS[Math.floor(R() * LIPS.length)], s = .7 + .8 * R(); at.push(p[0] + (R() - .5) * .5, p[1], p[2] + (R() - .5) * .5); v.push(d[0] * s + (R() - .5) * .5, -.2, d[2] * s + (R() - .5) * .5); A.push(.75 + .25 * R(), R(), .016 + .020 * R(), 0); }
  for (let i = 0; i < 150; i++) { const [a, b, k] = HITS[i % 3 ? HITS.length - 1 : i % HITS.length], p = lerp(a, b, R()), w = R() * 6.283, s = .5 + 1.1 * R(); at.push(...p); v.push(Math.cos(w) * s, 1.6 + 2.2 * R(), Math.sin(w) * s); A.push(.42 + .30 * R(), R(), .014 + .018 * R(), 1); }
  const m = new THREE.ShaderMaterial({ ...SEE, uniforms: { ...colors(), tTime: clock },
    vertexShader: 'attribute vec3 at,v; attribute vec4 A; varying vec2 u; varying float k; uniform float tTime; void main(){ float l=fract(tTime/A.x*.9+A.y),t=l*A.x; vec3 c=at+v*t-vec3(0.,4.9*t*t,0.),d=v-vec3(0.,9.8*t,0.); u=position.xy; k=smoothstep(0.,.1,l)*smoothstep(1.,.8,l); vec4 q=viewMatrix*modelMatrix*vec4(c,1.); vec3 e=mat3(viewMatrix)*d; vec2 y=normalize(e.xy+vec2(0.,1e-4)),x=vec2(-y.y,y.x); q.xy+=x*position.x*A.z+y*position.y*A.z*(1.+.45*length(d)); gl_Position=projectionMatrix*q; }',
    fragmentShader: `varying vec2 u; varying float k; uniform vec3 body,shine; void main(){ float d=dot(u,u); if(d>1.) discard; gl_FragColor=vec4(mix(shine,body,d*.6),(1.-d*d)*k*.9);${END} }` });
  const o = cards(at.length / 3, { at: [3, at], v: [3, v], A: [4, A] }, m, [72, 42, -164, 14]); o.renderOrder = 6; return o;
}
// spores: small soft lights that rise, turn and go out again. Most of them round the hall, some lead down the way in
export function spores(clock) {
  const n = 120, at = [], A = [], K = [], C = L.spore.map(c => new THREE.Color(c)); for (let i = 0; i < n; i++) { const way = i < 14; at.push(...(way ? [103 + 22 * R(), 0, 0] : [66 + 38 * R(), 36.4 + 9 * R() ** 1.5, -166 + 33 * R()])); if (way) { const x = at.at(-3), t = (x - 103) / 22; at[at.length - 2] = 37.2 + 1.2 * t + 2 * R(); at[at.length - 1] = -140 + 12.5 * t + 3 * (R() - .5); } A.push(.022 + .034 * R() ** 2, R(), R(), way ? .8 : 1.6); C[i % C.length].toArray(K, i * 3); }
  const m = new THREE.ShaderMaterial({ ...SEE, blending: THREE.AdditiveBlending, uniforms: { tTime: clock },
    vertexShader: 'attribute vec3 at,tint; attribute vec4 A; varying vec2 u; varying vec3 c; uniform float tTime; void main(){ float t=tTime,l=fract(t*(.035+.03*A.y)+A.z); vec3 p=at+vec3(sin(t*.23+A.y*40.)*A.w,l*2.6*A.w-1.,cos(t*.19+A.z*31.)*A.w)+.18*vec3(sin(t*1.1+A.z*20.),sin(t*.9+A.y*20.),cos(t*1.3+A.y*9.)); u=position.xy; vec4 q=viewMatrix*modelMatrix*vec4(p,1.); c=tint*sin(l*3.14159)*(.55+.45*sin(t*(1.2+A.y)+A.z*30.))*smoothstep(1.5,7.,-q.z); q.xy+=position.xy*A.x*3.2; gl_Position=projectionMatrix*q; }',
    fragmentShader: 'varying vec2 u; varying vec3 c; void main(){ float d=length(u); if(d>1.) discard; float k=smoothstep(.36,.22,d)*.9+.34*pow(1.-d,2.2); gl_FragColor=vec4(c*k,1.);\n#include <colorspace_fragment>\n }' });
  const o = cards(n, { at: [3, at], A: [4, A], tint: [3, K] }, m, [88, 41, -148, 45]); o.renderOrder = 7; return o;
}
