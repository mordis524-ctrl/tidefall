// The Dawdle (a brook), Napwater (its lake) and Spillover Falls. One painted water for all three (until Dec 25 three pieces that only overlapped). Colors: WATER in js/data/land/bloomColors.js.
import * as THREE from 'three';
import { stepsAlong } from '../mesh.js';
import { WATER as W, AIR } from '../../data/land/bloomColors.js';
import { seen } from '../looks.js';
import { pot, ramp, stream } from './flora.js';

const PADS = W.pads, LOTUS = W.lotus;

export function createWater({ land, H, root, sunDir }) {
  const time = { value: 0 }, col = v => ({ value: new THREE.Color(v) }), U = { t: time, deep: col(W.deep), body: col(W.body), light: col(W.light), foam: col(W.foam), sky: col(AIR.mid), seen };
  const NOISE = `float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    float net(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 o=vec2(x,y); vec2 q=o+.5+.4*vec2(sin(t*.9+6.28*h2(i+o)),cos(t*.8+6.28*h2(i+o+7.)))-f; float d=dot(q,q); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return smoothstep(.20,.0,b-a); }`;
  const make = (body, extra = {}) => new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, ...extra,
    vertexShader: 'attribute vec2 lie; varying vec2 v; varying vec3 w; varying float lift; uniform vec3 seen; void main(){ v=lie; w=position; vec4 p=modelMatrix*vec4(position,1.); lift=p.z-seen.z; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec2 v; varying vec3 w; varying float lift; uniform float t; uniform vec3 deep,body,light,foam,sky,seen; ${NOISE}\nvoid main(){ ${body} gl_FragColor=vec4(c,a);
#include <colorspace_fragment>\n}` });
  const geo = (pos, lie, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('lie', new THREE.Float32BufferAttribute(lie, 2)); g.setIndex(idx); g.computeBoundingSphere(); return g; };
  const add = (g, m, order, name) => { const o = new THREE.Mesh(g, m); o.renderOrder = order; o.name = name; root.add(o); return o; };
  // ---------- brook, lake and pool are one surface: a fine grid that knows at every corner how deep it is, how it flows and how wild it is. Where the ground comes out, the water ends, so the shore is always the real shore ----------
  {
    const S = .5, L = land.lake, P = land.brook, cells = new Map(), run = [0]; for (let i = 1; i < P.length; i++) run.push(run[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const line = stepsAlong(P, 1), bed = []; { let y = 6.72; for (const [x, z] of line) bed.push(y = Math.max(L.y, Math.min(y, H.groundAt(x, z) + .46))); for (let n = 0; n < 6; n++) for (let i = 1; i < bed.length - 1; i++) bed[i] = (bed[i - 1] + bed[i] * 2 + bed[i + 1]) / 4; }
    const at = (x, z) => {                                               // the surface over one spot: [height, flow x, flow z, wild]
      let y = -99, fx = 0, fz = 0, wild = 0, m = 1e9; for (const [a, b] of line) m = Math.min(m, (a - x) ** 2 + (b - z) ** 2);
      const pool = Math.hypot(x - 65.4, z + 26), lake = Math.hypot(x - L.at[0], (z - L.at[1]) * 1.12);
      if (m < 30) { let n = 0, sum = 0; for (let k = 0; k < line.length; k++) { const d = (line[k][0] - x) ** 2 + (line[k][1] - z) ** 2 - m; if (d > 14) continue; const u = Math.exp(-d / 2.6), a = line[Math.max(0, k - 1)], b = line[Math.min(line.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, fall = Math.min(1, Math.max(0, bed[Math.max(0, k - 2)] - bed[Math.min(bed.length - 1, k + 2)]) * 1.6), q = 1.1 + fall; n += u; sum += bed[k] * u; fx += (b[0] - a[0]) / l * q * u; fz += (b[1] - a[1]) / l * q * u; wild += (.16 + .6 * fall) * u; } y = sum / n; fx /= n; fz /= n; wild /= n; }
      if (pool < 9.5) { const c = Math.min(1, Math.max(0, (8.5 - pool) / 4)); y = y < -9 ? 6.72 : y + (6.72 - y) * c; fx *= 1 - c * .7; fz = fz * (1 - c * .7) + .25 * c; wild = Math.max(wild * (1 - c), Math.max(0, 1 - Math.hypot(x - 65.9, z + 30.2) / 5.5)); }
      if (lake < L.r + 7) { const c = Math.min(1, Math.max(0, (L.r + 3 - lake) / 7)); y = y < -9 ? L.y : y + (L.y - y) * c; fx *= 1 - c; fz *= 1 - c; wild *= 1 - c; }
      return y < -9 ? null : [y, fx, fz, wild];
    };
    const pos = [], deep = [], flow = [], idx = [], corner = (i, j) => { const key = i * 8192 + j; let v = cells.get(key); if (v !== undefined) return v; const x = i * S, z = j * S, w = at(x, z); if (!w) { cells.set(key, -1); return -1; } v = pos.length / 3; pos.push(x, w[0], z); deep.push(w[0] - H.groundAt(x, z)); flow.push(w[1], w[2], w[3]); cells.set(key, v); return v; };
    const boxes = [[L.at[0] - L.r - 7, L.at[1] - L.r - 5, L.at[0] + L.r + 7, L.at[1] + L.r + 5], [55, -34.5, 76, -15]]; for (let i = 1; i < P.length; i++) boxes.push([Math.min(P[i][0], P[i - 1][0]) - 5.5, Math.min(P[i][1], P[i - 1][1]) - 5.5, Math.max(P[i][0], P[i - 1][0]) + 5.5, Math.max(P[i][1], P[i - 1][1]) + 5.5]);
    const done = new Set(); for (const [a, b, c, d] of boxes) for (let j = Math.floor(b / S); j < d / S; j++) for (let i = Math.floor(a / S); i < c / S; i++) { const key = i * 8192 + j; if (done.has(key)) continue; done.add(key); const q = [corner(i, j), corner(i + 1, j), corner(i, j + 1), corner(i + 1, j + 1)]; if (q.some(v => v < 0) || q.every(v => deep[v] < -.06)) continue; idx.push(q[0], q[2], q[1], q[1], q[2], q[3]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('deep', new THREE.Float32BufferAttribute(deep, 1)); g.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 3)); g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, shore: col(W.shore), sun: { value: sunDir.clone().normalize() }, sunC: col(AIR.warm) }, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
      vertexShader: 'attribute float deep; attribute vec3 flow; varying float dp; varying vec3 fl,w; void main(){ dp=deep; fl=flow; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying float dp; varying vec3 fl,w; uniform float t; uniform vec3 deep,body,light,foam,sky,shore,sun,sunC; ${NOISE}
        float fbm(vec2 p){ return n2(p)*.55+n2(p*2.1+5.)*.30+n2(p*4.3+1.)*.15; }
        void main(){ if(dp<-.05) discard; vec2 p=w.xz; float calm=1.-smoothstep(.1,.8,length(fl.xy)); vec2 d=fl.xy/max(.2,length(fl.xy)),n=vec2(-d.y,d.x);
          float a1=fract(t*.42),a2=fract(t*.42+.5),mixer=abs(a1*2.-1.); vec2 q1=p-fl.xy*a1*2.4,q2=p-fl.xy*a2*2.4+13.7;                         // what floats on it is carried along, and fades over before it is stretched
          float r1=mix(fbm(vec2(dot(q1,n)*1.9,dot(q1,d)*.42)),fbm(vec2(dot(q2,n)*1.9,dot(q2,d)*.42)),mixer); float still=fbm(p*.33+vec2(t*.05,t*.03)),wob=mix(r1,still,calm);
          float z=dp+.10*(wob-.5); vec3 c=mix(shore,light,smoothstep(.0,.16,z)); c=mix(c,body,smoothstep(.10,.55,z)); c=mix(c,deep,smoothstep(.55,1.9,z+.3*(still-.5)));
          float k=net(p*.85+.30*vec2(sin(p.y*1.1+t*.6),cos(p.x*1.2-t*.5)))*net(p*.62+vec2(4.+t*.06,t*.04)+.3*vec2(cos(p.y*.9-t*.4),sin(p.x+t*.5))); c+=light*k*.55*smoothstep(1.7,.25,z)*mix(.35,1.,calm);                          // sun nets on the ground of the shallows
          vec3 V=normalize(cameraPosition-w),N=normalize(vec3(.16*(fbm(p*1.3+t*.25)-.5)*2.,1.,.16*(fbm(p*1.3+31.-t*.22)-.5)*2.)); float fr=.05+.95*pow(1.-max(0.,dot(N,V)),4.); vec3 R=reflect(-V,N); vec3 up=mix(sky,vec3(1.),smoothstep(.50,.78,fbm(p*.055+R.xz*.9+vec2(t*.008,0.)))*.75); c=mix(c,up,clamp(fr+.16*calm*smoothstep(.3,1.2,z),0.,.85));
          c+=sunC*pow(max(0.,dot(R,sun)),220.)*1.2; float glint=smoothstep(.80,.86,n2(p*3.1+vec2(t*.6,-t*.35)))*smoothstep(.62,.80,n2(p*.7-t*.12)); c+=glint*.40*calm;
          float streak=smoothstep(.60,.74,r1)*(1.-calm); c=mix(c,foam,streak*.62*(.45+fl.z)); float fr1=fbm(p*1.5+vec2(sin(t*.7)*.3,-t*.8)),churn=smoothstep(.46,.60,fr1+fl.z*.34-.12); c=mix(c,foam,churn*smoothstep(.30,.75,fl.z)*.85);
          float e=z+.05*(n2(p*2.3+t*.2)-.5)+.022*sin(t*.9+p.x*.6+p.y*.4); float rim=1.-smoothstep(.02,.085,e),wave=smoothstep(.17,.20,e)*(1.-smoothstep(.215,.25,e))*smoothstep(.35,.6,n2(p*.9+3.)); c=mix(c,foam,max(rim*.80,wave*.55)*mix(1.,.35,smoothstep(.12,.0,fwidth(dp)*8.)));
          float a=mix(.55,.95,smoothstep(.05,.8,z)); a=max(a,max(rim,wave)*.95); a*=smoothstep(-.05,.0,dp); gl_FragColor=vec4(c,a);
#include <colorspace_fragment>
        }` });
    const o = new THREE.Mesh(g, m); o.renderOrder = -6; o.name = 'water'; o.userData.painted = true; root.add(o);
    // lily pads on Napwater, a few of them in flower
    const b = pot(), r = stream(17); for (let i = 0, n = 0; i < 400 && n < 34; i++) { const a = r() * 6.283, d = L.r * (.35 + .62 * Math.sqrt(r())), x = L.at[0] + Math.sin(a) * d, z = L.at[1] + Math.cos(a) * d / 1.12, z0 = L.y - H.groundAt(x, z), group = Math.sin(a * 3 + 1) > .1; if (z0 < .25 || !group) continue; n++;
      const q = .42 + .52 * r(), turn = r() * 6.28, o0 = b.n, y = L.y + .035 + .01 * r(), K = 16; b.v(x, y, z, ramp(PADS, .35)); for (let k = 0; k <= K; k++) { const u = turn + .28 + k / K * (6.283 - .56), c = Math.cos(u), s = Math.sin(u), w = 1 + .04 * Math.sin(k * 3); b.v(x + c * q * w, y + .03 + .02 * Math.sin(k * 2), z + s * q * w, ramp(PADS, .55 + .35 * (s * -.5 + c * -.4 + .3) + .1 * (k % 2))); } for (let k = 0; k < K; k++) b.idx.push(o0, o0 + 2 + k, o0 + 1 + k);
      if (n % 4 === 0) for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 8 - ring; k++) { const u = (k + ring * .5) / (8 - ring) * 6.283, c = Math.cos(u), s = Math.sin(u), l = (.40 - .09 * ring), h = .10 + .13 * ring, o1 = b.n; b.v(x, y + .04, z, ramp(LOTUS, .1)); b.v(x + c * l * .55 - s * .09, y + .04 + h * .6, z + s * l * .55 + c * .09, ramp(LOTUS, .45 + .1 * ring)); b.v(x + c * l * .55 + s * .09, y + .04 + h * .6, z + s * l * .55 - c * .09, ramp(LOTUS, .45 + .1 * ring)); b.v(x + c * l, y + .04 + h * 1.5, z + s * l, ramp(LOTUS, .95)); b.idx.push(o1, o1 + 1, o1 + 2, o1 + 1, o1 + 3, o1 + 2); } }
    const pads = new THREE.Mesh(b.done(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); pads.receiveShadow = true; pads.userData.painted = true; pads.name = 'pads'; root.add(pads);
  }
  // ---------- the falls: three sheets of water, one behind the other, torn into strands, and where they land a boil of foam and slow mist ----------
  {
    const N = 26, K = 14, top = 22.3, low = 6.2, FALL = `float e=abs(v.x),s=v.y; vec2 p=vec2(v.x*2.2+own*7.+.9*(n2(vec2(v.x*1.3+own*5.,s*.34-t*.55))-.5)+.35*(n2(vec2(v.x*4.,s*.9-t*1.3))-.5),s); float a1=n2(vec2(p.x*2.6,s*.30-t*1.15)),a2=n2(vec2(p.x*6.5+3.,s*.62-t*1.9)),a3=n2(vec2(p.x*15.,s*1.1-t*2.8)); float body_=a1*.5+a2*.32+a3*.18; vec3 c=mix(deep,body,smoothstep(.18,.40,body_)); c=mix(c,light,smoothstep(.38,.56,body_)); c=mix(c,foam*.94,smoothstep(.60,.76,body_)*.85);
        float down=s/14.; c=mix(c,foam*.94,smoothstep(.74,1.04,down+.55*(a2-.5)+.25*(a3-.5))*.75+smoothstep(.10,.0,down)*.35); c*=mix(.70,1.,smoothstep(.0,.55,abs(e-.15)+.7*(a1-.3)))*(.86+.10*sin(v.x*3.+1.)); float tear=e+.42*(a2-.5)+.22*(a3-.5)+.25*down*(a1-.4); float a=(1.-smoothstep(.62,.86,tear))*(own<.5?.96:.80); a*=mix(1.,smoothstep(.30,.46,body_),smoothstep(.25,.9,down)*(own<.5?.35:.85)); a*=1.-smoothstep(.93,1.,down);`;
    const pos = [], lie = [], own = [], idx = []; for (const [cx, w, zo, o] of [[67, 2.5, 0, 0], [65.1, 1.15, .55, 1], [68.9, 1.0, .5, 2], [67.3, 1.5, .95, 3]]) { const B = pos.length / 3; for (let k = 0; k <= N; k++) { const s = k / N, y = top - (top - low) * s ** 1.6, fz = -40.4 + zo + 9.6 * s ** .85; for (let i = 0; i <= K; i++) { const e = i / K * 2 - 1; pos.push(cx - 1.1 * s + e * w * (1 + .55 * s), y + .10 * Math.sin(e * 9 + k), fz - .7 * e * e * s + .22 * Math.sin(e * 6 + o * 2) * s); lie.push(e, s * 14); own.push(o); } } for (let k = 0; k < N; k++) for (let i = 0; i < K; i++) { const a = B + k * (K + 1) + i; idx.push(a, a + 1, a + K + 1, a + 1, a + K + 2, a + K + 1); } }
    const g = geo(pos, lie, idx); g.setAttribute('kind', new THREE.Float32BufferAttribute(own, 1));
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, vertexShader: 'attribute vec2 lie; attribute float kind; varying vec2 v; varying vec3 w; varying float lift,own; uniform vec3 seen; void main(){ v=lie; own=kind; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; lift=p.z-seen.z; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec2 v; varying vec3 w; varying float lift,own; uniform float t; uniform vec3 deep,body,light,foam,sky,seen; ${NOISE}\nvoid main(){ ${FALL} vec2 h=w.xz-seen.xz; float under=smoothstep(4.5,2.6,length(vec2(h.x,lift)))*step(length(vec2(w.x-67.,seen.z+34.)),4.6); a*=1.-.72*under; if(a<.01) discard; gl_FragColor=vec4(c,a);
#include <colorspace_fragment>\n}` }); add(g, m, 5, 'falls');
    { const k = m.clone(); k.uniforms = m.uniforms; k.colorWrite = false; k.depthWrite = true; k.transparent = false; k.fragmentShader = m.fragmentShader.replace('if(a<.01) discard;', 'if(e>(own<.5?.90:.74)||under>.05) discard;'); k.transparent = true; add(g, k, 7, 'fallsDepth'); }          // hides the cave behind it from the contact shade
    // mist and foam where it lands
    const n = 60, sg = new THREE.InstancedBufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); sg.setIndex([0, 1, 2, 0, 2, 3]); const ph = new Float32Array(n * 4).map(() => Math.random()); sg.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 4)); sg.instanceCount = n;
    const o = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: U, vertexShader: 'attribute vec4 ph; varying vec2 u; varying float k,big; uniform float t; void main(){ big=step(.45,ph.w); float l=fract(t*mix(.62,.16,big)+ph.x); vec3 p=vec3(66.1+(ph.y-.5)*mix(6.2,8.,big),6.75+l*mix(1.1,4.6,big),-30.9+(ph.z-.35)*3.+l*mix(1.2,2.6,big)); vec4 c=viewMatrix*modelMatrix*vec4(p,1.); float r=ph.z*6.3+l*1.2; c.xy+=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy*mix(.7+1.1*l,3.+4.5*l,big); u=position.xy*2.; k=(1.-l)*smoothstep(0.,.18,l)*mix(.42,.085,big); gl_Position=projectionMatrix*c; }', fragmentShader: `varying vec2 u; varying float k,big; uniform float t; uniform vec3 foam,light; ${NOISE} void main(){ float d=length(u),q=n2(u*2.2+k*9.); float a=smoothstep(1.,.15,d+.45*(q-.5)); gl_FragColor=vec4(mix(foam*.95,light,.30*q),a*k); \n#include <colorspace_fragment>\n}` }));
    o.frustumCulled = false; o.renderOrder = 6; o.name = 'spray'; root.add(o);
  }
  return { frame(cam, dt, t) { time.value = t; } };
}
