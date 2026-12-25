// The Dawdle (a brook), Napwater (its lake) and Spillover Falls. One painted water for all three. Colors: WATER in js/data/land/bloomColors.js.
import * as THREE from 'three';
import { ribbon } from '../heights.js';
import { stepsAlong } from '../mesh.js';
import { WATER as W, AIR } from '../../data/land/bloomColors.js';
import { seen } from '../looks.js';

export function createWater({ land, H, root }) {
  const time = { value: 0 }, col = v => ({ value: new THREE.Color(v) }), U = { t: time, deep: col(W.deep), body: col(W.body), light: col(W.light), foam: col(W.foam), sky: col(AIR.mid), seen };
  const NOISE = `float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    float net(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 o=vec2(x,y); vec2 q=o+.5+.4*vec2(sin(t*.9+6.28*h2(i+o)),cos(t*.8+6.28*h2(i+o+7.)))-f; float d=dot(q,q); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return smoothstep(.16,.02,b-a); }`;
  const make = (body, extra = {}) => new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, ...extra,
    vertexShader: 'attribute vec2 lie; varying vec2 v; varying vec3 w; varying float lift; uniform vec3 seen; void main(){ v=lie; w=position; vec4 p=modelMatrix*vec4(position,1.); lift=p.z-seen.z; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec2 v; varying vec3 w; varying float lift; uniform float t; uniform vec3 deep,body,light,foam,sky,seen; ${NOISE}\nvoid main(){ ${body} gl_FragColor=vec4(c,a);
#include <colorspace_fragment>\n}` });
  const geo = (pos, lie, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('lie', new THREE.Float32BufferAttribute(lie, 2)); g.setIndex(idx); g.computeBoundingSphere(); return g; };
  const add = (g, m, order, name) => { const o = new THREE.Mesh(g, m); o.renderOrder = order; o.name = name; root.add(o); return o; };
  // ---------- the brook ----------
  {
    const line = stepsAlong(land.brook, 1.2), R = ribbon(line, 4.6), pos = [], lie = [], idx = []; let y0 = 6.62;
    R.forEach((p, i) => { const y = y0 = Math.min(y0, H.groundAt(line[i][0], line[i][1]) + .42); for (const [q, e] of [[p.l, -1], [line[i], 0], [p.r, 1]]) { pos.push(q[0], y, q[1]); lie.push(e, p.s); } });
    for (let i = 1; i < R.length; i++) for (const e of [0, 1]) { const a = (i - 1) * 3 + e, b = i * 3 + e; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    add(geo(pos, lie, idx), make(`float e=abs(v.x),q=n2(vec2(v.x*3.,v.y*.55-t*.9)),s=n2(vec2(v.x*9.,v.y*.8-t*2.2)); vec3 c=mix(deep,body,smoothstep(.1,.8,e+.4*q)); c=mix(c,light,.30*net(vec2(v.x*2.2,v.y*.8-t*.7))); c=mix(c,foam,smoothstep(.70,.80,s)*.75); float rim=e+.10*sin(v.y*1.7+t)+.10*q; c=mix(c,foam,smoothstep(.66,.74,rim)*(1.-smoothstep(.80,.88,rim))*.9); float a=(1.-smoothstep(.84,.95,rim))*.86*smoothstep(2.,4.,v.y);`), -6, 'brook');
  }
  // ---------- the lake, and the pool under the falls ----------
  const disc = (x, z, r, y, sq = 1) => { const pos = [x, y, z], lie = [0, 0], idx = []; for (let k = 1; k <= 6; k++) for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832; pos.push(x + Math.sin(a) * r * k / 6, y, z + Math.cos(a) * r * k / 6 * sq); lie.push(k / 6, a); } for (let i = 0; i < 48; i++) { const j = (i + 1) % 48; idx.push(0, 1 + i, 1 + j); for (let k = 0; k < 5; k++) { const a = 1 + k * 48 + i, b = 1 + k * 48 + j; idx.push(a, a + 48, b, b, a + 48, b + 48); } } return geo(pos, lie, idx); };
  const L = land.lake, still = `float g=n2(w.xz*.25+t*.05),edge=v.x+.05*sin(v.y*5.+1.)+.035*sin(v.y*11.+2.)+.012*sin(v.y*7.+t*.9); vec3 c=mix(deep,body,smoothstep(.25,.9,edge+.25*g)); c=mix(c,sky,.35*smoothstep(.45,.7,n2(vec2(w.x*.08-t*.03,w.z*.22)))); c=mix(c,light,.32*net(w.xz*.55+.35*vec2(sin(w.z*.7+t*.5),cos(w.x*.6)))*smoothstep(.55,.95,edge)); float ring=sin(edge*46.-t*1.1)*smoothstep(.72,.95,edge); c=mix(c,foam,smoothstep(.55,.8,ring)*.7+smoothstep(.93,.96,edge)); c+=.28*smoothstep(.80,.84,n2(w.xz*2.6+vec2(t*.5,0.)))*smoothstep(.5,.8,g); float a=(1.-smoothstep(.985,1.03,edge))*mix(.93,.72,smoothstep(.5,1.,edge));`;
  add(disc(L.at[0], L.at[1], L.r + 1.2, L.y, 1 / 1.12), make(still + ' if(a<.45) discard;', { depthWrite: true }), -6, 'lake'); add(disc(65.4, -26, 6.2, 6.75), make(still + ' if(a<.45) discard;', { depthWrite: true }), -5, 'pool');
  // ---------- the falls ----------
  {
    const [x, z] = [67, -38.4], pos = [], lie = [], idx = [], N = 16, K = 8, top = 22.2, low = 6.5;
    for (let k = 0; k <= N; k++) { const s = k / N, y = top - (top - low) * s ** 1.6, fz = z - 2 + 9.6 * s ** .85; for (let i = 0; i <= K; i++) { const e = i / K * 2 - 1; pos.push(x - 1.2 * s + e * (2.2 + 1.1 * s), y, fz - .7 * e * e * s); lie.push(e, s * 14); } }
    for (let k = 0; k < N; k++) for (let i = 0; i < K; i++) { const a = k * (K + 1) + i; idx.push(a, a + 1, a + K + 1, a + 1, a + K + 2, a + K + 1); }
    add(geo(pos, lie, idx), make(`float e=abs(v.x),s=n2(vec2(v.x*7.,v.y*.35-t*2.4)),q=n2(vec2(v.x*17.,v.y*.7-t*3.6)); vec3 c=mix(body,light,smoothstep(.3,.7,s)); c=mix(c,foam,smoothstep(.54,.70,q*.6+s*.4)*.85); c=mix(c,deep,.35*smoothstep(.4,.2,s)); c=mix(c,foam,smoothstep(12.,14.,v.y)*.6); float a=(1.-smoothstep(.72,1.,e+.35*(q-.4)))*.94; vec2 h=w.xz-seen.xz; float under=smoothstep(4.5,2.6,length(vec2(h.x,lift)))*step(length(vec2(w.x-67.,seen.z+34.)),4.6); a*=1.-.72*under; if(a<.12) discard;`, { depthWrite: true }), 5, 'falls');
    // spray where it lands
    const n = 34, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const ph = new Float32Array(n * 3).map(() => Math.random()); g.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 3)); g.instanceCount = n;
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: U, vertexShader: 'attribute vec3 ph; varying vec2 u; varying float k; uniform float t; void main(){ float l=fract(t*.45+ph.x); vec3 p=vec3(65.8+(ph.y-.5)*6.4,6.8+l*2.6,-30.6+(ph.z-.2)*3.+l*1.6); vec4 c=viewMatrix*modelMatrix*vec4(p,1.); c.xy+=position.xy*(1.+3.2*l); u=position.xy*2.; k=(1.-l)*smoothstep(0.,.15,l); gl_Position=projectionMatrix*c; }', fragmentShader: 'varying vec2 u; varying float k; uniform vec3 foam; void main(){ float a=smoothstep(1.,.2,length(u)); gl_FragColor=vec4(foam,a*k*.15); \n#include <colorspace_fragment>\n}' }));
    o.frustumCulled = false; o.renderOrder = 6; o.name = 'spray'; root.add(o);
  }
  return { frame(cam, dt, t) { time.value = t; } };
}
