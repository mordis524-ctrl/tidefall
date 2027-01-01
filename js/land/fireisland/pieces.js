// THE FIRE ISLAND, everything sculpted (ChatGPT's pieces, branch `originals`, fireisland/; packed by tools/atelier/fireisland/pack.py). One file, one picture, three paints: `paint` (wood, copper, stone, cloth), `glass` (the frozen waves), `glow` (the hot seams).
// Where they stand: js/data/land/fireisland/things.js. The same piece many times is one drawing.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLASS, LAVA } from '../../data/land/fireisland/colors.js';
import { paint, cols, names, mouthsOf, base, hero, NOISE, END } from './paint.js';
const DIR = new URL('../../../assets/models/blender/fireisland/', import.meta.url).href;
let file = null; const load = () => file ??= Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(DIR + 'pieces.glb'), new THREE.TextureLoader().loadAsync(DIR + 'paint.webp')]).then(([g, map]) => {
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4; const P = {}; g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { if (!o.isMesh) return; let q = o; while (q.parent && q.parent !== g.scene) q = q.parent; const s = o.geometry, n = s.attributes.position.count, out = new THREE.BufferGeometry(); for (const [k, z] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = s.attributes[k]; if (!a) continue; const f = new Float32Array(n * z); for (let i = 0; i < n; i++) for (let j = 0; j < z; j++) f[i * z + j] = a.getComponent(i, j); out.setAttribute(k, new THREE.BufferAttribute(f, z)); } out.setIndex(new THREE.BufferAttribute(new Uint32Array(s.index.array), 1)); out.applyMatrix4(o.matrixWorld); (P[q.name] ??= []).push({ g: out, kind: o.material.name.split('.')[0] }); });
  return { P, map };
});
// the frozen waves: black violet glass with long streaks that follow the flow, the sky in it, and the sun glowing amber and rose through its thin parts. curl = the middle the wave turns around, in the piece's own space
export function glassPaint(land, clock, sun, id = '') {
  const C = cols(GLASS);
  return paint('glass' + id, { holes: mouthsOf(land.tunnels), uniforms: { ...C, sunD: { value: sun.clone().normalize() }, t: clock }, attrs: 'attribute vec3 flow; varying vec3 fF;', carry: 'fF=flow;', head: `varying vec3 fF; uniform vec3 sunD; uniform float t; uniform vec3 ${names(C)};`,
    body: `vec3 V=normalize(cameraPosition-fW); float a=ff(vec2(fF.x*1.5+.15*fF.z,fF.y*.55)),b=ff(vec2(fF.x*5.2,fF.y*1.3+4.)),f=ff(vec2(fF.x*14.,fF.y*2.4)); vec3 N=normalize(n+vec3(.0,(a-.5)*.25,0.)+.22*(b-.5)*normalize(cross(n,vec3(0.,0.,1.))+1e-3));
      c=mix(c_deep,c_body,smoothstep(.30,.60,a)); c=mix(c,c_streak,smoothstep(.56,.78,b)*.75); c*=.88+.26*f;
      float fr=pow(1.-max(0.,dot(V,N)),3.); vec3 R=reflect(-V,N); vec3 sky=mix(c_shine,c_high,smoothstep(0.,.6,R.y)); sky=mix(c_deep*1.4,sky,smoothstep(-.25,.1,R.y)); c=mix(c,sky,clamp(.10+.62*fr,0.,.8));`,
    glow: `{ vec3 V=normalize(cameraPosition-fW),n2=normalize(fN); float thin=fF.z,back=pow(max(0.,dot(-V,sunD)),2.)*.8+.35*max(0.,-dot(n2,sunD)); float w=ff(vec2(fF.x*3.,fF.y*.9)); fGlow+=mix(c_rose,c_amber,smoothstep(.35,.7,w))*thin*(.16+back)*(.55+.6*w); vec3 R=reflect(-V,normalize(n2+.10*(ff(vec2(fF.x*5.,fF.y))-.5))); float s=max(0.,dot(R,sunD)); fGlow+=c_shine*(pow(s,60.)*.75+pow(s,9.)*.10); }` });
}
// the old ship in the wall of the glass hall: the way out goes through her, so nothing of her is drawn where one walks. Lit by the lamps of the cave, no sun gets there
function shipPaint(map, clock, S) { const [a, b] = [S.a, S.b]; const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { map: { value: map }, seg: { value: new THREE.Vector4(a[0], a[1], b[0], b[1]) }, tfBase: base, hero }, vertexShader: 'varying vec3 p,n; varying vec2 u; uniform float tfBase; void main(){ mat4 k=modelMatrix;\n#ifdef USE_INSTANCING\n k=k*instanceMatrix;\n#endif\n vec4 q=k*vec4(position,1.); p=q.xyz+vec3(0.,tfBase,0.); n=normalize(mat3(k)*normal); u=uv; gl_Position=projectionMatrix*viewMatrix*q; }',
  fragmentShader: `varying vec3 p,n; varying vec2 u; uniform sampler2D map; uniform vec4 seg; uniform vec3 hero; ${NOISE} void main(){ vec2 d=seg.zw-seg.xy; float L=length(d); d/=L; vec2 q=p.xz-seg.xy; float s=dot(q,d),o=abs(dot(q,vec2(-d.y,d.x))); if(o<3.5&&p.y>290.4&&p.y<296.6-o*o*.16) discard; vec3 N=normalize(n); if(!gl_FrontFacing) N=-N; vec3 c=texture2D(map,u).rgb; c*=.70+.5*f3(p*1.4); vec3 m=vec3(-104.,301.,-188.)-p; float l=.40+.9*max(0.,dot(N,normalize(m)))*exp(-length(m)/26.); vec3 h=hero-p; l+=.5*exp(-length(h)/6.); gl_FragColor=vec4(c*mix(vec3(.62,.50,.86),vec3(1.1,.84,.62),clamp(l-.2,0.,1.))*l*1.2,1.);${END}}` }); m.name = 'fi ship'; return m; }
