// THE NEW BELLWAKE VALE, its water: the sea to the horizon, the stream on every level and the falls between them. Heights: STREAM, POND, BASINS in shape.js.
import * as THREE from 'three';
import { SEA } from '../../data/land/newvale/colors.js';
import { smoothLine } from '../tunnels.js';

const NOISE = 'float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }';
export function createWater({ root, land, H, clock, sunDir }) {
  const col = v => ({ value: new THREE.Color(v) }), fog = { fogColor: { value: new THREE.Color() }, fogDensity: { value: .0013 } };
  // ---- the sea: how deep it is comes from the ground's own grid, packed into a small picture ----
  const [x0, z0, x1, z1] = land.bounds, S = 256, depth = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const y = H.groundAt(x0 + (x1 - x0) * (i + .5) / S, z0 + (z1 - z0) * (j + .5) / S), k = (j * S + i) * 4; depth[k] = Math.max(0, Math.min(255, (y + 7) / 8 * 255)); depth[k + 3] = 255; }
  const map = new THREE.DataTexture(depth, S, S); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const sea = new THREE.Mesh(new THREE.CircleGeometry(880, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...fog, t: clock, map: { value: map }, box: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) }, deep: col(SEA.deep), body: col(SEA.body), near: col(SEA.near), foam: col(SEA.foam), sky: col(SEA.sky), sun: { value: sunDir.clone().normalize() } },
    vertexShader: 'varying vec3 w; varying vec2 p; varying float vFogDepth; void main(){ p=position.xz; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 m=viewMatrix*q; vFogDepth=-m.z; gl_Position=projectionMatrix*m; }',
    fragmentShader: `varying vec3 w; varying vec2 p; varying float vFogDepth; uniform float t,fogDensity; uniform sampler2D map; uniform vec4 box; uniform vec3 deep,body,near,foam,sky,sun,fogColor; ${NOISE}
      void main(){ vec2 u=(p-box.xy)/box.zw; float inn=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.),d=mix(7.,7.-texture2D(map,u).r*8.,inn); float far=length(cameraPosition-w),calm=1.-smoothstep(40.,260.,far);
        float a=n2(p*.16+vec2(t*.22,t*.13)),b=n2(p*.47-vec2(t*.31,-t*.2)),wv=(a*.65+b*.35); vec3 c=mix(near,body,smoothstep(.2,3.4,d)); c=mix(c,deep,smoothstep(2.6,7.,d)); c*=.90+.24*wv;
        vec3 v=normalize(cameraPosition-w); float fres=pow(1.-max(0.,v.y),4.); c=mix(c,sky,fres*.55); vec3 n=normalize(vec3((a-.5)*.5+(b-.5)*.4,1.,(b-.5)*.5)); c+=vec3(1.,.9,.7)*pow(max(0.,dot(reflect(-v,n),sun)),60.)*.55*(.4+.6*calm);
        float roll=sin(d*2.6+t*.8+a*5.); c=mix(c,foam,smoothstep(.72,.98,roll)*smoothstep(2.6,.5,d)*.7*smoothstep(.35,.6,b+.2)); c=mix(c,foam,smoothstep(.34,.0,d)*.7);
        float al=mix(.50,.94,smoothstep(.1,2.6,d)); al=mix(al,1.,fres*.6); if(d<-.05) discard; c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth)); gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
      }` })); sea.position.y = 0; sea.frustumCulled = false; sea.renderOrder = 2; sea.name = 'nv:sea'; root.add(sea);
  // ---- the stream: a ribbon on each level, a sheet of water from the lip of one to the start of the next, round pools at their feet ----
  const pos = [], uv = [], idx = [], quad = (a, b, c, d, ua, ub) => { const n = pos.length / 3; pos.push(...a, ...b, ...c, ...d); uv.push(0, ua[0], ua[1], 1, ua[0], ua[1], 0, ub[0], ub[1], 1, ub[0], ub[1]); idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); };          // uv: across, along, 0 = flat to 1 = falling
  let run = 0; const lines = land.stream.map(s => smoothLine(s.pts, 2)), wide = land.stream.map(s => s.w); lines.forEach((P, n) => { if (n < lines.length - 1) { const e = P.findIndex((p, i) => i > 4 && H.groundAt(p[0], p[1]) < p[2] - 1.3); if (e > 0) P.length = e + 1; } });          // a stream ends where the ground falls away
  const across = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  lines.forEach((P, n) => { const half = wide[n] / 2 + .8; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], A = across(P, i - 1), B = across(P, i), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (p, o, s) => [p[0] + o[0] * half * s, p[2], p[1] + o[1] * half * s]; quad(at(a, A, -1), at(a, A, 1), at(b, B, -1), at(b, B, 1), [run, 0], [run += l, 0]); }
    const next = lines[n + 1]; if (!next) return; const a = P.at(-1), b = next[0], A = across(P, P.length - 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, drop = a[2] - b[2], N = 12, reach = Math.min(l, 5.2); let was = null;
    for (let i = 0; i <= N; i++) { const k = i / N, out = reach * Math.sqrt(k), w = (wide[n] / 2 + .8) * (1 - .16 * Math.min(1, k * 4)), px = a[0] + dx * out, pz = a[1] + dz * out, p = [px, Math.max(a[2] - drop * k, k < .95 ? Math.min(a[2], H.groundAt(px, pz) + .35) : -99), pz], q = [[p[0] + A[0] * w, p[1], p[2] + A[1] * w], [p[0] - A[0] * w, p[1], p[2] - A[1] * w]]; if (was) quad(was[1], was[0], q[1], q[0], [run, 1], [run += drop / N * .55, 1]); was = q; } });
  for (const b of [land.pond, ...land.basins]) for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, c = (i + 1) / 28 * 6.2832, r = b.r + .5, y = b.y + .015; quad([b.at[0], y, b.at[1]], [b.at[0], y, b.at[1]], [b.at[0] + Math.sin(a) * r, y, b.at[1] + Math.cos(a) * r], [b.at[0] + Math.sin(c) * r, y, b.at[1] + Math.cos(c) * r], [0, .001], [b.r * .4, .001]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv3', new THREE.Float32BufferAttribute(uv, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const brook = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, uniforms: { ...fog, t: clock, body: col(SEA.body), near: col(SEA.near), foam: col(SEA.foam), sky: col(SEA.sky) },
    vertexShader: 'attribute vec3 uv3; varying vec3 u,w; varying float vFogDepth; void main(){ u=uv3; vec4 q=modelMatrix*vec4(position,1.); w=vec3(position.x,q.y,position.z); vec4 m=viewMatrix*q; vFogDepth=-m.z; gl_Position=projectionMatrix*m; }',
    fragmentShader: `varying vec3 u,w; varying float vFogDepth; uniform float t,fogDensity; uniform vec3 body,near,foam,sky,fogColor; ${NOISE}
      void main(){ float fall=smoothstep(.3,.7,u.z),speed=mix(1.3,6.5,fall); float a=n2(vec2(u.x*mix(3.,9.,fall)+w.x*.15,(u.y-t*speed)*mix(.55,.22,fall))),b=n2(vec2(u.x*mix(7.,22.,fall),(u.y-t*speed*1.2)*mix(1.4,.5,fall))); float edge=min(u.x,1.-u.x);
        vec3 c=mix(body,near,.35+.5*a); c=mix(c,foam,mix(.55*smoothstep(.70,.86,a*.6+b*.5),.35+.6*smoothstep(.30,.75,a*.5+b*.55),fall)); c=mix(c,sky,.12); float al=mix(.78,.93,fall); if(u.z<.0005||u.z>.01) al*=smoothstep(0.,mix(.10,.06,fall),edge+.03*(b-.5)); c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth)); gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
      }` })); brook.name = 'nv:stream'; brook.renderOrder = 3; root.add(brook);
  // spray at the foot of each fall: soft puffs that stand and breathe
  const puffs = [], art = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 2, 32, 32, 31); f.addColorStop(0, 'rgba(255,255,255,.55)'); f.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mist = new THREE.SpriteMaterial({ map: art, color: SEA.foam, transparent: true, depthWrite: false, opacity: .5 }); for (let n = 1; n < lines.length; n++) for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(mist), p = lines[n][0]; s.position.set(p[0] + (i - 2) * 1.5, p[2] + 1 + (i % 2) * .8, p[1] - .6 + (i % 3) * .5); s.userData.k = i * 1.7 + n; puffs.push(s); root.add(s); }
  return { frame() { for (const s of puffs) { const k = Math.sin(clock.value * 1.3 + s.userData.k); s.scale.setScalar(4.2 + .8 * k); } } };
}
