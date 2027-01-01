// THE CRABS ALONG THE WATER, and the wave that takes them (switch `threeDays`). Places: AT.stare in js/data/dayOne/story.js
//   const shore = createShore({ root, H, make, drop, turn })   make(kind, x, z) -> a creature that only stands there      shore.gather() one more crab a picture, out of sight, until all are there      shore.show(v)      shore.face(x, z)
//   shore.wave(k)   k 0..1: a wave rolls in over them, 1 = it is gone again, and so are they
import * as T from 'three';
import { AT } from '../../data/dayOne/story.js'; import { dice } from '../../data/land/northland/shape.js';
const S = Math.sin, C = Math.cos, ease = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
export function createShore({ root, H, make, drop, turn }) {
  const g = (x, z) => H.groundAt(x, z), edge = (x, h) => { let z = 66; while (z > 48 && g(x, z) < h) z -= .1; return z; }, R = AT.stare, [x0, x1] = R.line, all = [], places = Array.from({ length: R.n }, (_, i) => { const x = x0 + (x1 - x0) * (i + .5 + (dice(i, 3) - .5) * .5) / R.n; return [x, edge(x, .22 + .42 * dice(i, 9)), i % 5 === 1 || i % 7 === 4 ? 'clawCrab' : 'fishThief', .8 + .55 * dice(i, 5)]; });
  // the wave: a strip along the shore, every corner as many meters inland as `s` says
  const NX = 64, NS = 30, WIDE = [-52, 12], DEEP = [-9, 8.5], G = new T.PlaneGeometry(1, 1, NX, NS), P = G.attributes.position, base = [], foam = new Float32Array(P.count), sheet = new Float32Array(P.count), at = Array.from({ length: NX + 1 }, (_, i) => edge(WIDE[0] + (WIDE[1] - WIDE[0]) * i / NX, -.02));
  for (let j = 0; j <= NS; j++) for (let i = 0; i <= NX; i++) { const s = DEEP[0] + (DEEP[1] - DEEP[0]) * j / NS, x = WIDE[0] + (WIDE[1] - WIDE[0]) * i / NX, z = at[i] - s; base.push([x, z, s, g(x, z)]); } G.setAttribute('foam', new T.BufferAttribute(foam, 1)); G.setAttribute('sheet', new T.BufferAttribute(sheet, 1));
  const u = { time: { value: 0 }, lit: { value: 1 } }, mesh = new T.Mesh(G, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: 'attribute float foam,sheet; varying float vF,vS; varying vec2 w; varying float vY; void main(){ vF=foam; vS=sheet; w=position.xz; vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying float vF,vS,vY; varying vec2 w; uniform float time,lit; float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){ if(vS<.004) discard; float a=n(w*1.6+vec2(time*.5,time*.9)),b=n(w*4.3-vec2(time*.4,time*.2)),f=smoothstep(.42,.60,vF+.55*(a*.6+b*.4)-.28); vec3 deep=vec3(.045,.20,.27),thin=vec3(.20,.45,.47); vec3 c=mix(thin,deep,smoothstep(.05,.75,vS)); c=mix(c,vec3(1.,.72,.52),.20*smoothstep(.45,.8,a)); c=mix(c,vec3(1.,.93,.86),f*.92); gl_FragColor=vec4(c*lit,max(f*.95,smoothstep(.0,.35,vS)*.55+.34)*smoothstep(.0,.05,vS)); \n#include <colorspace_fragment>\n }` }));
  mesh.name = 'nl:dayWave'; mesh.userData.painted = true; mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = false; root.add(mesh); const shut = () => { P.array.fill(-50); P.needsUpdate = true; }; shut();
  const me = {
    all, mesh, get full() { return all.length >= places.length; }, gather() { if (me.full) return; const [x, z, kind, size] = places[all.length], e = make(kind, x, z); e.g.scale.setScalar(size); e.g.visible = false; all.push(e); },
    show(v) { for (const e of all) if (!e.dead) e.g.visible = v; }, face(x, z) { for (const e of all) turn(e, Math.atan2(x - e.g.position.x, z - e.g.position.z)); }, clear() { for (const e of all.splice(0)) drop(e); mesh.visible = false; },
    wave(k, dt) {
      u.time.value += dt; mesh.visible = k > 0 && k < 1; if (!mesh.visible) return; const inn = ease(0, .42, k), back = ease(.50, 1, k), front = -8.5 + 15.2 * inn - 14.5 * back, high = .95 * (1 - .62 * inn) * (1 - back);
      for (let i = 0; i < base.length; i++) { const [x, z, s, y] = base[i], f = front + .55 * S(x * .42) + .35 * S(x * 1.1 + 2), d = f - s/* meters behind its front */, lip = d > 0 ? Math.exp(-((d - 1.1) ** 2) / 1.5) : 0, film = d > 0 ? .16 * Math.min(1, d / .6) * (1 - .55 * back) : 0, h = d > 0 ? film + high * lip * Math.min(1, d / .8) : 0; const still = Math.max(y, -.03); P.setXYZ(i, x, still + h + (h ? .03 * S(x * 2.1 + s * 1.7 + u.time.value * 3) * Math.min(1, h * 5) : 0), z); sheet[i] = h; foam[i] = d > 0 ? Math.max(1 - d / 1.5, .55 * lip * (1 - back), .42 * back) : 0; }
      P.needsUpdate = true; G.attributes.foam.needsUpdate = G.attributes.sheet.needsUpdate = true;
      if (k > .40) for (const e of all) if (e.g.visible) e.g.visible = false;
    },
  };
  return me;
}