export const glowPaint = clock => { const m = new THREE.MeshBasicMaterial({ color: LAVA.body }); m.color.multiplyScalar(1.7); m.name = 'fi glow'; return m; };
// how the glass flowed: x = across the flow, y = along it, z = how thin it is there. Worked out from the shape: it turns around a middle in front of the wave
function flow(g, name) {
  const P = g.attributes.position, N = g.attributes.normal, F = new Float32Array(P.count * 3); g.computeBoundingBox(); const B = g.boundingBox, w = B.max.x - B.min.x, h = B.max.y - B.min.y, wave = /Great|Curl/.test(name), cx = wave ? B.min.x + w * .62 : (B.min.x + B.max.x) / 2, cy = wave ? h * .36 : 0;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(y - cy, x - cx), r = Math.hypot(x - cx, y - cy), tip = wave ? Math.max(0, Math.min(1, (x - B.min.x) / w * 1.5 - .62)) * Math.max(0, Math.min(1, y / h * 2 - .55)) : Math.max(0, y / h - .45); F[i * 3] = z * 7 / (B.max.z - B.min.z) + r / w * 2.2; F[i * 3 + 1] = a * 2.2; F[i * 3 + 2] = Math.min(1, tip * 1.2); }
  g.setAttribute('flow', new THREE.BufferAttribute(F, 3)); return g;
}
export function createPieces({ root, land, clock, sunDir, places, near }) {
  let ready = false; const made = {}, lists = {}; for (const p of places) (lists[p.n] ??= []).push(p);
  const job = load().then(({ P, map }) => {
    const M = { paint: new THREE.MeshLambertMaterial({ map }), glass: glassPaint(land, clock, sunDir), glow: glowPaint(clock) }; M.paint.name = 'fi pieces'; M.rock = new THREE.MeshLambertMaterial({ map }); M.rock.color.setRGB(2.9, 2.5, 2.7); M.rock.name = 'fi rocks'; M.paint.side = THREE.DoubleSide; Object.assign(made, { P, M, flow });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const [n, L] of Object.entries(lists)) { const parts = P[n]; if (!parts) { console.warn('piece', n); continue; } if (n === 'ShipInGlass') { M.ship = shipPaint(map, clock, L[0]); for (const q of parts) if (q.kind === 'paint') q.kind = 'ship'; parts.splice(0, 9, ...parts.filter(q => q.kind === 'ship')); } if (n.startsWith('Rock')) for (const q of parts) q.kind = 'rock'; const big = n === 'GreatWave';
      // near one another they are one drawing, far apart they are not: what stands behind the camera isn't drawn
      const groups = new Map(); for (const p of L) { const k = Math.floor((p.x + 400) / 130) + ',' + Math.floor((p.z + 400) / 130); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
      for (const { g, kind } of parts) { if (kind === 'glass' && !g.attributes.flow) flow(g, n); for (const G of groups.values()) { const o = new THREE.InstancedMesh(g, M[kind], G.length); G.forEach((p, i) => o.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromEuler(e.set(p.tx || 0, p.yaw || 0, p.tz || 0, 'YXZ')), new THREE.Vector3(p.s || 1, (p.s || 1) * (p.tall || 1), p.s || 1)))); o.castShadow = kind !== 'glow'; o.receiveShadow = true; o.matrixAutoUpdate = false; o.userData.painted = true; o.userData.far = Math.max(...G.map(p => p.far || 0)) || (big ? 1e9 : 90 + 42 * Math.max(...G.map(p => p.s || 1)) * (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).radius); o.computeBoundingSphere(); o.name = 'fi:' + n; root.add(o); shown.push(o);
        // what the camera must not go through
        if (near && kind !== 'glow') for (const p of G) if (p.hard) { m.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromEuler(e.set(p.tx || 0, p.yaw || 0, p.tz || 0, 'YXZ')), new THREE.Vector3(p.s || 1, (p.s || 1) * (p.tall || 1), p.s || 1)); const W = g.attributes.position.clone().applyMatrix4(m); near.learn(W.array, g.index.array); } } } }
  }).catch(e => console.warn('fire island pieces:', e.message, e.stack)).finally(() => { ready = true; });
  const shown = [], B = () => -root.position.y;
  return { ready: () => ready, made, job, frame(cam) { for (const o of shown) { const c = o.boundingSphere, d = Math.hypot(c.center.x - cam.position.x, c.center.y - cam.position.y - B(), c.center.z - cam.position.z) - c.radius; o.visible = d < o.userData.far; } } };
}
